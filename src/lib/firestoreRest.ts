import "server-only";

const SCOPE = "https://www.googleapis.com/auth/datastore";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
/** 시험할 때만 넣는다. 있으면 운영 데이터 대신 그 주소에 읽고 쓴다(Firebase 에뮬레이터와 같은 약속). */
const EMULATOR = process.env.FIRESTORE_EMULATOR_HOST;

type ServiceAccount = {
  client_email: string;
  private_key: string;
  project_id: string;
};

let saCache: ServiceAccount | null | undefined;
let keyCache: CryptoKey | null = null;
let tokenCache: { token: string; expiresAt: number } | null = null;

function parseSA(): ServiceAccount | null {
  if (saCache !== undefined) return saCache;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) {
    saCache = null;
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.private_key === "string") {
      parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
    }
    saCache = parsed;
    return parsed;
  } catch (err) {
    console.error("[firestoreRest] parse SA failed:", err);
    saCache = null;
    return null;
  }
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function base64UrlFromString(s: string): string {
  return bytesToBase64Url(new TextEncoder().encode(s));
}

function base64UrlFromArrayBuffer(buf: ArrayBuffer): string {
  return bytesToBase64Url(new Uint8Array(buf));
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const lines = pem.split("\n").filter((l) => l && !l.startsWith("-----"));
  const b64 = lines.join("").replace(/\s+/g, "");
  const bin = atob(b64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return buf.buffer;
}

async function getKey(sa: ServiceAccount): Promise<CryptoKey> {
  if (keyCache) return keyCache;
  keyCache = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return keyCache;
}

async function getAccessToken(): Promise<string | null> {
  if (EMULATOR) return "owner";
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) return tokenCache.token;
  const sa = parseSA();
  if (!sa) return null;

  const header = { alg: "RS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: sa.client_email,
    scope: SCOPE,
    aud: TOKEN_ENDPOINT,
    iat: now,
    exp: now + 3600,
  };
  const toSign = `${base64UrlFromString(JSON.stringify(header))}.${base64UrlFromString(JSON.stringify(claims))}`;

  let jwt: string;
  try {
    const key = await getKey(sa);
    const sigBuf = await crypto.subtle.sign(
      "RSASSA-PKCS1-v1_5",
      key,
      new TextEncoder().encode(toSign)
    );
    jwt = `${toSign}.${base64UrlFromArrayBuffer(sigBuf)}`;
  } catch (err) {
    console.error("[firestoreRest] JWT sign failed:", err);
    return null;
  }

  try {
    const res = await fetch(TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: jwt,
      }),
    });
    if (!res.ok) {
      console.error("[firestoreRest] token exchange failed:", res.status, await res.text());
      return null;
    }
    const data = (await res.json()) as { access_token: string; expires_in: number };
    tokenCache = {
      token: data.access_token,
      expiresAt: Date.now() + (data.expires_in - 60) * 1000,
    };
    return tokenCache.token;
  } catch (err) {
    console.error("[firestoreRest] token fetch error:", err);
    return null;
  }
}

function projectId(): string | null {
  const sa = parseSA();
  return sa?.project_id ?? null;
}

function baseUrl(): string | null {
  if (EMULATOR) return `http://${EMULATOR}/v1/projects/demo/databases/(default)/documents`;
  const pid = projectId();
  return pid
    ? `https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents`
    : null;
}

function encodeValue(v: unknown): Record<string, unknown> {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") {
    if (Number.isInteger(v)) return { integerValue: String(v) };
    return { doubleValue: v };
  }
  if (typeof v === "string") return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encodeValue) } };
  if (typeof v === "object") {
    const fields: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v as object)) fields[k] = encodeValue(val);
    return { mapValue: { fields } };
  }
  return { stringValue: String(v) };
}

function decodeValue(v: Record<string, unknown>): unknown {
  if ("nullValue" in v) return null;
  if ("booleanValue" in v) return Boolean(v.booleanValue);
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("stringValue" in v) return String(v.stringValue);
  if ("timestampValue" in v) return String(v.timestampValue);
  if ("arrayValue" in v) {
    const av = v.arrayValue as { values?: Array<Record<string, unknown>> };
    return (av.values ?? []).map(decodeValue);
  }
  if ("mapValue" in v) {
    const mv = v.mapValue as { fields?: Record<string, Record<string, unknown>> };
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(mv.fields ?? {})) out[k] = decodeValue(val);
    return out;
  }
  return null;
}

function decodeFields(
  fields: Record<string, Record<string, unknown>> | undefined
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) out[k] = decodeValue(v);
  return out;
}

export type FirestoreDoc = { id: string; data: Record<string, unknown> };

export async function listCollection(collection: string): Promise<FirestoreDoc[]> {
  const token = await getAccessToken();
  const base = baseUrl();
  if (!token || !base) return [];
  try {
    const res = await fetch(`${base}/${collection}?pageSize=300`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 404) return [];
    if (!res.ok) {
      console.error("[firestoreRest] list failed:", res.status, await res.text());
      return [];
    }
    const data = (await res.json()) as {
      documents?: Array<{ name: string; fields?: Record<string, Record<string, unknown>> }>;
    };
    return (data.documents ?? []).map((d) => ({
      id: d.name.split("/").pop() ?? "",
      data: decodeFields(d.fields),
    }));
  } catch (err) {
    console.error("[firestoreRest] list error:", err);
    return [];
  }
}

export async function setDocMerge(
  collection: string,
  id: string,
  fields: Record<string, unknown>
): Promise<boolean> {
  const token = await getAccessToken();
  const base = baseUrl();
  if (!token || !base) return false;
  const keys = Object.keys(fields);
  if (keys.length === 0) return true;
  const updateMask = keys.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&");
  const url = `${base}/${collection}/${encodeURIComponent(id)}?${updateMask}`;
  const body = {
    fields: Object.fromEntries(keys.map((k) => [k, encodeValue(fields[k])])),
  };
  try {
    const res = await fetch(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.error("[firestoreRest] set failed:", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[firestoreRest] set error:", err);
    return false;
  }
}

export async function deleteDocument(collection: string, id: string): Promise<boolean> {
  const token = await getAccessToken();
  const base = baseUrl();
  if (!token || !base) return false;
  try {
    const res = await fetch(`${base}/${collection}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok && res.status !== 404) {
      console.error("[firestoreRest] delete failed:", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[firestoreRest] delete error:", err);
    return false;
  }
}

export function isFirestoreAvailable(): boolean {
  return parseSA() !== null;
}
