import { emWidth } from "@/lib/rozha";

type Props = { q: string; a: string; no?: boolean; className?: string };

const Letters = ({ text, from }: { text: string; from: number }) => (
  <>
    {[...text].map((ch, i) =>
      ch === " " ? (
        <span key={i} className="sp" />
      ) : (
        <span key={i} className="ch" style={{ "--i": from + i } as React.CSSProperties}>
          {ch}
        </span>
      ),
    )}
  </>
);

/** "Brunch? Yes." 묻고 답하는 큰 글씨. 글자 폭을 계산해 두 줄/한 줄 모두 화면에 꼭 맞춘다. */
export default function Shout({ q, a, no, className = "" }: Props) {
  const style = {
    "--em-q": emWidth(q),
    "--em-a": emWidth(a),
    "--em-all": emWidth(`${q} ${a}`),
  } as React.CSSProperties;
  return (
    <p className={`shout ${className}`} style={style} lang="en">
      <span className="vh">{`${q} ${a}`}</span>
      <span className="shout-q" aria-hidden="true">
        <Letters text={q} from={0} />
      </span>
      <span className={`shout-a${no ? " is-no" : ""}`} aria-hidden="true">
        <Letters text={a} from={q.length} />
      </span>
    </p>
  );
}
