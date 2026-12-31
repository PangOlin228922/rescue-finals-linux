// =========================================================================
// 搶救期末考｜Linux 實務練習 Supabase 帳號驗證、受保護帳號面板與雲端進度同步
// 與計概、程式設計、微積分共用同一個 Supabase Auth（同一組帳號四科互通），
// Linux 進度獨立儲存於使用者本人的 user_metadata.linux_progress，
// 100% 不會干擾或覆蓋其他科目紀錄。
// =========================================================================
(function () {
  'use strict';

  const SUPABASE_URL = 'https://orpnobqwzbdncrqsjdrl.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_T1Moc4B8me4uQVZ02Bcp1A_lSL78geK';

  const STORAGE_KEYS = {
    ch04: 'linux_prog_ch04_v1',
    ch05: 'linux_prog_ch05_v1',
    ch07: 'linux_prog_ch07_v1',
    ch09: 'linux_prog_ch09_v1',
    ch10: 'linux_prog_ch10_v1',
    ch12: 'linux_prog_ch12_v1',
    mock: 'linux_mock_training_v1',
    lastUid: 'rescue_finals_linux_last_uid'
  };

  const MODULE_LIST = [
    { key: 'ch04', name: 'CH04 檔案系統與權限' },
    { key: 'ch05', name: 'CH05 磁碟與檔案系統管理' },
    { key: 'ch07', name: 'CH07 帳號與群組管理' },
    { key: 'ch09', name: 'CH09 SSH 遠端連線實務' },
    { key: 'ch10', name: 'CH10 系統資訊與程序管理' },
    { key: 'ch12', name: 'CH12 排程工作' }
  ];

  let sb = null;
  let currentUser = null;
  let currentDisplayName = '';
  let lastSyncedAt = null;
  let syncStatus = 'guest';
  let syncTimer = null;
  let isApplyingRemote = false;
  let activePullPromise = null;
  let lastPulledUserId = null;
  let isAuthSubmitting = false;
  let isOpeningAccountPanel = false;
  let initialized = false;
  let authTab = 'login';
  let pendingResendEmail = '';

  const defaultProgress = () => ({ unlocked: 1, stars: {}, streak: 0 });
  const defaultMockStats = () => ({ attempted: 0, passed: 0, firstTryPass: 0, streak: 0, bestStreak: 0 });

  function sanitizeProgress(raw) {
    if (!raw || typeof raw !== 'object') return defaultProgress();
    const stars = {};
    if (raw.stars && typeof raw.stars === 'object') {
      Object.entries(raw.stars).forEach(([k, v]) => {
        const lv = Number(k);
        const st = Math.max(0, Math.min(3, Math.floor(Number(v) || 0)));
        if (lv >= 1 && st > 0) stars[String(lv)] = st;
      });
    }
    const unlockedVal = Number(raw.unlocked != null ? raw.unlocked : raw.unlockedLevel);
    return {
      unlocked: Math.max(1, Math.floor(unlockedVal || 1)),
      stars,
      streak: Math.max(0, Math.floor(Number(raw.streak) || 0))
    };
  }

  function sanitizeMockStats(raw) {
    if (!raw || typeof raw !== 'object') return defaultMockStats();
    return {
      attempted: Math.max(0, Math.floor(Number(raw.attempted) || 0)),
      passed: Math.max(0, Math.floor(Number(raw.passed) || 0)),
      firstTryPass: Math.max(0, Math.floor(Number(raw.firstTryPass) || 0)),
      streak: Math.max(0, Math.floor(Number(raw.streak) || 0)),
      bestStreak: Math.max(0, Math.floor(Number(raw.bestStreak) || 0))
    };
  }

  function readLocalProgress(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return sanitizeProgress(JSON.parse(raw));
    } catch (_) {}
    return defaultProgress();
  }

  function writeLocalProgress(key, prog) {
    try { localStorage.setItem(key, JSON.stringify(sanitizeProgress(prog))); } catch (_) {}
  }

  function readLocalMock() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.mock);
      if (raw) return sanitizeMockStats(JSON.parse(raw));
    } catch (_) {}
    return defaultMockStats();
  }

  function writeLocalMock(m) {
    try { localStorage.setItem(STORAGE_KEYS.mock, JSON.stringify(sanitizeMockStats(m))); } catch (_) {}
  }

  function mergeProgress(a, b) {
    const pa = sanitizeProgress(a);
    const pb = sanitizeProgress(b);
    const stars = Object.assign({}, pa.stars);
    Object.entries(pb.stars).forEach(([k, v]) => {
      stars[k] = Math.max(Number(stars[k]) || 0, Number(v) || 0);
    });
    return {
      unlocked: Math.max(pa.unlocked, pb.unlocked),
      stars,
      streak: Math.max(pa.streak, pb.streak)
    };
  }

  function mergeMockStats(a, b) {
    const ma = sanitizeMockStats(a);
    const mb = sanitizeMockStats(b);
    return {
      attempted: Math.max(ma.attempted, mb.attempted),
      passed: Math.max(ma.passed, mb.passed),
      firstTryPass: Math.max(ma.firstTryPass, mb.firstTryPass),
      streak: Math.max(ma.streak, mb.streak),
      bestStreak: Math.max(ma.bestStreak, mb.bestStreak)
    };
  }

  function totalStarsOf(prog) {
    return Object.values(prog.stars || {}).reduce((acc, s) => acc + (Number(s) || 0), 0);
  }

  function reloadApp() {
    isApplyingRemote = true;
    try {
      if (window.LinuxApp && typeof window.LinuxApp.reloadFromStorage === 'function') {
        window.LinuxApp.reloadFromStorage();
      }
    } finally {
      isApplyingRemote = false;
    }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function translateAuthError(err) {
    const msg = String((err && err.message) || err || '');
    const low = msg.toLowerCase();
    if (low.includes('invalid login credentials')) return '信箱或密碼錯誤，請再檢查一次。';
    if (low.includes('email not confirmed')) return '此信箱尚未完成驗證，請先至信箱點擊驗證連結，或按下方重寄驗證信。';
    if (low.includes('user already registered')) return '此信箱已經註冊過了（可直接切換至「登入帳號」四科共用登入）。';
    if (low.includes('password should be at least')) return '密碼長度至少需要 6 個字元。';
    if (low.includes('rate limit') || low.includes('over_email_send_rate_limit')) return '請求過於頻繁，請稍候約 1 分鐘再試。';
    if (low.includes('network') || low.includes('fetch')) return '網路連線失敗，請確認網路狀態後重試。';
    return msg || '驗證過程發生錯誤，請稍後再試。';
  }

  function formatSyncTime(d) {
    if (!d) return '尚未同步';
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function getUserLabel() {
    if (!currentUser) return '訪客模式';
    if (currentDisplayName && currentDisplayName.trim()) return currentDisplayName.trim();
    const metaName = currentUser.user_metadata && currentUser.user_metadata.display_name;
    if (metaName && String(metaName).trim()) return String(metaName).trim();
    return (currentUser.email || '已登入').split('@')[0];
  }

  async function pullAndMergeFromCloud(user) {
    if (!sb || !user) return;
    if (activePullPromise) return activePullPromise;
    activePullPromise = (async () => {
      syncStatus = 'syncing';
      renderAuthBar();
      try {
        const { data: freshData, error: userErr } = await sb.auth.getUser();
        const latestUser = (!userErr && freshData && freshData.user) ? freshData.user : user;
        currentUser = latestUser;

        const meta = latestUser.user_metadata || {};
        const cloud = (meta.linux_progress && typeof meta.linux_progress === 'object') ? meta.linux_progress : null;
        const lastUid = localStorage.getItem(STORAGE_KEYS.lastUid) || '';
        const canMergeLocal = !lastUid || lastUid === latestUser.id;

        MODULE_LIST.forEach(m => {
          const localP = readLocalProgress(STORAGE_KEYS[m.key]);
          let finalP;
          if (cloud && cloud[m.key]) {
            const cloudP = sanitizeProgress(cloud[m.key]);
            finalP = canMergeLocal ? mergeProgress(localP, cloudP) : cloudP;
          } else {
            finalP = canMergeLocal ? localP : defaultProgress();
          }
          writeLocalProgress(STORAGE_KEYS[m.key], finalP);
        });

        const localMock = readLocalMock();
        const finalMock = (cloud && cloud.mock)
          ? (canMergeLocal ? mergeMockStats(localMock, cloud.mock) : sanitizeMockStats(cloud.mock))
          : (canMergeLocal ? localMock : defaultMockStats());
        writeLocalMock(finalMock);

        currentDisplayName = String((cloud && cloud.display_name) || meta.display_name || '').trim().slice(0, 40);
        lastPulledUserId = latestUser.id;
        localStorage.setItem(STORAGE_KEYS.lastUid, latestUser.id);

        reloadApp();
        await pushToCloudNow();
      } catch (err) {
        console.error('[CloudAuth] 讀取雲端進度失敗:', err);
        syncStatus = 'error';
        renderAuthBar();
        renderAccountPanel();
      } finally {
        activePullPromise = null;
      }
    })();
    return activePullPromise;
  }

  async function pushToCloudNow() {
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    if (!sb || !currentUser) return false;
    syncStatus = 'syncing';
    renderAuthBar();

    try {
      const linuxPayload = {
        display_name: (currentDisplayName || '').slice(0, 40),
        updated_at: new Date().toISOString(),
        mock: readLocalMock()
      };
      MODULE_LIST.forEach(m => {
        linuxPayload[m.key] = readLocalProgress(STORAGE_KEYS[m.key]);
      });

      const updateData = { linux_progress: linuxPayload };
      if (currentDisplayName) updateData.display_name = currentDisplayName.slice(0, 40);

      const { data, error } = await sb.auth.updateUser({ data: updateData });
      if (error) throw error;
      if (data && data.user) currentUser = data.user;

      lastSyncedAt = new Date();
      syncStatus = 'synced';
      renderAuthBar();
      renderAccountPanel();
      return true;
    } catch (err) {
      console.error('[CloudAuth] 同步至雲端失敗:', err);
      syncStatus = 'error';
      renderAuthBar();
      renderAccountPanel();
      return false;
    }
  }

  function scheduleSync() {
    if (isApplyingRemote || !currentUser || !sb) return;
    syncStatus = 'syncing';
    renderAuthBar();
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { syncTimer = null; pushToCloudNow(); }, 500);
  }

  function renderAuthBar() {
    const bar = document.getElementById('auth-nav-area');
    if (!bar) return;

    if (!currentUser) {
      bar.innerHTML = `
        <span class="auth-status-chip guest">訪客模式</span>
        <button type="button" id="btn-open-auth" class="auth-action-btn">登入 / 註冊</button>
      `;
      const openBtn = document.getElementById('btn-open-auth');
      if (openBtn) openBtn.addEventListener('click', () => openAuthModal('login'));
      return;
    }

    const statusLabel = syncStatus === 'syncing' ? '同步中...' : (syncStatus === 'error' ? '同步異常' : '已同步雲端');
    const statusCls = syncStatus === 'syncing' ? 'syncing' : (syncStatus === 'error' ? 'error' : 'synced');

    bar.innerHTML = `
      <span class="auth-status-chip ${statusCls}">${statusLabel}</span>
      <button type="button" id="btn-open-account" class="auth-user-btn">${escapeHtml(getUserLabel())}</button>
    `;
    const acctBtn = document.getElementById('btn-open-account');
    if (acctBtn) acctBtn.addEventListener('click', openProtectedAccountPanel);
  }

  function setAuthMessage(text, type, showResend) {
    const box = document.getElementById('auth-form-msg');
    const resendWrap = document.getElementById('auth-resend-wrap');
    if (!box) return;
    if (!text) {
      box.className = 'auth-msg hidden';
      box.textContent = '';
      if (resendWrap) resendWrap.classList.add('hidden');
      return;
    }
    box.className = `auth-msg ${type || 'info'}`;
    box.textContent = text;
    if (resendWrap) resendWrap.classList.toggle('hidden', !showResend);
  }

  function switchAuthTab(tab) {
    authTab = tab === 'signup' ? 'signup' : 'login';
    const tabLogin = document.getElementById('auth-tab-login');
    const tabSignup = document.getElementById('auth-tab-signup');
    const nameField = document.getElementById('auth-name-field');
    const passInput = document.getElementById('auth-pass-input');
    const submitBtn = document.getElementById('btn-auth-submit');
    const subNote = document.getElementById('auth-sub-note');

    if (tabLogin) tabLogin.classList.toggle('active', authTab === 'login');
    if (tabSignup) tabSignup.classList.toggle('active', authTab === 'signup');
    if (nameField) nameField.classList.toggle('hidden', authTab !== 'signup');
    if (passInput) passInput.autocomplete = authTab === 'signup' ? 'new-password' : 'current-password';
    if (submitBtn) submitBtn.textContent = authTab === 'signup' ? '建立帳號並開始同步' : '登入並載入雲端紀錄';
    if (subNote) {
      subNote.textContent = authTab === 'signup'
        ? '註冊後可跨裝置自動保存 Linux 六大章節與模擬訓練進度，並與計概／程式設計／微積分帳號互通。'
        : '登入後將自動同步您於各裝置保存的解鎖關卡與星數紀錄（可直接沿用大廳已註冊帳號）。';
    }
    setAuthMessage('');
  }

  function openAuthModal(tab, notice) {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;
    switchAuthTab(tab || 'login');
    if (notice) setAuthMessage(notice, 'info', false);
    modal.classList.remove('hidden');
    requestAnimationFrame(() => document.getElementById('auth-email-input')?.focus());
  }

  function closeAuthModal() {
    document.getElementById('auth-modal')?.classList.add('hidden');
    if (window.location.hash === '#account' && !currentUser) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  async function openProtectedAccountPanel() {
    if (!sb) { openAuthModal('login', '雲端連線尚未就緒，請稍候再試。'); return; }
    if (isOpeningAccountPanel) return;
    isOpeningAccountPanel = true;
    try {
      const { data, error } = await sb.auth.getUser();
      if (error || !data || !data.user) {
        currentUser = null;
        lastPulledUserId = null;
        syncStatus = 'guest';
        renderAuthBar();
        openAuthModal('login', '此區域為受保護的帳號雲端存檔頁面，請先登入帳號。');
        return;
      }
      currentUser = data.user;
      if (window.location.hash !== '#account') history.replaceState(null, '', '#account');
      const panelMsg = document.getElementById('acct-panel-msg');
      if (panelMsg) { panelMsg.className = 'auth-msg hidden'; panelMsg.textContent = ''; }
      renderAccountPanel();
      document.getElementById('account-modal')?.classList.remove('hidden');
    } catch (err) {
      openAuthModal('login', '無法驗證登入狀態，請檢查網路連線後重試。');
    } finally {
      isOpeningAccountPanel = false;
    }
  }

  function closeAccountPanel() {
    document.getElementById('account-modal')?.classList.add('hidden');
    if (window.location.hash === '#account') history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  function renderAccountPanel() {
    const modal = document.getElementById('account-modal');
    if (!modal || !currentUser) return;

    const emailEl = document.getElementById('acct-email');
    const nameInput = document.getElementById('acct-display-name');
    const syncTimeEl = document.getElementById('acct-sync-time');
    const statsEl = document.getElementById('acct-progress-summary');

    if (emailEl) emailEl.textContent = currentUser.email || '';
    if (nameInput && document.activeElement !== nameInput) nameInput.value = currentDisplayName || '';
    if (syncTimeEl) {
      syncTimeEl.textContent = syncStatus === 'syncing'
        ? '同步中...'
        : (syncStatus === 'error' ? '上次同步失敗（請點擊立即同步）' : formatSyncTime(lastSyncedAt));
    }

    if (statsEl) {
      const mock = readLocalMock();
      const rowsHtml = MODULE_LIST.map(m => {
        const p = readLocalProgress(STORAGE_KEYS[m.key]);
        return `
          <div class="acct-stat-row">
            <div class="acct-stat-title">${escapeHtml(m.name)}</div>
            <div class="acct-stat-vals">
              <span>已解鎖第 <strong>${p.unlocked}</strong> 關</span>
              <span>★ <strong>${totalStarsOf(p)}</strong></span>
              <span>連勝 <strong>${p.streak}</strong></span>
            </div>
          </div>
        `;
      }).join('');
      const mockHtml = `
        <div class="acct-stat-row">
          <div class="acct-stat-title">模擬訓練（34 題盲測）</div>
          <div class="acct-stat-vals">
            <span>通過 <strong>${mock.passed}</strong> / ${mock.attempted}</span>
            <span>最高連勝 <strong>${mock.bestStreak}</strong></span>
          </div>
        </div>
      `;
      statsEl.innerHTML = rowsHtml + mockHtml;
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (!sb) { setAuthMessage('Supabase SDK 尚未載入完成，請檢查網路後重新整理。', 'error'); return; }

    const email = (document.getElementById('auth-email-input')?.value || '').trim();
    const password = document.getElementById('auth-pass-input')?.value || '';
    const displayName = (document.getElementById('auth-name-input')?.value || '').trim().slice(0, 40);
    const submitBtn = document.getElementById('btn-auth-submit');

    if (!email || !password) { setAuthMessage('請輸入電子信箱與密碼。', 'error'); return; }
    if (password.length < 6) { setAuthMessage('密碼長度至少需要 6 個字元。', 'error'); return; }

    submitBtn.disabled = true;
    isAuthSubmitting = true;
    setAuthMessage(authTab === 'signup' ? '正在建立帳號...' : '正在登入...', 'info');

    try {
      if (authTab === 'signup') {
        const { data, error } = await sb.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: window.location.origin + window.location.pathname,
            data: displayName ? { display_name: displayName } : {}
          }
        });
        if (error) throw error;
        document.getElementById('auth-pass-input').value = '';
        if (data && data.session && data.user) {
          currentUser = data.user;
          currentDisplayName = displayName;
          closeAuthModal();
          await pullAndMergeFromCloud(data.user);
        } else {
          pendingResendEmail = email;
          setAuthMessage('註冊成功！系統已寄送驗證信至您的信箱，驗證完成後即可登入同步紀錄。', 'success', true);
        }
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
          const isUnconfirmed = String(error.message || '').toLowerCase().includes('email not confirmed');
          if (isUnconfirmed) pendingResendEmail = email;
          setAuthMessage(translateAuthError(error), 'error', isUnconfirmed);
          return;
        }
        document.getElementById('auth-pass-input').value = '';
        if (data && data.user) {
          currentUser = data.user;
          closeAuthModal();
          await pullAndMergeFromCloud(data.user);
        }
      }
    } catch (err) {
      setAuthMessage(translateAuthError(err), 'error', false);
    } finally {
      isAuthSubmitting = false;
      submitBtn.disabled = false;
    }
  }

  function clearLocalAuthSessionState() {
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    currentUser = null;
    currentDisplayName = '';
    lastSyncedAt = null;
    lastPulledUserId = null;
    pendingResendEmail = '';
    syncStatus = 'guest';

    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
    document.getElementById('auth-form')?.reset();
    closeAccountPanel();
    reloadApp();
    renderAuthBar();
  }

  async function handleSignOut() {
    if (!sb) return;
    const btn = document.getElementById('btn-acct-signout');
    if (btn) btn.disabled = true;
    try {
      if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; await pushToCloudNow(); }
      await sb.auth.signOut();
    } catch (_) {}
    clearLocalAuthSessionState();
    if (btn) btn.disabled = false;
  }

  async function initCloudAuth() {
    if (initialized) return;
    initialized = true;
    renderAuthBar();

    const byId = id => document.getElementById(id);
    byId('auth-tab-login')?.addEventListener('click', () => switchAuthTab('login'));
    byId('auth-tab-signup')?.addEventListener('click', () => switchAuthTab('signup'));
    byId('btn-auth-close')?.addEventListener('click', closeAuthModal);
    byId('auth-modal')?.addEventListener('click', e => { if (e.target.id === 'auth-modal') closeAuthModal(); });
    byId('auth-form')?.addEventListener('submit', handleAuthSubmit);
    byId('btn-auth-resend')?.addEventListener('click', async () => {
      if (!sb || !pendingResendEmail) return;
      try {
        const { error } = await sb.auth.resend({
          type: 'signup',
          email: pendingResendEmail,
          options: { emailRedirectTo: window.location.origin + window.location.pathname }
        });
        if (error) throw error;
        setAuthMessage(`已重新寄送驗證信至 ${pendingResendEmail}。`, 'success', true);
      } catch (err) {
        setAuthMessage(translateAuthError(err), 'error', true);
      }
    });

    byId('btn-acct-close')?.addEventListener('click', closeAccountPanel);
    byId('account-modal')?.addEventListener('click', e => { if (e.target.id === 'account-modal') closeAccountPanel(); });
    byId('btn-acct-save-name')?.addEventListener('click', async () => {
      const btn = byId('btn-acct-save-name');
      const inp = byId('acct-display-name');
      const msgEl = byId('acct-panel-msg');
      if (btn) btn.disabled = true;
      currentDisplayName = (inp ? inp.value : '').trim().slice(0, 40);
      const ok = await pushToCloudNow();
      if (msgEl) {
        msgEl.className = `auth-msg ${ok ? 'success' : 'error'}`;
        msgEl.textContent = ok ? '暱稱與 Linux 進度已儲存至雲端。' : '同步失敗，請稍後再試。';
      }
      if (btn) btn.disabled = false;
    });
    byId('btn-acct-sync-now')?.addEventListener('click', async () => {
      const btn = byId('btn-acct-sync-now');
      const msgEl = byId('acct-panel-msg');
      if (btn) btn.disabled = true;
      const ok = await pushToCloudNow();
      if (msgEl) {
        msgEl.className = `auth-msg ${ok ? 'success' : 'error'}`;
        msgEl.textContent = ok ? '雲端進度同步完成。' : '同步失敗，請確認網路連線。';
      }
      if (btn) btn.disabled = false;
    });
    byId('btn-acct-signout')?.addEventListener('click', handleSignOut);

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeAuthModal(); closeAccountPanel(); }
    });
    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#account') openProtectedAccountPanel();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && syncTimer && currentUser && sb) pushToCloudNow();
    });
    window.addEventListener('pagehide', () => {
      if (syncTimer && currentUser && sb) pushToCloudNow();
    });

    if (!window.supabase || typeof window.supabase.createClient !== 'function') return;

    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });

    try {
      const { data: { session } } = await sb.auth.getSession();
      if (session && session.user) {
        currentUser = session.user;
        await pullAndMergeFromCloud(session.user);
      } else {
        renderAuthBar();
      }
    } catch (_) {
      renderAuthBar();
    }

    sb.auth.onAuthStateChange((event, sess) => {
      if (event === 'SIGNED_IN' && sess && sess.user) {
        currentUser = sess.user;
        renderAuthBar();
        if (!isAuthSubmitting && lastPulledUserId !== sess.user.id) {
          setTimeout(() => pullAndMergeFromCloud(sess.user), 0);
        }
      } else if (event === 'SIGNED_OUT') {
        if (currentUser || localStorage.getItem(STORAGE_KEYS.lastUid)) clearLocalAuthSessionState();
        else renderAuthBar();
      }
    });

    if (window.location.hash === '#account') openProtectedAccountPanel();
  }

  window.CloudAuth = {
    init: initCloudAuth,
    scheduleSync,
    pushNow: pushToCloudNow,
    openLogin: () => openAuthModal('login'),
    openSignup: () => openAuthModal('signup'),
    openAccount: openProtectedAccountPanel,
    getUser: () => currentUser
  };
})();
