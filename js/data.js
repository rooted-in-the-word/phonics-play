/* ============================================================
   PhonicsPlay — Data Layer
   캐릭터, 파닉스 영상, 플래시카드, 봇 스크립트 데이터
   ============================================================ */

// ── 1. 캐릭터 데이터 ──────────────────────────────────────────
const CHARACTERS = [
  {
    id: 'pikachu',
    emoji: '⚡',
    name: '피카츄 선생님',
    desc: '장난꾸러기 전기 선생님!',
    personality: 'playful',
    color: '#ffd700',
    greet: (name) => `야호! 나 피카츄야! ${name}아, 오늘 나랑 같이 파닉스 레벨업 해보자!! ⚡ 준비됐어?`,
    praise: ['피카피카!! 완전 최고야!! ⚡', '우와 대박! 넌 진짜 천재인 것 같은데?? 😄', '야 이거 나도 처음엔 몰랐는데!! 엄청 잘한다!!'],
    encourage: ['괜찮아 괜찮아~ 다시 해봐! 나도 처음엔 틀렸다고!', '에이 이게 뭐야~ 다시! 넌 할 수 있어!', '틀려도 돼! 틀려봐야 느는 거거든! 고고!!'],
    jokes: ['왜 알파벳 A가 무서워? B(bee, 벌)가 뒤에 있거든! 🐝 하하하!', '선생님이 제일 좋아하는 글자가 뭔지 알아? E! 왜냐면 나 피카E-츄거든!! ⚡']
  },
  {
    id: 'cat',
    emoji: '🐱',
    name: '냥냥 선생님',
    desc: '상냥하고 친절한 고양이!',
    personality: 'gentle',
    color: '#ff9f43',
    greet: (name) => `안녕~ 나는 냥냥 선생님이야 🐱 ${name}아 만나서 반가워! 오늘 같이 천천히 해보자~`,
    praise: ['냥냥~ 정말 잘했어!! 🐱💕', '와, 너 진짜 잘한다! 냥냥이 깜짝 놀랐어~', '완벽해! 냥냥이 너무 기뻐! 🌟'],
    encourage: ['괜찮아~ 천천히 해도 돼 😊', '냥냥이 옆에 있을게! 다시 해봐~', '잘 하고 있어! 조금만 더!'],
    jokes: []
  },
  {
    id: 'dino',
    emoji: '🦕',
    name: '디노 선생님',
    desc: '호기심 왕! 공룡 박사!',
    personality: 'curious',
    color: '#22c55e',
    greet: (name) => `RAWR~!! 나는 디노야! 🦕 ${name}아 안녕! 공룡도 파닉스 공부해! 같이 하자!`,
    praise: ['RAWR!! 최고다!! 🦕🎉', '공룡도 몰랐던 걸 알았어!! 천재!!', '와~~ 디노보다 잘한다!! 대단해!!'],
    encourage: ['공룡도 처음엔 틀렸어~ 괜찮아!', '다시 한번! 넌 공룡보다 강하니까!', 'RAWR!! 할 수 있어!!'],
    jokes: ['공룡이 영어 잘하면 뭐가 돼? 다이노-소어(dinosaur, 공부하는 공룡)!! 하하!! 🦕']
  },
  {
    id: 'unicorn',
    emoji: '🦄',
    name: '유니 선생님',
    desc: '마법 같은 칭찬 전문!',
    personality: 'encouraging',
    color: '#a855f7',
    greet: (name) => `✨ 반짝반짝~ 나는 유니야! 🦄 ${name}아, 너는 이미 특별한 아이야! 오늘도 빛날 준비 됐지?`,
    praise: ['✨ 마법 같아!! 진짜 너무 잘했어!!', '🦄 유니가 예언했어! 넌 영어 천재가 될 거야!!', '반짝반짝 빛나는 답이야!! 완벽해!! ⭐'],
    encourage: ['괜찮아~ 마법은 연습이 필요하거든! 🦄', '넌 할 수 있어! 유니가 믿어!!', '틀려도 괜찮아~ 다시 하면 마법이 생기니까! ✨'],
    jokes: []
  },
  {
    id: 'fox',
    emoji: '🦊',
    name: '여우 선생님',
    desc: '똑똑하고 재치있는 선생님!',
    personality: 'clever',
    color: '#ef4444',
    greet: (name) => `안녕! 나는 여우 선생님이야 🦊 ${name}아, 여우처럼 영리하게 파닉스 정복해보자!`,
    praise: ['오호~ 역시! 여우처럼 똑똑하네!! 🦊', '완벽한 답이야!! 대단해!!', '내가 봐도 너 진짜 잘한다!!'],
    encourage: ['생각해봐~ 여우는 생각을 많이 해서 똑똑해진 거야!', '다시 한번 차근차근 생각해봐!', '괜찮아! 천천히 해도 돼~'],
    jokes: ['여우가 영어를 배우면? 여우 잘하FOX(폭스)!! 🦊 어때?']
  },
  {
    id: 'panda',
    emoji: '🐼',
    name: '판다 선생님',
    desc: '포근하고 인내심 많은 선생님!',
    personality: 'patient',
    color: '#475569',
    greet: (name) => `안녕~ 나는 판다야 🐼 ${name}아, 오늘 같이 천천히 맛있는 파닉스 공부 해보자!`,
    praise: ['🐼 판다도 좋아하는 답이야!! 최고!!', '오~ 잘했어!! 판다 기분이 너무 좋아!!', '대나무만큼 쑥쑥 느는 것 같은데!! 👍'],
    encourage: ['괜찮아~ 판다도 처음엔 느렸어! 천천히 해~', '서두르지 마! 판다처럼 여유롭게!', '다시 해봐~ 할 수 있어!'],
    jokes: []
  }
];

// ── 2. 성향 태그 데이터 ────────────────────────────────────────
const PERSONALITY_TAGS = [
  { id: 'playful',     label: '장난기 많아요 😄',    icon: '😄' },
  { id: 'shy',         label: '수줍음이 많아요 🙈',   icon: '🙈' },
  { id: 'competitive', label: '지기 싫어해요 🏆',     icon: '🏆' },
  { id: 'short_focus', label: '집중력이 짧아요 ⚡',   icon: '⚡' },
  { id: 'praise',      label: '칭찬에 반응해요 💕',   icon: '💕' },
  { id: 'curious',     label: '호기심이 많아요 🔍',   icon: '🔍' },
  { id: 'active',      label: '활발해요 🏃',           icon: '🏃' },
  { id: 'careful',     label: '신중해요 🤔',           icon: '🤔' }
];

// ── 3. 파닉스 영상 목록 (YouTube) ─────────────────────────────
const PHONICS_VIDEOS = [
  {
    id: 'alphablocks_a',
    title: 'Alphablocks — A 소리 배우기',
    embedId: 'hq3yfQnllfQ',
    letter: 'A',
    level: '기초'
  },
  {
    id: 'alphablocks_b',
    title: 'Alphablocks — B 소리 배우기',
    embedId: 'qCmIBCbmGu8',
    letter: 'B',
    level: '기초'
  },
  {
    id: 'alphablocks_c',
    title: 'Alphablocks — C 소리 배우기',
    embedId: 'Vy_0ks-2WKA',
    letter: 'C',
    level: '기초'
  },
  {
    id: 'kids_phonics',
    title: 'Kids vs Phonics — ABC Song',
    embedId: '0JRNVVAr0vI',
    letter: 'ABC',
    level: '기초'
  },
  {
    id: 'phonics_song',
    title: 'Phonics Song — A to Z',
    embedId: '4UMbFaFe7tA',
    letter: 'A-Z',
    level: '전체'
  }
];

// ── 4. 플래시카드 데이터 ──────────────────────────────────────
const FLASHCARDS = [
  { letter: 'A', word: '🍎 Apple',  sound: '/æ/' },
  { letter: 'B', word: '🍌 Banana', sound: '/b/'  },
  { letter: 'C', word: '🐱 Cat',    sound: '/k/'  },
  { letter: 'D', word: '🐕 Dog',    sound: '/d/'  },
  { letter: 'E', word: '🥚 Egg',    sound: '/ɛ/'  },
  { letter: 'F', word: '🐸 Frog',   sound: '/f/'  },
  { letter: 'G', word: '🍇 Grape',  sound: '/ɡ/'  },
  { letter: 'H', word: '🏠 House',  sound: '/h/'  },
  { letter: 'I', word: '🍦 Ice',    sound: '/aɪ/' },
  { letter: 'J', word: '🧃 Juice',  sound: '/dʒ/' }
];

// ── 5. 타자 게임 단어 목록 ────────────────────────────────────
const TYPING_WORDS = [
  { word: 'apple',  emoji: '🍎' },
  { word: 'ball',   emoji: '⚽' },
  { word: 'cat',    emoji: '🐱' },
  { word: 'dog',    emoji: '🐕' },
  { word: 'egg',    emoji: '🥚' },
  { word: 'fish',   emoji: '🐠' },
  { word: 'goat',   emoji: '🐐' },
  { word: 'hat',    emoji: '🎩' },
  { word: 'ink',    emoji: '🖊️' },
  { word: 'jam',    emoji: '🍓' },
  { word: 'kite',   emoji: '🪁' },
  { word: 'lion',   emoji: '🦁' }
];

// ── 6. 학부모 온보딩 질문 스크립트 ──────────────────────────
const ONBOARDING_SCRIPT = [
  {
    id: 'greeting',
    type: 'bot',
    text: '안녕하세요! 👋 저는 PhonicsPlay 상담봇이에요. 아이 맞춤형 학습을 위해 몇 가지 여쭤볼게요. 아이의 이름이 어떻게 되나요?',
    input: 'text',
    field: null,
    placeholder: '예: 민준, 지아...'
  },
  {
    id: 'ask_name',
    type: 'bot',
    text: (name) => `${name}! 귀여운 이름이네요 😊 ${name}이는 몇 살인가요?`,
    input: 'quick',
    field: 'age',
    options: ['5세', '6세', '7세', '8세', '9세 이상']
  },
  {
    id: 'ask_personality',
    type: 'bot',
    text: (name) => `${name}이의 성격을 알려주시면 선생님 말투를 맞춰드려요! 해당되는 것을 골라주세요 😄`,
    input: 'multi_quick',
    field: 'personality',
    options: ['장난기 많아요 😄', '수줍음이 많아요 🙈', '지기 싫어해요 🏆', '집중력이 짧아요 ⚡', '칭찬에 반응해요 💕', '호기심이 많아요 🔍']
  },
  {
    id: 'ask_level',
    type: 'bot',
    text: '파닉스 학습 경험이 있나요?',
    input: 'quick',
    field: 'level',
    options: ['완전 처음이에요 🌱', '조금 알아요 🌿', '복습이 필요해요 📚']
  },
  {
    id: 'ask_character',
    type: 'bot',
    text: (name) => `${name}이가 좋아하는 캐릭터나 동물이 있나요? (예: 피카츄, 공룡, 고양이...)`,
    input: 'text',
    field: 'favoriteChar',
    placeholder: '예: 피카츄, 공룡, 고양이, 토끼...'
  },
  {
    id: 'ask_goal',
    type: 'bot',
    text: '오늘 학습 목표를 선택해주세요!',
    input: 'quick',
    field: 'goal',
    options: ['알파벳 소리 배우기 🔤', '파닉스 단어 익히기 📖', '단어 쓰기 연습 ✏️']
  },
  {
    id: 'complete',
    type: 'bot',
    text: null, // 동적 생성
    input: 'action',
    field: null
  }
];

// ── 7. 봇 코칭 스크립트 ──────────────────────────────────────
const COACHING_SCRIPT = [
  {
    id: 'intro',
    bot: (char, name) => `${char.emoji} 오늘 공부 어땠어, ${name}아?`,
    options: ['재밌었어요! 😄', '좀 어려웠어요 😅', '그냥 그랬어요 🤔']
  },
  {
    id: 'video_q',
    bot: (char) => `${char.emoji} 오늘 영상에서 어떤 소리가 기억나?`,
    options: ['A! /æ/ 소리요!', 'B! /b/ 소리요!', 'C! /k/ 소리요!', '잘 모르겠어요 😅']
  },
  {
    id: 'practice_q',
    bot: (char) => `${char.emoji} 그럼 선생님이 물어볼게! 🍎는 영어로 뭐야?`,
    options: ['Apple!', 'Orange!', 'Banana!']
  },
  {
    id: 'encourage',
    bot: (char, name) => `${char.emoji} ${name}아, 오늘 정말 열심히 했어! 내일도 같이 공부하자!`,
    options: ['네! 또 올게요! 😄', '재밌었어요! 🎉', '선생님 또 봐요! 👋']
  }
];

// ── 8. 부모 리포트 코멘트 템플릿 ─────────────────────────────
const REPORT_COMMENTS = {
  playful: (name, score) =>
    `${name} 어린이는 오늘 활발하고 즐겁게 학습에 참여했어요! 플래시카드에서 ${score}개를 맞히며 뛰어난 기억력을 보여줬답니다. 게임 요소에 특히 반응이 좋아서 경쟁 요소가 있는 학습이 효과적일 것 같아요.`,
  shy: (name, score) =>
    `${name} 어린이는 오늘 차분하게 집중하며 학습했어요. 플래시카드 ${score}개를 천천히, 그러나 정확하게 맞혔어요. 칭찬과 격려에 밝게 반응했고, 자신감이 조금씩 자라고 있는 것 같아요! 꾸준히 응원해주세요 💕`,
  competitive: (name, score) =>
    `${name} 어린이는 오늘 뛰어난 집중력으로 학습에 임했어요! 타자 게임에서 특히 높은 점수를 기록했고, 도전 정신이 강해서 어려운 단어도 포기하지 않았어요. 목표를 설정해주시면 더 열심히 할 것 같아요 🏆`,
  default: (name, score) =>
    `${name} 어린이가 오늘 파닉스 학습 1사이클을 완료했어요! 플래시카드 ${score}개를 맞히고, 파닉스 영상도 집중해서 시청했어요. 꾸준한 반복 학습이 영어 실력의 지름길이에요 📚`
};

const NEXT_LESSONS = [
  'A, B, C 소리를 복습하고 D, E, F 소리를 배워봐요!',
  '오늘 배운 단어들로 짧은 문장 만들기에 도전해봐요!',
  '파닉스 블렌딩(두 소리 합치기)을 연습해봐요! 예: c+at = cat',
  'CVC 패턴 단어(자음+모음+자음)를 집중적으로 연습해봐요!'
];
