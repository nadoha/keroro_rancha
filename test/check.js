#!/usr/bin/env node
"use strict";

// Verifies test/index.html against the quiz spec:
// all 23 characters can win, every answer score names a result character,
// and every namuwiki document title is present.
// Run: node test/check.js

const fs = require("fs");
const path = require("path");

const DOCS = [
  "케로로",
  "타마마",
  "기로로",
  "쿠루루(개구리 중사 케로로)",
  "도로로",
  "앙골 모아",
  "히나타 후유키",
  "히나타 나츠미",
  "히나타 아키",
  "히나타 아키나",
  "니시자와 모모카",
  "호조 무츠미",
  "아즈마야 코유키",
  "가루루",
  "타루루",
  "푸루루",
  "토로로(개구리 중사 케로로)",
  "조루루",
  "메케케",
  "카라라",
  "알리사 서전크로스",
  "556(개구리 중사 케로로)",
  "라비(개구리 중사 케로로)"
];

// [+2 answers, +1 answers, realistic max]. Includes the two added questions.
const TABLE = {
  "케로로": [2, 4, 8],
  "타마마": [2, 6, 10],
  "기로로": [1, 8, 9],
  "쿠루루": [2, 5, 9],
  "도로로": [2, 5, 9],
  "앙골 모아": [2, 5, 9],
  "히나타 후유키": [2, 4, 8],
  "히나타 나츠미": [2, 4, 8],
  "히나타 아키": [2, 5, 9],
  "히나타 아키나": [2, 6, 10],
  "니시자와 모모카": [2, 7, 10],
  "호조 무츠미": [2, 6, 9],
  "아즈마야 코유키": [3, 2, 8],
  "가루루": [3, 3, 9],
  "타루루": [2, 4, 8],
  "푸루루": [2, 5, 9],
  "토로로": [2, 5, 8],
  "조루루": [1, 8, 10],
  "메케케": [3, 2, 7],
  "카라라": [1, 9, 9],
  "알리사 서전크로스": [3, 4, 9],
  "556": [3, 4, 8],
  "라비": [2, 4, 8]
};

const SPEC = {
  questions: [
    {
      text: "숙제나 일 마감이 내일이야. 너는?",
      choices: [
        { text: "일단 영상 하나 보고... 어, 벌써 새벽이네. 내일의 나한테 맡긴다.", scores: [["케로로", 2], ["앙골 모아", 1], ["타루루", 1], ["카라라", 1]] },
        { text: "이미 어제 끝내 놓고, 오늘은 여유 부리는 중이야.", scores: [["기로로", 2], ["히나타 나츠미", 1], ["조루루", 1]] },
        { text: "과제는 냈는데, 중간에 나만 아는 장난을 하나 심어 뒀어.", scores: [["쿠루루", 2], ["토로로", 1], ["호조 무츠미", 1], ["니시자와 모모카", 1]] },
        { text: "내 것 끝내고, 아직 헤매는 친구 것까지 같이 봐 줘.", scores: [["히나타 후유키", 2], ["푸루루", 1], ["라비", 1], ["히나타 아키나", 1]] }
      ]
    },
    {
      text: "주말에 눈 뜨면 제일 먼저?",
      choices: [
        { text: "오후에 일어나서, 밀린 일(원고든 덕질이든)을 커피랑 같이 시작해.", scores: [["히나타 아키", 2], ["케로로", 1], ["호조 무츠미", 1], ["니시자와 모모카", 1]] },
        { text: "알람에 바로 일어나 운동하거나, 오늘 할 일을 밀어붙여.", scores: [["히나타 나츠미", 2], ["기로로", 1], ["가루루", 1]] },
        { text: "아무도 없는 길로 천천히 걷거나, 나무 많은 데로 가.", scores: [["도로로", 2], ["아즈마야 코유키", 1], ["히나타 아키나", 1], ["조루루", 1]] },
        { text: "라디오, 글, 혼자만의 작업부터 챙겨. 남이 모르는 걸 파고드는 게 좋아.", scores: [["호조 무츠미", 2], ["쿠루루", 1], ["토로로", 1]] }
      ]
    },
    {
      text: "친한 친구 생일이야. 너는?",
      choices: [
        { text: "파티의 중심이 돼. 선물보다 분위기를 챙기는 타입이야.", scores: [["타마마", 2], ["카라라", 1], ["556", 1]] },
        { text: "말없이 따뜻한 걸 하나 챙겨 줘. 앞에서 \"생일 축하해\"는 잘 안 나와.", scores: [["히나타 아키나", 2], ["도로로", 1], ["조루루", 1]] },
        { text: "눈에 띄는 선물을 준비했는데, 주고 나서 괜히 마음만 복잡해져.", scores: [["니시자와 모모카", 2], ["앙골 모아", 1], ["알리사 서전크로스", 1]] },
        { text: "그 사람이 진짜 쓸 법한 실용적인 걸 골라. 티 안 나게 지켜 주는 쪽이야.", scores: [["아즈마야 코유키", 2], ["푸루루", 1], ["기로로", 1]] }
      ]
    },
    {
      text: "친구랑 크게 싸웠어. 너는?",
      choices: [
        { text: "말은 안 하고 거리를 둬. 먼저 다가올 때까지 기다려.", scores: [["조루루", 2], ["기로로", 1], ["니시자와 모모카", 1]] },
        { text: "바로 따지러 가. 틀린 건 틀린 거라고 해야 직성이 풀려.", scores: [["가루루", 2], ["히나타 나츠미", 1], ["타마마", 1]] },
        { text: "내가 더 잘못한 것 같아서, 끝까지 남아서 풀려고 해.", scores: [["라비", 2], ["히나타 후유키", 1], ["도로로", 1]] },
        { text: "내가 먼저 \"괜찮아, 내가 미안해\" 하고, 그냥 화해해 버려.", scores: [["앙골 모아", 2], ["히나타 아키", 1], ["556", 1], ["히나타 아키나", 1]] }
      ]
    },
    {
      text: "요즘 제일 빠져 있는 취미는?",
      choices: [
        { text: "장난이든 따라 하기든, 한 번 꽂히면 주변을 시끄럽게 만들어.", scores: [["타루루", 2], ["카라라", 1], ["타마마", 1]] },
        { text: "해킹이든 분석이든, 남이 우쭐할 때 허점을 찾아내는 거.", scores: [["토로로", 2], ["쿠루루", 1], ["메케케", 1], ["호조 무츠미", 1], ["가루루", 1]] },
        { text: "인형, 연기, 사람 관찰. 누가 보면 좀 특이하다고 할 수도 있어.", scores: [["메케케", 2], ["알리사 서전크로스", 1], ["카라라", 1]] },
        { text: "남을 돌보거나, 몸이랑 컨디션을 챙기는 거. 그게 제일 편해.", scores: [["푸루루", 2], ["라비", 1], ["히나타 아키나", 1], ["히나타 아키", 1]] }
      ]
    },
    {
      text: "지금 제일 끌리는 간식은?",
      choices: [
        { text: "달달한 빵이랑 과자. 단맛은 배신하지 않아.", scores: [["앙골 모아", 2], ["타마마", 1], ["카라라", 1]] },
        { text: "싸구려여도 괜찮아. 먹는 순간 \"이거 최고다!\"가 나와.", scores: [["556", 2], ["케로로", 1], ["타루루", 1]] },
        { text: "카레. 국물까지 싹 먹어야 해.", scores: [["쿠루루", 2], ["히나타 아키", 1], ["556", 1]] },
        { text: "호불호가 갈리는 거. 낫토처럼, 나만 맛있으면 돼.", scores: [["도로로", 2], ["아즈마야 코유키", 1], ["푸루루", 1], ["조루루", 1]] }
      ]
    },
    {
      text: "썸이나 연애, 너는 어떤 쪽?",
      choices: [
        { text: "좋아해도 절대 먼저 안 말해. 멀리서 지켜 보다가, 필요할 때 나타나.", scores: [["알리사 서전크로스", 2], ["기로로", 1], ["조루루", 1]] },
        { text: "좋아하면 티가 다 나. 질투도 숨기기 어려워.", scores: [["타마마", 2], ["니시자와 모모카", 1], ["카라라", 1]] },
        { text: "금사빠야. 이번엔 진짜일 수도 있고, 다음엔 또 다른 사람일 수도 있어.", scores: [["카라라", 2], ["앙골 모아", 1], ["타루루", 1]] },
        { text: "고백할 기회만 계속 노리는데, 막상 앞에서 말이 안 나와.", scores: [["니시자와 모모카", 2], ["기로로", 1], ["히나타 후유키", 1]] }
      ]
    },
    {
      text: "약속 장소에 친구가 30분째 안 와. 너는?",
      choices: [
        { text: "오면서 간식을 사 들고, \"괜찮아 괜찮아\" 하고 넘겨.", scores: [["히나타 후유키", 2], ["앙골 모아", 1], ["히나타 아키", 1], ["히나타 아키나", 1]] },
        { text: "벌써 두 통째 전화 중이야. 오면 한 소리 할 거야.", scores: [["히나타 나츠미", 2], ["타마마", 1], ["니시자와 모모카", 1]] },
        { text: "기다리는 김에 하던 덕질이든 작업이든 시작해 버려.", scores: [["케로로", 2], ["쿠루루", 1], ["호조 무츠미", 1]] },
        { text: "그 사람이 왜 늦었을지부터 생각돼. 사고 난 거 아니야?", scores: [["라비", 2], ["도로로", 1], ["푸루루", 1]] }
      ]
    },
    {
      text: "팀플에서 네 역할은?",
      choices: [
        { text: "리더인데, 중간에 옆길로 새서 팀원들이 속 타기도 해.", scores: [["타루루", 2], ["케로로", 1], ["556", 1], ["카라라", 1]] },
        { text: "겉 리더가 누구든, 일정표는 내가 쥐고 팀을 굴려.", scores: [["가루루", 2], ["히나타 나츠미", 1], ["기로로", 1]] },
        { text: "기술, 자료, 뒷작업은 내가 해. 앞에는 잘 안 나서.", scores: [["토로로", 2], ["쿠루루", 1], ["메케케", 1], ["호조 무츠미", 1], ["조루루", 1]] },
        { text: "분위기 메이커. 싸움 나면 웃기거나, 내가 먼저 사과해.", scores: [["556", 2], ["라비", 1], ["타마마", 1], ["니시자와 모모카", 1]] }
      ]
    },
    {
      text: "밤에 집에 혼자 있을 때?",
      choices: [
        { text: "심령 영상, 미확인 생물, 이상한 채널을 찾아 봐. 오히려 설레.", scores: [["알리사 서전크로스", 2], ["히나타 후유키", 1], ["호조 무츠미", 1]] },
        { text: "문을 잠그고, 이상한 기척은 그냥 안 넘겨. 지켜 보는 타입이야.", scores: [["아즈마야 코유키", 2], ["알리사 서전크로스", 1], ["기로로", 1], ["조루루", 1], ["가루루", 1]] },
        { text: "인형이나 물건을 늘어놓고 혼자 대화하거나, 누군가를 관찰해.", scores: [["메케케", 2], ["토로로", 1], ["카라라", 1]] },
        { text: "따뜻한 거나 챙겨 먹고, 내일 컨디션을 생각하며 일찍 누워.", scores: [["푸루루", 2], ["히나타 아키나", 1], ["히나타 아키", 1]] }
      ]
    },
    {
      text: "네가 한 일을 다른 사람이 자기 거라고 해. 너는?",
      choices: [
        { text: "말해 봤자 몰라. 나는 내 작업으로 돌아가.", scores: [["호조 무츠미", 2], ["조루루", 1], ["도로로", 1]] },
        { text: "앞에서는 웃어 넘기고, 허점은 뒤에서 정리해.", scores: [["메케케", 2], ["토로로", 1], ["알리사 서전크로스", 1]] },
        { text: "말은 짧게 해. 해야 할 일은 내가 끝내 놔.", scores: [["아즈마야 코유키", 2], ["기로로", 1], ["토로로", 1]] },
        { text: "따지느라 밤샐 바엔, 커피 마시고 내 할 일 하지.", scores: [["히나타 아키", 2], ["케로로", 1], ["쿠루루", 1]] }
      ]
    },
    {
      text: "좋아하는 사람이 힘들어 보여. 너는?",
      choices: [
        { text: "티 안 나게 근처를 봐. 정말 위험할 때만 나타나.", scores: [["알리사 서전크로스", 2], ["니시자와 모모카", 1], ["도로로", 1]] },
        { text: "바로 붙어서 물어봐. 혼자 삭히게 두진 않아.", scores: [["가루루", 2], ["히나타 나츠미", 1], ["히나타 후유키", 1], ["카라라", 1], ["라비", 1]] },
        { text: "웃기거나 맛있는 걸 사 와. 일단 얼굴부터 풀게 해.", scores: [["556", 2], ["타마마", 1], ["앙골 모아", 1], ["타루루", 1]] },
        { text: "말은 잘 안 나와. 따뜻한 걸 챙겨 두고, 뒤치다꺼리를 해.", scores: [["히나타 아키나", 2], ["푸루루", 1]] }
      ]
    }
  ],
  characters: [
    {
      key: "케로로",
      image: "img/keroro.webp",
      doc: "케로로",
      display: "케로로",
      line: "침략은 내일의 나 담당이고, 오늘은 건프라야.",
      traits: [
        "우주(히나타 후유키)네 집에 얹혀 살면서도, 침략 계획은 머릿속으로 계속 굴려.",
        "건담 프라모델, 애니, 특촬, 만화에 한 번 꽂히면 밤을 새워.",
        "만담이랑 개그에 소질 있고, 해야 할 집안일은 최대한 미루는 타입이야."
      ],
      match: "히나타 후유키(강우주)", soul: "기로로",
      clash: "히나타 나츠미(강한별)",
      clashReason: "맨날 나츠미에게 당함",
      share: "난 케로로. 마감은 내일의 나 담당"
    },
    {
      key: "타마마",
      image: "img/tamama.webp",
      doc: "타마마",
      display: "타마마",
      line: "평소엔 맑은데, 열받는 순간 아무도 못 말려.",
      traits: [
        "평소에는 밝고 예의 바른데, 화가 나면 완전히 다른 사람이 돼.",
        "좋아하는 사람한테는 솔직하고, 질투도 잘 숨기지 못해.",
        "단맛이랑 과자, 빵은 배신하지 않는다고 믿는 쪽이야."
      ],
      match: "니시자와 모모카(유나라)", soul: "케로로",
      clash: "기로로",
      clashReason: "의견 다르면 하극상",
      share: "난 타마마. 평소엔 착하고 화나면 폭발"
    },
    {
      key: "기로로",
      image: "img/giroro.webp",
      doc: "기로로",
      display: "기로로",
      line: "일은 철저하게, 마음은 절대 먼저 안 말해.",
      traits: [
        "임무를 위해서는 물불 안 가리는, 전형적인 군인 스타일이야.",
        "게으른 동료를 보면 속이 타는데, 좋아하는 사람을 난처하게 만들고 싶진 않아.",
        "군고구마, 고양이, 장비 손질처럼 소소하고 확실한 걸 좋아해."
      ],
      match: "히나타 나츠미(강한별)", soul: "케로로",
      clash: "쿠루루",
      clashReason: "초반부터 견원지간",
      share: "난 기로로. 마음은 있어도 먼저 안 말해"
    },
    {
      key: "쿠루루",
      image: "img/kururu.webp",
      doc: "쿠루루(개구리 중사 케로로)",
      display: "쿠루루",
      line: "머리가 좋은데, 그 머리를 꼭 올바른 곳에만 쓰진 않아.",
      traits: [
        "작전의 두뇌인데, 대장도 두 손 들 정도로 성격이 삐뚤어져 있어.",
        "카레는 국물까지 싹 먹어야 직성이 풀려. 운동은 질색이고.",
        "사빈(호조 무츠미)처럼 별난 사람이랑은 금방 죽이 맞아."
      ],
      match: "호조 무츠미(사빈)",
      clash: "앙골 모아",
      clashReason: "순한 기운이 천적",
      share: "난 쿠루루. 장난은 설계부터 들어가지"
    },
    {
      key: "도로로",
      image: "img/dororo.webp",
      doc: "도로로",
      display: "도로로",
      line: "제일 강한데, 제일 평화를 원해. 존재감만 조금 아쉬워.",
      traits: [
        "초정예 출신이라 싸움은 누구보다 한데, 지금은 퍼렁별이랑 자연을 지키기로 했어.",
        "권설화(아즈마야 코유키)의 도움을 받은 뒤, 편을 바꿔 이 별을 지키기로 결심했어.",
        "친구들이 자기만 빼고 가는 거에 약하고, 낫토처럼 호불호 강한 것도 잘 먹어."
      ],
      match: "아즈마야 코유키(권설화)",
      clash: "케로로",
      clashReason: "친구인데 옛 트라우마",
      share: "난 도로로. 강한데 평화파, 존재감만 아쉬워"
    },
    {
      key: "앙골 모아",
      image: "img/angol.webp",
      doc: "앙골 모아",
      display: "앙골 모아",
      line: "지구를 부수러 왔다가, 낮잠 한 번에 일정이 꼬여 버린 사람이야.",
      traits: [
        "해야 할 일을 낮잠으로 놓쳐 버린 적이 있어. 그래도 크게 악의를 품고 살진 않아.",
        "예전에 신세 진 케로로를 잘 따르고, \"괜찮아 괜찮아\" 쪽으로 일을 넘기는 편이야.",
        "겉모습은 순진한 소녀인데, 본래 힘은 기절할 정도로 커."
      ],
      match: "케로로",
      clash: null,
      share: "난 앙골 모아. 낮잠 한 번에 일정이 무너짐"
    },
    {
      key: "히나타 후유키",
      image: "img/fuyuki.webp",
      doc: "히나타 후유키",
      display: "히나타 후유키(강우주)",
      line: "운동은 질색이지만, 이상한 이야기엔 눈이 반짝여.",
      traits: [
        "심령과학, 유령, 외계인처럼 지금 과학으로 안 풀리는 걸 좋아해.",
        "공부나 운동은 잘 못해도, 누구한테나 거리낌 없이 대하는 상냥함이 있어.",
        "친구 숙제를 같이 봐 주거나, 늦은 사람을 먼저 걱정하는 타입이야."
      ],
      match: "케로로",
      clash: null,
      share: "난 강우주. 운동은 싫고 오컬트는 좋아"
    },
    {
      key: "히나타 나츠미",
      image: "img/natsumi.webp",
      doc: "히나타 나츠미",
      display: "히나타 나츠미(강한별)",
      line: "집안일이든 운동이든 다 되는데, 수상한 건 절대 안 넘어가.",
      traits: [
        "스포츠 만능에 집안일도 잘하고, 머리 회전도 빨라.",
        "이상한 기척이 나면 바로 전화를 걸고, 오면 한 소리는 하고 넘어가.",
        "623 오빠(사빈)를 동경하고, 군고구마 같은 소소한 것도 좋아해."
      ],
      match: "기로로",
      clash: "케로로",
      clashReason: "매일 혼내 주는 앙숙",
      share: "난 강한별. 수상하면 절대 그냥 안 넘어가"
    },
    {
      key: "히나타 아키",
      image: "img/aki.webp",
      doc: "히나타 아키",
      display: "히나타 아키(홍미나)",
      line: "상냥한 만화 편집자인데, 일과 교육 앞에선 의외로 칼이야.",
      traits: [
        "수완 좋은 만화 편집자로, 주말에도 밀린 일을 커피랑 같이 시작하곤 해.",
        "성격은 상냥한데, 일과 교육에 있어서는 엄한 면도 있어.",
        "애완동물은 질색이지만, 케로로만은 마음에 들어 할 정도로 사람은 가려서 봐."
      ],
      match: "케로로",
      clash: null,
      share: "난 홍미나. 상냥한데 일과 교육은 칼이야"
    },
    {
      key: "히나타 아키나",
      image: "img/akina.webp",
      doc: "히나타 아키나",
      display: "히나타 아키나",
      line: "집안의 최고 어른. 케로로가 장군님이라고 부르는 그 사람이야.",
      traits: [
        "인자하고 도량이 넓어서, 케로로 소대랑 권설화까지 다들 잘 따라.",
        "말은 많이 안 해도, 생일이나 다툼 뒤에 따뜻한 걸 하나 챙겨 주는 타입이야.",
        "투니버스에서 개인 이름은 안 나오고, 케로로는 이 사람을 장군님이라고 불러."
      ],
      match: "히나타 아키(홍미나)",
      clash: null,
      share: "난 아키나. 말은 짧고 도량은 넓어"
    },
    {
      key: "니시자와 모모카",
      image: "img/momoka.webp",
      doc: "니시자와 모모카",
      display: "니시자와 모모카(유나라)",
      line: "겉은 얌전한데, 좋아하는 사람 앞에선 성격이 확 바뀌어.",
      traits: [
        "우주(강우주)를 좋아해서 고백할 기회만 노리는데, 막상 앞에서 잘 안 돼.",
        "겉과 속이 다른 면이 있어. 사이를 방해받으면 성격이 돌변해.",
        "선물도, 마음도 크게 준비하는데 주고 나면 괜히 복잡해져."
      ],
      match: "히나타 후유키(강우주)",
      clash: null,
      share: "난 유나라. 고백할 기회만 계속 노리는 중"
    },
    {
      key: "호조 무츠미",
      image: "img/mutsumi.webp",
      doc: "호조 무츠미",
      display: "호조 무츠미(사빈)",
      line: "신비한 분위기인 선배. 라디오 할 땐 623이야.",
      traits: [
        "우주(강우주)와 한별(강한별)의 학교 선배고, 쿠루루랑 별난 성격이 잘 맞아.",
        "623이라는 이름으로 라디오 DJ를 하고, 혼자 글이랑 작업을 파고드는 타입이야.",
        "쿠루루에게 받은 펜으로, 쓴 것을 현실로 만들 수 있어."
      ],
      match: "쿠루루",
      clash: null,
      share: "난 사빈. 낮엔 선배, 밤엔 623"
    },
    {
      key: "아즈마야 코유키",
      image: "img/koyuki.webp",
      doc: "아즈마야 코유키",
      display: "아즈마야 코유키(권설화)",
      line: "어디서 왔는지는 비밀이고, 지키는 일은 조용히 해.",
      traits: [
        "한국의 어딘가에 있다는 미지의 마을에서 왔고, 도로로와 함께 지구를 지켜.",
        "전학 첫날 만난 한별(강한별)을 마음에 들어 하고, 그 사람한테 집적거리는 건 질색이야.",
        "선물은 실용적으로, 위기는 문 잠그고 기척부터 살피는 쪽이야."
      ],
      match: "도로로",
      clash: null,
      share: "난 권설화. 지키는 일은 조용히 해"
    },
    {
      key: "가루루",
      image: "img/garuru.webp",
      doc: "가루루",
      display: "가루루",
      line: "완벽한 형님. 일정표는 내가 쥐고, 대충은 안 통해.",
      traits: [
        "기로로의 친형이고, 능력도 실적도 최상위권인 엘리트 군인이야.",
        "겉 리더가 누구든, 실제로 팀을 굴리는 건 나였으면 해.",
        "동생이 형이라고 불러 주는 걸 좋아할 만큼, 의외로 그 관계에 약해."
      ],
      match: "기로로",
      clash: null,
      share: "난 가루루. 대충은 안 되고 일정은 내가 쥐어"
    },
    {
      key: "타루루",
      image: "img/taruru.webp",
      doc: "타루루",
      display: "타루루",
      line: "사부님 말은 잘 듣는데, 그 바람에 험담도 잘하게 됐어.",
      traits: [
        "타마마의 후배이자 제자였던 장난꾸러기야. 한 번 꽂히면 주변이 시끄러워져.",
        "스승한테 들은 이야기를 그대로 믿다가, 앞담 뒷담을 잘하게 된 타입이야.",
        "팀의 리더를 맡으면 옆길로 새서, 같이 하는 사람들이 속 타기도 해."
      ],
      match: "타마마",
      clash: null,
      share: "난 타루루. 사부님 말은 듣는데 옆길로 잘 새"
    },
    {
      key: "푸루루",
      image: "img/pururu.webp",
      doc: "푸루루",
      display: "푸루루",
      line: "다친 사람부터 챙기고, 그다음에 내 얘기를 해.",
      traits: [
        "간호장교로, 가루루 소대뿐 아니라 케로로 소대 건강까지 같이 맡아.",
        "케로로, 기로로, 도로로와는 소꿉친구야.",
        "간식이든 밤이든, 일단 몸 상태부터 보고 고르는 타입이야."
      ],
      match: "케로로",
      clash: null,
      share: "난 푸루루. 다친 사람부터 챙기고 보는 타입"
    },
    {
      key: "토로로",
      image: "img/tororo.webp",
      doc: "토로로(개구리 중사 케로로)",
      display: "토로로",
      line: "상대가 우쭐할 때, 한순간에 나락으로 떨어트리는 게 재밌어.",
      traits: [
        "가루루 소대의 작전통신 담당이고, 해킹으로 기밀을 보는 게 일상이야.",
        "\"이런 걸 끝내주게 멋지다고 하는 거\"라는 말처럼, 허점 찌르기를 미학으로 여겨.",
        "팀플에선 앞에 잘 안 나서고, 기술과 뒷작업을 혼자 다 해."
      ],
      match: "쿠루루",
      clash: null,
      share: "난 토로로. 우쭐한 순간을 제일 잘 무너뜨려"
    },
    {
      key: "조루루",
      image: "img/zoruru.webp",
      doc: "조루루",
      display: "조루루",
      line: "침략보다, 다시 만나고 싶었던 그 한 사람이 먼저야.",
      traits: [
        "가루루 소대의 암살병이고, 퍼렁별에 온 이유도 도로로(옛 이름 제로로)를 다시 만나기 위해서야.",
        "싸움이 나면 말을 줄이고, 먼저 다가올 때까지 거리를 두는 편이야.",
        "생일에도, 밤에도, 티 내지 않고 한쪽을 지켜 보는 타입이야."
      ],
      match: "도로로",
      clash: null,
      share: "난 조루루. 할 말은 짧고 거리는 조금 있어"
    },
    {
      key: "메케케",
      image: "img/mekeke.webp",
      doc: "메케케",
      display: "메케케",
      line: "앞에 보이는 건 꼭두각시고, 진짜 나는 안쪽에 있어.",
      traits: [
        "슈라라 군단의 \"슈퍼 마리오네트\". 눈에 보이는 몸과 진짜 본체가 따로 있어.",
        "인형, 연기, 관찰처럼 남을 움직이는 취미에 잘 빠져.",
        "앞에 잘 안 나서고, 뒤에서 판을 읽는 쪽이야."
      ],
      match: "토로로",
      clash: null,
      share: "난 메케케. 앞에 보이는 게 다는 아니야"
    },
    {
      key: "카라라",
      image: "img/karara.webp",
      doc: "카라라",
      display: "카라라",
      line: "케론별의 말괄량. 한 번 보면 따라 하고, 한 번 좋아하면 바로 말해.",
      traits: [
        "작중에서 케론별의 말괄량이라 불리고, 금사빠 기질이 있어.",
        "한 번 눈여겨본 능력은 비슷하게 따라 할 수 있어. 호기심이 사고를 부르기도 해.",
        "타루루랑 같이 다니며 말썽 피우는 쪽이고, 파티면 분위기를 먼저 챙겨."
      ],
      match: "타루루",
      clash: null,
      share: "난 카라라. 금사빠에 말괄량, 따라 하기 장인"
    },
    {
      key: "알리사 서전크로스",
      image: "img/alisa.webp",
      doc: "알리사 서전크로스",
      display: "알리사 서전크로스(리사)",
      line: "어둠 속에서 사냥하는 사람인데, 좋아하는 마음만은 진심이야.",
      traits: [
        "투니버스 이름은 리사 서전크로스. 다크 헌터로, 이상한 생명체를 사냥하며 다녀.",
        "좋아해도 먼저 잘 안 말하고, 필요할 때 나타나는 쪽이야.",
        "심령, 미확인 생물, 밤의 기척에 누구보다 먼저 반응이 와."
      ],
      match: "히나타 후유키(강우주)",
      clash: null,
      share: "난 리사. 나타날 땐 이미 근처야"
    },
    {
      key: "556",
      image: "img/556.webp",
      doc: "556(개구리 중사 케로로)",
      display: "556",
      line: "하하하만 나와도, 정의감이랑 소중한 사람은 안 놓쳐.",
      traits: [
        "투니버스에선 본명이 오오육이야. 항상 웃고, \"또우!!\" 하고 들이대는 타입이야.",
        "동생이랑 친구, 주변 사람 전부 보물이라고 하는데, 컬러 수납장도 그 목록에 들어 있어.",
        "사는 건 쪼들려도, 싸구려 간식에도 \"최고다!\"가 나오고, 분위기 메이커를 자처해."
      ],
      match: "라비",
      clash: null,
      share: "난 556. 하하하 해도 정의감은 안 놓쳐"
    },
    {
      key: "라비",
      image: "img/ravi.webp",
      doc: "라비(개구리 중사 케로로)",
      display: "라비",
      line: "오빠가 사고 치면 내가 사과하고, 가정은 내가 굴려.",
      traits: [
        "556의 동생으로, 뒤치다꺼리가 일상이야. 입버릇은 \"죄송해요.\"",
        "하하하만 하는 오빠의 표정 변화는 단번에 알아채.",
        "아르바이트로 가정을 챙기고, 늦은 사람이 있으면 사고부터 걱정해."
      ],
      match: "556",
      clash: null,
      share: "난 라비. 사고는 오빠, 수습은 나"
    }
  ]
};

function fail(message) {
  console.error("FAIL: " + message);
  process.exit(1);
}

function referenceWinner(quiz, choices) {
  const count = quiz.characters.length;
  const questions = quiz.questions;
  const total = new Array(count).fill(0);
  const plus2 = new Array(count).fill(0);
  const perQuestion = Array.from({ length: count }, function () {
    return new Array(questions.length).fill(0);
  });
  const keyIndex = {};
  quiz.characters.forEach(function (character, index) {
    keyIndex[character.key] = index;
  });
  choices.forEach(function (choice, qi) {
    questions[qi].choices[choice].scores.forEach(function (pair) {
      const index = keyIndex[pair[0]];
      total[index] += pair[1];
      perQuestion[index][qi] = pair[1];
      if (pair[1] === 2) plus2[index] += 1;
    });
  });
  let bestScore = -1;
  let bestPlus2 = -1;
  for (let i = 0; i < count; i++) {
    if (total[i] > bestScore || (total[i] === bestScore && plus2[i] > bestPlus2)) {
      bestScore = total[i];
      bestPlus2 = plus2[i];
    }
  }
  let tied = [];
  for (let i = 0; i < count; i++) {
    if (total[i] === bestScore && plus2[i] === bestPlus2) tied.push(i);
  }
  for (let qi = 0; qi < questions.length && tied.length > 1; qi++) {
    let bestOnQuestion = -1;
    tied.forEach(function (index) {
      if (perQuestion[index][qi] > bestOnQuestion) bestOnQuestion = perQuestion[index][qi];
    });
    tied = tied.filter(function (index) {
      return perQuestion[index][qi] === bestOnQuestion;
    });
  }
  if (tied.length > 1) tied.sort(function (a, b) { return a - b; });
  return tied[0];
}

function run() {
  const htmlPath = path.join(__dirname, "index.html");
  const html = fs.readFileSync(htmlPath, "utf8");
  const coverPath = path.join(__dirname, "cover.webp");
  const coverSize = fs.statSync(coverPath).size;
  if (coverSize < 80000 || coverSize > 220000) fail("cover.webp size " + coverSize);
  const match = html.match(/<script type="application\/json" id="quiz-data">([\s\S]*?)<\/script>/);
  if (!match) fail("quiz-data block missing");
  const data = JSON.parse(match[1]);
  if (JSON.stringify(data) !== JSON.stringify(SPEC)) {
    fail("page quiz data does not match SPEC");
  }

  if (data.characters.length !== 23) fail("expected 23 characters");
  if (data.questions.length !== 12) fail("expected 12 questions");
  const docs = data.characters.map(function (character) { return character.doc; });
  if (JSON.stringify(docs) !== JSON.stringify(DOCS)) fail("namuwiki titles differ");
  const docSet = new Set(docs);
  if (docSet.size !== 23) fail("duplicate namuwiki titles");
  data.characters.forEach(function (character) {
    if (!character.doc || !character.key || !character.display || !character.line || !character.share || !character.match) {
      fail("incomplete card for " + character.key);
    }
    if (!/^img\/[a-z0-9]+\.webp$/.test(character.image || "")) {
      fail("bad image path for " + character.key);
    }
    const imagePath = path.join(__dirname, character.image);
    if (!fs.existsSync(imagePath)) fail("missing " + character.image);
    const imageSize = fs.statSync(imagePath).size;
    if (imageSize < 2000 || imageSize > 80000) fail(character.image + " size " + imageSize);
    if (!Array.isArray(character.traits) || character.traits.length !== 3) {
      fail("traits for " + character.key);
    }
    character.traits.forEach(function (trait) {
      if (!trait) fail("empty trait for " + character.key);
    });
    if (!Object.prototype.hasOwnProperty.call(character, "clash")) {
      fail("missing clash for " + character.key);
    }
    if (character.clash == null) {
      if (Object.prototype.hasOwnProperty.call(character, "clashReason")) {
        fail(character.key + " has a clash reason without a clash");
      }
    } else {
      if (character.clash === character.match || character.clash === character.display) {
        fail(character.key + " clash collides with match or self");
      }
      const named = data.characters.some(function (other) {
        return other.display === character.clash;
      });
      if (!named) fail(character.key + " clash is not a quiz display name");
      const reason = character.clashReason;
      const reasonLength = typeof reason === "string" ? Array.from(reason).length : 0;
      if (reasonLength < 1 || reasonLength > 20) fail(character.key + " clash reason length");
    }
    const url = "https://namu.wiki/w/" + encodeURIComponent(character.doc);
    if (url !== "https://namu.wiki/w/" + encodeURIComponent(character.doc)) fail("bad namu url");
    if (character.doc.indexOf(" ") !== -1 && url.indexOf("%20") === -1) {
      fail("spaces were not encoded for " + character.doc);
    }
  });

  const known = new Set(data.characters.map(function (character) { return character.key; }));
  const plus2 = {};
  const plus1 = {};
  const perMax = {};
  data.characters.forEach(function (character) {
    plus2[character.key] = 0;
    plus1[character.key] = 0;
    perMax[character.key] = new Array(data.questions.length).fill(0);
  });
  data.questions.forEach(function (question, qi) {
    if (!question.text) fail("empty question");
    if (question.choices.length !== 4) fail("question " + qi + " does not have 4 choices");
    question.choices.forEach(function (choice) {
      if (!choice.text) fail("empty choice");
      choice.scores.forEach(function (pair) {
        const key = pair[0];
        const pts = pair[1];
        if (!known.has(key)) fail("answer names unknown character " + key);
        if (pts !== 1 && pts !== 2) fail("bad points for " + key);
        if (pts === 2) plus2[key] += 1;
        else plus1[key] += 1;
        if (pts > perMax[key][qi]) perMax[key][qi] = pts;
      });
    });
  });
  Object.keys(TABLE).forEach(function (key) {
    const max = perMax[key].reduce(function (sum, value) { return sum + value; }, 0);
    const expected = TABLE[key];
    if (plus2[key] !== expected[0] || plus1[key] !== expected[1] || max !== expected[2]) {
      fail(key + " score table " + [plus2[key], plus1[key], max].join(",") + " != " + expected.join(","));
    }
  });

  const start = html.indexOf("/* BEGIN_PICK */");
  const end = html.indexOf("/* END_PICK */");
  if (start === -1 || end === -1) fail("pickWinner markers missing");
  const fnSrc = html.slice(start + "/* BEGIN_PICK */".length, end);
  const pageWinner = new Function("quiz", "choices", fnSrc + "\nreturn pickWinner(quiz, choices);");

  const seen = new Array(23).fill(false);
  data.characters.forEach(function (character, index) {
    const pathPicks = data.questions.map(function (question) {
      let best = -1;
      let pick = 0;
      question.choices.forEach(function (choice, choiceIndex) {
        let pts = 0;
        choice.scores.forEach(function (pair) {
          if (pair[0] === character.key) pts = pair[1];
        });
        if (pts > best) {
          best = pts;
          pick = choiceIndex;
        }
      });
      return pick;
    });
    const winner = pageWinner(data, pathPicks);
    if (winner !== index) {
      fail(character.key + " greedy path winner is " + data.characters[winner].key);
    }
    seen[winner] = true;
  });
  if (seen.some(function (flag) { return !flag; })) fail("not all characters reachable");

  let paths = 0;
  let mismatches = 0;
  const questionCount = data.questions.length;
  const picks = new Array(questionCount);
  function walk(questionIndex) {
    if (questionIndex === questionCount) {
      paths += 1;
      const fromPage = pageWinner(data, picks);
      const fromRef = referenceWinner(data, picks);
      if (fromPage !== fromRef || fromPage < 0 || fromPage > 22) mismatches += 1;
      return;
    }
    for (let choice = 0; choice < 4; choice++) {
      picks[questionIndex] = choice;
      walk(questionIndex + 1);
    }
  }
  walk(0);
  if (paths !== 16777216) fail("path count " + paths);
  if (mismatches) fail("page scorer mismatches on " + mismatches + " paths");

  const snippets = [
    "keroro_rancha_match",
    'get("reset") === "1"',
    "encodeURIComponent",
    "navigator.share",
    "clipboard",
    "https://nadoha.github.io/keroro_rancha/test/",
    "https://nadoha.github.io/keroro_rancha/test/cover.webp",
    'alt: "개구리 중사 케로로"',
    'src: "cover.webp"',
    'class: "portrait"',
    "portrait-fallback",
    "https://namu.wiki/w/",
    "지난번 결과야",
    "너랑 어울리는 캐릭터는 ",
    "지난번 결과야. 나랑 어울리는 건 ",
    "nadoha.github.io/keroro_rancha/",
    "나무위키에서 보기",
    "공유하기",
    "결과 보기",
    "이런 점이 닮았어",
    "잘 맞는 캐릭터",
    "안 맞는 캐릭터",
    ': "없음"',
    "질문 12개만 고르면, 너랑 제일 잘 맞는 캐릭터가 정해져. 지난 결과는 남겨 두고, 바꾸고 싶으면 다시 해.",
    "이 결과, 너랑 맞는 것 같아?",
    "완전 나야",
    "음… 좀 아닌데?",
    "역시 운명이었어",
    "운명은 원래 받아들이는 거야",
    "친구한테도 해보라고 공유해봐",
    "keroro_rancha_fit",
    "나와 어울리는 케로로 캐릭터는?",
    '"결과 보기" : "다음"',
    'textContent = "이전"',
    'textContent = "시작하기"',
    'textContent = "다시 하기"'
  ];
  snippets.forEach(function (snippet) {
    if (html.indexOf(snippet) === -1) fail("missing snippet: " + snippet);
  });
  if (html.indexOf("keroro_rancha_destiny") !== -1) fail("page uses the old destiny key");
  if (html.indexOf("i.namu.wiki") !== -1) fail("hotlinked namu image");
  const namuAt = html.indexOf('textContent = "나무위키에서 보기"');
  const askAt = html.indexOf("친구한테도 해보라고 공유해봐");
  const shareAt = html.indexOf('textContent = "공유하기"');
  if (namuAt < 0 || askAt < 0 || shareAt < 0 || !(namuAt < askAt && askAt < shareAt)) {
    fail("share button should sit under the fit prompt");
  }
  const retakeAt = html.indexOf('textContent = "다시 하기"');
  if (retakeAt < 0 || !(shareAt < retakeAt)) fail("retake button should sit under the share button");
  [
    "이미 정해진 운명이야",
    "운명은 한 번 정해지면 안 바뀌어.",
    "다시 뽑을 수는 없어. 그게 이 테스트의 규칙이야.",
    "한 번 정해진 운명은 못 바꿔. 신중하게 골라 줘.",
    "다시 들어와도 안 바뀌어"
  ].forEach(function (locked) {
    if (html.indexOf(locked) !== -1) fail("locked-destiny copy remains: " + locked);
  });
  if (/<script[^>]+src=/i.test(html)) fail("external script");
  if (/googletagmanager|google-analytics|gtag\(|facebook\.net|fonts\.googleapis/i.test(html)) {
    fail("external tracker or font");
  }
  if (/\p{Extended_Pictographic}/u.test(html)) fail("emoji in page");

  const root = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  if (root.indexOf("keroro_rancha_destiny") === -1) fail("root destiny redirect missing");
  if (root.indexOf("keroro_rancha_match") !== -1) fail("root page was coupled to the quiz key");
  if (root.indexOf("namu.wiki/Go") === -1) fail("root redirect missing");

  let longest = 0;
  data.characters.forEach(function (character) {
    const length = Array.from(character.share).length;
    if (length > longest) longest = length;
    if (length > 40) console.log("share line over 40: " + character.key + " " + length);
  });

  console.log("ok 23 characters, each reachable as sole winner");
  console.log("ok every answer character is in the result list");
  console.log("ok 23 namuwiki titles present");
  console.log("ok score table matches (+2 / +1 / realistic max)");
  console.log("ok page scorer matches reference on " + paths + " paths");
  console.log("ok longest share line is " + longest + " characters");
}

if (require.main === module) run();

module.exports = { SPEC: SPEC, DOCS: DOCS, run: run };
