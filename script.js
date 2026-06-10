// =====================================================================
// 🔧 스프레드시트 설정 (설정안내.md 파일 참고)
// =====================================================================
// Apps Script 웹 앱으로 배포한 URL 하나만 입력하면 됩니다.
// (이름 목록 불러오기 + 결과 저장을 모두 처리합니다)
//   예: https://script.google.com/macros/s/AKfycby.../exec
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzWdlyARELgk_WkX5Be2KiUCumeer2NpG1kT4KAQ6xp6YcfuN6OZjJn0TX06U8I5S-9vw/exec";
// =====================================================================

// Global State
let currentStep = 1;
const totalSteps = 7;
let selectedStudentName = '';
let resultSubmitted = false;
const answers = {
    'prior-quiz': '',
    'summer-alt': '',
    'summer-day': '',
    'summerNote': '',
    'winter-alt': '',
    'winter-day': '',
    'winterNote': '',
    'energyChange': '',
    'tempChange': ''
};

// Answer key for all steps
// q: 문제, explanation: 학습 설명 (틀렸을 때 보여줌)
const correctAnswers = {
    // Step 2 - 자연 현상 예측
    'sentence-s2-up': {
        ids: ['s2EnergyUp', 's2TempUp'],
        q: '태양의 남중고도가 <strong>수직에 가까울수록</strong>,<br>에너지 양이 (____), 기온이 (____)',
        explanation: '햇빛이 수직(=위에서 똑바로)으로 비치면 같은 면적에 빛이 모이게 됩니다. 그래서 <strong>에너지 양이 많아지고</strong>, 받은 에너지가 많으니 <strong>기온도 높아져요</strong>. 모형 실험에서 본 것과 같은 원리예요!'
    },
    'sentence-s2-down': {
        ids: ['s2EnergyDown', 's2TempDown'],
        q: '태양의 남중고도가 <strong>수평에 가까울수록</strong>,<br>에너지 양이 (____), 기온이 (____)',
        explanation: '햇빛이 비스듬히 비치면 같은 빛이 더 넓은 면적에 퍼져요. 그래서 같은 면적이 받는 <strong>에너지 양은 적어지고</strong>, 받은 에너지가 적으니 <strong>기온도 낮아져요</strong>.'
    },
    // Step 3 - 여름 관찰
    'summer-alt': {
        value: 'highest',
        q: '여름철 태양의 남중고도는 일 년 중 가장 (____)',
        explanation: '여름에는 태양이 머리 위쪽 가깝게 떠올라요. 그래서 <strong>남중고도(낮 12시쯤 태양의 높이)가 일 년 중 가장 높습니다</strong>. 시뮬레이터에서 여름의 태양 위치를 확인해 보세요!'
    },
    'summer-day': {
        value: 'longest',
        q: '여름철 낮의 길이는 일 년 중 가장 (____)',
        explanation: '여름에는 태양이 일찍 뜨고 늦게 져요. 그래서 <strong>낮의 길이가 일 년 중 가장 깁니다</strong>. 하지(6월 21일경)는 일 년 중 낮이 가장 긴 날이에요.'
    },
    'summer-temp-result': {
        value: 'high',
        q: '여름의 기온은 가장 (____)',
        explanation: '여름에는 ① 남중고도가 높아 같은 면적에 받는 에너지가 많고, ② 낮의 길이도 길어 햇빛을 받는 시간도 깁니다. 두 가지가 합쳐져 <strong>기온이 일 년 중 가장 높아요</strong>.'
    },
    // Step 4 - 겨울 관찰
    'winter-alt': {
        value: 'lowest',
        q: '겨울철 태양의 남중고도는 일 년 중 가장 (____)',
        explanation: '겨울에는 태양이 낮게 떠다닙니다. 정오에도 머리 위가 아니라 비스듬히 보여요. 그래서 <strong>남중고도가 일 년 중 가장 낮습니다</strong>.'
    },
    'winter-day': {
        value: 'shortest',
        q: '겨울철 낮의 길이는 일 년 중 가장 (____)',
        explanation: '겨울에는 태양이 늦게 뜨고 일찍 져요. 그래서 <strong>낮의 길이가 일 년 중 가장 짧습니다</strong>. 동지(12월 22일경)는 일 년 중 낮이 가장 짧은 날이에요.'
    },
    'winter-temp-result': {
        value: 'low',
        q: '겨울의 기온은 가장 (____)',
        explanation: '겨울에는 ① 남중고도가 낮아 같은 면적에 받는 에너지가 적고, ② 낮의 길이도 짧아 햇빛을 받는 시간도 짧습니다. 두 가지가 합쳐져 <strong>기온이 일 년 중 가장 낮아요</strong>.'
    },
    // Step 5 - 남중고도와 기온
    'sentence-s5-up': {
        ids: ['energyChangeUp', 'tempChangeUp'],
        q: '태양의 남중고도가 <strong>높아지면</strong>,<br>지표면에 도달하는 에너지가 (____), 기온이 (____)',
        explanation: '남중고도가 높을수록 같은 면적에 햇빛이 집중됩니다. 그래서 도달하는 <strong>에너지가 많아지고</strong>, 그 결과 <strong>기온이 높아집니다</strong>.'
    },
    'sentence-s5-down': {
        ids: ['energyChangeDown', 'tempChangeDown'],
        q: '태양의 남중고도가 <strong>낮아지면</strong>,<br>지표면에 도달하는 에너지가 (____), 기온이 (____)',
        explanation: '남중고도가 낮으면 햇빛이 넓게 퍼져요. 같은 면적에 도달하는 <strong>에너지가 적어지고</strong>, 그 결과 <strong>기온이 낮아집니다</strong>.'
    },
    // Step 6 - 낮의 길이와 기온
    'sentence-s6-up': {
        ids: ['dayEnergyUp', 'dayTempUp'],
        q: '낮의 길이가 <strong>길어지면</strong>,<br>지표면에 도달하는 에너지가 (____), 기온이 (____)',
        explanation: '낮이 길수록 햇빛이 비치는 시간이 길어져요. 그래서 지표면에 도달하는 <strong>에너지가 많아지고</strong>, <strong>기온이 높아집니다</strong>.'
    },
    'sentence-s6-down': {
        ids: ['dayEnergyDown', 'dayTempDown'],
        q: '낮의 길이가 <strong>짧아지면</strong>,<br>지표면에 도달하는 에너지가 (____), 기온이 (____)',
        explanation: '낮이 짧을수록 햇빛이 비치는 시간이 짧아져요. 그래서 지표면에 도달하는 <strong>에너지가 적어지고</strong>, <strong>기온이 낮아집니다</strong>.'
    },
    // Step 7 - 최종 정리
    'sentence-s7-summer': {
        ids: ['finalSummerAlt', 'finalSummerDay', 'finalSummerTemp'],
        q: '여름에는 태양의 남중고도가 (____),<br>낮의 길이는 (____) 기온이 (____)',
        explanation: '여름에는 태양의 남중고도가 <strong>높고</strong>, 낮의 길이도 <strong>길어</strong> 햇빛 에너지를 많이 받습니다. 그래서 <strong>기온이 가장 높아져요</strong>.'
    },
    'sentence-s7-winter': {
        ids: ['finalWinterAlt', 'finalWinterDay', 'finalWinterTemp'],
        q: '겨울에는 태양의 남중고도가 (____),<br>낮의 길이는 (____) 기온이 (____)',
        explanation: '겨울에는 태양의 남중고도가 <strong>낮고</strong>, 낮의 길이도 <strong>짧아</strong> 햇빛 에너지를 적게 받습니다. 그래서 <strong>기온이 가장 낮아져요</strong>.'
    }
};

/**
 * 힌트 모달 닫기
 */
window.closeQuizModal = function () {
    const overlay = document.getElementById('quizModalOverlay');
    if (overlay) overlay.style.display = 'none';
};

/**
 * Global helpers
 */
function fireConfetti() {
    if (typeof confetti === 'function') {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#f59e0b', '#fbbf24', '#ffffff', '#3b82f6', '#ef4444']
        });
    }
}

function openQuizModal(key) {
    const correct = correctAnswers[key];
    if (!correct) return;

    document.getElementById('quizTitle').innerText = '조금 더 생각해 볼까요?';
    document.getElementById('quizExplanation').innerHTML =
        '<div class="quiz-q-card">' +
        '<span class="quiz-card-label">📌 문제</span>' +
        '<div class="quiz-card-text">' + correct.q + '</div>' +
        '</div>' +
        '<div class="quiz-explain-card">' +
        '<span class="quiz-card-label explain">💡 이렇게 생각해 보세요</span>' +
        '<div class="quiz-card-text">' + (correct.explanation || '') + '</div>' +
        '</div>';
    document.getElementById('quizModalOverlay').style.display = 'flex';
}

/**
 * 스케일 기반 반응형 — 1280×800 기준 캔버스를 화면에 맞게 균일하게 스케일
 */
function applyAppScale() {
    const REF_W = 1280;
    const wrapper = document.getElementById('scaleWrapper');
    if (!wrapper) return;

    // 캔버스 높이 결정:
    //  - 표지 단계: 800 (cover-page 가 100%/100% 로 채움)
    //  - 앱 단계: 현재 슬라이드의 실제 콘텐츠 높이 (각 슬라이드 별로 다름)
    let REF_H = 800;
    const appContainer = document.querySelector('.app-container');
    if (appContainer && getComputedStyle(appContainer).display !== 'none') {
        REF_H = appContainer.offsetHeight || 800;
    }
    wrapper.style.height = REF_H + 'px';

    const sx = window.innerWidth / REF_W;
    const sy = window.innerHeight / REF_H;
    const scale = Math.min(sx, sy);
    const offsetX = (window.innerWidth - REF_W * scale) / 2;
    const offsetY = (window.innerHeight - REF_H * scale) / 2;
    wrapper.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
}

/**
 * Initialization
 */
function initListeners() {
    // Buttons (Slide 1, Step 3, Step 4)
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const parent = e.target.parentElement;
            const key = parent.getAttribute('data-key');
            const val = e.target.value;

            if (correctAnswers[key]) {
                if (val !== correctAnswers[key].value) {
                    e.target.classList.add('wrong');
                    setTimeout(() => e.target.classList.remove('wrong'), 500);
                    openQuizModal(key, parent);
                } else {
                    fireConfetti();
                    parent.querySelectorAll('.option-btn').forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                    answers[key] = val;
                }
            } else {
                parent.querySelectorAll('.option-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                answers[key] = val;
            }

            // Step 1 Special
            if (key === 'prior-quiz') {
                const hint = document.getElementById('priorHint');
                if (val === 'high') {
                    fireConfetti();
                    hint.style.display = 'block';
                    hint.querySelector('p').innerHTML = '💡 <strong>정답입니다!</strong> 빛이 수직에 가깝게 비칠수록 같은 면적에 도달하는 에너지가 많아져서 온도가 올라갑니다.';
                } else {
                    hint.style.display = 'block';
                    hint.querySelector('p').innerHTML = '❓ <strong>다시 생각해 보세요.</strong> 손전등을 수직으로 비출 때와 비스듬히 비출 때, 어느 쪽이 더 모래가 뜨거워졌나요?';
                }
            }
        });
    });

    // Selects (Step 5, 6, 7)
    document.querySelectorAll('.custom-select').forEach(sel => {
        sel.addEventListener('change', (e) => {
            const id = e.target.id;
            const val = e.target.value;
            answers[id] = val;
            if (!val) return;

            const groups = [
                { ids: ['s2EnergyUp', 's2TempUp'], key: 'sentence-s2-up' },
                { ids: ['s2EnergyDown', 's2TempDown'], key: 'sentence-s2-down' },
                { ids: ['energyChangeUp', 'tempChangeUp'], key: 'sentence-s5-up' },
                { ids: ['energyChangeDown', 'tempChangeDown'], key: 'sentence-s5-down' },
                { ids: ['dayEnergyUp', 'dayTempUp'], key: 'sentence-s6-up' },
                { ids: ['dayEnergyDown', 'dayTempDown'], key: 'sentence-s6-down' },
                { ids: ['finalSummerAlt', 'finalSummerDay', 'finalSummerTemp'], key: 'sentence-s7-summer' },
                { ids: ['finalWinterAlt', 'finalWinterDay', 'finalWinterTemp'], key: 'sentence-s7-winter' }
            ];
            const group = groups.find(g => g.ids.includes(id));
            if (group) {
                const isFull = group.ids.every(gid => document.getElementById(gid).value !== "");
                if (isFull) {
                    const isCorrect = group.ids.every(gid => {
                        const correctVal = {
                            's2EnergyUp': 'up', 's2TempUp': 'high', 's2EnergyDown': 'down', 's2TempDown': 'low',
                            'energyChangeUp': 'up', 'tempChangeUp': 'high', 'energyChangeDown': 'down', 'tempChangeDown': 'low',
                            'dayEnergyUp': 'up', 'dayTempUp': 'high', 'dayEnergyDown': 'down', 'dayTempDown': 'low',
                            'finalSummerAlt': 'highest', 'finalSummerDay': 'longest', 'finalSummerTemp': 'high',
                            'finalWinterAlt': 'lowest', 'finalWinterDay': 'shortest', 'finalWinterTemp': 'low'
                        }[gid];
                        return document.getElementById(gid).value === correctVal;
                    });

                    if (isCorrect) {
                        fireConfetti();
                    } else {
                        openQuizModal(group.key, e.target.parentElement);
                        group.ids.forEach(gid => {
                            document.getElementById(gid).value = "";
                            answers[gid] = "";
                        });
                    }
                }
            }
        });
    });

    // Textareas
    document.querySelectorAll('.custom-textarea').forEach(ta => {
        ta.addEventListener('input', (e) => answers[e.target.id] = e.target.value);
    });
}

/**
 * App Flow
 */
window.startApp = function () {
    const sel = document.getElementById('studentNameSelect');
    const name = sel ? sel.value : '';
    if (!name) {
        const status = document.getElementById('nameStatus');
        if (status) {
            status.textContent = '먼저 이름을 선택해 주세요!';
            status.classList.add('error');
        }
        return;
    }
    selectedStudentName = name;
    const badge = document.getElementById('studentBadge');
    const label = document.getElementById('studentNameLabel');
    if (label) label.textContent = name;
    if (badge) badge.classList.add('show');

    const cover = document.getElementById('coverPage');
    const app = document.querySelector('.app-container');
    cover.style.transform = 'translateY(-100%)';
    cover.style.opacity = '0';
    app.style.display = 'flex';
    setTimeout(() => {
        app.style.opacity = '1';
        document.getElementById('slide1').style.display = 'flex';
        document.getElementById('slide1').classList.add('active');
        const simBtn = document.getElementById('launchSimulator');
        if (simBtn) simBtn.style.display = 'none';
        initListeners();
        updateProgress();
        applyAppScale();
    }, 400);
    setTimeout(() => cover.remove(), 1000);
};

window.goToStep = function (step) {
    if (step < 1 || step > totalSteps) return;
    const currentSlide = document.getElementById(`slide${currentStep}`);
    const nextSlide = document.getElementById(`slide${step}`);
    currentSlide.classList.remove('active');
    currentSlide.classList.add('prev-out');
    setTimeout(() => {
        currentSlide.classList.remove('prev-out');
        currentSlide.style.display = 'none';
        nextSlide.style.display = 'flex';
        setTimeout(() => {
            nextSlide.classList.add('active');
            currentStep = step;
            updateProgress();
            applyAppScale();
            const simBtn = document.getElementById('launchSimulator');
            if (simBtn) simBtn.style.display = (step >= 3 && step <= 4) ? 'flex' : 'none';
        }, 50);
    }, 400);
};

function updateProgress() {
    const progress = (currentStep / totalSteps) * 100;
    const progressBar = document.getElementById('progressBar');
    const stepLabel = document.getElementById('currentStep');

    if (progressBar) progressBar.style.width = `${progress}%`;
    if (stepLabel) stepLabel.innerText = currentStep;
}

/**
 * 화면 위쪽에 잠시 떴다 사라지는 힌트 토스트
 */
function showHintToast(message, duration) {
    duration = duration || 3500;
    const old = document.querySelector('.hint-toast');
    if (old) old.remove();
    const toast = document.createElement('div');
    toast.className = 'hint-toast';
    toast.innerHTML = '<span class="hint-toast-icon">💡</span><span>' + message + '</span>';
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, duration);
}

/**
 * 슬라이드 2: 에너지/기온 예측 4문제 모두 정답이어야 진행
 */
window.validateStep2 = function () {
    const ids = ['s2EnergyUp', 's2TempUp', 's2EnergyDown', 's2TempDown'];
    const expected = { 's2EnergyUp': 'up', 's2TempUp': 'high', 's2EnergyDown': 'down', 's2TempDown': 'low' };
    const empty = ids.some(id => !document.getElementById(id).value);
    if (empty) {
        showHintToast('빈칸을 모두 채워야 다음 단계로 갈 수 있어요!');
        return;
    }
    const allCorrect = ids.every(id => document.getElementById(id).value === expected[id]);
    if (!allCorrect) {
        // 잘못된 쌍을 찾아 quiz 모달을 열어 힌트 제공
        const upWrong = document.getElementById('s2EnergyUp').value !== 'up'
            || document.getElementById('s2TempUp').value !== 'high';
        const key = upWrong ? 'sentence-s2-up' : 'sentence-s2-down';
        const refId = upWrong ? 's2EnergyUp' : 's2EnergyDown';
        openQuizModal(key, document.getElementById(refId).parentElement);
        return;
    }
    fireConfetti();
    goToStep(3);
};

/**
 * 슬라이드 3: 여름 관찰 3문제 모두 정답이어야 진행
 */
window.validateStep3 = function () {
    const required = [
        { key: 'summer-alt', label: '여름철 태양의 남중고도' },
        { key: 'summer-day', label: '여름철 낮의 길이' },
        { key: 'summer-temp-result', label: '여름의 기온' }
    ];
    const missing = required.filter(r => answers[r.key] !== correctAnswers[r.key].value);
    if (missing.length > 0) {
        showHintToast(missing[0].label + ' 문제를 먼저 풀어주세요!');
        return;
    }
    fireConfetti();
    goToStep(4);
};

/**
 * 슬라이드 4: 겨울 관찰 3문제 모두 정답이어야 진행
 */
window.validateStep4 = function () {
    const required = [
        { key: 'winter-alt', label: '겨울철 태양의 남중고도' },
        { key: 'winter-day', label: '겨울철 낮의 길이' },
        { key: 'winter-temp-result', label: '겨울의 기온' }
    ];
    const missing = required.filter(r => answers[r.key] !== correctAnswers[r.key].value);
    if (missing.length > 0) {
        showHintToast(missing[0].label + ' 문제를 먼저 풀어주세요!');
        return;
    }
    fireConfetti();
    goToStep(5);
};

window.validateStep5 = function () {
    const eUp = document.getElementById('energyChangeUp').value;
    const tUp = document.getElementById('tempChangeUp').value;
    const eDown = document.getElementById('energyChangeDown').value;
    const tDown = document.getElementById('tempChangeDown').value;

    if (eUp === 'up' && tUp === 'high' && eDown === 'down' && tDown === 'low') {
        goToStep(6);
    } else {
        // If not all filled or some wrong
        if (!eUp || !tUp) {
            openQuizModal('sentence-s5-up', document.getElementById('energyChangeUp').parentElement);
        } else if (!eDown || !tDown) {
            openQuizModal('sentence-s5-down', document.getElementById('energyChangeDown').parentElement);
        } else {
            // Already handled by select change listener but just in case
            showHintToast('빈칸을 모두 채우고 올바른 정답을 선택해 주세요!');
        }
    }
};

window.validateStep6 = function () {
    const eUp = document.getElementById('dayEnergyUp').value;
    const tUp = document.getElementById('dayTempUp').value;
    const eDown = document.getElementById('dayEnergyDown').value;
    const tDown = document.getElementById('dayTempDown').value;

    if (eUp === 'up' && tUp === 'high' && eDown === 'down' && tDown === 'low') {
        goToStep(7);
    } else {
        if (!eUp || !tUp) {
            openQuizModal('sentence-s6-up', document.getElementById('dayEnergyUp').parentElement);
        } else if (!eDown || !tDown) {
            openQuizModal('sentence-s6-down', document.getElementById('dayEnergyDown').parentElement);
        } else {
            showHintToast('빈칸을 모두 채우고 올바른 정답을 선택해 주세요!');
        }
    }
};

window.showFinalModal = function () {
    // Check points
    const sAlt = document.getElementById('finalSummerAlt').value;
    const sDay = document.getElementById('finalSummerDay').value;
    const sTemp = document.getElementById('finalSummerTemp').value;
    const wAlt = document.getElementById('finalWinterAlt').value;
    const wDay = document.getElementById('finalWinterDay').value;
    const wTemp = document.getElementById('finalWinterTemp').value;

    if (sAlt !== 'highest' || sDay !== 'longest' || sTemp !== 'high') {
        openQuizModal('sentence-s7-summer', document.getElementById('finalSummerAlt').parentElement);
        return;
    }
    if (wAlt !== 'lowest' || wDay !== 'shortest' || wTemp !== 'low') {
        openQuizModal('sentence-s7-winter', document.getElementById('finalWinterAlt').parentElement);
        return;
    }
    document.getElementById('finalModal').style.display = 'flex';
};

window.downloadResult = function () {
    const sAlt = document.getElementById('finalSummerAlt').value;
    const sDay = document.getElementById('finalSummerDay').value;
    const sTemp = document.getElementById('finalSummerTemp').value;
    const wAlt = document.getElementById('finalWinterAlt').value;
    const wDay = document.getElementById('finalWinterDay').value;
    const wTemp = document.getElementById('finalWinterTemp').value;

    if (sAlt !== 'highest' || sDay !== 'longest' || sTemp !== 'high' || wAlt !== 'lowest' || wDay !== 'shortest' || wTemp !== 'low') {
        showHintToast('모든 내용을 올바르게 정리해야 보고서를 저장할 수 있어요!');
        return;
    }

    html2canvas(document.getElementById('captureArea'), {
        scale: 2, backgroundColor: "#ffffff", logging: false
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = '태양의_고도와_기온_탐사_보고서.jpg';
        link.href = canvas.toDataURL('image/jpeg', 0.9);
        link.click();
    });
};

window.closeApp = () => {
    // 1) 모달 닫기
    const modal = document.getElementById('finalModal');
    if (modal) modal.style.display = 'none';
    // 2) 작별 화면으로 페이지 전체 교체 (탭이 안 닫혀도 "끝났다" 느낌)
    document.body.innerHTML =
        '<div style="position:fixed;inset:0;background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#312e81 100%);' +
        'display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff;' +
        'font-family:\'Noto Sans KR\',sans-serif;padding:40px;text-align:center;">' +
        '<div style="font-size:5rem;margin-bottom:20px;">👋</div>' +
        '<h1 style="font-size:2.4rem;margin:0 0 14px 0;font-weight:900;color:#ffd700;">수고하셨습니다!</h1>' +
        '<p style="font-size:1.25rem;opacity:0.85;line-height:1.7;margin:0;">' +
        '학습이 모두 완료되었습니다.<br>이 창은 자동으로 닫히거나, 직접 닫아주세요.</p>' +
        '</div>';
    // 3) 창 닫기 시도 (스크립트로 열린 창에서만 동작)
    setTimeout(() => {
        try {
            window.open('', '_self');
            window.close();
        } catch (e) { /* 무시 */ }
    }, 300);
};

/**
 * Apps Script 웹 앱에서 이름 목록(JSON)을 불러와 드롭다운에 채웁니다.
 * - localStorage 캐시가 있으면 즉시 보여주고, 백그라운드에서 갱신합니다.
 */
const NAMES_CACHE_KEY = 'sun-altitude-names-cache-v1';
const NAMES_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24시간

function renderNames(names, sel, status, startBtn, fromCache) {
    sel.innerHTML = '<option value="">— 이름을 선택하세요 —</option>' +
        names.map(n => `<option value="${String(n).replace(/"/g, '&quot;')}">${n}</option>`).join('');
    sel.disabled = false;
    if (status) {
        status.textContent = fromCache
            ? `총 ${names.length}명 (최신 정보 확인 중...)`
            : `총 ${names.length}명의 이름을 불러왔어요.`;
        status.classList.remove('error');
    }
    if (!sel.dataset.listenerAttached) {
        sel.addEventListener('change', () => {
            const has = !!sel.value;
            if (startBtn) startBtn.disabled = !has;
            if (status && has) {
                status.textContent = '준비 완료! 시작 버튼을 눌러주세요.';
                status.classList.remove('error');
            }
        });
        sel.dataset.listenerAttached = '1';
    }
}

async function loadStudentNames() {
    const sel = document.getElementById('studentNameSelect');
    const status = document.getElementById('nameStatus');
    const startBtn = document.getElementById('startBtn');
    if (!sel) return;

    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.indexOf('여기에') === 0) {
        sel.innerHTML = '<option value="">⚠️ Apps Script URL이 설정되지 않았습니다</option>';
        sel.disabled = true;
        if (status) {
            status.textContent = 'script.js 상단의 APPS_SCRIPT_URL을 설정해 주세요. (설정안내.md 참고)';
            status.classList.add('error');
        }
        return;
    }

    // 1) 캐시가 있으면 즉시 표시
    let cachedNames = null;
    try {
        const raw = localStorage.getItem(NAMES_CACHE_KEY);
        if (raw) {
            const obj = JSON.parse(raw);
            if (obj && Array.isArray(obj.names) && obj.names.length > 0
                && (Date.now() - (obj.savedAt || 0) < NAMES_CACHE_TTL_MS)) {
                cachedNames = obj.names;
                renderNames(cachedNames, sel, status, startBtn, true);
            }
        }
    } catch (_) { /* localStorage 실패는 무시 */ }

    // 2) 서버에서 최신 목록 가져오기 (백그라운드 또는 첫 로드)
    try {
        const res = await fetch(APPS_SCRIPT_URL + '?action=names', { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || '응답 오류');
        const names = Array.isArray(data.names) ? data.names : [];
        if (names.length === 0) throw new Error('이름 목록이 비어 있습니다.');

        // 캐시와 다를 때만 다시 그리기
        const changed = !cachedNames
            || cachedNames.length !== names.length
            || cachedNames.some((n, i) => n !== names[i]);
        if (changed) {
            const previouslySelected = sel.value;
            renderNames(names, sel, status, startBtn, false);
            if (previouslySelected && names.includes(previouslySelected)) {
                sel.value = previouslySelected;
            }
        } else if (status) {
            status.textContent = `총 ${names.length}명의 이름을 불러왔어요.`;
        }

        try {
            localStorage.setItem(NAMES_CACHE_KEY, JSON.stringify({
                names: names, savedAt: Date.now()
            }));
        } catch (_) { /* 저장 실패 무시 */ }
    } catch (err) {
        console.error('이름 목록 로드 실패:', err);
        if (cachedNames) {
            // 캐시는 이미 보여주는 중. 상태만 살짝 조용히 알림.
            if (status) status.textContent = `총 ${cachedNames.length}명 (저장된 목록 사용 중)`;
        } else {
            sel.innerHTML = '<option value="">⚠️ 이름 목록을 불러오지 못했습니다</option>';
            sel.disabled = true;
            if (status) {
                status.textContent = 'Apps Script 배포 설정(액세스 권한: 모든 사용자)을 확인해 주세요.';
                status.classList.add('error');
            }
        }
    }
}

/**
 * 탐구 결과를 Apps Script 웹 앱으로 전송합니다.
 * (FormData 를 사용해 CORS preflight 를 피합니다.)
 */
function submitResultsToSheet() {
    if (resultSubmitted) return;
    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.indexOf('여기에') === 0) return;
    if (!selectedStudentName) return;

    const payload = {
        name: selectedStudentName,
        timestamp: new Date().toISOString(),
        summerAlt: (document.getElementById('finalSummerAlt') || {}).value || '',
        summerDay: (document.getElementById('finalSummerDay') || {}).value || '',
        summerTemp: (document.getElementById('finalSummerTemp') || {}).value || '',
        winterAlt: (document.getElementById('finalWinterAlt') || {}).value || '',
        winterDay: (document.getElementById('finalWinterDay') || {}).value || '',
        winterTemp: (document.getElementById('finalWinterTemp') || {}).value || '',
        energyChangeUp: (document.getElementById('energyChangeUp') || {}).value || '',
        tempChangeUp: (document.getElementById('tempChangeUp') || {}).value || '',
        energyChangeDown: (document.getElementById('energyChangeDown') || {}).value || '',
        tempChangeDown: (document.getElementById('tempChangeDown') || {}).value || '',
        dayEnergyUp: (document.getElementById('dayEnergyUp') || {}).value || '',
        dayTempUp: (document.getElementById('dayTempUp') || {}).value || '',
        dayEnergyDown: (document.getElementById('dayEnergyDown') || {}).value || '',
        dayTempDown: (document.getElementById('dayTempDown') || {}).value || ''
    };

    const fd = new FormData();
    Object.keys(payload).forEach(k => fd.append(k, payload[k]));

    resultSubmitted = true;
    fetch(APPS_SCRIPT_URL, { method: 'POST', body: fd })
        .then(() => console.log('결과가 스프레드시트에 저장되었습니다.'))
        .catch(err => {
            console.error('결과 저장 실패:', err);
            resultSubmitted = false;
        });
}

// showFinalModal 호출 시 결과를 자동 저장하도록 래핑합니다.
const _origShowFinalModal = window.showFinalModal;
window.showFinalModal = function () {
    const before = document.getElementById('finalModal').style.display;
    _origShowFinalModal();
    const after = document.getElementById('finalModal').style.display;
    // 모달이 실제로 열렸을 때(=모든 답이 정답일 때)만 전송합니다.
    if (before !== 'flex' && after === 'flex') {
        submitResultsToSheet();
    }
};

// Initial run for standalone components
document.addEventListener('DOMContentLoaded', () => {
    applyAppScale();
    loadStudentNames();
});

window.addEventListener('resize', applyAppScale);
window.addEventListener('orientationchange', applyAppScale);
