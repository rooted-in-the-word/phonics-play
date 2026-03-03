/* ============================================================
   PhonicsPlay — App Logic (app.js)
   ============================================================ */

// ── 전역 상태 ─────────────────────────────────────────────────
const STATE = {
  // 학부모 입력 데이터
  childName: '',
  childAge: '',
  personality: [],
  level: '',
  favoriteChar: '',
  goal: '',

  // 학습 상태
  selectedChar: null,
  currentStep: 0,
  completedSteps: [],

  // 플래시카드
  cardIndex: 0,
  cardFlipped: false,
  correctCount: 0,
  wrongCards: [],

  // 타자 게임
  typingIndex: 0,
  typingScore: 0,
  typingStreak: 0,

  // 코칭
  coachStep: 0,

  // 온보딩 진행
  onboardingStep: 0,
  onboardingData: {},
  selectedPersonalities: [],

  // 영상
  videoIndex: 0,

  // 크레딧
  credits: 5000
};

// ── 초기화 ────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  updateCreditDisplay();
  buildVideoDots();
  buildTypingKeyboard();
});

// ── 유틸 함수 ─────────────────────────────────────────────────
function $(id) { return document.getElementById(id); }
function show(id) { const el = $(id); if (el) { el.classList.remove('hidden'); el.classList.add('mode-enter'); } }
function hide(id) { const el = $(id); if (el) el.classList.add('hidden'); }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function updateCreditDisplay() {
  $('creditCount').textContent = STATE.credits.toLocaleString();
}

// ============================================================
// 모드 전환
// ============================================================
function switchMode(mode) {
  // 모든 모드 숨기기
  document.querySelectorAll('.mode-screen').forEach(el => {
    el.classList.remove('active');
    el.style.display = 'none';
  });

  // 토글 버튼 업데이트
  $('btnParentMode').classList.remove('active');
  $('btnKidMode').classList.remove('active');
  $('modeToggleWrap').style.display = 'flex';

  if (mode === 'parent') {
    const el = $('parentMode');
    el.style.display = 'block';
    el.classList.add('active', 'mode-enter');
    $('btnParentMode').classList.add('active');
    document.body.style.background = '#f0f4ff';
  } else if (mode === 'kid') {
    const el = $('kidMode');
    el.style.display = 'block';
    el.classList.add('active', 'mode-enter');
    $('btnKidMode').classList.add('active');
    document.body.style.background = '#fff8e7';
    initKidMode();
  } else if (mode === 'report') {
    const el = $('reportMode');
    el.style.display = 'block';
    el.classList.add('active', 'mode-enter');
    $('modeToggleWrap').style.display = 'none';
    document.body.style.background = '#f8fafc';
    buildReport();
  }

  window.scrollTo(0, 0);
}

// 학습 모드 진입 요청 (PIN 없이 학부모 정보 완료 시에만)
function requestKidMode() {
  if (!STATE.childName) {
    alert('먼저 학부모 온보딩을 완료해주세요!');
    return;
  }
  switchMode('kid');
}

// 학부모 모드 복귀 PIN 확인
function requestParentMode() {
  buildPinQuestion();
  $('pinModal').classList.add('show');
}

function requestKidModeFromBtn() {
  if (!STATE.childName) {
    // 온보딩 먼저
    startOnboarding();
    return;
  }
  switchMode('kid');
}

// ── PIN 모달 ──────────────────────────────────────────────────
function buildPinQuestion() {
  const questions = [
    { q: '다음 중 더 큰 수는?', opts: ['7', '3'], correct: '7' },
    { q: '3 + 5 = ?', opts: ['8', '6', '9'], correct: '8' },
    { q: '10 - 4 = ?', opts: ['5', '6', '7'], correct: '6' },
    { q: '2 × 3 = ?', opts: ['5', '6', '7'], correct: '6' }
  ];
  const q = questions[Math.floor(Math.random() * questions.length)];
  $('pinQuestion').textContent = q.q;
  const optsEl = $('pinOptions');
  optsEl.innerHTML = '';
  q.opts.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'pin-opt-btn';
    btn.textContent = opt;
    btn.onclick = () => {
      if (opt === q.correct) {
        closePin();
        switchMode('parent');
      } else {
        btn.style.borderColor = '#ef4444';
        btn.style.color = '#ef4444';
        setTimeout(() => { btn.style.borderColor = ''; btn.style.color = ''; }, 800);
      }
    };
    optsEl.appendChild(btn);
  });
}
function closePin() { $('pinModal').classList.remove('show'); }

// ============================================================
// 학부모 온보딩
// ============================================================
function startOnboarding() {
  hide('landingSection');
  show('onboardingSection');
  STATE.onboardingStep = 0;
  STATE.selectedPersonalities = [];
  $('parentChat').innerHTML = '';
  runOnboarding();
}

async function runOnboarding() {
  const step = ONBOARDING_SCRIPT[STATE.onboardingStep];
  if (!step) return;

  clearQuickBtns();
  hide('chatInputArea');

  // 타이핑 인디케이터
  showTypingIndicator();
  await sleep(900);
  removeTypingIndicator();

  // 봇 메시지 출력
  let text = step.text;
  if (typeof text === 'function') {
    text = text(STATE.childName || '어린이');
  }

  if (step.id === 'complete') {
    text = buildCompletionMessage();
  }

  if (text) addBotMessage(text);

  // 입력 방식
  if (step.input === 'text') {
    show('chatInputArea');
    $('parentInput').placeholder = step.placeholder || '입력해주세요...';
    $('parentInput').focus();
    clearQuickBtns();
    $('quickBtns').innerHTML = '';
  } else if (step.input === 'quick') {
    clearQuickBtns();
    step.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'quick-btn';
      btn.textContent = opt;
      btn.onclick = () => handleQuickReply(opt, step.field);
      $('quickBtns').appendChild(btn);
    });
    show('chatInputArea');
    $('parentInput').style.display = 'none';
    document.querySelector('.send-btn').style.display = 'none';
  } else if (step.input === 'multi_quick') {
    // 다중 선택
    clearQuickBtns();
    STATE.selectedPersonalities = [];
    step.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'quick-btn';
      btn.textContent = opt;
      btn.dataset.selected = 'false';
      btn.onclick = () => togglePersonality(btn, opt);
      $('quickBtns').appendChild(btn);
    });

    // 확인 버튼
    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'quick-btn';
    confirmBtn.textContent = '✅ 선택 완료';
    confirmBtn.style.background = 'var(--parent-primary)';
    confirmBtn.style.color = 'white';
    confirmBtn.onclick = () => confirmPersonality();
    confirmBtn.id = 'personalityConfirm';
    $('quickBtns').appendChild(confirmBtn);

    show('chatInputArea');
    $('parentInput').style.display = 'none';
    document.querySelector('.send-btn').style.display = 'none';
  } else if (step.input === 'action') {
    // 완료 액션
    const startBtn = document.createElement('button');
    startBtn.className = 'btn-primary';
    startBtn.style.margin = '12px auto';
    startBtn.style.display = 'flex';
    startBtn.innerHTML = '<i class="fa-solid fa-rocket"></i> 학습 시작하기!';
    startBtn.onclick = () => {
      STATE.credits -= 1000;
      updateCreditDisplay();
      switchMode('kid');
    };
    $('quickBtns').appendChild(startBtn);
    show('chatInputArea');
    $('parentInput').style.display = 'none';
    document.querySelector('.send-btn').style.display = 'none';
  }

  updateProgress();
}

function togglePersonality(btn, opt) {
  if (btn.dataset.selected === 'false') {
    btn.dataset.selected = 'true';
    btn.style.background = 'var(--parent-primary)';
    btn.style.color = 'white';
    STATE.selectedPersonalities.push(opt);
  } else {
    btn.dataset.selected = 'false';
    btn.style.background = '';
    btn.style.color = '';
    STATE.selectedPersonalities = STATE.selectedPersonalities.filter(p => p !== opt);
  }
}

function confirmPersonality() {
  if (STATE.selectedPersonalities.length === 0) {
    STATE.selectedPersonalities = ['칭찬에 반응해요 💕'];
  }
  STATE.onboardingData['personality'] = STATE.selectedPersonalities;
  STATE.personality = STATE.selectedPersonalities;
  addUserMessage(STATE.selectedPersonalities.join(', '));
  STATE.onboardingStep++;
  runOnboarding();
}

function handleQuickReply(opt, field) {
  addUserMessage(opt);
  if (field) {
    STATE.onboardingData[field] = opt;
    STATE[field] = opt;
  }
  STATE.onboardingStep++;

  // 입력창 초기화
  $('parentInput').style.display = '';
  document.querySelector('.send-btn').style.display = '';

  runOnboarding();
}

function sendParentMessage() {
  const input = $('parentInput');
  const val = input.value.trim();
  if (!val) return;

  const step = ONBOARDING_SCRIPT[STATE.onboardingStep];
  if (!step) return;

  addUserMessage(val);

  if (step.id === 'greeting') {
    STATE.childName = val;
    STATE.onboardingData['name'] = val;
  } else if (step.field) {
    STATE.onboardingData[step.field] = val;
    STATE[step.field] = val;
  }

  input.value = '';
  STATE.onboardingStep++;
  runOnboarding();
}

function handleEnter(e) {
  if (e.key === 'Enter') sendParentMessage();
}

function buildCompletionMessage() {
  const name = STATE.childName || '어린이';
  const char = getBestCharacter();
  return `완벽해요! 💯 ${name}이를 위한 맞춤 선생님을 준비했어요!\n\n` +
    `👤 이름: ${name}\n` +
    `🎂 나이: ${STATE.childAge || '-'}\n` +
    `💫 성향: ${(STATE.personality || []).join(', ') || '-'}\n` +
    `🎯 목표: ${STATE.goal || '-'}\n\n` +
    `${char.emoji} ${char.name}이(가) 기다리고 있어요! 학습을 시작해볼까요?`;
}

// 성향에 맞는 캐릭터 추천
function getBestCharacter() {
  const personalityStr = (STATE.personality || []).join(' ');
  if (personalityStr.includes('장난기')) return CHARACTERS.find(c => c.id === 'pikachu');
  if (personalityStr.includes('수줍음')) return CHARACTERS.find(c => c.id === 'cat');
  if (personalityStr.includes('호기심')) return CHARACTERS.find(c => c.id === 'dino');
  if (personalityStr.includes('칭찬')) return CHARACTERS.find(c => c.id === 'unicorn');
  return CHARACTERS[0];
}

function updateProgress() {
  const total = ONBOARDING_SCRIPT.length - 1;
  const pct = Math.round((STATE.onboardingStep / total) * 100);
  const clamped = Math.min(pct, 100);
  $('progressPct').textContent = clamped;
  $('progressFill').style.width = clamped + '%';
}

function clearQuickBtns() {
  $('quickBtns').innerHTML = '';
}

// ── 채팅 메시지 빌더 ──────────────────────────────────────────
function addBotMessage(text) {
  const chat = $('parentChat');
  const wrap = document.createElement('div');
  wrap.className = 'msg-wrap bot msg-enter';
  wrap.innerHTML = `
    <div class="msg-avatar">🤖</div>
    <div class="msg-bubble">${text.replace(/\n/g, '<br/>')}</div>
  `;
  chat.appendChild(wrap);
  chat.scrollTop = chat.scrollHeight;
}

function addUserMessage(text) {
  const chat = $('parentChat');
  const wrap = document.createElement('div');
  wrap.className = 'msg-wrap user msg-enter';
  wrap.innerHTML = `
    <div class="msg-bubble">${text}</div>
    <div class="msg-avatar">👩</div>
  `;
  chat.appendChild(wrap);
  chat.scrollTop = chat.scrollHeight;
}

function showTypingIndicator() {
  const chat = $('parentChat');
  const wrap = document.createElement('div');
  wrap.className = 'msg-wrap bot';
  wrap.id = 'typingWrap';
  wrap.innerHTML = `
    <div class="msg-avatar">🤖</div>
    <div class="msg-bubble" style="padding:8px 16px;">
      <div class="typing-indicator">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
  chat.appendChild(wrap);
  chat.scrollTop = chat.scrollHeight;
}

function removeTypingIndicator() {
  const el = $('typingWrap');
  if (el) el.remove();
}

// ============================================================
// 아이 학습 모드 초기화
// ============================================================
function initKidMode() {
  // 모든 kid 섹션 숨기기
  document.querySelectorAll('.kid-section').forEach(el => el.classList.add('hidden'));

  // 캐릭터 그리드 빌드
  buildCharGrid();

  show('charSelectSection');

  // 헤더 버튼에 학부모 모드 복귀 PIN 연결
  $('btnParentMode').onclick = () => requestParentMode();
}

function buildCharGrid() {
  const grid = $('charGrid');
  grid.innerHTML = '';

  // 학부모가 입력한 선호 캐릭터를 기준으로 추천 표시
  const recommended = getBestCharacter();

  CHARACTERS.forEach(char => {
    const card = document.createElement('div');
    card.className = 'char-card';
    card.innerHTML = `
      <span class="char-emoji">${char.emoji}</span>
      <div class="char-name">${char.name}</div>
      <div class="char-desc">${char.desc}</div>
      ${char.id === recommended.id ? '<div style="margin-top:8px;font-size:11px;color:#4f6ef7;font-weight:700;">⭐ 추천</div>' : ''}
    `;
    card.onclick = () => selectCharacter(char, card);
    grid.appendChild(card);
  });
}

function selectCharacter(char, cardEl) {
  // 선택 표시
  document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
  cardEl.classList.add('selected');
  STATE.selectedChar = char;

  // 잠깐 후 학습 시작
  setTimeout(() => startLearning(char), 600);
}

function startLearning(char) {
  document.querySelectorAll('.kid-section').forEach(el => el.classList.add('hidden'));
  show('learningSection');

  // 봇 패널 설정
  $('botCharacter').textContent = char.emoji;
  $('botName').textContent = char.name;

  const name = STATE.childName || '친구';
  const greet = char.greet(name);
  setBotMessage(greet);

  // 빠른 응답 버튼
  setBotActions(['안녕하세요! 😄', '빨리 시작해요! 🚀', '선생님 좋아요! 💕']);

  // 첫 스텝 초기화
  STATE.currentStep = 0;
  STATE.completedSteps = [];
  resetFlashcards();
  resetTyping();
  goToStep(0);
}

function setBotMessage(msg) {
  $('botMessage').innerHTML = msg.replace(/\n/g, '<br/>');
  // 말풍선 애니메이션
  const bubble = document.querySelector('.speech-bubble');
  bubble.style.animation = 'none';
  setTimeout(() => { bubble.style.animation = ''; }, 10);
}

function setBotActions(actions) {
  const container = $('botQuickActions');
  container.innerHTML = '';
  actions.forEach(act => {
    const btn = document.createElement('button');
    btn.className = 'bot-action-btn';
    btn.textContent = act;
    btn.onclick = () => {
      handleKidResponse(act);
      container.innerHTML = '';
    };
    container.appendChild(btn);
  });
}

function handleKidResponse(response) {
  const char = STATE.selectedChar;
  if (!char) return;
  const name = STATE.childName || '친구';

  // 성향에 맞는 반응
  const personality = (STATE.personality || []).join(' ');
  let msg = '';

  if (response.includes('안녕') || response.includes('좋아')) {
    const praises = char.praise;
    msg = praises[Math.floor(Math.random() * praises.length)];
  } else if (response.includes('시작') || response.includes('빨리')) {
    msg = `${char.emoji} 좋아! 그럼 바로 시작해볼까? 영상부터 보자! 📺`;
  } else {
    msg = `${char.emoji} 오케이! ${name}아, 열심히 해보자! 💪`;
  }

  // 장난기 성향이면 농담 추가
  if (personality.includes('장난기') && char.jokes.length > 0 && Math.random() > 0.6) {
    msg += '\n\n참고로 재밌는 거 하나 알려줄게~ ' + char.jokes[0];
  }

  setBotMessage(msg);
}

// ============================================================
// 학습 스텝 네비게이션
// ============================================================
function goToStep(stepNum) {
  STATE.currentStep = stepNum;

  // 스텝 버튼 상태 업데이트
  document.querySelectorAll('.step-dot').forEach((dot, i) => {
    dot.classList.remove('active', 'done');
    if (i === stepNum) dot.classList.add('active');
    else if (STATE.completedSteps.includes(i)) dot.classList.add('done');
  });

  // 스텝 콘텐츠 전환
  document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
  const contents = ['stepVideo', 'stepFlash', 'stepTyping', 'stepCoach'];
  const targetEl = $(contents[stepNum]);
  if (targetEl) targetEl.classList.add('active');

  // 봇 메시지 업데이트
  updateBotForStep(stepNum);
}

function updateBotForStep(step) {
  const char = STATE.selectedChar;
  const name = STATE.childName || '친구';
  if (!char) return;

  const messages = [
    `${char.emoji} 영상 잘 봐봐! 귀 쫑긋 세우고! 👂`,
    `${char.emoji} 카드 게임이야! 신나지? 🃏 눌러서 뒤집어봐~`,
    `${char.emoji} 타자 연습 시작! 손가락 준비~ ⌨️`,
    `${char.emoji} 마지막이야! 나랑 대화해봐~ 💬`
  ];
  const actions = [
    ['준비됐어요! 📺', '재밌겠다! 😄'],
    ['시작할게요! 🃏', '카드 어떻게 해요?'],
    ['시작! ⌨️', '어떻게 해요?'],
    ['네! 😄', '뭐 물어볼 거예요?']
  ];

  setBotMessage(messages[step] || `${char.emoji} 잘 하고 있어!`);
  setBotActions(actions[step] || ['네!', '알겠어요!']);
}

function completeStep(stepNum) {
  if (!STATE.completedSteps.includes(stepNum)) {
    STATE.completedSteps.push(stepNum);
  }

  const char = STATE.selectedChar;
  const name = STATE.childName || '친구';
  const personality = (STATE.personality || []).join(' ');

  // 성향별 칭찬 메시지
  let praise = char ? char.praise[Math.floor(Math.random() * char.praise.length)] : '잘했어! 🎉';

  if (personality.includes('수줍음')) {
    praise = `${char ? char.emoji : '⭐'} 완전 잘했어!! ${name}아, 자신감 가져도 돼~ 👏`;
  } else if (personality.includes('경쟁') || personality.includes('지기')) {
    praise = `${char ? char.emoji : '⭐'} 이번 스텝 완료! 다음 단계도 정복해봐! 🏆`;
  }

  setBotMessage(praise);

  // 다음 스텝으로
  const nextStep = stepNum + 1;
  if (nextStep < 4) {
    setTimeout(() => goToStep(nextStep), 1200);
  }
}

function completeAllSteps() {
  document.querySelectorAll('.kid-section').forEach(el => el.classList.add('hidden'));
  show('completeSection');

  const char = STATE.selectedChar;
  const name = STATE.childName || '친구';
  $('completeEmoji').textContent = char ? char.emoji : '🎉';
  $('completeTitle').textContent = `${name}아, 오늘도 최고야!`;
  $('completeMsg').textContent = char ?
    char.praise[Math.floor(Math.random() * char.praise.length)] :
    '정말 잘했어요! 내일도 같이 공부해요!';
}

function goToReport() {
  switchMode('report');
}

// ============================================================
// 파닉스 영상
// ============================================================
function buildVideoDots() {
  const dotsEl = $('videoDots');
  if (!dotsEl) return;
  dotsEl.innerHTML = '';
  PHONICS_VIDEOS.forEach((v, i) => {
    const dot = document.createElement('div');
    dot.className = 'video-dot' + (i === 0 ? ' active' : '');
    dot.onclick = () => setVideo(i);
    dotsEl.appendChild(dot);
  });
}

function changeVideo(dir) {
  let idx = STATE.videoIndex + dir;
  if (idx < 0) idx = PHONICS_VIDEOS.length - 1;
  if (idx >= PHONICS_VIDEOS.length) idx = 0;
  setVideo(idx);
}

function setVideo(idx) {
  STATE.videoIndex = idx;
  const v = PHONICS_VIDEOS[idx];
  $('phonicsVideo').src = `https://www.youtube.com/embed/${v.embedId}?rel=0`;
  $('videoDesc').textContent = v.title;

  document.querySelectorAll('.video-dot').forEach((d, i) => {
    d.classList.toggle('active', i === idx);
  });

  // 봇 멘트
  const char = STATE.selectedChar;
  if (char) {
    setBotMessage(`${char.emoji} "${v.title}" 봐봐! 집중! 👀`);
  }
}

// ============================================================
// 플래시카드 게임
// ============================================================
function resetFlashcards() {
  STATE.cardIndex = 0;
  STATE.cardFlipped = false;
  STATE.correctCount = 0;
  STATE.wrongCards = [];
  updateFlashcard();
}

function updateFlashcard() {
  const card = FLASHCARDS[STATE.cardIndex % FLASHCARDS.length];
  const flashcard = $('flashcard');
  if (flashcard) {
    flashcard.classList.remove('flipped');
    STATE.cardFlipped = false;
  }
  setTimeout(() => {
    $('cardLetter').textContent = card.letter;
    $('cardWord').textContent = card.word;
    $('cardSound').textContent = card.sound;
    $('correctCount').textContent = STATE.correctCount;
    $('remainCount').textContent = Math.max(0, FLASHCARDS.length - STATE.cardIndex);
  }, 300);
}

function flipCard() {
  const flashcard = $('flashcard');
  STATE.cardFlipped = !STATE.cardFlipped;
  flashcard.classList.toggle('flipped', STATE.cardFlipped);
}

function cardAnswer(isCorrect) {
  const char = STATE.selectedChar;
  const name = STATE.childName || '친구';
  const personality = (STATE.personality || []).join(' ');

  if (isCorrect) {
    STATE.correctCount++;
    let msg = char ? char.praise[Math.floor(Math.random() * char.praise.length)] : '잘했어! ⭐';
    if (personality.includes('수줍음')) {
      msg = `${char ? char.emoji : '⭐'} 너 진짜 잘한다! 계속해봐!`;
    }
    setBotMessage(msg);
  } else {
    STATE.wrongCards.push(STATE.cardIndex);
    let msg = char ? char.encourage[Math.floor(Math.random() * char.encourage.length)] : '괜찮아! 다시 해봐!';
    setBotMessage(msg);
  }

  STATE.cardIndex++;
  if (STATE.cardIndex >= FLASHCARDS.length) {
    // 플래시카드 완료
    setTimeout(() => {
      setBotMessage(`${char ? char.emoji : '🎉'} 카드 게임 완료! ${STATE.correctCount}개 맞혔어! 대단해!!`);
      setBotActions(['다음으로 가기! 🚀']);
    }, 600);
    return;
  }
  updateFlashcard();
}

// ============================================================
// 타자 게임
// ============================================================
function resetTyping() {
  STATE.typingIndex = 0;
  STATE.typingScore = 0;
  STATE.typingStreak = 0;
  updateTypingWord();
}

function buildTypingKeyboard() {
  const kb = $('typingKeyboard');
  if (!kb) return;
  const keys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  kb.innerHTML = '';
  keys.forEach(k => {
    const btn = document.createElement('button');
    btn.className = 'key-btn';
    btn.textContent = k;
    btn.onclick = () => {
      const input = $('typingInput');
      input.value += k.toLowerCase();
      input.focus();
      checkTyping();
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 150);
    };
    kb.appendChild(btn);
  });
  // 백스페이스
  const bk = document.createElement('button');
  bk.className = 'key-btn';
  bk.style.width = '60px';
  bk.innerHTML = '⌫';
  bk.onclick = () => {
    const input = $('typingInput');
    input.value = input.value.slice(0, -1);
    checkTyping();
  };
  kb.appendChild(bk);
}

function updateTypingWord() {
  const w = TYPING_WORDS[STATE.typingIndex % TYPING_WORDS.length];
  $('typingEmoji').textContent = w.emoji;
  $('typingTarget').textContent = w.word;
  $('typingInput').value = '';
  $('typingFeedback').textContent = '';
  $('typingScore').textContent = STATE.typingScore;
  $('typingStreak').textContent = STATE.typingStreak;
}

function checkTyping() {
  const input = $('typingInput').value.toLowerCase().trim();
  const target = TYPING_WORDS[STATE.typingIndex % TYPING_WORDS.length].word;
  const feedEl = $('typingFeedback');

  if (input === target) {
    STATE.typingScore += 10 + STATE.typingStreak * 2;
    STATE.typingStreak++;
    feedEl.textContent = '⭐ 정답!';
    feedEl.style.color = '#22c55e';

    const char = STATE.selectedChar;
    if (char && STATE.typingStreak > 1) {
      setBotMessage(`${char.emoji} ${STATE.typingStreak}연속!! 엄청난데?! 🔥`);
    }

    STATE.typingIndex++;
    setTimeout(() => updateTypingWord(), 800);
  } else if (target.startsWith(input) && input.length > 0) {
    feedEl.textContent = '👍 계속 입력해봐!';
    feedEl.style.color = '#f59e0b';
  } else if (input.length >= target.length && input !== target) {
    feedEl.textContent = '❌ 다시 해봐!';
    feedEl.style.color = '#ef4444';
    STATE.typingStreak = 0;
    setTimeout(() => {
      $('typingInput').value = '';
      feedEl.textContent = '';
    }, 700);
  }
}

function typingEnter(e) {
  if (e.key === 'Enter') checkTyping();
}

// ============================================================
// 봇 코칭 대화
// ============================================================
function initCoaching() {
  STATE.coachStep = 0;
  const chat = $('coachChat');
  chat.innerHTML = '';
  runCoaching();
}

// stepCoach가 활성화될 때 자동 호출
const originalGoToStep = goToStep;

async function runCoaching() {
  const char = STATE.selectedChar || CHARACTERS[0];
  const name = STATE.childName || '친구';
  const step = COACHING_SCRIPT[STATE.coachStep];
  if (!step) return;

  await sleep(600);

  const chat = $('coachChat');
  const botWrap = document.createElement('div');
  botWrap.className = 'msg-wrap bot msg-enter';
  botWrap.innerHTML = `
    <div class="msg-avatar">${char.emoji}</div>
    <div class="msg-bubble">${step.bot(char, name)}</div>
  `;
  chat.appendChild(botWrap);
  chat.scrollTop = chat.scrollHeight;

  // 빠른 답변 버튼
  const qContainer = $('coachQuick');
  qContainer.innerHTML = '';
  step.options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'coach-q-btn';
    btn.textContent = opt;
    btn.onclick = () => {
      addCoachUserMessage(opt);
      qContainer.innerHTML = '';
      STATE.coachStep++;
      if (STATE.coachStep < COACHING_SCRIPT.length) {
        handleCoachAnswer(opt);
      }
    };
    qContainer.appendChild(btn);
  });
}

function handleCoachAnswer(answer) {
  const char = STATE.selectedChar || CHARACTERS[0];
  const name = STATE.childName || '친구';
  const personality = (STATE.personality || []).join(' ');

  // 정답 체크 (Apple 문제)
  if (answer === 'Apple!') {
    const praise = char.praise[Math.floor(Math.random() * char.praise.length)];
    addCoachBotMessage(char, `${praise} 🍎는 Apple!! 완벽해!`);
  } else if (answer.includes('어려')) {
    let encourage = char.encourage[Math.floor(Math.random() * char.encourage.length)];
    if (personality.includes('수줍음')) {
      encourage = `${char.emoji} 괜찮아~ 모르면 모른다고 하는 게 용감한 거야! 같이 다시 해보자! 💕`;
    }
    addCoachBotMessage(char, encourage);
  }

  setTimeout(() => runCoaching(), 800);
}

function addCoachBotMessage(char, text) {
  const chat = $('coachChat');
  const wrap = document.createElement('div');
  wrap.className = 'msg-wrap bot msg-enter';
  wrap.innerHTML = `
    <div class="msg-avatar">${char.emoji}</div>
    <div class="msg-bubble">${text}</div>
  `;
  chat.appendChild(wrap);
  chat.scrollTop = chat.scrollHeight;
}

function addCoachUserMessage(text) {
  const chat = $('coachChat');
  const wrap = document.createElement('div');
  wrap.className = 'msg-wrap user msg-enter';
  wrap.innerHTML = `
    <div class="msg-bubble">${text}</div>
    <div class="msg-avatar">👦</div>
  `;
  chat.appendChild(wrap);
  chat.scrollTop = chat.scrollHeight;
}

function sendCoachMessage() {
  const input = $('coachInput');
  const val = input.value.trim();
  if (!val) return;
  addCoachUserMessage(val);
  input.value = '';

  // 간단한 키워드 반응
  const char = STATE.selectedChar || CHARACTERS[0];
  setTimeout(() => {
    let response = '';
    if (val.toLowerCase().includes('apple') || val.toLowerCase().includes('에이플')) {
      response = `${char.emoji} 오~ 맞아!! Apple!! 잘 알고 있네!! 👏`;
    } else if (val.includes('몰라') || val.includes('모르')) {
      response = char.encourage[0] || '괜찮아! 다시 해봐~';
    } else {
      response = `${char.emoji} 오케이! 잘 하고 있어~ 😄`;
    }
    addCoachBotMessage(char, response);
  }, 700);
}

function handleCoachEnter(e) {
  if (e.key === 'Enter') sendCoachMessage();
}

// stepCoach 진입 시 코칭 시작 (goToStep override)
const _origGoToStep = goToStep;
function goToStep(stepNum) {
  _origGoToStep(stepNum);
  if (stepNum === 3) {
    const chat = $('coachChat');
    if (chat && chat.children.length === 0) {
      STATE.coachStep = 0;
      setTimeout(() => runCoaching(), 400);
    }
  }
}

// ============================================================
// 부모 리포트 빌드
// ============================================================
function buildReport() {
  const name = STATE.childName || '어린이';
  const char = STATE.selectedChar || CHARACTERS[0];
  const personality = (STATE.personality || []).join(' ');

  // 날짜
  const now = new Date();
  $('reportDate').textContent = `${now.getFullYear()}년 ${now.getMonth()+1}월 ${now.getDate()}일 학습 완료`;

  // 아이 정보
  $('reportAvatar').textContent = char.emoji;
  $('reportChildName').textContent = `${name} 어린이`;
  $('reportChildDetail').textContent = `${STATE.childAge || ''} · ${STATE.goal || '파닉스 학습'} · 담당: ${char.name}`;

  // 학습 결과
  $('rVideo').textContent = '완료 ✅';
  $('rFlash').textContent = `${STATE.correctCount}/${FLASHCARDS.length} 정답`;
  $('rTyping').textContent = `${STATE.typingScore}점`;
  $('rCoach').textContent = '완료 ✅';

  // 선생님 코멘트
  let comment = '';
  if (personality.includes('장난기')) {
    comment = REPORT_COMMENTS.playful(name, STATE.correctCount);
  } else if (personality.includes('수줍음')) {
    comment = REPORT_COMMENTS.shy(name, STATE.correctCount);
  } else if (personality.includes('지기')) {
    comment = REPORT_COMMENTS.competitive(name, STATE.correctCount);
  } else {
    comment = REPORT_COMMENTS.default(name, STATE.correctCount);
  }
  $('teacherComment').textContent = comment;

  // 다음 학습 추천
  const nextIdx = Math.floor(Math.random() * NEXT_LESSONS.length);
  $('nextLesson').textContent = NEXT_LESSONS[nextIdx];
}

// ============================================================
// 리셋 / 재시작
// ============================================================
function restartSession() {
  // 상태 초기화
  STATE.currentStep = 0;
  STATE.completedSteps = [];
  STATE.cardIndex = 0;
  STATE.cardFlipped = false;
  STATE.correctCount = 0;
  STATE.typingIndex = 0;
  STATE.typingScore = 0;
  STATE.typingStreak = 0;
  STATE.coachStep = 0;
  STATE.videoIndex = 0;
  STATE.selectedChar = null;

  switchMode('kid');

  // kid 섹션 리셋
  document.querySelectorAll('.kid-section').forEach(el => el.classList.add('hidden'));
  buildCharGrid();
  show('charSelectSection');
  $('coachChat').innerHTML = '';

  // 스텝 초기화
  document.querySelectorAll('.step-dot').forEach(d => {
    d.classList.remove('active', 'done');
  });
  document.querySelectorAll('.step-content').forEach(c => c.classList.remove('active'));
  if ($('stepVideo')) $('stepVideo').classList.add('active');
  if ($('stepsNav')) $('stepsNav').querySelector('[data-step="0"]')?.classList.add('active');

  resetFlashcards();
  resetTyping();
}
