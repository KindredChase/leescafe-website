import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";

/* 만들어 둔 쪽을 새로 고치는 방법.
   tagCache: 관리자 화면에서 저장하면 바로 새로 만든다. queue: 5분이 지난 쪽을 새로 만든다.
   둘 가운데 하나라도 빠지면 운영에서 저장한 값이 손님 화면에 나오지 않는다(2026-12-25에 겪음). */
const config = {
  ...defineCloudflareConfig({
    incrementalCache: r2IncrementalCache,
    queue: doQueue,
    tagCache: doShardedTagCache({ baseShardSize: 2 }),
  }),
  buildCommand: "npx --no-install next build", // npm run build가 이 설정을 거치므로 next를 바로 부른다
};

export default config;
