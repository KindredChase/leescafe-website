import Photo from "./Photo";

/** 사장님이 네이버 플레이스에 직접 쓴 소개 글에서 가져왔다. */
export default function Story() {
  return (
    <section className="story" id="story" aria-labelledby="story-title">
      <div className="story-photo">
        <Photo name="oranges" alt="오렌지를 가득 담은 바구니 뒤에서 일하는 직원들의 뒷모습" sizes="(max-width: 760px) 100vw, 46vw" />
      </div>
      <div className="story-text">
        <h2 id="story-title">
          <span className="nb">오전 8시,</span> <span className="nb">문 열기 두 시간 전</span>
        </h2>
        <p className="story-big">
          매일 들어오는 신선한 재료와 바게트, 갓 내린 착즙 주스, 날마다 끓이는 소스와 스톡. 이 시간의 리스카페는 늘 북적입니다.
        </p>
        <p>
          리스카페는 2020년 판교의 작은 골목에서 시작한 소박한 미국식 식당이에요. 따뜻한 서비스, 든든한 음식, 편안한 공간을 지키면서 정자와 여의도에도 문을 열었습니다. 세 지점 모두 저희가 직접 운영해요.
        </p>
        <p className="story-sign">오늘도 리스카페의 가치는 맛있습니다.</p>
      </div>
    </section>
  );
}
