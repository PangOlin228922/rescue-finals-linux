// =========================================================================
// 搶救期末考｜Linux 實務練習互動引擎 (LinuxApp)
// 功能：
//   1. 6 大章節（CH04、CH05、CH07、CH09、CH10、CH12）闖關模式
//      - 必須從第 1 關開始，可換關但不可跳關（鎖定保留 🔒）
//      - 提示隨關卡推進漸消
//      - 判題後顯示講義原汁原味標準指令與頁碼；無講義收錄者紅字標示 AI 生成
//   2. 自由模式（34 題完整題庫＋對應指令＋講義頁碼總表）
//      - 支援章節篩選、僅看 AI 生成、關鍵字搜尋、遮蔽背誦、一鍵複製
//   3. 模擬訓練（全 34 題無提示隨機盲測）
// =========================================================================
(function () {
  'use strict';

  const MOCK_STORAGE_KEY = 'linux_mock_training_v1';

  let activeTab = 'ch04'; // 'ch04' | 'ch05' | 'ch07' | 'ch09' | 'ch10' | 'ch12' | 'mock'
  let subMode = 'campaign'; // 'campaign' | 'reference'
  let currentLevel = null; // 數字（1-based）
  let wrongAttempts = 0;
  let revealedCurrent = false;
  let currentMockQ = null;
  let mockOrderQueue = [];

  // 自由模式狀態
  let refFilter = 'all'; // 'all' | 'ch04' ... | 'ai'
  let refSearch = '';
  let refMaskCmds = false;
  const unmaskedIds = new Set();

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function loadChapterProg(chId) {
    const ch = window.LinuxData.getChapter(chId);
    try {
      const raw = localStorage.getItem(ch.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          unlocked: Math.max(1, Math.floor(Number(parsed.unlocked) || 1)),
          stars: (parsed.stars && typeof parsed.stars === 'object') ? parsed.stars : {},
          streak: Math.max(0, Math.floor(Number(parsed.streak) || 0))
        };
      }
    } catch (_) {}
    return { unlocked: 1, stars: {}, streak: 0 };
  }

  function saveChapterProg(chId, prog) {
    const ch = window.LinuxData.getChapter(chId);
    try { localStorage.setItem(ch.storageKey, JSON.stringify(prog)); } catch (_) {}
    if (window.CloudAuth && typeof window.CloudAuth.scheduleSync === 'function') {
      window.CloudAuth.scheduleSync();
    }
  }

  function loadMockStats() {
    try {
      const raw = localStorage.getItem(MOCK_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          attempted: Math.max(0, Math.floor(Number(p.attempted) || 0)),
          passed: Math.max(0, Math.floor(Number(p.passed) || 0)),
          firstTryPass: Math.max(0, Math.floor(Number(p.firstTryPass) || 0)),
          streak: Math.max(0, Math.floor(Number(p.streak) || 0)),
          bestStreak: Math.max(0, Math.floor(Number(p.bestStreak) || 0))
        };
      }
    } catch (_) {}
    return { attempted: 0, passed: 0, firstTryPass: 0, streak: 0, bestStreak: 0 };
  }

  function saveMockStats(m) {
    try { localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(m)); } catch (_) {}
    if (window.CloudAuth && typeof window.CloudAuth.scheduleSync === 'function') {
      window.CloudAuth.scheduleSync();
    }
  }

  // ==================== 頂部導覽與標題渲染 ====================
  function renderChapterTabs() {
    const wrap = document.getElementById('chapter-tabs');
    if (!wrap) return;

    const chHtml = window.LinuxData.CHAPTERS.map(ch => {
      const qs = window.LinuxData.getQuestionsByChapter(ch.id);
      const prog = loadChapterProg(ch.id);
      const cleared = Object.keys(prog.stars).length;
      const isActive = activeTab === ch.id;
      const aiCls = ch.hasLecturePdf ? '' : ' ai-ch-tab';
      const badgeText = ch.hasLecturePdf ? `${cleared}/${qs.length}` : `${cleared}/${qs.length} AI`;
      return `
        <button type="button" class="subject-tab${aiCls}${isActive ? ' active' : ''}" data-tab="${ch.id}">
          <span>${escHtml(ch.shortTitle)}</span>
          <span class="tab-badge">${badgeText}</span>
        </button>
      `;
    }).join('');

    const mockBtn = `
      <button type="button" class="subject-tab mock-tab${activeTab === 'mock' ? ' active' : ''}" data-tab="mock">
        <span>模擬訓練</span>
        <span class="tab-badge">34 題盲測</span>
      </button>
    `;

    wrap.innerHTML = chHtml + mockBtn;
    wrap.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        currentLevel = null;
        if (activeTab === 'mock') {
          subMode = 'campaign';
          pickNextMockQuestion();
        }
        renderAll();
      });
    });
  }

  function renderHeader() {
    const titleEl = document.getElementById('header-title');
    const descEl = document.getElementById('header-desc');
    const aiBanner = document.getElementById('chapter-ai-banner');
    const btnCamp = document.getElementById('btn-mode-campaign');
    const btnRef = document.getElementById('btn-mode-reference');

    if (btnCamp) btnCamp.classList.toggle('active', subMode === 'campaign');
    if (btnRef) btnRef.classList.toggle('active', subMode === 'reference');

    if (subMode === 'reference') {
      if (titleEl) titleEl.textContent = '自由模式｜期末考 34 題必考題庫、指令逐段拆解與講義頁碼總表';
      if (descEl) descEl.textContent = '完整列出所有題庫、講義原版指令、每個指令與參數符號拆解說明與頁碼來源；講義找不到者一律紅字標示「AI 生成」。';
      if (aiBanner) aiBanner.classList.add('hidden');
      return;
    }

    if (activeTab === 'mock') {
      if (titleEl) titleEl.textContent = '模擬訓練｜全 34 題無提示隨機盲測';
      if (descEl) descEl.textContent = '模擬真實上機與筆試環境，隨機抽取 CH04～CH12 全部 34 題進行無提示作答！';
      if (aiBanner) aiBanner.classList.add('hidden');
      return;
    }

    const ch = window.LinuxData.getChapter(activeTab);
    if (titleEl) titleEl.textContent = `${ch.code}. ${ch.title}`;
    if (descEl) descEl.textContent = ch.desc;
    if (aiBanner) aiBanner.classList.toggle('hidden', ch.hasLecturePdf);
  }

  // ==================== 闖關選關地圖（憤怒鳥風格） ====================
  function renderMap() {
    const mapView = document.getElementById('view-map');
    const playView = document.getElementById('view-play');
    const refView = document.getElementById('view-reference');

    if (subMode === 'reference') {
      mapView.classList.add('hidden');
      playView.classList.add('hidden');
      refView.classList.remove('hidden');
      renderReferenceMode();
      return;
    }

    refView.classList.add('hidden');

    if (activeTab === 'mock') {
      mapView.classList.add('hidden');
      playView.classList.remove('hidden');
      renderMockPlay();
      return;
    }

    if (currentLevel !== null) {
      mapView.classList.add('hidden');
      playView.classList.remove('hidden');
      renderChapterPlay();
      return;
    }

    playView.classList.add('hidden');
    mapView.classList.remove('hidden');

    const qs = window.LinuxData.getQuestionsByChapter(activeTab);
    const prog = loadChapterProg(activeTab);
    const clearedCount = Object.keys(prog.stars).length;
    const totalStars = Object.values(prog.stars).reduce((a, b) => a + (Number(b) || 0), 0);

    document.getElementById('map-chapter-progress').innerHTML =
      `已解鎖第 <strong>${Math.min(prog.unlocked, qs.length)}</strong> 關｜通關 <strong>${clearedCount} / ${qs.length}</strong> 題（須由第 1 關依序破關，不可跳關）`;
    document.getElementById('map-chapter-stars').innerHTML =
      `本章星數：<strong style="color:#b45309;">★ ${totalStars} / ${qs.length * 3}</strong>`;

    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';

    qs.forEach(q => {
      const lv = q.chLv;
      const isLocked = lv > prog.unlocked;
      const stars = Number(prog.stars[String(lv)] || 0);
      const isCurrent = lv === prog.unlocked && stars === 0;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-tile'
        + (isLocked ? ' locked' : '')
        + (stars > 0 ? ' cleared' : '')
        + (isCurrent ? ' current' : '')
        + (!q.fromLecture ? ' ai-tile' : '');
      btn.disabled = isLocked;

      const starsHtml = isLocked
        ? '<span style="font-size:20px;">🔒</span>'
        : [1, 2, 3].map(i => `<span class="${i <= stars ? 'lit' : ''}">★</span>`).join('');

      btn.innerHTML = `
        <span class="tile-qnum">題庫第 ${q.id} 題</span>
        <span class="tile-lv">Lv.${lv}</span>
        <span class="tile-stars">${starsHtml}</span>
        ${!q.fromLecture ? '<span class="tile-ai-dot">AI 生成</span>' : ''}
      `;

      if (!isLocked) {
        btn.addEventListener('click', () => {
          currentLevel = lv;
          wrongAttempts = 0;
          revealedCurrent = false;
          renderAll();
          document.getElementById('cmd-input')?.focus();
        });
      }

      grid.appendChild(btn);
    });
  }

  // ==================== 闖關作答畫面 ====================
  function getHintTextForLevel(q, totalInCh) {
    // 隨關卡推進慢慢減少提示：前 1/3 完整提示、中段線索、後段無提示
    if (q.chLv === 1) {
      return { text: `提示（新手引導）：${q.inputHint}`, noHint: false };
    }
    const ratio = q.chLv / totalInCh;
    if (ratio <= 0.6) {
      return { text: `線索提示：${q.midHint || q.inputHint}`, noHint: false };
    }
    return { text: '進階關卡：本關已關閉格式提示，請直接憑記憶輸入完整指令。', noHint: true };
  }

  function renderChapterPlay() {
    const qs = window.LinuxData.getQuestionsByChapter(activeTab);
    const q = qs.find(item => item.chLv === currentLevel) || qs[0];
    const prog = loadChapterProg(activeTab);

    document.getElementById('btn-back-map').classList.remove('hidden');
    document.getElementById('play-lv-pill').textContent = `${window.LinuxData.getChapter(activeTab).code} Lv.${q.chLv} / ${qs.length}`;
    document.getElementById('play-qnum-pill').textContent = `題庫第 ${q.id} 題`;
    document.getElementById('play-streak-info').textContent = `本章連勝：${prog.streak}`;

    setupPlayQuestionUI(q, getHintTextForLevel(q, qs.length));
  }

  function pickNextMockQuestion() {
    const all = window.LinuxData.QUESTIONS;
    if (mockOrderQueue.length === 0) {
      mockOrderQueue = all.map(q => q.id).sort(() => Math.random() - 0.5);
    }
    const nextId = mockOrderQueue.shift();
    currentMockQ = window.LinuxData.getQuestionById(nextId) || all[0];
    wrongAttempts = 0;
    revealedCurrent = false;
  }

  function renderMockPlay() {
    if (!currentMockQ) pickNextMockQuestion();
    const q = currentMockQ;
    const ms = loadMockStats();
    const ch = window.LinuxData.getChapter(q.ch);

    document.getElementById('btn-back-map').classList.add('hidden');
    document.getElementById('play-lv-pill').textContent = `模擬盲測｜${ch.code}`;
    document.getElementById('play-qnum-pill').textContent = `題庫第 ${q.id} 題`;
    document.getElementById('play-streak-info').textContent = `通過 ${ms.passed}/${ms.attempted}｜連勝 ${ms.streak}（最高 ${ms.bestStreak}）`;

    setupPlayQuestionUI(q, {
      text: '模擬訓練模式：全 34 題無提示盲測（直接輸入指令測試實力！）',
      noHint: true
    });
  }

  function setupPlayQuestionUI(q, hintObj) {
    const aiTag = document.getElementById('play-ai-tag');
    const aiWarn = document.getElementById('play-ai-warning');
    const qBox = document.getElementById('play-question');
    const hintBox = document.getElementById('play-hint');
    const input = document.getElementById('cmd-input');
    const multiTag = document.getElementById('term-multiline-tag');
    const feedback = document.getElementById('play-feedback');
    const nextBtn = document.getElementById('btn-next-level');

    aiTag.classList.toggle('hidden', q.fromLecture);
    if (!q.fromLecture) {
      aiWarn.classList.remove('hidden');
      aiWarn.innerHTML = `<strong>紅字提醒（講義未收錄）：</strong>${escHtml(q.aiNote)}`;
    } else {
      aiWarn.classList.add('hidden');
    }

    qBox.textContent = `Q${q.id}. ${q.question}`;
    hintBox.textContent = hintObj.text;
    hintBox.className = 'hint-box' + (hintObj.noHint ? ' no-hint' : '');

    input.value = '';
    input.placeholder = q.placeholder || '輸入指令...';
    multiTag.textContent = q.multiline ? '多步驟題目（請分兩行輸入或用 && 連接）' : '單行指令';

    feedback.className = 'feedback-box hidden';
    feedback.innerHTML = '';
    nextBtn.classList.add('hidden');
  }

  function buildAnswerDetailHtml(q) {
    const aiClass = q.fromLecture ? '' : ' is-ai';
    const altHtml = (q.altCmds && q.altCmds.length > 0)
      ? `<div class="lecture-ref-line">其他可接受寫法：<code class="mono">${q.altCmds.map(escHtml).join('  ／  ')}</code></div>`
      : '';
    const refBadge = q.fromLecture
      ? `<span class="lecture-badge">講義頁碼：${escHtml(q.pageRef)}</span>`
      : `<span class="ai-badge-red">AI 生成（${escHtml(q.pageRef)}）</span>`;
    const aiNoteHtml = !q.fromLecture
      ? `<div class="ref-ai-alert">${escHtml(q.aiNote)}</div>`
      : '';

    return `
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
        <strong>${q.fromLecture ? '講義標準指令：' : 'AI 生成參考指令（非講義原文）：'}</strong>
        ${refBadge}
      </div>
      <div class="ans-cmd-block mono${aiClass}">${escHtml(q.cmd)}</div>
      ${altHtml}
      <div class="lecture-ref-line">${escHtml(q.lectureQuote)}</div>
      ${aiNoteHtml}
    `;
  }

  function handleSubmitCmd() {
    const isMock = activeTab === 'mock';
    const q = isMock
      ? currentMockQ
      : window.LinuxData.getQuestionsByChapter(activeTab).find(item => item.chLv === currentLevel);
    if (!q) return;

    const input = document.getElementById('cmd-input');
    const feedback = document.getElementById('play-feedback');
    const nextBtn = document.getElementById('btn-next-level');
    const res = window.LinuxData.checkAnswer(q, input.value);

    if (res.ok) {
      if (isMock) {
        const ms = loadMockStats();
        ms.attempted += 1;
        ms.passed += 1;
        if (wrongAttempts === 0 && !revealedCurrent) ms.firstTryPass += 1;
        ms.streak += 1;
        ms.bestStreak = Math.max(ms.bestStreak, ms.streak);
        saveMockStats(ms);

        feedback.className = 'feedback-box ok';
        feedback.innerHTML = `
          <div style="font-size:15px;font-weight:900;">答對了！指令完全正確！</div>
          ${buildAnswerDetailHtml(q)}
        `;
        nextBtn.textContent = '下一題隨機盲測 →';
        nextBtn.classList.remove('hidden');
        document.getElementById('play-streak-info').textContent =
          `通過 ${ms.passed}/${ms.attempted}｜連勝 ${ms.streak}（最高 ${ms.bestStreak}）`;
      } else {
        const qs = window.LinuxData.getQuestionsByChapter(activeTab);
        const prog = loadChapterProg(activeTab);
        const earnedStars = revealedCurrent ? 1 : (wrongAttempts === 0 ? 3 : (wrongAttempts === 1 ? 2 : 1));
        const prevStars = Number(prog.stars[String(q.chLv)] || 0);
        prog.stars[String(q.chLv)] = Math.max(prevStars, earnedStars);
        if (q.chLv >= prog.unlocked && q.chLv < qs.length) {
          prog.unlocked = q.chLv + 1;
        }
        prog.streak = (prog.streak || 0) + 1;
        saveChapterProg(activeTab, prog);

        const starStr = '★'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars);
        feedback.className = 'feedback-box ok';
        feedback.innerHTML = `
          <div style="font-size:15px;font-weight:900;">通關成功！獲得評價：<span style="color:#d97706;">${starStr}</span></div>
          ${buildAnswerDetailHtml(q)}
        `;

        if (q.chLv < qs.length) {
          nextBtn.textContent = `進入下一關（Lv.${q.chLv + 1}）→`;
        } else {
          nextBtn.textContent = '本章全破！返回選關地圖';
        }
        nextBtn.classList.remove('hidden');
        renderChapterTabs();
        document.getElementById('play-streak-info').textContent = `本章連勝：${prog.streak}`;
      }
    } else {
      wrongAttempts += 1;
      if (isMock) {
        const ms = loadMockStats();
        ms.attempted += 1;
        ms.streak = 0;
        saveMockStats(ms);
        document.getElementById('play-streak-info').textContent =
          `通過 ${ms.passed}/${ms.attempted}｜連勝 ${ms.streak}（最高 ${ms.bestStreak}）`;
      } else {
        const prog = loadChapterProg(activeTab);
        prog.streak = 0;
        saveChapterProg(activeTab, prog);
        document.getElementById('play-streak-info').textContent = '本章連勝：0';
      }

      feedback.className = 'feedback-box err';
      feedback.innerHTML = `
        <div style="font-weight:900;">作答尚未通過：${escHtml(res.msg)}</div>
        <div style="font-size:12.5px;">提示：${escHtml(q.inputHint)}</div>
      `;
    }
  }

  function handleRevealAnswer() {
    const isMock = activeTab === 'mock';
    const q = isMock
      ? currentMockQ
      : window.LinuxData.getQuestionsByChapter(activeTab).find(item => item.chLv === currentLevel);
    if (!q) return;

    revealedCurrent = true;
    const feedback = document.getElementById('play-feedback');
    feedback.className = 'feedback-box reveal';
    feedback.innerHTML = `
      <div style="font-weight:900;">已顯示參考答案（看過答案後自行再輸入一次並提交即可通關）</div>
      ${buildAnswerDetailHtml(q)}
    `;
  }

  function handleNextLevel() {
    if (activeTab === 'mock') {
      pickNextMockQuestion();
      renderMockPlay();
      document.getElementById('cmd-input')?.focus();
      return;
    }
    const qs = window.LinuxData.getQuestionsByChapter(activeTab);
    if (currentLevel < qs.length) {
      currentLevel += 1;
      wrongAttempts = 0;
      revealedCurrent = false;
      renderChapterPlay();
      document.getElementById('cmd-input')?.focus();
    } else {
      currentLevel = null;
      renderAll();
    }
  }

  // ==================== 自由模式（34 題完整題庫＋頁碼＋紅字 AI 標示） ====================
  function renderReferenceFilters() {
    const row = document.getElementById('ref-filter-row');
    if (!row) return;

    const items = [
      { id: 'all', label: '全部 34 題' },
      ...window.LinuxData.CHAPTERS.map(c => ({
        id: c.id,
        label: `${c.code}（${window.LinuxData.getQuestionsByChapter(c.id).length} 題）`,
        isAiCh: !c.hasLecturePdf
      })),
      { id: 'ai', label: '僅看 AI 生成（紅字 11 題）', isAiOnly: true }
    ];

    row.innerHTML = items.map(it => {
      const cls = 'filter-pill'
        + (it.isAiOnly || it.isAiCh ? ' ai-pill' : '')
        + (refFilter === it.id ? ' active' : '');
      return `<button type="button" class="${cls}" data-ref-filter="${it.id}">${escHtml(it.label)}</button>`;
    }).join('');

    row.querySelectorAll('[data-ref-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        refFilter = btn.getAttribute('data-ref-filter');
        renderReferenceMode();
      });
    });
  }

  function renderReferenceMode() {
    renderReferenceFilters();

    const listEl = document.getElementById('ref-list');
    if (!listEl) return;

    const kw = refSearch.trim().toLowerCase();
    const breakdownMap = window.LinuxBreakdown || {};
    const filtered = window.LinuxData.QUESTIONS.filter(q => {
      if (refFilter === 'ai' && q.fromLecture) return false;
      if (refFilter !== 'all' && refFilter !== 'ai' && q.ch !== refFilter) return false;
      if (kw) {
        const bkText = (breakdownMap[q.id] || []).map(b => `${b.token} ${b.desc}`).join(' ');
        const hay = `${q.id} ${q.ch} ${q.question} ${q.cmd} ${q.pageRef} ${q.lectureQuote} ${bkText}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="card" style="padding:24px;text-align:center;color:#64748b;font-weight:700;">找不到符合搜尋條件的題目。</div>';
      return;
    }

    listEl.innerHTML = filtered.map(q => {
      const ch = window.LinuxData.getChapter(q.ch);
      const isMasked = refMaskCmds && !unmaskedIds.has(q.id);
      const pageBadge = q.fromLecture
        ? `<span class="lecture-badge">講義頁碼：${escHtml(q.pageRef)}</span>`
        : `<span class="ai-badge-red">AI 生成｜${escHtml(q.pageRef)}</span>`;

      const altLine = (q.altCmds && q.altCmds.length > 0)
        ? `<div style="margin-top:4px;">其他等效寫法：<code class="mono">${q.altCmds.map(escHtml).join('  ／  ')}</code></div>`
        : '';

      const detailBlock = q.fromLecture
        ? `<div class="ref-note-box"><strong>講義出處說明：</strong>${escHtml(q.lectureQuote)}${altLine}</div>`
        : `<div class="ref-ai-alert">${escHtml(q.aiNote)}${altLine}</div>`;

      const bkItems = Array.isArray(breakdownMap[q.id]) ? breakdownMap[q.id] : [];
      let breakdownHtml = '';
      if (bkItems.length > 0) {
        if (isMasked) {
          breakdownHtml = `<div class="bk-masked-hint" data-unmask-id="${q.id}">🔒 背誦遮蔽中：點擊上方指令或此處即可同時掀開指令與逐段語法拆解</div>`;
        } else {
          breakdownHtml = `
            <div class="cmd-breakdown-box">
              <div class="cmd-breakdown-title">🔍 指令逐段拆解說明</div>
              <div class="cmd-breakdown-list">
                ${bkItems.map(item => {
                  const isWhy = item.token.startsWith('為何') || item.token.startsWith('不加');
                  return `
                    <div class="cmd-breakdown-row">
                      <span class="bk-token mono${isWhy ? ' is-why' : ''}">${escHtml(item.token)}</span>
                      <span class="bk-desc">${escHtml(item.desc)}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }
      }

      return `
        <article class="ref-item-card${q.fromLecture ? '' : ' ai-card'}">
          <div class="ref-item-head">
            <div class="ref-item-tags">
              <span class="q-num-badge">Q${String(q.id).padStart(2, '0')}</span>
              <span class="ch-badge">${escHtml(ch.code)} ${escHtml(ch.title)}</span>
              ${pageBadge}
            </div>
          </div>

          <div class="ref-q-text">${escHtml(q.question)}</div>

          <div class="ref-cmd-wrap">
            <div class="ref-cmd-code mono${isMasked ? ' masked' : ''}" data-unmask-id="${q.id}" title="${isMasked ? '點擊顯示指令' : ''}">${escHtml(q.cmd)}</div>
            <button type="button" class="copy-btn" data-copy-id="${q.id}">複製指令</button>
          </div>

          ${breakdownHtml}
          ${detailBlock}
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('[data-unmask-id]').forEach(el => {
      el.addEventListener('click', () => {
        if (!refMaskCmds) return;
        const id = Number(el.getAttribute('data-unmask-id'));
        if (unmaskedIds.has(id)) unmaskedIds.delete(id);
        else unmaskedIds.add(id);
        renderReferenceMode();
      });
    });

    listEl.querySelectorAll('[data-copy-id]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.getAttribute('data-copy-id'));
        const q = window.LinuxData.getQuestionById(id);
        if (!q) return;
        try {
          await navigator.clipboard.writeText(q.cmd);
          const orig = btn.textContent;
          btn.textContent = '已複製！';
          setTimeout(() => { btn.textContent = orig; }, 1200);
        } catch (_) {
          btn.textContent = '複製失敗';
        }
      });
    });
  }

  function renderAll() {
    renderChapterTabs();
    renderHeader();
    renderMap();
  }

  function init() {
    // 若以 file:// 或本機 localhost 開啟，所有返回大廳連結指向本機相對路徑
    const isLocal = window.location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
    if (isLocal) {
      document.querySelectorAll('[data-lobby-link]').forEach(a => {
        a.href = '../../搶救期末考大廳/index.html';
      });
    }

    document.getElementById('btn-mode-campaign')?.addEventListener('click', () => {
      subMode = 'campaign';
      renderAll();
    });

    document.getElementById('btn-mode-reference')?.addEventListener('click', () => {
      subMode = 'reference';
      renderAll();
    });

    document.getElementById('btn-back-map')?.addEventListener('click', () => {
      currentLevel = null;
      renderAll();
    });

    document.getElementById('btn-submit-cmd')?.addEventListener('click', handleSubmitCmd);
    document.getElementById('btn-clear-cmd')?.addEventListener('click', () => {
      const inp = document.getElementById('cmd-input');
      if (inp) { inp.value = ''; inp.focus(); }
    });
    document.getElementById('btn-reveal-cmd')?.addEventListener('click', handleRevealAnswer);
    document.getElementById('btn-next-level')?.addEventListener('click', handleNextLevel);

    document.getElementById('cmd-input')?.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSubmitCmd();
      }
    });

    document.getElementById('ref-search-input')?.addEventListener('input', e => {
      refSearch = e.target.value || '';
      renderReferenceMode();
    });

    document.getElementById('chk-mask-cmds')?.addEventListener('change', e => {
      refMaskCmds = Boolean(e.target.checked);
      unmaskedIds.clear();
      renderReferenceMode();
    });

    if (window.CloudAuth && typeof window.CloudAuth.init === 'function') {
      window.CloudAuth.init();
    }

    renderAll();
  }

  window.LinuxApp = {
    reloadFromStorage() {
      renderAll();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
