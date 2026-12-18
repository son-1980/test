/* =========================================================================
   콩콩 두뇌 체조 — 한국어 언어팩 (data/lang-ko.js)
   -------------------------------------------------------------------------
   모든 화면 문구·게임 문제 데이터·칭찬 메시지·안내 페이지가 이 파일 하나에
   들어 있어요. 일본어(ja)나 영어(en)를 추가할 때는 이 파일을 복사해서
   data/lang-ja.js / data/lang-en.js 로 번역한 뒤,
     1) index.html 에서 <script src="data/lang-ko.js"> 를 새 언어 파일로 바꾸고
     2) js/config.js 의 LANG 값("ko" → "ja" / "en")을 바꾸면 됩니다.
   (html lang 속성도 언어팩 code 값으로 자동 변경됩니다.)
   ========================================================================= */
window.BRAIN_LANG = {
  code: "ko",
  numberLocale: "ko-KR",
  site: {
    name: "콩콩 두뇌 체조",
    shortName: "콩콩 두뇌",
    tagline: "오늘의 5분 두뇌 놀이터",
    mascotName: "콩콩 토끼",
    description: "어르신도 아이도 함께 즐기는 귀여운 두뇌 체조 4종 — 같은 그림 짝 맞추기, 숫자 톡톡, 색깔 맞히기, 거스름돈 계산. 매일 5분, 출석 도장과 연속 출석으로 두뇌를 콩콩 깨워요!",
    keywords: "두뇌 체조, 치매 예방, 뇌 트레이닝, 두뇌 게임, 기억력 게임, 스트룹 검사, 거스름돈 계산, 어르신 게임, 아이 두뇌 게임",
    url: "https://son-1980.github.io/test/brain/",
    contactUrl: "https://github.com/son-1980/test/issues",
    contactLabel: "문의·오류 신고",
    copyright: "콩콩 두뇌 체조 · 재미와 습관을 돕는 두뇌 놀이 (의학적 진단·치료를 대신하지 않아요)",
    ogImage: "assets/img/og-image.png"
  },
  topbar: {
    home: "홈으로 돌아가기",
    back: "뒤로 가기",
    soundOn: "소리 켜짐",
    soundOff: "소리 꺼짐",
    soundToggle: "소리 켜기 또는 끄기"
  },
  common: {
    won: "원",
    sec: "초",
    times: "번",
    count: "개",
    scoreUnit: "점",
    loading: "잠시만요...",
    close: "닫기"
  },
  home: {
    greetings: {
      morning: "좋은 아침이에요! 오늘도 콩콩, 두뇌를 깨워 볼까요?",
      lunch: "점심 먹고 나른할 땐 두뇌 체조 한 판! 콩콩해 볼까요?",
      evening: "오늘 하루도 수고했어요! 두뇌 체조로 마무리해 볼까요?",
      night: "늦은 밤엔 가볍게 한 판! 오늘도 콩콩하고 푹 자요."
    },
    heroBadge: "오늘도 콩콩!",
    routineTitle: "오늘의 두뇌 체조",
    routineSub: "4가지 놀이로 머리를 콩콩 깨워요 · 약 5분",
    start: "오늘의 4종 코스 시작하기",
    startEmoji: "▶",
    resume: "오늘의 코스 이어서 하기",
    allDone: "오늘의 완료 카드 보기",
    allDoneEmoji: "🏅",
    replay: "4종 코스 처음부터 다시 하기",
    todayScore: "오늘의 두뇌 점수",
    scoreUnit: "점",
    doneOf: "오늘 {n} / 4 종목 완료",
    noneYet: "아직 오늘의 놀이를 시작하지 않았어요",
    todayStamp: "오늘 출석 도장 완료!",
    todayNoStamp: "놀이 하나만 해도 오늘 도장이 찍혀요",
    pickTitle: "골라서 바로 하기",
    pickSub: "하고 싶은 놀이를 하나만 골라서 해도 좋아요!",
    gameStatusDone: "{score}점 · 완료",
    gameStatusTodo: "아직 안 했어요",
    calendarTitle: "출석 달력",
    calendarCount: "{m}월에 {n}일 출석했어요",
    calendarEmpty: "아직 출석 도장이 없어요. 오늘 첫 도장을 찍어 볼까요?",
    calendarPrev: "이전 달",
    calendarNext: "다음 달",
    calendarStampLabel: "{d}일 출석 도장",
    calendarTodayLabel: "오늘",
    footerNote: "기록은 이 기기(브라우저)에만 저장돼요 · 서버로 보내지 않아요",
    resetBtn: "내 기록 지우기",
    resetConfirmTitle: "기록을 모두 지울까요?",
    resetConfirmBody: "출석 도장, 연속 출석, 오늘의 게임 점수가 이 기기에서 모두 지워져요. 지운 기록은 되돌릴 수 없어요.",
    resetYes: "네, 지울게요",
    resetNo: "아니요, 그대로 둘게요",
    resetDone: "기록을 깨끗이 지웠어요!"
  },
  streak: {
    active: "🔥 {n}일 연속 두뇌 체조 중!",
    zero: "오늘부터 1일차! 콩콩 시작해 볼까요?",
    yesterday: "어제까지 {n}일 연속! 오늘도 이어서 콩콩!",
    best: "최고 기록 {n}일",
    first: "🔥 오늘 첫 도장을 찍었어요!"
  },
  calendar: {
    weekdays: ["일", "월", "화", "수", "목", "금", "토"],
    monthLabel: "{y}년 {m}월",
    yearMonthTitle: "{y}년 {m}월 출석 달력",
    dayAria: "{d}일",
    dayTodayAria: "{d}일 오늘",
    todaySuffix: "오늘"
  },
  games: {
    order: ["match", "numbers", "colors", "change"],
    common: {
      instructionTitle: "놀이 방법",
      exit: "그만하기",
      exitConfirmTitle: "놀이를 그만할까요?",
      exitConfirmBody: "지금 하던 놀이는 기록되지 않아요.",
      exitYes: "그만하기",
      exitNo: "계속하기",
      scoreLabel: "점수",
      progressLabel: "진행"
    },
    match: {
      no: 1,
      title: "같은 그림 짝 맞추기",
      short: "짝 맞추기",
      badge: "기억력",
      emoji: "🃏",
      icon: "assets/img/icon-match.webp",
      desc: "뒤집힌 카드에서 같은 그림을 찾아요",
      howto: "카드를 한 장씩 눌러 뒤집고, 같은 그림이 나오면 짝 성공! 6쌍을 모두 맞히면 끝나요. 적은 횟수로 맞힐수록 점수가 높아요.",
      start: "카드를 뒤집어 볼까요?",
      cardBack: "?",
      cardBackAria: "뒤집힌 카드",
      cardAria: "{name} 카드",
      labels: {
        moves: "뒤집은 횟수",
        movesUnit: "번",
        pairs: "찾은 짝",
        pairsUnit: "쌍",
        timer: "걸린 시간",
        timerUnit: "초"
      },
      feedback: {
        match: "짝 찾았어요! 딩동~",
        miss: "아까워요~ 다시 기억해 봐요!",
        complete: "6쌍을 모두 맞혔어요! 짝짝짝~"
      },
      cards: [
        { id: "apple", name: "사과", img: "assets/img/card-apple.webp" },
        { id: "banana", name: "바나나", img: "assets/img/card-banana.webp" },
        { id: "strawberry", name: "딸기", img: "assets/img/card-strawberry.webp" },
        { id: "bear", name: "곰돌이", img: "assets/img/card-bear.webp" },
        { id: "chick", name: "병아리", img: "assets/img/card-chick.webp" },
        { id: "cat", name: "고양이", img: "assets/img/card-cat.webp" }
      ]
    },
    numbers: {
      no: 2,
      title: "숫자 톡톡 순서 누르기",
      short: "숫자 톡톡",
      badge: "집중력·순발력",
      emoji: "🔢",
      icon: "assets/img/icon-numbers.webp",
      desc: "1부터 12까지 차례대로 톡톡!",
      howto: "흩어져 있는 숫자를 1부터 12까지 순서대로 눌러요. 빠를수록, 실수가 적을수록 점수가 높아요. 첫 숫자를 누르면 시간이 시작돼요.",
      start: "1부터 차례대로 톡톡!",
      labels: {
        target: "다음 숫자",
        targetAria: "다음에 눌러야 할 숫자 {n}",
        progress: "누른 숫자",
        progressUnit: "개",
        timer: "걸린 시간",
        timerUnit: "초",
        mistakes: "아쉬운 터치",
        mistakesUnit: "번",
        tileAria: "숫자 {n}"
      },
      feedback: {
        wrong: "아깝다! {n}을(를) 찾아봐요!",
        complete: "1부터 12까지 모두 눌렀어요! 최고예요~"
      }
    },
    colors: {
      no: 3,
      title: "알록달록 색깔 맞히기",
      short: "색깔 맞히기",
      badge: "전두엽 스트룹 훈련",
      emoji: "🎨",
      icon: "assets/img/icon-colors.webp",
      desc: "글자가 아니라 글자의 '색깔'을 골라요",
      howto: "‘빨강’이라고 적혀 있어도 파란색으로 쓰였으면 정답은 파란색! 글자의 뜻에 속지 말고 글자의 색깔을 골라요. 5문제예요.",
      hint: "글자의 뜻이 아니라, 글자의 색깔을 보세요!",
      question: "이 글자는 무슨 색일까요?",
      counter: "문제 {i} / {n}",
      wordAria: "색깔을 맞혀야 하는 글자",
      optionAria: "{name} 색깔 고르기",
      colors: {
        red: { name: "빨강", hex: "#E53935", textOn: "#FFFFFF" },
        blue: { name: "파랑", hex: "#1E88E5", textOn: "#FFFFFF" },
        yellow: { name: "노랑", hex: "#D9A400", textOn: "#4A3B32" },
        green: { name: "초록", hex: "#2E9E5B", textOn: "#FFFFFF" },
        purple: { name: "보라", hex: "#7E57C2", textOn: "#FFFFFF" },
        orange: { name: "주황", hex: "#F4511E", textOn: "#FFFFFF" }
      },
      feedback: {
        correct: "딩동~ 맞았어요! ‘{word}’ 글자는 {ink} 색으로 쓰였어요.",
        wrong: "아쉬워요! ‘{word}’ 글자는 {ink} 색이었어요.",
        next: "다음 문제 ▶",
        result: "결과 보기 ▶"
      }
    },
    change: {
      no: 4,
      title: "시장놀이 거스름돈 계산",
      short: "거스름돈",
      badge: "실생활 암산",
      emoji: "🧺",
      icon: "assets/img/icon-money.webp",
      desc: "장 본 금액을 계산하고 거스름돈을 맞혀요",
      howto: "산 물건 값과 낸 돈을 보고 거스름돈을 골라요. 큰 버튼 4개 중에서 정답을 고르면 돼요. 5문제예요.",
      question: "거스름돈은 얼마일까요?",
      counter: "문제 {i} / {n}",
      receiptTitle: "오늘의 장바구니",
      paidLabel: "낸 돈",
      questionMark: "?",
      optionAria: "{amount}원 고르기",
      feedback: {
        correct: "딩동~ 맞았어요! {paid}원 - {total}원 = {change}원",
        wrong: "아쉬워요! {paid}원 - {total}원 = {change}원이에요.",
        next: "다음 문제 ▶",
        result: "결과 보기 ▶"
      },
      items: [
        { name: "사과", price: 1800, emoji: "🍎" },
        { name: "우유", price: 1200, emoji: "🥛" },
        { name: "바나나", price: 2000, emoji: "🍌" },
        { name: "계란", price: 3000, emoji: "🥚" },
        { name: "식빵", price: 2500, emoji: "🍞" },
        { name: "딸기", price: 3500, emoji: "🍓" },
        { name: "귤", price: 2500, emoji: "🍊" },
        { name: "오이", price: 1000, emoji: "🥒" },
        { name: "당근", price: 1500, emoji: "🥕" },
        { name: "사이다", price: 1500, emoji: "🥤" }
      ]
    }
  },
  praise: {
    overall: [
      { min: 90, messages: [
        "번쩍번쩍! 오늘 두뇌가 반짝반짝 빛났어요!",
        "최고예요! 콩콩 선생님이 엄지를 번쩍 들었어요!",
        "머리가 쌩쌩~ 오늘 두뇌 컨디션 최고예요!",
        "와! 이 정도면 오늘의 두뇌 챔피언이에요!"
      ]},
      { min: 75, messages: [
        "짝짝짝! 아주 잘했어요! 내일은 더 반짝일 거예요.",
        "콩콩! 두뇌가 기분 좋게 깨어났어요!",
        "훌륭해요! 꾸준히 하면 두뇌가 더 쌩쌩해져요."
      ]},
      { min: 60, messages: [
        "잘했어요! 조금만 더 하면 두뇌가 더 쌩쌩해져요.",
        "오늘도 해냈어요! 꾸준함이 최고의 두뇌 영양제예요.",
        "콩콩! 한 걸음씩 두뇌가 건강해지고 있어요."
      ]},
      { min: 0, messages: [
        "천천히 해도 괜찮아요! 매일 한 번씩만 해도 두뇌는 점점 좋아져요.",
        "오늘의 도전 완료! 내일은 더 잘될 거예요.",
        "끝까지 해낸 것이 제일 대단해요! 내일 또 만나요."
      ]}
    ],
    perGame: [
      { min: 90, messages: ["완벽에 가까워요! 번쩍번쩍 좋아요~", "딩동~ 최고 점수예요!"] },
      { min: 70, messages: ["짝짝짝! 아주 잘했어요!", "콩콩! 실력이 쑥쑥 자라요~"] },
      { min: 0, messages: ["끝까지 해낸 게 대단해요! 한 번 더 하면 더 잘돼요.", "괜찮아요! 매일 하다 보면 금방 늘어요."] }
    ],
    stars: {
      three: "별 세 개! 최고예요",
      two: "별 두 개! 잘했어요",
      one: "별 한 개! 끝까지 해냈어요"
    }
  },
  result: {
    gameDoneTitle: "{title} 완료!",
    starsAria: "{n}개 별",
    gameScoreLabel: "이 놀이 점수",
    todayTitle: "오늘의 두뇌 점수",
    todayPartial: "오늘 {n} / 4 종목 완료",
    todayAll: "오늘의 4종 코스 모두 완료!",
    nextGame: "다음 놀이 이어하기",
    again: "한 번 더 하기",
    home: "홈으로",
    seeCard: "🏅 오늘의 완료 카드 보기",
    saveCard: "📸 완료 카드 저장하기",
    share: "공유하기",
    copyLink: "링크 복사",
    copied: "링크를 복사했어요! 가족·친구에게 붙여넣어 보내 보세요.",
    shareText: "오늘의 두뇌 점수 {score}점! 콩콩 두뇌 체조 한 판 했어요 🐰🧠",
    shareTitle: "콩콩 두뇌 체조 — 오늘의 두뇌 점수 {score}점",
    allDoneTitle: "오늘의 4종 코스 완주!",
    allDoneSub: "오늘도 두뇌를 콩콩 깨웠어요. 정말 수고했어요!",
    scoreOf: "/ 100",
    noGamesYet: "아직 오늘의 기록이 없어요. 놀이를 먼저 해 볼까요?",
    backToHome: "홈으로",
    betweenNote: "잠깐! 다음 놀이 전에 물 한 잔 마셔요 💧",
    adLabel: "광고",
    allGames: "오늘의 놀이 점수",
    notPlayed: "아직 안 했어요",
    pointsShort: "{score}점"
  },
  card: {
    filename: "konkong-brain-{date}.png",
    header: "콩콩 두뇌 체조",
    dateTemplate: "{y}년 {m}월 {d}일 {w}요일",
    scoreLabel: "오늘의 두뇌 점수",
    scoreUnit: "점",
    streak: "🔥 {n}일 연속 두뇌 체조 중!",
    streakZero: "오늘 첫 두뇌 체조 도장!",
    notPlayed: "아직 안 했어요",
    stampTop: "콩콩",
    stampBottom: "완료",
    stampAria: "오늘의 두뇌 체조 완료 도장",
    footer: "매일 5분, 콩콩 두뇌 체조",
    footerUrl: "son-1980.github.io/test/brain/",
    modalTitle: "오늘의 완료 카드가 완성됐어요!",
    modalHint: "사진 앱에 저장됐어요. 안 보이면 카드를 길게 눌러 ‘이미지 저장’을 눌러 주세요.",
    saveAgain: "다시 저장하기",
    close: "닫기",
    generating: "카드를 만들고 있어요..."
  },
  install: {
    button: "📱 바탕화면에 바로 설치하기",
    buttonReady: "📱 바탕화면에 바로 설치하기",
    buttonGuide: "📱 폰 바탕화면에 앱처럼 놓기",
    buttonSub: "아이콘 한 번으로 매일 콩콩! 앱처럼 열려요",
    modalTitle: "폰 바탕화면에 아이콘 놓기",
    modalIntro: "아래 순서대로 따라 하면, 다음부터는 홈 화면의 콩콩 토끼 아이콘을 눌러 바로 열 수 있어요!",
    tabs: { android: "안드로이드", iphone: "아이폰" },
    stepLabel: "순서 {n}",
    android: [
      "크롬(Chrome)이나 삼성 인터넷으로 이 페이지를 열고, 오른쪽 위 ⋮ 메뉴를 누르세요.",
      "‘홈 화면에 추가’ 또는 ‘앱 설치’를 누르세요.",
      "‘추가’를 누르면 끝! 홈 화면에 콩콩 토끼 아이콘이 생겨요. 🎉"
    ],
    iphone: [
      "사파리(Safari)로 이 페이지를 열고, 아래쪽 공유 버튼(□↑)을 누르세요.",
      "목록에서 ‘홈 화면에 추가’를 찾아 누르세요.",
      "오른쪽 위 ‘추가’를 누르면 끝! 홈 화면에 콩콩 토끼 아이콘이 생겨요. 🎉"
    ],
    inapp: "카카오톡 같은 앱 안에서 열었다면, 오른쪽 위 ⋮(또는 …)을 눌러 ‘다른 브라우저로 열기’를 한 다음 위 순서대로 해 주세요.",
    installNow: "지금 바로 앱 설치하기",
    installNowSub: "버튼을 누르면 설치 창이 뜨고, ‘설치’를 누르면 홈 화면에 추가돼요.",
    installedHint: "이미 앱처럼 열려 있어요! 홈 화면의 콩콩 토끼 아이콘을 눌러 들어오세요.",
    installedToast: "홈 화면에 콩콩 두뇌 체조를 설치했어요! 🎉",
    dismissedToast: "설치는 언제든 홈의 설치 버튼으로 다시 할 수 있어요.",
    close: "닫기",
    guideOnlyNote: "이 브라우저에서는 자동 설치 창이 열리지 않아요. 위 순서대로 직접 추가해 주세요."
  },
  tips: {
    title: "두뇌 건강 팁",
    subtitle: "매일 조금씩 실천하면 좋은 생활 속 두뇌 건강 이야기",
    back: "홈으로 돌아가기",
    articles: [
      {
        emoji: "🌱",
        title: "두뇌는 쓸수록 좋아져요",
        summary: "새로운 것에 도전하면 뇌의 연결망이 더 촘촘해져요.",
        body: [
          "어르신들도 새로운 걸 배우면 뇌 속 신경세포 연결이 새로 자란다고 알려져 있어요. 나이가 들었다고 두뇌가 멈추는 건 아니에요.",
          "매일 조금씩 새로운 자극을 주세요. 오늘의 두뇌 체조도, 새로운 요리도, 낯선 길로 산책하기도 모두 좋은 자극이에요."
        ]
      },
      {
        emoji: "⏰",
        title: "하루 5분, 꾸준함이 이겨요",
        summary: "한 번에 많이보다, 매일 같은 시간에 조금씩이 최고예요.",
        body: [
          "두뇌 훈련은 힘들게 오래 하기보다 매일 짧게 반복할 때 효과가 좋아요. ‘콩콩 두뇌 체조’ 4종이면 5분이면 충분해요.",
          "아침 식사 후, 점심 후 졸릴 때, 저녁 TV 보기 전처럼 매일 같은 시간을 정해 두면 습관이 되기 쉬워요. 출석 도장이 쌓이는 걸 보며 같이 해 보세요."
        ]
      },
      {
        emoji: "🚶",
        title: "걷기와 두뇌 체조는 환상의 짝꿍",
        summary: "가볍게 걷는 것만으로 뇌로 가는 피가 잘 통해요.",
        body: [
          "하루 20~30분 가볍게 걷는 것만으로도 기억력을 담당하는 뇌 부위에 좋은 자극이 된다고 해요.",
          "집 앞 공원을 한 바퀴 걷고 나서 두뇌 체조를 하면 머리도 몸도 개운해져요. 무리하지 말고 옆 사람과 대화할 수 있을 정도의 속도면 충분해요."
        ]
      },
      {
        emoji: "🥗",
        title: "잘 먹고 푹 자면 기억력이 쑥쑥",
        summary: "물, 생선, 견과류, 그리고 푹 자는 잠이 두뇌의 영양이에요.",
        body: [
          "물을 자주 마시고, 등푸른생선·견과류·채소·과일을 골고루 챙겨 드세요. 술은 적을수록 좋아요.",
          "잠은 자는 동안 오늘 본 것을 정리해 기억으로 저장하는 시간이에요. 잘 때는 몇 시에 자고 몇 시에 일어나는지 규칙적으로 해 보세요."
        ]
      },
      {
        emoji: "💬",
        title: "사람과 이야기 나누면 두뇌가 깨어나요",
        summary: "수다 한 판이 최고의 두뇌 운동이에요.",
        body: [
          "가족이나 친구와 이야기하고 웃는 것은 기억력·집중력·언어 능력을 한꺼번에 쓰는 훌륭한 두뇌 운동이에요.",
          "오늘의 완료 카드를 가족에게 보여 주거나, 아이·손주와 함께 게임을 해 보세요. 함께 하면 더 즐겁고 오래 기억에 남아요."
        ]
      },
      {
        emoji: "📝",
        title: "메모하고, 큰 소리로 읽어요",
        summary: "잊어버리는 건 자연스러워요. 대신 자주 꺼내 쓰는 습관을 들여요.",
        body: [
          "오늘 할 일은 눈에 잘 보이는 곳에 적어 두고, 글을 읽을 때는 조금 큰 소리로 읽어 보세요. 보고·말하고·듣는 여러 감각을 함께 쓰면 기억에 더 오래 남아요.",
          "길을 잃거나 물건을 자주 두고 잊는다면, 가까운 가족에게 알리고 필요하면 가까운 병원(신경과·정신건강의학과)이나 치매안심센터에 상담해 보세요. 미리 확인하는 것이 가장 좋은 방법이에요."
        ]
      }
    ],
    disclaimer: "이 내용은 생활 속 두뇌 건강을 위한 참고 정보예요. 의학적 진단이나 치료를 대신하지 않으며, 걱정되는 증상이 있으면 전문 의료기관과 상담해 주세요."
  },
  about: {
    title: "콩콩 두뇌 체조 소개",
    subtitle: "어르신도 아이도 함께 즐기는 무료 두뇌 놀이터",
    intro: "콩콩 두뇌 체조는 어르신도 아이도 함께 즐기는 무료 두뇌 놀이터예요. 하루 5분, 4가지 미니게임으로 기억력·집중력·전두엽·암산을 골고루 깨워요.",
    sections: [
      {
        heading: "이런 분께 좋아요",
        list: [
          "매일 두뇌를 깨워 주는 습관을 만들고 싶은 어르신",
          "할머니·할아버지와 재밌게 놀 아이",
          "일하다 잠깐 머리를 식히고 싶은 분"
        ]
      },
      {
        heading: "들어 있는 놀이 4종",
        list: [
          "① 같은 그림 짝 맞추기 — 기억력",
          "② 숫자 톡톡 순서 누르기 — 집중력·순발력",
          "③ 알록달록 색깔 맞히기 — 전두엽 스트룹 훈련",
          "④ 시장놀이 거스름돈 계산 — 실생활 암산"
        ]
      },
      {
        heading: "이런 점이 좋아요",
        list: [
          "큰 글씨와 큰 버튼으로 누르기 쉬워요",
          "귀여운 콩콩 토끼가 함께 놀아 줘요",
          "기록은 내 폰 안에만 저장돼요 (서버로 보내지 않아요)",
          "매일 출석 도장과 연속 출석으로 매일 놀이 습관을 만들어요",
          "폰 바탕화면에 앱처럼 설치해서 아이콘 한 번으로 열 수 있어요"
        ]
      }
    ],
    notice: "콩콩 두뇌 체조는 무료로 누구나 이용할 수 있으며, 서비스 운영을 위해 화면 아래에 광고가 표시될 수 있어요. 재미와 두뇌 건강 습관을 돕기 위한 콘텐츠로, 의학적 진단이나 치료를 대신하지 않아요.",
    contactLabel: "문의·오류 신고",
    back: "홈으로 돌아가기"
  },
  privacy: {
    title: "개인정보처리방침",
    subtitle: "콩콩 두뇌 체조는 이용자의 개인정보를 서버로 모으지 않아요.",
    intro: "모든 게임 기록과 설정은 이용자의 브라우저(localStorage)에만 저장되며 서버로 전송되지 않아요.",
    updated: "시행일: 2026년 12월 18일",
    sections: [
      {
        heading: "1. 수집하는 정보",
        paragraphs: [
          "이 서비스는 회원가입·로그인이 없고, 이름·전화번호·이메일 같은 개인정보를 요구하지 않아요."
        ],
        list: [
          "소리 켜기/끄기 설정 — 다음 방문 때도 설정을 유지해요",
          "놀이별 오늘의 점수 — 오늘의 두뇌 점수와 완료 카드에 표시해요",
          "출석한 날짜 — 출석 달력 도장과 연속 출석에 표시해요"
        ]
      },
      {
        heading: "2. 저장 위치와 목적",
        paragraphs: [
          "위 내용은 이용자 기기의 브라우저 저장소에만 저장돼요. 서버에 보내거나 다른 사람과 나누지 않아요."
        ]
      },
      {
        heading: "3. 보관과 삭제",
        paragraphs: [
          "저장된 내용은 이용자 기기에만 있어요. 홈 화면 아래 ‘내 기록 지우기’를 누르거나 브라우저의 ‘사이트 데이터 삭제’로 언제든 바로 지울 수 있어요."
        ]
      },
      {
        heading: "4. 광고와 쿠키",
        paragraphs: [
          "화면 일부에 구글 애드센스 등 제3자 광고가 표시될 수 있어요. 이 경우 광고 사업자가 더 관련성 높은 광고를 위해 쿠키를 사용할 수 있으며, 이는 해당 사업자의 개인정보처리방침을 따라요. 광고는 이용자 개인을 식별하지 않아요."
        ]
      },
      {
        heading: "5. 공유 기능",
        paragraphs: [
          "‘공유하기·링크 복사’를 누르면 이용자가 선택한 앱이나 기기의 공유 기능을 통해서만 주소가 전달돼요. 완료 카드 이미지는 기기 안에서 만들어지며 서버에 저장되지 않아요."
        ]
      },
      {
        heading: "6. 어린이 이용자",
        paragraphs: [
          "아이도 안심하고 사용할 수 있도록 개인정보를 받지 않고, 아이디·비밀번호·결제 없이 모든 기능을 무료로 쓸 수 있어요."
        ]
      }
    ],
    contactHeading: "7. 문의",
    contactText: "개인정보 처리에 관한 문의는 아래 창구로 남겨 주세요.",
    back: "홈으로 돌아가기"
  },
  terms: {
    title: "이용약관",
    subtitle: "콩콩 두뇌 체조를 즐겁게 이용하기 위한 약속",
    updated: "시행일: 2026년 12월 18일",
    sections: [
      {
        heading: "1. 목적",
        paragraphs: ["이 약관은 ‘콩콩 두뇌 체조’(이하 ‘서비스’)의 이용과 관련된 사항을 안내해요."]
      },
      {
        heading: "2. 서비스 내용",
        paragraphs: ["서비스는 어르신과 아이가 함께 즐기는 두뇌 놀이 4종과 출석 도장·연속 출석·완료 카드 기능을 무료로 제공해요. 서비스를 더 좋게 만들기 위해 내용은 미리 알리고 바뀔 수 있어요."]
      },
      {
        heading: "3. 건강 정보 안내",
        paragraphs: ["서비스의 게임과 ‘두뇌 건강 팁’은 재미와 생활 습관을 돕기 위한 정보이며, 의학적 진단·치료·예방을 보장하지 않아요. 건강에 걱정되는 점이 있으면 의료 전문가와 상담해 주세요."]
      },
      {
        heading: "4. 이용자의 의무",
        paragraphs: ["서비스를 즐겁게 이용해 주세요. 다른 사람의 이용을 방해하거나 서비스를 불법적인 목적으로 이용해서는 안 돼요."]
      },
      {
        heading: "5. 지식재산권 및 광고",
        paragraphs: ["서비스의 글·그림·캐릭터는 서비스 운영자에게 있어요. 서비스 운영을 위해 화면 일부에 광고가 표시될 수 있어요."]
      },
      {
        heading: "6. 책임의 한계",
        paragraphs: ["서비스는 ‘있는 그대로’ 제공되며, 게임 결과와 점수는 참고용이에요. 서비스 이용으로 생긴 손해에 대해 운영자는 고의나 중대한 과실이 없는 한 책임을 지지 않아요."]
      },
      {
        heading: "7. 준거법",
        paragraphs: ["이 약관은 대한민국 법률에 따라 해석돼요."]
      }
    ],
    contactHeading: "8. 문의",
    contactText: "서비스에 관한 문의는 아래 창구로 남겨 주세요.",
    back: "홈으로 돌아가기"
  },
  nav: {
    tips: "두뇌 건강 팁",
    about: "서비스 소개",
    privacy: "개인정보처리방침",
    terms: "이용약관"
  },
  footer: {
    linksTitle: "더 알아보기",
    note: "기록은 이 기기(브라우저)에만 저장돼요 · 서버로 보내지 않아요"
  },
  ads: {
    label: "광고",
    placeholder: "광고 자리 · 애드센스 승인 후 여기에 광고가 표시돼요"
  },
  errors: {
    notFoundTitle: "앗, 길을 잃었어요",
    notFoundBody: "찾으시는 화면이 없어요. 홈으로 돌아가 볼까요?",
    goHome: "홈으로 돌아가기",
    storageWarn: "브라우저 저장 공간을 쓸 수 없어 이번 화면에서만 기록돼요."
  }
};
