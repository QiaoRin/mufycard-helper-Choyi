// ==UserScript==
// @name         角色卡小助手ᗜ×ᗜ
// @namespace    local.choyi.card.helper
// @version      2.2.2
// @author       Choyi
// @description  角色扫描与链接状态检测、标签加载与搜索、当前页按作者一键收藏、收藏未聊复查与MUMU-1.5静默打招呼、按作者/UID/角色与标签整理收藏夹、主对话整理、存档查询与导出、Excel/Word导出。作者 Choyi，禁止二传二改，仅限交流学习使用。
// @updateURL    https://raw.githubusercontent.com/QiaoRin/mufycard-helper-Choyi/main/card-helper.user.js
// @downloadURL  https://raw.githubusercontent.com/QiaoRin/mufycard-helper-Choyi/main/card-helper.user.js
// @match        https://chat.mufy.ai/*
// @grant        unsafeWindow
// @grant        GM_info
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.deleteValue
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @connect      raw.githubusercontent.com
// @connect      mufy-name-submit.852015364.workers.dev
// @run-at       document-start
// @noframes
// ==/UserScript==
// 作者：Choyi | 禁止二传二改，仅限交流学习使用

(function () {
  'use strict';

  const W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  const ORIGIN = 'https://chat.mufy.ai';
  const MUMU_MODEL = { name: 'MUMU-1.5', modelId: 25, modelTemplateId: 67 };
  const EMPTY_UUID = '00000000-0000-0000-0000-000000000000';
  const HOOK_FLAG = '__cmhNetworkHookedV222';
  const SCRIPT_VERSION = (typeof GM_info !== 'undefined' && GM_info?.script?.version)
    ? String(GM_info.script.version)
    : '2.2.2';
  const CLOUD_UPDATE_URL = 'https://raw.githubusercontent.com/QiaoRin/mufycard-helper-Choyi/main/card-helper.user.js';
  const UPDATE_CHECK_KEY = 'cmh_cloud_update_check_v1';
  const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000;
  const CLOUD_KNOWN_NAMES_URL = 'https://raw.githubusercontent.com/QiaoRin/mufycard-helper-Choyi/main/known-names.json';
  const NAME_SUBMIT_WORKER_URL = 'https://mufy-name-submit.852015364.workers.dev/';
  const CLOUD_KNOWN_NAMES_CACHE_KEY = 'cmh_cloud_known_names_v1';
  const CLOUD_KNOWN_NAMES_TTL_MS = 12 * 60 * 60 * 1000;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const jitterSleep = (minMs, maxMs) => sleep(minMs + Math.floor(Math.random() * Math.max(1, maxMs - minMs + 1)));

  // ══════════════════════════════════════════════════════
  // 0. SVG 图标集与运行日志模块
  // ══════════════════════════════════════════════════════
  const SVG_ICONS = {
    back: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
    log: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>',
    book: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    export: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    resize: '<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    close: '<svg class="cmh-svg" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    scan: '<svg class="cmh-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    radar: '<svg class="cmh-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>',
    refresh: '<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    eye: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    user: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    check: '<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    star: '<svg class="cmh-svg" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    link: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    folder: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    trash: '<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    chat: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    ban: '<svg class="cmh-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
    spark: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>',
    archive: '<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
    clock: '<svg class="cmh-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
    download: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    edit: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    doubleUp: '<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="17 11 12 6 7 11"/><polyline points="17 18 12 13 7 18"/></svg>',
    toTop: '<svg class="cmh-svg" viewBox="0 0 24 24"><line x1="5" y1="5" x2="19" y2="5"/><polyline points="17 14 12 9 7 14"/><line x1="12" y1="9" x2="12" y2="20"/></svg>',
    toBottom: '<svg class="cmh-svg" viewBox="0 0 24 24"><line x1="5" y1="19" x2="19" y2="19"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="4" x2="12" y2="15"/></svg>',
    scrollTool: '<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="8 9 12 5 16 9"/><polyline points="8 15 12 19 16 15"/></svg>',
    stopSq: '<svg class="cmh-svg" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    switchAcc: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M16 3l4 4-4 4"/><path d="M20 7H4"/><path d="M8 21l-4-4 4-4"/><path d="M4 17h16"/></svg>',
    plus: '<svg class="cmh-svg" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    bolt: '<svg class="cmh-svg" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    cloudSync: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><polyline points="8 13 12 17 16 13"/><line x1="12" y1="9" x2="12" y2="17"/></svg>',
    arrowRight: '<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',
  };
  const ico = (name) => SVG_ICONS[name] || '';

  const DIAG_LOG_KEY = 'cmh_diag_logs_v1';
  const DIAG_LOG_MAX = 80;
  // 更新内容记录（按版本倒序记录新增功能与修复问题）
  const SCRIPT_CHANGELOG = [
    {
      version: '2.2.2',
      date: '2026-12-05',
      added: [],
      fixed: [
        '恢复主页正常排版，修复紧凑小窗底部文字显示不全问题',
      ],
    },
    {
      version: '2.2.1',
      date: '2026-12-05',
      added: [],
      fixed: [
        '移除主页重复提示，恢复翻页小工具独立整行，检查更新改为右下角小按钮',
      ],
    },
    {
      version: '2.2.0',
      date: '2026-12-05',
      added: [
        '按作者查询新增 mufyer 快捷筛选，收藏夹整理新增单张移出按钮',
      ],
      fixed: [
        '优化窄屏排版、找回原名指路卡片及部分按钮文案与显示范围',
      ],
    },
    {
      version: '2.1.9',
      date: '2026-12-05',
      added: [
        '主页新增找回原名入口与一键直达指路卡片',
      ],
      fixed: [
        '修复聊过未收藏包含已下架角色的问题',
      ],
    },
    {
      version: '2.1.8',
      date: '2026-12-05',
      added: [],
      fixed: [
        '修复静默一键签到与当前主号识别问题',
      ],
    },
  ];
  let diagLogs = [];
  let pageBridgeStatus = 'pending'; // pending | active | blocked

  function sanitizeDiagText(text) {
    return String(text ?? '')
      .replace(/Bearer\s+[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+/gi, 'Bearer [MASKED]')
      .replace(/eyJ[A-Za-z0-9\-_]{10,}\.[A-Za-z0-9\-_]{10,}\.[A-Za-z0-9\-_]{5,}/g, '[JWT_MASKED]')
      .replace(/("(?:password|pwd)"\s*:\s*")([^"]*)(")/gi, '$1[MASKED]$3');
  }

  function loadDiagLogs() {
    try {
      const raw = W.localStorage.getItem(DIAG_LOG_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) diagLogs = parsed.slice(-DIAG_LOG_MAX);
    } catch (_) {
      diagLogs = [];
    }
  }

  function saveDiagLogs() {
    try {
      W.localStorage.setItem(DIAG_LOG_KEY, JSON.stringify(diagLogs.slice(-DIAG_LOG_MAX)));
    } catch (_) {}
  }

  function addDiagLog(level, message, detail = '') {
    const lv = String(level || 'info').toLowerCase();
    const entry = {
      t: Date.now(),
      level: lv,
      msg: sanitizeDiagText(message).slice(0, 260),
      detail: detail ? sanitizeDiagText(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 500) : '',
    };
    diagLogs.push(entry);
    if (diagLogs.length > DIAG_LOG_MAX) diagLogs = diagLogs.slice(-DIAG_LOG_MAX);

    saveDiagLogs();
  }

  function updateLogBtnBadge() {}

  function buildDiagReportText(onlyErrors = false) {
    const ua = String(navigator.userAgent || '');
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/Chrome|CriOS|Edg|FxiOS/i.test(ua);
    const envLines = [
      `=== 角色卡小助手ᗜ×ᗜ 诊断报告 ===`,
      `版本: v${SCRIPT_VERSION}`,
      `时间: ${new Date().toLocaleString('zh-CN')}`,
      `页面: ${location.pathname}${location.search}`,
      `环境: ${isIOS ? 'iOS ' : ''}${isSafari ? 'Safari' : 'Browser'} | 视口 ${W.innerWidth}x${W.innerHeight}`,
      `页面同步: ${pageBridgeStatus} | 登录状态: ${authToken ? '已读取' : '会话模式'}`, 
      `缓存角色: ${state.roles.length} | 当前页捕获: ${state.pageRoles.length}`,
      `UA: ${ua}`,
      `----------------------------------------`,
    ];
    const items = onlyErrors ? diagLogs.filter((x) => x.level === 'error' || x.level === 'err' || x.level === 'warn') : diagLogs;
    if (!items.length) {
      envLines.push('(暂无日志记录)');
    } else {
      items.forEach((x) => {
        const ts = new Date(x.t).toLocaleTimeString('zh-CN', { hour12: false });
        envLines.push(`[${ts}] [${x.level.toUpperCase()}] ${x.msg}${x.detail ? '\n  ↳ ' + x.detail : ''}`);
      });
    }
    return envLines.join('\n');
  }

  loadDiagLogs();
  addDiagLog('info', `脚本启动 v${SCRIPT_VERSION}`, `path=${location.pathname}${location.search}`);
  try {
    W.addEventListener('error', (ev) => {
      const msg = String(ev?.message || '');
      if (/cmh|card-helper|角色卡/i.test(msg + ' ' + String(ev?.filename || ''))) {
        addDiagLog('error', `未捕获异常: ${msg}`, `${ev?.filename || ''}:${ev?.lineno || ''}`);
      }
    });
    W.addEventListener('unhandledrejection', (ev) => {
      const r = String(ev?.reason?.message || ev?.reason || '');
      const st = String(ev?.reason?.stack || '');
      if (r && /cmh|card-helper|角色卡/i.test(`${r} ${st}`)) {
        addDiagLog('warn', `脚本异常: ${r.slice(0, 180)}`);
      }
    });
  } catch (_) {}


  // ══════════════════════════════════════════════════════
  // 1. 登录凭证捕获与账号隔离
  // ══════════════════════════════════════════════════════
  const rawFetch = W.fetch.bind(W);
  let authToken = '';
  let accountScope = 'default';
  const pendingPageCaptures = [];
  let uiReady = false;
  let pageCaptureScopeKey = '';

  function decodeJwtPayload(tokenStr) {
    try {
      const raw = String(tokenStr || '').replace(/^Bearer\s+/i, '').trim();
      const parts = raw.split('.');
      if (parts.length !== 3) return null;
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = b64.padEnd(Math.ceil(b64.length / 4) * 4, '=');
      const bin = atob(padded);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) {
      return null;
    }
  }

  function isTokenUsable(tokenStr) {
    if (!tokenStr) return false;
    const payload = decodeJwtPayload(tokenStr);
    if (!payload) return true;
    const now = Date.now() / 1000;
    if (payload.exp && Number(payload.exp) <= now) return false;
    return true;
  }

  function normalizeBearer(val) {
    const s = String(val || '').trim().replace(/^"|"$/g, '');
    if (!s) return '';
    if (/^Bearer\s+\S+$/i.test(s)) return 'Bearer ' + s.replace(/^Bearer\s+/i, '');
    if (/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s)) return 'Bearer ' + s;
    return '';
  }

  function computeScopeFromUid(uid) {
    const str = String(uid || '').trim();
    if (!str) return 'default';
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'u_' + (h >>> 0).toString(36);
  }

  function computeAccountScope(tokenStr) {
    const p = decodeJwtPayload(tokenStr);
    if (!p || typeof p !== 'object') return 'default';
    const uid = p.user_id ?? p.userId ?? p.sub ?? p.uid ?? p.id ?? p.user?.id ?? p.email;
    return computeScopeFromUid(uid);
  }

  function resetAccountScopedMemoryState() {
    if (typeof state === 'undefined') return;
    state.roles = [];
    state.selectedRoleIds.clear();
    state.shareCodeCache.clear();
    state.orgFolders = [];
    state.orgAuthorGroups = [];
    state.orgSelectedAuthorKey = '';
    state.orgPickSelectedCardIds.clear();
    state.orgPickTargetFolderId = '';
    state.orgUidCards = [];
    state.orgUidSelectedIds.clear();
    state.orgSingleRemoteResults = [];
    state.orgSingleSelectedIds.clear();
    state.folderMgrMembers.clear();
    state.folderMgrExpanded.clear();
    state.folderMgrLoadedOnce = false;
    state.orphanRoles = [];
    state.orphanScannedOnce = false;
    state.orphanSelectedIds.clear();
    state.chatMetaMap.clear();
    state.chatSelectedIds.clear();
    state.archiveMap.clear();
    state.archiveExpandedIds.clear();
    state.roleStatsMap.clear();
    state.roleRemarkMap.clear();
    state.authorRemarkMap.clear();
    state.roleGreetingMap.clear();
    state.previewHiddenMap.clear();
    state.currentAccountInfo = null;
    state.savedAt = 0;
  }

  function adoptToken(candidate) {
    const normalized = normalizeBearer(candidate);
    if (!normalized || !isTokenUsable(normalized)) return false;
    authToken = normalized;
    const nextScope = computeAccountScope(normalized);
    if (nextScope !== accountScope) {
      accountScope = nextScope;
      resetAccountScopedMemoryState();
      if (uiReady) {
        void loadCachedDataForAccount().then(() => {
          void syncCurrentAccountSnapshot(true);
        });
      }
    }
    return true;
  }

  function scanStoredAuth() {
    if (authToken && isTokenUsable(authToken)) return authToken;
    const storages = [];
    try { if (W.localStorage) storages.push(W.localStorage); } catch (_) {}
    try { if (W.sessionStorage) storages.push(W.sessionStorage); } catch (_) {}

    for (const st of storages) {
      try {
        const direct = st.getItem('mufy-token');
        if (direct && adoptToken(direct)) return authToken;
      } catch (_) {}
      try {
        for (let i = 0; i < st.length; i++) {
          const k = String(st.key(i) || '');
          if (!/(token|authorization|jwt)/i.test(k) || /refresh|id.?token/i.test(k)) continue;
          const raw = String(st.getItem(k) || '');
          let val = raw;
          try {
            const parsed = JSON.parse(raw);
            if (typeof parsed === 'string') val = parsed;
            else if (parsed && typeof parsed === 'object') {
              val = parsed.accessToken || parsed.access_token || parsed.token || parsed.authorization || '';
            }
          } catch (_) {}
          if (adoptToken(val)) return authToken;
        }
      } catch (_) {}
    }
    return authToken;
  }

  function captureAuthHeader(headers, reqUrl) {
    try {
      const u = new URL(String(reqUrl || ''), location.href);
      if (u.origin !== location.origin || !/\/api\//i.test(u.pathname)) return;
      const h = new W.Headers(headers || {});
      const val = h.get('authorization');
      if (val) adoptToken(val);
    } catch (_) {}
  }

  // ══════════════════════════════════════════════════════
  // 2. 存储层（GM 优先，回落 localStorage）
  // ══════════════════════════════════════════════════════
  function storageKey(name) {
    return `cmh_${accountScope}_${name}`;
  }

  async function storeGet(key, fallback = null) {
    try {
      if (typeof GM !== 'undefined' && typeof GM.getValue === 'function') {
        const v = await GM.getValue(key, undefined);
        if (v !== undefined && v !== null) return v;
      }
    } catch (_) {}
    try {
      if (typeof GM_getValue === 'function') {
        const v = GM_getValue(key, undefined);
        if (v !== undefined && v !== null) return v;
      }
    } catch (_) {}
    try {
      const v = W.localStorage.getItem(key);
      if (v !== null) return v;
    } catch (_) {}
    return fallback;
  }

  async function storeSet(key, val) {
    const str = typeof val === 'string' ? val : JSON.stringify(val);
    let ok = false;
    try {
      if (typeof GM !== 'undefined' && typeof GM.setValue === 'function') {
        await GM.setValue(key, str);
        ok = true;
      }
    } catch (_) {}
    if (!ok) {
      try {
        if (typeof GM_setValue === 'function') {
          GM_setValue(key, str);
          ok = true;
        }
      } catch (_) {}
    }
    if (!ok) {
      try {
        W.localStorage.setItem(key, str);
        ok = true;
      } catch (_) {}
    }
    return ok;
  }

  function hasGmVaultSupport() {
    return (typeof GM !== 'undefined' && typeof GM.setValue === 'function' && typeof GM.getValue === 'function')
      || (typeof GM_setValue === 'function' && typeof GM_getValue === 'function');
  }

  async function gmVaultGet(key, fallback = '') {
    try {
      if (typeof GM !== 'undefined' && typeof GM.getValue === 'function') {
        const v = await GM.getValue(key, undefined);
        if (v !== undefined && v !== null) return String(v);
      }
    } catch (_) {}
    try {
      if (typeof GM_getValue === 'function') {
        const v = GM_getValue(key, undefined);
        if (v !== undefined && v !== null) return String(v);
      }
    } catch (_) {}
    return fallback;
  }

  async function gmVaultSet(key, val) {
    const str = String(val ?? '');
    try {
      if (typeof GM !== 'undefined' && typeof GM.setValue === 'function') {
        await GM.setValue(key, str);
        return true;
      }
    } catch (_) {}
    try {
      if (typeof GM_setValue === 'function') {
        GM_setValue(key, str);
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function gmVaultDelete(key) {
    try {
      if (typeof GM !== 'undefined' && typeof GM.deleteValue === 'function') {
        await GM.deleteValue(key);
        return true;
      }
    } catch (_) {}
    try {
      if (typeof GM_deleteValue === 'function') {
        GM_deleteValue(key);
        return true;
      }
    } catch (_) {}
    try { await gmVaultSet(key, ''); } catch (_) {}
    return false;
  }

  async function copyToClipboard(text) {
    try {
      if (W.navigator?.clipboard?.writeText) {
        await W.navigator.clipboard.writeText(String(text));
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = String(text);
      ta.style.cssText = 'position:fixed;left:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  // ══════════════════════════════════════════════════════
  // 3. 数据提取与规范化（标签 / 状态 / 作者 / 当前页）
  // ══════════════════════════════════════════════════════
  function extractTagsFromAny(source) {
    const out = [];
    const seen = new Set();
    const visited = new Set();

    const add = (v) => {
      const t = String(v ?? '').trim().replace(/^#+/, '');
      if (!t || t.length > 60) return;
      const lower = t.toLocaleLowerCase('zh-CN');
      if (seen.has(lower)) return;
      seen.add(lower);
      out.push(t);
    };

    const read = (v) => {
      if (v == null || v === '') return;
      if (Array.isArray(v)) {
        for (const item of v) {
          if (typeof item === 'string' || typeof item === 'number') add(item);
          else if (item && typeof item === 'object') {
            add(item.name ?? item.tagName ?? item.label ?? item.title ?? item.value ?? item.text ?? item.tag);
          }
        }
      } else if (typeof v === 'string') {
        v.split(/[，,、;；|]/).forEach(add);
      } else if (typeof v === 'object') {
        read(v.list ?? v.items ?? v.tags ?? v.rows ?? []);
      }
    };

    const walk = (obj, depth = 0) => {
      if (!obj || typeof obj !== 'object' || depth > 3 || visited.has(obj)) return;
      visited.add(obj);
      const tagKeys = [
        'tags', 'tag', 'tagList', 'tagNames', 'characterTags',
        'characterTagList', 'labels', 'labelList', 'categories',
        'categoryNames', 'categoryTags', 'roleTags'
      ];
      for (const k of tagKeys) {
        if (obj[k] != null) read(obj[k]);
      }
      const nestedKeys = ['character', 'characterInfo', 'characterData', 'role', 'data', 'result', 'detail'];
      for (const k of nestedKeys) {
        if (obj[k] && typeof obj[k] === 'object') walk(obj[k], depth + 1);
      }
    };

    walk(source);
    return out;
  }

  function extractVisibility(row) {
    if (!row || typeof row !== 'object') return '未知';
    const raw = row.visibility;
    const str = String(raw ?? '').trim().toLowerCase();
    if (['公开', 'public', 'open', '全网公开'].includes(str)) return '公开';
    if (['仅链接', 'link', 'link_only', 'only_link', 'unlisted', '私密链接'].includes(str)) return '仅链接';
    if (['私密', '非公开', 'private', 'closed', 'nonpublic', 'non-public'].includes(str)) return '私密';
    const num = Number(raw);
    if (num === 2) return '公开';
    if (num === 3) return '仅链接';
    if (num === 1) return '私密';
    for (const k of ['isPublic', 'public', 'isPubliclyVisible', 'sharePublic']) {
      if (typeof row[k] === 'boolean') return row[k] ? '公开' : '私密';
    }
    for (const k of ['isLinkOnly', 'linkOnly']) {
      if (typeof row[k] === 'boolean') return row[k] ? '仅链接' : '公开';
    }
    for (const k of ['isPrivate', 'private']) {
      if (typeof row[k] === 'boolean') return row[k] ? '私密' : '公开';
    }
    return '未知';
  }

  function extractFavoriteState(...sources) {
    const keys = [
      'isFavorite', 'isFavorited', 'favorited', 'isFollowed',
      'followed', 'isFollowing', 'isCollected', 'collected', 'isStarred'
    ];
    for (const src of sources) {
      if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
      for (const k of keys) {
        const v = src[k];
        if (v === undefined || v === null || v === '') continue;
        if (typeof v === 'boolean') return v;
        if (typeof v === 'number' && (v === 0 || v === 1)) return v === 1;
        const s = String(v).trim().toLowerCase();
        if (['true', '1', 'yes', 'favorited', 'followed', '已收藏'].includes(s)) return true;
        if (['false', '0', 'no', 'unfavorited', 'unfollowed', '未收藏'].includes(s)) return false;
      }
    }
    return null;
  }

  function extractAuthorInfo(root) {
    if (!root || typeof root !== 'object') return { authorId: '', authorName: '' };
    const nameKeys = [
      'authorName', 'creatorName', 'userName', 'ownerName',
      'createdByName', 'createdByNickname', 'authorNickname',
      'creatorNickname', 'creatorUsername'
    ];
    const idKeys = ['authorId', 'creatorId', 'userId', 'ownerId', 'author_id', 'creator_id', 'user_id'];
    const roots = [root, root.character, root.characterInfo, root.characterData, root.role].filter(
      (o) => o && typeof o === 'object'
    );

    let authorId = '';
    let authorName = '';

    for (const obj of roots) {
      if (!authorId) {
        for (const k of idKeys) {
          if (obj[k] != null && String(obj[k]).trim()) {
            authorId = String(obj[k]).trim();
            break;
          }
        }
      }
      if (!authorName) {
        for (const k of nameKeys) {
          if (typeof obj[k] === 'string' && obj[k].trim()) {
            authorName = obj[k].trim();
            break;
          }
        }
      }
      const nestedAuthor = obj.author || obj.authorInfo || obj.creator || obj.creatorInfo || obj.user || obj.owner || obj.createdBy;
      if (nestedAuthor && typeof nestedAuthor === 'object') {
        if (!authorName) {
          const n = nestedAuthor.username || nestedAuthor.nickname || nestedAuthor.nickName || nestedAuthor.name || nestedAuthor.displayName;
          if (typeof n === 'string' && n.trim()) authorName = n.trim();
        }
        if (!authorId) {
          const aid = nestedAuthor.userId ?? nestedAuthor.user_id ?? nestedAuthor.id ?? nestedAuthor.authorId;
          if (aid != null && String(aid).trim()) authorId = String(aid).trim();
        }
      }
    }
    return { authorId, authorName };
  }

  function realSessionId(v) {
    const s = String(v || '').trim();
    return s && s !== EMPTY_UUID ? s : '';
  }

  function extractRowsFromPayload(data, depth = 0) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== 'object' || depth > 5) return [];
    for (const k of ['data', 'dialogs', 'messages', 'list', 'rows', 'records', 'items', 'content', 'results']) {
      if (Array.isArray(data[k])) return data[k];
    }
    for (const k of ['data', 'result', 'page']) {
      if (data[k] && typeof data[k] === 'object') {
        const res = extractRowsFromPayload(data[k], depth + 1);
        if (res.length) return res;
      }
    }
    return [];
  }

  function payloadHasMore(data, rows, page, pageSize) {
    const sources = [data, data?.data, data?.result, data?.pagination, data?.data?.pagination].filter(
      (s) => s && typeof s === 'object' && !Array.isArray(s)
    );
    for (const s of sources) {
      for (const k of ['totalPages', 'pageCount', 'pages']) {
        const n = Number(s[k]);
        if (Number.isFinite(n) && n > 0) return page < n;
      }
    }
    for (const s of sources) {
      if (typeof s.hasNext === 'boolean') return s.hasNext;
      if (typeof s.hasMore === 'boolean') return s.hasMore;
    }
    for (const s of sources) {
      for (const k of ['total', 'totalCount', 'count']) {
        const n = Number(s[k]);
        if (Number.isFinite(n) && n >= 0) return page * pageSize < n;
      }
    }
    return rows.length >= pageSize;
  }

  function extractShareCodeFromDetail(d, depth = 0) {
    if (!d || typeof d !== 'object' || depth > 2) return '';
    for (const [k, v] of Object.entries(d)) {
      if (typeof v === 'string' && /share/i.test(k)) {
        const m = v.match(/shareCode=([A-Za-z0-9_-]{4,})/);
        if (m) return m[1];
        const trimmed = v.trim();
        if (/^[A-Za-z0-9_-]{6,48}$/.test(trimmed) && !/^\d+$/.test(trimmed)) return trimmed;
      }
    }
    for (const v of Object.values(d)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const found = extractShareCodeFromDetail(v, depth + 1);
        if (found) return found;
      }
    }
    return '';
  }

  function normalizeRoleItem(raw, extra = {}) {
    const c = raw?.character || raw?.characterInfo || raw?.characterData || raw?.role || {};
    const id = String(
      raw?.characterId ?? raw?.roleId ?? raw?.character_id ?? raw?.id ??
      c?.characterId ?? c?.id ?? extra.id ?? ''
    ).trim();
    if (!id) return null;

    const name = String(
      raw?.name ?? raw?.characterName ?? raw?.title ??
      c?.name ?? c?.characterName ?? c?.title ?? '未命名角色'
    ).trim() || '未命名角色';

    const avatarUrl = String(
      raw?.avatarUrl ?? raw?.avatar ?? raw?.coverUrl ?? raw?.imageUrl ??
      c?.avatarUrl ?? c?.avatar ?? c?.coverUrl ?? ''
    ).trim();

    const lastSessionId = realSessionId(
      raw?.lastSessionId ?? raw?.sessionId ?? raw?.sourceSessionId ??
      raw?.last_session_id ?? c?.lastSessionId ?? c?.sessionId ?? ''
    );

    const auth = extractAuthorInfo(raw);
    const favState = extra.ignoreFavoriteState ? null : extractFavoriteState(raw, c);
    const isFav = extra.forceFav === true ? true : favState === true;
    const favoriteKnown = extra.forceFav === true ? true : favState !== null;

    return {
      id,
      name,
      avatarUrl,
      authorId: auth.authorId,
      authorName: auth.authorName && auth.authorName !== name ? auth.authorName : '',
      isFav,
      favoriteKnown,
      lastSessionId,
      hasChatHistory: Boolean(lastSessionId || extra.fromChatted),
      linkStatus: 'unknown', // active | expired | deleted | unknown
      visibility: extractVisibility({ ...c, ...raw }),
      tags: extractTagsFromAny(raw),
      shareCode: extractShareCodeFromDetail(raw),
      totalChats: Number(raw?.totalChats ?? c?.totalChats ?? 0) || 0,
      detailScanned: false,
      detailError: '',
      checkedAt: 0,
    };
  }

  function mergeRoleItem(oldItem, newItem) {
    if (!oldItem) return newItem;
    if (!newItem) return oldItem;
    const mergedTags = extractTagsFromAny({ tags: [...(oldItem.tags || []), ...(newItem.tags || [])] });
    const vis = newItem.visibility && newItem.visibility !== '未知' ? newItem.visibility : (oldItem.visibility || '未知');
    const lastSessionId = newItem.lastSessionId || oldItem.lastSessionId || '';
    return {
      ...oldItem,
      ...newItem,
      name: (newItem.name && newItem.name !== '未命名角色') ? newItem.name : oldItem.name,
      avatarUrl: newItem.avatarUrl || oldItem.avatarUrl || '',
      authorId: newItem.authorId || oldItem.authorId || '',
      authorName: newItem.authorName || oldItem.authorName || '',
      isFav: newItem.favoriteKnown ? newItem.isFav : oldItem.isFav,
      favoriteKnown: newItem.favoriteKnown || oldItem.favoriteKnown,
      lastSessionId,
      hasChatHistory: Boolean(oldItem.hasChatHistory || newItem.hasChatHistory || lastSessionId),
      linkStatus: newItem.detailScanned ? newItem.linkStatus : (oldItem.linkStatus !== 'unknown' ? oldItem.linkStatus : newItem.linkStatus),
      visibility: vis,
      tags: mergedTags,
      shareCode: newItem.shareCode || oldItem.shareCode || '',
      totalChats: Math.max(Number(oldItem.totalChats || 0), Number(newItem.totalChats || 0)),
      detailScanned: Boolean(oldItem.detailScanned || newItem.detailScanned),
      detailError: newItem.detailScanned ? newItem.detailError : (newItem.detailError || oldItem.detailError || ''),
      checkedAt: Math.max(Number(oldItem.checkedAt || 0), Number(newItem.checkedAt || 0)),
    };
  }

  // ══════════════════════════════════════════════════════
  // 4. 当前页角色自动捕获（拦截 fetch + XHR + 可见节点同步）
  // ══════════════════════════════════════════════════════
  let activePageFeedKey = '';
  let lastPageFeedReq = null; // { url, method, body, feedKey, scope, ts }
  let lastNetworkPageUpdateAt = 0;
  let lastFilterClickAt = 0;
  let lastCapturedSig = '';
  let lastCapturedSigAt = 0;
  const fiberScanWaiters = new Map();
  let fiberScanSeq = 0;

  function getPageScopeKey() {
    try {
      const u = new URL(W.location.href);
      const ignore = new Set(['page', 'pagenum', 'pagesize', 'pageindex', 'offset', 'cursor']);
      const kept = [...u.searchParams.entries()]
        .filter(([k]) => !ignore.has(k.toLowerCase()))
        .sort(([a1, b1], [a2, b2]) => `${a1}=${b1}`.localeCompare(`${a2}=${b2}`));
      const qs = new URLSearchParams(kept).toString();
      return `${u.pathname}${qs ? '?' + qs : ''}`;
    } catch (_) {
      return String(W.location.pathname || '');
    }
  }

  function isAuthorProfilePage(urlLike = W.location.href) {
    try {
      const u = new URL(String(urlLike || ''), location.href);
      return /^\/profile/i.test(u.pathname) && Boolean(u.searchParams.get('id') || u.searchParams.get('userId') || u.searchParams.get('creatorId'));
    } catch (_) {
      return false;
    }
  }

  function getMainScrollTop() {
    let top = 0;
    try {
      top = Math.max(
        top,
        Number(W.scrollY || 0),
        Number(document.documentElement?.scrollTop || 0),
        Number(document.body?.scrollTop || 0)
      );
      const mainEl = document.querySelector('main');
      if (mainEl) {
        let cur = mainEl;
        for (let i = 0; cur && i < 4; i++, cur = cur.parentElement) {
          if (cur.scrollTop > top) top = cur.scrollTop;
        }
        mainEl.querySelectorAll('div, section').forEach((el) => {
          if (el.scrollTop > top && el.scrollHeight > el.clientHeight + 80) top = el.scrollTop;
        });
      }
    } catch (_) {}
    return top;
  }

  function shouldCaptureSiteUrl(reqUrl, method = 'GET') {
    try {
      const m = String(method || 'GET').toUpperCase();
      if (m !== 'GET' && m !== 'POST') return false;
      const u = new URL(String(reqUrl || ''), location.href);
      if (u.origin !== location.origin || !/\/api\//i.test(u.pathname)) return false;
      if (/query_session|\/characters\/get(?:\/|$)|share_code|\/favorites?(?:\/|$)|\/characters\/follow(?:\/|$)|\/follow(?:\/|$)|mask|conversation|message|dialog|archive|transaction|token|auth|login|logout|users?\/profiles?|users?\/current|check.?in/i.test(u.pathname)) {
        return false;
      }
      return /character|role|explore|discover|recommend|rank|trend|search|home|list|feed|hot|new|following|followed/i.test(u.pathname);
    } catch (_) {
      return false;
    }
  }

  function isAuthorListUrl(reqUrl) {
    try {
      const u = new URL(String(reqUrl || ''), location.href);
      return u.origin === location.origin && /\/api\/characters\/list/i.test(u.pathname) && u.searchParams.has('creatorId');
    } catch (_) {
      return false;
    }
  }

  function parsePageFeedMeta(reqUrl, method = 'GET', reqBody = null) {
    const m = String(method || 'GET').toUpperCase();
    const oneBasedPageKeys = new Set(['page', 'pagenum', 'pageno', 'pagenumber', 'current', 'currentpage']);
    const zeroBasedPageKeys = new Set(['pageindex', 'offset', 'skip', 'start']);
    const noiseKeys = new Set(['pagesize', 'limit', 'size', 'count', 't', '_', 'ts', 'timestamp', 'requestid', 'traceid', 'nonce', 'topicid', 'sectionid', 'moduleid']);
    const isCursorOrExcludeKey = (kl) => (
      /^(cursor|next|last|after|before|since|until|exclude|seen|viewed|shown|ignore|scroll|seed|rand|pagetoken|searchafter|sortval)/i.test(kl) ||
      /(cursor|token|lastid|lasttime|lastcreated|lastupdated|lastscore|excludeids|seenids|scrollid|seed)$/i.test(kl)
    );
    const isLikelyDynamicValue = (val) => {
      if (Array.isArray(val) && val.length >= 6 && val.every((x) => typeof x === 'string' && x.length >= 16)) return true;
      if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(val)) return true;
      return false;
    };

    let pathname = '';
    let hasExplicitFirstPage = false;
    let isNextPage = false;
    const filterPairs = [];
    const diagParts = [];

    const inspectKV = (k, val, prefix = '') => {
      const kl = String(k || '').toLowerCase();
      if (!kl) return;

      if (val && typeof val === 'object' && !Array.isArray(val) && /^(pagination|pageinfo|paging|pageparam)$/i.test(kl)) {
        Object.keys(val).sort().forEach((sk) => inspectKV(sk, val[sk], `${kl}.`));
        return;
      }

      if (oneBasedPageKeys.has(kl)) {
        const n = Number(val);
        if (Number.isFinite(n)) {
          if (n > 1) isNextPage = true;
          else if (n === 1) hasExplicitFirstPage = true;
          diagParts.push(`${k}=${n}`);
        }
        return;
      }
      if (zeroBasedPageKeys.has(kl)) {
        const n = Number(val);
        if (Number.isFinite(n)) {
          if (n > 0) isNextPage = true;
          else if (n === 0) hasExplicitFirstPage = true;
          diagParts.push(`${k}=${n}`);
        }
        return;
      }
      if (isCursorOrExcludeKey(kl)) {
        const hasCursorVal = Array.isArray(val)
          ? val.length > 0
          : (typeof val === 'number' ? val > 0 : Boolean(String(val ?? '').trim() && String(val).trim() !== '0' && String(val).trim() !== 'null'));
        if (hasCursorVal) isNextPage = true;
        if (hasCursorVal) diagParts.push(`${k}=${Array.isArray(val) ? `arr(${val.length})` : String(val).slice(0, 16)}`);
        return;
      }
      if (noiseKeys.has(kl)) return;
      if (isLikelyDynamicValue(val)) {
        isNextPage = true;
        return;
      }

      const normVal = Array.isArray(val) ? [...val].map(String).sort().join(',') : String(val ?? '');
      filterPairs.push([`${prefix}${kl}`, normVal]);
      if (/^(sort|sortby|orderby|tab|type|category|gender|gendertext|tags|tag|search|keyword|creatorid)$/i.test(kl) && normVal) {
        diagParts.push(`${k}=${normVal.slice(0, 24)}`);
      }
    };

    try {
      const u = new URL(String(reqUrl || ''), location.href);
      pathname = u.pathname;
      u.searchParams.forEach((v, k) => inspectKV(k, v));
    } catch (_) {
      pathname = String(reqUrl || '');
    }

    if (reqBody != null && m === 'POST') {
      try {
        const obj = typeof reqBody === 'string' ? JSON.parse(reqBody) : reqBody;
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          Object.keys(obj).sort().forEach((k) => inspectKV(k, obj[k]));
        }
      } catch (_) {}
    }

    filterPairs.sort((a, b) => `${a[0]}=${a[1]}`.localeCompare(`${b[0]}=${b[1]}`));
    const isRecommendGroup = /^\/api\/recommend(?:\/|$)/i.test(pathname);
    const feedGroup = isRecommendGroup ? 'recommend' : `${m}:${pathname}`;
    const filterSig = filterPairs.map(([k, v]) => `${k}=${v}`).join('&');

    return {
      feedGroup,
      feedKey: `${feedGroup}?${filterSig}`,
      hasExplicitFirstPage,
      isNextPage,
      diagSummary: diagParts.join(', '),
    };
  }

  function looksLikeEmptyListPayload(body) {
    if (Array.isArray(body)) return body.length === 0;
    if (!body || typeof body !== 'object') return false;
    const candidates = [
      body.data, body.list, body.rows, body.items, body.records, body.characters,
      body.data?.list, body.data?.rows, body.data?.items, body.data?.records, body.data?.characters, body.data?.data,
    ];
    return candidates.some((v) => Array.isArray(v) && v.length === 0);
  }

  function extractSiteCharacters(body, options = {}) {
    const found = new Map();
    const seen = new Set();

    const likelyChar = (item) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
      const nested = item.character || item.characterInfo || item.characterData || item.role;
      const id = item.characterId || item.roleId || item.character_id || item.id || nested?.characterId || nested?.id;
      const title = item.name || item.characterName || item.title || nested?.name || nested?.characterName;
      const media = item.avatar || item.avatarUrl || item.imageUrl || nested?.avatar || nested?.avatarUrl;
      return Boolean(id && String(id).length >= 6 && (title || media || nested));
    };

    const visit = (val, depth = 0) => {
      if (!val || depth > 7 || typeof val !== 'object') return;
      if (seen.has(val)) return;
      seen.add(val);
      if (Array.isArray(val)) {
        for (const item of val) visit(item, depth + 1);
        return;
      }
      if (likelyChar(val)) {
        const norm = normalizeRoleItem(val, { ignoreFavoriteState: options.ignoreFavoriteState });
        if (norm) found.set(norm.id, norm);
      }
      for (const [k, v] of Object.entries(val)) {
        if (/token|authorization|password|secret/i.test(k)) continue;
        visit(v, depth + 1);
      }
    };

    visit(body);
    return [...found.values()];
  }

  function onCapturedPageRows(rows, scope, meta = {}) {
    if (!Array.isArray(rows)) return;
    if (!rows.length && !meta.allowEmpty) return;
    if (scope !== getPageScopeKey()) return;
    if (!uiReady) {
      pendingPageCaptures.push({ rows, scope, meta });
      return;
    }
    syncPageCaptureScope(scope);

    let shouldReplace = Boolean(meta.replace);
    if (meta.feedKey) {
      const now = Date.now();
      lastNetworkPageUpdateAt = now;
      if (meta.url) {
        try {
          const u = new URL(String(meta.url), location.href);
          lastPageFeedReq = {
            url: u.pathname + u.search,
            method: String(meta.method || 'GET').toUpperCase(),
            body: meta.reqBody || null,
            feedKey: meta.feedKey,
            scope,
            ts: now,
          };
        } catch (_) {}
      }

      const scrolledDown = getMainScrollTop() > 140;
      const existingIds = new Set(state.pageRoles.map((r) => r.id));
      const hasAnyOverlap = rows.some((r) => existingIds.has(r.id));

      if (activePageFeedKey && meta.feedKey !== activePageFeedKey) {
        // 切换到了不同的分类、排序、性别、标签或搜索条件 -> 清空旧列表并替换
        shouldReplace = true;
      } else if (!activePageFeedKey) {
        shouldReplace = !meta.isNextPage && !scrolledDown;
      } else if (meta.isNextPage) {
        // 明确为第 2 页及以后、或带游标/排除列表的翻页 -> 按顺序追加，绝不覆盖首批
        shouldReplace = false;
      } else if (meta.feedGroup === 'recommend') {
        // 推荐页由 preference / personal / topic 多个接口共同组成，同组内始终累加，切走再切回时由上方分支清空
        shouldReplace = false;
      } else if (meta.hasExplicitFirstPage) {
        // 明确请求第 1 页：若页面正处于下拉滚动状态且返回全新一批（如 0 基页码或无游标加载更多），按追加处理；否则在顶部刷新替换
        shouldReplace = !(scrolledDown && state.pageRoles.length > 0 && !hasAnyOverlap);
      } else {
        // 无分页参数的同源请求（如无限流下一批）：若刚刚在顶部点过筛选则替换，否则累加
        const justClickedTopFilter = (now - lastFilterClickAt < 1200) && !scrolledDown;
        shouldReplace = justClickedTopFilter && !hasAnyOverlap;
      }
      activePageFeedKey = meta.feedKey;
    }

    if (shouldReplace) {
      replaceCapturedPageRows(rows);
    } else {
      mergeCapturedPageRows(rows);
    }
  }

  const BRIDGE_EVENT_TYPE = '__CMH_PAGE_BRIDGE_V17__';

  function requestFiberScanAsync(timeoutMs = 450) {
    return new Promise((resolve) => {
      const reqId = `fs_${++fiberScanSeq}_${Date.now()}`;
      const timer = setTimeout(() => {
        fiberScanWaiters.delete(reqId);
        resolve([]);
      }, timeoutMs);
      fiberScanWaiters.set(reqId, (items) => {
        clearTimeout(timer);
        fiberScanWaiters.delete(reqId);
        resolve(Array.isArray(items) ? items : []);
      });
      try {
        W.postMessage({ type: BRIDGE_EVENT_TYPE, kind: 'request-fiber-scan', reqId }, '*');
      } catch (_) {
        clearTimeout(timer);
        fiberScanWaiters.delete(reqId);
        resolve([]);
      }
    });
  }

  function handleCapturedApiPayload(reqUrl, method, reqBody, scope, body) {
    if (!shouldCaptureSiteUrl(reqUrl, method)) return;
    const feedMeta = parsePageFeedMeta(reqUrl, method, reqBody);
    const rows = extractSiteCharacters(body, { ignoreFavoriteState: isAuthorListUrl(reqUrl) });
    const now = Date.now();
    const firstId = rows[0]?.id || '';
    const lastId = rows[rows.length - 1]?.id || '';
    const sig = `${method}|${reqUrl}|${rows.length}|${firstId}|${lastId}|${feedMeta.diagSummary}`;
    if (sig === lastCapturedSig && now - lastCapturedSigAt < 1200) return;
    lastCapturedSig = sig;
    lastCapturedSigAt = now;

    if (rows.length) {
      addDiagLog('info', `页面捕获 ${rows.length} 个角色`, `${reqUrl}${feedMeta.diagSummary ? ` [${feedMeta.diagSummary}]` : ''}`);
      onCapturedPageRows(rows, scope || getPageScopeKey(), {
        url: reqUrl,
        method,
        reqBody,
        ...feedMeta,
      });
    } else if (looksLikeEmptyListPayload(body) && !feedMeta.isNextPage) {
      onCapturedPageRows([], scope || getPageScopeKey(), {
        url: reqUrl,
        method,
        reqBody,
        allowEmpty: true,
        replace: true,
        ...feedMeta,
      });
    }
  }

  function installPageContextBridge() {
    try {
      W.addEventListener('message', (ev) => {
        if (!ev || ev.source !== W || !ev.data || ev.data.type !== BRIDGE_EVENT_TYPE) return;
        const d = ev.data;
        if (d.kind === 'ready') {
          pageBridgeStatus = 'active';
          addDiagLog('info', '页面同步监听已启用');
          return;
        }
        if (d.kind === 'auth' && d.token) {
          adoptToken(d.token);
          return;
        }
        if (d.kind === 'response' && d.body) {
          handleCapturedApiPayload(d.url, d.method || 'GET', d.reqBody || null, d.scope || getPageScopeKey(), d.body);
          return;
        }
        if (d.kind === 'fiber-scan-result') {
          const items = Array.isArray(d.items) ? d.items : [];
          const rows = items.length ? extractSiteCharacters(items) : [];
          if (d.reqId && fiberScanWaiters.has(d.reqId)) {
            fiberScanWaiters.get(d.reqId)(rows);
            return;
          }
          if (rows.length) {
            addDiagLog('info', `页面节点扫描读取 ${rows.length} 个角色`);
            onCapturedPageRows(rows, getPageScopeKey(), { replace: true });
          }
          return;
        }
        if (d.kind === 'archive-api-trace' && d.path) {
          return;
        }
      });

      const bridgeCode = `(function(){
        var MARK='${HOOK_FLAG}_MAIN';
        var EV='${BRIDGE_EVENT_TYPE}';
        if(window[MARK]) return;
        window[MARK]=true;
        function scopeKey(){
          try{
            var u=new URL(location.href);
            var ig={page:1,pagenum:1,pagesize:1,pageindex:1,offset:1,cursor:1};
            var arr=[];
            u.searchParams.forEach(function(v,k){ if(!ig[k.toLowerCase()]) arr.push([k,v]); });
            arr.sort(function(a,b){ return (a[0]+'='+a[1]).localeCompare(b[0]+'='+b[1]); });
            var qs=new URLSearchParams(arr).toString();
            return u.pathname+(qs?'?'+qs:'');
          }catch(_){ return location.pathname||''; }
        }
        function isSiteUrl(raw,method){
          try{
            var m=String(method||'GET').toUpperCase();
            if(m!=='GET'&&m!=='POST') return false;
            var u=new URL(String(raw||''),location.href);
            if(u.origin!==location.origin||!/\\/api\\//i.test(u.pathname)) return false;
            if(/query_session|\\/characters\\/get(?:\\/|$)|share_code|\\/favorites?(?:\\/|$)|\\/characters\\/follow(?:\\/|$)|\\/follow(?:\\/|$)|mask|conversation|message|dialog|archive|transaction|token|auth|login|logout|users?\\/profiles?|users?\\/current|check.?in/i.test(u.pathname)) return false;
            return /character|role|explore|discover|recommend|rank|trend|search|home|list|feed|hot|new|following|followed/i.test(u.pathname);
          }catch(_){ return false; }
        }
        function emitAuth(h,rawUrl){
          try{
            var u=new URL(String(rawUrl||''),location.href);
            if(u.origin!==location.origin||!/\\/api\\//i.test(u.pathname)) return;
            var hdr=new Headers(h||{});
            var a=hdr.get('authorization');
            if(a) window.postMessage({type:EV,kind:'auth',token:a},'*');
          }catch(_){}
        }
        if(typeof window.fetch==='function'){
          var of=window.fetch;
          window.fetch=function(input,init){
            var reqUrl=''; var reqMethod='GET'; var reqBody=null; var sc=scopeKey();
            try{ reqUrl=typeof input==='string'?input:(input&&input.url)||''; }catch(_){}
            try{ reqMethod=String((init&&init.method)||(input&&input.method)||'GET').toUpperCase(); }catch(_){}
            try{
              if(init&&typeof init.body==='string'&&init.body.length<=20000) reqBody=init.body;
            }catch(_){}
            try{ emitAuth((init&&init.headers)||(input&&input.headers),reqUrl); }catch(_){}
            var p=of.apply(this,arguments);
            if(isSiteUrl(reqUrl,reqMethod)){
              Promise.resolve(p).then(function(res){
                if(!res||!res.ok||typeof res.clone!=='function') return;
                res.clone().json().then(function(body){
                  window.postMessage({type:EV,kind:'response',url:reqUrl,method:reqMethod,reqBody:reqBody,scope:sc,body:body},'*');
                }).catch(function(){});
              }).catch(function(){});
            }
            return p;
          };
        }
        if(window.XMLHttpRequest){
          var oo=XMLHttpRequest.prototype.open;
          var os=XMLHttpRequest.prototype.setRequestHeader;
          var oSend=XMLHttpRequest.prototype.send;
          XMLHttpRequest.prototype.open=function(m,url){
            this.__cmhU=String(url||''); this.__cmhM=String(m||'GET').toUpperCase(); this.__cmhS=scopeKey(); this.__cmhBody=null;
            if(!this.__cmhB){
              this.__cmhB=true;
              this.addEventListener('loadend',function(){
                try{
                  if(this.status<200||this.status>=300||!isSiteUrl(this.__cmhU,this.__cmhM)) return;
                  var b=(this.responseType==='json'&&this.response)?this.response:JSON.parse(String(this.responseText||''));
                  window.postMessage({type:EV,kind:'response',url:this.__cmhU,method:this.__cmhM,reqBody:this.__cmhBody,scope:this.__cmhS,body:b},'*');
                }catch(_){}
              });
            }
            return oo.apply(this,arguments);
          };
          XMLHttpRequest.prototype.send=function(body){
            try{
              if(typeof body==='string'&&body.length<=20000) this.__cmhBody=body;
            }catch(_){}
            return oSend.apply(this,arguments);
          };
          XMLHttpRequest.prototype.setRequestHeader=function(k,v){
            if(/^authorization$/i.test(String(k))) emitAuth({authorization:v},this.__cmhU);
            return os.apply(this,arguments);
          };
        }
        // 监听主动扫描请求：严格按页面 DOM 从上到下、从左到右的真实视觉顺序读取可见角色卡
        window.addEventListener('message',function(ev){
          if(!ev||!ev.data||ev.data.type!==EV||ev.data.kind!=='request-fiber-scan') return;
          var reqId=ev.data.reqId||'';
          var found=[];
          var seenIds={};
          function isCharObj(c){
            if(!c||typeof c!=='object'||Array.isArray(c)) return false;
            var n=c.character||c.characterInfo||c.characterData||c.role;
            var id=c.characterId||c.roleId||c.character_id||c.id||(n&&(n.characterId||n.id));
            if(!id||String(id).length<6) return false;
            var nm=c.name||c.characterName||c.title||(n&&(n.name||n.characterName));
            var av=c.avatar||c.avatarUrl||c.coverUrl||c.imageUrl||(n&&(n.avatar||n.avatarUrl||n.coverUrl));
            var hasRoleMeta=Boolean(av||c.creatorId||c.authorId||c.author||c.creator||c.greeting||c.tags||(n&&n.name));
            return Boolean(nm&&hasRoleMeta);
          }
          function pushCand(c){
            if(!isCharObj(c)) return;
            var n=c.character||c.characterInfo||c.characterData||c.role;
            var id=String(c.characterId||c.roleId||c.character_id||c.id||(n&&(n.characterId||n.id))||'');
            if(!id||seenIds[id]) return;
            seenIds[id]=true;
            try{
              found.push(JSON.parse(JSON.stringify(c)));
            }catch(_){
              found.push({
                id:id,
                name:c.name||c.characterName||c.title||(n&&(n.name||n.characterName))||'',
                avatarUrl:c.avatarUrl||c.avatar||c.coverUrl||c.imageUrl||(n&&(n.avatarUrl||n.avatar))||'',
                authorId:c.authorId||c.creatorId||(c.author&&c.author.id)||(c.creator&&c.creator.id)||'',
                authorName:c.authorName||c.creatorName||(c.author&&(c.author.username||c.author.nickname||c.author.name))||(c.creator&&(c.creator.username||c.creator.nickname||c.creator.name))||'',
                visibility:c.visibility,
                tags:Array.isArray(c.tags)?c.tags:undefined,
                isFavorite:c.isFavorite,
                isFollowed:c.isFollowed
              });
            }
          }
          function inspectProps(p){
            if(!p||typeof p!=='object') return false;
            var hit=false;
            if(isCharObj(p)){ pushCand(p); hit=true; }
            var keys=['character','role','item','card','data','char','characterInfo'];
            for(var k=0;k<keys.length;k++){
              var v=p[keys[k]];
              if(v&&typeof v==='object'&&isCharObj(v)){ pushCand(v); hit=true; }
            }
            return hit;
          }
          function isHiddenHost(el){
            if(!el||el.nodeType!==1) return false;
            var id=el.id||'';
            if(id==='cmh-host'||id==='cmh-pv-portal') return true;
            if(el.hidden) return true;
            var st=el.style;
            if(st&&(st.display==='none'||st.visibility==='hidden')) return true;
            try{
              var r=el.getBoundingClientRect();
              if(r.width===0&&r.height===0) return true;
            }catch(_){}
            return false;
          }
          function scanDomInVisualOrder(rootEl){
            if(!rootEl) return;
            var els=rootEl.querySelectorAll('a,article,section,li,div');
            var lim=Math.min(els.length,3500);
            for(var i=0;i<lim&&found.length<300;i++){
              var el=els[i];
              if(el.closest&&(el.closest('#cmh-host')||el.closest('#cmh-pv-portal'))) continue;
              if(isHiddenHost(el)) continue;
              var ks=Object.keys(el);
              for(var j=0;j<ks.length;j++){
                var k=ks[j];
                if(k.indexOf('__reactProps')===0){
                  inspectProps(el[k]);
                }else if(k.indexOf('__reactFiber')===0){
                  var fb=el[k];
                  for(var depth=0;fb&&depth<4;depth++,fb=fb.return){
                    if(fb.memoizedProps&&inspectProps(fb.memoizedProps)) break;
                  }
                }
              }
            }
          }
          try{
            var mainEl=document.querySelector('main');
            if(mainEl) scanDomInVisualOrder(mainEl);
            if(!found.length) scanDomInVisualOrder(document.getElementById('__next')||document.body);
          }catch(_){}
          window.postMessage({type:EV,kind:'fiber-scan-result',reqId:reqId,items:found.slice(0,300)},'*');
        });
        window.postMessage({type:EV,kind:'ready'},'*');
      })();`;

      const inject = () => {
        try {
          const s = document.createElement('script');
          s.textContent = bridgeCode;
          (document.head || document.documentElement).appendChild(s);
          s.remove();
        } catch (err) {
          pageBridgeStatus = 'blocked';
          addDiagLog('warn', '页面监听受限，已切换兼容读取模式', err?.message || String(err));
        }
      };
      if (document.documentElement) inject();
      else document.addEventListener('DOMContentLoaded', inject, { once: true });
    } catch (err) {
      pageBridgeStatus = 'blocked';
      addDiagLog('warn', '页面同步初始化异常', err?.message || String(err));
    }
  }

  function installNetworkHooks() {
    installPageContextBridge();

    if (W.fetch && !W.fetch[HOOK_FLAG]) {
      const origFetch = W.fetch;
      const wrapped = function (input, init) {
        let reqUrl = '';
        let reqMethod = 'GET';
        let reqBody = null;
        const scope = getPageScopeKey();
        try { reqUrl = typeof input === 'string' ? input : input?.url || ''; } catch (_) {}
        try { reqMethod = String(init?.method || input?.method || 'GET').toUpperCase(); } catch (_) {}
        try { if (init && typeof init.body === 'string' && init.body.length <= 20000) reqBody = init.body; } catch (_) {}
        try { captureAuthHeader(init?.headers || input?.headers, reqUrl); } catch (_) {}
        const p = origFetch.apply(this, arguments);
        // 若主世界页面监听已激活则交由主世界统一捕获，避免重复记录与状态竞争
        if (pageBridgeStatus !== 'active' && shouldCaptureSiteUrl(reqUrl, reqMethod)) {
          Promise.resolve(p).then((res) => {
            if (!res || !res.ok || typeof res.clone !== 'function') return;
            res.clone().json().then((body) => {
              if (pageBridgeStatus === 'active') return;
              handleCapturedApiPayload(reqUrl, reqMethod, reqBody, scope, body);
            }).catch(() => {});
          }).catch(() => {});
        }
        return p;
      };
      wrapped[HOOK_FLAG] = true;
      W.fetch = wrapped;
    }

    const XHR = W.XMLHttpRequest;
    if (XHR && !XHR.prototype[HOOK_FLAG]) {
      const origOpen = XHR.prototype.open;
      const origSend = XHR.prototype.send;
      const origSetHeader = XHR.prototype.setRequestHeader;
      XHR.prototype.open = function (method, url) {
        this.__cmhUrl = String(url || '');
        this.__cmhMethod = String(method || 'GET').toUpperCase();
        this.__cmhScope = getPageScopeKey();
        this.__cmhBody = null;
        if (!this.__cmhBound) {
          this.__cmhBound = true;
          this.addEventListener('loadend', function () {
            try {
              if (pageBridgeStatus === 'active') return;
              if (this.status < 200 || this.status >= 300) return;
              if (!shouldCaptureSiteUrl(this.__cmhUrl, this.__cmhMethod)) return;
              const body = this.responseType === 'json' && this.response
                ? this.response
                : JSON.parse(String(this.responseText || ''));
              handleCapturedApiPayload(this.__cmhUrl, this.__cmhMethod, this.__cmhBody, this.__cmhScope, body);
            } catch (_) {}
          });
        }
        return origOpen.apply(this, arguments);
      };
      XHR.prototype.send = function (body) {
        try { if (typeof body === 'string' && body.length <= 20000) this.__cmhBody = body; } catch (_) {}
        return origSend.apply(this, arguments);
      };
      XHR.prototype.setRequestHeader = function (name, value) {
        if (/^authorization$/i.test(String(name))) {
          captureAuthHeader({ authorization: value }, this.__cmhUrl);
        }
        return origSetHeader.apply(this, arguments);
      };
      XHR.prototype[HOOK_FLAG] = true;
    }
  }

  try { installNetworkHooks(); } catch (_) {}
  try { scanStoredAuth(); } catch (_) {}

  // ══════════════════════════════════════════════════════
  // 5. 核心 API 请求封装
  // ══════════════════════════════════════════════════════
  async function tryRefreshToken() {
    try {
      const res = await rawFetch(ORIGIN + '/api/users/refresh', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: authToken } : {}),
        },
        credentials: 'include',
        body: '{}',
      });
      if (!res.ok) return false;
      const j = await res.json();
      if (j?.data?.token) {
        adoptToken(j.data.token);
        try { W.localStorage.setItem('mufy-token', j.data.token); } catch (_) {}
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function apiRequest(path, method = 'GET', body = null, signal = undefined, rawEnvelope = false) {
    scanStoredAuth();
    const url = new URL(path, location.origin).href;
    const payloadStr = body ? JSON.stringify(body) : undefined;

    const doSend = (tokenToUse) => {
      const headers = { Accept: 'application/json' };
      if (tokenToUse) headers.Authorization = tokenToUse;
      if (body) headers['Content-Type'] = 'application/json';
      return rawFetch(url, { method, headers, credentials: 'include', body: payloadStr, signal });
    };

    let res = await doSend(authToken);
    if (res.status === 401) {
      const refreshed = await tryRefreshToken();
      if (refreshed) {
        res = await doSend(authToken);
      } else if (authToken) {
        authToken = '';
        res = await doSend('');
      }
    }

    const rawText = await res.text();
    let json = null;
    try { json = rawText ? JSON.parse(rawText) : null; } catch (_) {}

    if (!res.ok) {
      const detail = json?.reason || json?.message || rawText.slice(0, 180) || '';
      const err = new Error(`HTTP ${res.status}${detail ? '：' + detail : ''}`);
      err.status = res.status;
      err.body = json;
      err.rawText = rawText;
      const isRoutineProbe = /\/characters\/get|\/dialogs\/query|\/query_archives|\/export\/query_dialogs|\/users\/profiles/i.test(path);
      if (!isRoutineProbe && ![400, 404, 410, 429, 500, 503].includes(res.status)) {
        addDiagLog('error', `接口异常 ${method} ${path}`, err.message);
      }
      throw err;
    }
    if (json && Object.prototype.hasOwnProperty.call(json, 'code') && Number(json.code) !== 200) {
      const err = new Error(json.reason || json.message || `接口返回 code=${json.code}`);
      err.status = Number(json.code);
      err.body = json;
      err.rawText = rawText;
      throw err;
    }
    if (rawEnvelope) return json;
    return json && Object.prototype.hasOwnProperty.call(json, 'data') ? json.data : json;
  }

  function classifyDetailError(err) {
    const status = Number(err?.status || 0);
    const msg = String(err?.message || err || '');
    const raw = String(err?.rawText || '');
    const body = err?.body || {};
    const errCodes = [body?.error, body?.errorCode, body?.reasonCode, body?.data?.error, body?.data?.errorCode]
      .filter((v) => v != null)
      .map((v) => String(v).trim().toLowerCase());
    const all = (errCodes.join(' ') + ' ' + msg + ' ' + raw).toLowerCase();

    if (status === 401 || status === 403 || /未登录|登录凭证|unauthorized|forbidden/.test(all)) {
      return 'auth';
    }
    if (status === 429 || /too many|rate.?limit|频繁|过快|限流/.test(all)) {
      return 'ratelimit';
    }
    // 先检查明确的「分享已失效」错误码/文案（卡仍在平台，只是分享链接打不开）
    if (
      errCodes.some((c) => ['share_link_expired', 'share_expired', 'invalid_share_link'].includes(c)) ||
      /share_link_expired|share_expired|invalid_share_link|分享(?:链接|码).{0,12}(?:失效|过期|不存在)|share.{0,16}(?:expired|invalid)/.test(all)
    ) {
      return 'expired';
    }
    // 再检查明确的「角色已删除/下架」错误码/文案
    if (
      errCodes.some((c) => ['character_deleted', 'character_not_found', 'role_deleted', 'role_not_found', 'character removed by creator'].includes(c)) ||
      /角色.{0,18}(?:已被.{0,10}删除|已删除|不存在|找不到|已下架)|(?:character|role).{0,30}(?:removed by creator|deleted|not found|does not exist)|character_deleted|character_not_found|已删除|已下架/.test(all)
    ) {
      return 'deleted';
    }
    // 兜底按 HTTP 状态码区分：503 属于分享链接失效/暂时打不开，404/410/500 属于已删除/下架
    if (status === 503) {
      return 'expired';
    }
    if (status === 404 || status === 410 || status === 500) {
      return 'deleted';
    }
    return 'transient';
  }

  async function safeApiWrite(path, method, body, maxRetries = 2) {
    for (let i = 0; i <= maxRetries; i++) {
      try {
        return await apiRequest(path, method, body);
      } catch (err) {
        if (classifyDetailError(err) === 'ratelimit' && i < maxRetries) {
          await jitterSleep(5500, 8000);
          continue;
        }
        throw err;
      }
    }
  }

  // 仅关注/取消关注角色，默认绝不操作收藏夹
  async function requestFollowCharacter(characterId, isFavorite = true) {
    return safeApiWrite('/api/characters/follow', 'POST', {
      characterId: String(characterId),
      isFavorite: Boolean(isFavorite),
    });
  }

  async function requestFavoriteFolders() {
    const folders = [];
    const pageSize = 100;
    for (let page = 1; page <= 50; page++) {
      const data = await apiRequest(`/api/favorites/list?pageNum=${page}&pageSize=${pageSize}`);
      const rows = extractRowsFromPayload(data);
      if (!rows.length) break;
      folders.push(...rows.filter((f) => f && f.id != null));
      if (!payloadHasMore(data, rows, page, pageSize)) break;
      await sleep(80);
    }
    return folders;
  }

  async function requestFolderCharacterItems(folderId) {
    const data = await apiRequest(`/api/favorites/?id=${encodeURIComponent(folderId)}`);
    const arr = data?.characters || data?.data || data?.items || data?.list || [];
    return Array.isArray(arr) ? arr : [];
  }

  async function createFavoriteFolder(name) {
    const r = await safeApiWrite('/api/favorites/', 'POST', { name: String(name).trim(), customCover: '' });
    if (!r || r.id == null) throw new Error('新建收藏夹未返回有效 ID');
    return r;
  }

  async function deleteFavoriteFolderApi(folderId) {
    const numericId = Number(folderId);
    const idVal = Number.isFinite(numericId) && /^\d+$/.test(String(folderId)) ? numericId : String(folderId);
    try {
      const r = await safeApiWrite('/api/favorites/', 'DELETE', { id: idVal });
      if (r && typeof r === 'object' && r.success === false) {
        throw new Error('网站返回删除未成功');
      }
      return true;
    } catch (err) {
      const status = Number(err?.status || 0);
      if (status === 400 || status === 404 || status === 405) {
        const r2 = await apiRequest(`/api/favorites/?id=${encodeURIComponent(String(folderId))}`, 'DELETE');
        if (r2 && typeof r2 === 'object' && r2.success === false) {
          throw new Error('网站返回删除未成功');
        }
        return true;
      }
      throw err;
    }
  }

  async function addCharsToFolderBatch(folderId, charIds, onProgress) {
    const uniqueIds = [...new Set((charIds || []).map(String).filter(Boolean))];
    if (!uniqueIds.length) return { added: 0, skipped: 0, failed: 0 };

    let existingSet = new Set();
    try {
      const cur = await requestFolderCharacterItems(folderId);
      existingSet = new Set(cur.map((c) => String(c?.characterId ?? c?.id ?? '')).filter(Boolean));
    } catch (_) {}

    const toAdd = uniqueIds.filter((id) => !existingSet.has(id));
    const skipped = uniqueIds.length - toAdd.length;
    if (!toAdd.length) return { added: 0, skipped, failed: 0 };

    const fid = /^\d+$/.test(String(folderId)) ? Number(folderId) : String(folderId);
    const BATCH = 20;
    let added = 0;
    let failed = 0;

    for (let i = 0; i < toAdd.length; i += BATCH) {
      const batch = toAdd.slice(i, i + BATCH);
      if (onProgress) onProgress(Math.min(i + batch.length, toAdd.length), toAdd.length);
      try {
        await safeApiWrite('/api/favorites/characters', 'PUT', { folderId: fid, addCharacterIds: batch });
        added += batch.length;
      } catch (_) {
        // 批量失败降级逐张重试
        for (const id of batch) {
          try {
            await safeApiWrite('/api/favorites/characters', 'PUT', { folderId: fid, addCharacterIds: [id] });
            added++;
          } catch (_e2) {
            failed++;
          }
          await sleep(300);
        }
      }
      if (i + BATCH < toAdd.length) await jitterSleep(500, 900);
    }
    return { added, skipped, failed };
  }

  async function removeCharFromFolderApi(folderId, charId) {
    const fid = /^\d+$/.test(String(folderId)) ? Number(folderId) : String(folderId);
    const cid = String(charId || '').trim();
    if (!cid) throw new Error('无效的角色 ID');
    return safeApiWrite('/api/favorites/characters', 'PUT', {
      folderId: fid,
      removeCharacterIds: [cid],
    });
  }

  async function requestCreatorPublicCards(creatorId) {
    const out = [];
    const pageSize = 200;
    for (let page = 1; page <= 50; page++) {
      const data = await apiRequest(`/api/characters/list?creatorId=${encodeURIComponent(creatorId)}&pageNum=${page}&pageSize=${pageSize}`);
      const rows = extractRowsFromPayload(data);
      if (!rows.length) break;
      out.push(...rows);
      if (rows.length < pageSize || !payloadHasMore(data, rows, page, pageSize)) break;
      await sleep(100);
    }
    return out;
  }

  async function requestArchives(characterId) {
    const data = await apiRequest(`/api/sessions/query_archives?characterId=${encodeURIComponent(characterId)}`);
    return extractRowsFromPayload(data);
  }

  async function requestShareCode(characterId) {
    const id = String(characterId || '').trim();
    if (!id) return '';
    if (state.shareCodeCache.has(id)) return state.shareCodeCache.get(id);
    scanStoredAuth();
    const url = new URL('/api/characters/share_code', location.origin);
    url.searchParams.set('id', id);

    const doReq = (tokenToUse) => {
      const headers = { Accept: 'application/json' };
      if (tokenToUse) headers.Authorization = tokenToUse;
      return rawFetch(url.href, { method: 'GET', credentials: 'include', headers });
    };

    let res = await doReq(authToken);
    if ((res.status === 401 || res.status === 403) && authToken) {
      res = await doReq('');
    }
    if (res.status === 429) {
      const err = new Error('HTTP 429：分享链接查询频繁');
      err.status = 429;
      throw err;
    }
    if (!res.ok) return '';
    let json = null;
    try { json = await res.json(); } catch (_) {}
    if (!json || (json.code != null && Number(json.code) !== 200)) return '';
    const codeStr = String(json?.data?.shareCode || '').trim();
    if (codeStr) {
      state.shareCodeCache.set(id, codeStr);
    }
    return codeStr;
  }

  function getShareUrl(codeOrRole) {
    const sc = typeof codeOrRole === 'string'
      ? codeOrRole
      : (codeOrRole?.shareCode || state.shareCodeCache.get(String(codeOrRole?.id || '')) || '');
    return sc ? `${ORIGIN}/chat?shareCode=${encodeURIComponent(sc)}` : '';
  }


  // 静默打招呼（固定 MUMU-1.5 模型：modelId=25, modelTemplateId=67）
  function parseSseField(text, fieldType) {
    for (const line of String(text || '').split(/\r?\n/)) {
      if (!line.startsWith('data:')) continue;
      const raw = line.slice(5).trim();
      if (!raw || raw === '[DONE]') continue;
      try {
        const item = JSON.parse(raw);
        if (item?.type === fieldType && item?.content) return String(item.content);
        if (fieldType === 'error' && (item?.type === 'error' || item?.success === false || item?.error)) {
          return String(item?.error?.message || item?.error || item?.reason || item?.message || '模型返回错误');
        }
      } catch (_) {}
    }
    return '';
  }

  async function sendSilentMessage(role, message = 'hi') {
    scanStoredAuth();
    const payload = {
      userInput: String(message || 'hi'),
      sessionId: realSessionId(role.lastSessionId) || EMPTY_UUID,
      characterId: String(role.id),
      modelId: MUMU_MODEL.modelId,
      modelTemplateId: MUMU_MODEL.modelTemplateId,
      itemText: null,
      skipRedPacket: false,
    };

    const doSend = (tokenToUse) => {
      const headers = {
        Accept: 'text/event-stream, application/json',
        'Content-Type': 'application/json',
      };
      if (tokenToUse) headers.Authorization = tokenToUse;
      return rawFetch(ORIGIN + '/api/v1/chat/completions', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(payload),
      });
    };

    let res = await doSend(authToken);
    if (res.status === 401) {
      const refreshed = await tryRefreshToken();
      if (refreshed) res = await doSend(authToken);
      else if (authToken) {
        authToken = '';
        res = await doSend('');
      }
    }

    const text = await res.text();
    if (!res.ok) {
      let detail = text;
      try {
        const j = JSON.parse(text);
        detail = j?.reason || j?.message || text;
      } catch (_) {}
      throw new Error(`HTTP ${res.status}${detail ? '：' + String(detail).slice(0, 160) : ''}`);
    }

    let maybeJson = null;
    try { maybeJson = JSON.parse(text); } catch (_) {}
    if (maybeJson && Object.prototype.hasOwnProperty.call(maybeJson, 'code') && Number(maybeJson.code) !== 200) {
      throw new Error(maybeJson.reason || maybeJson.message || `接口返回 code=${maybeJson.code}`);
    }

    const sseErr = parseSseField(text, 'error');
    if (sseErr) throw new Error(sseErr);

    const newSid = parseSseField(text, 'sessionId');
    if (newSid) role.lastSessionId = newSid;
    role.hasChatHistory = true;
    return newSid;
  }

  // ══════════════════════════════════════════════════════
  // 6. 全局应用状态
  // ══════════════════════════════════════════════════════
  const state = {
    view: 'home', // home | roles | page | organize

    // 角色总览×一键SayHi（6 个分类：全部 / 公开卡片 / 聊过未收藏 / 收藏未聊 / 仅链接 / 已经失效）
    category: 'all', // all | public | unfav | fav-unchatted | link-only | invalid
    invalidSubFilter: 'all', // all | expired | deleted
    recheckingInvalid: false,
    searchQuery: '',
    roles: [],
    selectedRoleIds: new Set(),
    authorCache: new Map(),
    shareCodeCache: new Map(),
    exportBusy: false,
    quickArchiveBusy: false,

    // 当前页角色捕获
    pageRoles: [],
    selectedPageIds: new Set(),
    pageSearchQuery: '',
    pageOnlyUnfav: false,
    pageGroupByAuthor: false,
    pageOpenAuthors: new Set(),
    pageBusy: false,

    // 扫描控制
    scanning: false,
    paused: false,
    stopRequested: false,
    phaseText: '等待开始',
    progressPct: 0,

    // 收藏未聊复查 & 静默打招呼
    recheckingUnchatted: false,
    recheckStopRequested: false,
    silentMessage: 'hi',
    silentDelayMin: 1.2,
    silentDelayMax: 2.5,
    silentRunning: false,
    silentStopRequested: false,

    // 收藏整理（按作者整理 + 按作者 UID 查询 + 按角色整理 + 不在收藏夹的角色 + 收藏夹整理）
    orgSubTab: 'pick', // pick | uid | single
    orgFolders: [],
    orgBusy: false,

    // 按作者整理
    orgAuthorGroups: [],
    orgAuthorSearch: '',
    orgSelectedAuthorKey: '',
    orgPickSelectedCardIds: new Set(),
    orgPickFolderSearch: '',
    orgPickTargetFolderId: '',

    // 按作者 UID 精确操作（取消子分类过滤，默认全选）
    orgUidInput: '',
    orgUidAuthorName: '',
    orgUidCards: [],
    orgUidSelectedIds: new Set(),
    orgUidTargetFolderId: '', // '' = 默认仅收藏，不加入收藏夹

    // 按角色整理
    orgSingleQuery: '',
    orgSingleRemoteResults: [],
    orgSingleSelectedIds: new Set(),
    orgSingleFolderSearch: '',
    orgSingleTargetFolderId: '',

    // 收藏夹整理（新增 / 搜索收藏夹与角色 / 删除）
    folderMgrQuery: '',
    folderMgrNewName: '',
    folderMgrOnlyEmpty: false,
    folderMgrLoading: false,
    folderMgrMembers: new Map(), // folderId -> Array<{ id, name }> | { error }
    folderMgrExpanded: new Set(),
    folderMgrLoadedOnce: false,

    // 不在收藏夹的角色（扫描不在任何收藏夹中的已收藏角色）
    orphanRoles: [],
    orphanScannedOnce: false,
    orphanScanning: false,
    orphanQuery: '',
    orphanSelectedIds: new Set(),
    orphanFolderSearch: '',
    orphanTargetFolderId: '',

    // 云端更新状态
    updateChecking: false,
    updateAvailable: false,
    updateDismissed: false,
    latestVersion: '',
    updateInstallUrl: '',
    updateCheckedAt: 0,
    updateError: '',

    // 角色总览「全部」分页条数
    rolesAllRenderLimit: 200,

    // 独立窗口：聊天整理（检测真实消息数 + 最新聊天时间 + 公开/仅链接分范围）
    chatScopeFilter: 'all', // all | public | link-only
    chatStatusFilter: 'all', // all | has-msg | no-msg | unchecked
    chatSortMode: 'recent', // recent | oldest | msgs-desc | default
    chatSearchQuery: '',
    chatScanning: false,
    chatStopRequested: false,
    chatMetaMap: new Map(), // roleId -> { total, lastChatAt, lastChatRaw, checkedAt, sessionId, error }
    chatSelectedIds: new Set(),
    chatGreetRunning: false,
    chatGreetStopRequested: false,

    // 独立窗口：存档查询与导出（存档导出仅在此页面）
    archiveScanning: false,
    archiveStopRequested: false,
    archiveFilterMode: 'has', // has | all | unchecked
    archiveSortMode: 'rounds-desc', // rounds-desc | first-met-asc | archives-desc | name
    archiveSearchQuery: '',
    archiveMap: new Map(), // roleId -> Array<archiveObj> | { error }
    archiveExpandedIds: new Set(),
    archiveLoadingIds: new Set(),
    archiveHighlightMainId: '',
    archiveExportJob: null, // { roleId, roleName, label, pages, fetched, total, chars, stopAndSave, cancel }
    roleStatsMap: new Map(), // roleId -> { totalRounds, totalMessages, mainTotal, sessionCount, firstMetTs, checkedAt }
    roleRemarkMap: new Map(), // roleId -> 自定义备注名（全页面同步显示）
    authorRemarkMap: new Map(), // authorId -> 自定义作者备注名（全页面同步显示）
    authorOrigNameMap: new Map(), // authorId -> 本地记忆的历史真实作者名
    roleOrigNameMap: new Map(), // roleId -> 本地记忆的历史真实角色名
    cloudKnownNames: { authors: {}, characters: {}, updatedAt: '' },
    cloudNamesSyncing: false,
    roleGreetingMap: new Map(), // roleId -> 角色开场白原文（greeting）
    previewHiddenMap: new Map(), // scopeKey -> Array<{ id, msgKey, msgLabel, text, createdAt }>
    roleStatsLoadingIds: new Set(),
    statsBatchScanning: false,
    statsBatchStopRequested: false,

    // 首页常驻翻页小工具状态
    scrollDockVisible: false,
    scrollAutoClimbing: false,

    // 账号管理与静默一键签到
    savedAccounts: [], // Array<{ id, note, email, maskedEmail, userId, scope, username, avatarUrl, hasPwd, totalGem, freeGem, paidGem, rebateGem, vipLabel, lastCheckInDate, lastCheckInReward, lastCheckInAt, needCheckIn, infoUpdatedAt, createdAt, lastUsedAt, lastErr }>
    currentAccountInfo: null, // 当前登录账号来自 /api/users/current 的实时快照
    accountSwitching: false,
    accountCheckinRunning: false,
    accountCheckinStopRequested: false,
    accountRefreshingId: '',

    statusText: '准备就绪，请选择功能模块',
    statusTone: 'info',
    savedAt: 0,
  };

  let pauseResolvers = [];
  const waitIfPaused = async () => {
    while (state.paused && !state.stopRequested) {
      await new Promise((r) => pauseResolvers.push(r));
    }
  };
  function resumePausedWaiters() {
    const list = pauseResolvers.splice(0);
    list.forEach((fn) => fn());
  }

  let saveTimer = 0;
  function scheduleSaveCache() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = 0;
      void saveCacheNow();
    }, 1500);
  }

  async function saveCacheNow() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    state.savedAt = Date.now();
    await storeSet(storageKey('roles_v1'), {
      savedAt: state.savedAt,
      roles: state.roles,
      silentMessage: state.silentMessage,
    });
    const authorsObj = Object.fromEntries(state.authorCache.entries());
    await storeSet('cmh_author_cache_v1', authorsObj);
    const scObj = Object.fromEntries(state.shareCodeCache.entries());
    await storeSet(storageKey('share_codes_v1'), scObj);
    const chatMetaObj = Object.fromEntries(
      [...state.chatMetaMap.entries()].filter(([, v]) => v && !v.error)
    );
    await storeSet(storageKey('chat_meta_v1'), chatMetaObj);
    const archObj = Object.fromEntries(
      [...state.archiveMap.entries()].filter(([, v]) => Array.isArray(v))
    );
    await storeSet(storageKey('archives_v1'), archObj);
    const statsObj = Object.fromEntries(
      [...state.roleStatsMap.entries()].filter(([, v]) => v && typeof v === 'object' && !v.error)
    );
    await storeSet(storageKey('role_stats_v1'), statsObj);
    const remarksObj = Object.fromEntries(
      [...state.roleRemarkMap.entries()].filter(([, v]) => typeof v === 'string' && v.trim())
    );
    await storeSet(storageKey('role_remarks_v1'), remarksObj);
    const greetingsObj = Object.fromEntries(
      [...state.roleGreetingMap.entries()].filter(([, v]) => typeof v === 'string' && v.trim())
    );
    await storeSet(storageKey('role_greetings_v1'), greetingsObj);
    const hiddenObj = Object.fromEntries(
      [...state.previewHiddenMap.entries()].filter(([, v]) => Array.isArray(v) && v.length > 0)
    );
    await storeSet(storageKey('pv_hidden_v1'), hiddenObj);
    const authorRemObj = Object.fromEntries(
      [...state.authorRemarkMap.entries()].filter(([, v]) => typeof v === 'string' && v.trim())
    );
    await storeSet(storageKey('author_remarks_v1'), authorRemObj);
    const authorOrigObj = Object.fromEntries(
      [...state.authorOrigNameMap.entries()].filter(([, v]) => typeof v === 'string' && v.trim())
    );
    await storeSet('cmh_author_orig_names_v1', authorOrigObj);
    const roleOrigObj = Object.fromEntries(
      [...state.roleOrigNameMap.entries()].filter(([, v]) => typeof v === 'string' && v.trim())
    );
    await storeSet('cmh_role_orig_names_v1', roleOrigObj);
  }

  async function loadCachedDataForAccount() {
    try {
      const rawAuthors = await storeGet('cmh_author_cache_v1', null);
      const parsedAuthors = typeof rawAuthors === 'string' ? JSON.parse(rawAuthors) : rawAuthors;
      if (parsedAuthors && typeof parsedAuthors === 'object') {
        for (const [k, v] of Object.entries(parsedAuthors)) {
          if (k && typeof v === 'string' && v) state.authorCache.set(k, v);
        }
      }
    } catch (_) {}

    try {
      const rawSc = await storeGet(storageKey('share_codes_v1'), null);
      const parsedSc = typeof rawSc === 'string' ? JSON.parse(rawSc) : rawSc;
      state.shareCodeCache.clear();
      if (parsedSc && typeof parsedSc === 'object') {
        for (const [k, v] of Object.entries(parsedSc)) {
          if (k && typeof v === 'string' && v) state.shareCodeCache.set(k, v);
        }
      }
    } catch (_) {}

    try {
      const raw = await storeGet(storageKey('roles_v1'), null);
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (data && Array.isArray(data.roles)) {
        state.roles = data.roles;
        state.savedAt = Number(data.savedAt || 0);
        if (typeof data.silentMessage === 'string' && data.silentMessage.trim()) {
          state.silentMessage = data.silentMessage;
        }
        if (state.roles.length) {
          setStatus(`已恢复本地缓存：共 ${state.roles.length} 张角色卡`, 'ok');
        }
      } else {
        state.roles = [];
      }
    } catch (_) {
      state.roles = [];
    }

    try {
      const rawChatMeta = await storeGet(storageKey('chat_meta_v1'), null);
      const parsedChatMeta = typeof rawChatMeta === 'string' ? JSON.parse(rawChatMeta) : rawChatMeta;
      state.chatMetaMap.clear();
      if (parsedChatMeta && typeof parsedChatMeta === 'object') {
        for (const [k, v] of Object.entries(parsedChatMeta)) {
          if (k && v && typeof v === 'object') state.chatMetaMap.set(k, v);
        }
      }
    } catch (_) {}

    try {
      const rawArch = await storeGet(storageKey('archives_v1'), null);
      const parsedArch = typeof rawArch === 'string' ? JSON.parse(rawArch) : rawArch;
      state.archiveMap.clear();
      if (parsedArch && typeof parsedArch === 'object') {
        for (const [k, v] of Object.entries(parsedArch)) {
          if (k && Array.isArray(v)) state.archiveMap.set(k, v);
        }
      }
    } catch (_) {}

    try {
      const rawStats = await storeGet(storageKey('role_stats_v1'), null);
      const parsedStats = typeof rawStats === 'string' ? JSON.parse(rawStats) : rawStats;
      state.roleStatsMap.clear();
      if (parsedStats && typeof parsedStats === 'object') {
        for (const [k, v] of Object.entries(parsedStats)) {
          if (k && v && typeof v === 'object') state.roleStatsMap.set(k, v);
        }
      }
    } catch (_) {}

    try {
      const rawRemarks = await storeGet(storageKey('role_remarks_v1'), null);
      const parsedRemarks = typeof rawRemarks === 'string' ? JSON.parse(rawRemarks) : rawRemarks;
      state.roleRemarkMap.clear();
      if (parsedRemarks && typeof parsedRemarks === 'object') {
        for (const [k, v] of Object.entries(parsedRemarks)) {
          if (k && typeof v === 'string' && v.trim()) state.roleRemarkMap.set(k, v.trim());
        }
      }
    } catch (_) {}

    try {
      const rawGreet = await storeGet(storageKey('role_greetings_v1'), null);
      const parsedGreet = typeof rawGreet === 'string' ? JSON.parse(rawGreet) : rawGreet;
      state.roleGreetingMap.clear();
      if (parsedGreet && typeof parsedGreet === 'object') {
        for (const [k, v] of Object.entries(parsedGreet)) {
          if (k && typeof v === 'string' && v.trim()) state.roleGreetingMap.set(k, v.trim());
        }
      }
    } catch (_) {}

    try {
      const rawHidden = await storeGet(storageKey('pv_hidden_v1'), null);
      const parsedHidden = typeof rawHidden === 'string' ? JSON.parse(rawHidden) : rawHidden;
      state.previewHiddenMap.clear();
      if (parsedHidden && typeof parsedHidden === 'object') {
        for (const [k, v] of Object.entries(parsedHidden)) {
          if (k && Array.isArray(v) && v.length) state.previewHiddenMap.set(k, v);
        }
      }
    } catch (_) {}

    try {
      const rawAuRem = await storeGet(storageKey('author_remarks_v1'), null);
      const parsedAuRem = typeof rawAuRem === 'string' ? JSON.parse(rawAuRem) : rawAuRem;
      state.authorRemarkMap.clear();
      if (parsedAuRem && typeof parsedAuRem === 'object') {
        for (const [k, v] of Object.entries(parsedAuRem)) {
          if (k && typeof v === 'string' && v.trim()) state.authorRemarkMap.set(k, v.trim());
        }
      }
    } catch (_) {}

    try {
      const rawAuOrig = await storeGet('cmh_author_orig_names_v1', null);
      const parsedAuOrig = typeof rawAuOrig === 'string' ? JSON.parse(rawAuOrig) : rawAuOrig;
      if (parsedAuOrig && typeof parsedAuOrig === 'object') {
        for (const [k, v] of Object.entries(parsedAuOrig)) {
          if (k && typeof v === 'string' && v.trim()) state.authorOrigNameMap.set(k, v.trim());
        }
      }
    } catch (_) {}

    try {
      const rawRoOrig = await storeGet('cmh_role_orig_names_v1', null);
      const parsedRoOrig = typeof rawRoOrig === 'string' ? JSON.parse(rawRoOrig) : rawRoOrig;
      if (parsedRoOrig && typeof parsedRoOrig === 'object') {
        for (const [k, v] of Object.entries(parsedRoOrig)) {
          if (k && typeof v === 'string' && v.trim()) state.roleOrigNameMap.set(k, v.trim());
        }
      }
    } catch (_) {}

    restoreCloudKnownNamesCacheSync();
    rememberOriginalNamesFromRoles(state.roles);
    renderAll();
  }

  // ══════════════════════════════════════════════════════
  // 7. 业务流程：全量扫描 / 增量更新 / 补扫待确认
  // ══════════════════════════════════════════════════════
  async function fetchSessionList(isFollowed, label) {
    const found = new Map();
    const seenSigs = new Set();
    const pageSize = 20;
    let pageParam = 'pageNum';

    for (let page = 1; page <= 500; page++) {
      if (state.stopRequested) break;
      await waitIfPaused();
      setStatus(`正在读取${label}第 ${page} 页（已获取 ${found.size} 张）...`);
      setProgress(`阶段 1/2 · 扫描${label}`, Math.min(92, page * 4));

      let data = await apiRequest(`/api/characters/query_session?${pageParam}=${page}&pageSize=${pageSize}&isFollowed=${isFollowed}`);
      let rows = extractRowsFromPayload(data);
      let hasMore = payloadHasMore(data, rows, page, pageSize);

      if (!rows.length && hasMore) {
        for (let retry = 0; retry < 2 && !rows.length; retry++) {
          await sleep(400);
          data = await apiRequest(`/api/characters/query_session?${pageParam}=${page}&pageSize=${pageSize}&isFollowed=${isFollowed}`);
          rows = extractRowsFromPayload(data);
          hasMore = payloadHasMore(data, rows, page, pageSize);
        }
      }

      let normalized = rows
        .map((r) => normalizeRoleItem(r, { forceFav: isFollowed === 'true', fromChatted: isFollowed === 'false' }))
        .filter(Boolean);

      let sig = normalized.map((x) => x.id).join('|');
      if (sig && seenSigs.has(sig) && pageParam === 'pageNum') {
        pageParam = 'page';
        data = await apiRequest(`/api/characters/query_session?page=${page}&pageSize=${pageSize}&isFollowed=${isFollowed}`);
        rows = extractRowsFromPayload(data);
        hasMore = payloadHasMore(data, rows, page, pageSize);
        normalized = rows
          .map((r) => normalizeRoleItem(r, { forceFav: isFollowed === 'true', fromChatted: isFollowed === 'false' }))
          .filter(Boolean);
        sig = normalized.map((x) => x.id).join('|');
      }

      if (!normalized.length || (sig && seenSigs.has(sig))) break;
      seenSigs.add(sig);

      for (const item of normalized) {
        const prev = found.get(item.id);
        found.set(item.id, prev ? mergeRoleItem(prev, item) : item);
      }

      if (!hasMore || rows.length < pageSize) break;
      await sleep(120);
    }
    return [...found.values()];
  }

  async function discoverMissingFromFolders(existingMap, priorMap) {
    const extras = [];
    try {
      const folders = await requestFavoriteFolders();
      for (const f of folders) {
        if (state.stopRequested) break;
        try {
          const chars = await requestFolderCharacterItems(f.id);
          for (const raw of chars) {
            const norm = normalizeRoleItem(raw, { forceFav: true });
            if (!norm || existingMap.has(norm.id)) continue;
            const prior = priorMap.get(norm.id);
            const item = prior ? mergeRoleItem(prior, norm) : norm;
            existingMap.set(item.id, item);
            extras.push(item);
          }
        } catch (_) {}
        await sleep(80);
      }
    } catch (_) {}
    return extras;
  }

  const authorInflight = new Map();
  async function resolveAuthorName(authorId) {
    const key = String(authorId || '').trim();
    if (!key) return '';
    if (state.authorCache.has(key)) return state.authorCache.get(key);
    if (authorInflight.has(key)) return authorInflight.get(key);

    const p = (async () => {
      try {
        const d = await apiRequest(`/api/users/profiles?userId=${encodeURIComponent(key)}`);
        const prof = d?.data || d?.profile || d;
        const name = String(
          prof?.username || prof?.nickname || prof?.nickName || prof?.name || prof?.displayName || ''
        ).trim();
        if (name) {
          state.authorCache.set(key, name);
          return name;
        }
      } catch (_) {}
      return '';
    })().finally(() => authorInflight.delete(key));

    authorInflight.set(key, p);
    return p;
  }

  async function runDetailScanQueue(targets) {
    if (!targets.length) return;
    let concurrency = 3;
    const maxConcurrency = 4;
    let active = 0;
    let minGap = 140;
    let lastStart = 0;
    let cooldownUntil = 0;
    let rateStreak = 0;
    let successStreak = 0;

    const acquire = async () => {
      for (;;) {
        if (state.stopRequested) return false;
        await waitIfPaused();
        while (!state.stopRequested && Date.now() < cooldownUntil) {
          const sec = Math.max(1, Math.ceil((cooldownUntil - Date.now()) / 1000));
          setStatus(`请求较快，等待 ${sec} 秒后自动继续...`, 'warn');
          await sleep(Math.min(1000, cooldownUntil - Date.now()));
        }
        const now = Date.now();
        if (active < concurrency && now - lastStart >= minGap) {
          active++;
          lastStart = now;
          return true;
        }
        await sleep(50);
      }
    };

    const inspectOne = async (role) => {
      for (let attempt = 0; attempt < 3 && !state.stopRequested; attempt++) {
        if (!(await acquire())) return false;
        let held = true;
        const release = () => { if (held) { held = false; active--; } };
        try {
          const data = await apiRequest(`/api/characters/get?id=${encodeURIComponent(role.id)}`);
          release();
          rateStreak = 0;
          minGap = Math.max(120, Math.round(minGap * 0.94));
          successStreak++;
          if (successStreak >= 20 && concurrency < maxConcurrency) {
            concurrency++;
            successStreak = 0;
          }

          const d = data?.data || data?.character || data;
          const looksValid = Boolean(d && typeof d === 'object' && !Array.isArray(d) && (d.id || d.characterId || d.name || d.characterName || d.creatorId));
          const statusStr = String(d?.status ?? d?.state ?? '').toLowerCase();
          const explicitlyDeleted = d?.isDeleted === true || d?.deleted === true || d?.isAvailable === false ||
            /^(deleted|removed|offline|disabled|已删除|已下架)$/.test(statusStr);

          if (!looksValid || explicitlyDeleted) {
            role.linkStatus = 'deleted';
          } else {
            role.linkStatus = 'active';
            const vis = extractVisibility(d);
            if (vis !== '未知') role.visibility = vis;
            const tags = extractTagsFromAny(d);
            if (tags.length) role.tags = extractTagsFromAny({ tags: [...(role.tags || []), ...tags] });
            const sc = extractShareCodeFromDetail(d);
            if (sc) {
              role.shareCode = sc;
              state.shareCodeCache.set(role.id, sc);
            }
            const fav = extractFavoriteState(d);
            if (fav !== null) {
              role.isFav = fav;
              role.favoriteKnown = true;
            }
            const nameFromDetail = String(d.name || d.characterName || '').trim();
            if (nameFromDetail) role.name = nameFromDetail;
            const avatar = String(d.avatarUrl || d.avatar || d.coverUrl || '').trim();
            if (avatar) role.avatarUrl = avatar;
            const gr = String(d.greeting ?? d.prologue ?? d.firstMessage ?? d.opening ?? '').trim();
            if (gr) state.roleGreetingMap.set(role.id, gr);

            const auth = extractAuthorInfo(d);
            if (auth.authorId) role.authorId = auth.authorId;
            if (auth.authorName && auth.authorName !== role.name) role.authorName = auth.authorName;
            if (!role.authorName && role.authorId) {
              const fetchedName = await resolveAuthorName(role.authorId);
              if (fetchedName && fetchedName !== role.name) role.authorName = fetchedName;
            }
          }
          role.detailScanned = true;
          role.detailError = '';
          rememberOriginalNamesFromRoles([role]);
          role.checkedAt = Date.now();
          return true;
        } catch (err) {
          release();
          const kind = classifyDetailError(err);
          const msg = String(err?.message || err).slice(0, 160);
          if (kind === 'deleted') {
            role.linkStatus = 'deleted';
            role.detailScanned = true;
            role.detailError = '';
            role.checkedAt = Date.now();
            return true;
          }
          if (kind === 'expired') {
            role.linkStatus = 'expired';
            role.detailScanned = true;
            role.detailError = '链接失效 / 503';
            role.checkedAt = Date.now();
            return true;
          }
          if (kind === 'ratelimit') {
            rateStreak++;
            successStreak = 0;
            concurrency = Math.max(1, concurrency - 1);
            minGap = Math.min(2000, Math.round(minGap * 1.6));
            cooldownUntil = Math.max(cooldownUntil, Date.now() + Math.min(15000, 1500 * Math.pow(2, Math.min(4, rateStreak - 1))));
            attempt--;
            if (rateStreak > 10) {
              role.detailError = '请求频繁，稍后可点击补扫';
              return false;
            }
            continue;
          }
          if (kind === 'auth') {
            role.detailError = '登录态异常，请刷新页面';
            state.paused = true;
            setStatus('检测到登录状态异常，已暂停。请在页面点开任意角色后点击「继续」', 'err');
            renderControls();
            await waitIfPaused();
            scanStoredAuth();
            continue;
          }
          role.detailError = msg;
          await sleep(500 * (attempt + 1));
        }
      }
      return false;
    };

    let cursor = 0;
    let doneCount = 0;
    let lastRender = 0;
    const total = targets.length;

    const worker = async () => {
      while (!state.stopRequested && cursor < total) {
        const item = targets[cursor++];
        if (!item) continue;
        await inspectOne(item);
        doneCount++;
        scheduleSaveCache();
        const now = Date.now();
        if (now - lastRender > 350 || doneCount === total) {
          lastRender = now;
          const pct = Math.round((doneCount / total) * 100);
          setProgress(`阶段 2/2 · 检测链接与标签 (${doneCount}/${total})`, pct);
          setStatus(`正在检测详情：${doneCount}/${total}（并发 ${concurrency}）`);
          if (state.view === 'roles') {
            renderStats();
            renderMainList();
          } else if (state.view === 'home') {
            renderMainList();
          }
        }
      }
    };

    await Promise.all(Array.from({ length: Math.min(maxConcurrency, total) }, () => worker()));
  }

  async function startRoleScan(mode = 'full') {
    if (state.scanning) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录 Mufy 并点开任意角色页', 'err');
      setStatus('未检测到登录凭证，请刷新页面或点开任意角色后重试', 'err');
      return;
    }

    state.scanning = true;
    state.paused = false;
    state.stopRequested = false;
    renderControls();

    try {
      const priorMap = new Map(state.roles.map((r) => [r.id, r]));

      if (mode === 'pending') {
        const pendingTargets = state.roles.filter((r) => !r.detailScanned || r.linkStatus === 'unknown');
        if (!pendingTargets.length) {
          showToast('没有待确认的角色卡', 'ok');
          return;
        }
        setStatus(`准备补扫 ${pendingTargets.length} 张待确认角色卡...`);
        await runDetailScanQueue(pendingTargets);
      } else {
        setProgress('阶段 1/2 · 拉取会话与收藏列表', 5);
        const [chattedRows, favRows] = await Promise.all([
          fetchSessionList('false', '聊过列表'),
          fetchSessionList('true', '收藏列表'),
        ]);
        if (state.stopRequested) return;

        const mergedMap = new Map();
        for (const r of [...chattedRows, ...favRows]) {
          const prev = mergedMap.get(r.id);
          mergedMap.set(r.id, prev ? mergeRoleItem(prev, r) : r);
        }

        setStatus('正在核对收藏夹中的遗漏角色...');
        await discoverMissingFromFolders(mergedMap, priorMap);

        const nextList = [];
        for (const [id, fresh] of mergedMap.entries()) {
          const prior = priorMap.get(id);
          if (mode === 'update' && prior && prior.detailScanned && prior.linkStatus !== 'unknown') {
            const combined = mergeRoleItem(prior, fresh);
            combined.isFav = fresh.isFav;
            combined.favoriteKnown = fresh.favoriteKnown;
            if (fresh.hasChatHistory) combined.hasChatHistory = true;
            if (fresh.lastSessionId) combined.lastSessionId = fresh.lastSessionId;
            combined.detailScanned = true;
            nextList.push(combined);
          } else {
            const combined = prior ? mergeRoleItem(prior, fresh) : fresh;
            combined.isFav = fresh.isFav;
            combined.favoriteKnown = true;
            combined.detailScanned = mode === 'update' ? Boolean(prior?.detailScanned && prior.linkStatus !== 'unknown') : false;
            nextList.push(combined);
          }
        }

        state.roles = nextList;
        await saveCacheNow();
        renderAll();

        const toInspect = state.roles.filter((r) => !r.detailScanned);
        if (toInspect.length) {
          await runDetailScanQueue(toInspect);
          if (!state.stopRequested) {
            const retryTargets = state.roles.filter((r) => !r.detailScanned || r.linkStatus === 'unknown');
            if (retryTargets.length > 0 && retryTargets.length < toInspect.length) {
              setStatus(`自动复查剩余 ${retryTargets.length} 张待确认角色卡...`, 'warn');
              await sleep(2000);
              await runDetailScanQueue(retryTargets);
            }
          }
        }
      }

      await saveCacheNow();
      const pendingN = state.roles.filter((r) => !r.detailScanned || r.linkStatus === 'unknown').length;
      setProgress(state.stopRequested ? '已手动停止' : '扫描完成', 100);
      if (state.stopRequested) {
        setStatus(`扫描已停止，已保留当前 ${state.roles.length} 张角色卡结果`, 'warn');
      } else if (pendingN > 0) {
        setStatus(`扫描完成（共 ${state.roles.length} 张），仍有 ${pendingN} 张待确认，可点「补扫待确认」`, 'warn');
      } else {
        setStatus(`扫描完成：共 ${state.roles.length} 张角色卡，状态与标签已更新`, 'ok');
      }
      showToast(`扫描结束，共 ${state.roles.length} 张角色卡`, pendingN ? 'warn' : 'ok');
    } catch (err) {
      setStatus(`扫描失败：${err?.message || err}`, 'err');
      showToast(`扫描失败：${err?.message || err}`, 'err');
    } finally {
      state.scanning = false;
      state.paused = false;
      state.stopRequested = false;
      resumePausedWaiters();
      renderAll();
    }
  }

  // ══════════════════════════════════════════════════════
  // 8. 当前页扫描与一键收藏（默认仅收藏不加收藏夹）
  // ══════════════════════════════════════════════════════
  function syncPageCaptureScope(scope = getPageScopeKey()) {
    if (pageCaptureScopeKey === scope) return false;
    pageCaptureScopeKey = scope;
    activePageFeedKey = '';
    lastPageFeedReq = null;
    state.pageRoles = [];
    state.selectedPageIds.clear();
    return true;
  }

  function normalizeCapturedPageBatch(rows) {
    const knownMap = new Map(state.roles.map((r) => [r.id, r]));
    const outMap = new Map();
    for (const r of rows || []) {
      if (!r || !r.id) continue;
      const existing = outMap.get(r.id);
      const known = knownMap.get(r.id);
      let merged = existing ? mergeRoleItem(existing, r) : r;
      if (!merged.favoriteKnown && known?.favoriteKnown) {
        merged.isFav = known.isFav;
        merged.favoriteKnown = true;
      }
      outMap.set(merged.id, merged);
    }
    return [...outMap.values()];
  }

  function replaceCapturedPageRows(rows) {
    state.pageRoles = normalizeCapturedPageBatch(rows);
    const validIds = new Set(state.pageRoles.map((r) => r.id));
    for (const id of [...state.selectedPageIds]) {
      if (!validIds.has(id)) state.selectedPageIds.delete(id);
    }
    if (uiReady && (state.view === 'page' || state.view === 'home')) {
      renderAll();
    }
  }

  function mergeCapturedPageRows(rows) {
    const knownMap = new Map(state.roles.map((r) => [r.id, r]));
    const pageMap = new Map(state.pageRoles.map((r) => [r.id, r]));
    for (const r of rows || []) {
      if (!r || !r.id) continue;
      const existing = pageMap.get(r.id);
      const known = knownMap.get(r.id);
      let merged = existing ? mergeRoleItem(existing, r) : r;
      if (!merged.favoriteKnown && known?.favoriteKnown) {
        merged.isFav = known.isFav;
        merged.favoriteKnown = true;
      }
      pageMap.set(merged.id, merged);
    }
    state.pageRoles = [...pageMap.values()];
    if (uiReady && (state.view === 'page' || state.view === 'home')) {
      renderAll();
    }
  }

  async function scanCurrentPageActive() {
    if (state.pageBusy) return;
    state.pageBusy = true;
    renderAll();
    addDiagLog('info', '开始主动扫描当前页', `url=${W.location.pathname}${W.location.search}, bridge=${pageBridgeStatus}`);

    try {
      const u = new URL(W.location.href);
      const curScope = getPageScopeKey();
      syncPageCaptureScope(curScope);

      // 1) 作者主页：直连拉取该作者全部公开作品并完整替换
      if (isAuthorProfilePage(u.href)) {
        const cid = u.searchParams.get('id') || u.searchParams.get('userId') || u.searchParams.get('creatorId');
        setStatus('检测到作者主页，正在拉取该作者公开作品...');
        const rows = await requestCreatorPublicCards(cid);
        const found = rows
          .map((item) => normalizeRoleItem(item, { ignoreFavoriteState: true }))
          .filter(Boolean);
        addDiagLog('info', `作者主页直连拉取 ${found.length} 张`, `creatorId=${cid}`);
        replaceCapturedPageRows(found);
        showToast(found.length ? `已刷新当前作者页 ${state.pageRoles.length} 张角色卡` : '该作者暂无公开角色卡', found.length ? 'ok' : 'warn');
        setStatus(`当前页已刷新 ${state.pageRoles.length} 张角色卡`, found.length ? 'ok' : 'warn');
        return;
      }

      // 2) 当前打开的单个角色聊天页
      const currentRoleId = u.searchParams.get('roleId') || u.searchParams.get('characterId');
      if (currentRoleId && /^\/chat/i.test(u.pathname)) {
        try {
          const detail = await apiRequest(`/api/characters/get?id=${encodeURIComponent(currentRoleId)}`);
          const norm = normalizeRoleItem(detail?.data || detail?.character || detail, { id: currentRoleId });
          if (norm) {
            replaceCapturedPageRows([norm]);
            showToast(`已捕获当前角色「${norm.name}」`, 'ok');
            setStatus(`当前页已捕获角色「${norm.name}」`, 'ok');
            return;
          }
        } catch (e) {
          addDiagLog('warn', `角色信息拉取失败: ${currentRoleId}`, e?.message || String(e));
        }
      }

      // 3) 广场 / 探索 / 搜索页：优先读取当前屏幕上真实可见的 React 渲染节点（与所选分类/标签 100% 同步，绝不混入旧标签页缓存）
      setStatus('正在同步当前页面展示的角色卡...');
      const fiberRows = await requestFiberScanAsync(450);
      if (fiberRows.length) {
        replaceCapturedPageRows(fiberRows);
        addDiagLog('info', `当前页可见节点同步 ${state.pageRoles.length} 张`);
        showToast(`已刷新当前页 ${state.pageRoles.length} 张角色卡`, 'ok');
        setStatus(`当前页已同步 ${state.pageRoles.length} 张角色卡`, 'ok');
        return;
      }

      // 4) 兜底 1：若页面隔离阻止了节点扫描，仅重放当前页面「最近一条」列表请求（绝不重放历史多条或作者主页接口）
      if (lastPageFeedReq && lastPageFeedReq.scope === curScope && lastPageFeedReq.url) {
        setStatus('正在重新读取当前筛选列表...');
        try {
          let parsedBody = null;
          if (lastPageFeedReq.body && lastPageFeedReq.method === 'POST') {
            try { parsedBody = JSON.parse(lastPageFeedReq.body); } catch (_) {}
          }
          const data = await apiRequest(lastPageFeedReq.url, lastPageFeedReq.method, parsedBody);
          const rows = extractSiteCharacters(data, { ignoreFavoriteState: isAuthorListUrl(lastPageFeedReq.url) });
          if (rows.length || looksLikeEmptyListPayload(data)) {
            activePageFeedKey = lastPageFeedReq.feedKey || '';
            replaceCapturedPageRows(rows);
            showToast(rows.length ? `已刷新当前页 ${state.pageRoles.length} 张角色卡` : '当前筛选条件下暂无角色卡', rows.length ? 'ok' : 'warn');
            setStatus(`当前页已刷新 ${state.pageRoles.length} 张角色卡`, 'ok');
            return;
          }
        } catch (err) {
          addDiagLog('warn', `重读当前列表失败: ${lastPageFeedReq.url}`, err?.message || String(err));
        }
      }

      // 5) 兜底 2：扫描当前 <main> 区域内的可见角色链接
      const domRoot = document.querySelector('main') || document.body;
      const domIds = new Set();
      domRoot.querySelectorAll('a[href*="roleId="], a[href*="characterId="], a[href*="/chat/"], [data-character-id], [data-role-id]').forEach((el) => {
        if (el.closest('#cmh-host, #cmh-pv-portal')) return;
        const r = el.getBoundingClientRect?.();
        if (r && r.width === 0 && r.height === 0) return;
        const attrId = el.getAttribute('data-character-id') || el.getAttribute('data-role-id');
        if (attrId) domIds.add(attrId.trim());
        const href = el.getAttribute('href') || '';
        const m = href.match(/[?&](?:roleId|characterId)=([^&#]+)/i) || href.match(/\/chat\/([0-9a-f-]{12,})/i);
        if (m && m[1]) domIds.add(decodeURIComponent(m[1]));
      });

      if (domIds.size) {
        const domRows = [...domIds].map((id) => ({
          id,
          name: `角色 ${id.slice(0, 8)}`,
          avatarUrl: '',
          authorId: '',
          authorName: '',
          isFav: false,
          favoriteKnown: false,
          lastSessionId: '',
          hasChatHistory: false,
          linkStatus: 'unknown',
          visibility: '未知',
          tags: [],
          shareCode: '',
          totalChats: 0,
          detailScanned: false,
          detailError: '',
          checkedAt: 0,
        }));
        activePageFeedKey = '';
        replaceCapturedPageRows(domRows);
        showToast(`已捕获当前页 ${state.pageRoles.length} 张角色卡（可点「核对收藏状态」补全名称）`, 'ok');
        setStatus(`当前页已捕获 ${state.pageRoles.length} 张角色卡`, 'ok');
        return;
      }

      // 6) 若当前已有监听捕获的角色则保留，否则提示刷新
      if (state.pageRoles.length) {
        showToast(`当前页已捕获 ${state.pageRoles.length} 张角色卡（切换筛选或滚动页面会自动同步）`, 'ok');
      } else {
        addDiagLog('warn', '当前页主动扫描未命中任何角色卡', `url=${W.location.href}, hasLastReq=${Boolean(lastPageFeedReq)}`);
        showToast('暂未读取到角色卡，请点击任意分类标签或轻滑页面后再试', 'warn');
        setStatus('当前页暂未捕获到角色卡，可切换筛选或滚动页面后重试', 'warn');
      }
    } catch (err) {
      addDiagLog('error', `扫描当前页失败: ${err?.message || err}`, W.location.href);
      showToast(`扫描当前页失败：${err?.message || err}`, 'err');
      setStatus(`扫描当前页失败：${err?.message || err}`, 'err');
    } finally {
      state.pageBusy = false;
      renderAll();
    }
  }

  async function verifyCurrentPageFavStatus() {
    if (state.pageBusy || !state.pageRoles.length) return;
    state.pageBusy = true;
    renderAll();
    let ok = 0;
    try {
      for (let i = 0; i < state.pageRoles.length; i++) {
        const r = state.pageRoles[i];
        setStatus(`核对当前页收藏状态：${i + 1}/${state.pageRoles.length} · ${r.name}`);
        setProgress('核对收藏状态', Math.round(((i + 1) / state.pageRoles.length) * 100));
        try {
          const data = await apiRequest(`/api/characters/get?id=${encodeURIComponent(r.id)}`);
          const d = data?.data || data?.character || data;
          const fav = extractFavoriteState(d);
          if (fav !== null) {
            r.isFav = fav;
            r.favoriteKnown = true;
          }
          const name = String(d?.name || d?.characterName || '').trim();
          if (name) r.name = name;
          const tags = extractTagsFromAny(d);
          if (tags.length) r.tags = tags;
          const auth = extractAuthorInfo(d);
          if (auth.authorId) r.authorId = auth.authorId;
          if (auth.authorName && auth.authorName !== r.name) r.authorName = auth.authorName;
          if (!r.authorName && r.authorId) {
            const an = await resolveAuthorName(r.authorId);
            if (an) r.authorName = an;
          }
          r.linkStatus = 'active';
          ok++;
        } catch (_) {}
        if (i < state.pageRoles.length - 1) await sleep(180);
      }
      setStatus(`已核对 ${ok}/${state.pageRoles.length} 张当前页角色状态`, 'ok');
      showToast(`核对完成：${ok} 张角色状态已更新`, 'ok');
    } finally {
      state.pageBusy = false;
      renderAll();
    }
  }

  async function batchFavoritePageRoles() {
    if (state.pageBusy) return;
    const targets = getVisiblePageRoles().filter((r) => state.selectedPageIds.has(r.id) && !(r.favoriteKnown && r.isFav));
    if (!targets.length) {
      showToast('请先勾选未收藏的角色卡', 'warn');
      return;
    }
    if (!W.confirm(`确认收藏已选中的 ${targets.length} 个角色吗？\n（仅收藏，不加入收藏夹）`)) return;

    state.pageBusy = true;
    renderAll();
    let success = 0;
    let fail = 0;
    try {
      for (let i = 0; i < targets.length; i++) {
        const r = targets[i];
        setStatus(`正在收藏：${i + 1}/${targets.length} · ${r.name}`);
        setProgress('批量收藏', Math.round(((i + 1) / targets.length) * 100));
        try {
          await requestFollowCharacter(r.id, true);
          r.isFav = true;
          r.favoriteKnown = true;
          const existing = state.roles.find((x) => x.id === r.id);
          if (existing) {
            existing.isFav = true;
            existing.favoriteKnown = true;
          }
          success++;
        } catch (err) {
          fail++;
          if (classifyDetailError(err) === 'ratelimit') {
            setStatus('请求较快，等待 6 秒后继续...', 'warn');
            await sleep(6000);
          }
        }
        renderMainList();
        if (i < targets.length - 1) await jitterSleep(700, 1200);
      }
      await saveCacheNow();
      setStatus(`一键收藏完成（未加入收藏夹）：成功 ${success} 张${fail ? `，失败 ${fail} 张` : ''}`, fail ? 'warn' : 'ok');
      showToast(`收藏完成：成功 ${success} 张${fail ? `，失败 ${fail} 张` : ''}`, fail ? 'warn' : 'ok');
    } finally {
      state.pageBusy = false;
      renderAll();
    }
  }


  async function batchFavoritePageAuthorGroup(authorKey, authorLabel) {
    if (state.pageBusy) return;
    const groupCards = getVisiblePageRoles().filter((r) => pageAuthorKey(r) === authorKey);
    const targets = groupCards.filter((r) => !(r.favoriteKnown && r.isFav));
    if (!targets.length) {
      showToast(`作者「${authorLabel}」当前页角色均已收藏`, 'ok');
      return;
    }
    if (!W.confirm(`确认收藏作者「${authorLabel}」当前页未收藏的 ${targets.length} 个角色吗？\n（仅收藏，不加入收藏夹）`)) return;

    state.pageBusy = true;
    renderAll();
    let success = 0;
    let fail = 0;
    try {
      for (let i = 0; i < targets.length; i++) {
        const r = targets[i];
        setStatus(`正在收藏「${authorLabel}」(${i + 1}/${targets.length})：${r.name}`);
        setProgress(`收藏作者作品 (${i + 1}/${targets.length})`, Math.round(((i + 1) / targets.length) * 100));
        try {
          await requestFollowCharacter(r.id, true);
          r.isFav = true;
          r.favoriteKnown = true;
          const existing = state.roles.find((x) => x.id === r.id);
          if (existing) {
            existing.isFav = true;
            existing.favoriteKnown = true;
          }
          success++;
        } catch (err) {
          fail++;
          if (classifyDetailError(err) === 'ratelimit') {
            setStatus('请求较快，等待 6 秒后继续...', 'warn');
            await sleep(6000);
          }
        }
        renderMainList();
        if (i < targets.length - 1) await jitterSleep(700, 1100);
      }
      await saveCacheNow();
      setStatus(`作者「${authorLabel}」收藏完成（未加入收藏夹）：成功 ${success} 张${fail ? `，失败 ${fail} 张` : ''}`, fail ? 'warn' : 'ok');
      showToast(`收藏完成：成功 ${success} 张${fail ? `，失败 ${fail} 张` : ''}`, fail ? 'warn' : 'ok');
    } finally {
      state.pageBusy = false;
      renderAll();
    }
  }

  function pageAuthorKey(r) {
    if (r.authorId) return 'uid:' + r.authorId;
    if (r.authorName) return 'name:' + r.authorName;
    return 'unknown';
  }

  // ══════════════════════════════════════════════════════
  // 9. 收藏未聊：复查扫描 + 收藏夹筛选 + 批量静默打招呼 (MUMU-1.5)
  // ══════════════════════════════════════════════════════
  function isRoleInvalid(r) {
    return r.linkStatus === 'deleted' || r.linkStatus === 'expired';
  }

  // 严格识别真正的「已下架/已删除」角色（与「链接失效」彻底区分，不混淆 503 分享失效）
  function isRoleRemovedOrDeleted(r) {
    if (!r) return false;
    if (r.linkStatus === 'deleted') return true;
    return /已下架|已删除|角色不存在/.test(String(r.name || ''));
  }

  // 严格识别「链接失效」角色（卡可能仍在平台，仅分享链接暂时打不开）
  function isRoleLinkExpired(r) {
    if (!r) return false;
    return r.linkStatus === 'expired' && !isRoleRemovedOrDeleted(r);
  }

  function isGenericAuthorName(name) {
    const s = String(name || '').trim();
    if (!s) return true;
    return /^(mufyer[\w-]*|未知作者|未命名作者|匿名作者|默认作者|默认用户|作者|用户|unknown|anonymous|default)$/i.test(s);
  }

  function isGenericRoleName(name) {
    const s = String(name || '').trim();
    if (!s) return true;
    return /^(已下架角色|已删除角色|角色不存在|未命名角色)$/.test(s);
  }

  function rememberOriginalNamesFromRoles(rolesList) {
    let changed = false;
    for (const r of rolesList || []) {
      if (!r || !r.id) continue;
      const rName = String(r.name || '').trim();
      if (rName && !isGenericRoleName(rName) && !isRoleRemovedOrDeleted(r)) {
        if (state.roleOrigNameMap.get(r.id) !== rName) {
          state.roleOrigNameMap.set(r.id, rName);
          changed = true;
        }
      }
      const aId = String(r.authorId || '').trim();
      const aName = String(r.authorName || '').trim();
      if (aId && aName && !isGenericAuthorName(aName)) {
        if (state.authorOrigNameMap.get(aId) !== aName) {
          state.authorOrigNameMap.set(aId, aName);
          changed = true;
        }
      }
    }
    if (changed) scheduleSaveCache();
  }

  function getAuthorRemark(authorId) {
    const uid = String(authorId || '').trim();
    return uid ? String(state.authorRemarkMap.get(uid) || '').trim() : '';
  }

  function getAuthorCleanName(authorId, rawAuthorName = '') {
    const uid = String(authorId || '').trim();
    const raw = String(rawAuthorName || '').trim();
    const localRemark = getAuthorRemark(uid);
    if (localRemark) return localRemark;
    const cloudName = uid ? String(state.cloudKnownNames?.authors?.[uid] || '').trim() : '';
    if (cloudName) return cloudName;
    const localOrig = uid ? String(state.authorOrigNameMap.get(uid) || '').trim() : '';
    if (localOrig && isGenericAuthorName(raw)) return localOrig;
    return raw && !/^(未知作者|未命名作者|无法获取作者)$/.test(raw) ? raw : '';
  }

  function getAuthorDisplayName(authorId, rawAuthorName = '') {
    const uid = String(authorId || '').trim();
    const raw = String(rawAuthorName || '').trim();
    const localRemark = getAuthorRemark(uid);
    const cloudName = uid ? String(state.cloudKnownNames?.authors?.[uid] || '').trim() : '';
    const localOrig = uid ? String(state.authorOrigNameMap.get(uid) || '').trim() : '';

    if (localRemark) {
      if (raw && raw !== localRemark && !/^(未知作者|未命名作者)$/.test(raw)) {
        return `${localRemark}（现：${raw}）`;
      }
      return localRemark;
    }
    if (cloudName) {
      if (raw && raw !== cloudName && !/^(未知作者|未命名作者)$/.test(raw)) {
        return `${cloudName}（现：${raw}）`;
      }
      return cloudName;
    }
    if (localOrig && isGenericAuthorName(raw)) {
      if (raw && !/^(未知作者|未命名作者)$/.test(raw) && raw !== localOrig) {
        return `${localOrig}（现：${raw}）`;
      }
      return localOrig;
    }
    return raw || (uid ? '未命名作者' : '未知作者');
  }

  function getRoleRemark(roleOrId) {
    const id = typeof roleOrId === 'string' ? roleOrId : String(roleOrId?.id || '');
    return id ? String(state.roleRemarkMap.get(id) || '').trim() : '';
  }

  function getRoleDisplayName(r) {
    if (!r) return '未命名角色';
    const remark = getRoleRemark(r.id);
    if (remark) return remark;
    const raw = String(r.name || '').trim();
    const cloudName = String(state.cloudKnownNames?.characters?.[r.id] || '').trim();
    const localOrig = String(state.roleOrigNameMap.get(r.id) || '').trim();

    if (cloudName) {
      return cloudName;
    }
    if (localOrig && (isGenericRoleName(raw) || isRoleRemovedOrDeleted(r))) {
      return localOrig;
    }
    return raw || '未命名角色';
  }

  function getRoleTitleTooltip(r) {
    if (!r) return '';
    const remark = getRoleRemark(r.id);
    const orig = String(r.name || '未命名角色');
    const disp = getRoleDisplayName(r);
    if (remark) return `${remark}（平台原名：${orig}）`;
    if (disp !== orig) return `${disp}（平台当前：${orig}）`;
    return orig;
  }

  function restoreCloudKnownNamesCacheSync() {
    try {
      const cached = JSON.parse(W.localStorage.getItem(CLOUD_KNOWN_NAMES_CACHE_KEY) || 'null');
      if (cached && cached.data && typeof cached.data === 'object') {
        state.cloudKnownNames = {
          authors: cached.data.authors && typeof cached.data.authors === 'object' ? cached.data.authors : {},
          characters: cached.data.characters && typeof cached.data.characters === 'object' ? cached.data.characters : {},
          updatedAt: String(cached.data.updatedAt || ''),
        };
        return Number(cached.fetchedAt || 0);
      }
    } catch (_) {}
    return 0;
  }

  function getMissingKnownNameTargets() {
    const needAuthorIds = new Set();
    const needRoleIds = new Set();

    const checkAuthor = (uid, rawName) => {
      const id = String(uid || '').trim();
      if (!id) return;
      if (!isGenericAuthorName(rawName)) return;
      if (getAuthorRemark(id)) return;
      if (state.cloudKnownNames?.authors?.[id]) return;
      if (state.authorOrigNameMap.get(id)) return;
      needAuthorIds.add(id);
    };

    for (const r of state.roles) {
      if (!r || !r.id) continue;
      checkAuthor(r.authorId, r.authorName);
      if (isGenericRoleName(r.name) || isRoleRemovedOrDeleted(r)) {
        if (!getRoleRemark(r.id) && !state.cloudKnownNames?.characters?.[r.id] && !state.roleOrigNameMap.get(r.id)) {
          needRoleIds.add(r.id);
        }
      }
    }
    for (const g of state.orgAuthorGroups) {
      if (g && g.authorId) checkAuthor(g.authorId, g.authorName);
    }

    return {
      authorIds: [...needAuthorIds],
      roleIds: [...needRoleIds],
    };
  }

  async function loadCloudKnownNames(mode = 'auto') {
    if (state.cloudNamesSyncing) return;
    const isManual = mode === 'light' || mode === true;
    const cachedAt = restoreCloudKnownNamesCacheSync();
    const missingBefore = getMissingKnownNameTargets();

    if (!isManual) {
      // 自动模式：优先读本地缓存，12 小时内不请求云端；若所有改名作者和下架角色均已有备注/原名也不请求云端
      if (cachedAt && (Date.now() - cachedAt < CLOUD_KNOWN_NAMES_TTL_MS)) {
        if (uiReady) renderAll();
        return;
      }
      if (state.roles.length > 0 && !missingBefore.authorIds.length && !missingBefore.roleIds.length) {
        return;
      }
    } else {
      // 手动轻量同步：先本地核对，如果全都有备注或原名直接提示无需同步（0 次云端请求）
      if (!missingBefore.authorIds.length && !missingBefore.roleIds.length) {
        const msg = '当前改名作者与已下架角色均已有备注/原名，无需重复同步云端';
        setStatus(msg, 'ok');
        showToast(msg, 'ok');
        return { ok: true, message: msg };
      }
    }

    state.cloudNamesSyncing = true;
    if (isManual) {
      setStatus(`正在轻量同步云端原名库（待匹配 ${missingBefore.authorIds.length} 位作者 / ${missingBefore.roleIds.length} 个下架角色）...`);
      renderAll();
    }

    try {
      const text = await fetchRemoteUpdateText(`${CLOUD_KNOWN_NAMES_URL}?t=${Date.now()}`);
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === 'object') {
        state.cloudKnownNames = {
          authors: parsed.authors && typeof parsed.authors === 'object' ? parsed.authors : {},
          characters: parsed.characters && typeof parsed.characters === 'object' ? parsed.characters : {},
          updatedAt: String(parsed.updatedAt || ''),
        };
        try {
          W.localStorage.setItem(CLOUD_KNOWN_NAMES_CACHE_KEY, JSON.stringify({
            fetchedAt: Date.now(),
            data: state.cloudKnownNames,
          }));
        } catch (_) {}

        const aCnt = Object.keys(state.cloudKnownNames.authors).length;
        const cCnt = Object.keys(state.cloudKnownNames.characters).length;
        const matchedAuthors = missingBefore.authorIds.filter((uid) => Boolean(state.cloudKnownNames.authors[uid])).length;
        const matchedRoles = missingBefore.roleIds.filter((rid) => Boolean(state.cloudKnownNames.characters[rid])).length;

        addDiagLog('info', `已同步云端原名库`, `库内作者 ${aCnt} 条 / 角色 ${cCnt} 条 · 新匹配作者 ${matchedAuthors} / 角色 ${matchedRoles}`);
        if (isManual) {
          const tip = (matchedAuthors || matchedRoles)
            ? `同步完成：新恢复 ${matchedAuthors} 位作者、${matchedRoles} 个已下架角色（已缓存本地）`
            : `已同步原名库（收录作者 ${aCnt} 条、角色 ${cCnt} 条），当前待匹配项暂未收录`;
          setStatus(tip, 'ok');
          showToast(tip, 'ok');
          return { ok: true, message: tip };
        }
      }
    } catch (err) {
      addDiagLog('warn', '读取云端原名库失败（不影响本地使用）', err?.message || String(err));
      if (isManual) {
        const msg = `同步云端原名库失败：${err?.message || err}`;
        setStatus(msg, 'warn');
        showToast(msg, 'warn');
        return { ok: false, message: msg };
      }
    } finally {
      state.cloudNamesSyncing = false;
      if (uiReady) renderAll();
    }
    return { ok: true, message: '' };
  }

  function submitKnownNameToWorker({ type, id, originalName, currentName }) {
    const payloadStr = JSON.stringify({ type, id, originalName, currentName });
    return new Promise((resolve, reject) => {
      const gmXhr = (typeof GM !== 'undefined' && typeof GM.xmlHttpRequest === 'function')
        ? GM.xmlHttpRequest
        : (typeof GM_xmlhttpRequest === 'function' ? GM_xmlhttpRequest : null);

      if (gmXhr) {
        try {
          gmXhr({
            method: 'POST',
            url: NAME_SUBMIT_WORKER_URL,
            timeout: 15000,
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            data: payloadStr,
            onload: (res) => {
              let data = null;
              try { data = JSON.parse(res.responseText || '{}'); } catch (_) {}
              if (res.status >= 200 && res.status < 300 && data?.ok) resolve(data);
              else reject(new Error(data?.error || `HTTP ${res.status}`));
            },
            onerror: () => reject(new Error('网络请求失败')),
            ontimeout: () => reject(new Error('提交超时')),
          });
          return;
        } catch (_) {}
      }

      rawFetch(NAME_SUBMIT_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: payloadStr,
        credentials: 'omit',
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (res.ok && data?.ok) resolve(data);
          else reject(new Error(data?.error || `HTTP ${res.status}`));
        })
        .catch(reject);
    });
  }

  function openRemarkEditModal({ type, id, currentName, currentRemark, onSaved }) {
    if (!id) return;
    const isAuthor = type === 'author';
    const portal = ensurePreviewPortal();
    portal.querySelector('.cmh-pvp-mask.remark-edit-mask')?.remove();

    const mask = document.createElement('div');
    mask.className = 'cmh-pvp-mask remark-edit-mask';
    mask.style.zIndex = '2147483647';
    mask.innerHTML = `
      <div class="cmh-pvp-dialog">
        <div class="cmh-pvp-head">
          <span>${isAuthor ? '设置作者备注 / 共享原名' : '设置角色备注 / 共享原名'}</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        <div style="font-size:11px;color:#677A8F;background:rgba(255,255,255,0.78);padding:7px 10px;border-radius:10px;border:1px solid rgba(203,216,232,0.55);line-height:1.55;">
          <div>${isAuthor ? '作者 UID' : '角色 ID'}：<code>${escHtml(id)}</code></div>
          <div>当前平台显示：<b>${escHtml(currentName || '未知')}</b></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          <label style="font-size:11.5px;font-weight:750;color:#3E3431;">备注名 / 平台原名（留空则清除本地备注）：</label>
          <input type="text" class="cmh-pvp-input" id="rm-input" placeholder="${isAuthor ? '输入该作者的原名或备注...' : '输入该角色的原名或备注...'}" value="${escHtml(currentRemark || '')}">
        </div>
        <label style="display:flex;align-items:flex-start;gap:7px;padding:8px 10px;border-radius:11px;background:rgba(237,243,250,0.8);border:1px solid rgba(186,208,234,0.75);font-size:11px;color:#446488;line-height:1.5;cursor:pointer;">
          <input type="checkbox" id="rm-share-chk" style="margin-top:2px;accent-color:#7EA5D5;" checked>
          <span><b>同时投稿共享到公共原名库（GitHub 审核）</b><br><span style="color:#6B7F96;">仅上传上方 ID 与原名，不含账号或聊天隐私；收录后换设备/切号可一键同步免重复备注，私人备注或不确定的原名请取消勾选。</span></span>
        </label>
        <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
          <button type="button" class="cmh-pvp-btn" data-close>取消</button>
          <button type="button" class="cmh-pvp-btn primary" id="rm-save-btn">保存并应用</button>
        </div>
      </div>
    `;
    portal.appendChild(mask);

    const inputEl = mask.querySelector('#rm-input');
    const shareChk = mask.querySelector('#rm-share-chk');
    const saveBtn = mask.querySelector('#rm-save-btn');
    setTimeout(() => { inputEl?.focus(); inputEl?.select(); }, 30);

    mask.addEventListener('click', (e) => { if (e.target === mask) mask.remove(); });
    mask.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => mask.remove(); });

    const doSave = async () => {
      const nextVal = String(inputEl.value || '').trim();
      const shouldShare = Boolean(shareChk.checked && nextVal);
      saveBtn.disabled = true;
      saveBtn.textContent = shouldShare ? '保存并投稿中...' : '保存中...';

      if (isAuthor) {
        if (nextVal) state.authorRemarkMap.set(id, nextVal);
        else state.authorRemarkMap.delete(id);
      } else {
        if (nextVal) state.roleRemarkMap.set(id, nextVal);
        else state.roleRemarkMap.delete(id);
      }
      await saveCacheNow();

      let shareMsg = '';
      if (shouldShare) {
        try {
          await submitKnownNameToWorker({
            type: isAuthor ? 'author' : 'character',
            id,
            originalName: nextVal,
            currentName: String(currentName || ''),
          });
          shareMsg = '，已投稿至共享原名库待审核';
          addDiagLog('info', `共享原名投稿成功 (${type})`, `${id} -> ${nextVal}`);
        } catch (err) {
          shareMsg = `（本地已生效，云端投稿失败：${err?.message || err}）`;
          addDiagLog('warn', `共享原名投稿失败 (${type})`, err?.message || String(err));
        }
      }

      mask.remove();
      const tip = nextVal
        ? `已备注为「${nextVal}」（全页面同步）${shareMsg}`
        : `已清除本地${isAuthor ? '作者' : '角色'}备注`;
      setStatus(tip, 'ok');
      showToast(tip, 'ok');
      if (onSaved) onSaved(nextVal);
      renderAll();
    };

    saveBtn.onclick = () => void doSave();
    inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') void doSave(); });
  }

  function editRoleRemark(role) {
    if (!role || !role.id) return;
    openRemarkEditModal({
      type: 'character',
      id: role.id,
      currentName: role.name || '未命名角色',
      currentRemark: getRoleRemark(role.id),
    });
  }

  function editAuthorRemark(authorId, currentAuthorName = '') {
    const uid = String(authorId || '').trim();
    if (!uid) {
      showToast('该作者缺少 UID，无法全局备注', 'warn');
      return;
    }
    openRemarkEditModal({
      type: 'author',
      id: uid,
      currentName: currentAuthorName || '未知作者',
      currentRemark: getAuthorRemark(uid),
    });
  }

  // 主对话柔和提醒阈值（900 条 = 450 轮起以暖黄色胶囊安静提醒，不再弹顶部红条）
  const CAPACITY_WARN_MSGS = 900; // 450 轮起暖黄提醒
  const CAPACITY_DANGER_MSGS = 1000;

  function getRoleMainSessionTotal(role) {
    if (!role || !role.id) return 0;
    const cm = state.chatMetaMap.get(role.id);
    const cTotal = (cm && !cm.error && Number.isFinite(cm.total)) ? Number(cm.total) : 0;
    const st = state.roleStatsMap.get(role.id);
    const sTotal = (st && !st.error && Number.isFinite(st.mainTotal)) ? Number(st.mainTotal) : 0;
    return Math.max(cTotal, sTotal);
  }

  // ---- 全站卡片星星统一逻辑：收藏优先跳转分享页自动完成收藏，无分享码回退静默收藏；取消收藏静默处理 ----
  function getPendingShareFavKey() {
    return storageKey('pending_share_fav_v1');
  }

  function loadPendingShareFavTask() {
    try {
      const raw = W.localStorage.getItem(getPendingShareFavKey());
      const task = raw ? JSON.parse(raw) : null;
      if (!task || !task.characterId || !task.shareCode) return null;
      if (Date.now() - Number(task.createdAt || 0) > 2 * 60 * 1000) {
        W.localStorage.removeItem(getPendingShareFavKey());
        return null;
      }
      return task;
    } catch (_) {
      return null;
    }
  }

  function clearPendingShareFavTask() {
    try { W.localStorage.removeItem(getPendingShareFavKey()); } catch (_) {}
  }

  function syncRoleFavoriteEverywhere(characterId, isFav) {
    const id = String(characterId || '');
    if (!id) return;
    const flag = Boolean(isFav);
    for (const list of [state.roles, state.pageRoles, state.orgUidCards, state.orgSingleRemoteResults]) {
      if (!Array.isArray(list)) continue;
      for (const item of list) {
        if (String(item?.id || '') === id) {
          item.isFav = flag;
          item.favoriteKnown = true;
          if ('isFollowed' in item) item.isFollowed = flag;
        }
      }
    }
    scheduleSaveCache();
  }

  function getNativeWebsiteFavoriteState(el) {
    if (!el) return null;
    const meta = [
      el.getAttribute('aria-label'),
      el.getAttribute('title'),
      el.getAttribute('data-tooltip'),
      el.getAttribute('data-tooltip-content'),
      el.className,
    ].filter(Boolean).join(' ').toLowerCase();
    const iconText = String(el.textContent || '').trim();
    const pressed = el.getAttribute('aria-pressed');
    const dataState = String(el.getAttribute('data-state') || el.getAttribute('data-active') || '');
    if (/^★$/.test(iconText)) return true;
    if (/^[☆✩]$/.test(iconText)) return false;
    if (pressed === 'true' || /^(on|active|true|checked|selected)$/i.test(dataState)) return true;
    if (pressed === 'false' || /^(off|inactive|false|unchecked|unselected)$/i.test(dataState)) return false;
    if (/已收藏|取消收藏|已关注|取消关注|unfollow|unfavorite|is-favorite|favorited|followed/i.test(`${meta} ${iconText}`)) return true;
    if (/未收藏|添加收藏|加入收藏|收藏角色|^关注$|^收藏$|关注角色|add to favorites|favorite this|follow this/i.test(`${meta} ${iconText}`.trim())) return false;
    const svg = el.querySelector?.('svg');
    const fill = String(svg?.getAttribute?.('fill') || svg?.style?.fill || '').trim().toLowerCase();
    if (fill && !['none', 'transparent'].includes(fill)) return true;
    if (fill === 'none') return false;
    return null;
  }

  function findNativeWebsiteFavoriteControl(characterId, roleName = '') {
    const id = String(characterId || '').toLowerCase();
    const name = String(roleName || '').trim().toLowerCase();
    const seen = new Set();
    const candidates = [];
    const selectors = ['button', '[role="button"]', '[aria-label*="收藏" i]', '[title*="收藏" i]', '[aria-label*="favorite" i]', '[title*="favorite" i]'];
    for (const sel of selectors) {
      try {
        document.querySelectorAll(sel).forEach((el) => {
          if (seen.has(el) || el.closest('#cmh-host, #cmh-pv-portal')) return;
          seen.add(el);
          const rect = el.getBoundingClientRect?.();
          if (!rect || rect.width <= 0 || rect.height <= 0) return;
          const label = [el.getAttribute('aria-label'), el.getAttribute('title'), el.textContent, el.className].filter(Boolean).join(' ').toLowerCase();
          if (!/(收藏|关注|favorite|follow|star)/i.test(label)) return;
          let score = 4;
          let node = el;
          for (let depth = 0; node && depth < 6; depth++, node = node.parentElement) {
            for (const attr of ['data-character-id', 'data-role-id', 'data-id']) {
              if (id && String(node.getAttribute?.(attr) || '').toLowerCase() === id) score += 120;
            }
            const href = String(node.getAttribute?.('href') || '').toLowerCase();
            if (id && href.includes(id)) score += 60;
            const txt = String(node.textContent || '').trim().toLowerCase();
            if (name && depth <= 3 && txt.length <= 800 && txt.includes(name)) score += 25;
            if (node === document.body) break;
          }
          if (id && String(W.location.href || '').toLowerCase().includes(id)) score += 15;
          candidates.push({ el, score });
        });
      } catch (_) {}
    }
    candidates.sort((a, b) => b.score - a.score);
    if (!candidates.length) return null;
    if (candidates[0].score >= 25 || candidates.length === 1) return candidates[0].el;
    return null;
  }

  let resumingShareFav = false;
  async function resumePendingShareFavorite() {
    if (resumingShareFav) return;
    const task = loadPendingShareFavTask();
    if (!task) return;
    try {
      const u = new URL(W.location.href);
      const curSc = String(u.searchParams.get('shareCode') || '').trim();
      const curRid = String(u.searchParams.get('roleId') || u.searchParams.get('characterId') || '').trim();
      if (curSc !== String(task.shareCode) && curRid !== String(task.characterId)) {
        return;
      }
    } catch (_) {
      return;
    }

    resumingShareFav = true;
    clearPendingShareFavTask();
    const displayName = String(task.name || '该角色');
    setStatus(`正在分享页自动完成收藏「${displayName}」...`);
    showToast(`正在分享页自动收藏「${displayName}」...`, 'ok');

    try {
      await sleep(1600);
      scanStoredAuth();
      const checkIsFavNow = async () => {
        try {
          const data = await apiRequest(`/api/characters/get?id=${encodeURIComponent(task.characterId)}`);
          const d = data?.data || data?.character || data;
          return extractFavoriteState(d) === true;
        } catch (_) {
          return false;
        }
      };

      let done = await checkIsFavNow();
      if (!done) {
        let control = null;
        for (let i = 0; i < 16; i++) {
          control = findNativeWebsiteFavoriteControl(task.characterId, displayName);
          if (control) break;
          await sleep(250);
        }
        const nativeSt = control ? getNativeWebsiteFavoriteState(control) : null;
        if (control && nativeSt === false) {
          control.click();
          for (let j = 0; j < 3; j++) {
            await sleep(800);
            if (await checkIsFavNow()) { done = true; break; }
          }
        }
        if (!done) {
          await requestFollowCharacter(task.characterId, true);
          done = true;
        }
      }

      if (done) {
        syncRoleFavoriteEverywhere(task.characterId, true);
        await saveCacheNow();
        setStatus(`已通过分享页收藏「${displayName}」（未加入收藏夹）`, 'ok');
        showToast(`已通过分享页收藏「${displayName}」`, 'ok');
        renderAll();
      }
    } catch (err) {
      addDiagLog('warn', `分享页自动收藏失败: ${displayName}`, err?.message || String(err));
      setStatus(`分享页自动收藏失败：${err?.message || err}`, 'err');
      showToast(`自动收藏失败：${err?.message || err}`, 'err');
    } finally {
      resumingShareFav = false;
    }
  }

  async function handleToggleRoleFavorite(role, btnEl = null) {
    if (!role || !role.id) return;
    const id = String(role.id);
    const displayName = getRoleDisplayName(role);
    const nextFav = !role.isFav;

    // 取消收藏：直接静默调用接口（失效/下架角色二次确认防误删）
    if (!nextFav) {
      if (isRoleInvalid(role)) {
        if (!W.confirm(`「${displayName}」目前处于失效/下架状态，取消收藏后若以后恢复可能难以找回。\n\n确定要取消收藏吗？`)) {
          return;
        }
      }
      if (btnEl) btnEl.disabled = true;
      try {
        await requestFollowCharacter(id, false);
        syncRoleFavoriteEverywhere(id, false);
        showToast(`已取消收藏「${displayName}」`, 'ok');
        renderStats();
        renderMainList();
      } catch (err) {
        showToast(`取消收藏失败：${err?.message || err}`, 'err');
      } finally {
        if (btnEl) btnEl.disabled = false;
      }
      return;
    }

    // 收藏：优先获取分享链接并跳转至分享页自动完成收藏；无分享码时自动回退静默收藏
    if (btnEl) btnEl.disabled = true;
    try {
      let sc = String(role.shareCode || state.shareCodeCache.get(id) || '').trim();
      if (!sc && !isRoleInvalid(role)) {
        try {
          sc = await requestShareCode(id);
          if (sc) role.shareCode = sc;
        } catch (err) {
          addDiagLog('warn', `收藏前查询分享码失败，将回退静默收藏: ${displayName}`, err?.message || String(err));
        }
      }

      if (sc) {
        try {
          W.localStorage.setItem(getPendingShareFavKey(), JSON.stringify({
            characterId: id,
            name: displayName,
            shareCode: sc,
            createdAt: Date.now(),
          }));
        } catch (_) {}
        await saveCacheNow();
        showToast(`已获取分享链接，正在跳转分享页收藏「${displayName}」...`, 'ok');
        W.location.assign(getShareUrl(sc));
        return;
      }

      await requestFollowCharacter(id, true);
      syncRoleFavoriteEverywhere(id, true);
      showToast(`无可用分享链接，已直接收藏「${displayName}」（未加入收藏夹）`, 'ok');
      renderStats();
      renderMainList();
    } catch (err) {
      showToast(`收藏失败：${err?.message || err}`, 'err');
    } finally {
      if (btnEl) btnEl.disabled = false;
    }
  }

  // 阅读模式前端隐藏标签与符号（去除 <think>、注释、<xxx>标签壳、**、- **、单个*斜体*、```代码围栏行，保留 --- 分割线）
  function formatPreviewDisplayText(text, hideTags = true, emptyFallback = true) {
    let s = String(text ?? '');
    if (!hideTags) return s;
    s = s
      .replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, '')
      .replace(/<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi, '')
      .replace(/<\/?(?:think|thinking)\b[^>]*>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(style|script|svg|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<hr\s*\/?>/gi, '\n')
      .replace(/<input\b[^>]*>/gi, (m) => {
        if (/type\s*=\s*["']?checkbox["']?/i.test(m)) {
          return /\bchecked\b/i.test(m) ? ' ☑ ' : ' ☐ ';
        }
        return '';
      })
      .replace(/<\/?[^\s<>\r\n][^<>\r\n]{0,119}>/g, '')
      .replace(/^[ \t]*```[^\n]*$/gm, '')
      .replace(/```/g, '')
      .replace(/^([ \t]*)-\s+\*\*/gm, '$1')
      .replace(/\*\*/g, '')
      .replace(/(^|[^A-Za-z0-9_*])\*([^\s*](?:[^*\r\n]*?[^\s*])?)\*(?![A-Za-z0-9_*])/g, '$1$2')
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (!s && emptyFallback) {
      return '（该条消息仅包含已隐藏的标签内容，关闭「隐藏标签」可查看原文）';
    }
    return s;
  }

  // ---- 开场白（greeting）读取与本地缓存 ----
  async function fetchRoleGreeting(role) {
    if (!role || !role.id) return '';
    const id = String(role.id);
    if (state.roleGreetingMap.has(id)) {
      return String(state.roleGreetingMap.get(id) || '');
    }
    if (isRoleRemovedOrDeleted(role)) return '';
    try {
      const data = await apiRequest(`/api/characters/get?id=${encodeURIComponent(id)}`);
      const d = data?.data || data?.character || data;
      const gr = String(d?.greeting ?? d?.prologue ?? d?.firstMessage ?? d?.opening ?? '').trim();
      if (gr) {
        state.roleGreetingMap.set(id, gr);
        scheduleSaveCache();
        return gr;
      }
    } catch (_) {}
    return '';
  }

  // 判断消息流首条是否已经与开场白重复
  function isGreetingDuplicatedWithFirst(greetingClean, firstMsg) {
    if (!greetingClean || !firstMsg) return false;
    if (firstMsg.role !== 'assistant') return false;
    const gNorm = greetingClean.replace(/\s+/g, '').slice(0, 60);
    const mNorm = String(firstMsg.text || '').replace(/\s+/g, '').slice(0, 60);
    return Boolean(gNorm && mNorm && (gNorm === mNorm || mNorm.startsWith(gNorm.slice(0, 30))));
  }

  // ---- 阅读模式「隐藏 / 折叠」本地缓存（仅作用于当前划选的这一条消息，超量预警不静默删除） ----
  const PREVIEW_CACHE_WARN_ENTRIES = 1500;
  const PREVIEW_CACHE_WARN_BYTES = 500 * 1024;
  let previewCacheWarnedOnce = false;

  function getPreviewScopeKey(role, archive = null) {
    const rid = String(role?.id || '');
    if (archive) {
      const aid = getArchiveRecordId(archive);
      if (aid != null) return `${rid}::arch::${aid}`;
    }
    return `${rid}::main`;
  }

  function buildDialogMsgKey(msg, fallbackNum = 0) {
    if (msg?.isGreeting) return 'greeting';
    const did = String(msg?.dialogsId || '').trim();
    if (did) return `id:${did}`;
    const num = Number(msg?.num || fallbackNum || 0);
    const role = String(msg?.role || '');
    const ts = Number(msg?.ts || 0);
    return `pos:${num}:${role}:${ts}`;
  }

  function getPreviewHiddenList(scopeKey) {
    const arr = state.previewHiddenMap.get(scopeKey);
    return Array.isArray(arr) ? arr : [];
  }

  function getPreviewCacheStats() {
    let totalEntries = 0;
    let totalScopes = 0;
    for (const [k, list] of state.previewHiddenMap.entries()) {
      if (!Array.isArray(list) || !list.length) {
        state.previewHiddenMap.delete(k);
        continue;
      }
      totalScopes++;
      totalEntries += list.length;
    }
    let bytes = 0;
    try {
      bytes = JSON.stringify(Object.fromEntries(state.previewHiddenMap.entries())).length * 2;
    } catch (_) {}
    const kb = Math.max(1, Math.round(bytes / 1024));
    const isNearLimit = totalEntries >= PREVIEW_CACHE_WARN_ENTRIES || bytes >= PREVIEW_CACHE_WARN_BYTES;
    return { totalEntries, totalScopes, bytes, kb, isNearLimit };
  }

  function clearPreviewHiddenForScopeByMode(scopeKey, mode) {
    const list = getPreviewHiddenList(scopeKey);
    const next = list.filter((x) => {
      const m = (x.mode || 'hide') === 'fold' ? 'fold' : 'hide';
      return m !== mode;
    });
    if (next.length) state.previewHiddenMap.set(scopeKey, next);
    else state.previewHiddenMap.delete(scopeKey);
    scheduleSaveCache();
  }

  function clearAllPreviewCache() {
    state.previewHiddenMap.clear();
    previewCacheWarnedOnce = false;
    scheduleSaveCache();
  }

  function buildCompactSnippetMatcher(cleanText) {
    if (cleanText.length <= 160) {
      return { text: cleanText, textLen: cleanText.length, preview: cleanText.slice(0, 80) };
    }
    return {
      startAnchor: cleanText.slice(0, 48),
      endAnchor: cleanText.slice(-40),
      textLen: cleanText.length,
      preview: cleanText.slice(0, 80),
    };
  }

  function findSnippetSpanInText(source, item) {
    const s = String(source ?? '');
    if (!s || !item) return null;

    if (item.text) {
      const needle = String(item.text);
      const idx = s.indexOf(needle);
      if (idx !== -1) return { start: idx, end: idx + needle.length };
      const parts = needle.split(/\s+/).filter(Boolean).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      if (parts.length && parts.length <= 80) {
        const m = new RegExp(parts.join('\\s+')).exec(s);
        if (m) return { start: m.index, end: m.index + m[0].length };
      }
      return null;
    }

    if (item.startAnchor && item.endAnchor) {
      const sa = String(item.startAnchor);
      const ea = String(item.endAnchor);
      let startIdx = s.indexOf(sa);
      if (startIdx === -1) {
        const saTrim = sa.trim();
        if (saTrim) startIdx = s.indexOf(saTrim);
      }
      if (startIdx === -1) return null;

      const minEndStart = startIdx + Math.min(sa.length, 16);
      const targetLen = Number(item.textLen || 0);
      let bestEnd = -1;
      let bestDiff = Infinity;
      let pos = minEndStart;
      while (pos < s.length) {
        const hit = s.indexOf(ea, pos);
        if (hit === -1) break;
        const candEnd = hit + ea.length;
        const diff = targetLen > 0 ? Math.abs((candEnd - startIdx) - targetLen) : (candEnd - startIdx);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestEnd = candEnd;
        }
        pos = hit + 1;
      }
      if (bestEnd !== -1 && bestEnd > startIdx) {
        return { start: startIdx, end: bestEnd };
      }
    }
    return null;
  }

  function cleanFoldTitleText(firstLine) {
    const raw = String(firstLine || '').trim();
    const cleaned = raw.replace(/^[▼▾▸▶▷▽>·•\s]+/, '').trim();
    return (cleaned || raw || '已折叠内容').slice(0, 72);
  }

  function addPreviewHiddenSnippet(scopeKey, msgKey, msgLabel, text) {
    const clean = String(text ?? '').replace(/\r\n/g, '\n').trim();
    if (!scopeKey || !msgKey || !clean) return false;
    const list = getPreviewHiddenList(scopeKey).slice();
    const matcher = buildCompactSnippetMatcher(clean);
    const isDup = list.some((item) => {
      if ((item.mode || 'hide') !== 'hide' || item.wholeMsg || item.msgKey !== msgKey) return false;
      if (matcher.text && item.text) return item.text === matcher.text;
      return Boolean(matcher.startAnchor && item.startAnchor === matcher.startAnchor && item.endAnchor === matcher.endAnchor);
    });
    if (isDup) return false;

    list.push({
      id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      mode: 'hide',
      msgKey: String(msgKey),
      msgLabel: String(msgLabel || ''),
      ...matcher,
      createdAt: Date.now(),
    });
    state.previewHiddenMap.set(scopeKey, list);
    scheduleSaveCache();
    return true;
  }

  function addPreviewWholeMessageHide(scopeKey, msgKey, msgLabel, fullText) {
    if (!scopeKey || !msgKey) return false;
    const list = getPreviewHiddenList(scopeKey).slice();
    if (list.some((item) => (item.mode || 'hide') !== 'fold' && item.wholeMsg && item.msgKey === msgKey)) {
      return false;
    }
    const clean = String(fullText ?? '').replace(/\r\n/g, '\n').trim();
    list.push({
      id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      mode: 'hide',
      wholeMsg: true,
      msgKey: String(msgKey),
      msgLabel: String(msgLabel || ''),
      textLen: clean.length,
      preview: clean.slice(0, 80) || '整条气泡内容',
      createdAt: Date.now(),
    });
    state.previewHiddenMap.set(scopeKey, list);
    scheduleSaveCache();
    return true;
  }

  function restorePreviewMessageHiddenAll(scopeKey, msgKey) {
    if (!scopeKey || !msgKey) return false;
    const list = getPreviewHiddenList(scopeKey);
    const next = list.filter((x) => !(x.msgKey === msgKey && (x.mode || 'hide') !== 'fold'));
    if (next.length === list.length) return false;
    if (next.length) state.previewHiddenMap.set(scopeKey, next);
    else state.previewHiddenMap.delete(scopeKey);
    scheduleSaveCache();
    return true;
  }

  function addPreviewFoldSnippet(scopeKey, msgKey, msgLabel, text) {
    const clean = String(text ?? '').replace(/\r\n/g, '\n').trim();
    if (!scopeKey || !msgKey || !clean) return { ok: false, reason: 'empty' };
    const nlIdx = clean.indexOf('\n');
    if (nlIdx === -1) return { ok: false, reason: 'single-line' };
    const firstLine = clean.slice(0, nlIdx).trim();
    const restText = clean.slice(nlIdx + 1).trim();
    if (!firstLine || !restText) return { ok: false, reason: 'single-line' };

    const list = getPreviewHiddenList(scopeKey).slice();
    const matcher = buildCompactSnippetMatcher(clean);
    const isDup = list.some((item) => {
      if (item.mode !== 'fold' || item.msgKey !== msgKey) return false;
      if (matcher.text && item.text) return item.text === matcher.text;
      return Boolean(matcher.startAnchor && item.startAnchor === matcher.startAnchor && item.endAnchor === matcher.endAnchor);
    });
    if (isDup) return { ok: false, reason: 'dup' };

    const entryId = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    list.push({
      id: entryId,
      mode: 'fold',
      msgKey: String(msgKey),
      msgLabel: String(msgLabel || ''),
      title: cleanFoldTitleText(firstLine),
      ...matcher,
      createdAt: Date.now(),
    });
    state.previewHiddenMap.set(scopeKey, list);
    scheduleSaveCache();
    return { ok: true, id: entryId };
  }

  function removePreviewHiddenSnippet(scopeKey, entryId) {
    const list = getPreviewHiddenList(scopeKey);
    const next = list.filter((x) => x.id !== entryId);
    if (next.length) state.previewHiddenMap.set(scopeKey, next);
    else state.previewHiddenMap.delete(scopeKey);
    scheduleSaveCache();
  }

  function clearPreviewHiddenForScope(scopeKey) {
    state.previewHiddenMap.delete(scopeKey);
    scheduleSaveCache();
  }

  // 仅执行「隐藏」条目（不剔除折叠条目，确保纯净版 .txt 导出仍完整保留折叠文字）
  function applyPreviewHiddenToMessage(scopeKey, msgKey, text) {
    let s = String(text ?? '');
    if (!scopeKey || !msgKey) return { text: s, hiddenApplied: 0, wholeHidden: false };
    const items = getPreviewHiddenList(scopeKey).filter((x) => x.msgKey === msgKey && (x.mode || 'hide') !== 'fold');
    if (!items.length) return { text: s, hiddenApplied: 0, wholeHidden: false };
    if (items.some((x) => x.wholeMsg)) {
      return { text: '', hiddenApplied: items.length, wholeHidden: true };
    }
    if (!s) return { text: s, hiddenApplied: 0, wholeHidden: false };

    let applied = 0;
    for (const item of items) {
      const span = findSnippetSpanInText(s, item);
      if (span) {
        s = s.slice(0, span.start) + s.slice(span.end);
        applied++;
      }
    }
    if (applied > 0) {
      s = s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    }
    return { text: s, hiddenApplied: applied, wholeHidden: false };
  }

  // 仅用于阅读模式排版：将「折叠」条目切分为保留首行标题 + 可展开正文的段落数组
  function buildFoldedSegmentsForMessage(scopeKey, msgKey, text) {
    const s = String(text ?? '');
    if (!s || !scopeKey || !msgKey) return [{ type: 'text', text: s }];
    const foldItems = getPreviewHiddenList(scopeKey).filter((x) => x.msgKey === msgKey && x.mode === 'fold');
    if (!foldItems.length) return [{ type: 'text', text: s }];

    const spans = [];
    for (const item of foldItems) {
      const sp = findSnippetSpanInText(s, item);
      if (!sp || sp.end <= sp.start) continue;
      const chunk = s.slice(sp.start, sp.end);
      const nlIdx = chunk.indexOf('\n');
      if (nlIdx === -1) continue;
      const titleLine = item.title || cleanFoldTitleText(chunk.slice(0, nlIdx));
      const bodyText = chunk.slice(nlIdx + 1).replace(/^\n+/, '').replace(/\n+$/, '');
      if (!bodyText) continue;
      spans.push({ id: item.id || '', start: sp.start, end: sp.end, title: titleLine, body: bodyText });
    }
    if (!spans.length) return [{ type: 'text', text: s }];

    spans.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
    const segments = [];
    let cursor = 0;
    for (const sp of spans) {
      if (sp.start < cursor) continue;
      if (sp.start > cursor) {
        segments.push({ type: 'text', text: s.slice(cursor, sp.start) });
      }
      segments.push({ type: 'fold', id: sp.id, title: sp.title, body: sp.body });
      cursor = sp.end;
    }
    if (cursor < s.length) {
      segments.push({ type: 'text', text: s.slice(cursor) });
    }
    const compact = [];
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (seg.type !== 'text') {
        compact.push(seg);
        continue;
      }
      let txt = seg.text;
      const prevFold = i > 0 && segments[i - 1].type === 'fold';
      const nextFold = i < segments.length - 1 && segments[i + 1].type === 'fold';
      if (prevFold) txt = txt.replace(/^[ \t]*\n+/, '');
      if (nextFold) txt = txt.replace(/\n+[ \t]*$/, '');
      if (!txt.trim()) continue;
      compact.push({ type: 'text', text: txt });
    }
    return compact.length ? compact : [{ type: 'text', text: s }];
  }

  function getFavUnchattedList() {
    return state.roles.filter((r) => {
      if (!r.isFav || isRoleInvalid(r) || r.hasChatHistory) return false;
      return true;
    });
  }

  async function recheckFavUnchatted() {
    if (state.recheckingUnchatted || state.silentRunning) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }

    state.recheckingUnchatted = true;
    state.recheckStopRequested = false;
    renderAll();

    try {
      setStatus('复查第 1 步：拉取最新会话列表核对聊天记录...');
      const chattedRows = await fetchSessionList('false', '聊过列表');
      const chattedIds = new Map(chattedRows.map((x) => [x.id, x]));

      let markedChatted = 0;
      for (const r of state.roles) {
        const hit = chattedIds.get(r.id);
        if (hit && (hit.lastSessionId || hit.hasChatHistory)) {
          if (!r.hasChatHistory) markedChatted++;
          r.hasChatHistory = true;
          if (hit.lastSessionId) r.lastSessionId = hit.lastSessionId;
        }
      }

      const candidates = getFavUnchattedList();
      let markedInvalid = 0;
      let markedUnfav = 0;
      let verifiedOk = 0;

      setStatus(`复查第 2 步：逐张校验 ${candidates.length} 张收藏未聊卡的状态与存档...`);
      for (let i = 0; i < candidates.length; i++) {
        if (state.recheckStopRequested) break;
        const r = candidates[i];
        setProgress(`复查收藏未聊 (${i + 1}/${candidates.length})`, Math.round(((i + 1) / Math.max(1, candidates.length)) * 100));
        setStatus(`复查 ${i + 1}/${candidates.length} · ${r.name}`);

        try {
          const data = await apiRequest(`/api/characters/get?id=${encodeURIComponent(r.id)}`);
          const d = data?.data || data?.character || data;
          const fav = extractFavoriteState(d);
          if (fav === false) {
            r.isFav = false;
            r.favoriteKnown = true;
            markedUnfav++;
            continue;
          }
          const tags = extractTagsFromAny(d);
          if (tags.length) r.tags = extractTagsFromAny({ tags: [...(r.tags || []), ...tags] });
          r.linkStatus = 'active';
          r.detailScanned = true;

          try {
            const archives = await requestArchives(r.id);
            if (archives && archives.length > 0) {
              r.hasChatHistory = true;
              const sid = realSessionId(archives[0]?.sourceSessionId || archives[0]?.sessionId);
              if (sid) r.lastSessionId = sid;
              markedChatted++;
              continue;
            }
          } catch (_) {}

          verifiedOk++;
        } catch (err) {
          const kind = classifyDetailError(err);
          if (kind === 'deleted') {
            r.linkStatus = 'deleted';
            r.detailScanned = true;
            markedInvalid++;
          } else if (kind === 'expired') {
            r.linkStatus = 'expired';
            r.detailScanned = true;
            markedInvalid++;
          } else if (kind === 'ratelimit') {
            setStatus('请求较快，等待 5 秒后继续...', 'warn');
            await sleep(5000);
            i--;
            continue;
          }
        }
        if (i % 5 === 0 || i === candidates.length - 1) {
          renderMainList();
        }
        await sleep(180);
      }

      await saveCacheNow();
      const summary = `复查完成：确认未聊 ${verifiedOk} 张，筛出已聊 ${markedChatted} 张，失效/已删 ${markedInvalid} 张${markedUnfav ? `，已取消收藏 ${markedUnfav} 张` : ''}`;
      setStatus(summary, 'ok');
      showToast(summary, 'ok');
    } catch (err) {
      setStatus(`复查失败：${err?.message || err}`, 'err');
      showToast(`复查失败：${err?.message || err}`, 'err');
    } finally {
      state.recheckingUnchatted = false;
      state.recheckStopRequested = false;
      renderAll();
    }
  }

  async function runSilentGreetBatch() {
    if (state.silentRunning || state.recheckingUnchatted) return;
    const msg = String(state.silentMessage || 'hi').trim() || 'hi';
    const visibleTargets = getFavUnchattedList().filter((r) => state.selectedRoleIds.has(r.id));
    if (!visibleTargets.length) {
      showToast('请先在「收藏未聊」中勾选要发送的角色', 'warn');
      return;
    }

    const ok = W.confirm(
      `即将使用 ${MUMU_MODEL.name} 模型（静默接口），向已勾选的 ${visibleTargets.length} 张「收藏未聊」角色发送：\n\n「${msg.slice(0, 120)}」\n\n` +
      `· 不会跳转页面，后台逐张静默发送\n· 随机间隔 ${state.silentDelayMin}~${state.silentDelayMax} 秒\n· 随时可点击停止\n\n确认开始吗？`
    );
    if (!ok) return;

    state.silentRunning = true;
    state.silentStopRequested = false;
    await saveCacheNow();
    renderAll();

    let success = 0;
    let fail = 0;
    let firstErr = '';

    try {
      for (let i = 0; i < visibleTargets.length; i++) {
        if (state.silentStopRequested) break;
        const r = visibleTargets[i];
        setProgress(`静默打招呼 (${i + 1}/${visibleTargets.length})`, Math.round(((i + 1) / visibleTargets.length) * 100));
        setStatus(`正在使用 ${MUMU_MODEL.name} 发送 (${i + 1}/${visibleTargets.length})：${r.name}`);

        try {
          await sendSilentMessage(r, msg);
          state.selectedRoleIds.delete(r.id);
          success++;
          scheduleSaveCache();
        } catch (err) {
          fail++;
          const reason = String(err?.message || err);
          if (!firstErr) firstErr = `${r.name}：${reason}`;
          if (i === 0) {
            setStatus(`首张发送失败，已自动停止：${reason}`, 'err');
            showToast(`首张发送失败：${reason}`, 'err');
            break;
          }
          if (/429|频繁|限流/i.test(reason)) {
            setStatus('请求较快，等待 8 秒后继续...', 'warn');
            await sleep(8000);
          }
        }

        renderMainList();

        if (i < visibleTargets.length - 1 && !state.silentStopRequested) {
          const minMs = Math.max(500, Math.round(Number(state.silentDelayMin) * 1000));
          const maxMs = Math.max(minMs, Math.round(Number(state.silentDelayMax) * 1000));
          await jitterSleep(minMs, maxMs);
        }
      }

      await saveCacheNow();
      const stopped = state.silentStopRequested;
      const tip = `${stopped ? '已停止' : '静默打招呼完成'}：成功 ${success} 张，失败 ${fail} 张${firstErr ? `（${firstErr}）` : ''}`;
      setStatus(tip, fail ? 'warn' : 'ok');
      showToast(tip, fail ? 'warn' : 'ok');
    } finally {
      state.silentRunning = false;
      state.silentStopRequested = false;
      renderAll();
    }
  }



  // 复查已失效卡片是否恢复（分享链接可能因平台规则或作者恢复重新可访问）
  async function recheckInvalidCards() {
    if (state.recheckingInvalid || state.scanning || state.quickArchiveBusy) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }

    const targets = state.roles.filter((r) => {
      if (state.invalidSubFilter === 'expired') return r.linkStatus === 'expired';
      if (state.invalidSubFilter === 'deleted') return r.linkStatus === 'deleted';
      return isRoleInvalid(r);
    });
    if (!targets.length) {
      showToast('当前分类下没有需要复查的失效卡', 'warn');
      return;
    }

    state.recheckingInvalid = true;
    renderControls();
    let recovered = 0;
    let stillExpired = 0;
    let stillDeleted = 0;

    try {
      for (let i = 0; i < targets.length; i++) {
        const r = targets[i];
        setProgress(`复查失效卡 (${i + 1}/${targets.length})`, Math.round(((i + 1) / targets.length) * 100));
        setStatus(`正在复查 (${i + 1}/${targets.length})：${r.name}`);
        try {
          const data = await apiRequest(`/api/characters/get?id=${encodeURIComponent(r.id)}`);
          const d = data?.data || data?.character || data;
          const looksValid = Boolean(d && typeof d === 'object' && !Array.isArray(d) && (d.id || d.characterId || d.name || d.characterName || d.creatorId));
          const statusStr = String(d?.status ?? d?.state ?? '').toLowerCase();
          const explicitlyDeleted = d?.isDeleted === true || d?.deleted === true || d?.isAvailable === false ||
            /^(deleted|removed|offline|disabled|已删除|已下架)$/.test(statusStr);
          if (looksValid && !explicitlyDeleted) {
            r.linkStatus = 'active';
            r.detailError = '';
            const vis = extractVisibility(d);
            if (vis !== '未知') r.visibility = vis;
            const tags = extractTagsFromAny(d);
            if (tags.length) r.tags = extractTagsFromAny({ tags: [...(r.tags || []), ...tags] });
            const nameFromDetail = String(d.name || d.characterName || '').trim();
            if (nameFromDetail) r.name = nameFromDetail;
            recovered++;
          } else {
            r.linkStatus = 'deleted';
            stillDeleted++;
          }
          r.detailScanned = true;
          r.checkedAt = Date.now();
        } catch (err) {
          const kind = classifyDetailError(err);
          if (kind === 'expired') {
            r.linkStatus = 'expired';
            r.detailError = '分享已失效 / 503';
            stillExpired++;
          } else if (kind === 'deleted') {
            r.linkStatus = 'deleted';
            r.detailError = '';
            stillDeleted++;
          } else if (kind === 'ratelimit') {
            setStatus('请求较快，等待 5 秒后继续...', 'warn');
            await sleep(5000);
            i--;
            continue;
          }
        }
        if (i % 5 === 0 || i === targets.length - 1) {
          renderStats();
          renderMainList();
        }
        await sleep(160);
      }

      await saveCacheNow();
      const summary = `复查完成：恢复正常 ${recovered} 张，仍分享失效 ${stillExpired} 张，仍已删除/下架 ${stillDeleted} 张`;
      setStatus(summary, recovered ? 'ok' : 'info');
      showToast(summary, recovered ? 'ok' : 'warn');
    } catch (err) {
      setStatus(`复查失败：${err?.message || err}`, 'err');
      showToast(`复查失败：${err?.message || err}`, 'err');
    } finally {
      state.recheckingInvalid = false;
      renderAll();
    }
  }

  // 一键归入「有效卡」或「链接已失效」收藏夹（只加不删，绝不取消任何已有收藏）
  async function quickArchiveByStatus(mode) {
    if (state.quickArchiveBusy || state.scanning) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }

    const isGood = mode === 'active';
    const folderName = isGood ? '有效卡' : '链接已失效';
    const targets = isGood
      ? state.roles.filter((r) => r.linkStatus === 'active')
      : (state.invalidSubFilter === 'deleted'
        ? state.roles.filter((r) => r.linkStatus === 'deleted')
        : state.roles.filter((r) => r.linkStatus === 'expired'));

    if (!targets.length) {
      showToast(isGood ? '当前没有已确认的有效卡，请先扫描全部角色' : '当前没有失效卡', 'warn');
      return;
    }

    const needFollow = targets.filter((r) => !r.isFav);
    const confirmText = isGood
      ? `将把 ${targets.length} 个有效角色加入「${folderName}」收藏夹（其中 ${needFollow.length} 个未收藏的将先收藏，收藏夹不存在时自动新建）。\n\n确认继续？`
      : `将把 ${targets.length} 个分享失效角色加入「${folderName}」收藏夹（保留原收藏，收藏夹不存在时自动新建，无法写入的会自动跳过）。\n\n确认继续？`;

    if (!W.confirm(confirmText)) return;

    state.quickArchiveBusy = true;
    renderAll();

    try {
      let followOk = 0;
      const readyIds = [];

      if (isGood && needFollow.length) {
        setStatus(`正在先收藏 ${needFollow.length} 张未收藏的有效卡...`);
        for (let i = 0; i < needFollow.length; i++) {
          const r = needFollow[i];
          setProgress(`自动收藏 (${i + 1}/${needFollow.length})`, Math.round(((i + 1) / needFollow.length) * 50));
          try {
            await requestFollowCharacter(r.id, true);
            r.isFav = true;
            r.favoriteKnown = true;
            followOk++;
          } catch (err) {
            if (classifyDetailError(err) === 'ratelimit') {
              setStatus('请求较快，等待 6 秒后继续...', 'warn');
              await sleep(6000);
            }
          }
          await jitterSleep(700, 1100);
        }
      }

      for (const r of targets) {
        if (isGood ? r.isFav : true) readyIds.push(r.id);
      }

      if (!readyIds.length) {
        showToast('没有可加入收藏夹的角色', 'warn');
        return;
      }

      setStatus(`正在查找或创建「${folderName}」收藏夹...`);
      const folders = await requestFavoriteFolders();
      state.orgFolders = folders;
      let folder = folders.find((f) => String(f.name || '').trim() === folderName);
      if (!folder) {
        const created = await createFavoriteFolder(folderName);
        folder = { id: created.id, name: folderName, characterCnt: 0 };
        state.orgFolders.unshift(folder);
      }

      setStatus(`正在将 ${readyIds.length} 个角色加入「${folderName}」...`);
      const res = await addCharsToFolderBatch(
        folder.id,
        readyIds,
        (done, total) => setProgress(`加入「${folderName}」(${done}/${total})`, 50 + Math.round((done / total) * 50))
      );

      await saveCacheNow();
      const summary = `完成「${folderName}」：新加入 ${res.added} 张${res.skipped ? `，已在收藏夹内跳过 ${res.skipped} 张` : ''}${followOk ? `，新收藏 ${followOk} 张` : ''}${res.failed ? `，无法写入 ${res.failed} 张` : ''}`;
      setStatus(summary, res.failed ? 'warn' : 'ok');
      showToast(summary, res.failed ? 'warn' : 'ok');
    } catch (err) {
      setStatus(`一键归档失败：${err?.message || err}`, 'err');
      showToast(`一键归档失败：${err?.message || err}`, 'err');
    } finally {
      state.quickArchiveBusy = false;
      renderAll();
    }
  }

  // ══════════════════════════════════════════════════════
  // 10. 收藏整理：按作者整理（按 UID 区分同名）与按作者 UID 查询
  // ══════════════════════════════════════════════════════
  async function refreshOrgFolders(silent = false) {
    try {
      const folders = await requestFavoriteFolders();
      state.orgFolders = folders;
      if (!silent) showToast(`已刷新 ${folders.length} 个收藏夹`, 'ok');
    } catch (err) {
      if (!silent) showToast(`读取收藏夹失败：${err?.message || err}`, 'err');
    }
  }

  async function scanAuthorsForOrganize() {
    if (state.orgBusy) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }

    state.orgBusy = true;
    renderAll();

    try {
      setStatus('正在拉取已收藏列表与收藏夹...');
      setProgress('扫描作者列表', 10);

      const [favRows, folders] = await Promise.all([
        fetchSessionList('true', '收藏列表'),
        requestFavoriteFolders(),
      ]);
      state.orgFolders = folders;

      // 合并本地已知的 authorId / authorName，减少重复请求
      const knownMap = new Map(state.roles.map((r) => [r.id, r]));
      let targetChars = favRows.map((r) => {
        const known = knownMap.get(r.id);
        return known ? mergeRoleItem(known, r) : r;
      });

      if (!targetChars.length) {
        state.orgAuthorGroups = [];
        state.orgSelectedAuthorKey = '';
        state.orgPickSelectedCardIds.clear();
        const msg = '没有已收藏的角色卡';
        setStatus(msg, 'ok');
        showToast(msg, 'ok');
        return;
      }

      // 仅对缺少 authorId 或 authorName 的卡请求详情补全
      const needDetail = targetChars.filter((c) => !c.authorId);
      for (let i = 0; i < needDetail.length; i++) {
        const c = needDetail[i];
        setStatus(`补全卡作者信息 (${i + 1}/${needDetail.length})：${c.name}`);
        setProgress('识别作者 UID', 50 + Math.round(((i + 1) / needDetail.length) * 35));
        try {
          const data = await apiRequest(`/api/characters/get?id=${encodeURIComponent(c.id)}`);
          const d = data?.data || data?.character || data;
          const auth = extractAuthorInfo(d);
          if (auth.authorId) c.authorId = auth.authorId;
          if (auth.authorName && auth.authorName !== c.name) c.authorName = auth.authorName;
          const tags = extractTagsFromAny(d);
          if (tags.length) c.tags = extractTagsFromAny({ tags: [...(c.tags || []), ...tags] });
          c.linkStatus = 'active';
          c.detailScanned = true;
          // 回写到全局角色缓存
          const globalHit = knownMap.get(c.id);
          if (globalHit) {
            if (c.authorId) globalHit.authorId = c.authorId;
            if (c.authorName) globalHit.authorName = c.authorName;
          }
        } catch (_) {}
        await sleep(140);
      }

      // 补全缺失的作者名
      const missingAuthorIds = [...new Set(targetChars.filter((c) => c.authorId && !c.authorName).map((c) => c.authorId))];
      for (let i = 0; i < missingAuthorIds.length; i++) {
        const aid = missingAuthorIds[i];
        setStatus(`查询作者昵称 (${i + 1}/${missingAuthorIds.length})...`);
        setProgress('查询作者名称', 85 + Math.round(((i + 1) / Math.max(1, missingAuthorIds.length)) * 15));
        const name = await resolveAuthorName(aid);
        if (name) {
          targetChars.forEach((c) => {
            if (c.authorId === aid && !c.authorName) c.authorName = name;
          });
          state.roles.forEach((r) => {
            if (r.authorId === aid && !r.authorName) r.authorName = name;
          });
        }
        await sleep(100);
      }

      // 严格按 authorId (UID) 分组，彻底区分同名作者
      const groupMap = new Map();
      for (const c of targetChars) {
        const key = c.authorId ? c.authorId : '__unknown__';
        if (!groupMap.has(key)) {
          groupMap.set(key, {
            key,
            authorId: c.authorId || '',
            authorName: c.authorName || (c.authorId ? `未命名作者` : '无法获取作者'),
            isDupName: false,
            chars: [],
          });
        }
        const g = groupMap.get(key);
        if (c.authorName && (g.authorName === '未命名作者' || g.authorName === '无法获取作者')) {
          g.authorName = c.authorName;
        }
        g.chars.push(c);
      }

      // 统计同名作者数量，方便在下拉框高亮标注
      const nameCount = new Map();
      for (const g of groupMap.values()) {
        if (!g.authorId) continue;
        nameCount.set(g.authorName, (nameCount.get(g.authorName) || 0) + 1);
      }
      for (const g of groupMap.values()) {
        g.isDupName = Boolean(g.authorId && (nameCount.get(g.authorName) || 0) > 1);
      }

      const sortedGroups = [...groupMap.values()].sort((a, b) => b.chars.length - a.chars.length);
      state.orgAuthorGroups = sortedGroups;

      // 保留或默认清空选中状态
      if (!sortedGroups.some((g) => g.key === state.orgSelectedAuthorKey)) {
        state.orgSelectedAuthorKey = '';
        state.orgPickSelectedCardIds.clear();
      } else {
        const activeGroup = sortedGroups.find((g) => g.key === state.orgSelectedAuthorKey);
        state.orgPickSelectedCardIds = new Set((activeGroup?.chars || []).map((c) => c.id));
      }

      await saveCacheNow();
      const dupAuthorGroups = sortedGroups.filter((g) => g.isDupName).length;
      setProgress('扫描作者完成', 100);
      setStatus(
        `已识别 ${sortedGroups.length} 位作者（按 UID 独立区分${dupAuthorGroups ? `，其中发现 ${dupAuthorGroups} 个同名作者组` : ''}），共 ${targetChars.length} 张卡`,
        'ok'
      );
      showToast(`扫描完成：共 ${sortedGroups.length} 位作者`, 'ok');
    } catch (err) {
      setStatus(`扫描作者失败：${err?.message || err}`, 'err');
      showToast(`扫描作者失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
      renderAll();
    }
  }

  async function executePickAuthorAddToFolder() {
    if (state.orgBusy) return;
    const group = state.orgAuthorGroups.find((g) => g.key === state.orgSelectedAuthorKey);
    if (!group) {
      showToast('请先选择一位作者', 'warn');
      return;
    }
    const selectedCards = group.chars.filter((c) => state.orgPickSelectedCardIds.has(c.id));
    if (!selectedCards.length) {
      showToast('请至少勾选 1 张要加入收藏夹的角色卡', 'warn');
      return;
    }

    let targetVal = state.orgPickTargetFolderId;
    if (!targetVal) {
      showToast('请先选择目标收藏夹（或选择新建收藏夹）', 'warn');
      return;
    }

    let folderId = targetVal;
    let folderName = '';
    let needCreate = false;

    if (targetVal === '__new__') {
      const cleanName = getAuthorCleanName(group.authorId, group.authorName);
      const hasRemarkOrKnown = Boolean(
        getAuthorRemark(group.authorId) ||
        (group.authorId && state.cloudKnownNames?.authors?.[group.authorId])
      );
      const defaultName = cleanName
        ? ((!hasRemarkOrKnown && group.isDupName && group.authorId) ? `${cleanName}_${group.authorId.slice(0, 6)}` : cleanName)
        : (group.authorId ? `作者_${group.authorId.slice(0, 6)}` : '新建收藏夹');
      const input = W.prompt('请输入新收藏夹名称：', defaultName);
      if (input === null) return;
      folderName = input.trim();
      if (!folderName) {
        showToast('收藏夹名称不能为空', 'warn');
        return;
      }
      needCreate = true;
    } else {
      const f = state.orgFolders.find((x) => String(x.id) === String(targetVal));
      folderName = f ? f.name : `收藏夹 ${targetVal}`;
    }

    const uidTip = group.authorId ? ` [UID:${group.authorId.slice(0, 8)}]` : '';
    const ok = W.confirm(
      `确认将作者「${getAuthorDisplayName(group.authorId, group.authorName)}」${uidTip} 的 ${selectedCards.length} 张角色卡加入${needCreate ? `新建收藏夹「${folderName}」` : `收藏夹「${folderName}」`}吗？`
    );
    if (!ok) return;

    state.orgBusy = true;
    renderAll();
    try {
      if (needCreate) {
        setStatus(`正在新建收藏夹「${folderName}」...`);
        const created = await createFavoriteFolder(folderName);
        folderId = String(created.id);
        state.orgFolders.unshift({ id: created.id, name: folderName, characterCnt: 0 });
        state.orgPickTargetFolderId = folderId;
      }

      setStatus(`正在将 ${selectedCards.length} 张卡加入「${folderName}」...`);
      const res = await addCharsToFolderBatch(
        folderId,
        selectedCards.map((c) => c.id),
        (done, total) => setProgress(`加入收藏夹进度 (${done}/${total})`, Math.round((done / total) * 100))
      );

      await refreshOrgFolders(true);
      const summary = `已加入「${folderName}」：新增 ${res.added} 张${res.skipped ? `，已在收藏夹内跳过 ${res.skipped} 张` : ''}${res.failed ? `，失败 ${res.failed} 张` : ''}`;
      setStatus(summary, res.failed ? 'warn' : 'ok');
      showToast(summary, res.failed ? 'warn' : 'ok');
    } catch (err) {
      setStatus(`加入收藏夹失败：${err?.message || err}`, 'err');
      showToast(`加入收藏夹失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
      renderAll();
    }
  }

  async function lookupAuthorByUid(uidOverride = '') {
    const cid = String(uidOverride || state.orgUidInput || '').trim();
    if (!cid) {
      showToast('请输入或粘贴作者 UID', 'warn');
      return;
    }
    state.orgUidInput = cid;
    if (state.orgBusy) return;

    state.orgBusy = true;
    renderAll();
    try {
      setStatus(`正在查询作者 UID：${cid.slice(0, 12)}...`);
      setProgress('按 UID 查询', 25);

      const [rawCards, favList, chatList, authorName, folders] = await Promise.all([
        requestCreatorPublicCards(cid),
        fetchSessionList('true', '收藏列表'),
        fetchSessionList('false', '聊过列表'),
        resolveAuthorName(cid),
        state.orgFolders.length ? Promise.resolve(state.orgFolders) : requestFavoriteFolders(),
      ]);

      state.orgFolders = folders;
      const favSet = new Set(favList.map((x) => x.id));
      const chatSet = new Set(chatList.map((x) => x.id));

      const cards = rawCards.map((raw) => {
        const norm = normalizeRoleItem(raw);
        if (!norm) return null;
        return {
          ...norm,
          isFollowed: favSet.has(norm.id),
          isChatted: chatSet.has(norm.id),
        };
      }).filter(Boolean);

      state.orgUidAuthorName = authorName || (cards[0]?.authorName) || '未知作者';
      state.orgUidCards = cards;

      const favN = cards.filter((c) => c.isFollowed).length;
      const chatOnlyN = cards.filter((c) => c.isChatted && !c.isFollowed).length;

      // 默认全选全部公开角色，默认仅收藏不加入收藏夹
      state.orgUidSelectedIds = new Set(cards.map((c) => c.id));
      state.orgUidTargetFolderId = '';

      setProgress('查询完成', 100);
      setStatus(`找到作者「${state.orgUidAuthorName}」共 ${cards.length} 张公开卡（已收藏 ${favN}，聊过未藏 ${chatOnlyN}）`, 'ok');
      showToast(`查到 ${cards.length} 张公开卡`, 'ok');
    } catch (err) {
      state.orgUidCards = [];
      state.orgUidSelectedIds.clear();
      setStatus(`按 UID 查找失败：${err?.message || err}`, 'err');
      showToast(`查找失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
      renderAll();
    }
  }

  function getVisibleUidCards() {
    return state.orgUidCards;
  }

  function extractRoleIdFromInput(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const m = s.match(/[?&](?:roleId|characterId|id)=([0-9a-f-]{8,})/i);
    if (m && m[1]) return m[1].trim();
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return s;
    return '';
  }

  function getSingleSearchMatches() {
    const q = String(state.orgSingleQuery || '').trim();
    const directId = extractRoleIdFromInput(q);
    const map = new Map();
    for (const r of state.orgSingleRemoteResults) {
      if (!q || (directId && r.id === directId) || matchesSearch(r, q)) {
        map.set(r.id, r);
      }
    }
    if (q) {
      for (const r of state.roles) {
        if (matchesSearch(r, q) && !map.has(r.id)) map.set(r.id, r);
      }
      for (const r of state.pageRoles) {
        if (matchesSearch(r, q) && !map.has(r.id)) map.set(r.id, r);
      }
    } else {
      for (const r of state.roles.slice(0, 30)) {
        if (!map.has(r.id)) map.set(r.id, r);
      }
    }
    return [...map.values()];
  }

  async function lookupSingleCardByIdOrUrl() {
    const raw = String(state.orgSingleQuery || '').trim();
    const cid = extractRoleIdFromInput(raw);
    if (!cid) {
      showToast('请输入关键词搜索，或粘贴角色链接 / 角色ID 进行查询', 'warn');
      return;
    }
    if (state.orgBusy) return;
    state.orgBusy = true;
    renderAll();
    try {
      setStatus(`正在查询角色 ID：${cid.slice(0, 12)}...`);
      const data = await apiRequest(`/api/characters/get?id=${encodeURIComponent(cid)}`);
      const d = data?.data || data?.character || data;
      const norm = normalizeRoleItem(d, { id: cid });
      if (!norm) throw new Error('未返回有效角色信息');
      if (!norm.authorName && norm.authorId) {
        const an = await resolveAuthorName(norm.authorId);
        if (an) norm.authorName = an;
      }
      norm.linkStatus = 'active';
      norm.detailScanned = true;
      state.orgSingleRemoteResults = [norm, ...state.orgSingleRemoteResults.filter((x) => x.id !== norm.id)];
      state.orgSingleSelectedIds.add(norm.id);
      if (!state.orgFolders.length) await refreshOrgFolders(true);
      setStatus(`已查到角色「${norm.name}」并自动勾选`, 'ok');
      showToast(`已查到「${norm.name}」`, 'ok');
    } catch (err) {
      setStatus(`角色查询失败：${err?.message || err}`, 'err');
      showToast(`角色查询失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
      renderAll();
    }
  }

  async function executeSingleCardsAddToFolder() {
    if (state.orgBusy) return;
    const pool = getSingleSearchMatches();
    const targets = pool.filter((c) => state.orgSingleSelectedIds.has(c.id));
    if (!targets.length) {
      showToast('请先搜索并勾选至少 1 张角色卡', 'warn');
      return;
    }
    let targetVal = state.orgSingleTargetFolderId;
    if (!targetVal) {
      showToast('请先选择目标收藏夹（或选择新建收藏夹）', 'warn');
      return;
    }

    let folderId = targetVal;
    let folderName = '';
    let needCreate = false;

    if (targetVal === '__new__') {
      const input = W.prompt('请输入新收藏夹名称：', getAuthorCleanName(targets[0]?.authorId, targets[0]?.authorName) || '新建收藏夹');
      if (input === null) return;
      folderName = input.trim();
      if (!folderName) {
        showToast('收藏夹名称不能为空', 'warn');
        return;
      }
      needCreate = true;
    } else {
      const f = state.orgFolders.find((x) => String(x.id) === String(targetVal));
      folderName = f ? f.name : `收藏夹 ${targetVal}`;
    }

    const needFollow = targets.filter((c) => !(c.favoriteKnown && c.isFav));
    const ok = W.confirm(
      `确认将选中的 ${targets.length} 个角色加入${needCreate ? `新建收藏夹「${folderName}」` : `「${folderName}」`}吗？\n未收藏的 ${needFollow.length} 个将先自动收藏，收藏夹内已有的会自动跳过。`
    );
    if (!ok) return;

    state.orgBusy = true;
    renderAll();
    try {
      if (needCreate) {
        setStatus(`正在新建收藏夹「${folderName}」...`);
        const created = await createFavoriteFolder(folderName);
        folderId = String(created.id);
        state.orgFolders.unshift({ id: created.id, name: folderName, characterCnt: 0 });
        state.orgSingleTargetFolderId = folderId;
      }

      let followOk = 0;
      const readyIds = [];
      for (let i = 0; i < targets.length; i++) {
        const c = targets[i];
        if (c.favoriteKnown && c.isFav) {
          readyIds.push(c.id);
          continue;
        }
        setStatus(`先收藏 (${i + 1}/${targets.length})：${c.name}`);
        try {
          await requestFollowCharacter(c.id, true);
          c.isFav = true;
          c.favoriteKnown = true;
          const hit = state.roles.find((x) => x.id === c.id);
          if (hit) { hit.isFav = true; hit.favoriteKnown = true; }
          followOk++;
          readyIds.push(c.id);
        } catch (_) {}
        await jitterSleep(600, 1000);
      }

      setStatus(`正在加入「${folderName}」...`);
      const res = await addCharsToFolderBatch(
        folderId,
        readyIds,
        (done, total) => setProgress(`加入收藏夹 (${done}/${total})`, Math.round((done / total) * 100))
      );
      await refreshOrgFolders(true);
      await saveCacheNow();
      const summary = `已加入「${folderName}」：新增 ${res.added} 张${res.skipped ? `，收藏夹内已有跳过 ${res.skipped} 张` : ''}${followOk ? `，新收藏 ${followOk} 张` : ''}`;
      setStatus(summary, res.failed ? 'warn' : 'ok');
      showToast(summary, res.failed ? 'warn' : 'ok');
    } catch (err) {
      setStatus(`加入收藏夹失败：${err?.message || err}`, 'err');
      showToast(`加入收藏夹失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
      renderAll();
    }
  }


  async function loadFolderManagerData() {
    if (state.folderMgrLoading) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }
    state.folderMgrLoading = true;
    state.folderMgrLoadedOnce = true;
    renderFolderMgrListOnly();
    try {
      setStatus('正在读取收藏夹列表...');
      const folders = await requestFavoriteFolders();
      state.orgFolders = folders;
      state.folderMgrMembers = new Map();
      renderFolderMgrListOnly();

      let cursor = 0;
      let done = 0;
      const total = folders.length;
      const worker = async () => {
        while (cursor < total) {
          const f = folders[cursor++];
          const fid = String(f.id);
          try {
            const rawItems = await requestFolderCharacterItems(f.id);
            const chars = rawItems.map((item) => {
              const id = String(item?.characterId ?? item?.character?.id ?? item?.id ?? '').trim();
              const name = String(item?.characterName ?? item?.name ?? item?.character?.name ?? '未命名角色').trim() || '未命名角色';
              return id ? { id, name } : null;
            }).filter(Boolean);
            state.folderMgrMembers.set(fid, chars);
          } catch (e) {
            state.folderMgrMembers.set(fid, { error: String(e?.message || e) });
          }
          done++;
          setProgress(`读取收藏夹内容 (${done}/${total})`, Math.round((done / Math.max(1, total)) * 100));
          renderFolderMgrListOnly();
          await sleep(60);
        }
      };
      await Promise.all([worker(), worker(), worker()]);
      setStatus(`收藏夹读取完成：共 ${folders.length} 个收藏夹`, 'ok');
    } catch (err) {
      setStatus(`读取收藏夹失败：${err?.message || err}`, 'err');
      showToast(`读取收藏夹失败：${err?.message || err}`, 'err');
    } finally {
      state.folderMgrLoading = false;
      renderFolderMgrListOnly();
    }
  }

  async function createFolderFromManager() {
    if (state.orgBusy) return;
    const name = String(state.folderMgrNewName || '').trim();
    if (!name) {
      showToast('请先输入新收藏夹名称', 'warn');
      return;
    }
    if (state.orgFolders.some((f) => String(f.name || '').trim() === name)) {
      showToast(`已存在同名收藏夹「${name}」`, 'warn');
      return;
    }
    state.orgBusy = true;
    try {
      setStatus(`正在新增收藏夹「${name}」...`);
      const created = await createFavoriteFolder(name);
      const newFolder = { id: created.id, name, characterCnt: 0 };
      state.orgFolders.unshift(newFolder);
      state.folderMgrMembers.set(String(created.id), []);
      state.folderMgrNewName = '';
      const inputEl = listEl?.querySelector('#fm-new-name');
      if (inputEl) inputEl.value = '';
      setStatus(`已新增收藏夹「${name}」`, 'ok');
      showToast(`已新增收藏夹「${name}」`, 'ok');
      renderFolderMgrListOnly();
    } catch (err) {
      setStatus(`新增收藏夹失败：${err?.message || err}`, 'err');
      showToast(`新增失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
    }
  }

  async function deleteFolderFromManager(folder) {
    if (!folder || state.orgBusy) return;
    const fid = String(folder.id);
    const label = String(folder.name || `收藏夹 ${fid}`);
    const members = state.folderMgrMembers.get(fid);
    const count = Array.isArray(members) ? members.length : (folder.characterCnt ?? null);

    if (!W.confirm(
      `确认删除收藏夹「${label}」吗？${count !== null ? `（内含 ${count} 个角色）` : ''}\n仅删除收藏夹分组，不会取消角色收藏；删除后无法恢复。`
    )) return;
    if (!W.confirm(`再次确认：删除收藏夹「${label}」？`)) return;

    state.orgBusy = true;
    try {
      setStatus(`正在删除收藏夹「${label}」...`);
      await deleteFavoriteFolderApi(folder.id);
      state.orgFolders = state.orgFolders.filter((f) => String(f.id) !== fid);
      state.folderMgrMembers.delete(fid);
      state.folderMgrExpanded.delete(fid);
      setStatus(`已删除收藏夹「${label}」（角色收藏未受影响）`, 'ok');
      showToast(`已删除收藏夹「${label}」`, 'ok');
      renderFolderMgrListOnly();
    } catch (err) {
      setStatus(`删除收藏夹失败：${err?.message || err}`, 'err');
      showToast(`删除失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
    }
  }


  async function removeCharFromFolderInManager(folder, charItem) {
    if (!folder || !charItem || state.orgBusy) return;
    const fid = String(folder.id);
    const cid = String(charItem.id);
    const folderLabel = String(folder.name || `收藏夹 ${fid}`);
    const charLabel = getRoleDisplayName(charItem);

    if (!W.confirm(`确认将「${charLabel}」从收藏夹「${folderLabel}」移出吗？\n\n仅移出该收藏夹，不会取消角色收藏。`)) return;

    state.orgBusy = true;
    try {
      setStatus(`正在将「${charLabel}」移出「${folderLabel}」...`);
      await removeCharFromFolderApi(folder.id, cid);
      const members = state.folderMgrMembers.get(fid);
      if (Array.isArray(members)) {
        state.folderMgrMembers.set(fid, members.filter((x) => String(x.id) !== cid));
      }
      if (typeof folder.characterCnt === 'number' && folder.characterCnt > 0) {
        folder.characterCnt -= 1;
      }
      const msg = `已从「${folderLabel}」移出「${charLabel}」（保留角色收藏）`;
      setStatus(msg, 'ok');
      showToast(msg, 'ok');
      renderFolderMgrListOnly();
    } catch (err) {
      setStatus(`移出失败：${err?.message || err}`, 'err');
      showToast(`移出失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
    }
  }

  async function scanOrphanRoles() {
    if (state.orphanScanning || state.orgBusy) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }
    state.orphanScanning = true;
    state.orphanScannedOnce = true;
    renderAll();

    try {
      setStatus('正在拉取已收藏列表与全部收藏夹...');
      setProgress('扫描不在收藏夹的角色', 10);
      const [favRows, folders] = await Promise.all([
        fetchSessionList('true', '收藏列表'),
        requestFavoriteFolders(),
      ]);
      state.orgFolders = folders;

      const inAnyFolder = new Set();
      let cursor = 0;
      let done = 0;
      const total = folders.length;
      const worker = async () => {
        while (cursor < total) {
          const f = folders[cursor++];
          try {
            const items = await requestFolderCharacterItems(f.id);
            items.forEach((c) => {
              const cid = String(c?.characterId ?? c?.character?.id ?? c?.id ?? '').trim();
              if (cid) inAnyFolder.add(cid);
            });
          } catch (_) {}
          done++;
          setProgress(`排查收藏夹 (${done}/${total})`, 15 + Math.round((done / Math.max(1, total)) * 60));
          setStatus(`排查收藏夹 (${done}/${total})：${f.name || f.id}`);
          await sleep(70);
        }
      };
      if (total) await Promise.all([worker(), worker(), worker()]);

      const knownMap = new Map(state.roles.map((r) => [r.id, r]));
      const rawOrphans = favRows
        .filter((r) => !inAnyFolder.has(r.id))
        .map((r) => {
          const known = knownMap.get(r.id);
          return known ? mergeRoleItem(known, r) : r;
        });

      // 先排除已确认下架/已删除的角色（分享失效/链接失效的角色保留，仍可加入收藏夹）
      const candidates = rawOrphans.filter((c) => !isRoleRemovedOrDeleted(c));

      // 对尚未核对状态或缺少作者信息的角色请求详情，识别下架/已删并补全作者与标签
      const needCheck = candidates.filter((c) => !c.detailScanned || c.linkStatus === 'unknown' || !c.authorId);
      for (let i = 0; i < needCheck.length; i++) {
        const c = needCheck[i];
        setProgress(`核对状态与信息 (${i + 1}/${needCheck.length})`, 75 + Math.round(((i + 1) / needCheck.length) * 25));
        setStatus(`核对角色状态 (${i + 1}/${needCheck.length})：${c.name}`);
        let retried = false;
        for (;;) {
          try {
            const data = await apiRequest(`/api/characters/get?id=${encodeURIComponent(c.id)}`);
            const d = data?.data || data?.character || data;
            const looksValid = Boolean(d && typeof d === 'object' && !Array.isArray(d) && (d.id || d.characterId || d.name || d.characterName || d.creatorId));
            const statusStr = String(d?.status ?? d?.state ?? '').toLowerCase();
            const explicitlyDeleted = d?.isDeleted === true || d?.deleted === true || d?.isAvailable === false ||
              /^(deleted|removed|offline|disabled|已删除|已下架)$/.test(statusStr);
            if (!looksValid || explicitlyDeleted) {
              c.linkStatus = 'deleted';
            } else {
              c.linkStatus = 'active';
              const auth = extractAuthorInfo(d);
              if (auth.authorId) c.authorId = auth.authorId;
              if (auth.authorName && auth.authorName !== c.name) c.authorName = auth.authorName;
              if (!c.authorName && c.authorId) {
                const an = await resolveAuthorName(c.authorId);
                if (an) c.authorName = an;
              }
              const tags = extractTagsFromAny(d);
              if (tags.length) c.tags = extractTagsFromAny({ tags: [...(c.tags || []), ...tags] });
            }
            c.detailScanned = true;
            const globalHit = knownMap.get(c.id);
            if (globalHit) {
              globalHit.linkStatus = c.linkStatus;
              globalHit.detailScanned = true;
              if (c.authorId) globalHit.authorId = c.authorId;
              if (c.authorName) globalHit.authorName = c.authorName;
              if (c.tags?.length) globalHit.tags = c.tags;
            }
            break;
          } catch (err) {
            const kind = classifyDetailError(err);
            if (kind === 'ratelimit' && !retried) {
              retried = true;
              setStatus('请求较快，等待 5 秒后继续核对...', 'warn');
              await sleep(5000);
              continue;
            }
            if (kind === 'expired' || kind === 'deleted') {
              c.linkStatus = kind;
              c.detailScanned = true;
              const globalHit = knownMap.get(c.id);
              if (globalHit) {
                globalHit.linkStatus = kind;
                globalHit.detailScanned = true;
              }
            }
            break;
          }
        }
        await sleep(120);
      }

      const validOrphans = candidates.filter((c) => !isRoleRemovedOrDeleted(c));
      const excludedRemovedN = Math.max(0, rawOrphans.length - validOrphans.length);

      state.orphanRoles = validOrphans;
      state.orphanSelectedIds = new Set();
      await saveCacheNow();
      setProgress('扫描完成', 100);
      const excludedTip = excludedRemovedN ? `（已自动排除 ${excludedRemovedN} 张已删/下架）` : '';
      const summary = validOrphans.length
        ? `扫描完成：共发现 ${validOrphans.length} 张不在任何收藏夹里的已收藏卡${excludedTip}`
        : `所有可加入收藏夹的角色都已在收藏夹中${excludedTip}。`;
      setStatus(summary, 'ok');
      showToast(summary, 'ok');
    } catch (err) {
      setStatus(`扫描失败：${err?.message || err}`, 'err');
      showToast(`扫描失败：${err?.message || err}`, 'err');
    } finally {
      state.orphanScanning = false;
      renderAll();
    }
  }

  async function executeOrphanAddToFolder() {
    if (state.orgBusy || state.orphanScanning) return;
    const targets = state.orphanRoles.filter((c) => !isRoleRemovedOrDeleted(c) && state.orphanSelectedIds.has(c.id));
    if (!targets.length) {
      showToast('请先勾选要加入收藏夹的角色卡', 'warn');
      return;
    }
    let targetVal = state.orphanTargetFolderId;
    if (!targetVal) {
      showToast('请先选择目标收藏夹（或选择新建收藏夹）', 'warn');
      return;
    }

    let folderId = targetVal;
    let folderName = '';
    let needCreate = false;

    if (targetVal === '__new__') {
      const input = W.prompt('请输入新收藏夹名称：', getAuthorCleanName(targets[0]?.authorId, targets[0]?.authorName) || '新建收藏夹');
      if (input === null) return;
      folderName = input.trim();
      if (!folderName) {
        showToast('收藏夹名称不能为空', 'warn');
        return;
      }
      needCreate = true;
    } else {
      const f = state.orgFolders.find((x) => String(x.id) === String(targetVal));
      folderName = f ? f.name : `收藏夹 ${targetVal}`;
    }

    if (!W.confirm(`确认将选中的 ${targets.length} 个角色加入${needCreate ? `新建收藏夹「${folderName}」` : `「${folderName}」`}吗？`)) return;

    state.orgBusy = true;
    renderAll();
    try {
      if (needCreate) {
        setStatus(`正在新建收藏夹「${folderName}」...`);
        const created = await createFavoriteFolder(folderName);
        folderId = String(created.id);
        state.orgFolders.unshift({ id: created.id, name: folderName, characterCnt: 0 });
        state.orphanTargetFolderId = folderId;
      }

      setStatus(`正在将 ${targets.length} 张卡加入「${folderName}」...`);
      const res = await addCharsToFolderBatch(
        folderId,
        targets.map((c) => c.id),
        (done, total) => setProgress(`加入收藏夹进度 (${done}/${total})`, Math.round((done / total) * 100))
      );

      if (res.added + res.skipped > 0) {
        const movedIds = new Set(targets.map((c) => c.id));
        state.orphanRoles = state.orphanRoles.filter((c) => !movedIds.has(c.id));
        movedIds.forEach((id) => state.orphanSelectedIds.delete(id));
      }
      await refreshOrgFolders(true);
      const summary = `已加入「${folderName}」：新增 ${res.added} 张${res.skipped ? `，收藏夹内已有跳过 ${res.skipped} 张` : ''}${res.failed ? `，失败 ${res.failed} 张` : ''}`;
      setStatus(summary, res.failed ? 'warn' : 'ok');
      showToast(summary, res.failed ? 'warn' : 'ok');
    } catch (err) {
      setStatus(`加入收藏夹失败：${err?.message || err}`, 'err');
      showToast(`加入收藏夹失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
      renderAll();
    }
  }

  async function executeUidAction() {
    if (state.orgBusy) return;
    const targets = state.orgUidCards.filter((c) => state.orgUidSelectedIds.has(c.id));
    if (!targets.length) {
      showToast('请先勾选要处理的角色卡', 'warn');
      return;
    }

    let targetVal = state.orgUidTargetFolderId; // '' = 默认仅收藏，不加入收藏夹
    let folderId = targetVal;
    let folderName = '';
    let needCreate = false;

    if (targetVal === '__new__') {
      const input = W.prompt('请输入新收藏夹名称：', getAuthorCleanName(state.orgUidInput, state.orgUidAuthorName) || '新建收藏夹');
      if (input === null) return;
      folderName = input.trim();
      if (!folderName) {
        showToast('收藏夹名称不能为空', 'warn');
        return;
      }
      needCreate = true;
    } else if (targetVal) {
      const f = state.orgFolders.find((x) => String(x.id) === String(targetVal));
      folderName = f ? f.name : `收藏夹 ${targetVal}`;
    }

    const needFollow = targets.filter((c) => !c.isFollowed);
    const confirmMsg = folderId
      ? `将处理选中的 ${targets.length} 个角色：收藏其中未收藏的 ${needFollow.length} 个，并加入${needCreate ? `新建收藏夹「${folderName}」` : `「${folderName}」`}。\n\n确认继续？`
      : `将收藏选中项里未收藏的 ${needFollow.length} 个角色（不加入收藏夹）。\n\n确认继续？`;

    if (!folderId && !needFollow.length) {
      showToast('选中的卡都已收藏，且当前未选择目标收藏夹', 'warn');
      return;
    }
    if (!W.confirm(confirmMsg)) return;

    state.orgBusy = true;
    renderAll();
    try {
      if (needCreate) {
        setStatus(`正在新建收藏夹「${folderName}」...`);
        const created = await createFavoriteFolder(folderName);
        folderId = String(created.id);
        state.orgFolders.unshift({ id: created.id, name: folderName, characterCnt: 0 });
        state.orgUidTargetFolderId = folderId;
      }

      let followOk = 0;
      let followFail = 0;
      const readyForFolder = [];

      for (let i = 0; i < targets.length; i++) {
        const c = targets[i];
        if (c.isFollowed) {
          readyForFolder.push(c.id);
          continue;
        }
        setStatus(`正在收藏 (${i + 1}/${targets.length})：${c.name}`);
        setProgress('收藏角色', Math.round(((i + 1) / targets.length) * 100));
        try {
          await requestFollowCharacter(c.id, true);
          c.isFollowed = true;
          c.isFav = true;
          c.favoriteKnown = true;
          followOk++;
          readyForFolder.push(c.id);
        } catch (err) {
          followFail++;
          if (classifyDetailError(err) === 'ratelimit') {
            setStatus('请求较快，等待 6 秒后继续...', 'warn');
            await sleep(6000);
          }
        }
        await jitterSleep(700, 1100);
      }

      let folderSummary = '';
      if (folderId && readyForFolder.length) {
        setStatus(`正在加入「${folderName}」...`);
        const res = await addCharsToFolderBatch(
          folderId,
          readyForFolder,
          (done, total) => setProgress(`加入收藏夹 (${done}/${total})`, Math.round((done / total) * 100))
        );
        folderSummary = `；已加入「${folderName}」${res.added} 张${res.skipped ? `（跳过已有 ${res.skipped} 张）` : ''}`;
        await refreshOrgFolders(true);
      }

      const finalMsg = `执行完成：新收藏 ${followOk} 张${followFail ? `，失败 ${followFail} 张` : ''}${folderSummary || '（未加入收藏夹）'}`;
      setStatus(finalMsg, followFail ? 'warn' : 'ok');
      showToast(finalMsg, followFail ? 'warn' : 'ok');
    } catch (err) {
      setStatus(`执行失败：${err?.message || err}`, 'err');
      showToast(`执行失败：${err?.message || err}`, 'err');
    } finally {
      state.orgBusy = false;
      renderAll();
    }
  }

  function jumpToAuthorUidLookup(authorId, autoCopy = true) {
    const uid = String(authorId || '').trim();
    if (!uid) return;
    if (autoCopy) {
      void copyToClipboard(uid).then((ok) => {
        showToast(ok ? '已复制作者 UID 并跳转至「按UID查询」' : '正在跳转至「按UID查询」...', 'ok');
      });
    }
    state.view = 'organize';
    state.orgSubTab = 'uid';
    state.orgUidInput = uid;
    renderAll();
    void lookupAuthorByUid(uid);
  }


  // ══════════════════════════════════════════════════════
  // 10.5 聊天整理（真实消息数 & 最新聊天时间）与 存档查询/跨存档统计/完整导出
  // ══════════════════════════════════════════════════════
  function parseDialogPagePayload(envelope) {
    const rows = extractRowsFromPayload(envelope).filter((r) => r && typeof r === 'object');
    const containers = [
      envelope,
      envelope?.data,
      envelope?.result,
      envelope?.pagination,
      envelope?.data?.pagination,
      envelope?.page,
      envelope?.data?.page,
    ].filter((c) => c && typeof c === 'object' && !Array.isArray(c));

    let total = null;
    for (const c of containers) {
      for (const k of ['total', 'totalCount', 'count', 'totalElements', 'totalRecords', 'totalSize']) {
        if (c[k] == null || c[k] === '') continue;
        const n = Number(c[k]);
        if (Number.isFinite(n) && n >= 0) {
          total = n;
          break;
        }
      }
      if (total != null) break;
    }

    let totalPages = null;
    for (const c of containers) {
      for (const k of ['totalPages', 'pageCount', 'pages', 'totalPage']) {
        if (c[k] == null || c[k] === '') continue;
        const n = Number(c[k]);
        if (Number.isFinite(n) && n > 0) {
          totalPages = n;
          break;
        }
      }
      if (totalPages != null) break;
    }

    let explicitHasNext = null;
    for (const c of containers) {
      for (const k of ['hasNext', 'hasMore', 'has_next', 'has_more']) {
        if (typeof c[k] === 'boolean') {
          explicitHasNext = c[k];
          break;
        }
      }
      if (explicitHasNext !== null) break;
    }

    return {
      rows,
      total: total != null ? total : rows.length,
      hasTotal: total != null,
      totalPages,
      explicitHasNext,
      raw: envelope,
    };
  }

  async function requestDialogPage(characterId, sessionId, pageNum = 1, pageSize = 50) {
    const path = `/api/dialogs/query?sessionId=${encodeURIComponent(String(sessionId))}&pageNum=${pageNum}&pageSize=${pageSize}&characterId=${encodeURIComponent(String(characterId))}`;
    const envelope = await apiRequest(path, 'GET', null, undefined, true);
    return parseDialogPagePayload(envelope);
  }

  function getArchiveRecordId(archive) {
    const raw = archive?.archiveId ?? archive?.id ?? '';
    const str = String(raw).trim();
    if (!str) return null;
    return /^\d+$/.test(str) ? Number(str) : str;
  }

  // 平台官方存档导出查询接口：GET /api/sessions/export/query_dialogs?archiveId=...&pageNum=...&pageSize=80
  async function requestArchiveExportDialogPage(archiveId, pageNum = 1, pageSize = 80) {
    const path = `/api/sessions/export/query_dialogs?archiveId=${encodeURIComponent(String(archiveId))}&pageNum=${pageNum}&pageSize=${pageSize}`;
    const envelope = await apiRequest(path, 'GET', null, undefined, true);
    return parseDialogPagePayload(envelope);
  }

  // 平台官方载入/导入存档接口：POST /api/sessions/load { characterId, archiveId } -> 返回新 sessionId
  async function loadArchiveApi(characterId, archiveId) {
    const idVal = /^\d+$/.test(String(archiveId)) ? Number(archiveId) : String(archiveId);
    return safeApiWrite('/api/sessions/load', 'POST', {
      characterId: String(characterId),
      archiveId: idVal,
    });
  }

  async function loadArchiveAndOpen(role, archiveIdx) {
    const archList = state.archiveMap.get(role.id);
    const arch = Array.isArray(archList) ? archList[archiveIdx] : null;
    if (!arch) return;
    const aid = getArchiveRecordId(arch);
    if (aid == null) {
      showToast('未识别到该存档的 archiveId，请先点击「刷新」再试', 'warn');
      return;
    }
    const label = getArchiveDisplayTitle(arch, archiveIdx);
    const timeStr = formatDateTimeShort(arch?.createdAt || arch?.updatedAt || '');
    const ok = W.confirm(
      `确认调用官方载入接口，将「${role.name}」的存档「${label}」（${timeStr}）设为当前对话并打开吗？\n\n` +
      `· 等同于在 Mufy 网页里点击该存档的「载入」\n` +
      `· 如果当前主对话有未保存的新剧情，请先在网页存个档，避免被覆盖`
    );
    if (!ok) return;

    // 同步预开空白标签页，防止异步 await 后被浏览器拦截弹窗
    let popup = null;
    try { popup = W.open('about:blank', '_blank'); } catch (_) {}

    try {
      setStatus(`正在通过官方接口载入「${role.name} · ${label}」...`);
      const res = await loadArchiveApi(role.id, aid);
      const newSid = realSessionId(
        typeof res === 'string'
          ? res
          : (res?.sessionId || res?.data || res?.id || '')
      );
      const targetUrl = newSid
        ? `${ORIGIN}/chat?roleId=${encodeURIComponent(String(role.id))}&sessionId=${encodeURIComponent(newSid)}`
        : `${ORIGIN}/chat?roleId=${encodeURIComponent(String(role.id))}`;

      if (newSid) {
        role.lastSessionId = newSid;
        role.hasChatHistory = true;
        arch.__resolvedSid = newSid;
        await saveCacheNow();
      }

      if (popup && !popup.closed) {
        popup.location.href = targetUrl;
      } else {
        W.open(targetUrl, '_blank', 'noopener');
      }

      addDiagLog('info', `官方载入存档成功: ${role.name} · ${label}`, `archiveId=${aid}, newSid=${newSid || '(none)'}`);
      setStatus(`已载入存档「${label}」并打开聊天页`, 'ok');
      showToast(`已载入「${label}」`, 'ok');
      renderAll();
    } catch (err) {
      if (popup && !popup.closed) {
        try { popup.close(); } catch (_) {}
      }
      addDiagLog('error', `官方载入存档失败: archiveId=${aid}`, err?.message || String(err));
      setStatus(`载入存档失败：${err?.message || err}`, 'err');
      showToast(`载入失败：${err?.message || err}`, 'err');
    }
  }

  // 平台官方存档重命名接口：PUT /api/sessions/archive { archiveId, remark }
  async function renameArchiveApi(archiveId, remark) {
    const idVal = /^\d+$/.test(String(archiveId)) ? Number(archiveId) : String(archiveId);
    return safeApiWrite('/api/sessions/archive', 'PUT', {
      archiveId: idVal,
      remark: String(remark ?? '').trim(),
    });
  }

  // 平台官方存档删除接口：DELETE /api/sessions/archive { archiveId }
  async function deleteArchiveApi(archiveId) {
    const idVal = /^\d+$/.test(String(archiveId)) ? Number(archiveId) : String(archiveId);
    return safeApiWrite('/api/sessions/archive', 'DELETE', {
      archiveId: idVal,
    });
  }

  async function renameArchiveFromView(role, archiveIdx) {
    const archList = state.archiveMap.get(role.id);
    const arch = Array.isArray(archList) ? archList[archiveIdx] : null;
    if (!arch) return;
    const aid = getArchiveRecordId(arch);
    if (aid == null) {
      showToast('未识别到该存档的 archiveId，请先点击「刷新」再试', 'warn');
      return;
    }
    const currentRemark = String(arch.remark || arch.name || '').trim();
    const input = W.prompt('请输入新的存档名称（备注）：', currentRemark);
    if (input === null) return;
    const nextRemark = input.trim();
    if (nextRemark === currentRemark) return;

    try {
      setStatus(`正在重命名存档为「${nextRemark || '默认时间'}」...`);
      await renameArchiveApi(aid, nextRemark);
      arch.remark = nextRemark;
      if ('name' in arch) arch.name = nextRemark;
      await saveCacheNow();
      const tip = nextRemark ? `已将存档重命名为「${nextRemark}」` : '已清空存档备注（恢复默认时间显示）';
      setStatus(tip, 'ok');
      showToast(tip, 'ok');
      renderAll();
    } catch (err) {
      addDiagLog('error', `重命名存档失败: archiveId=${aid}`, err?.message || String(err));
      setStatus(`重命名失败：${err?.message || err}`, 'err');
      showToast(`重命名失败：${err?.message || err}`, 'err');
    }
  }

  async function deleteArchiveFromView(role, archiveIdx) {
    const archList = state.archiveMap.get(role.id);
    const arch = Array.isArray(archList) ? archList[archiveIdx] : null;
    if (!arch) return;
    const aid = getArchiveRecordId(arch);
    if (aid == null) {
      showToast('未识别到该存档的 archiveId，请先点击「刷新」再试', 'warn');
      return;
    }
    const label = getArchiveDisplayTitle(arch, archiveIdx);
    const timeStr = formatDateTimeShort(arch?.createdAt || arch?.updatedAt || '');
    if (!W.confirm(
      `确认删除角色「${role.name}」的存档「${label}」（${timeStr}）吗？\n\n· 仅删除这一条历史存档，不会影响角色收藏或其他存档\n· 删除后无法恢复`
    )) return;
    if (!W.confirm(`再次确认：永久删除存档「${label}」？`)) return;

    try {
      setStatus(`正在删除存档「${label}」...`);
      await deleteArchiveApi(aid);
      archList.splice(archiveIdx, 1);
      await saveCacheNow();
      setStatus(`已删除存档「${label}」`, 'ok');
      showToast(`已删除存档「${label}」`, 'ok');
      renderAll();
    } catch (err) {
      addDiagLog('error', `删除存档失败: archiveId=${aid}`, err?.message || String(err));
      setStatus(`删除存档失败：${err?.message || err}`, 'err');
      showToast(`删除失败：${err?.message || err}`, 'err');
    }
  }

  function parseDateTimestamp(raw) {
    if (raw == null || raw === '') return 0;
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw) || raw <= 0) return 0;
      return raw < 1e12 ? raw * 1000 : raw;
    }
    const s = String(raw).trim();
    if (!s) return 0;
    if (/^\d{10,13}$/.test(s)) {
      const n = Number(s);
      return n < 1e12 ? n * 1000 : n;
    }
    const normalized = s.includes('T') ? s : s.replace(/-/g, '/');
    const t = Date.parse(normalized);
    if (!Number.isNaN(t)) return t;
    const t2 = Date.parse(s);
    return Number.isNaN(t2) ? 0 : t2;
  }

  function formatRelativeTime(ts) {
    if (!ts) return '无时间';
    const diffMs = Math.max(0, Date.now() - ts);
    const mins = Math.floor(diffMs / 60000);
    if (mins < 2) return '刚刚';
    if (mins < 60) return `${mins}分钟前`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}小时前`;
    const days = Math.floor(hours / 24);
    return `${days}天前`;
  }

  function formatDateTimeShort(tsOrRaw) {
    const ts = typeof tsOrRaw === 'number' ? tsOrRaw : parseDateTimestamp(tsOrRaw);
    if (!ts) return String(tsOrRaw || '').trim() || '未知时间';
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function formatDateOnly(ts) {
    if (!ts) return '未知';
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function calcDaysSince(ts) {
    if (!ts) return 0;
    const now = new Date();
    const start = new Date(ts);
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startMid = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
    return Math.max(1, Math.round((todayMid - startMid) / 86400000) + 1);
  }

  // 安全提取单条消息文本：只移除真实 HTML 样式/标签，绝不误伤角色回复里的 <状态栏> / <心声> 等尖括号内容
  function cleanDialogFragment(rawStr) {
    let raw = String(rawStr ?? '');
    if (!raw) return '';
    raw = raw
      .replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|tr|h[1-6]|blockquote|details|summary|section|article)>/gi, '\n')
      .replace(/<hr\s*\/?>/gi, '\n---\n')
      .replace(/<\/?(?:p|div|span|b|strong|i|em|u|s|del|ins|mark|details|summary|h[1-6]|ul|ol|li|table|thead|tbody|tfoot|tr|td|th|blockquote|pre|code|a|img|font|center|small|sub|sup|section|article|header|footer|aside|main|figure|figcaption|label)\b[^>]*>/gi, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&amp;/gi, '&');
    return raw.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function plainDialogTextFast(row) {
    if (!row || typeof row !== 'object') return '';
    const parts = [];
    const pushItem = (item) => {
      if (item == null) return;
      if (typeof item === 'string' || typeof item === 'number') {
        const cleaned = cleanDialogFragment(item);
        if (cleaned) parts.push(cleaned);
        return;
      }
      if (Array.isArray(item)) {
        item.forEach(pushItem);
        return;
      }
      if (typeof item === 'object') {
        const t = item.text ?? item.content ?? item.value ?? item.message ?? item.thinking ?? item.thought;
        if (t != null) {
          pushItem(t);
        } else {
          try {
            const s = JSON.stringify(item);
            if (s && s !== '{}') parts.push(s);
          } catch (_) {}
        }
      }
    };

    if (row.content != null) pushItem(row.content);
    if (!parts.length && row.text != null) pushItem(row.text);
    if (!parts.length && row.message != null) pushItem(row.message);
    if (!parts.length && row.answer != null) pushItem(row.answer);
    if (!parts.length && row.reply != null) pushItem(row.reply);
    if (!parts.length && row.response != null) pushItem(row.response);
    return parts.join('\n').trim();
  }

  function normalizeDialogSpeakerRole(row) {
    const raw = String(row?.role ?? row?.sender ?? row?.senderRole ?? row?.speaker ?? row?.type ?? '').trim().toLowerCase();
    if (['user', 'human', 'me', 'self'].includes(raw) || row?.isUser === true) return 'user';
    if (['assistant', 'ai', 'model', 'character', 'char', 'bot'].includes(raw) || row?.isUser === false) return 'assistant';
    if (raw === 'system') return 'system';
    return raw || 'assistant';
  }

  function dialogSpeakerLabel(roleStr, characterName) {
    const s = String(roleStr || '').trim().toLowerCase();
    if (s === 'user') return '【我】';
    if (s === 'assistant') return `【${characterName || '角色'}】`;
    if (s === 'system') return '【系统】';
    return s ? `【${s}】` : '【消息】';
  }

  function getArchiveCandidateIds(archive) {
    const exclude = /^(character|user|creator|author|mask|model|modeltemplate|owner|account|commentator|folder)_?id$/i;
    const out = [];
    const seen = new Set();
    const pushVal = (field, v) => {
      if (v == null || typeof v === 'object') return;
      const s = realSessionId(v);
      if (!s || seen.has(s)) return;
      seen.add(s);
      out.push({ field, value: s });
    };
    pushVal('__resolvedSid', archive?.__resolvedSid);
    pushVal('sourceSessionId', archive?.sourceSessionId);
    pushVal('sessionId', archive?.sessionId);
    pushVal('archiveSessionId', archive?.archiveSessionId);
    pushVal('targetSessionId', archive?.targetSessionId);
    pushVal('newSessionId', archive?.newSessionId);
    pushVal('archiveId', archive?.archiveId);
    pushVal('id', archive?.id);
    for (const [k, v] of Object.entries(archive || {})) {
      if (!/id$/i.test(k) || exclude.test(k)) continue;
      pushVal(k, v);
    }
    return out;
  }

  function getArchiveDisplayTitle(archive, idx = 0) {
    const remark = String(archive?.remark || archive?.name || archive?.title || '').trim();
    if (remark) return remark;
    const t = archive?.createdAt || archive?.updatedAt || '';
    if (t) return `存档 · ${formatDateTimeShort(t)}`;
    return `存档 ${idx + 1}`;
  }

  function getArchiveJumpUrl(roleId, archive) {
    const sid = realSessionId(
      archive?.__resolvedSid ||
      archive?.sourceSessionId ||
      archive?.sessionId ||
      archive?.archiveSessionId ||
      archive?.archiveId || ''
    );
    return sid
      ? `${ORIGIN}/chat?roleId=${encodeURIComponent(String(roleId))}&sessionId=${encodeURIComponent(sid)}`
      : `${ORIGIN}/chat?roleId=${encodeURIComponent(String(roleId))}`;
  }

  // 刷新单个角色的最新 lastSessionId（解决网页载入旧存档后单独重测仍是旧会话的问题）
  async function refreshLatestSessionIdForRole(role, maxPages = 15) {
    const id = String(role.id);

    // 1) 如果当前浏览器正停在这个角色的聊天页，直接读取 URL 里的最新 sessionId
    try {
      const u = new URL(W.location.href);
      const urlRole = String(u.searchParams.get('roleId') || u.searchParams.get('characterId') || '').trim();
      const urlSid = realSessionId(u.searchParams.get('sessionId'));
      if (urlRole === id && urlSid) {
        role.lastSessionId = urlSid;
        role.hasChatHistory = true;
        return urlSid;
      }
    } catch (_) {}

    // 2) 从会话列表实时查找该角色最新的 lastSessionId（刚载入/聊过的角色通常在第 1~3 页）
    for (const isFollowed of ['false', 'true']) {
      for (let page = 1; page <= maxPages; page++) {
        try {
          const data = await apiRequest(`/api/characters/query_session?pageNum=${page}&pageSize=20&isFollowed=${isFollowed}`);
          const rows = extractRowsFromPayload(data);
          if (!rows.length) break;
          const hit = rows.find((raw) => {
            const c = raw?.character || raw?.characterInfo || raw?.role || {};
            const rid = String(raw?.characterId ?? raw?.roleId ?? raw?.id ?? c?.characterId ?? c?.id ?? '').trim();
            return rid === id;
          });
          if (hit) {
            const norm = normalizeRoleItem(hit);
            if (norm?.lastSessionId) {
              role.lastSessionId = norm.lastSessionId;
              role.hasChatHistory = true;
              return norm.lastSessionId;
            }
            break;
          }
          if (rows.length < 20 || !payloadHasMore(data, rows, page, 20)) break;
        } catch (_) {
          break;
        }
        await sleep(60);
      }
    }

    // 3) 兜底检查角色详情接口是否带有会话字段
    try {
      const d = await apiRequest(`/api/characters/get?id=${encodeURIComponent(id)}`);
      const obj = d?.data || d?.character || d;
      const sid = realSessionId(obj?.lastSessionId || obj?.sessionId || obj?.sourceSessionId);
      if (sid) {
        role.lastSessionId = sid;
        role.hasChatHistory = true;
        return sid;
      }
    } catch (_) {}

    return realSessionId(role.lastSessionId);
  }

  // ---- 聊天整理：检测单个角色真实消息数与最新聊天时间 ----
  async function inspectSingleRoleChatMeta(role, forceSyncSession = false) {
    const id = String(role.id);
    const sid = forceSyncSession
      ? await refreshLatestSessionIdForRole(role)
      : realSessionId(role.lastSessionId);

    if (!sid) {
      const meta = { total: 0, lastChatAt: 0, lastChatRaw: '', checkedAt: Date.now(), sessionId: '', error: '' };
      state.chatMetaMap.set(id, meta);
      return meta;
    }
    const page = await requestDialogPage(id, sid, 1, 1);
    const first = page.rows[0] || null;
    const rawTime = first ? String(first.createdTime || first.updatedTime || first.createdAt || first.updatedAt || '') : '';
    const ts = parseDateTimestamp(rawTime);
    const total = page.total > 0 ? page.total : page.rows.length;
    const meta = {
      total,
      lastChatAt: ts,
      lastChatRaw: rawTime,
      checkedAt: Date.now(),
      sessionId: sid,
      error: '',
    };
    state.chatMetaMap.set(id, meta);
    if (total > 0) role.hasChatHistory = true;
    return meta;
  }

  function getChatOrganizerRoles(applyAllFilters = true) {
    if (state.chatScopeFilter === 'public') state.chatScopeFilter = 'all';
    if (state.chatStatusFilter === 'has-msg') state.chatStatusFilter = 'all';
    const base = state.roles.filter((r) => {
      if (state.chatScopeFilter === 'link-only') return !isRoleInvalid(r) && r.visibility === '仅链接';
      if (state.chatScopeFilter === 'removed') return isRoleRemovedOrDeleted(r);
      return true;
    });
    if (!applyAllFilters) return base;

    const filtered = base.filter((r) => {
      const m = state.chatMetaMap.get(r.id);
      if (state.chatStatusFilter === 'attention') {
        if (!m || m.error || !(Math.floor(m.total / 2) > 450)) return false;
      } else if (state.chatStatusFilter === 'no-msg') {
        if (isRoleInvalid(r) || isRoleRemovedOrDeleted(r) || !m || m.error || m.total !== 0) return false;
      } else if (state.chatStatusFilter === 'unchecked') {
        if (m && !m.error) return false;
      }
      return matchesSearch(r, state.chatSearchQuery);
    });

    if (state.chatSortMode === 'recent') {
      filtered.sort((a, b) => {
        const ma = state.chatMetaMap.get(a.id);
        const mb = state.chatMetaMap.get(b.id);
        const ta = ma && !ma.error ? Number(ma.lastChatAt || 0) : -1;
        const tb = mb && !mb.error ? Number(mb.lastChatAt || 0) : -1;
        if (tb !== ta) return tb - ta;
        return (Number(mb?.total || 0)) - (Number(ma?.total || 0));
      });
    } else if (state.chatSortMode === 'oldest') {
      filtered.sort((a, b) => {
        const ma = state.chatMetaMap.get(a.id);
        const mb = state.chatMetaMap.get(b.id);
        const hasA = ma && !ma.error && ma.total > 0 && ma.lastChatAt > 0;
        const hasB = mb && !mb.error && mb.total > 0 && mb.lastChatAt > 0;
        if (hasA && hasB) return ma.lastChatAt - mb.lastChatAt;
        if (hasA !== hasB) return hasA ? -1 : 1;
        const zeroA = ma && !ma.error && ma.total === 0;
        const zeroB = mb && !mb.error && mb.total === 0;
        if (zeroA !== zeroB) return zeroA ? -1 : 1;
        return 0;
      });
    } else if (state.chatSortMode === 'msgs-desc') {
      filtered.sort((a, b) => {
        const ma = state.chatMetaMap.get(a.id);
        const mb = state.chatMetaMap.get(b.id);
        const ca = ma && !ma.error ? Number(ma.total || 0) : -1;
        const cb = mb && !mb.error ? Number(mb.total || 0) : -1;
        return cb - ca;
      });
    }
    return filtered;
  }

  function getChatScanContext() {
    const shown = getChatOrganizerRoles(true);
    const unchecked = shown.filter((r) => {
      const m = state.chatMetaMap.get(r.id);
      return !m || Boolean(m.error);
    });
    const hasQuery = Boolean(String(state.chatSearchQuery || '').trim());
    const topName = state.chatScopeFilter === 'link-only' ? '仅链接'
      : state.chatScopeFilter === 'removed' ? '已下架'
      : '全部';
    let subName = '全部';
    if (state.chatStatusFilter === 'attention') subName = '需要关注';
    else if (state.chatStatusFilter === 'no-msg') subName = '无记录';
    else if (state.chatStatusFilter === 'unchecked') subName = '未检测';

    let labelName = topName;
    if (hasQuery) {
      labelName = '筛选结果';
    } else if (state.chatStatusFilter !== 'all') {
      labelName = topName === '全部' ? subName : `${topName}·${subName}`;
    }

    const onlyUncheckedDefault = state.chatStatusFilter === 'unchecked' || (state.chatStatusFilter === 'all' && unchecked.length > 0);
    const primaryTargets = onlyUncheckedDefault ? unchecked : shown;
    let primaryLabel = '';
    if (!state.roles.length) {
      primaryLabel = '请先去角色总览扫描全部角色';
    } else if (!shown.length) {
      primaryLabel = `当前${labelName}无角色`;
    } else if (state.chatStatusFilter === 'unchecked') {
      primaryLabel = `检测${labelName} (${unchecked.length})`;
    } else if (state.chatStatusFilter === 'all' && unchecked.length > 0) {
      primaryLabel = `检测未测项 (${unchecked.length})`;
    } else {
      primaryLabel = labelName === '全部' ? `重新检测 (${shown.length})` : `重新检测「${labelName}」(${shown.length})`;
    }
    const showFullRetestBtn = state.chatStatusFilter === 'all' && unchecked.length > 0 && shown.length > unchecked.length;
    return { shown, unchecked, labelName, onlyUncheckedDefault, primaryTargets, primaryLabel, showFullRetestBtn };
  }

  async function scanChatOrganizerMeta(onlyUnchecked = false, customTargets = null, customLabel = '') {
    if (state.chatScanning || state.chatGreetRunning) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }
    if (!state.roles.length) {
      showToast('请先在「角色总览」扫描角色', 'warn');
      return;
    }

    const ctx = getChatScanContext();
    const baseTargets = Array.isArray(customTargets) ? customTargets.slice() : ctx.shown.slice();
    const targets = onlyUnchecked
      ? baseTargets.filter((r) => {
          const m = state.chatMetaMap.get(r.id);
          return !m || Boolean(m.error);
        })
      : baseTargets;
    const scopeLabel = customLabel || ctx.labelName || '全部';

    if (!targets.length) {
      showToast(onlyUnchecked ? `当前「${scopeLabel}」已全部检测完成` : `当前「${scopeLabel}」没有可检测的角色`, 'ok');
      return;
    }

    state.chatScanning = true;
    state.chatStopRequested = false;
    renderControls();

    try {
      const syncPerRole = !onlyUnchecked && targets.length <= 3;

      // 重新检测数量较多时，先统一同步一次最新会话列表的 lastSessionId（涵盖刚载入的旧存档）
      if (!onlyUnchecked && !syncPerRole) {
        setStatus('正在同步各角色最新会话 ID...');
        try {
          const [chattedRows, favRows] = await Promise.all([
            fetchSessionList('false', '聊过列表'),
            fetchSessionList('true', '收藏列表'),
          ]);
          const latestSidMap = new Map();
          for (const row of [...chattedRows, ...favRows]) {
            if (row.lastSessionId) latestSidMap.set(row.id, row.lastSessionId);
          }
          state.roles.forEach((r) => {
            const newSid = latestSidMap.get(r.id);
            if (newSid) {
              r.lastSessionId = newSid;
              r.hasChatHistory = true;
            }
          });
        } catch (_) {}
      }

      let cursor = 0;
      let done = 0;
      let emptyCount = 0;
      let errCount = 0;
      let cooldownUntil = 0;
      let lastRender = 0;
      const total = targets.length;

      const worker = async () => {
        while (!state.chatStopRequested && cursor < total) {
          while (!state.chatStopRequested && Date.now() < cooldownUntil) {
            await sleep(300);
          }
          if (state.chatStopRequested) break;
          const r = targets[cursor++];
          if (!r) continue;
          let success = false;
          for (let attempt = 0; attempt < 2 && !state.chatStopRequested; attempt++) {
            try {
              const meta = await inspectSingleRoleChatMeta(r, syncPerRole);
              if (!isRoleInvalid(r) && !isRoleRemovedOrDeleted(r) && meta.total === 0) emptyCount++;
              success = true;
              break;
            } catch (err) {
              const kind = classifyDetailError(err);
              if (kind === 'ratelimit') {
                cooldownUntil = Math.max(cooldownUntil, Date.now() + 5500);
                setStatus('请求较快，等待 5 秒后自动继续...', 'warn');
                await sleep(5500);
                continue;
              }
              if (kind === 'deleted' || kind === 'expired') {
                if (r.linkStatus === 'unknown') r.linkStatus = kind;
                state.chatMetaMap.set(r.id, { total: 0, lastChatAt: 0, lastChatRaw: '', checkedAt: Date.now(), sessionId: r.lastSessionId || '', error: '' });
                success = true;
                break;
              }
              if (attempt === 1) {
                state.chatMetaMap.set(r.id, { total: 0, lastChatAt: 0, lastChatRaw: '', checkedAt: Date.now(), sessionId: r.lastSessionId || '', error: String(err?.message || err) });
                errCount++;
              } else {
                await sleep(600);
              }
            }
          }
          done++;
          if (success) scheduleSaveCache();
          const now = Date.now();
          if (now - lastRender > 320 || done === total) {
            lastRender = now;
            setProgress(`检测「${scopeLabel}」主对话 (${done}/${total})`, Math.round((done / total) * 100));
            setStatus(`检测「${scopeLabel}」进度 ${done}/${total} · 有效无记录 ${emptyCount} 张${errCount ? ` · 失败 ${errCount} 张` : ''}`);
            if (state.view === 'chat') renderAll();
          }
          await sleep(110);
        }
      };

      await Promise.all([worker(), worker()]);
      await saveCacheNow();
      const summary = `${state.chatStopRequested ? '已停止检测' : `「${scopeLabel}」检测完成`}：已核对 ${done} 张，有效无记录 ${emptyCount} 张${errCount ? `，失败 ${errCount} 张` : ''}`;
      setStatus(summary, errCount ? 'warn' : 'ok');
      showToast(summary, errCount ? 'warn' : 'ok');
    } catch (err) {
      setStatus(`检测失败：${err?.message || err}`, 'err');
      showToast(`检测失败：${err?.message || err}`, 'err');
    } finally {
      state.chatScanning = false;
      state.chatStopRequested = false;
      renderAll();
    }
  }

  async function runChatOrganizerSilentGreet() {
    if (state.chatGreetRunning || state.chatScanning) return;
    const msg = String(state.silentMessage || 'hi').trim() || 'hi';
    const targets = getChatOrganizerRoles(true).filter((r) => !isRoleInvalid(r) && state.chatSelectedIds.has(r.id));
    if (!targets.length) {
      showToast('请先勾选需要发送打招呼的角色', 'warn');
      return;
    }
    const ok = W.confirm(
      `即将使用 ${MUMU_MODEL.name} 向选中的 ${targets.length} 个角色发送：\n\n「${msg.slice(0, 120)}」\n\n· 后台静默发送，不跳转页面\n· 随机间隔 ${state.silentDelayMin}~${state.silentDelayMax} 秒\n\n确认继续？`
    );
    if (!ok) return;

    state.chatGreetRunning = true;
    state.chatGreetStopRequested = false;
    renderAll();

    let success = 0;
    let fail = 0;
    let firstErr = '';
    try {
      for (let i = 0; i < targets.length; i++) {
        if (state.chatGreetStopRequested) break;
        const r = targets[i];
        setProgress(`补发打招呼 (${i + 1}/${targets.length})`, Math.round(((i + 1) / targets.length) * 100));
        setStatus(`正在发送 (${i + 1}/${targets.length})：${r.name}`);
        try {
          await sendSilentMessage(r, msg);
          const now = Date.now();
          const prev = state.chatMetaMap.get(r.id);
          state.chatMetaMap.set(r.id, {
            total: Math.max(1, Number(prev?.total || 0) + 1),
            lastChatAt: now,
            lastChatRaw: formatDateTimeShort(now),
            checkedAt: now,
            sessionId: r.lastSessionId || '',
            error: '',
          });
          state.chatSelectedIds.delete(r.id);
          success++;
          scheduleSaveCache();
        } catch (err) {
          fail++;
          const reason = String(err?.message || err);
          if (!firstErr) firstErr = `${r.name}：${reason}`;
          if (i === 0) {
            setStatus(`首张发送失败，已停止：${reason}`, 'err');
            showToast(`首张发送失败：${reason}`, 'err');
            break;
          }
          if (/429|频繁|限流/i.test(reason)) {
            setStatus('请求较快，等待 8 秒后继续...', 'warn');
            await sleep(8000);
          }
        }
        renderMainList();
        if (i < targets.length - 1 && !state.chatGreetStopRequested) {
          const minMs = Math.max(500, Math.round(Number(state.silentDelayMin) * 1000));
          const maxMs = Math.max(minMs, Math.round(Number(state.silentDelayMax) * 1000));
          await jitterSleep(minMs, maxMs);
        }
      }
      await saveCacheNow();
      const summary = `${state.chatGreetStopRequested ? '已停止' : '补发完成'}：成功 ${success} 张，失败 ${fail} 张${firstErr ? `（${firstErr}）` : ''}`;
      setStatus(summary, fail ? 'warn' : 'ok');
      showToast(summary, fail ? 'warn' : 'ok');
    } finally {
      state.chatGreetRunning = false;
      state.chatGreetStopRequested = false;
      renderAll();
    }
  }

  // ---- 存档查询、跨存档统计（总轮数 & 初识日期）、完整导出 ----
  function buildSharedArchiveIdSet(role, allArchives) {
    const notOwn = new Set();
    const curSid = realSessionId(role?.lastSessionId);
    if (curSid) notOwn.add(curSid);
    if (Array.isArray(allArchives) && allArchives.length > 1) {
      const counts = new Map();
      for (const a of allArchives) {
        for (const c of getArchiveCandidateIds(a)) {
          counts.set(c.value, (counts.get(c.value) || 0) + 1);
        }
      }
      for (const [val, n] of counts.entries()) {
        if (n > 1) notOwn.add(val);
      }
    }
    return notOwn;
  }

  // 逐个探测存档真正对应的有效 sessionId（优先独立 ID，若返回 0 再完整兜底其余候选 ID）
  async function resolveBestArchiveSessionId(role, archive, allArchives = null) {
    const cands = getArchiveCandidateIds(archive);
    if (!cands.length) return { sessionId: '', total: 0 };

    const notOwn = buildSharedArchiveIdSet(role, allArchives || state.archiveMap.get(role.id));
    const ownCands = cands.filter((c) => !notOwn.has(c.value));
    const sharedCands = cands.filter((c) => notOwn.has(c.value));
    const ordered = [...ownCands, ...sharedCands];

    let bestSid = '';
    let bestTotal = -1;

    for (const c of ordered) {
      try {
        const res = await requestDialogPage(role.id, c.value, 1, 1);
        if (res.total > bestTotal) {
          bestTotal = res.total;
          bestSid = c.value;
        }
        // 如果独立候选 ID 已经查出真实消息，直接采纳
        if (res.total > 0 && !notOwn.has(c.value)) break;
      } catch (_) {}
      await sleep(70);
    }

    if (bestSid && bestTotal > 0) {
      archive.__resolvedSid = bestSid;
      archive.__resolvedTotal = bestTotal;
      scheduleSaveCache();
      return { sessionId: bestSid, total: bestTotal };
    }

    // 全部探测均为 0 时，记录存档字段名到日志方便定位
    addDiagLog('warn', `存档未探测到消息: ${role.name}`, `fields=${Object.keys(archive || {}).join(',')} | cands=${cands.map((x) => x.field).join(',')}`);
    const fallbackSid = ordered[0]?.value || '';
    return { sessionId: fallbackSid, total: Math.max(0, bestTotal) };
  }

  // 跨存档统计核心：总对话轮数（一来一回=1轮） + 最早一条消息时间（初识日期 & 已相识 XX 天，仅参考）
  async function computeRoleCrossArchiveStatsCore(role, options = {}) {
    const { skipSessionSync = false, silentProgress = false, shouldStop = () => false } = options;
    const id = String(role.id);

    // 1) 同步主会话 ID + 获取全部存档
    const latestSid = skipSessionSync
      ? realSessionId(role.lastSessionId)
      : await refreshLatestSessionIdForRole(role);

    let archives = state.archiveMap.get(id);
    if (!Array.isArray(archives)) {
      archives = await requestArchives(id);
      state.archiveMap.set(id, archives);
      if (archives.length > 0) role.hasChatHistory = true;
    }

    const countedBuckets = []; // { key, total }
    const seenKeys = new Set();
    const seenSigs = new Set();
    let earliestTs = 0;
    let earliestFallbackTs = 0;
    let mainTotal = 0;

    const recordTime = (ts) => {
      if (ts > 0 && (!earliestTs || ts < earliestTs)) earliestTs = ts;
    };
    const recordFallbackTime = (ts) => {
      if (ts > 0 && (!earliestFallbackTs || ts < earliestFallbackTs)) earliestFallbackTs = ts;
    };
    const scanRowsForEarliest = (rows) => {
      for (const row of rows || []) {
        recordTime(parseDateTimestamp(row?.createdTime || row?.updatedTime || row?.createdAt));
      }
    };

    // 2) 检查当前主对话
    if (latestSid && !shouldStop()) {
      try {
        const p1 = await requestDialogPage(id, latestSid, 1, 16);
        if (p1.total > 0) {
          scanRowsForEarliest(p1.rows);
          const firstId = String(p1.rows[0]?.dialogsId || p1.rows[0]?.dialogId || p1.rows[0]?.id || '');
          const sig = firstId ? `${p1.total}:${firstId}` : '';
          if (sig) seenSigs.add(sig);
          mainTotal = p1.total;
          seenKeys.add('sess:' + latestSid);
          countedBuckets.push({ key: 'sess:' + latestSid, total: p1.total });

          const lastPage = Math.max(1, Math.ceil(p1.total / 16));
          if (lastPage > 1 && !shouldStop()) {
            try {
              const tail = await requestDialogPage(id, latestSid, lastPage, 16);
              scanRowsForEarliest(tail.rows);
              if (!tail.rows.length) {
                const exact = await requestDialogPage(id, latestSid, p1.total, 1);
                scanRowsForEarliest(exact.rows);
              }
            } catch (_) {}
          }
        }
      } catch (err) {
        if (classifyDetailError(err) === 'ratelimit') throw err;
      }
    }

    // 3) 逐个统计历史存档（优先使用官方 /api/sessions/export/query_dialogs?archiveId=...）
    for (let i = 0; i < archives.length; i++) {
      if (shouldStop()) break;
      const a = archives[i];
      recordFallbackTime(parseDateTimestamp(a?.createdAt || a?.updatedAt));
      if (!silentProgress) {
        setProgress(`统计存档 (${i + 1}/${Math.max(1, archives.length)})`, 15 + Math.round(((i + 1) / Math.max(1, archives.length)) * 80));
      }
      const aid = getArchiveRecordId(a);
      let handled = false;

      if (aid != null) {
        try {
          const p1 = await requestArchiveExportDialogPage(aid, 1, 80);
          if (p1.total > 0 || p1.rows.length > 0) {
            const total = Math.max(p1.total, p1.rows.length);
            a.__resolvedTotal = total;
            scanRowsForEarliest(p1.rows);

            const firstId = String(p1.rows[0]?.dialogsId || p1.rows[0]?.dialogId || p1.rows[0]?.id || '');
            const sig = firstId ? `${total}:${firstId}` : '';
            const bKey = 'arch:' + aid;

            if (!seenKeys.has(bKey) && (!sig || !seenSigs.has(sig))) {
              seenKeys.add(bKey);
              if (sig) seenSigs.add(sig);
              countedBuckets.push({ key: bKey, total });
            }

            const lastPage = Math.max(1, Math.ceil(total / 80));
            if (lastPage > 1 && !shouldStop()) {
              try {
                const tail = await requestArchiveExportDialogPage(aid, lastPage, 80);
                scanRowsForEarliest(tail.rows);
              } catch (e2) {
                if (classifyDetailError(e2) === 'ratelimit') throw e2;
              }
            }
            handled = true;
          }
        } catch (err) {
          if (classifyDetailError(err) === 'ratelimit') throw err;
        }
      }

      // 若官方接口未返回数据，回落到旧会话 ID 探测
      if (!handled && !shouldStop()) {
        const resolved = await resolveBestArchiveSessionId(role, a, archives);
        if (resolved.sessionId && resolved.total > 0 && !seenKeys.has('sess:' + resolved.sessionId)) {
          seenKeys.add('sess:' + resolved.sessionId);
          countedBuckets.push({ key: 'sess:' + resolved.sessionId, total: resolved.total });
          try {
            const lastPage = Math.max(1, Math.ceil(resolved.total / 16));
            const tail = await requestDialogPage(id, resolved.sessionId, lastPage, 16);
            scanRowsForEarliest(tail.rows);
          } catch (e3) {
            if (classifyDetailError(e3) === 'ratelimit') throw e3;
          }
        }
      }
      await sleep(silentProgress ? 55 : 70);
    }

    const totalMessages = countedBuckets.reduce((sum, b) => sum + Number(b.total || 0), 0);
    const totalRounds = Math.floor(totalMessages / 2);
    const finalFirstTs = earliestTs || earliestFallbackTs;

    const statsObj = {
      totalRounds,
      totalMessages,
      mainTotal,
      sessionCount: countedBuckets.length,
      firstMetTs: finalFirstTs,
      checkedAt: Date.now(),
    };
    state.roleStatsMap.set(id, statsObj);
    return statsObj;
  }

  async function computeRoleCrossArchiveStats(role) {
    const id = String(role.id);
    if (state.roleStatsLoadingIds.has(id) || state.statsBatchScanning) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }

    state.roleStatsLoadingIds.add(id);
    renderMainList();

    try {
      setStatus(`正在统计「${role.name}」跨存档轮数与初识日期...`);
      setProgress(`统计「${role.name}」`, 8);
      const statsObj = await computeRoleCrossArchiveStatsCore(role, { skipSessionSync: false, silentProgress: false });
      await saveCacheNow();

      const daysText = statsObj.firstMetTs
        ? `初识 ${formatDateOnly(statsObj.firstMetTs)}（已相识 ${calcDaysSince(statsObj.firstMetTs)} 天）`
        : '暂未获取初识日期';
      const msg = `「${role.name}」统计完成：累计 ${statsObj.totalRounds} 轮（${statsObj.totalMessages} 条消息 · ${statsObj.sessionCount} 个会话），${daysText}（仅参考）`;
      setProgress('统计完成', 100);
      setStatus(msg, 'ok');
      showToast(msg, 'ok');
    } catch (err) {
      setStatus(`统计失败：${err?.message || err}`, 'err');
      showToast(`统计失败：${err?.message || err}`, 'err');
    } finally {
      state.roleStatsLoadingIds.delete(id);
      renderAll();
    }
  }

  async function loadArchivesForSingleRole(role, forceRefresh = false) {
    const id = String(role.id);
    if (state.archiveLoadingIds.has(id)) return;
    if (!forceRefresh && Array.isArray(state.archiveMap.get(id))) {
      if (state.archiveExpandedIds.has(id)) {
        state.archiveExpandedIds.delete(id);
      } else {
        state.archiveExpandedIds.clear();
        state.archiveExpandedIds.add(id);
      }
      renderMainList();
      return;
    }
    state.archiveLoadingIds.add(id);
    state.archiveExpandedIds.clear();
    state.archiveExpandedIds.add(id);
    renderMainList();
    try {
      const rows = await requestArchives(id);
      state.archiveMap.set(id, rows);
      if (rows.length > 0) role.hasChatHistory = true;
      scheduleSaveCache();
      showToast(`「${role.name}」找到 ${rows.length} 个存档`, 'ok');
    } catch (err) {
      state.archiveMap.set(id, { error: String(err?.message || err) });
      showToast(`读取「${role.name}」存档失败：${err?.message || err}`, 'err');
    } finally {
      state.archiveLoadingIds.delete(id);
      renderAll();
    }
  }

  // 轻量扫描角色存档列表（支持按当前分类/搜索筛选结果局部扫描与更新）
  async function scanAllRoleArchives(onlyUnchecked = false, customTargets = null, scopeLabel = '全部') {
    if (state.archiveScanning || state.statsBatchScanning || state.archiveExportJob) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }

    state.archiveScanning = true;
    state.archiveStopRequested = false;
    renderControls();

    try {
      if (!state.roles.length) {
        setStatus('正在拉取角色列表...');
        setProgress('拉取角色列表', 8);
        const [chattedRows, favRows] = await Promise.all([
          fetchSessionList('false', '聊过列表'),
          fetchSessionList('true', '收藏列表'),
        ]);
        const merged = new Map();
        for (const r of [...chattedRows, ...favRows]) {
          const prev = merged.get(r.id);
          merged.set(r.id, prev ? mergeRoleItem(prev, r) : r);
        }
        state.roles = [...merged.values()];
        await saveCacheNow();
      }

      const sourcePool = Array.isArray(customTargets) ? customTargets : state.roles;
      const candidates = sourcePool.filter((r) => {
        if (!r || !r.id) return false;
        if (onlyUnchecked && Array.isArray(state.archiveMap.get(r.id))) return false;
        return Array.isArray(customTargets) ? true : Boolean(r.hasChatHistory || r.lastSessionId || r.isFav);
      });

      if (!candidates.length) {
        showToast(onlyUnchecked ? `当前「${scopeLabel}」范围已全部扫描完毕` : `当前「${scopeLabel}」范围没有可扫描的角色`, 'ok');
        return;
      }

      let cursor = 0;
      let done = 0;
      let withArchiveRoles = 0;
      let totalArchiveCount = 0;
      let cooldownUntil = 0;
      let lastRender = 0;
      const total = candidates.length;

      const worker = async () => {
        while (!state.archiveStopRequested && cursor < total) {
          while (!state.archiveStopRequested && Date.now() < cooldownUntil) {
            await sleep(300);
          }
          if (state.archiveStopRequested) break;
          const r = candidates[cursor++];
          if (!r) continue;
          for (let attempt = 0; attempt < 2 && !state.archiveStopRequested; attempt++) {
            try {
              const rows = await requestArchives(r.id);
              state.archiveMap.set(r.id, rows);
              if (rows.length > 0) {
                r.hasChatHistory = true;
                withArchiveRoles++;
                totalArchiveCount += rows.length;
              }
              scheduleSaveCache();
              break;
            } catch (err) {
              const kind = classifyDetailError(err);
              if (kind === 'ratelimit') {
                cooldownUntil = Math.max(cooldownUntil, Date.now() + 5500);
                setStatus('请求较快，等待 5 秒后自动继续...', 'warn');
                await sleep(5500);
                continue;
              }
              if (attempt === 1) {
                state.archiveMap.set(r.id, { error: String(err?.message || err) });
              } else {
                await sleep(500);
              }
            }
          }
          done++;
          const now = Date.now();
          if (now - lastRender > 650 || done === total) {
            lastRender = now;
            setProgress(`扫描${scopeLabel}存档 (${done}/${total})`, Math.round((done / total) * 100));
            setStatus(`已扫「${scopeLabel}」${done}/${total} 个角色 · 发现 ${withArchiveRoles} 个有存档（共 ${totalArchiveCount} 档）`);
            if (state.view === 'archives') renderAll();
          }
          await sleep(85);
        }
      };

      await Promise.all([worker(), worker(), worker()]);
      await saveCacheNow();
      const summary = `${state.archiveStopRequested ? '已停止扫描' : `「${scopeLabel}」存档扫描完成`}：共核对 ${done} 张，发现 ${withArchiveRoles} 个角色有存档（累计 ${totalArchiveCount} 档）`;
      setProgress(state.archiveStopRequested ? '已手动停止' : '扫描完成', 100);
      setStatus(summary, 'ok');
      showToast(summary, 'ok');
    } catch (err) {
      setStatus(`存档扫描失败：${err?.message || err}`, 'err');
      showToast(`存档扫描失败：${err?.message || err}`, 'err');
    } finally {
      state.archiveScanning = false;
      state.archiveStopRequested = false;
      renderAll();
    }
  }

  // 独立按需按钮：批量计算跨存档轮数与初识日期（支持按当前分类/搜索筛选结果局部计算）
  async function scanAllRolesStatsBatch(onlyUnchecked = true, customTargets = null, scopeLabel = '全部') {
    if (state.statsBatchScanning || state.archiveScanning || state.archiveExportJob) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }

    state.statsBatchScanning = true;
    state.statsBatchStopRequested = false;
    renderControls();

    try {
      const isFullScope = !Array.isArray(customTargets);
      if (!state.roles.length || (isFullScope && !onlyUnchecked)) {
        setStatus('正在同步最新会话与收藏列表...');
        setProgress('准备轮数计算', 5);
        try {
          const [chattedRows, favRows] = await Promise.all([
            fetchSessionList('false', '聊过列表'),
            fetchSessionList('true', '收藏列表'),
          ]);
          if (state.statsBatchStopRequested) return;
          const map = new Map(state.roles.map((r) => [r.id, r]));
          for (const r of [...chattedRows, ...favRows]) {
            const prev = map.get(r.id);
            if (prev) {
              const merged = mergeRoleItem(prev, r);
              if (r.lastSessionId) merged.lastSessionId = r.lastSessionId;
              map.set(r.id, merged);
            } else {
              map.set(r.id, r);
            }
          }
          state.roles = [...map.values()];
          await saveCacheNow();
        } catch (_) {}
      }

      const sourcePool = Array.isArray(customTargets) ? customTargets : state.roles;
      const withArchRoles = [];
      const noArchChattedRoles = [];
      for (const r of sourcePool) {
        if (!r || !r.id) continue;
        const arch = state.archiveMap.get(r.id);
        const hasArch = Array.isArray(arch) && arch.length > 0;
        const st = state.roleStatsMap.get(r.id);
        const needStats = !onlyUnchecked || !st || Boolean(st.error);
        if (!needStats) continue;
        if (hasArch) withArchRoles.push(r);
        else if (r.hasChatHistory || r.lastSessionId) noArchChattedRoles.push(r);
      }

      withArchRoles.sort((a, b) => {
        const ca = Array.isArray(state.archiveMap.get(a.id)) ? state.archiveMap.get(a.id).length : 0;
        const cb = Array.isArray(state.archiveMap.get(b.id)) ? state.archiveMap.get(b.id).length : 0;
        return cb - ca;
      });

      const targets = [
        ...withArchRoles.map((r) => ({ role: r, hasArch: true })),
        ...noArchChattedRoles.map((r) => ({ role: r, hasArch: false })),
      ];

      if (!targets.length) {
        const tip = `当前「${scopeLabel}」范围的轮数与初识日期都已计算完成`;
        setStatus(tip, 'ok');
        showToast(tip, 'ok');
        return;
      }

      let cursor = 0;
      let done = 0;
      let okN = 0;
      let errN = 0;
      let cooldownUntil = 0;
      let lastRender = 0;
      const total = targets.length;
      const syncPerRole = !isFullScope && total <= 12;

      const worker = async () => {
        while (!state.statsBatchStopRequested && cursor < total) {
          while (!state.statsBatchStopRequested && Date.now() < cooldownUntil) {
            await sleep(300);
          }
          if (state.statsBatchStopRequested) break;
          const task = targets[cursor++];
          if (!task) continue;
          const r = task.role;
          let success = false;

          for (let attempt = 0; attempt < 2 && !state.statsBatchStopRequested; attempt++) {
            try {
              await computeRoleCrossArchiveStatsCore(r, {
                skipSessionSync: !syncPerRole,
                silentProgress: true,
                shouldStop: () => state.statsBatchStopRequested,
              });
              okN++;
              success = true;
              break;
            } catch (err) {
              const kind = classifyDetailError(err);
              if (kind === 'ratelimit') {
                cooldownUntil = Math.max(cooldownUntil, Date.now() + 6000);
                setStatus('请求较快，等待 6 秒后自动继续计算...', 'warn');
                await sleep(6000);
                continue;
              }
              if (attempt === 1) {
                errN++;
              } else {
                await sleep(600);
              }
            }
          }

          done++;
          if (success) scheduleSaveCache();

          const now = Date.now();
          if (now - lastRender > 800 || done === total) {
            lastRender = now;
            setProgress(`计算${scopeLabel}轮数 (${done}/${total})`, Math.round((done / total) * 100));
            setStatus(`正在计算「${scopeLabel}」轮数 (${done}/${total}) · 已完成 ${okN} 卡${errN ? ` · 失败 ${errN}` : ''}`);
            if (state.view === 'archives') renderMainList();
          }
          await sleep(110);
        }
      };

      await Promise.all([worker(), worker()]);
      await saveCacheNow();
      const summary = `${state.statsBatchStopRequested ? '已停止计算' : `「${scopeLabel}」轮数与初识计算完成`}：已统计 ${okN} 个角色${errN ? `（失败 ${errN}）` : ''}（仅参考）`;
      setProgress(state.statsBatchStopRequested ? '已手动停止' : '计算完成', 100);
      setStatus(summary, errN ? 'warn' : 'ok');
      showToast(summary, errN ? 'warn' : 'ok');
    } catch (err) {
      setStatus(`批量计算失败：${err?.message || err}`, 'err');
      showToast(`批量计算失败：${err?.message || err}`, 'err');
    } finally {
      state.statsBatchScanning = false;
      state.statsBatchStopRequested = false;
      renderAll();
    }
  }

  function getDialogRowUniqueId(r) {
    if (!r || typeof r !== 'object') return '';
    const v = r.dialogsId ?? r.dialogId ?? r.dialog_id ?? r.messageId ?? r.message_id ?? r.msgId ?? r.id ?? '';
    const s = String(v ?? '').trim();
    return s;
  }

  // 通用完整分页读取器（同时适配官方存档导出接口与主对话接口，修复空ID误判重复页与大档中断问题）
  async function readDialogsCompleteWithFetcher(fetchPage, job, pageSize, modeLabel = '') {
    const collected = [];
    const seenIds = new Set();
    const pageSigs = new Set();
    let expectedTotal = 0;
    let expectedTotalPages = 0;
    let reachedEnd = false;
    let abortedByError = '';
    let lastUiUpdate = 0;
    let charCount = 0;
    let consecutiveDupPages = 0;

    for (let page = 1; page <= 8000; page++) {
      if (job.cancel || job.stopAndSave) break;
      let res = null;
      let lastErr = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        if (job.cancel || job.stopAndSave) break;
        try {
          res = await fetchPage(page, pageSize);
          lastErr = null;
          break;
        } catch (err) {
          lastErr = err;
          const kind = classifyDetailError(err);
          if (kind === 'ratelimit') {
            const waitMs = Math.min(18000, 4500 * (attempt + 1));
            setStatus(`导出请求较快，等待 ${Math.round(waitMs / 1000)} 秒后继续（已读 ${collected.length} 条）...`, 'warn');
            await sleep(waitMs);
            continue;
          }
          if (kind === 'auth') throw err;
          if (attempt < 4) {
            const waitMs = 1200 * (attempt + 1);
            setStatus(`第 ${page} 页波动，${(waitMs / 1000).toFixed(1)} 秒后自动重试 (${attempt + 1}/4)...`, 'warn');
            await sleep(waitMs);
          }
        }
      }

      if (job.cancel || job.stopAndSave) break;
      if (!res) {
        if (collected.length > 0) {
          abortedByError = String(lastErr?.message || lastErr || '请求超时');
          addDiagLog('warn', `分页读取第 ${page} 页连续失败，保留已读 ${collected.length} 条`, abortedByError);
          break;
        }
        throw lastErr || new Error('读取对话失败');
      }

      if (page === 1) {
        const rawTopKeys = res.raw && typeof res.raw === 'object' ? Object.keys(res.raw).join(',') : typeof res.raw;
        const rawDataKeys = res.raw?.data && typeof res.raw.data === 'object' && !Array.isArray(res.raw.data)
          ? Object.keys(res.raw.data).join(',')
          : (Array.isArray(res.raw?.data) ? `Array(${res.raw.data.length})` : '');
        const sampleRowKeys = res.rows[0] ? Object.keys(res.rows[0]).slice(0, 12).join(',') : '';
        // skip verbose probe log
      }

      if (res.hasTotal && res.total > expectedTotal) expectedTotal = res.total;
      if (res.totalPages && res.totalPages > expectedTotalPages) expectedTotalPages = res.totalPages;
      job.pages = page;
      job.total = expectedTotal;

      const rows = res.rows;
      if (!rows.length) {
        reachedEnd = true;
        break;
      }

      const rowPrints = [];
      let newAdded = 0;

      for (let ri = 0; ri < rows.length; ri++) {
        const r = rows[ri];
        const rid = getDialogRowUniqueId(r);
        const speaker = normalizeDialogSpeakerRole(r);
        const text = plainDialogTextFast(r);
        const timeStr = String(r.createdTime || r.updatedTime || r.createdAt || r.createTime || '');
        const print = rid || `${speaker}|${timeStr}|${text.length}|${text.slice(0, 40)}|${text.slice(-24)}`;
        rowPrints.push(print);

        // 只有在确实拿到唯一 ID 或非空时间戳/正文时才跨页去重，避免多条完全相同短句（如多次发 "1"）被误删
        const dedupeKey = rid ? `id:${rid}` : (timeStr ? `tm:${speaker}|${timeStr}|${text.length}|${text.slice(0, 48)}` : '');
        if (dedupeKey && seenIds.has(dedupeKey)) continue;
        if (dedupeKey) seenIds.add(dedupeKey);

        newAdded++;
        charCount += text.length;
        collected.push({
          dialogsId: rid,
          role: speaker,
          time: timeStr,
          ts: parseDateTimestamp(timeStr),
          text,
        });
      }

      const sig = `${rows.length}:${rowPrints[0] || ''}::${rowPrints[rowPrints.length - 1] || ''}::${rowPrints.slice(0, 8).join('|')}`;
      if (pageSigs.has(sig)) {
        if (newAdded === 0) {
          reachedEnd = true;
          break;
        }
        consecutiveDupPages++;
        if (consecutiveDupPages >= 2) {
          reachedEnd = true;
          break;
        }
      } else {
        pageSigs.add(sig);
        consecutiveDupPages = 0;
      }

      job.fetched = collected.length;
      job.chars = charCount;

      const now = Date.now();
      if (now - lastUiUpdate > 240) {
        lastUiUpdate = now;
        const pct = expectedTotal > 0
          ? Math.min(99, Math.round((collected.length / expectedTotal) * 100))
          : (expectedTotalPages > 0 ? Math.min(99, Math.round((page / expectedTotalPages) * 100)) : Math.min(95, page * 3));
        const wan = (charCount / 10000).toFixed(1);
        setProgress(`导出 (${collected.length}${expectedTotal ? '/' + expectedTotal : ''} 条)`, pct);
        setStatus(`正在读取「${job.roleName} · ${job.label}」${modeLabel ? `(${modeLabel})` : ''}：第 ${page} 页 · ${collected.length}${expectedTotal ? '/' + expectedTotal : ''} 条 · 约 ${wan} 万字`);
        if (state.view === 'archives' || state.view === 'chat') renderControls();
      }

      const doneByExplicit = res.explicitHasNext === false;
      const doneByTotal = expectedTotal > 0 && collected.length >= expectedTotal;
      const doneByTotalPages = expectedTotalPages > 0 && page >= expectedTotalPages && (expectedTotal === 0 || collected.length >= expectedTotal);
      if (doneByExplicit || doneByTotal || doneByTotalPages) {
        reachedEnd = true;
        break;
      }
      await sleep(75);
    }

    const complete = !abortedByError && reachedEnd && (expectedTotal === 0 || collected.length >= expectedTotal);
    return { collected, expectedTotal, reachedEnd, complete, charCount, abortedByError };
  }

  // 自动识别消息时间方向，确保导出的文本始终为「从早到晚」的正常阅读顺序
  function ensureChronologicalOrder(messages, defaultReverseIfNoTime = true) {
    if (!messages || messages.length < 2) return messages;
    let firstTs = 0;
    let lastTs = 0;
    for (let i = 0; i < messages.length; i++) {
      if (messages[i].ts > 0) { firstTs = messages[i].ts; break; }
    }
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].ts > 0) { lastTs = messages[i].ts; break; }
    }
    if (firstTs > 0 && lastTs > 0) {
      if (firstTs > lastTs) messages.reverse();
      return messages;
    }
    if (defaultReverseIfNoTime) messages.reverse();
    return messages;
  }

  // 针对百万字级超长聊天/存档的纯文本流式安全导出（只在存档页调用）
  async function exportSessionOrArchiveTxt(role, archive = null, archiveIdx = 0, exportMode = 'original') {
    if (state.archiveExportJob) {
      showToast('当前已有存档正在导出，请稍候或先停止', 'warn');
      return;
    }
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }

    const label = archive ? getArchiveDisplayTitle(archive, archiveIdx) : '当前主对话';
    const job = {
      roleId: role.id,
      roleName: getRoleDisplayName(role),
      label,
      pages: 0,
      fetched: 0,
      total: 0,
      chars: 0,
      stopAndSave: false,
      cancel: false,
    };
    state.archiveExportJob = job;
    renderControls();

    try {
      let result = null;
      let usedOfficialExportApi = false;

      if (archive) {
        const aid = getArchiveRecordId(archive);
        if (aid != null) {
          setStatus(`正在通过官方存档导出接口读取「${role.name} · ${label}」...`);
          try {
            result = await readDialogsCompleteWithFetcher(
              (page, size) => requestArchiveExportDialogPage(aid, page, size),
              job,
              80,
              '官方存档接口'
            );
            if (result && result.collected.length > 0) {
              usedOfficialExportApi = true;
              archive.__resolvedTotal = Math.max(result.expectedTotal, result.collected.length);
              scheduleSaveCache();
            }
          } catch (err) {
            addDiagLog('warn', `官方存档接口读取失败，尝试会话接口兜底: archiveId=${aid}`, err?.message || String(err));
          }
        }

        // 若官方存档导出接口返回空或异常，兜底使用旧会话查询接口
        if (!job.cancel && !job.stopAndSave && (!result || !result.collected.length)) {
          setStatus(`正在定位「${role.name} · ${label}」会话...`);
          const resolved = await resolveBestArchiveSessionId(role, archive, state.archiveMap.get(role.id));
          if (resolved.sessionId) {
            job.pages = 0; job.fetched = 0; job.chars = 0;
            result = await readDialogsCompleteWithFetcher(
              (page, size) => requestDialogPage(role.id, resolved.sessionId, page, size),
              job,
              50,
              '会话接口'
            );
            if (!job.cancel && !job.stopAndSave && !result.complete && result.expectedTotal > result.collected.length) {
              job.pages = 0; job.fetched = 0; job.chars = 0;
              result = await readDialogsCompleteWithFetcher(
                (page, size) => requestDialogPage(role.id, resolved.sessionId, page, size),
                job,
                16,
                '16条/页核对'
              );
            }
          }
        }
      } else {
        setStatus(`正在同步「${role.name}」当前主对话...`);
        const sessionId = await refreshLatestSessionIdForRole(role);
        if (!sessionId) {
          showToast('当前角色没有有效的主对话会话', 'warn');
          return;
        }
        result = await readDialogsCompleteWithFetcher(
          (page, size) => requestDialogPage(role.id, sessionId, page, size),
          job,
          50,
          '主对话'
        );
        if (!job.cancel && !job.stopAndSave && !result.complete && result.expectedTotal > result.collected.length) {
          addDiagLog('warn', `主对话快速分页不完整 (${result.collected.length}/${result.expectedTotal})，切换 16 条/页重读`, job.roleName);
          job.pages = 0; job.fetched = 0; job.chars = 0;
          result = await readDialogsCompleteWithFetcher(
            (page, size) => requestDialogPage(role.id, sessionId, page, size),
            job,
            16,
            '16条/页核对'
          );
        }
      }

      if (job.cancel) {
        setStatus('已取消存档导出', 'warn');
        showToast('已取消导出', 'warn');
        return;
      }

      if (!result || !result.collected.length) {
        setStatus(`「${job.roleName} · ${label}」没有读取到聊天消息`, 'warn');
        showToast('该存档暂无可导出的聊天内容', 'warn');
        return;
      }

      const { collected, expectedTotal, reachedEnd } = result;
      ensureChronologicalOrder(collected, !usedOfficialExportApi);

      const isCleanMode = exportMode === 'clean';
      const scopeKey = getPreviewScopeKey(role, archive);

      // 自动读取角色开场白（greeting）并拼在最开头（原版与纯净阅读版均包含）
      let greetingText = '';
      try {
        const rawGreeting = await fetchRoleGreeting(role);
        if (rawGreeting) {
          const cleanedG = cleanDialogFragment(rawGreeting);
          if (cleanedG && !isGreetingDuplicatedWithFirst(cleanedG, collected[0])) {
            greetingText = cleanedG;
          }
        }
      } catch (_) {}

      const exportEntries = [];
      let totalHiddenRemoved = 0;
      let finalCharCount = 0;

      if (greetingText) {
        let gOut = greetingText;
        if (isCleanMode) {
          gOut = formatPreviewDisplayText(gOut, true, false);
          const hid = applyPreviewHiddenToMessage(scopeKey, 'greeting', gOut);
          gOut = hid.text;
          totalHiddenRemoved += hid.hiddenApplied;
        }
        if (gOut) {
          finalCharCount += gOut.length;
          exportEntries.push({ isGreeting: true, num: 0, role: 'assistant', time: '', text: gOut });
        }
      }

      for (let i = 0; i < collected.length; i++) {
        const m = collected[i];
        const num = i + 1;
        let outText = m.text;
        if (isCleanMode) {
          outText = formatPreviewDisplayText(outText, true, false);
          const msgKey = buildDialogMsgKey(m, num);
          const hid = applyPreviewHiddenToMessage(scopeKey, msgKey, outText);
          outText = hid.text;
          totalHiddenRemoved += hid.hiddenApplied;
          if (!outText) continue;
        }
        finalCharCount += outText.length;
        exportEntries.push({ isGreeting: false, num, role: m.role, time: m.time, text: outText });
      }

      const userCount = collected.filter((m) => m.role === 'user').length;
      const charMsgCount = collected.filter((m) => m.role === 'assistant').length;
      const rounds = Math.floor(collected.length / 2);
      const modeDesc = isCleanMode
        ? `纯净阅读版（已隐藏标签/代码符号${totalHiddenRemoved ? ` · 已剔除 ${totalHiddenRemoved} 处划选隐藏内容` : ''}）`
        : '原版（无删减）';

      addDiagLog('info', `导出存档完成: ${job.roleName} · ${label}`, `版本=${modeDesc}, 方式=${usedOfficialExportApi ? '官方存档接口' : '会话接口'}, 开场白=${greetingText ? '有' : '无'}, 总计=${collected.length}/${expectedTotal}, 字数=${finalCharCount}`);

      const headerLines = [
        `角色：${job.roleName}`,
        `来源：${label}`,
        `导出版本：${modeDesc}`,
        `开场白：${greetingText ? '已附带在正文最开头' : '无（角色未设置或已下架）'}`,
        `导出时间：${new Date().toLocaleString('zh-CN')}`,
        `消息条数：${collected.length}${expectedTotal ? ` / ${expectedTotal}` : ''}（我 ${userCount} 条 · 角色 ${charMsgCount} 条 · 约 ${rounds} 轮）`,
        `总字数：约 ${finalCharCount.toLocaleString('zh-CN')} 字`,
        `完整性：${result.complete && !job.stopAndSave ? '已完整读取至末尾' : (result.abortedByError ? `部分导出（中途接口中断：${result.abortedByError}）` : '部分导出（已手动停止或接口分页受限）')}`,
        '==================================================',
        '',
      ];

      const blobParts = ['\uFEFF', headerLines.join('\n')];
      const CHUNK = 200;
      for (let i = 0; i < exportEntries.length; i += CHUNK) {
        const slice = exportEntries.slice(i, i + CHUNK);
        const block = slice.map((m) => {
          if (m.isGreeting) {
            return `【开场白 · ${job.roleName}】\n${m.text}\n`;
          }
          const tPart = m.time ? ` [${formatDateTimeShort(m.time)}]` : '';
          return `#${m.num}${tPart} ${dialogSpeakerLabel(m.role, job.roleName)}\n${m.text}\n`;
        }).join('\n');
        blobParts.push(block, '\n');
      }

      const safeFile = (s) => String(s || '').replace(/[\\/:*?"<>|\r\n]+/g, '_').trim().slice(0, 40) || '存档';
      const dateStr = new Date().toISOString().slice(0, 10);
      const suffix = isCleanMode ? '_纯净版' : '';
      const filename = `${safeFile(job.roleName)}_${safeFile(label)}${suffix}_${dateStr}.txt`;
      const blob = new Blob(blobParts, { type: 'text/plain;charset=utf-8' });
      downloadBlobFile(filename, blob);

      const wanFinal = (finalCharCount / 10000).toFixed(1);
      const doneMsg = `${isCleanMode ? '纯净版' : '原版'}导出完成：${greetingText ? '含开场白 + ' : ''}共 ${collected.length} 条（约 ${wanFinal} 万字）`;
      setProgress('导出完成', 100);
      setStatus(doneMsg, 'ok');
      showToast(doneMsg, 'ok');
    } catch (err) {
      addDiagLog('error', `存档导出失败: ${job.roleName} - ${label}`, err?.message || String(err));
      setStatus(`存档导出失败：${err?.message || err}`, 'err');
      showToast(`存档导出失败：${err?.message || err}`, 'err');
    } finally {
      state.archiveExportJob = null;
      renderAll();
    }
  }

  function getCurrentChattingRoleId() {
    try {
      const u = new URL(W.location.href);
      if (!/^\/chat(?:\/|$)/i.test(u.pathname)) return '';
      const directId = String(u.searchParams.get('roleId') || u.searchParams.get('characterId') || '').trim();
      if (directId) return directId;
      const pathMatch = u.pathname.match(/^\/chat\/([0-9a-f-]{12,})/i);
      if (pathMatch && pathMatch[1]) return pathMatch[1];
      const sc = String(u.searchParams.get('shareCode') || '').trim();
      if (sc) {
        const hit = state.roles.find((r) => r.shareCode === sc || state.shareCodeCache.get(r.id) === sc);
        if (hit) return hit.id;
      }
      const sid = realSessionId(u.searchParams.get('sessionId'));
      if (sid) {
        const hit = state.roles.find((r) => realSessionId(r.lastSessionId) === sid);
        if (hit) return hit.id;
      }
    } catch (_) {}
    return '';
  }

  function getArchiveViewRoles() {
    const q = String(state.archiveSearchQuery || '').trim().toLocaleLowerCase('zh-CN');
    const list = state.roles.filter((r) => {
      const arch = state.archiveMap.get(r.id);
      const hasList = Array.isArray(arch);
      const count = hasList ? arch.length : -1;

      if (state.archiveFilterMode === 'has' && !(count > 0)) return false;
      if (state.archiveFilterMode === 'removed' && !isRoleRemovedOrDeleted(r)) return false;
      if (state.archiveFilterMode === 'unchecked' && hasList) return false;

      if (!q) return true;
      const archNames = hasList ? arch.map((a, idx) => getArchiveDisplayTitle(a, idx)).join(' ') : '';
      const remark = getRoleRemark(r.id);
      const hay = `${remark} ${r.name} ${r.authorName} ${r.authorId} ${r.id} ${archNames}`.toLocaleLowerCase('zh-CN');
      return q.split(/\s+/).filter(Boolean).every((term) => hay.includes(term));
    });

    const getRounds = (r) => {
      const st = state.roleStatsMap.get(r.id);
      return st && !st.error && Number.isFinite(st.totalRounds) ? st.totalRounds : -1;
    };
    const getFirstMet = (r) => {
      const st = state.roleStatsMap.get(r.id);
      return st && !st.error && st.firstMetTs > 0 ? st.firstMetTs : 0;
    };
    const getArchCnt = (r) => {
      const a = state.archiveMap.get(r.id);
      return Array.isArray(a) ? a.length : -1;
    };

    const activeChatId = (state.archiveFilterMode === 'all' || state.archiveFilterMode === 'has')
      ? getCurrentChattingRoleId()
      : '';
    const sortMode = state.archiveSortMode || 'rounds-desc';
    list.sort((a, b) => {
      if (activeChatId) {
        const aAct = a.id === activeChatId ? 1 : 0;
        const bAct = b.id === activeChatId ? 1 : 0;
        if (aAct !== bAct) return bAct - aAct;
      }
      if (sortMode === 'rounds-desc') {
        const ra = getRounds(a);
        const rb = getRounds(b);
        if (rb !== ra) return rb - ra;
        const ca = getArchCnt(a);
        const cb = getArchCnt(b);
        if (cb !== ca) return cb - ca;
        return (a.name || '').localeCompare(b.name || '', 'zh-CN');
      }
      if (sortMode === 'first-met-asc') {
        const fa = getFirstMet(a);
        const fb = getFirstMet(b);
        if (fa > 0 && fb > 0 && fa !== fb) return fa - fb;
        if ((fa > 0) !== (fb > 0)) return fa > 0 ? -1 : 1;
        const ra = getRounds(a);
        const rb = getRounds(b);
        if (rb !== ra) return rb - ra;
        return (a.name || '').localeCompare(b.name || '', 'zh-CN');
      }
      if (sortMode === 'archives-desc') {
        const ca = getArchCnt(a);
        const cb = getArchCnt(b);
        if (cb !== ca) return cb - ca;
        const ra = getRounds(a);
        const rb = getRounds(b);
        if (rb !== ra) return rb - ra;
        return (a.name || '').localeCompare(b.name || '', 'zh-CN');
      }
      return (a.name || '').localeCompare(b.name || '', 'zh-CN');
    });
    return list;
  }

  // ══════════════════════════════════════════════════════
  // 11. 筛选与 Excel 导出
  // ══════════════════════════════════════════════════════
  function getStatusLabel(r) {
    if (r.linkStatus === 'active') return '正常';
    if (r.linkStatus === 'expired') return '分享已失效';
    if (r.linkStatus === 'deleted') return '已删除/下架';
    return '待确认';
  }

  function getRoleUrl(r) {
    return `${ORIGIN}/chat?roleId=${encodeURIComponent(r.id)}`;
  }

  function getSessionUrl(r) {
    const sid = realSessionId(r.lastSessionId);
    return sid
      ? `${ORIGIN}/chat?roleId=${encodeURIComponent(r.id)}&sessionId=${encodeURIComponent(sid)}`
      : getRoleUrl(r);
  }

  function toggleTagTokenInQuery(rawQuery, tag) {
    const cleanTag = String(tag || '').trim().replace(/^#+/, '');
    if (!cleanTag) return String(rawQuery || '');
    const targetToken = `#${cleanTag}`;
    const targetLower = targetToken.toLocaleLowerCase('zh-CN');
    const tokens = String(rawQuery || '').trim().split(/\s+/).filter(Boolean);
    const exists = tokens.some((t) => t.toLocaleLowerCase('zh-CN') === targetLower);
    const next = exists
      ? tokens.filter((t) => t.toLocaleLowerCase('zh-CN') !== targetLower)
      : [...tokens, targetToken];
    return next.join(' ');
  }

  function matchesSearch(role, rawQuery) {
    const q = String(rawQuery || '').trim().toLocaleLowerCase('zh-CN');
    if (!q) return true;
    const tagsLower = (role.tags || []).map((t) => String(t).toLocaleLowerCase('zh-CN'));
    const tokens = q.split(/[\s,，、]+/).filter(Boolean);
    const mustTags = tokens.filter((t) => t.startsWith('#') && t.length > 1).map((t) => t.slice(1));
    const banTags = tokens.filter((t) => t.startsWith('-#') && t.length > 2).map((t) => t.slice(2));

    if (mustTags.some((mt) => !tagsLower.some((t) => t.includes(mt)))) return false;
    if (banTags.some((bt) => tagsLower.some((t) => t.includes(bt)))) return false;

    const textTerms = tokens.filter((t) => !t.startsWith('#') && !t.startsWith('-#'));
    if (!textTerms.length) return true;

    const hay = `${getRoleDisplayName(role)} ${getRoleRemark(role.id)} ${role.name} ${getAuthorDisplayName(role.authorId, role.authorName)} ${role.authorName} ${role.authorId} ${role.id} ${tagsLower.join(' ')} ${getStatusLabel(role)} ${role.visibility}`.toLocaleLowerCase('zh-CN');
    return textTerms.every((term) => hay.includes(term));
  }

  function getFilteredRoles() {
    return state.roles.filter((r) => {
      switch (state.category) {
        case 'public':
          if (isRoleInvalid(r) || r.visibility !== '公开') return false;
          break;
        case 'unfav':
          // 聊过未收藏排除已删除/下架角色（已删角色无法收藏）
          if (r.isFav || !r.hasChatHistory || isRoleRemovedOrDeleted(r)) return false;
          break;
        case 'fav-unchatted':
          if (!r.isFav || isRoleInvalid(r) || r.hasChatHistory) return false;
          break;
        case 'link-only':
          if (isRoleInvalid(r) || r.visibility !== '仅链接') return false;
          break;
        case 'invalid':
          if (!isRoleInvalid(r)) return false;
          if (state.invalidSubFilter === 'expired' && r.linkStatus !== 'expired') return false;
          if (state.invalidSubFilter === 'deleted' && r.linkStatus !== 'deleted') return false;
          break;
        default:
          break;
      }
      return matchesSearch(r, state.searchQuery);
    });
  }

  function escHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function downloadBlobFile(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // 1) 导出全部角色卡（Excel，保留原 12 个类目不变）
  function exportRolesExcel() {
    const rows = state.roles;
    if (!rows.length) {
      showToast('当前没有可导出的角色数据，请先扫描全部角色', 'warn');
      return;
    }

    const headers = [
      '序号', '角色名字', '作者名字', '作者UID', '卡片状态', '可见性',
      '是否已收藏', '是否已聊过', '标签', '角色链接', '会话链接', '角色ID'
    ];

    const bodyRows = rows.map((r, idx) => {
      const roleUrl = getRoleUrl(r);
      const sessUrl = getSessionUrl(r);
      const cells = [
        idx + 1,
        getRoleDisplayName(r),
        getAuthorDisplayName(r.authorId, r.authorName),
        r.authorId || '',
        getStatusLabel(r),
        r.visibility || '未知',
        r.isFav ? '是' : '否',
        r.hasChatHistory ? '是' : '否',
        (r.tags || []).join('、'),
        `<a href="${escHtml(roleUrl)}">${escHtml(roleUrl)}</a>`,
        `<a href="${escHtml(sessUrl)}">${escHtml(sessUrl)}</a>`,
        r.id,
      ];
      return `<tr>${cells.map((c, ci) => {
        if (ci === 9 || ci === 10) return `<td>${c}</td>`;
        return `<td style="mso-number-format:'\\@';">${escHtml(c)}</td>`;
      }).join('')}</tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
table{border-collapse:collapse;font-family:"Microsoft YaHei",sans-serif;font-size:12px;}
th{background:#2563eb;color:#ffffff;font-weight:bold;padding:8px 10px;border:1px solid #bfdbfe;}
td{padding:6px 10px;border:1px solid #dbeafe;vertical-align:middle;}
tr:nth-child(even) td{background:#f8fbff;}
</style></head><body>
<table><thead><tr>${headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr></thead><tbody>${bodyRows}</tbody></table>
</body></html>`;

    const blob = new Blob(['\uFEFF', html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const dateStr = new Date().toISOString().slice(0, 10);
    downloadBlobFile(`角色卡小助手ᗜ×ᗜ_全部角色_${dateStr}.xls`, blob);
    showToast(`已导出 ${rows.length} 条全部角色卡（Excel）`, 'ok');
  }

  // 2) 按收藏夹分类导出（Excel）：按收藏夹分组并按作者排序，不在收藏夹的归为「未收藏」
  async function exportByFoldersExcel(onStep) {
    if (state.exportBusy) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }
    state.exportBusy = true;
    try {
      if (onStep) onStep('正在读取全部收藏夹列表...');
      const folders = await requestFavoriteFolders();
      state.orgFolders = folders;

      const knownMap = new Map(state.roles.map((r) => [r.id, r]));
      const inAnyFolder = new Set();
      const folderGroups = [];

      let cursor = 0;
      let done = 0;
      const total = folders.length;
      const folderResults = new Array(total);

      const worker = async () => {
        while (cursor < total) {
          const idx = cursor++;
          const f = folders[idx];
          const items = [];
          try {
            const rawList = await requestFolderCharacterItems(f.id);
            for (const raw of rawList) {
              const norm = normalizeRoleItem(raw, { forceFav: true });
              if (!norm) continue;
              const known = knownMap.get(norm.id);
              const merged = known ? mergeRoleItem(known, norm) : norm;
              inAnyFolder.add(merged.id);
              items.push(merged);
            }
          } catch (_) {}
          folderResults[idx] = { folderName: String(f.name || `收藏夹_${f.id}`), items };
          done++;
          if (onStep) onStep(`正在读取收藏夹 (${done}/${total})：${f.name || f.id}`);
          await sleep(70);
        }
      };

      if (total) await Promise.all([worker(), worker(), worker()]);
      for (const fg of folderResults) {
        if (fg && fg.items.length) folderGroups.push(fg);
      }

      // 不在任何收藏夹中的角色统一归入「未收藏」
      const unfoldered = state.roles.filter((r) => !inAnyFolder.has(r.id));
      if (unfoldered.length) {
        folderGroups.push({ folderName: '未收藏', items: unfoldered });
      }

      if (!folderGroups.length) {
        showToast('没有可导出的收藏夹或角色数据，请先扫描全部角色', 'warn');
        return;
      }

      const headers = ['收藏夹名字', '作者名字', '作者UID', '角色名字', '卡片状态', '角色链接', '会话链接'];
      const trs = [];
      let totalRows = 0;

      for (const grp of folderGroups) {
        const sortedItems = [...grp.items].sort((a, b) => {
          const auA = a.authorName || a.authorId || 'zzz';
          const auB = b.authorName || b.authorId || 'zzz';
          const cmp = auA.localeCompare(auB, 'zh-CN');
          if (cmp !== 0) return cmp;
          return (a.name || '').localeCompare(b.name || '', 'zh-CN');
        });

        trs.push(`<tr><td colspan="7" style="background:#dbeafe;color:#1e3a8a;font-weight:bold;padding:8px 10px;">📂 ${escHtml(grp.folderName)}（${sortedItems.length} 张）</td></tr>`);
        for (const r of sortedItems) {
          totalRows++;
          const roleUrl = getShareUrl(r) || getRoleUrl(r);
          const sessUrl = getSessionUrl(r);
          const authorDisp = getAuthorDisplayName(r.authorId, r.authorName);
          trs.push(`<tr>
            <td style="mso-number-format:'\\@';">${escHtml(grp.folderName)}</td>
            <td style="mso-number-format:'\\@';">${escHtml(authorDisp)}</td>
            <td style="mso-number-format:'\\@';">${escHtml(r.authorId || '')}</td>
            <td style="mso-number-format:'\\@';">${escHtml(getRoleDisplayName(r))}</td>
            <td style="mso-number-format:'\\@';">${escHtml(getStatusLabel(r))}</td>
            <td><a href="${escHtml(roleUrl)}">${escHtml(roleUrl)}</a></td>
            <td><a href="${escHtml(sessUrl)}">${escHtml(sessUrl)}</a></td>
          </tr>`);
        }
      }

      const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
table{border-collapse:collapse;font-family:"Microsoft YaHei",sans-serif;font-size:12px;}
th{background:#2563eb;color:#ffffff;font-weight:bold;padding:8px 10px;border:1px solid #bfdbfe;}
td{padding:6px 10px;border:1px solid #dbeafe;vertical-align:middle;}
</style></head><body>
<table><thead><tr>${headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr></thead><tbody>${trs.join('')}</tbody></table>
</body></html>`;

      const blob = new Blob(['\uFEFF', html], { type: 'application/vnd.ms-excel;charset=utf-8' });
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadBlobFile(`角色卡小助手ᗜ×ᗜ_按收藏夹导出_${dateStr}.xls`, blob);
      setStatus(`按收藏夹导出完成：共 ${folderGroups.length} 个分类，${totalRows} 条记录`, 'ok');
      showToast(`已导出 ${folderGroups.length} 个收藏夹分类（${totalRows} 条）`, 'ok');
    } catch (err) {
      setStatus(`按收藏夹导出失败：${err?.message || err}`, 'err');
      showToast(`导出失败：${err?.message || err}`, 'err');
    } finally {
      state.exportBusy = false;
    }
  }

  // 内置极简无压缩 ZIP 打包器（用于生成原生 Word .docx，零外链依赖）
  const CMH_CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function calcCrc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CMH_CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function buildStoredZipBlob(files, mime) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;
    const d = new Date();
    const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();

    for (const f of files) {
      const nameBytes = enc.encode(f.name);
      const dataBytes = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      const crc = calcCrc32(dataBytes);

      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true);
      lh.setUint16(4, 20, true);
      lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true);
      lh.setUint16(10, dosTime, true);
      lh.setUint16(12, dosDate, true);
      lh.setUint32(14, crc, true);
      lh.setUint32(18, dataBytes.length, true);
      lh.setUint32(22, dataBytes.length, true);
      lh.setUint16(26, nameBytes.length, true);
      lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), nameBytes, dataBytes);

      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true);
      ch.setUint16(4, 20, true);
      ch.setUint16(6, 20, true);
      ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true);
      ch.setUint16(12, dosTime, true);
      ch.setUint16(14, dosDate, true);
      ch.setUint32(16, crc, true);
      ch.setUint32(20, dataBytes.length, true);
      ch.setUint32(24, dataBytes.length, true);
      ch.setUint16(28, nameBytes.length, true);
      ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), nameBytes);

      offset += 30 + nameBytes.length + dataBytes.length;
    }

    const cdSize = central.reduce((sum, arr) => sum + arr.length, 0);
    const eocd = new DataView(new ArrayBuffer(22));
    eocd.setUint32(0, 0x06054b50, true);
    eocd.setUint16(8, files.length, true);
    eocd.setUint16(10, files.length, true);
    eocd.setUint32(12, cdSize, true);
    eocd.setUint32(16, offset, true);

    return new Blob([...parts, ...central, new Uint8Array(eocd.buffer)], { type: mime });
  }

  function xmlEsc(v) {
    return String(v ?? '')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 3) 导出 Word 目录（.docx）：按作者（UID）分组列出角色名与分享链接，文末单独列出失效/已删除角色
  async function exportCleanWordDocx(options = {}) {
    if (state.exportBusy) return;
    if (!state.roles.length) {
      showToast('当前没有可导出的角色数据，请先扫描全部角色', 'warn');
      return;
    }

    const { fetchMissingShareCodes = true, onStep, isSkipRequested } = options;
    state.exportBusy = true;

    try {
      const validRoles = state.roles.filter((r) => !isRoleInvalid(r));
      const expiredRoles = state.roles.filter((r) => r.linkStatus === 'expired');
      const deletedRoles = state.roles.filter((r) => r.linkStatus === 'deleted');

      // 如开启补全，自动并发查询尚未缓存分享码的有效角色
      if (fetchMissingShareCodes) {
        const missing = validRoles.filter((r) => !r.shareCode && !state.shareCodeCache.has(r.id));
        if (missing.length) {
          let cursor = 0;
          let done = 0;
          const total = missing.length;
          let rateCoolUntil = 0;

          const worker = async () => {
            while (cursor < total) {
              if (isSkipRequested && isSkipRequested()) return;
              while (Date.now() < rateCoolUntil) {
                if (isSkipRequested && isSkipRequested()) return;
                await sleep(300);
              }
              const r = missing[cursor++];
              try {
                const sc = await requestShareCode(r.id);
                if (sc) r.shareCode = sc;
              } catch (err) {
                if (Number(err?.status) === 429) {
                  rateCoolUntil = Date.now() + 5000;
                }
              }
              done++;
              if (onStep) onStep(`正在获取分享链接 (${done}/${total})：${r.name}`);
              await sleep(110);
            }
          };

          await Promise.all([worker(), worker(), worker()]);
          await saveCacheNow();
        }
      }

      if (onStep) onStep('正在生成 Word 文档 (.docx)...');

      // 组装 Word XML 段落与可点击超链接关系
      const bodyParas = [];
      const rels = [];
      let relSeq = 1;

      const addHeading = (text, sizeHalfPt = 32, colorHex = '1E3A8A', spaceBefore = 240, spaceAfter = 120) => {
        bodyParas.push(
          `<w:p><w:pPr><w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}"/></w:pPr>` +
          `<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>` +
          `<w:b/><w:color w:val="${colorHex}"/><w:sz w:val="${sizeHalfPt}"/><w:szCs w:val="${sizeHalfPt}"/></w:rPr>` +
          `<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
        );
      };

      const addSubNote = (text, colorHex = '64748B') => {
        bodyParas.push(
          `<w:p><w:pPr><w:spacing w:before="40" w:after="140"/></w:pPr>` +
          `<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>` +
          `<w:color w:val="${colorHex}"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr>` +
          `<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
        );
      };

      const addAuthorTitle = (text) => {
        bodyParas.push(
          `<w:p><w:pPr><w:spacing w:before="200" w:after="60"/>` +
          `<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="3" w:color="BFDBFE"/></w:pBdr></w:pPr>` +
          `<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>` +
          `<w:b/><w:color w:val="1D4ED8"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr>` +
          `<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
        );
      };

      const addRoleLinkLine = (labelText, url, suffixNote = '') => {
        const rid = `rIdLink${relSeq++}`;
        rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${xmlEsc(url)}" TargetMode="External"/>`);
        bodyParas.push(
          `<w:p><w:pPr><w:spacing w:before="30" w:after="30"/><w:ind w:left="160"/></w:pPr>` +
          `<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>` +
          `<w:color w:val="0F172A"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>` +
          `<w:t xml:space="preserve">${xmlEsc(labelText)}</w:t></w:r>` +
          `<w:hyperlink r:id="${rid}" w:history="1"><w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:eastAsia="Microsoft YaHei"/>` +
          `<w:color w:val="2563EB"/><w:u w:val="single"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr>` +
          `<w:t xml:space="preserve">${xmlEsc(url)}</w:t></w:r></w:hyperlink>` +
          (suffixNote ? `<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/><w:color w:val="94A3B8"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr><w:t xml:space="preserve">${xmlEsc(suffixNote)}</w:t></w:r>` : '') +
          `</w:p>`
        );
      };

      const nowStr = new Date().toLocaleString('zh-CN');
      addHeading('角色卡分享链接目录', 34, '1E3A8A', 0, 80);
      addSubNote(`导出时间：${nowStr}  ·  有效角色 ${validRoles.length} 张  ·  分享已失效 ${expiredRoles.length} 张  ·  已删除/下架 ${deletedRoles.length} 张`);

      // 按作者 UID 分组有效角色
      const authorMap = new Map();
      for (const r of validRoles) {
        const key = r.authorId ? `uid:${r.authorId}` : (r.authorName ? `name:${r.authorName}` : 'unknown');
        if (!authorMap.has(key)) {
          authorMap.set(key, {
            authorName: r.authorName || '未知作者',
            authorId: r.authorId || '',
            rows: [],
          });
        }
        const g = authorMap.get(key);
        if (r.authorName && g.authorName === '未知作者') g.authorName = r.authorName;
        g.rows.push(r);
      }

      const sortedAuthors = [...authorMap.values()].sort((a, b) => b.rows.length - a.rows.length || a.authorName.localeCompare(b.authorName, 'zh-CN'));

      let shareCodeHitCount = 0;
      for (const g of sortedAuthors) {
        const headerText = g.authorId
          ? `作者名：${g.authorName}（UID: ${g.authorId}）`
          : `作者名：${g.authorName}`;
        addAuthorTitle(headerText);
        g.rows.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'zh-CN'));
        for (const r of g.rows) {
          const shareUrl = getShareUrl(r);
          if (shareUrl) {
            shareCodeHitCount++;
            addRoleLinkLine(`${getRoleDisplayName(r)}：`, shareUrl);
          } else {
            addRoleLinkLine(`${getRoleDisplayName(r)}：`, getRoleUrl(r), '（无分享码，附角色链接）');
          }
        }
      }

      // 失效与已删除部分单独清晰列出
      if (expiredRoles.length || deletedRoles.length) {
        addHeading('已失效 / 已删除角色', 28, 'B91C1C', 320, 80);
        addSubNote('以下卡片目前无法直接访问，保留原记录以便后续关注是否恢复：');

        if (expiredRoles.length) {
          addAuthorTitle(`分享已失效（${expiredRoles.length} 张 · 卡可能仍在平台）`);
          for (const r of expiredRoles) {
            const authorPart = r.authorName ? ` [作者：${r.authorName}${r.authorId ? ` / ${r.authorId.slice(0, 8)}` : ''}]` : '';
            const link = getShareUrl(r) || getRoleUrl(r);
            addRoleLinkLine(`${getRoleDisplayName(r)}${authorPart}：`, link);
          }
        }

        if (deletedRoles.length) {
          addAuthorTitle(`角色已删除 / 下架（${deletedRoles.length} 张）`);
          for (const r of deletedRoles) {
            const authorPart = r.authorName ? ` [作者：${r.authorName}${r.authorId ? ` / ${r.authorId.slice(0, 8)}` : ''}]` : '';
            addRoleLinkLine(`${getRoleDisplayName(r)}${authorPart}：`, getRoleUrl(r));
          }
        }
      }

      const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyParas.join('\n    ')}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>
  </w:body>
</w:document>`;

      const zipFiles = [
        {
          name: '[Content_Types].xml',
          data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
        },
        {
          name: '_rels/.rels',
          data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
        },
        {
          name: 'word/document.xml',
          data: documentXml,
        },
        {
          name: 'word/_rels/document.xml.rels',
          data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`,
        },
      ];

      const docxBlob = buildStoredZipBlob(zipFiles, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadBlobFile(`角色卡小助手ᗜ×ᗜ_分享链接目录_${dateStr}.docx`, docxBlob);
      const msg = `已导出 Word 文档：有效 ${validRoles.length} 张（含分享链接 ${shareCodeHitCount} 条），失效/删除 ${expiredRoles.length + deletedRoles.length} 张`;
      setStatus(msg, 'ok');
      showToast(msg, 'ok');
    } catch (err) {
      setStatus(`Word 导出失败：${err?.message || err}`, 'err');
      showToast(`Word 导出失败：${err?.message || err}`, 'err');
    } finally {
      state.exportBusy = false;
    }
  }

  // ══════════════════════════════════════════════════════
  // 11.5 云端自动检测更新（适配桌面端与手机端浏览器）
  // ══════════════════════════════════════════════════════
  function compareSemver(a, b) {
    const pa = String(a || '').replace(/^v/i, '').split(/[^\d]+/).filter(Boolean).map(Number);
    const pb = String(b || '').replace(/^v/i, '').split(/[^\d]+/).filter(Boolean).map(Number);
    const len = Math.max(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      const na = pa[i] || 0;
      const nb = pb[i] || 0;
      if (na !== nb) return na > nb ? 1 : -1;
    }
    return 0;
  }

  function fetchRemoteUpdateText(url) {
    return new Promise((resolve, reject) => {
      const gmXhr = (typeof GM !== 'undefined' && typeof GM.xmlHttpRequest === 'function')
        ? GM.xmlHttpRequest
        : (typeof GM_xmlhttpRequest === 'function' ? GM_xmlhttpRequest : null);

      if (gmXhr) {
        try {
          gmXhr({
            method: 'GET',
            url,
            nocache: true,
            timeout: 15000,
            headers: { Accept: 'text/plain, */*' },
            onload: (res) => {
              if (res.status >= 200 && res.status < 300) resolve(String(res.responseText || ''));
              else reject(new Error(`HTTP ${res.status}`));
            },
            onerror: () => reject(new Error('网络连接失败（可能需要检查网络或代理）')),
            ontimeout: () => reject(new Error('连接 GitHub 超时')),
          });
          return;
        } catch (_) {}
      }

      rawFetch(url, { method: 'GET', cache: 'no-store', credentials: 'omit' })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.text();
        })
        .then(resolve)
        .catch((err) => reject(err));
    });
  }

  async function checkForScriptUpdate(manual = false) {
    if (state.updateChecking) return false;

    if (!manual) {
      try {
        const cached = JSON.parse(W.localStorage.getItem(UPDATE_CHECK_KEY) || 'null');
        if (cached && cached.checkedAt && Date.now() - Number(cached.checkedAt) < UPDATE_CHECK_INTERVAL_MS) {
          state.latestVersion = String(cached.latestVersion || '');
          state.updateCheckedAt = Number(cached.checkedAt || 0);
          state.updateInstallUrl = `${CLOUD_UPDATE_URL}?t=${cached.checkedAt}`;
          state.updateAvailable = compareSemver(state.latestVersion, SCRIPT_VERSION) > 0;
          renderUpdateUI();
          return state.updateAvailable;
        }
      } catch (_) {}
    }

    state.updateChecking = true;
    state.updateError = '';
    if (manual) {
      state.updateDismissed = false;
      showToast('正在连接云端检查更新...', 'ok');
    }
    renderUpdateUI();

    try {
      const now = Date.now();
      const checkUrl = `${CLOUD_UPDATE_URL}?t=${now}`;
      const text = await fetchRemoteUpdateText(checkUrl);
      const header = text.slice(0, 3500);
      const match = header.match(/^\/\/\s*@version\s+([^\s]+)\s*$/mi);
      const latest = match ? String(match[1]).trim() : '';
      if (!latest) throw new Error('云端文件未识别到 @version 版本号');

      state.latestVersion = latest;
      state.updateCheckedAt = now;
      state.updateInstallUrl = checkUrl;
      state.updateAvailable = compareSemver(latest, SCRIPT_VERSION) > 0;
      if (state.updateAvailable) state.updateDismissed = false;

      try {
        W.localStorage.setItem(UPDATE_CHECK_KEY, JSON.stringify({
          checkedAt: now,
          latestVersion: latest,
        }));
      } catch (_) {}

      if (state.updateAvailable) {
        showToast(`发现新版本 v${latest}（当前 v${SCRIPT_VERSION}），可点击顶部横幅一键更新`, 'ok');
      } else if (manual) {
        showToast(`当前已是最新版本 (v${SCRIPT_VERSION})`, 'ok');
      }
      return state.updateAvailable;
    } catch (err) {
      const msg = String(err?.message || err);
      state.updateError = msg;
      if (manual) {
        showToast(`检查更新失败：${msg}`, 'warn');
      }
      return false;
    } finally {
      state.updateChecking = false;
      renderUpdateUI();
    }
  }

  function openScriptUpdateInstall() {
    const url = state.updateInstallUrl || `${CLOUD_UPDATE_URL}?t=${Date.now()}`;
    W.open(url, '_blank', 'noopener');
    showToast('已打开新版安装页，在油猴弹窗点「更新/重新安装」后刷新本页即可', 'ok');
  }

  // ══════════════════════════════════════════════════════
  // 11.8 账号管理：多账号备注保存、隔离切换与静默一键签到
  // ══════════════════════════════════════════════════════
  const ACCOUNT_VAULT_KEY = 'cmh_account_vault_v1';
  const ACCOUNT_CRED_PREFIX = 'cmh_acc_cred_v1_';
  const ACCOUNT_FORM_PENDING_KEY = 'cmh_acc_form_pending_v1';

  function getTodayDateKey() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function formatGemNumber(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '-';
    const fixed = Number(n.toFixed(2));
    return fixed.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  }

  function formatGemCompact(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '-';
    if (n >= 10000) return `${(n / 10000).toFixed(2)}w`;
    return formatGemNumber(n);
  }

  function extractVipLabelFromUser(u) {
    if (!u || typeof u !== 'object') return '';
    const parts = [];
    const bas = Number(u.basicVipDays || 0);
    const mid = Number(u.middleVipDays || 0);
    const adv = Number(u.advancedVipDays || 0);
    if (bas > 0) parts.push(`初级会员 · ${bas}天`);
    if (mid > 0) parts.push(`中级会员 · ${mid}天`);
    if (adv > 0) parts.push(`高级会员 · ${adv}天`);
    return parts.join(' / ');
  }

  function getAccountVipBadges(obj) {
    if (!obj || typeof obj !== 'object') return [];
    let bas = Number(obj.basicVipDays || 0);
    let mid = Number(obj.middleVipDays || 0);
    let adv = Number(obj.advancedVipDays || 0);

    // 兼容旧版缓存：若未单独存储三个会员天数字段，从 vipLabel 中回读解析
    if (bas <= 0 && mid <= 0 && adv <= 0 && obj.vipLabel) {
      const s = String(obj.vipLabel);
      const mBas = s.match(/(?:初级|基础)会员[\s·]*([0-9]+)\s*天/);
      const mMid = s.match(/(?:中级|进阶)会员[\s·]*([0-9]+)\s*天/);
      const mAdv = s.match(/(?:高级|超级)会员[\s·]*([0-9]+)\s*天/);
      if (mBas) bas = Number(mBas[1]) || 0;
      if (mMid) mid = Number(mMid[1]) || 0;
      if (mAdv) adv = Number(mAdv[1]) || 0;
    }

    const badges = [];
    if (bas > 0) badges.push({ level: 'bas', text: `初级会员 · ${bas}天` });
    if (mid > 0) badges.push({ level: 'mid', text: `中级会员 · ${mid}天` });
    if (adv > 0) badges.push({ level: 'adv', text: `高级会员 · ${adv}天` });
    return badges;
  }

  function parseCheckInFromHistoryRows(rows, todayKey = getTodayDateKey()) {
    if (!Array.isArray(rows) || !rows.length) return null;
    for (const item of rows) {
      if (!item || typeof item !== 'object') continue;
      const desc = String(item.description || item.title || item.reason || '').trim();
      if (!/签到|check.?in/i.test(desc)) continue;
      const createdAt = String(item.createdAt || item.createdTime || item.time || '').trim();
      const datePart = createdAt.slice(0, 10);
      const ts = parseDateTimestamp(createdAt);
      const localDate = ts ? formatDateOnly(ts) : datePart;
      if (localDate === todayKey || datePart === todayKey) {
        return {
          date: todayKey,
          amount: Number(item.amount || 0) || 0,
          createdAt: createdAt || formatDateTimeShort(Date.now()),
          description: desc,
        };
      }
    }
    return null;
  }

  async function loadAccountVault() {
    try {
      const raw = await storeGet(ACCOUNT_VAULT_KEY, null);
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed)) {
        state.savedAccounts = parsed
          .filter((a) => a && typeof a === 'object' && a.id && a.email)
          .map((a) => ({
            id: String(a.id),
            note: String(a.note || a.email.split('@')[0] || '未命名账号').trim(),
            email: String(a.email || '').trim(),
            maskedEmail: String(a.maskedEmail || ''),
            userId: String(a.userId || ''),
            scope: String(a.scope || (a.userId ? computeScopeFromUid(a.userId) : '')),
            username: String(a.username || ''),
            avatarUrl: String(a.avatarUrl || ''),
            hasPwd: Boolean(a.hasPwd),
            totalGem: a.totalGem != null && Number.isFinite(Number(a.totalGem)) ? Number(a.totalGem) : null,
            freeGem: a.freeGem != null && Number.isFinite(Number(a.freeGem)) ? Number(a.freeGem) : null,
            paidGem: a.paidGem != null && Number.isFinite(Number(a.paidGem)) ? Number(a.paidGem) : null,
            rebateGem: a.rebateGem != null && Number.isFinite(Number(a.rebateGem)) ? Number(a.rebateGem) : null,
            basicVipDays: Number(a.basicVipDays || 0) || 0,
            middleVipDays: Number(a.middleVipDays || 0) || 0,
            advancedVipDays: Number(a.advancedVipDays || 0) || 0,
            vipLabel: String(a.vipLabel || ''),
            lastCheckInDate: String(a.lastCheckInDate || ''),
            lastCheckInReward: Number(a.lastCheckInReward || 0) || 0,
            lastCheckInAt: String(a.lastCheckInAt || ''),
            needCheckIn: typeof a.needCheckIn === 'boolean' ? a.needCheckIn : null,
            infoUpdatedAt: Number(a.infoUpdatedAt || 0),
            createdAt: Number(a.createdAt || Date.now()),
            lastUsedAt: Number(a.lastUsedAt || 0),
            lastErr: String(a.lastErr || ''),
          }));
      } else {
        state.savedAccounts = [];
      }
    } catch (_) {
      state.savedAccounts = [];
    }
  }

  async function saveAccountVault() {
    const cleanList = state.savedAccounts.slice(0, 50).map((a) => ({
      id: a.id,
      note: a.note,
      email: a.email,
      maskedEmail: a.maskedEmail || '',
      userId: a.userId || '',
      scope: a.scope || '',
      username: a.username || '',
      avatarUrl: a.avatarUrl || '',
      hasPwd: Boolean(a.hasPwd),
      totalGem: a.totalGem,
      freeGem: a.freeGem,
      paidGem: a.paidGem,
      rebateGem: a.rebateGem,
      basicVipDays: Number(a.basicVipDays || 0) || 0,
      middleVipDays: Number(a.middleVipDays || 0) || 0,
      advancedVipDays: Number(a.advancedVipDays || 0) || 0,
      vipLabel: a.vipLabel || '',
      lastCheckInDate: a.lastCheckInDate || '',
      lastCheckInReward: Number(a.lastCheckInReward || 0) || 0,
      lastCheckInAt: a.lastCheckInAt || '',
      needCheckIn: typeof a.needCheckIn === 'boolean' ? a.needCheckIn : null,
      infoUpdatedAt: Number(a.infoUpdatedAt || 0),
      createdAt: Number(a.createdAt || Date.now()),
      lastUsedAt: Number(a.lastUsedAt || 0),
      lastErr: a.lastErr || '',
    }));
    await storeSet(ACCOUNT_VAULT_KEY, cleanList);
  }

  async function getAccountCred(accountId) {
    if (!accountId) return '';
    return gmVaultGet(ACCOUNT_CRED_PREFIX + String(accountId), '');
  }

  async function setAccountCred(accountId, pwd) {
    if (!accountId) return false;
    return gmVaultSet(ACCOUNT_CRED_PREFIX + String(accountId), String(pwd || ''));
  }

  async function clearAccountCred(accountId) {
    if (!accountId) return;
    await gmVaultDelete(ACCOUNT_CRED_PREFIX + String(accountId));
  }

  function emailMatchesMaskedPattern(email, masked) {
    const e = String(email || '').trim().toLowerCase();
    const m = String(masked || '').trim().toLowerCase();
    if (!e || !m) return false;
    if (!m.includes('*')) return e === m;
    const [mLocal, mDomain] = m.split('@');
    const [eLocal, eDomain] = e.split('@');
    if (!mDomain || eDomain !== mDomain) return false;
    const firstStar = mLocal.indexOf('*');
    const lastStar = mLocal.lastIndexOf('*');
    const prefix = mLocal.slice(0, firstStar);
    const suffix = mLocal.slice(lastStar + 1);
    if (prefix && !eLocal.startsWith(prefix)) return false;
    if (suffix && !eLocal.endsWith(suffix)) return false;
    return true;
  }

  function findMatchedSavedAccount(userInfo = state.currentAccountInfo) {
    const curUid = String(userInfo?.userId || '').trim();
    const curScope = curUid ? computeScopeFromUid(curUid) : (accountScope !== 'default' ? accountScope : '');
    const byId = (curUid || curScope)
      ? state.savedAccounts.find((a) =>
          (curUid && a.userId && a.userId === curUid) ||
          (curScope && a.scope && a.scope === curScope)
        )
      : null;
    if (byId) return byId;

    if (userInfo) {
      const fullEmail = extractFullEmailForCurrentAccount(userInfo).toLowerCase();
      if (fullEmail) {
        const byEmail = state.savedAccounts.find((a) => String(a.email || '').trim().toLowerCase() === fullEmail);
        if (byEmail) return byEmail;
      }
      const masked = String(userInfo.maskedEmail || '').trim();
      if (masked) {
        const maskHits = state.savedAccounts.filter((a) => emailMatchesMaskedPattern(a.email, masked));
        if (maskHits.length === 1) return maskHits[0];
      }
    }
    return null;
  }

  function applySnapshotToSavedAccount(acc, userObj, checkInHit) {
    if (!acc || !userObj || typeof userObj !== 'object') return;
    const today = getTodayDateKey();
    if (userObj.userId) {
      acc.userId = String(userObj.userId);
      acc.scope = computeScopeFromUid(acc.userId);
    }
    if (userObj.email) acc.maskedEmail = String(userObj.email);
    if (userObj.username) acc.username = String(userObj.username);
    const nextAv = String(userObj.avatarUrl || userObj.avatar || userObj.profileImage || userObj.headImg || '').trim();
    if (nextAv) acc.avatarUrl = nextAv;
    if (userObj.totalGem != null && Number.isFinite(Number(userObj.totalGem))) acc.totalGem = Number(userObj.totalGem);
    if (userObj.freeGem != null && Number.isFinite(Number(userObj.freeGem))) acc.freeGem = Number(userObj.freeGem);
    if (userObj.paidGem != null && Number.isFinite(Number(userObj.paidGem))) acc.paidGem = Number(userObj.paidGem);
    if (userObj.rebateGem != null && Number.isFinite(Number(userObj.rebateGem))) acc.rebateGem = Number(userObj.rebateGem);
    acc.basicVipDays = Number(userObj.basicVipDays || 0) || 0;
    acc.middleVipDays = Number(userObj.middleVipDays || 0) || 0;
    acc.advancedVipDays = Number(userObj.advancedVipDays || 0) || 0;
    acc.vipLabel = extractVipLabelFromUser(userObj);
    if (typeof userObj.needCheckIn === 'boolean') {
      acc.needCheckIn = userObj.needCheckIn;
      if (userObj.needCheckIn === false) {
        acc.lastCheckInDate = today;
      }
    }
    if (checkInHit) {
      acc.lastCheckInDate = today;
      acc.lastCheckInReward = Number(checkInHit.amount || 0);
      acc.lastCheckInAt = String(checkInHit.createdAt || '');
      acc.needCheckIn = false;
    }
    acc.infoUpdatedAt = Date.now();
    acc.lastErr = '';
  }

  // 查找并写回网站本地存储的登录令牌槽位（确保切号刷新后网站前端同步进入新号）
  function locateSiteTokenSlot() {
    const storages = [];
    try { if (W.localStorage) storages.push(['localStorage', W.localStorage]); } catch (_) {}
    try { if (W.sessionStorage) storages.push(['sessionStorage', W.sessionStorage]); } catch (_) {}
    for (const [name, st] of storages) {
      try {
        const direct = st.getItem('mufy-token');
        if (direct != null) {
          return { storageName: name, key: 'mufy-token', field: '', quoted: /^"[\s\S]*"$/.test(direct), bearer: /^"?Bearer\s+/i.test(direct) };
        }
      } catch (_) {}
    }
    for (const [name, st] of storages) {
      try {
        for (let i = 0; i < st.length; i++) {
          const k = String(st.key(i) || '');
          if (!/(token|authorization|jwt)/i.test(k) || /refresh|id.?token|^cmh_/i.test(k)) continue;
          const raw = String(st.getItem(k) || '');
          let field = '';
          let val = raw.replace(/^"|"$/g, '');
          try {
            const p = JSON.parse(raw);
            if (p && typeof p === 'object' && !Array.isArray(p)) {
              field = ['accessToken', 'access_token', 'token', 'authorization'].find((f) => p[f]) || '';
              if (field) val = String(p[field]);
            }
          } catch (_) {}
          if (/^[\w-]+\.[\w-]+\.[\w-]+$/.test(val.replace(/^Bearer\s+/i, ''))) {
            return { storageName: name, key: k, field, quoted: /^"[\s\S]*"$/.test(raw), bearer: /^Bearer\s+/i.test(val) };
          }
        }
      } catch (_) {}
    }
    return { storageName: 'localStorage', key: 'mufy-token', field: '', quoted: false, bearer: false };
  }

  function writeTokenToSiteStorage(rawToken, slot = null) {
    const pure = String(rawToken || '').replace(/^Bearer\s+/i, '').trim();
    if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(pure)) return false;
    const target = slot || locateSiteTokenSlot();
    const st = target.storageName === 'sessionStorage' ? W.sessionStorage : W.localStorage;
    try {
      const formatted = target.bearer ? `Bearer ${pure}` : pure;
      if (target.field) {
        const parsed = JSON.parse(String(st.getItem(target.key) || '{}'));
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          parsed[target.field] = formatted;
          st.setItem(target.key, JSON.stringify(parsed));
        }
      } else {
        st.setItem(target.key, target.quoted ? JSON.stringify(formatted) : formatted);
      }
      try { W.localStorage.setItem('mufy-token', pure); } catch (_) {}
      return true;
    } catch (_) {
      return false;
    }
  }

  function clearSiteStoredTokens() {
    for (const st of [W.localStorage, W.sessionStorage]) {
      if (!st) continue;
      try { st.removeItem('mufy-token'); } catch (_) {}
    }
    authToken = '';
  }

  // 独立底层接口调用（严格锁定官方域名 ORIGIN，密码仅允许发往 /api/users/login）
  async function rawAccountApiCall(path, { method = 'GET', body = null, token = '', credentials = 'include' } = {}) {
    const targetUrl = new URL(String(path || ''), ORIGIN);
    if (targetUrl.origin !== ORIGIN || !targetUrl.pathname.startsWith('/api/')) {
      throw new Error('已拦截非官方接口请求');
    }
    if (body && typeof body === 'object' && Object.prototype.hasOwnProperty.call(body, 'password') && targetUrl.pathname !== '/api/users/login') {
      throw new Error('已拦截密码发往非官方登录接口');
    }
    const headers = { Accept: 'application/json' };
    if (token) headers.Authorization = normalizeBearer(token) || `Bearer ${token}`;
    if (body != null) headers['Content-Type'] = 'application/json';
    const res = await rawFetch(targetUrl.href, {
      method,
      headers,
      credentials,
      cache: 'no-store',
      body: body != null ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (_) {}
    const isCfBlock = (res.status === 403 || res.status === 503) && !json && /cloudflare|just a moment|cf-browser-verification/i.test(text);
    const headerTok = String(res.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    return { ok: res.ok, status: res.status, json, text, isCfBlock, headerTok };
  }

  function isAuthExpiredResponse(resObj) {
    if (!resObj) return false;
    if (resObj.isCfBlock || resObj.status === 401 || resObj.status === 403) return true;
    const codeNum = Number(resObj.json?.code);
    if (codeNum === 401 || codeNum === 403 || codeNum === 40100 || codeNum === 40101) return true;
    const msg = String(resObj.json?.reason || resObj.json?.message || resObj.json?.error || '').trim();
    if (/expired|log\s*in\s*again|unauthorized|not\s*logged|invalid\s*token|token.*expired|登录.*(?:过期|失效)|重新登录|请先登录|未登录/i.test(msg)) {
      return true;
    }
    return false;
  }

  function extractTokenFromAuthResponse(resObj) {
    const j = resObj?.json || {};
    if (typeof j?.data === 'string' && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(j.data.trim())) {
      return j.data.trim();
    }
    const d = (j?.data?.data && typeof j.data.data === 'object')
      ? j.data.data
      : ((j?.data && typeof j.data === 'object') ? j.data : (j && typeof j === 'object' ? j : {}));
    const cand = String(
      d?.accessToken || d?.access_token || d?.token || d?.jwt || d?.authToken || d?.bearerToken ||
      j?.accessToken || j?.access_token || j?.token ||
      resObj?.headerTok || ''
    ).trim();
    return cand.replace(/^Bearer\s+/i, '');
  }

  async function requestSessionRefreshToken(existingTok = '', credentials = 'include') {
    try {
      const refRes = await rawAccountApiCall('/api/users/refresh', {
        method: 'POST',
        body: {},
        token: existingTok,
        credentials,
      });
      if (refRes.ok && (refRes.json?.code == null || Number(refRes.json.code) === 200)) {
        const t = extractTokenFromAuthResponse(refRes);
        if (t) return t;
      }
    } catch (_) {}
    return '';
  }

  // 读取当前登录账号信息 + 余额 + 今日签到流水
  async function syncCurrentAccountSnapshot(silent = true) {
    scanStoredAuth();
    try {
      const curRes = await rawAccountApiCall('/api/users/current', {
        method: 'GET',
        token: authToken,
        credentials: 'include',
      });
      if (!curRes.ok || Number(curRes.json?.code) !== 200 || !curRes.json?.data?.userId) {
        if (!silent) showToast('当前未登录或获取账号信息失败', 'warn');
        return null;
      }
      const userObj = curRes.json.data;
      if (userObj.accessToken) adoptToken(userObj.accessToken);

      const nextScope = computeScopeFromUid(userObj.userId);
      if (nextScope !== 'default' && nextScope !== accountScope) {
        accountScope = nextScope;
        resetAccountScopedMemoryState();
        await loadCachedDataForAccount();
      }

      let checkInHit = null;
      try {
        const histRes = await rawAccountApiCall('/api/transactions/history', {
          method: 'POST',
          body: { pageNum: 1, pageSize: 10 },
          token: userObj.accessToken || authToken,
          credentials: 'include',
        });
        if (histRes.ok && Number(histRes.json?.code) === 200) {
          const rows = extractRowsFromPayload(histRes.json);
          checkInHit = parseCheckInFromHistoryRows(rows);
        }
      } catch (_) {}

      const today = getTodayDateKey();
      const snapshot = {
        userId: String(userObj.userId),
        scope: nextScope,
        maskedEmail: String(userObj.email || ''),
        username: String(userObj.username || ''),
        avatarUrl: String(userObj.avatarUrl || userObj.avatar || userObj.profileImage || userObj.headImg || '').trim(),
        totalGem: Number(userObj.totalGem ?? 0),
        freeGem: Number(userObj.freeGem ?? 0),
        paidGem: Number(userObj.paidGem ?? 0),
        rebateGem: Number(userObj.rebateGem ?? 0),
        basicVipDays: Number(userObj.basicVipDays || 0) || 0,
        middleVipDays: Number(userObj.middleVipDays || 0) || 0,
        advancedVipDays: Number(userObj.advancedVipDays || 0) || 0,
        vipLabel: extractVipLabelFromUser(userObj),
        needCheckIn: typeof userObj.needCheckIn === 'boolean' ? userObj.needCheckIn : null,
        lastCheckInDate: (checkInHit || userObj.needCheckIn === false) ? today : '',
        lastCheckInReward: checkInHit ? Number(checkInHit.amount || 0) : 0,
        lastCheckInAt: checkInHit ? String(checkInHit.createdAt || '') : '',
        updatedAt: Date.now(),
      };
      state.currentAccountInfo = snapshot;

      const matched = findMatchedSavedAccount(snapshot);
      if (matched) {
        applySnapshotToSavedAccount(matched, userObj, checkInHit);
        matched.lastUsedAt = Date.now();
        await saveAccountVault();
      }
      if (uiReady && (state.view === 'home' || state.view === 'accounts')) renderAll();
      return snapshot;
    } catch (err) {
      if (!silent) showToast(`刷新当前账号失败：${err?.message || err}`, 'err');
      return null;
    }
  }

  // 对单个账号尝试纯后台静默签到（credentials: 'omit'，不触碰当前浏览器的登录 Cookie）
  async function probeSingleAccountSilentOmit(acc, pwd) {
    const loginRes = await rawAccountApiCall('/api/users/login', {
      method: 'POST',
      body: { email: acc.email, password: pwd },
      credentials: 'omit',
    });
    if (loginRes.isCfBlock) return { needCookieFallback: true, reason: '需要浏览器验证 Cookie' };
    if (!loginRes.ok || (loginRes.json?.code != null && Number(loginRes.json.code) !== 200)) {
      const reason = loginRes.json?.reason || loginRes.json?.message || `HTTP ${loginRes.status}`;
      if (loginRes.status === 403 || isAuthExpiredResponse(loginRes)) return { needCookieFallback: true, reason };
      return { ok: false, reason };
    }

    let tok = extractTokenFromAuthResponse(loginRes);
    if (!tok) return { needCookieFallback: true, reason: '登录依赖会话 Cookie，需走会话模式' };

    const readStatus = async () => {
      const curRes = await rawAccountApiCall('/api/users/current', {
        method: 'GET',
        token: tok,
        credentials: 'omit',
      });
      if (isAuthExpiredResponse(curRes)) {
        return { needCookieFallback: true, reason: curRes.json?.reason || curRes.json?.message || `HTTP ${curRes.status}` };
      }
      if (!curRes.ok || Number(curRes.json?.code) !== 200 || !curRes.json?.data) {
        return { ok: false, reason: curRes.json?.reason || curRes.json?.message || `HTTP ${curRes.status}` };
      }
      let checkInHit = null;
      const latestTok = curRes.json.data.accessToken || curRes.json.data.token || tok;
      try {
        const hRes = await rawAccountApiCall('/api/transactions/history', {
          method: 'POST',
          body: { pageNum: 1, pageSize: 10 },
          token: latestTok,
          credentials: 'omit',
        });
        if (hRes.ok && Number(hRes.json?.code) === 200) {
          checkInHit = parseCheckInFromHistoryRows(extractRowsFromPayload(hRes.json));
        }
      } catch (_) {}
      return { ok: true, userObj: curRes.json.data, checkInHit };
    };

    let info = await readStatus();
    if (info.needCookieFallback || !info.ok) return info;

    // 若接口显示仍待签到，稍候再拉一次确认结算
    if (info.userObj.needCheckIn === true && !info.checkInHit) {
      await sleep(750);
      const retry = await readStatus();
      if (retry.ok) info = retry;
    }

    applySnapshotToSavedAccount(acc, info.userObj, info.checkInHit);
    return { ok: true, reward: acc.lastCheckInReward, totalGem: acc.totalGem };
  }

  // 使用带 Cookie 会话模式完成单个账号登录、刷新令牌并获取最新余额与签到状态
  async function probeSingleAccountWithCookie(acc, pwd, prevToken = '') {
    try {
      await rawAccountApiCall('/api/users/logout', { method: 'POST', token: prevToken, credentials: 'include' });
    } catch (_) {}
    await sleep(260);

    const loginRes = await rawAccountApiCall('/api/users/login', {
      method: 'POST',
      body: { email: acc.email, password: pwd },
      credentials: 'include',
    });
    if (!loginRes.ok || (loginRes.json?.code != null && Number(loginRes.json.code) !== 200)) {
      const reason = loginRes.json?.reason || loginRes.json?.message || `HTTP ${loginRes.status}`;
      addDiagLog('warn', `账号「${acc.note}」登录未通过`, `status=${loginRes.status}, code=${loginRes.json?.code ?? ''}`);
      return { ok: false, reason };
    }

    let tok = extractTokenFromAuthResponse(loginRes);
    let refreshedOnce = false;
    if (!tok) {
      await sleep(160);
      tok = await requestSessionRefreshToken('', 'include');
      refreshedOnce = true;
    }

    const fetchInfo = async () => {
      let curRes = await rawAccountApiCall('/api/users/current', {
        method: 'GET',
        token: tok,
        credentials: 'include',
      });

      // 若首次查询提示登录过期，立即通过官方 /api/users/refresh 换取最新访问令牌并重试
      if (isAuthExpiredResponse(curRes) && !refreshedOnce) {
        refreshedOnce = true;
        await sleep(220);
        const newTok = await requestSessionRefreshToken(tok, 'include');
        if (newTok) tok = newTok;
        curRes = await rawAccountApiCall('/api/users/current', {
          method: 'GET',
          token: tok,
          credentials: 'include',
        });
      }

      // 兜底：若携带旧样式令牌仍报过期，再尝试纯 Cookie 读取一次
      if (isAuthExpiredResponse(curRes) && tok) {
        const cookieOnlyRes = await rawAccountApiCall('/api/users/current', {
          method: 'GET',
          token: '',
          credentials: 'include',
        });
        if (cookieOnlyRes.ok && Number(cookieOnlyRes.json?.code) === 200 && cookieOnlyRes.json?.data) {
          curRes = cookieOnlyRes;
          tok = cookieOnlyRes.json.data.accessToken || cookieOnlyRes.json.data.token || tok;
        }
      }

      if (!curRes.ok || Number(curRes.json?.code) !== 200 || !curRes.json?.data) {
        const reason = curRes.json?.reason || curRes.json?.message || `HTTP ${curRes.status}`;
        addDiagLog('warn', `账号「${acc.note}」读取余额失败`, `status=${curRes.status}, code=${curRes.json?.code ?? ''}, hasTok=${Boolean(tok)}`);
        return { ok: false, reason };
      }

      const latestTok = curRes.json.data.accessToken || curRes.json.data.token || tok;
      let checkInHit = null;
      try {
        const hRes = await rawAccountApiCall('/api/transactions/history', {
          method: 'POST',
          body: { pageNum: 1, pageSize: 10 },
          token: latestTok,
          credentials: 'include',
        });
        if (hRes.ok && Number(hRes.json?.code) === 200) {
          checkInHit = parseCheckInFromHistoryRows(extractRowsFromPayload(hRes.json));
        }
      } catch (_) {}
      return { ok: true, userObj: curRes.json.data, checkInHit, token: latestTok };
    };

    let info = await fetchInfo();
    if (!info.ok) return info;
    if (info.userObj.needCheckIn === true && !info.checkInHit) {
      await sleep(750);
      const retry = await fetchInfo();
      if (retry.ok) info = retry;
    }

    applySnapshotToSavedAccount(acc, info.userObj, info.checkInHit);
    return { ok: true, token: info.token, reward: acc.lastCheckInReward, totalGem: acc.totalGem };
  }

  // 单个账号刷新签到与猫粮余额
  async function refreshSingleSavedAccount(acc) {
    if (!acc || state.accountCheckinRunning || state.accountSwitching || state.accountRefreshingId) return;
    const isCurrent = findMatchedSavedAccount()?.id === acc.id;
    if (isCurrent) {
      state.accountRefreshingId = acc.id;
      renderAll();
      try {
        await syncCurrentAccountSnapshot(false);
        showToast(`已刷新「${acc.note}」余额与签到状态`, 'ok');
      } finally {
        state.accountRefreshingId = '';
        renderAll();
      }
      return;
    }

    const pwd = await getAccountCred(acc.id);
    if (!pwd) {
      showToast(`「${acc.note}」未保存密码，请点击「编辑」补充密码后再静默签到`, 'warn');
      return;
    }

    state.accountRefreshingId = acc.id;
    setStatus(`正在静默签到并查询「${acc.note}」...`);
    renderAll();
    try {
      const omitRes = await probeSingleAccountSilentOmit(acc, pwd);
      if (omitRes.ok) {
        await saveAccountVault();
        const tip = `「${acc.note}」${acc.lastCheckInDate === getTodayDateKey() ? `今日已签${acc.lastCheckInReward ? ` (+${acc.lastCheckInReward})` : ''}` : '已更新'} · 剩余口粮 ${formatGemCompact(acc.totalGem)}`;
        setStatus(tip, 'ok');
        showToast(tip, 'ok');
        return;
      }
      if (omitRes.needCookieFallback) {
        const curAcc = findMatchedSavedAccount();
        const curPwd = curAcc ? await getAccountCred(curAcc.id) : '';
        if (!curAcc || !curPwd) {
          acc.lastErr = '需会话验证（当前主号未存密码）';
          await saveAccountVault();
          showToast('网站需携带当前会话验证；请先保存当前主号密码后再静默签到其他号', 'warn');
          return;
        }
        const slot = locateSiteTokenSlot();
        const ckRes = await probeSingleAccountWithCookie(acc, pwd, authToken);
        const backRes = await probeSingleAccountWithCookie(curAcc, curPwd, ckRes.token || '');
        if (backRes.ok) {
          if (backRes.token) {
            writeTokenToSiteStorage(backRes.token, slot);
            authToken = normalizeBearer(backRes.token);
          }
          await syncCurrentAccountSnapshot(true);
        }
        if (ckRes.ok) {
          await saveAccountVault();
          const tip = `「${acc.note}」签到完成（已自动切回「${curAcc.note}」）· 剩余口粮 ${formatGemCompact(acc.totalGem)}`;
          setStatus(tip, 'ok');
          showToast(tip, 'ok');
        } else {
          acc.lastErr = ckRes.reason || '登录失败';
          await saveAccountVault();
          showToast(`「${acc.note}」签到失败：${acc.lastErr}`, 'err');
        }
        return;
      }
      acc.lastErr = omitRes.reason || '登录失败';
      await saveAccountVault();
      showToast(`「${acc.note}」签到失败：${acc.lastErr}`, 'err');
    } finally {
      state.accountRefreshingId = '';
      renderAll();
    }
  }

  // 一键静默签到全部已保存密码的账号（优先纯后台零打扰，必要时安全切回原主号）
  async function runSilentBatchCheckIn() {
    if (state.accountCheckinRunning || state.accountSwitching) return;
    if (!state.savedAccounts.length) {
      showToast('请先添加或保存至少一个账号', 'warn');
      return;
    }

    state.accountCheckinRunning = true;
    state.accountCheckinStopRequested = false;
    renderAll();

    try {
      // 1) 先刷新当前已登录主号（无论是否保存密码，只要在线就能直接核验）
      setStatus('正在刷新当前登录账号的签到与猫粮余额...');
      await syncCurrentAccountSnapshot(true);

      const curMatched = findMatchedSavedAccount();
      const credList = [];
      for (const acc of state.savedAccounts) {
        const pwd = await getAccountCred(acc.id);
        acc.hasPwd = Boolean(pwd);
        if (pwd && (!curMatched || acc.id !== curMatched.id)) {
          credList.push({ acc, pwd });
        }
      }

      if (!credList.length) {
        await saveAccountVault();
        const curMsg = curMatched
          ? `已更新当前号「${curMatched.note}」（${curMatched.lastCheckInDate === getTodayDateKey() ? '今日已签' : '未签'} · 剩余口粮 ${formatGemCompact(curMatched.totalGem)}）；其他账号未保存密码`
          : '已刷新当前登录账号；没有其他已保存密码的账号可执行批量签到';
        setStatus(curMsg, 'ok');
        showToast(curMsg, 'ok');
        return;
      }

      let okCount = curMatched ? 1 : 0;
      let failCount = 0;
      const needCookieQueue = [];

      // 2) 优先用 credentials:'omit' 零打扰后台逐个签到，不挤掉当前主号
      for (let i = 0; i < credList.length; i++) {
        if (state.accountCheckinStopRequested) break;
        const { acc, pwd } = credList[i];
        setProgress(`静默签到 (${i + 1}/${credList.length})`, Math.round(((i + 1) / credList.length) * 100));
        setStatus(`正在后台静默签到 (${i + 1}/${credList.length})：${acc.note}...`);
        renderMainList();

        const res = await probeSingleAccountSilentOmit(acc, pwd);
        if (res.ok) {
          okCount++;
        } else if (res.needCookieFallback) {
          needCookieQueue.push({ acc, pwd });
          // 如果第一个就触发需要 Cookie，后面大概率也需要，直接进入统一兜底询问
          if (i === 0 && credList.length > 1) {
            for (let j = 1; j < credList.length; j++) needCookieQueue.push(credList[j]);
            break;
          }
        } else {
          acc.lastErr = res.reason || '登录失败';
          failCount++;
        }
        await saveAccountVault();
        renderMainList();
        if (i < credList.length - 1 && !state.accountCheckinStopRequested) await jitterSleep(450, 900);
      }

      // 3) 若网站需要携带浏览器 Cookie 才能登录，安全轮询并自动切回原主号
      if (needCookieQueue.length && !state.accountCheckinStopRequested) {
        const curPwd = curMatched ? await getAccountCred(curMatched.id) : '';
        if (!curMatched || !curPwd) {
          const tip = `检测到网站需要携带 Cookie 验证，但当前主号尚未保存密码；为避免签完后退出当前主号，请先保存当前主号并填写密码后再试。`;
          setStatus(tip, 'warn');
          showToast(tip, 'warn');
          return;
        }
        const allowFallback = W.confirm(
          `Mufy 登录校验需要携带当前浏览器验证状态。\n\n` +
          `脚本可在后台依次静默登录其余 ${needCookieQueue.length} 个账号完成签到并读取余额，全部完成后自动切回当前主号「${curMatched.note}」。\n\n确认继续吗？`
        );
        if (allowFallback) {
          const slot = locateSiteTokenSlot();
          let lastStepTok = authToken;
          for (let i = 0; i < needCookieQueue.length; i++) {
            if (state.accountCheckinStopRequested) break;
            const { acc, pwd } = needCookieQueue[i];
            setProgress(`轮询签到 (${i + 1}/${needCookieQueue.length})`, Math.round(((i + 1) / (needCookieQueue.length + 1)) * 100));
            setStatus(`正在签到 (${i + 1}/${needCookieQueue.length})：${acc.note}...`);
            const res = await probeSingleAccountWithCookie(acc, pwd, lastStepTok);
            if (res.token) lastStepTok = res.token;
            if (res.ok) okCount++;
            else {
              acc.lastErr = res.reason || '登录失败';
              failCount++;
            }
            await saveAccountVault();
            renderMainList();
            await jitterSleep(500, 900);
          }
          // 无论中途是否手动停止，最后务必切回原主号
          setStatus(`正在自动切回原主号「${curMatched.note}」...`);
          const back = await probeSingleAccountWithCookie(curMatched, curPwd, lastStepTok);
          if (back.ok) {
            if (back.token) {
              writeTokenToSiteStorage(back.token, slot);
              authToken = normalizeBearer(back.token);
            }
            await syncCurrentAccountSnapshot(true);
          } else {
            showToast(`切回原主号「${curMatched.note}」时出现异常，请手动点切换`, 'warn');
          }
        }
      }

      await saveAccountVault();
      setProgress('签到完成', 100);
      const summary = `${state.accountCheckinStopRequested ? '已停止签到' : '静默一键签到完成'}：成功 ${okCount} 个${failCount ? `，失败 ${failCount} 个` : ''}`;
      setStatus(summary, failCount ? 'warn' : 'ok');
      showToast(summary, failCount ? 'warn' : 'ok');
    } catch (err) {
      setStatus(`一键签到异常：${err?.message || err}`, 'err');
      showToast(`一键签到异常：${err?.message || err}`, 'err');
    } finally {
      state.accountCheckinRunning = false;
      state.accountCheckinStopRequested = false;
      renderAll();
    }
  }

  // 一键切换账号（直切模式 + 填表模式，带严格账号缓存落盘与清理）
  async function switchToAccount(acc) {
    if (!acc || state.accountSwitching || state.accountCheckinRunning) return;
    const isCurrent = findMatchedSavedAccount()?.id === acc.id;
    if (isCurrent) {
      showToast(`当前已经登录「${acc.note}」`, 'ok');
      return;
    }

    const pwd = await getAccountCred(acc.id);
    const hasPwd = Boolean(pwd);
    const confirmTip = hasPwd
      ? `确认切换到账号「${acc.note}」（${acc.email}）吗？\n\n切换前会自动保存当前账号缓存，切换后刷新页面并加载该账号独立数据。`
      : `「${acc.note}」未保存密码，将以「填表模式」切换：退出当前账号后自动打开登录框并填入邮箱，需你手动或用浏览器填充密码登录。\n\n确认继续吗？`;
    if (!W.confirm(confirmTip)) return;

    state.accountSwitching = true;
    renderAll();

    try {
      // 1) 切号前强制落盘当前账号全部缓存，避免数据丢失或串号
      if (accountScope !== 'default' || state.roles.length > 0) {
        setStatus('正在保存当前账号数据...');
        await saveCacheNow();
      }

      const tokenSlot = locateSiteTokenSlot();

      // 2) 调用官方退出接口清除旧号会话
      setStatus('正在退出当前账号...');
      try {
        await rawAccountApiCall('/api/users/logout', {
          method: 'POST',
          token: authToken,
          credentials: 'include',
        });
      } catch (_) {}

      // 3) 彻底清理旧号前端令牌与内存状态
      clearSiteStoredTokens();
      resetAccountScopedMemoryState();
      accountScope = 'default';

      if (!hasPwd) {
        // 仅填表模式：写入临时待填邮箱后跳首页等待登录框
        try {
          W.sessionStorage.setItem(ACCOUNT_FORM_PENDING_KEY, JSON.stringify({
            id: acc.id,
            note: acc.note,
            email: acc.email,
            ts: Date.now(),
          }));
        } catch (_) {}
        setStatus(`已退出原账号，正在跳转并自动填入「${acc.note}」邮箱...`, 'ok');
        showToast('正在跳转登录页并自动填入邮箱...', 'ok');
        W.location.assign('/');
        return;
      }

      // 4) 直切模式：调用官方登录接口并同步新令牌
      setStatus(`正在登录目标账号「${acc.note}」...`);
      const loginRes = await rawAccountApiCall('/api/users/login', {
        method: 'POST',
        body: { email: acc.email, password: pwd },
        credentials: 'include',
      });
      if (!loginRes.ok || (loginRes.json?.code != null && Number(loginRes.json.code) !== 200)) {
        const reason = loginRes.json?.reason || loginRes.json?.message || `HTTP ${loginRes.status}`;
        acc.lastErr = reason;
        await saveAccountVault();
        throw new Error(`登录失败：${reason}`);
      }

      let newTok = extractTokenFromAuthResponse(loginRes);
      if (!newTok) {
        await sleep(160);
        newTok = await requestSessionRefreshToken('', 'include');
      }
      let userObj = null;
      let checkInHit = null;

      // 顺带拉一次 /api/users/current 拿到准确 userId、余额、签到状态和最新 accessToken
      try {
        let curRes = await rawAccountApiCall('/api/users/current', {
          method: 'GET',
          token: newTok,
          credentials: 'include',
        });
        if (isAuthExpiredResponse(curRes)) {
          const refTok = await requestSessionRefreshToken(newTok, 'include');
          if (refTok) {
            newTok = refTok;
            curRes = await rawAccountApiCall('/api/users/current', {
              method: 'GET',
              token: newTok,
              credentials: 'include',
            });
          }
        }
        if (curRes.ok && Number(curRes.json?.code) === 200 && curRes.json?.data) {
          userObj = curRes.json.data;
          if (userObj.accessToken) newTok = String(userObj.accessToken);
        }
      } catch (_) {}

      if (newTok) {
        writeTokenToSiteStorage(newTok, tokenSlot);
        authToken = normalizeBearer(newTok);
      }

      if (userObj) {
        try {
          const hRes = await rawAccountApiCall('/api/transactions/history', {
            method: 'POST',
            body: { pageNum: 1, pageSize: 10 },
            token: newTok,
            credentials: 'include',
          });
          if (hRes.ok && Number(hRes.json?.code) === 200) {
            checkInHit = parseCheckInFromHistoryRows(extractRowsFromPayload(hRes.json));
          }
        } catch (_) {}
        applySnapshotToSavedAccount(acc, userObj, checkInHit);
      }
      acc.lastUsedAt = Date.now();
      acc.lastErr = '';
      await saveAccountVault();

      addDiagLog('info', `已切换账号至「${acc.note}」`);
      setStatus(`已切换到「${acc.note}」，正在刷新页面加载对应账号数据...`, 'ok');
      showToast(`已切换到「${acc.note}」，正在刷新...`, 'ok');
      setTimeout(() => W.location.assign('/'), 320);
    } catch (err) {
      addDiagLog('error', `切换账号失败: ${acc.note}`, err?.message || String(err));
      setStatus(`切换失败：${err?.message || err}`, 'err');
      showToast(`切换失败：${err?.message || err}`, 'err');
      state.accountSwitching = false;
      renderAll();
    }
  }

  // 填表模式切号后的自动填入邮箱助手
  function resumePendingAccountFormFill() {
    let task = null;
    try {
      const raw = W.sessionStorage.getItem(ACCOUNT_FORM_PENDING_KEY);
      task = raw ? JSON.parse(raw) : null;
    } catch (_) {}
    if (!task || !task.email || Date.now() - Number(task.ts || 0) > 3 * 60 * 1000) {
      try { W.sessionStorage.removeItem(ACCOUNT_FORM_PENDING_KEY); } catch (_) {}
      return;
    }

    let tries = 0;
    let clickedOpen = false;
    const setReactInput = (el, val) => {
      const setter = Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value')?.set;
      if (setter) setter.call(el, val);
      else el.value = val;
      el.dispatchEvent(new W.Event('input', { bubbles: true }));
      el.dispatchEvent(new W.Event('change', { bubbles: true }));
    };

    const timer = setInterval(() => {
      tries++;
      if (tries > 40) {
        clearInterval(timer);
        try { W.sessionStorage.removeItem(ACCOUNT_FORM_PENDING_KEY); } catch (_) {}
        return;
      }
      const emailInput = document.querySelector('input[type="email"], input[name="email"]');
      if (emailInput && !emailInput.closest('#cmh-host, #cmh-pv-portal')) {
        setReactInput(emailInput, task.email);
        emailInput.focus();
        clearInterval(timer);
        try { W.sessionStorage.removeItem(ACCOUNT_FORM_PENDING_KEY); } catch (_) {}
        showToast(`已自动填入「${task.note}」的邮箱，请补全密码点击登录`, 'ok');
        return;
      }
      if (!clickedOpen && tries >= 2) {
        const loginBtn = [...document.querySelectorAll('button, a, [role="button"]')].find((el) => {
          if (el.closest('#cmh-host, #cmh-pv-portal')) return false;
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return false;
          return /^(登录|登入|login|sign in)$/i.test(String(el.textContent || '').trim());
        });
        if (loginBtn) {
          clickedOpen = true;
          loginBtn.click();
        }
      }
    }, 450);
  }

  // 尝试自动获取当前登录账号的完整邮箱（优先从登录信息/JWT/页面存储匹配，避免填入带 * 的脱敏邮箱）
  function extractFullEmailForCurrentAccount(curInfo = state.currentAccountInfo) {
    const isRealEmail = (val) => {
      const s = String(val || '').trim();
      return Boolean(s && !s.includes('*') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));
    };

    const masked = String(curInfo?.maskedEmail || '').trim().toLowerCase();
    const matchesMask = (email) => {
      if (!masked || !masked.includes('*')) return true;
      const lower = email.toLowerCase();
      const [mLocal, mDomain] = masked.split('@');
      const [eLocal, eDomain] = lower.split('@');
      if (!mDomain || eDomain !== mDomain) return false;
      const starIdx = mLocal.indexOf('*');
      const lastStarIdx = mLocal.lastIndexOf('*');
      const prefix = mLocal.slice(0, starIdx);
      const suffix = mLocal.slice(lastStarIdx + 1);
      if (prefix && !eLocal.startsWith(prefix)) return false;
      if (suffix && !eLocal.endsWith(suffix)) return false;
      return true;
    };

    // 1) /api/users/current 若本身未脱敏则直接采用
    if (isRealEmail(curInfo?.maskedEmail)) return String(curInfo.maskedEmail).trim();

    // 2) 检查当前 JWT payload 中是否带有完整邮箱
    scanStoredAuth();
    const payload = decodeJwtPayload(authToken) || {};
    const jwtUser = payload.user && typeof payload.user === 'object' ? payload.user : {};
    for (const cand of [payload.email, payload.userEmail, payload.user_email, jwtUser.email, payload.sub]) {
      if (isRealEmail(cand) && matchesMask(String(cand).trim())) return String(cand).trim();
    }

    // 3) 检查页面 localStorage / sessionStorage（跳过本脚本键），匹配与当前脱敏邮箱一致的真实邮箱
    const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
    for (const st of [W.localStorage, W.sessionStorage]) {
      if (!st) continue;
      try {
        for (let i = 0; i < st.length; i++) {
          const k = String(st.key(i) || '');
          if (!k || /^cmh_/i.test(k)) continue;
          const raw = String(st.getItem(k) || '');
          if (!raw || raw.length > 8000 || !raw.includes('@')) continue;
          const hits = raw.match(emailRe) || [];
          for (const h of hits) {
            if (isRealEmail(h) && matchesMask(h)) return h;
          }
        }
      } catch (_) {}
    }

    return '';
  }

  // 添加 / 编辑账号弹窗（支持备注、邮箱、可选密码与密码小眼睛自查）
  async function openAccountEditorModal(existingAcc = null, prefillFromCurrent = false) {
    const portal = ensurePreviewPortal();
    portal.querySelector('.cmh-pvp-mask.acc-edit-mask')?.remove();

    const isEdit = Boolean(existingAcc);
    const hasExistingPwd = isEdit ? Boolean(await getAccountCred(existingAcc.id)) : false;
    const cur = prefillFromCurrent ? (state.currentAccountInfo || await syncCurrentAccountSnapshot(true)) : null;

    const initNote = isEdit
      ? existingAcc.note
      : (cur?.username ? cur.username.slice(0, 18) : '');
    const autoEmail = prefillFromCurrent ? extractFullEmailForCurrentAccount(cur) : '';
    const initEmail = isEdit ? existingAcc.email : autoEmail;
    const maskedHint = cur?.maskedEmail || '';
    const canSavePwd = hasGmVaultSupport();

    const mask = document.createElement('div');
    mask.className = 'cmh-pvp-mask acc-edit-mask';
    mask.style.zIndex = '2147483647';
    mask.innerHTML = `
      <div class="cmh-pvp-dialog">
        <div class="cmh-pvp-head">
          <span>${isEdit ? `编辑账号 · ${escHtml(existingAcc.note)}` : (prefillFromCurrent ? '保存当前登录账号' : '添加账号')}</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        ${prefillFromCurrent && cur ? `
          <div style="font-size:11px;color:#557CAB;background:rgba(235,243,252,0.88);padding:7px 10px;border-radius:10px;border:1px solid rgba(182,206,232,0.75);line-height:1.5;">
            已读取当前号：<b>${escHtml(cur.username || '已登录账号')}</b>${maskedHint ? `（${escHtml(maskedHint)}）` : ''} · 剩余口粮 <b>${escHtml(formatGemNumber(cur.totalGem))}</b><br>
            <span style="color:#6E829B;">${autoEmail
              ? '已自动抓取并填入当前账号邮箱，请核对备注后保存。'
              : 'Mufy 接口对邮箱做了星号隐藏，无法直接读出明文，请补全完整登录邮箱（保存一次即可记住）。'
            }</span>
          </div>
        ` : ''}
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;flex-direction:column;gap:4px;">
            <label style="font-size:11.5px;font-weight:750;color:#3E3431;">账号备注（便于识别，如：大号、小号1）</label>
            <input type="text" class="cmh-pvp-input" id="acc-ed-note" maxlength="32" placeholder="输入自定义备注名..." value="${escHtml(initNote)}">
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            <label style="font-size:11.5px;font-weight:750;color:#3E3431;">登录邮箱（必填）</label>
            <input type="email" class="cmh-pvp-input" id="acc-ed-email" placeholder="${maskedHint && !initEmail ? `当前账号为 ${escHtml(maskedHint)}，请补全完整邮箱` : 'example@qq.com'}" value="${escHtml(initEmail)}">
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            <label style="font-size:11.5px;font-weight:750;color:#3E3431;">登录密码（选填；保存后可一键直切与静默签到）</label>
            <div style="position:relative;display:flex;align-items:center;">
              <input type="password" class="cmh-pvp-input" id="acc-ed-pwd" autocomplete="new-password" style="width:100%;padding-right:36px;" placeholder="${hasExistingPwd ? '已保存密码，留空保持不变' : (canSavePwd ? '留空则仅使用填表模式切换' : '当前环境不支持安全存密，仅限填表')}" ${canSavePwd ? '' : 'disabled'}>
              ${canSavePwd ? `<button type="button" id="acc-ed-pwd-toggle" title="显示/隐藏刚输入的密码" aria-label="显示或隐藏密码" style="position:absolute;right:6px;width:26px;height:26px;border:0;border-radius:50%;background:transparent;color:#7A8CA2;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;">${ico('eye')}</button>` : ''}
            </div>
            <div style="font-size:10px;color:#7D8DA0;line-height:1.45;">
              密码仅保存在本地，保证隐私安全，仅在登录和签到时定向发给 Mufy 官方接口，也不会明文回显。
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:4px;">
          <div>
            ${hasExistingPwd ? `<button type="button" class="cmh-pvp-btn danger" id="acc-ed-clear-pwd" style="padding:5px 10px;font-size:11px;">清除密码</button>` : ''}
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="cmh-pvp-btn" data-close>取消</button>
            <button type="button" class="cmh-pvp-btn primary" id="acc-ed-save">${isEdit ? '保存修改' : '保存账号'}</button>
          </div>
        </div>
      </div>
    `;
    portal.appendChild(mask);

    const noteInp = mask.querySelector('#acc-ed-note');
    const emailInp = mask.querySelector('#acc-ed-email');
    const pwdInp = mask.querySelector('#acc-ed-pwd');
    const pwdToggleBtn = mask.querySelector('#acc-ed-pwd-toggle');
    const saveBtn = mask.querySelector('#acc-ed-save');

    setTimeout(() => {
      if (prefillFromCurrent && !initEmail) emailInp?.focus();
      else noteInp?.focus();
    }, 30);

    const closeEditorMask = () => {
      if (pwdInp) {
        pwdInp.type = 'password';
        pwdInp.value = '';
      }
      mask.remove();
    };

    if (pwdToggleBtn && pwdInp) {
      pwdToggleBtn.onclick = () => {
        const show = pwdInp.type === 'password';
        pwdInp.type = show ? 'text' : 'password';
        pwdToggleBtn.innerHTML = show ? ico('eyeOff') : ico('eye');
        pwdToggleBtn.style.color = show ? '#557CAB' : '#7A8CA2';
        pwdToggleBtn.title = show ? '隐藏密码' : '显示刚输入的密码';
        pwdInp.focus();
      };
    }

    mask.addEventListener('click', (e) => { if (e.target === mask) closeEditorMask(); });
    mask.querySelectorAll('[data-close]').forEach((b) => { b.onclick = closeEditorMask; });

    mask.querySelector('#acc-ed-clear-pwd')?.addEventListener('click', async () => {
      if (!W.confirm(`确认清除「${existingAcc.note}」已保存的密码吗？清除后将改为填表切换。`)) return;
      try {
        await clearAccountCred(existingAcc.id);
        existingAcc.hasPwd = false;
        await saveAccountVault();
        closeEditorMask();
        showPortalToast(`已清除「${existingAcc.note}」的密码`);
        renderAll();
      } catch (err) {
        showPortalToast(`清除密码失败：${err?.message || err}`);
      }
    });

    const commitSave = async () => {
      if (saveBtn.disabled) return;
      const email = String(emailInp.value || '').trim();
      const note = String(noteInp.value || '').trim() || email.split('@')[0] || '未命名账号';
      const pwd = String(pwdInp.value || '');

      if (!email || email.includes('*') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showPortalToast(email.includes('*') ? '请补全完整登录邮箱（不能包含 * 号）' : '请输入有效的登录邮箱');
        emailInp.focus();
        return;
      }
      const dup = state.savedAccounts.find((a) => a.email.toLowerCase() === email.toLowerCase() && (!isEdit || a.id !== existingAcc.id));
      if (dup) {
        showPortalToast(`邮箱「${email}」已在列表中（备注：${dup.note}）`);
        emailInp.focus();
        return;
      }
      if (pwd && pwd.length < 6) {
        showPortalToast('密码长度至少 6 位（留空可不存密码）');
        pwdInp.focus();
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = '保存中...';
      try {
        if (isEdit) {
          existingAcc.note = note;
          existingAcc.email = email;
          if (pwd) {
            const ok = await setAccountCred(existingAcc.id, pwd);
            if (!ok) {
              showPortalToast('密码写入本地存储失败');
              saveBtn.disabled = false;
              saveBtn.textContent = '保存修改';
              return;
            }
            existingAcc.hasPwd = true;
            existingAcc.lastErr = '';
          }
          await saveAccountVault();
          closeEditorMask();
          showPortalToast(`已更新账号「${note}」`);
          renderAll();
        } else {
          const newAcc = {
            id: `acc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            note,
            email,
            maskedEmail: cur?.maskedEmail || '',
            userId: cur?.userId || '',
            scope: cur?.scope || '',
            username: cur?.username || '',
            avatarUrl: cur?.avatarUrl || '',
            hasPwd: false,
            totalGem: cur ? cur.totalGem : null,
            freeGem: cur ? cur.freeGem : null,
            paidGem: cur ? cur.paidGem : null,
            rebateGem: cur ? cur.rebateGem : null,
            basicVipDays: Number(cur?.basicVipDays || 0) || 0,
            middleVipDays: Number(cur?.middleVipDays || 0) || 0,
            advancedVipDays: Number(cur?.advancedVipDays || 0) || 0,
            vipLabel: cur?.vipLabel || '',
            lastCheckInDate: cur?.lastCheckInDate || '',
            lastCheckInReward: cur?.lastCheckInReward || 0,
            lastCheckInAt: cur?.lastCheckInAt || '',
            needCheckIn: cur ? cur.needCheckIn : null,
            infoUpdatedAt: cur ? Date.now() : 0,
            createdAt: Date.now(),
            lastUsedAt: cur ? Date.now() : 0,
            lastErr: '',
          };
          if (pwd) {
            const ok = await setAccountCred(newAcc.id, pwd);
            if (!ok) {
              showPortalToast('密码写入本地存储失败');
              saveBtn.disabled = false;
              saveBtn.textContent = '保存账号';
              return;
            }
            newAcc.hasPwd = true;
          }
          state.savedAccounts.push(newAcc);
          await saveAccountVault();
          closeEditorMask();
          showPortalToast(`已保存账号「${note}」${newAcc.hasPwd ? '（支持一键直切与静默签到）' : '（填表模式）'}`);
          renderAll();
        }
      } catch (err) {
        addDiagLog('error', '保存账号异常', err?.message || String(err));
        showPortalToast(`保存失败：${err?.message || err}`);
        saveBtn.disabled = false;
        saveBtn.textContent = isEdit ? '保存修改' : '保存账号';
      }
    };

    saveBtn.onclick = () => void commitSave();
    [noteInp, emailInp, pwdInp].forEach((inp) => {
      inp?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          void commitSave();
        }
      });
    });
  }

  async function deleteSavedAccount(acc) {
    if (!acc) return;
    if (!W.confirm(`确认删除已保存账号「${acc.note}」（${acc.email}）吗？\n\n仅从本脚本移除该记录及保存的密码，不会影响 Mufy 账号本身。`)) return;
    await clearAccountCred(acc.id);
    state.savedAccounts = state.savedAccounts.filter((a) => a.id !== acc.id);
    await saveAccountVault();
    showToast(`已移除账号「${acc.note}」`, 'ok');
    renderAll();
  }

  // ══════════════════════════════════════════════════════
  // 12. 面板样式与界面渲染
  // ══════════════════════════════════════════════════════
  const STYLE_CSS = `
    :host {
      /* 面板主题配色变量（奶蓝磨砂玻璃风格） */
      --bg-glass: linear-gradient(180deg, rgba(217, 229, 241, 0.86) 0%, rgba(235, 241, 248, 0.84) 36%, rgba(249, 246, 242, 0.90) 100%);
      --bg-card: rgba(255, 255, 255, 0.88);
      --bg-card-hover: rgba(255, 255, 255, 0.98);
      --border: rgba(203, 216, 232, 0.55);
      --border-strong: rgba(146, 178, 214, 0.78);
      --salt-blue: #84A9D6;
      --salt-blue-deep: #6E94C4;
      --salt-grad: linear-gradient(135deg, #95B7DF 0%, #7EA5D5 100%);
      --salt-soft-grad: linear-gradient(135deg, #A4C2E5 0%, #8BB0DC 100%);
      --caramel-grad: linear-gradient(135deg, #E7BA82 0%, #D9A366 100%);
      --rose-grad: linear-gradient(135deg, #E5929F 0%, #D47888 100%);
      --oreo-title: #3E3431;
      --oreo-main: #4C4340;
      --oreo-sub: #766E6B;
      --oreo-muted: #9C9694;
      --shadow-panel: 0 22px 54px rgba(88, 110, 138, 0.20), 0 4px 16px rgba(62, 52, 49, 0.06);
      --shadow-card: 0 4px 14px rgba(112, 134, 160, 0.07), 0 1px 2px rgba(62, 52, 49, 0.03);
      --shadow-pill: 0 3px 10px rgba(126, 165, 213, 0.30);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
      color: var(--oreo-main);
      color-scheme: light;
    }
    * { box-sizing: border-box; }
    button, input, select { font-family: inherit; }

    /* 统一极简 SVG 图标 */
    .cmh-svg {
      width: 13px; height: 13px; flex: 0 0 13px;
      fill: none; stroke: currentColor; stroke-width: 2;
      stroke-linecap: round; stroke-linejoin: round;
      display: inline-block; vertical-align: middle;
    }

    /* 侧边吸附悬浮条 */
    #cmh-fab {
      position: fixed; z-index: 2147483645;
      display: flex; align-items: center; justify-content: center;
      background: linear-gradient(155deg, rgba(224, 234, 245, 0.90), rgba(249, 246, 242, 0.88));
      backdrop-filter: blur(22px) saturate(170%);
      -webkit-backdrop-filter: blur(22px) saturate(170%);
      border: 1.5px solid rgba(255, 255, 255, 0.92);
      color: var(--oreo-title); font-weight: 800;
      box-shadow: 0 8px 24px rgba(96, 122, 152, 0.22), inset 0 1px 0 rgba(255,255,255,0.95);
      cursor: pointer; user-select: none; touch-action: none;
      opacity: 0.90;
      transition: width .18s ease, height .18s ease, border-radius .18s ease, opacity .18s ease, background .18s ease;
    }
    #cmh-fab:hover {
      opacity: 1;
      background: rgba(252, 251, 249, 0.96);
      box-shadow: 0 10px 28px rgba(96, 122, 152, 0.30);
    }
    #cmh-fab.is-ball { width: 46px; height: 46px; border-radius: 50%; }
    #cmh-fab.is-bar { width: 34px; height: 92px; border-radius: 17px; }
    #cmh-fab .cmh-fab-icon {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 4px; pointer-events: none;
    }
    #cmh-fab.is-left-bar .cmh-fab-icon { transform: translateX(7px); }
    #cmh-fab.is-right-bar .cmh-fab-icon { transform: translateX(-7px); }
    #cmh-fab .cmh-fab-dot {
      width: 4px; height: 4px; border-radius: 50%;
      background: #7FA5D4;
      box-shadow: 0 0 4px rgba(127, 165, 212, 0.55);
    }
    #cmh-fab .cmh-fab-badge {
      position: absolute; top: 8px; right: 8px;
      width: 8px; height: 8px; border-radius: 50%;
      background: #DF7B8A; border: 1.5px solid #ffffff;
      box-shadow: 0 0 6px rgba(223, 123, 138, 0.7);
      display: none; pointer-events: none;
    }
    #cmh-fab.has-update .cmh-fab-badge { display: block; }
    #cmh-fab.is-left-bar .cmh-fab-badge { right: 5px; top: 10px; }
    #cmh-fab.is-right-bar .cmh-fab-badge { left: 5px; right: auto; top: 10px; }

    /* 主面板容器 */
    #cmh-panel {
      position: fixed; right: 18px; top: 7vh; z-index: 2147483646;
      width: min(456px, calc(100vw - 20px));
      height: min(640px, 84vh);
      min-width: 280px; min-height: 280px;
      container-type: inline-size;
      container-name: cmhpanel;
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: 24px;
      background: var(--bg-glass);
      backdrop-filter: blur(28px) saturate(165%);
      -webkit-backdrop-filter: blur(28px) saturate(165%);
      border: 1.5px solid rgba(255, 255, 255, 0.88);
      box-shadow: var(--shadow-panel), inset 0 1px 0 rgba(255,255,255,0.95);
      color: var(--oreo-main);
    }
    #cmh-panel[hidden] { display: none !important; }

    /* 顶部标题栏 */
    .cmh-header {
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      padding: 12px 13px 9px;
      background: linear-gradient(180deg, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.10) 100%);
      border-bottom: 1px solid rgba(255, 255, 255, 0.60);
      cursor: move; user-select: none; touch-action: none;
      flex-shrink: 0;
    }
    .cmh-title-box { display: flex; align-items: center; gap: 7px; min-width: 0; flex: 1; }
    .cmh-logo {
      width: 26px; height: 26px; border-radius: 50%; flex: 0 0 26px;
      background: rgba(255, 255, 255, 0.90);
      box-shadow: 0 2px 8px rgba(96, 118, 145, 0.14);
      display: inline-flex; align-items: center; justify-content: center;
    }
    .cmh-back-btn {
      flex: 0 0 auto; white-space: nowrap;
      display: inline-flex; align-items: center; justify-content: center; gap: 2px;
      border: 1px solid rgba(255, 255, 255, 0.92); background: rgba(255, 255, 255, 0.86);
      color: var(--oreo-title); border-radius: 999px; padding: 4px 10px 4px 7px;
      font-size: 11.5px; font-weight: 700; line-height: 1.2; cursor: pointer;
      box-shadow: 0 2px 6px rgba(96, 118, 145, 0.08);
      transition: all .15s;
    }
    .cmh-back-btn:hover { background: #ffffff; color: #5C83B3; }
    .cmh-title {
      font-size: 14px; font-weight: 800; color: var(--oreo-title);
      letter-spacing: 0.2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      min-width: 0;
    }
    .cmh-head-actions { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }
    .cmh-icon-btn {
      position: relative; white-space: nowrap; flex: 0 0 auto;
      display: inline-flex; align-items: center; justify-content: center; gap: 3px;
      border: 1px solid rgba(255, 255, 255, 0.90); background: rgba(255, 255, 255, 0.82);
      color: var(--oreo-main); border-radius: 999px; padding: 4px 9px;
      font-size: 11px; font-weight: 650; line-height: 1.2; cursor: pointer;
      box-shadow: 0 2px 6px rgba(96, 118, 145, 0.07);
      transition: all .15s ease;
    }
    .cmh-icon-btn[hidden] { display: none !important; }
    .cmh-icon-btn:hover { background: #ffffff; color: #5B82B2; }
    .cmh-icon-btn.sq { width: 26px; height: 26px; padding: 0; border-radius: 50%; }
    .cmh-close {
      width: 26px; height: 26px; padding: 0; flex: 0 0 26px;
      display: inline-flex; align-items: center; justify-content: center;
      border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.90);
      background: rgba(255, 255, 255, 0.84); color: var(--oreo-sub); cursor: pointer;
      box-shadow: 0 2px 6px rgba(96, 118, 145, 0.07);
      transition: all .15s;
    }
    .cmh-close:hover { background: #FDECEF; color: #C25567; border-color: #F4C4CC; }

    /* 状态与细进度条（任务完成自动渐隐收起） */
    .cmh-status-wrap {
      padding: 6px 14px 6px;
      max-height: 44px;
      opacity: 1;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.34);
      border-bottom: 1px solid rgba(255, 255, 255, 0.55);
      flex-shrink: 0;
      transition: opacity .45s ease, max-height .4s ease, padding-top .4s ease, padding-bottom .4s ease, border-color .4s ease;
    }
    .cmh-status-wrap.is-hidden {
      opacity: 0;
      max-height: 0;
      padding-top: 0;
      padding-bottom: 0;
      border-bottom-color: transparent;
      pointer-events: none;
    }
    .cmh-status-line {
      font-size: 11px; font-weight: 600; color: var(--oreo-sub);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cmh-status-line.ok { color: #4A8565; }
    .cmh-status-line.warn { color: #B47832; }
    .cmh-status-line.err { color: #C25567; }
    .cmh-progress-track {
      margin-top: 4px; height: 3.5px; border-radius: 999px;
      background: rgba(154, 182, 214, 0.28); overflow: hidden;
    }
    .cmh-progress-fill {
      height: 100%; width: 0%; border-radius: inherit;
      background: var(--salt-grad);
      transition: width .2s ease;
    }

    /* 主页功能菜单（正常顶对齐排版 + 自由缩放） */
    .cmh-list.is-home { padding: 0; }
    .cmh-home-wrap {
      flex: 1 0 auto; min-height: 100%;
      padding: 10px 11px 14px;
      display: flex; flex-direction: column; gap: 8px;
    }
    .cmh-home-main {
      margin: 0;
      display: flex; flex-direction: column; gap: 8px;
    }
    .cmh-home-footer {
      margin-top: auto;
      padding-top: 4px;
      flex-shrink: 0;
      display: flex; flex-direction: column; gap: 6px;
    }
    .cmh-home-update-float-row {
      display: flex; justify-content: flex-end; align-items: center;
    }
    .cmh-home-update-pill {
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      padding: 4px 10px; border-radius: 999px;
      background: rgba(255, 255, 255, 0.90);
      border: 1px solid rgba(190, 210, 234, 0.85);
      box-shadow: 0 3px 10px rgba(96, 120, 148, 0.14);
      color: #4A71A3; font-size: 10.5px; font-weight: 700; line-height: 1.2;
      cursor: pointer; transition: all .16s ease; white-space: nowrap;
    }
    .cmh-home-update-pill:hover:not(:disabled) {
      background: #ffffff; color: #3D6599; transform: translateY(-1px);
      box-shadow: 0 5px 14px rgba(96, 120, 148, 0.20);
    }
    .cmh-home-update-pill:disabled { opacity: 0.65; cursor: wait; }
    .cmh-home-update-pill.is-update-new {
      background: linear-gradient(135deg, #FBF0DC, #FFF8EC);
      border-color: rgba(230, 184, 118, 0.92);
      color: #A66B22;
    }
    .cmh-home-update-pill .cmh-svg { width: 11px; height: 11px; flex: 0 0 11px; }
    .cmh-home-footer .cmh-author-credit { margin-top: 0; }
    .cmh-home-top-row {
      display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(106px, 1fr); gap: 7px; align-items: stretch;
    }
    .cmh-home-summary {
      padding: 7px 5px; border-radius: 16px;
      background: rgba(255, 255, 255, 0.84);
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow: var(--shadow-card);
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px; text-align: center;
      align-items: center;
    }
    .cmh-sum-num { font-size: 14px; font-weight: 800; color: var(--oreo-title); line-height: 1.15; }
    .cmh-sum-lbl { font-size: 9px; color: var(--oreo-muted); margin-top: 2px; white-space: nowrap; }
    .cmh-home-acc-card {
      border-radius: 16px; padding: 7px 10px;
      background: linear-gradient(145deg, rgba(232, 241, 251, 0.95), rgba(255, 255, 255, 0.92));
      border: 1px solid rgba(176, 202, 232, 0.85);
      box-shadow: var(--shadow-card);
      display: flex; flex-direction: column; justify-content: center; gap: 3px;
      text-align: left; cursor: pointer; transition: all .18s ease; min-width: 0;
    }
    .cmh-home-acc-card:hover {
      background: linear-gradient(145deg, rgba(222, 235, 250, 0.98), #ffffff);
      transform: translateY(-1.5px);
      box-shadow: 0 8px 20px rgba(105, 130, 160, 0.16);
    }
    .cmh-home-acc-top {
      display: flex; align-items: center; justify-content: space-between; gap: 5px;
      font-size: 12.5px; font-weight: 800; color: #4A71A3;
    }
    .cmh-home-acc-sub {
      font-size: 10px; color: var(--oreo-sub);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cmh-acc-card {
      padding: 11px 12px; border-radius: 16px;
      background: var(--bg-card);
      border: 1px solid rgba(255, 255, 255, 0.96);
      box-shadow: var(--shadow-card);
      display: flex; flex-direction: column; gap: 7px;
    }
    .cmh-acc-card.is-current {
      background: linear-gradient(160deg, rgba(235, 243, 252, 0.96), rgba(255, 255, 255, 0.95));
      border-color: #96B7DF;
      box-shadow: 0 4px 16px rgba(126, 165, 213, 0.16);
    }
    .cmh-acc-head-row {
      display: flex; align-items: flex-start; gap: 9px; min-width: 0;
    }
    .cmh-acc-avatar {
      width: 38px; height: 38px; border-radius: 11px; flex: 0 0 38px;
      object-fit: cover; background: #EDF3FA;
      border: 1px solid rgba(196, 214, 236, 0.78);
    }
    .cmh-acc-avatar-ph {
      width: 38px; height: 38px; border-radius: 11px; flex: 0 0 38px;
      background: linear-gradient(145deg, #E6EFF8, #F6F8FB);
      border: 1px solid rgba(196, 214, 236, 0.72);
      color: #6E94C4; font-weight: 800; font-size: 14px;
      display: flex; align-items: center; justify-content: center;
    }
    .cmh-acc-gem-box {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 7px 9px; border-radius: 12px;
      background: rgba(244, 247, 252, 0.92);
      border: 1px solid rgba(214, 226, 240, 0.75);
      font-size: 10.5px; color: var(--oreo-sub);
    }
    .cmh-acc-gem-left {
      flex: 1 1 auto; min-width: 0;
      display: flex; flex-direction: column; gap: 3px;
    }
    .cmh-acc-gem-total {
      display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px;
    }
    .cmh-acc-gem-sub {
      font-size: 10px; color: #857E7B; line-height: 1.4;
      word-break: break-word;
    }
    .cmh-acc-vip-col {
      flex: 0 0 auto;
      display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 3px;
    }
    .cmh-vip-pill {
      display: inline-flex; align-items: center; padding: 1.5px 7px; border-radius: 999px;
      font-size: 9px; font-weight: 700; line-height: 1.4; white-space: nowrap;
    }
    .cmh-vip-pill.bas { background: #EAF2FA; color: #4E76A8; }
    .cmh-vip-pill.mid { background: #EFEFF9; color: #6B72A8; }
    .cmh-vip-pill.adv { background: #FDF3E1; color: #A6732C; }
    .cmh-vip-pill.none { background: #F0F1F4; color: #8F8B89; font-weight: 600; }
    .cmh-menu-list { display: flex; flex-direction: column; gap: 7px; }
    .cmh-home-mid-row {
      display: grid; grid-template-columns: 74px minmax(0, 1fr); gap: 7px; align-items: stretch;
    }
    .cmh-home-sync-tile {
      border-radius: 16px; padding: 7px 5px;
      background: linear-gradient(155deg, rgba(232, 241, 251, 0.96), rgba(255, 255, 255, 0.94));
      border: 1px solid rgba(176, 202, 232, 0.88);
      box-shadow: var(--shadow-card);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      text-align: center; cursor: pointer; transition: all .18s ease; min-width: 0;
    }
    .cmh-home-sync-tile:hover:not(:disabled) {
      background: linear-gradient(155deg, rgba(220, 234, 250, 0.98), #ffffff);
      transform: translateY(-1.5px);
      box-shadow: 0 8px 20px rgba(105, 130, 160, 0.16);
    }
    .cmh-home-sync-tile:disabled { opacity: 0.65; cursor: wait; }
    .cmh-home-sync-tile.is-update-new {
      background: linear-gradient(155deg, rgba(253, 243, 225, 0.98), rgba(255, 252, 245, 0.96));
      border-color: rgba(230, 184, 118, 0.92);
    }
    .cmh-home-sync-tile.is-update-new .cmh-home-sync-ico {
      border-color: rgba(232, 190, 130, 0.85);
      color: #B47832;
    }
    .cmh-home-sync-tile.is-update-new .cmh-home-sync-lbl { color: #A66B22; }
    .cmh-home-sync-tile.is-update-new .cmh-home-sync-sub { color: #B9833C; font-weight: 700; }
    .cmh-home-sync-ico {
      width: 26px; height: 26px; border-radius: 9px;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(192, 214, 238, 0.85);
      color: #557CAB;
      display: flex; align-items: center; justify-content: center;
    }
    .cmh-home-sync-ico .cmh-svg { width: 14px; height: 14px; flex: 0 0 14px; }
    .cmh-home-sync-lbl { font-size: 11px; font-weight: 800; color: #446B9C; line-height: 1.2; white-space: nowrap; }
    .cmh-home-sync-sub { font-size: 8.5px; color: #788FA8; line-height: 1.15; white-space: nowrap; }

    /* 角色总览×一键SayHi（宽窄屏均上下分层，标题永不挤断、不拉长左方块） */
    .cmh-roles-hero-card {
      width: 100%; text-align: left;
      display: flex; flex-direction: column; justify-content: center; gap: 5px;
      padding: 9px 11px; border-radius: 16px;
      background: var(--bg-card);
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow: var(--shadow-card);
      cursor: pointer; transition: all .18s ease; min-width: 0;
    }
    .cmh-roles-hero-card:hover {
      background: var(--bg-card-hover);
      transform: translateY(-1.5px);
      box-shadow: 0 8px 22px rgba(105, 130, 160, 0.13);
    }
    .cmh-roles-hero-top {
      display: flex; align-items: center; gap: 7px; min-width: 0; width: 100%;
    }
    .cmh-roles-hero-ico {
      width: 28px; height: 28px; border-radius: 10px; flex: 0 0 28px;
      background: linear-gradient(145deg, #E8F0F9, #F5F8FC);
      border: 1px solid rgba(214, 227, 242, 0.75);
      color: #6B93C4;
      display: flex; align-items: center; justify-content: center;
    }
    .cmh-roles-hero-ico .cmh-svg { width: 15px; height: 15px; flex: 0 0 15px; }
    .cmh-roles-hero-title {
      flex: 1; min-width: 0; font-size: 13px; font-weight: 800; color: var(--oreo-title);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cmh-roles-hero-desc {
      font-size: 10px; color: var(--oreo-muted); line-height: 1.35;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }

    /* 找回原名悬浮指路卡片 */
    .cmh-guide-float {
      position: absolute; left: 10px; right: 10px; top: 48px; z-index: 28;
      padding: 10px 11px; border-radius: 16px;
      background: rgba(252, 253, 255, 0.97);
      backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      border: 1.5px solid rgba(176, 202, 232, 0.92);
      box-shadow: 0 14px 36px rgba(72, 94, 122, 0.24);
      display: flex; flex-direction: column; gap: 6px;
      opacity: 0; transform: translateY(-8px);
      transition: opacity .28s ease, transform .28s ease;
    }
    .cmh-guide-float.show { opacity: 1; transform: translateY(0); }
    .cmh-guide-float.hiding { opacity: 0; transform: translateY(-8px); pointer-events: none; }
    .cmh-gf-head {
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      font-size: 11.5px; font-weight: 800; color: #3E3431;
    }
    .cmh-gf-status {
      font-size: 10px; font-weight: 650; color: #4A71A3;
      background: #EDF3FA; border: 1px solid rgba(196, 214, 236, 0.8);
      border-radius: 8px; padding: 4px 8px; line-height: 1.4;
    }
    .cmh-gf-status.warn { background: #FDF3E1; border-color: rgba(232, 198, 146, 0.8); color: #9A6824; }
    .cmh-gf-item {
      font-size: 10px; color: #4C4340; line-height: 1.45;
      background: rgba(244, 247, 252, 0.84); border: 1px solid rgba(214, 226, 240, 0.72);
      border-radius: 10px; padding: 6px 8px; display: flex; flex-direction: column; gap: 5px;
    }
    .cmh-gf-btns { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .cmh-gf-btns .cmh-jump-link .cmh-svg { width: 11px; height: 11px; flex: 0 0 11px; }
    .cmh-gf-foot { font-size: 9.5px; color: #949BA3; text-align: right; }
    .cmh-jump-link.fm-remove-btn {
      background: #FDECEF; border-color: rgba(236, 178, 188, 0.82); color: #B94A5C;
    }
    .cmh-jump-link.fm-remove-btn:hover { background: #F9D9DF; color: #9F3748; }
    .cmh-menu-card {
      width: 100%; text-align: left;
      display: flex; align-items: center; gap: 12px;
      padding: 13px 14px; border-radius: 18px;
      background: var(--bg-card);
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow: var(--shadow-card);
      cursor: pointer; transition: all .18s ease;
    }
    .cmh-menu-card:hover {
      background: var(--bg-card-hover);
      transform: translateY(-1.5px);
      box-shadow: 0 8px 22px rgba(105, 130, 160, 0.13);
    }
    .cmh-menu-icon {
      width: 40px; height: 40px; border-radius: 14px; flex: 0 0 40px;
      background: linear-gradient(145deg, #E8F0F9, #F5F8FC);
      border: 1px solid rgba(214, 227, 242, 0.75);
      color: #6B93C4;
      display: flex; align-items: center; justify-content: center;
    }
    .cmh-menu-icon .cmh-svg { width: 18px; height: 18px; flex: 0 0 18px; }
    .cmh-menu-info { flex: 1; min-width: 0; }
    .cmh-menu-title { font-size: 13.5px; font-weight: 800; color: var(--oreo-title); display: flex; align-items: center; gap: 6px; }
    .cmh-menu-desc { font-size: 10.5px; color: var(--oreo-muted); margin-top: 3px; line-height: 1.45; }
    .cmh-menu-right { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }
    .cmh-menu-badge {
      font-size: 10.5px; font-weight: 700; color: #5F84B2;
      background: #EDF3FA; border-radius: 999px;
      padding: 2px 8px;
    }
    .cmh-menu-arrow { font-size: 16px; color: #B4C7DC; font-weight: 700; }
    .cmh-menu-grid-2 {
      display: grid; grid-template-columns: repeat(2, 1fr); gap: 7px;
    }
    .cmh-menu-tile {
      width: 100%; text-align: left;
      display: flex; flex-direction: column; gap: 4px;
      padding: 8px 10px; border-radius: 15px;
      background: var(--bg-card);
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow: var(--shadow-card);
      cursor: pointer; transition: all .18s ease;
      min-width: 0;
    }
    .cmh-menu-tile:hover {
      background: var(--bg-card-hover);
      transform: translateY(-1.5px);
      box-shadow: 0 8px 22px rgba(105, 130, 160, 0.13);
    }
    .cmh-tile-top {
      display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%;
    }
    .cmh-tile-icon {
      width: 28px; height: 28px; border-radius: 10px; flex: 0 0 28px;
      background: linear-gradient(145deg, #E8F0F9, #F5F8FC);
      border: 1px solid rgba(214, 227, 242, 0.75);
      color: #6B93C4;
      display: flex; align-items: center; justify-content: center;
    }
    .cmh-tile-icon .cmh-svg { width: 14px; height: 14px; flex: 0 0 14px; }
    .cmh-tile-title {
      font-size: 12.5px; font-weight: 800; color: var(--oreo-title);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cmh-tile-desc {
      font-size: 10px; color: var(--oreo-muted); line-height: 1.3;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .cmh-home-tool-row {
      width: 100%; text-align: left;
      display: flex; align-items: center; justify-content: space-between; gap: 9px;
      padding: 8px 11px; border-radius: 15px;
      background: rgba(255, 255, 255, 0.86);
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow: var(--shadow-card);
      cursor: pointer; transition: all .16s ease; min-width: 0;
    }
    .cmh-home-tool-row:hover {
      background: var(--bg-card-hover);
      transform: translateY(-1px);
      box-shadow: 0 6px 18px rgba(105, 130, 160, 0.12);
    }
    .cmh-arch-item.main-sess.focus-highlight {
      border-color: #D47888;
      background: linear-gradient(135deg, #FFF7F8, #FDF9F3);
      box-shadow: 0 0 0 2px rgba(212, 120, 136, 0.18);
    }
    .cmh-home-note {
      padding: 5px 9px; border-radius: 11px;
      background: rgba(255, 255, 255, 0.62);
      border: 1px dashed rgba(176, 198, 222, 0.75);
      font-size: 9.5px; color: #677E99; line-height: 1.38;
    }

    /* 控制区按钮与操作栏样式 */
    .cmh-controls {
      padding: 8px 13px 9px; display: flex; flex-direction: column; gap: 7px;
      background: rgba(255, 255, 255, 0.22);
      border-bottom: 1px solid rgba(255, 255, 255, 0.55);
      flex-shrink: 0;
    }
    .cmh-controls:empty { display: none; }
    .cmh-btn-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .cmh-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      border: 1px solid rgba(255, 255, 255, 0.92); border-radius: 999px;
      padding: 6px 12px; font-size: 11.5px; font-weight: 650; line-height: 1.25;
      background: rgba(255, 255, 255, 0.88); color: var(--oreo-main);
      cursor: pointer; transition: all .15s ease; white-space: nowrap;
      box-shadow: 0 2px 8px rgba(102, 124, 150, 0.08);
    }
    .cmh-btn:hover:not(:disabled) { background: #ffffff; color: #567EB0; transform: translateY(-0.5px); box-shadow: 0 4px 12px rgba(102, 124, 150, 0.13); }
    .cmh-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .cmh-btn.primary {
      background: var(--salt-grad); color: #ffffff; border-color: transparent;
      box-shadow: var(--shadow-pill);
    }
    .cmh-btn.primary:hover:not(:disabled) { background: var(--salt-grad); color: #fff; border-color: transparent; filter: brightness(1.03); }
    .cmh-btn.sky {
      background: var(--salt-soft-grad); color: #ffffff; border-color: transparent;
      box-shadow: 0 3px 10px rgba(139, 176, 220, 0.28);
    }
    .cmh-btn.sky:hover:not(:disabled) { background: var(--salt-soft-grad); color: #fff; border-color: transparent; filter: brightness(1.03); }
    .cmh-btn.warn { background: var(--caramel-grad); color: #fff; border-color: transparent; box-shadow: 0 3px 10px rgba(217, 163, 102, 0.28); }
    .cmh-btn.warn:hover:not(:disabled) { background: var(--caramel-grad); color: #fff; border-color: transparent; filter: brightness(1.03); }
    .cmh-btn.danger { background: var(--rose-grad); color: #fff; border-color: transparent; box-shadow: 0 3px 10px rgba(212, 120, 136, 0.28); }
    .cmh-btn.danger:hover:not(:disabled) { background: var(--rose-grad); color: #fff; border-color: transparent; filter: brightness(1.03); }
    .cmh-btn.flex1 { flex: 1; min-width: 0; }
    .cmh-btn.active-toggle {
      background: var(--salt-blue); border-color: transparent; color: #ffffff;
      box-shadow: var(--shadow-pill);
    }

    /* 6 分类统计网格（3x2 胶囊布局） */
    .cmh-cat-grid-6 {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
    }
    .cmh-cat-chip {
      border: 1px solid rgba(255, 255, 255, 0.94); border-radius: 14px;
      background: rgba(255, 255, 255, 0.86); padding: 6px 4px;
      cursor: pointer; text-align: center; transition: all .16s ease;
      box-shadow: 0 2px 8px rgba(102, 124, 150, 0.06);
    }
    .cmh-cat-chip:hover { background: #ffffff; transform: translateY(-0.5px); }
    .cmh-cat-chip.active {
      background: var(--salt-grad); border-color: transparent;
      box-shadow: var(--shadow-pill);
    }
    .cmh-cat-num { display: block; font-size: 13.5px; font-weight: 800; color: var(--oreo-title); line-height: 1.2; }
    .cmh-cat-lbl { display: block; font-size: 10px; color: var(--oreo-muted); margin-top: 1px; white-space: nowrap; }
    .cmh-cat-chip.active .cmh-cat-num { color: #ffffff; }
    .cmh-cat-chip.active .cmh-cat-lbl { color: rgba(255, 255, 255, 0.92); font-weight: 700; }

    /* 搜索栏与下拉 */
    .cmh-search-row { display: flex; gap: 6px; align-items: center; }
    .cmh-input {
      flex: 1; min-width: 0; padding: 7px 12px; font-size: 12px; line-height: 1.35;
      border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.95);
      background: rgba(255, 255, 255, 0.88); color: var(--oreo-main);
      box-shadow: inset 0 1px 2px rgba(96, 118, 145, 0.05), 0 2px 8px rgba(102, 124, 150, 0.06);
      outline: none; transition: border-color .15s, box-shadow .15s, background .15s;
    }
    .cmh-input:focus { background: #ffffff; border-color: #9BBBE0; box-shadow: 0 0 0 3px rgba(132, 169, 214, 0.22); }
    .cmh-input::placeholder { color: #A6A19F; }
    .cmh-select {
      padding: 6px 10px; font-size: 12px; font-weight: 600; line-height: 1.3;
      border-radius: 12px; border: 1px solid rgba(212, 224, 238, 0.85);
      background: rgba(255, 255, 255, 0.92); color: var(--oreo-title); outline: none;
    }

    /* 收藏整理顶部导航 */
    .cmh-org-nav {
      display: grid; grid-template-columns: repeat(20, 1fr); gap: 6px;
    }
    .cmh-org-tab {
      grid-column: span 6;
      border: 1px solid rgba(255, 255, 255, 0.94); border-radius: 999px;
      background: rgba(255, 255, 255, 0.86); color: var(--oreo-sub);
      padding: 6px 5px; font-size: 11px; font-weight: 700; line-height: 1.2;
      cursor: pointer; transition: all .15s ease;
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      box-shadow: 0 2px 7px rgba(102, 124, 150, 0.06);
      white-space: nowrap;
    }
    .cmh-org-tab.lg { grid-column: span 8; }
    .cmh-org-tab.wide { grid-column: span 10; }
    .cmh-org-tab:hover { background: #ffffff; color: #567EB0; }
    .cmh-org-tab.active {
      background: var(--salt-grad); color: #ffffff; border-color: transparent;
      box-shadow: var(--shadow-pill);
    }
    .cmh-sub-pills {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px;
    }
    .cmh-sub-pill {
      display: inline-flex; align-items: center; justify-content: center; gap: 3px;
      border: 1px solid rgba(255, 255, 255, 0.94); border-radius: 999px;
      background: rgba(255, 255, 255, 0.86); color: var(--oreo-sub);
      padding: 5px 5px; font-size: 10.5px; font-weight: 700; line-height: 1.2;
      cursor: pointer; text-align: center; transition: all .14s; white-space: nowrap;
      box-shadow: 0 1px 5px rgba(102, 124, 150, 0.06);
    }
    .cmh-sub-pill:hover { background: #ffffff; color: #567EB0; }
    .cmh-sub-pill.active {
      background: var(--salt-blue); border-color: transparent; color: #ffffff;
      box-shadow: var(--shadow-pill);
    }

    /* 辅助提示框 */
    .cmh-soft-box {
      padding: 9px 10px; border-radius: 15px;
      background: rgba(255, 255, 255, 0.66);
      border: 1px solid rgba(255, 255, 255, 0.90);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.9);
      display: flex; flex-direction: column; gap: 6px;
    }
    .cmh-tip-text { font-size: 10.5px; color: #677A8F; line-height: 1.5; }
    .cmh-inline-row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .cmh-num-input {
      width: 48px; padding: 4px 5px; font-size: 11px; text-align: center;
      border-radius: 9px; border: 1px solid var(--border); background: rgba(255,255,255,0.94); color: var(--oreo-main);
    }
    .cmh-chk-label {
      display: inline-flex; align-items: center; gap: 5px;
      font-size: 11px; font-weight: 600; color: var(--oreo-sub); cursor: pointer; user-select: none;
    }

    /* 列表区域 */
    .cmh-list {
      flex: 1 1 0; min-height: 0; overflow-y: auto;
      padding: 9px 13px 18px; display: flex; flex-direction: column; gap: 9px;
      -webkit-overflow-scrolling: touch;
    }
    .cmh-list > * { flex-shrink: 0; }
    .cmh-list::-webkit-scrollbar { width: 4px; }
    .cmh-list::-webkit-scrollbar-thumb { background: rgba(164, 188, 216, 0.65); border-radius: 999px; }

    /* 角色卡片样式 */
    .cmh-card {
      display: flex; align-items: flex-start; gap: 9px;
      padding: 10px 12px; border-radius: 16px;
      background: var(--bg-card);
      border: 1px solid rgba(255, 255, 255, 0.96);
      box-shadow: var(--shadow-card);
      transition: all .16s ease;
    }
    .cmh-card:hover { background: var(--bg-card-hover); box-shadow: 0 6px 18px rgba(105, 130, 160, 0.12); }
    .cmh-card.checked {
      background: rgba(238, 245, 252, 0.96);
      border-color: #9BBBE0;
      box-shadow: 0 0 0 1px rgba(132, 169, 214, 0.35);
    }
    .cmh-card.is-chatting-now {
      background: linear-gradient(160deg, rgba(235, 243, 252, 0.96), rgba(255, 255, 255, 0.95));
      border-color: #96B7DF;
      box-shadow: 0 4px 16px rgba(126, 165, 213, 0.16);
    }
    .cmh-chk {
      width: 15px; height: 15px; margin: 3px 0 0; flex: 0 0 auto;
      accent-color: #7FA5D4; cursor: pointer;
    }
    .cmh-avatar {
      width: 40px; height: 40px; border-radius: 11px; flex: 0 0 40px;
      object-fit: cover; background: #EDF3FA; border: 1px solid rgba(214, 226, 240, 0.65);
    }
    .cmh-avatar-ph {
      width: 40px; height: 40px; border-radius: 11px; flex: 0 0 40px;
      background: linear-gradient(145deg, #E6EFF8, #F6F8FB);
      color: #6E94C4; font-weight: 800; font-size: 13.5px;
      display: flex; align-items: center; justify-content: center;
    }
    .cmh-card-body { flex: 1; min-width: 0; }
    .cmh-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .cmh-name {
      font-size: 13px; font-weight: 750; color: var(--oreo-title); line-height: 1.3;
      text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .cmh-name:hover { color: #5C83B3; text-decoration: underline; }
    .cmh-star {
      border: 0; background: transparent; padding: 0 2px;
      font-size: 15.5px; line-height: 1; cursor: pointer; color: #D5D0CE; flex: 0 0 auto;
      transition: transform .14s ease, color .14s ease;
    }
    .cmh-star:hover { transform: scale(1.1); }
    .cmh-star.fav { color: #E8AD56; }
    .cmh-meta {
      margin-top: 3px; font-size: 10px; color: var(--oreo-muted);
      display: flex; flex-wrap: wrap; align-items: center; gap: 4px;
    }
    .cmh-uid-btn {
      border: 1px solid rgba(208, 222, 238, 0.8); background: #F2F6FB;
      color: #6588B4; border-radius: 6px; padding: 0 4.5px;
      font-size: 9px; font-family: ui-monospace, SFMono-Regular, monospace;
      cursor: pointer; line-height: 1.45;
    }
    .cmh-uid-btn:hover { background: #E3EEF9; color: #4A71A3; }

    /* 状态徽章样式 */
    .cmh-pill {
      display: inline-flex; align-items: center; padding: 1px 5.5px; border-radius: 999px;
      font-size: 9px; font-weight: 650; line-height: 1.4;
    }
    .cmh-pill.active { background: #EAF5EE; color: #488261; }
    .cmh-pill.expired { background: #FDF3E1; color: #A6732C; }
    .cmh-pill.deleted { background: #FDECEF; color: #B85265; }
    .cmh-pill.unknown { background: #F2F3F5; color: #7C7876; }
    .cmh-pill.vis-public { background: #EAF2FA; color: #5C83B3; }
    .cmh-pill.vis-link { background: #EFEFF9; color: #6B72A8; }
    .cmh-pill.vis-private { background: #F5EFF9; color: #8A68A8; }
    .cmh-pill.chatted { background: #F0F4F9; color: #6E88A8; }
    .cmh-pill.unchatted { background: #FCF2E8; color: #B5703E; }

    .cmh-tags { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 4px; }
    .cmh-tag {
      border: 1px solid rgba(214, 226, 240, 0.55); background: #F3F7FC;
      color: #6783A8; border-radius: 999px; padding: 1px 5.5px;
      font-size: 8.5px; font-weight: 500; line-height: 1.35;
      cursor: pointer; transition: background .14s, color .14s, border-color .14s;
    }
    .cmh-tag:hover { background: #E1ECF8; color: #476D9E; border-color: rgba(164, 192, 226, 0.8); }

    .cmh-card-footer {
      margin-top: 6px; padding-top: 5px;
      border-top: 1px dashed rgba(208, 220, 234, 0.68);
      display: flex; align-items: center; gap: 5px; flex-wrap: wrap;
    }
    .cmh-jump-link {
      display: inline-flex; align-items: center; justify-content: center; gap: 3px;
      padding: 2.5px 8.5px; border-radius: 999px; line-height: 1.25;
      background: #EDF3FA; border: 1px solid rgba(196, 214, 236, 0.7);
      color: #557CAB; font-size: 9.5px; font-weight: 700;
      text-decoration: none; cursor: pointer; transition: all .14s; white-space: nowrap;
    }
    .cmh-jump-link .cmh-svg { width: 11px; height: 11px; flex: 0 0 11px; }
    .cmh-jump-link:hover { background: var(--salt-blue); color: #ffffff; border-color: transparent; }
    .cmh-jump-link.secondary {
      background: #FAF8F6; color: var(--oreo-sub); border-color: rgba(220, 216, 212, 0.85);
    }
    .cmh-jump-link.secondary:hover { background: #EDF3FA; color: #557CAB; border-color: rgba(182, 204, 230, 0.8); }

    .cmh-author-box {
      flex-shrink: 0;
      border: 1px solid rgba(255, 255, 255, 0.94); border-radius: 16px;
      background: rgba(255, 255, 255, 0.82); overflow: hidden;
      box-shadow: var(--shadow-card);
    }
    .cmh-author-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 9px 11px; background: rgba(235, 242, 250, 0.65); cursor: pointer;
    }
    .cmh-author-bar:hover { background: rgba(224, 236, 248, 0.78); }
    .cmh-author-title { font-size: 12px; font-weight: 800; color: var(--oreo-title); display: flex; align-items: center; gap: 5px; min-width: 0; flex: 1; }
    .cmh-author-name-txt { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cmh-author-body { padding: 7px; display: flex; flex-direction: column; gap: 7px; }

    .cmh-org-card {
      padding: 11px 12px; border-radius: 16px;
      background: rgba(255, 255, 255, 0.86);
      border: 1px solid rgba(255, 255, 255, 0.96);
      box-shadow: var(--shadow-card);
      display: flex; flex-direction: column; gap: 8px;
    }
    .cmh-org-label { font-size: 11.5px; font-weight: 750; color: var(--oreo-title); }

    .cmh-fm-row {
      border: 1px solid rgba(222, 232, 242, 0.8); border-radius: 13px;
      background: rgba(255, 255, 255, 0.90); overflow: hidden;
    }
    .cmh-fm-head {
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      padding: 8px 10px; background: rgba(240, 245, 251, 0.78);
    }
    .cmh-fm-title-btn {
      flex: 1; min-width: 0; border: 0; background: transparent; padding: 0;
      text-align: left; cursor: pointer; display: flex; align-items: center; gap: 6px;
      font-size: 11.5px; font-weight: 750; color: var(--oreo-title);
    }
    .cmh-fm-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cmh-fm-cards {
      padding: 6px 8px; display: flex; flex-direction: column; gap: 4px;
      border-top: 1px dashed rgba(212, 224, 238, 0.75);
      max-height: 180px; overflow-y: auto;
    }
    .cmh-fm-card-item {
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
      padding: 5px 7px; border-radius: 9px; background: #F7F9FC; font-size: 11px;
    }
    .cmh-fm-mark { background: #D7E6F7; color: #3D5E86; border-radius: 3px; padding: 0 2px; }
    .cmh-author-credit {
      margin-top: auto;
      text-align: center; font-size: 9px; line-height: 1.45; color: var(--oreo-muted);
      padding: 6px 10px; border-radius: 11px;
      background: rgba(255, 255, 255, 0.66); border: 1px solid rgba(255, 255, 255, 0.88);
    }
    .cmh-author-credit b { color: var(--oreo-title); }
    .cmh-credit-mail {
      border: 0; background: transparent; padding: 0; margin: 0;
      color: #557CAB; font-size: 10px; font-weight: 700; cursor: pointer;
      text-decoration: underline; text-underline-offset: 2px;
    }
    .cmh-credit-mail:hover { color: #3D6291; }

    .cmh-update-banner {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 7px 12px;
      background: linear-gradient(135deg, rgba(253, 244, 226, 0.92), rgba(232, 241, 251, 0.94));
      border-bottom: 1px solid rgba(255, 255, 255, 0.75);
      font-size: 11px; font-weight: 700; color: var(--oreo-title);
      flex-shrink: 0;
    }
    .cmh-update-banner[hidden] { display: none !important; }
    .cmh-update-actions { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }

    .cmh-ver-btn {
      font-size: 9.5px; font-weight: 700; color: #5C83B3;
      background: rgba(255, 255, 255, 0.88); border: 1px solid rgba(204, 220, 238, 0.8);
      padding: 2px 7px; border-radius: 999px; cursor: pointer;
      white-space: nowrap; flex: 0 0 auto; line-height: 1.2;
      transition: all .15s;
    }
    .cmh-ver-btn:hover { background: var(--salt-blue); color: #ffffff; border-color: transparent; }
    .cmh-ver-btn.has-new { background: var(--caramel-grad); color: #ffffff; border-color: transparent; }

    .cmh-home-update-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 8px 11px; border-radius: 14px;
      background: rgba(255, 255, 255, 0.78);
      border: 1px solid rgba(255, 255, 255, 0.94);
      box-shadow: var(--shadow-card);
      font-size: 11px; color: var(--oreo-sub);
    }


    .cmh-arch-list {
      margin-top: 7px; padding-top: 6px;
      border-top: 1px dashed rgba(208, 220, 234, 0.72);
      display: flex; flex-direction: column; gap: 5px;
    }
    .cmh-arch-item {
      display: flex; flex-direction: column; gap: 5px;
      padding: 7px 9px; border-radius: 12px;
      background: #F4F7FB; border: 1px solid rgba(214, 226, 240, 0.75);
      font-size: 11px;
    }
    .cmh-arch-item.main-sess {
      background: #FAF8F5; border-style: dashed;
    }
    .cmh-arch-top {
      display: flex; align-items: baseline; justify-content: space-between; gap: 8px; min-width: 0;
    }
    .cmh-arch-name {
      font-weight: 700; color: var(--oreo-title);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; min-width: 0;
    }
    .cmh-arch-time { font-size: 9.5px; color: var(--oreo-muted); white-space: nowrap; flex: 0 0 auto; }
    .cmh-arch-ops { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .cmh-jump-link.danger-soft {
      background: #FDF2F4; color: #B85265; border-color: rgba(235, 190, 198, 0.85);
    }
    .cmh-jump-link.danger-soft:hover {
      background: #D47888; color: #ffffff; border-color: transparent;
    }
    .cmh-load-more-bar {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 10px 6px;
    }

    .cmh-empty {
      text-align: center; padding: 28px 14px; color: var(--oreo-muted);
      font-size: 11.5px; line-height: 1.7;
    }

    /* 日志列表 */
    .cmh-log-box {
      max-height: 52vh; overflow-y: auto; padding: 8px; border-radius: 13px;
      background: rgba(255, 255, 255, 0.90); border: 1px solid var(--border);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 10.5px; line-height: 1.5; display: flex; flex-direction: column; gap: 5px;
    }
    .cmh-log-entry { padding: 5px 7px; border-radius: 8px; background: #F2F6FB; word-break: break-all; color: var(--oreo-main); }
    .cmh-log-entry.warn { background: #FDF3E1; color: #9A6824; }
    .cmh-log-entry.error, .cmh-log-entry.err { background: #FDECEF; color: #B3485C; }

    /* Toast */
    #cmh-toast {
      position: absolute; left: 14px; right: 14px; bottom: 14px; z-index: 25;
      padding: 8px 14px; border-radius: 999px;
      background: rgba(70, 58, 54, 0.88); color: #ffffff;
      backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      font-size: 11.5px; font-weight: 600; text-align: center;
      box-shadow: 0 8px 24px rgba(62, 52, 49, 0.22);
      opacity: 0; pointer-events: none; transform: translateY(8px);
      transition: opacity .2s ease, transform .2s ease;
    }
    #cmh-toast.show { opacity: 1; transform: translateY(0); }
    #cmh-toast.err { background: rgba(196, 86, 104, 0.92); }
    #cmh-toast.warn { background: rgba(196, 134, 62, 0.92); }

    /* 弹窗 */
    .cmh-modal-mask {
      position: absolute; inset: 0; z-index: 30;
      background: rgba(62, 52, 49, 0.22); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
      display: flex; align-items: center; justify-content: center; padding: 13px;
    }
    .cmh-modal {
      width: 100%; max-height: 86%; display: flex; flex-direction: column; gap: 9px;
      padding: 14px; border-radius: 20px;
      background: linear-gradient(175deg, rgba(232, 240, 249, 0.96), rgba(250, 248, 245, 0.98));
      border: 1.5px solid rgba(255, 255, 255, 0.95);
      box-shadow: 0 18px 44px rgba(72, 92, 118, 0.24);
    }
    .cmh-modal-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-weight: 800; color: var(--oreo-title); font-size: 13.5px; }
    .cmh-modal-list { overflow-y: auto; display: flex; flex-direction: column; gap: 6px; max-height: 48vh; }
    .cmh-folder-row {
      display: flex; align-items: center; gap: 8px; padding: 8px 10px;
      border-radius: 12px; background: rgba(255,255,255,0.92); border: 1px solid rgba(226, 234, 244, 0.85); font-size: 11.5px; cursor: pointer;
    }

    /* 小说阅读模式 · 存档预览阅读器 */
    .cmh-modal.preview-modal {
      width: 100%; height: 94%; max-height: 94%;
      padding: 12px; gap: 7px;
    }
    .cmh-pv-title-row {
      display: flex; align-items: center; gap: 6px; min-width: 0;
    }
    .cmh-pv-subbar {
      display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;
      font-size: 10.5px; color: #677A8F;
      background: rgba(255, 255, 255, 0.76); border: 1px solid rgba(255, 255, 255, 0.94);
      border-radius: 11px; padding: 5px 8px;
    }
    .cmh-pv-warnbar {
      padding: 6px 9px; border-radius: 10px; font-size: 10.5px; line-height: 1.45;
      background: rgba(253, 242, 224, 0.92); border: 1px solid rgba(232, 188, 126, 0.72);
      color: #8F5B1F; font-weight: 650;
    }
    .cmh-pv-warnbar.danger {
      background: rgba(253, 236, 239, 0.94); border-color: rgba(226, 152, 165, 0.78);
      color: #A84054;
    }
    .cmh-pv-scroll {
      flex: 1 1 0; min-height: 0; overflow-y: auto;
      padding: 12px 11px 16px; border-radius: 15px;
      background: #FAF8F4; border: 1px solid rgba(214, 222, 232, 0.78);
      display: flex; flex-direction: column; gap: 11px;
      -webkit-overflow-scrolling: touch;
      user-select: text;
    }
    .cmh-pv-scroll::-webkit-scrollbar { width: 4px; }
    .cmh-pv-scroll::-webkit-scrollbar-thumb { background: rgba(164, 188, 216, 0.7); border-radius: 999px; }
    .cmh-pv-msg {
      display: flex; flex-direction: column; max-width: 86%;
    }
    .cmh-pv-msg.user { align-self: flex-end; align-items: flex-end; }
    .cmh-pv-msg.assistant { align-self: flex-start; align-items: flex-start; }
    .cmh-pv-msg.system { align-self: center; align-items: center; max-width: 94%; }
    .cmh-pv-meta {
      font-size: 10px; color: #928A86; margin-bottom: 3px; padding: 0 4px;
      display: flex; align-items: center; gap: 6px;
    }
    .cmh-pv-msg.user .cmh-pv-meta { flex-direction: row-reverse; }
    .cmh-pv-speaker {
      font-size: 11px; font-weight: 800; color: #5479A8;
    }
    .cmh-pv-msg.user .cmh-pv-speaker { color: #5E83B0; }
    .cmh-pv-bubble {
      padding: 10px 13px; border-radius: 15px;
      font-size: 13px; line-height: 1.80; letter-spacing: 0.015em; color: #3D3532;
      white-space: pre-wrap; word-break: break-word;
      box-shadow: 0 2px 6px rgba(84, 72, 64, 0.06);
    }
    .cmh-pv-msg.assistant .cmh-pv-bubble {
      background: #FFFFFF; border: 1px solid rgba(220, 226, 236, 0.85);
      border-top-left-radius: 5px;
    }
    .cmh-pv-msg.user .cmh-pv-bubble {
      background: linear-gradient(135deg, #E8F2FC, #DCEAF9);
      border: 1px solid rgba(178, 204, 234, 0.85);
      border-top-right-radius: 5px;
      color: #2F3C4D;
    }
    .cmh-pv-msg.system .cmh-pv-bubble {
      background: rgba(240, 243, 247, 0.9); border: 1px dashed rgba(190, 204, 220, 0.85);
      color: #766E6B; font-size: 11.5px; text-align: center;
    }

    /* 常驻半透明磨砂翻页小工具 */
    #cmh-scroll-dock {
      position: fixed; z-index: 2147483644;
      right: 22px; bottom: 92px;
      display: flex; flex-direction: column; align-items: center; gap: 5px;
      padding: 6px 5px; border-radius: 22px;
      background: linear-gradient(160deg, rgba(224, 234, 245, 0.78), rgba(249, 246, 242, 0.84));
      backdrop-filter: blur(22px) saturate(165%);
      -webkit-backdrop-filter: blur(22px) saturate(165%);
      border: 1.5px solid rgba(255, 255, 255, 0.90);
      box-shadow: 0 10px 26px rgba(96, 122, 152, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.95);
      user-select: none; touch-action: none;
      opacity: 0.86;
      transition: opacity .18s ease, box-shadow .18s ease;
    }
    #cmh-scroll-dock:hover {
      opacity: 1;
      box-shadow: 0 12px 30px rgba(96, 122, 152, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.98);
    }
    #cmh-scroll-dock[hidden] { display: none !important; }
    .cmh-sd-drag {
      width: 24px; height: 12px; cursor: move;
      display: flex; align-items: center; justify-content: center; gap: 3px;
    }
    .cmh-sd-drag span {
      width: 3.5px; height: 3.5px; border-radius: 50%;
      background: rgba(126, 165, 213, 0.80);
    }
    .cmh-sd-btn {
      width: 38px; padding: 5px 2px; border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.88);
      background: rgba(255, 255, 255, 0.74); color: var(--oreo-title);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
      font-size: 9px; font-weight: 750; line-height: 1.1; cursor: pointer;
      box-shadow: 0 2px 6px rgba(102, 124, 150, 0.08);
      transition: all .14s ease;
    }
    .cmh-sd-btn .cmh-svg { width: 13px; height: 13px; flex: 0 0 13px; color: #5E85B5; }
    .cmh-sd-btn:hover { background: #ffffff; color: #4C74A6; transform: translateY(-0.5px); }
    .cmh-sd-btn.climbing {
      background: var(--rose-grad); color: #ffffff; border-color: transparent;
      box-shadow: 0 3px 10px rgba(212, 120, 136, 0.32);
    }
    .cmh-sd-btn.climbing .cmh-svg { color: #ffffff; }
    .cmh-sd-close {
      width: 24px; height: 20px; padding: 0; border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.82);
      background: rgba(255, 255, 255, 0.56); color: var(--oreo-muted);
      display: inline-flex; align-items: center; justify-content: center;
      cursor: pointer; transition: all .14s;
    }
    .cmh-sd-close .cmh-svg { width: 10px; height: 10px; flex: 0 0 10px; }
    .cmh-sd-close:hover { background: #FDECEF; color: #C25567; border-color: #F4C4CC; }
    .cmh-pv-mark {
      background: #FCE598; color: #3E3431; border-radius: 3px; padding: 0 2px;
    }
    /* 阅读模式划选隐藏悬浮条 */
    .cmh-pv-selbar {
      position: absolute; z-index: 40;
      display: inline-flex; align-items: center; gap: 5px;
      padding: 5px 10px; border-radius: 999px;
      background: linear-gradient(135deg, rgba(72, 60, 56, 0.94), rgba(92, 126, 168, 0.94));
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.45);
      box-shadow: 0 8px 22px rgba(48, 62, 82, 0.28);
      backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      font-size: 11px; font-weight: 700;
      white-space: nowrap;
      transform: translateX(-50%);
    }
    .cmh-pv-selbar[hidden] { display: none !important; }
    .cmh-pv-selbar button {
      border: 0; background: transparent; color: #ffffff;
      font-size: 11px; font-weight: 750; cursor: pointer;
      display: inline-flex; align-items: center; gap: 4px; padding: 1px 2px;
    }
    .cmh-pv-selbar button:hover { opacity: 0.88; }
    .cmh-pv-greeting-tag {
      background: #E7F0FA; color: #4A74A8;
      border-radius: 999px; padding: 0 6px;
      font-size: 9.5px; font-weight: 750;
    }
    .cmh-pv-hidden-item {
      padding: 8px 10px; border-radius: 12px;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(214, 226, 240, 0.85);
      display: flex; flex-direction: column; gap: 5px;
      font-size: 11px;
    }
    .cmh-pv-hidden-snippet {
      color: var(--oreo-sub); font-size: 11px; line-height: 1.45;
      white-space: pre-wrap; word-break: break-word;
      max-height: 70px; overflow: hidden;
      background: #F6F8FB; border-radius: 8px; padding: 5px 7px;
    }
    .cmh-pv-pager {
      display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap;
      padding-top: 2px;
    }
    .cmh-pv-page-btn {
      border: 1px solid rgba(206, 220, 236, 0.85); background: rgba(255, 255, 255, 0.9);
      color: #4C4340; border-radius: 999px; padding: 3px 10px;
      font-size: 11px; font-weight: 700; cursor: pointer;
    }
    .cmh-pv-page-btn:hover:not(:disabled) { background: #EDF3FA; color: #4E76A8; }
    .cmh-cap-banner {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 8px 11px; border-radius: 14px;
      background: linear-gradient(135deg, rgba(253, 236, 239, 0.94), rgba(253, 244, 225, 0.94));
      border: 1px solid rgba(226, 162, 170, 0.72);
      font-size: 11px; color: #8F3E4E; line-height: 1.45;
      box-shadow: var(--shadow-card);
    }

    /* 手机+电脑通用触摸友好缩放手柄 */
    .cmh-resize {
      position: absolute; right: 0; bottom: 0; width: 30px; height: 30px;
      cursor: se-resize; z-index: 15; touch-action: none;
      display: flex; align-items: flex-end; justify-content: flex-end; padding: 6px;
    }
    .cmh-resize::after {
      content: ''; width: 11px; height: 11px; border-radius: 0 0 4px 0;
      border-right: 2.5px solid rgba(132, 169, 214, 0.78);
      border-bottom: 2.5px solid rgba(132, 169, 214, 0.78);
      display: block;
    }

    /* 手机端默认布局（允许自由拖拽和缩放！） */
    @container cmhpanel (max-width: 410px) {
      .cmh-header { padding: 9px 10px 7px; gap: 4px; }
      .cmh-title-box { gap: 4px; }
      .cmh-title { font-size: 12px; letter-spacing: 0; }
      .cmh-ver-btn { padding: 1.5px 5px; font-size: 9px; }
      .cmh-head-actions { gap: 3px; }
      .cmh-icon-btn { padding: 3px 6px; font-size: 10px; }
      .cmh-icon-btn.sq, .cmh-close { width: 23px; height: 23px; flex: 0 0 23px; }
      .cmh-home-wrap { padding: 9px 10px 13px; gap: 7px; }
      .cmh-home-main { gap: 7px; }
      .cmh-home-mid-row { grid-template-columns: 70px minmax(0, 1fr); }
      .cmh-roles-hero-title { font-size: 12px; }
    }

    @media (max-width: 640px) {
      #cmh-panel {
        left: 10px; right: auto; top: 5vh;
        width: calc(100vw - 20px); height: min(560px, 84vh);
        border-radius: 22px;
      }
      .cmh-header { padding: 9px 10px 7px; gap: 4px; }
      .cmh-title { font-size: 12px; }
      .cmh-ver-btn { padding: 1.5px 5px; font-size: 9px; }
      .cmh-head-actions { gap: 3px; }
      .cmh-icon-btn { padding: 3px 6px; font-size: 10px; }
      .cmh-icon-btn.sq, .cmh-close { width: 24px; height: 24px; flex: 0 0 24px; }
      .cmh-input { font-size: 12px; padding: 6px 10px; }
      .cmh-select { font-size: 12px; padding: 5px 8px; }
      .cmh-btn { font-size: 11px; padding: 5px 9px; }
      #cmh-fab.is-ball { width: 44px; height: 44px; }
    }
  `;

  let host, shadow, fab, scrollDock, panel, headerTitleBoxEl, updateBannerEl, listEl, controlsEl, statusWrapEl, statusEl, progressFillEl, toastEl;
  let toastTimer = 0;
  let statusFadeTimer = 0;

  function showToast(msg, tone = 'ok') {
    if (!toastEl) return;
    toastEl.textContent = String(msg || '');
    toastEl.className = `show ${tone === 'err' ? 'err' : tone === 'warn' ? 'warn' : ''}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.classList.remove('show'); }, 3600);
  }

  function hasActiveBackgroundTask() {
    return Boolean(
      state.scanning ||
      state.pageBusy ||
      state.recheckingUnchatted ||
      state.silentRunning ||
      state.recheckingInvalid ||
      state.quickArchiveBusy ||
      state.orgBusy ||
      state.folderMgrLoading ||
      state.orphanScanning ||
      state.chatScanning ||
      state.chatGreetRunning ||
      state.archiveScanning ||
      state.statsBatchScanning ||
      state.archiveExportJob ||
      state.exportBusy ||
      state.accountSwitching ||
      state.accountCheckinRunning ||
      state.accountRefreshingId ||
      state.cloudNamesSyncing
    );
  }

  function scheduleStatusBarAutoFade(delayMs = 10000) {
    clearTimeout(statusFadeTimer);
    statusFadeTimer = 0;
    if (!statusWrapEl) return;
    if (delayMs <= 0 || hasActiveBackgroundTask()) return;
    statusFadeTimer = setTimeout(() => {
      statusFadeTimer = 0;
      if (!hasActiveBackgroundTask() && statusWrapEl) {
        statusWrapEl.classList.add('is-hidden');
      }
    }, delayMs);
  }

  function revealStatusBar(autoFadeMs = 0) {
    if (!statusWrapEl) return;
    statusWrapEl.classList.remove('is-hidden');
    scheduleStatusBarAutoFade(autoFadeMs);
  }

  function setStatus(text, tone = 'info', silentSync = false) {
    state.statusText = text;
    state.statusTone = tone;
    if (statusEl) {
      statusEl.textContent = text;
      statusEl.className = `cmh-status-line ${tone}`;
    }
    if (!silentSync && statusWrapEl) {
      if (hasActiveBackgroundTask()) {
        revealStatusBar(0);
      } else {
        revealStatusBar(10000);
      }
    }
  }

  function setProgress(phaseText, pct, silentSync = false) {
    state.phaseText = phaseText;
    state.progressPct = Math.max(0, Math.min(100, Number(pct) || 0));
    if (progressFillEl) progressFillEl.style.width = `${state.progressPct}%`;
    if (!silentSync && statusWrapEl) {
      if (state.progressPct >= 100 && !hasActiveBackgroundTask()) {
        revealStatusBar(10000);
      } else if (state.progressPct > 0 || hasActiveBackgroundTask()) {
        revealStatusBar(0);
      }
    }
  }

  let nameSyncGuideTimer = 0;
  function dismissNameSyncGuidePopover(immediate = false) {
    clearTimeout(nameSyncGuideTimer);
    nameSyncGuideTimer = 0;
    const el = panel?.querySelector('.cmh-guide-float');
    if (!el) return;
    if (immediate) {
      el.remove();
      return;
    }
    el.classList.add('hiding');
    setTimeout(() => el.remove(), 300);
  }

  function showNameSyncGuidePopover(initialStatus = '正在同步共享原名库...') {
    if (!panel) return null;
    dismissNameSyncGuidePopover(true);

    const card = document.createElement('div');
    card.className = 'cmh-guide-float';
    card.innerHTML = `
      <div class="cmh-gf-head">
        <span style="display:inline-flex;align-items:center;gap:5px;color:#446B9C;">${ico('cloudSync')}<span>找回原名 · 同步与投稿指路</span></span>
        <button type="button" class="cmh-close" data-gf-close style="width:22px;height:22px;flex:0 0 22px;" title="关闭">${ico('close')}</button>
      </div>
      <div class="cmh-gf-status" data-gf-status>${escHtml(initialStatus)}</div>
      <div style="font-size:10px;color:#5D6E82;line-height:1.48;">
        <b>关于共享投稿：</b><b style="color:#C25567;">不确定的原名请勿投稿</b>，可取消勾选「共享投稿」仅本地自用；云端已储存的作者名和角色名，换设备或切账号只需一键同步即可快速查看。
      </div>
      <div class="cmh-gf-item">
        <div><b>已下架角色：</b>推荐在「主对话整理 / 存档整理 · 已下架」预览对话辨认后，点击「改备注」（自选是否共享）。</div>
        <div class="cmh-gf-btns">
          <button type="button" class="cmh-jump-link" data-gf-jump="chat-removed"><span>主对话·已下架</span>${ico('arrowRight')}</button>
          <button type="button" class="cmh-jump-link" data-gf-jump="arch-removed"><span>存档·已下架</span>${ico('arrowRight')}</button>
        </div>
      </div>
      <div class="cmh-gf-item">
        <div><b>默认名作者（mufyer）：</b>前往「收藏整理 · 按作者查询 → 扫描作者列表」，辨认后点击「改备注」（自选是否共享）。</div>
        <div class="cmh-gf-btns">
          <button type="button" class="cmh-jump-link" data-gf-jump="org-authors"><span>收藏·按作者</span>${ico('arrowRight')}</button>
        </div>
      </div>
      <div class="cmh-gf-foot">约 14 秒后自动渐隐（鼠标悬停可暂停）</div>
    `;
    panel.appendChild(card);
    requestAnimationFrame(() => card.classList.add('show'));

    const scheduleAutoHide = (ms = 14000) => {
      clearTimeout(nameSyncGuideTimer);
      nameSyncGuideTimer = setTimeout(() => dismissNameSyncGuidePopover(false), ms);
    };
    scheduleAutoHide(14000);

    card.addEventListener('mouseenter', () => { clearTimeout(nameSyncGuideTimer); });
    card.addEventListener('mouseleave', () => { scheduleAutoHide(5000); });
    card.querySelector('[data-gf-close]')?.addEventListener('click', () => dismissNameSyncGuidePopover(false));

    card.querySelector('[data-gf-jump="chat-removed"]')?.addEventListener('click', () => {
      dismissNameSyncGuidePopover(true);
      state.chatScopeFilter = 'removed';
      state.chatStatusFilter = 'all';
      navigateTo('chat');
    });
    card.querySelector('[data-gf-jump="arch-removed"]')?.addEventListener('click', () => {
      dismissNameSyncGuidePopover(true);
      state.archiveFilterMode = 'removed';
      navigateTo('archives');
    });
    card.querySelector('[data-gf-jump="org-authors"]')?.addEventListener('click', () => {
      dismissNameSyncGuidePopover(true);
      state.orgSubTab = 'pick';
      navigateTo('organize');
    });

    return {
      setStatusText: (msg, isWarn = false) => {
        const stEl = card.querySelector('[data-gf-status]');
        if (!stEl || !card.isConnected) return;
        stEl.textContent = String(msg || '');
        stEl.classList.toggle('warn', Boolean(isWarn));
      },
    };
  }

  function navigateTo(viewName) {
    dismissNameSyncGuidePopover(true);
    state.view = viewName;
    if (viewName === 'accounts') {
      void syncCurrentAccountSnapshot(true);
    }
    if (viewName === 'page' && !state.pageRoles.length && !isAuthorProfilePage() && !/^\/chat(?:\/|$)/i.test(W.location.pathname) && !state.pageBusy) {
      void requestFiberScanAsync(400).then((rows) => {
        if (rows.length && !state.pageRoles.length) {
          replaceCapturedPageRows(rows);
        }
      });
    }
    if (viewName === 'organize' && !state.orgFolders.length) {
      void refreshOrgFolders(true).then(() => renderAll());
    }
    if (viewName === 'archives') {
      const hasAnyCachedArchive = [...state.archiveMap.values()].some((v) => Array.isArray(v) && v.length > 0);
      if (!hasAnyCachedArchive && state.roles.length && state.archiveFilterMode === 'has') {
        state.archiveFilterMode = 'all';
      }
    }
    renderAll();
  }

  function openExportModal() {
    const old = panel.querySelector('.cmh-modal-mask');
    if (old) old.remove();
    const allN = state.roles.length;
    const validN = state.roles.filter((r) => !isRoleInvalid(r)).length;
    const missingShareN = state.roles.filter((r) => !isRoleInvalid(r) && !r.shareCode && !state.shareCodeCache.has(r.id)).length;

    const mask = document.createElement('div');
    mask.className = 'cmh-modal-mask';
    mask.innerHTML = `
      <div class="cmh-modal">
        <div class="cmh-modal-head">
          <span>📤 选择导出方式</span>
          <button type="button" class="cmh-close" data-close>✕</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <div style="padding:9px 10px;border-radius:11px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:12px;font-weight:750;color:#3E3431;">1. 全部角色卡明细（Excel）</div>
            <div style="font-size:11px;color:#96908E;line-height:1.5;">导出全部 12 项完整信息（角色名、作者/UID、状态、可见性、标签、角色与会话链接等）。</div>
            <button type="button" class="cmh-btn primary" data-exp="all" ${!allN ? 'disabled' : ''}>📊 导出全部角色卡（${allN} 张）</button>
          </div>

          <div style="padding:9px 10px;border-radius:11px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:12px;font-weight:750;color:#3E3431;">2. 按收藏夹分类导出（Excel）</div>
            <div style="font-size:11px;color:#96908E;line-height:1.5;">优先按当前收藏夹分组（收藏夹名 → 作者 → 角色名与链接），不在任何收藏夹中的归为「未收藏」。</div>
            <button type="button" class="cmh-btn sky" data-exp="folders">📂 按收藏夹分类导出</button>
          </div>

          <div style="padding:9px 10px;border-radius:11px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:12px;font-weight:750;color:#3E3431;">3. 分享链接目录（Word .docx）</div>
            <div style="font-size:11px;color:#96908E;line-height:1.5;">按「作者名（UID）→ 角色名：分享链接」分组排版，失效/已删除角色在文末单独列出。${missingShareN ? `<br><span style="color:#6C94C4;">提示：有 ${missingShareN} 张有效卡待查询分享码，导出时会自动补全并缓存。</span>` : ''}</div>
            <button type="button" class="cmh-btn" style="border-color:#8FB3DF;color:#5C83B3;" data-exp="word" ${!allN ? 'disabled' : ''}>📝 导出 Word 目录（${validN} 有效 / ${allN - validN} 失效）</button>
          </div>

          <div id="exp-progress-box" style="display:none;padding:8px 10px;border-radius:10px;background:#F1F6FC;border:1px solid #C2D6EC;font-size:11px;color:#557CAB;line-height:1.5;">
            <div id="exp-progress-text">正在准备导出...</div>
            <button type="button" class="cmh-btn" id="exp-skip-sc" style="display:none;margin-top:6px;padding:3px 8px;font-size:11px;">⏭ 跳过剩余分享码查询，立即生成 Word</button>
          </div>
        </div>
      </div>
    `;
    panel.appendChild(mask);

    const disableAllBtns = (flag) => {
      mask.querySelectorAll('[data-exp]').forEach((b) => { b.disabled = flag; });
    };
    const progressBox = mask.querySelector('#exp-progress-box');
    const progressText = mask.querySelector('#exp-progress-text');
    const skipBtn = mask.querySelector('#exp-skip-sc');

    mask.addEventListener('click', (e) => { if (e.target === mask && !state.exportBusy) mask.remove(); });
    mask.querySelector('[data-close]').onclick = () => { if (!state.exportBusy) mask.remove(); };

    mask.querySelector('[data-exp="all"]').onclick = () => {
      mask.remove();
      exportRolesExcel();
    };

    mask.querySelector('[data-exp="folders"]').onclick = async () => {
      disableAllBtns(true);
      progressBox.style.display = 'block';
      progressText.textContent = '正在读取收藏夹与其中的角色...';
      await exportByFoldersExcel((msg) => { progressText.textContent = msg; });
      mask.remove();
    };

    mask.querySelector('[data-exp="word"]').onclick = async () => {
      disableAllBtns(true);
      progressBox.style.display = 'block';
      let skipFlag = false;
      if (missingShareN > 0) {
        skipBtn.style.display = 'inline-block';
        skipBtn.onclick = () => { skipFlag = true; skipBtn.disabled = true; skipBtn.textContent = '正在生成 Word...'; };
      }
      await exportCleanWordDocx({
        fetchMissingShareCodes: true,
        onStep: (msg) => { progressText.textContent = msg; },
        isSkipRequested: () => skipFlag,
      });
      mask.remove();
    };
  }

  function openGuideModal() {
    const old = panel.querySelector('.cmh-modal-mask');
    if (old) old.remove();

    const guides = {
      home: {
        title: '主页说明',
        items: [
          ['找回原名', '一键同步共享原名库，自动还原库中已收录的默认名作者（mufyer）与已下架角色原名。'],
          ['侧边悬浮条', '拖动至屏幕左右边缘自动贴边，点击可展开或收起面板。'],
          ['账号管理', '主页顶部右侧入口，支持保存多个账号备注、一键切换并隔离各号数据、静默一键签到并查看剩余口粮与会员状态。'],
          ['角色总览×一键SayHi', '扫描全部卡片状态，支持标签搜索、分类筛选、收藏未聊静默打招呼及有效/失效归档。'],
          ['当前页收藏', '查看当前网页角色，支持只看未收藏、按作者分组及批量一键收藏。'],
          ['收藏整理', '支持按作者整理（含备注作者与共享原名）、按UID查询、按角色或标签整理、排查不在收藏夹的角色与管理收藏夹。'],
          ['主对话整理', '专注检测各角色当前窗口正在进行的主对话，支持预览、双版本导出、星星收藏与无记录排查。'],
          ['存档整理', '专注检测角色已有历史存档，提供官方载入、阅读模式编辑、改名、删除、双版本导出与跨档轮数参考。'],
          ['翻页小工具', '开启常驻半透明悬浮翻页条，支持「连翻」自动上滑加载长对话、「回顶」与「回底」。'],
          ['日志 / 导出 / 缩放', '首页顶栏提供日志、说明、导出与一键调尺寸；也可拖动右下角自由缩放窗口。'],
          ['云端更新', '后台每 30 分钟自动检测新版，有新版时会弹出更新提示，也可手动点击检查更新。'],
        ],
      },
      roles: {
        title: '角色总览×一键SayHi · 说明',
        items: [
          ['扫描全部角色 / 增量更新', '「扫描全部角色」会刷新全部角色的状态、可见性与标签；「增量更新」只检查新增角色，速度更快。'],
          ['分类筛选', '可按全部、公开卡片、仅链接、聊过未收藏、收藏未聊、已经失效快速切换；「全部」下支持一键将有效角色加入「有效卡」收藏夹。'],
          ['收藏未聊 · 静默打招呼', '可先点「复查未聊」排除已有存档的角色，支持自定义内容和间隔，后台使用 MUMU-1.5 发送。'],
          ['已经失效', '区分「分享失效」与「已删/下架」；支持复查链接是否恢复，或将分享失效角色加入「链接已失效」收藏夹。'],
          ['搜索与卡片操作', '支持按角色名、作者、UID、#标签 或 -#排除标签 筛选；卡片底部可打开对话、加入指定收藏夹，点 UID 可查看该作者全部公开角色。'],
        ],
      },
      page: {
        title: '当前页收藏 · 说明',
        items: [
          ['扫描当前页角色', '浏览发现页、搜索页或作者主页时自动读取；如未显示，点击「扫描当前页角色」或下方「刷新当前网页以重新捕获」。'],
          ['核对收藏状态', '逐个读取详情以同步真实收藏状态，在作者主页建议先核对再筛选。'],
          ['只看未收藏 + 按作者查看', '两个筛选可同时开启，按作者分组并只展示未收藏的角色。'],
          ['一键收藏 / 按作者收藏', '批量收藏仅执行收藏动作，不会自动建夹或加入收藏夹，已收藏角色会自动跳过。'],
        ],
      },
      organize: {
        title: '收藏整理 · 说明',
        items: [
          ['按作者查询', '点击「扫描作者列表」按 UID 分组，选中作者与角色后可加入指定收藏夹或新建收藏夹。'],
          ['按UID查询', '粘贴作者 UID 查找名下公开角色，默认全选且仅收藏；选择目标收藏夹后会补充尚未加入的角色。'],
          ['按角色或标签查询', '支持多个标签用空格隔开组合筛选（如 #校园 #纯爱），也可搜角色/作者或粘贴链接/ID 点击「查询」加入目标收藏夹。'],
          ['不在收藏夹的角色', '逐个核对收藏夹，找出不在任何收藏夹中的已收藏角色并批量加入收藏夹。'],
          ['收藏夹整理', '支持新增收藏夹、搜索收藏夹及其中角色、筛选空收藏夹与删除收藏夹（删除收藏夹不取消角色收藏）。'],
        ],
      },
      chat: {
        title: '主对话整理 · 说明',
        items: [
          ['分范围检测与导出', '支持按全部、公开卡片、仅链接、已下架检测当前窗口主对话轮数（不含历史存档），可直接预览与导出原版/纯净版。超过 450 轮将以暖黄色温和提醒建议先导出备份。'],
          ['无记录复查', '切到「无记录」可找出表面有会话但实际已清空的角色，支持直接勾选补发打招呼。'],
          ['按时间整理', '支持按「最近聊过」「最久未聊」「轮数最多」排序，并标出距上次聊天天数。'],
        ],
      },
      archives: {
        title: '存档整理 · 说明',
        items: [
          ['扫描或单独查看', '可点「扫描全部存档」统计全账号存档，也可直接搜索单个角色点「查看存档」读取。'],
          ['估算轮数与初识（仅参考）', '建议先扫完存档，再按需点「计算轮数/初识」或单个角色统计跨存档累计轮数（一来一回为 1 轮）、初次见面日期与距今天数，默认按轮数降序。'],
          ['官方载入 / 阅读模式 / 改名 / 删除', '点「载入」设为当前对话并打开；点「预览」进入每页 10 条的小说阅读模式（默认隐藏 <think>/<!-- 注释 --> 标签，不改导出原文件），并支持直接改名与删除；已下架角色支持「改备注」全页面同步。'],
          ['导出存档', '直接调用平台存档导出接口分页拉取完整聊天记录（含我与角色的全部内容），导出途中可随时「停止并保存已读」。'],
        ],
      },
      accounts: {
        title: '账号管理 · 说明',
        items: [
          ['添加 / 保存当前号', '支持添加多个 Mufy 账号并自定义备注；密码选填，仅保存在本地，保证隐私安全，仅在登录和签到时定向发给 Mufy 官方接口。'],
          ['一键切换账号（自动隔离）', '保存了密码的账号可直接一键切换；未存密码的账号退出后会自动填入邮箱。切号后自动切换到对应账号的角色、主对话与存档缓存，不会串号。'],
          ['静默一键签到与余额', '批量对已存密码的账号静默登录触发每日签到，并自动核验今日签到奖励、剩余口粮（含猫粮、罐头、鱼干）与会员天数。'],
        ],
      },
    };

    const g = guides[state.view] || guides.home;
    const mask = document.createElement('div');
    mask.className = 'cmh-modal-mask';
    mask.innerHTML = `
      <div class="cmh-modal" style="max-height:86%;">
        <div class="cmh-modal-head">
          <span>${escHtml(g.title)}</span>
          <button type="button" class="cmh-close" data-close>${ico('close')}</button>
        </div>
        <div class="cmh-modal-list" style="max-height:60vh;gap:7px;">
          ${g.items.map(([action, result]) => `
            <div style="padding:8px 10px;border-radius:10px;background:#fff;border:1px solid var(--border);font-size:12px;line-height:1.55;">
              <div style="font-weight:800;color:#5C83B3;margin-bottom:2px;">${escHtml(action)}</div>
              <div style="color:#524946;">${escHtml(result)}</div>
            </div>
          `).join('')}
        </div>
        <div class="cmh-btn-row" style="justify-content:flex-end;">
          <button type="button" class="cmh-btn primary" data-close>我知道了</button>
        </div>
      </div>
    `;
    panel.appendChild(mask);
    mask.addEventListener('click', (e) => { if (e.target === mask) mask.remove(); });
    mask.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => mask.remove(); });
  }


  function openLogModal() {
    const old = panel.querySelector('.cmh-modal-mask');
    if (old) old.remove();

    let tab = 'all'; // all | changelog
    const mask = document.createElement('div');
    mask.className = 'cmh-modal-mask';
    panel.appendChild(mask);

    const renderLogBody = () => {
      const shownLogs = diagLogs.slice().reverse();

      const bodyHtml = tab === 'changelog'
        ? (SCRIPT_CHANGELOG.length
            ? `<div class="cmh-log-box" style="font-family:inherit;">
                ${SCRIPT_CHANGELOG.slice(0, 5).map((item) => `
                  <div class="cmh-log-entry" style="padding:8px 9px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                      <b style="font-size:12px;color:#3E3431;">v${escHtml(item.version)}</b>
                      <span style="font-size:10px;color:#96908E;">${escHtml(item.date || '')}</span>
                    </div>
                    ${(item.added || []).length ? `<div style="font-size:11px;color:#4C4340;margin-top:3px;"><b>新增：</b>${item.added.map((t) => `<div style="padding-left:8px;">· ${escHtml(t)}</div>`).join('')}</div>` : ''}
                    ${(item.fixed || []).length ? `<div style="font-size:11px;color:#4C4340;margin-top:3px;"><b>修复：</b>${item.fixed.map((t) => `<div style="padding-left:8px;">· ${escHtml(t)}</div>`).join('')}</div>` : ''}
                  </div>
                `).join('')}
              </div>`
            : `<div class="cmh-log-box" style="font-family:inherit;"><div class="cmh-empty" style="padding:26px 12px;">暂无更新记录</div></div>`)
        : `<div class="cmh-log-box">
            ${shownLogs.length ? shownLogs.map((x) => {
              const ts = new Date(x.t).toLocaleTimeString('zh-CN', { hour12: false });
              return `<div class="cmh-log-entry ${escHtml(x.level)}"><b>[${ts}]</b> ${escHtml(x.msg)}${x.detail ? `<div style="opacity:.82;margin-top:2px;">↳ ${escHtml(x.detail)}</div>` : ''}</div>`;
            }).join('') : '<div class="cmh-empty" style="padding:20px;">暂无运行记录</div>'}
          </div>`;

      mask.innerHTML = `
        <div class="cmh-modal" style="max-height:86%;">
          <div class="cmh-modal-head">
            <span style="display:inline-flex;align-items:center;gap:5px;">${ico('log')} 日志</span>
            <button type="button" class="cmh-close" data-close>${ico('close')}</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
            <button type="button" class="cmh-sub-pill ${tab === 'all' ? 'active' : ''}" data-log-tab="all">运行记录 (${diagLogs.length})</button>
            <button type="button" class="cmh-sub-pill ${tab === 'changelog' ? 'active' : ''}" data-log-tab="changelog">更新内容</button>
          </div>
          ${tab !== 'changelog' ? `
            <div class="cmh-tip-text" style="background:rgba(255,255,255,0.72);padding:6px 9px;border-radius:10px;border:1px solid var(--border);">
              当前版本 v${escHtml(SCRIPT_VERSION)} · 页面同步：${pageBridgeStatus === 'active' ? '正常' : '兼容模式'}（已隐藏登录凭证）。
            </div>
          ` : ''}
          ${bodyHtml}
          ${tab !== 'changelog' ? `
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn primary flex1" id="log-copy">复制日志</button>
              <button type="button" class="cmh-btn" id="log-download">导出</button>
              <button type="button" class="cmh-btn" id="log-clear">清空</button>
            </div>
          ` : ''}
        </div>
      `;

      mask.querySelector('[data-close]').onclick = () => mask.remove();
      mask.querySelectorAll('[data-log-tab]').forEach((b) => {
        b.onclick = () => { tab = b.dataset.logTab; renderLogBody(); };
      });
      mask.querySelector('#log-clear')?.addEventListener('click', () => {
        diagLogs = [];
        saveDiagLogs();
        renderLogBody();
        showToast('已清空日志', 'ok');
      });
      mask.querySelector('#log-copy')?.addEventListener('click', async () => {
        const text = buildDiagReportText(false);
        const ok = await copyToClipboard(text);
        showToast(ok ? '已复制日志' : '复制失败，请点击「导出」保存', ok ? 'ok' : 'err');
      });
      mask.querySelector('#log-download')?.addEventListener('click', () => {
        const text = buildDiagReportText(false);
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const dateStr = new Date().toISOString().slice(0, 10);
        downloadBlobFile(`角色卡小助手_日志_${dateStr}.txt`, blob);
        showToast('已导出日志', 'ok');
      });
    };

    mask.addEventListener('click', (e) => { if (e.target === mask) mask.remove(); });
    renderLogBody();
  }

  // 独立文档层阅读模式与导出弹窗容器（兼容移动端原生文本选区）
  const PV_PORTAL_CSS = `
    #cmh-pv-portal {
      position: fixed; inset: 0; z-index: 2147483647;
      pointer-events: none;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
      color: #4C4340;
      color-scheme: light;
    }
    #cmh-pv-portal * { box-sizing: border-box; }
    #cmh-pv-portal button, #cmh-pv-portal input { font-family: inherit; }
    #cmh-pv-portal .cmh-svg {
      width: 12px; height: 12px; flex: 0 0 12px;
      fill: none; stroke: currentColor; stroke-width: 2;
      stroke-linecap: round; stroke-linejoin: round;
      display: inline-block; vertical-align: middle;
    }
    #cmh-pv-portal .cmh-pvp-mask {
      position: fixed; inset: 0; pointer-events: auto;
      background: rgba(62, 52, 49, 0.30);
      backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px);
      display: flex; align-items: center; justify-content: center;
      padding: 12px;
    }
    #cmh-pv-portal .cmh-pvp-dialog {
      width: min(560px, 100%); max-height: 90vh;
      display: flex; flex-direction: column; gap: 8px;
      padding: 13px; border-radius: 20px;
      background: linear-gradient(175deg, rgba(232, 240, 249, 0.98), rgba(250, 248, 245, 0.99));
      border: 1.5px solid rgba(255, 255, 255, 0.96);
      box-shadow: 0 20px 52px rgba(72, 92, 118, 0.28);
      color: #4C4340;
    }
    #cmh-pv-portal .cmh-pvp-dialog.is-reader {
      width: min(640px, 100%); height: min(860px, 92vh); max-height: 92vh;
    }
    #cmh-pv-portal .cmh-pvp-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      font-weight: 800; color: #3E3431; font-size: 14px;
    }
    #cmh-pv-portal .cmh-pvp-close {
      width: 28px; height: 28px; padding: 0; flex: 0 0 28px;
      display: inline-flex; align-items: center; justify-content: center;
      border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.92);
      background: rgba(255, 255, 255, 0.88); color: #766E6B; cursor: pointer;
    }
    #cmh-pv-portal .cmh-pvp-close:hover { background: #FDECEF; color: #C25567; }
    #cmh-pv-portal .cmh-pvp-subbar {
      display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;
      font-size: 10.5px; color: #677A8F;
      background: rgba(255, 255, 255, 0.78); border: 1px solid rgba(255, 255, 255, 0.95);
      border-radius: 12px; padding: 6px 8px;
    }
    #cmh-pv-portal .cmh-pvp-pill {
      display: inline-flex; align-items: center; justify-content: center; gap: 3px;
      padding: 3px 9px; border-radius: 999px; line-height: 1.25;
      background: #EDF3FA; border: 1px solid rgba(196, 214, 236, 0.75);
      color: #557CAB; font-size: 10.5px; font-weight: 700;
      cursor: pointer; white-space: nowrap; transition: all .14s;
    }
    #cmh-pv-portal .cmh-pvp-pill:hover:not(:disabled) { background: #84A9D6; color: #ffffff; border-color: transparent; }
    #cmh-pv-portal .cmh-pvp-pill.secondary { background: #FAF8F6; color: #766E6B; border-color: rgba(220, 216, 212, 0.85); }
    #cmh-pv-portal .cmh-pvp-pill.secondary:hover:not(:disabled) { background: #EDF3FA; color: #557CAB; }
    #cmh-pv-portal .cmh-pvp-pill.active { background: linear-gradient(135deg, #95B7DF, #7EA5D5); color: #ffffff; border-color: transparent; }
    #cmh-pv-portal .cmh-pvp-pill.danger { background: #FDF2F4; color: #B85265; border-color: rgba(235, 190, 198, 0.85); }
    #cmh-pv-portal .cmh-pvp-pill.danger:hover:not(:disabled) { background: #D47888; color: #ffffff; border-color: transparent; }
    #cmh-pv-portal .cmh-pvp-pill:disabled { opacity: 0.45; cursor: not-allowed; }
    #cmh-pv-portal .cmh-pvp-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 4px;
      border: 1px solid rgba(255, 255, 255, 0.94); border-radius: 999px;
      padding: 6px 12px; font-size: 11.5px; font-weight: 700;
      background: rgba(255, 255, 255, 0.90); color: #4C4340;
      cursor: pointer; white-space: nowrap;
      box-shadow: 0 2px 7px rgba(102, 124, 150, 0.08);
    }
    #cmh-pv-portal .cmh-pvp-btn.primary { background: linear-gradient(135deg, #95B7DF, #7EA5D5); color: #ffffff; border-color: transparent; }
    #cmh-pv-portal .cmh-pvp-btn.danger { background: linear-gradient(135deg, #E5929F, #D47888); color: #ffffff; border-color: transparent; }
    #cmh-pv-portal .cmh-pvp-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    #cmh-pv-portal .cmh-pvp-search {
      display: flex; align-items: center; gap: 6px;
    }
    #cmh-pv-portal .cmh-pvp-input {
      flex: 1; min-width: 0; padding: 6px 12px; font-size: 12px;
      border-radius: 999px; border: 1px solid rgba(212, 224, 238, 0.9);
      background: rgba(255, 255, 255, 0.92); color: #4C4340; outline: none;
    }
    #cmh-pv-portal .cmh-pvp-tap-hint {
      padding: 5px 10px; border-radius: 10px;
      background: rgba(232, 242, 252, 0.92); border: 1px dashed rgba(132, 169, 214, 0.85);
      font-size: 11px; color: #456D9E; font-weight: 650; line-height: 1.45;
    }
    #cmh-pv-portal .cmh-pvp-scroll {
      flex: 1 1 0; min-height: 0; overflow-y: auto;
      padding: 12px 11px 18px; border-radius: 15px;
      background: #FAF8F4; border: 1px solid rgba(214, 222, 232, 0.82);
      display: flex; flex-direction: column; gap: 11px;
      -webkit-overflow-scrolling: touch;
      user-select: text; -webkit-user-select: text;
    }
    #cmh-pv-portal .cmh-pvp-scroll.tap-mode {
      user-select: none; -webkit-user-select: none;
    }
    #cmh-pv-portal .cmh-pvp-msg { display: flex; flex-direction: column; max-width: 92%; }
    #cmh-pv-portal .cmh-pvp-msg.user { align-self: flex-end; align-items: flex-end; }
    #cmh-pv-portal .cmh-pvp-msg.assistant { align-self: flex-start; align-items: flex-start; }
    #cmh-pv-portal .cmh-pvp-bwrap {
      display: flex; align-items: flex-end; gap: 5px; max-width: 100%;
    }
    #cmh-pv-portal .cmh-pvp-msg.user .cmh-pvp-bwrap { flex-direction: row-reverse; }
    #cmh-pv-portal .cmh-pvp-bhide {
      width: 24px; height: 24px; padding: 0; flex: 0 0 24px;
      display: inline-flex; align-items: center; justify-content: center;
      border-radius: 50%; border: 1px solid rgba(206, 218, 232, 0.85);
      background: rgba(255, 255, 255, 0.78); color: #8A98A8;
      cursor: pointer; user-select: none; -webkit-user-select: none;
      opacity: 0.78; transition: all .15s ease;
    }
    #cmh-pv-portal .cmh-pvp-bhide:hover { opacity: 1; background: #FDECEF; border-color: #E7B3BD; color: #B85265; }
    #cmh-pv-portal .cmh-pvp-bhide.is-restore {
      background: #EDF3FA; border-color: #B4CCE8; color: #4E76A8; opacity: 0.95;
    }
    #cmh-pv-portal .cmh-pvp-bhide.is-restore:hover { background: #84A9D6; border-color: transparent; color: #ffffff; }
    #cmh-pv-portal .cmh-pvp-fold.just-folded {
      border-color: #7EA5D5 !important;
      box-shadow: 0 0 0 3px rgba(126, 165, 213, 0.30);
      transition: box-shadow .4s ease, border-color .4s ease;
    }
    #cmh-pv-portal .cmh-pvp-foot-note {
      font-size: 10px; color: #8693A3; text-align: center; line-height: 1.45;
      padding: 0 4px;
    }
    #cmh-pv-portal .cmh-pvp-msg.system { align-self: center; align-items: center; max-width: 94%; }
    #cmh-pv-portal .cmh-pvp-meta {
      font-size: 10.5px; color: #928A86; margin-bottom: 3px; padding: 0 4px;
      display: flex; align-items: center; gap: 6px;
    }
    #cmh-pv-portal .cmh-pvp-msg.user .cmh-pvp-meta { flex-direction: row-reverse; }
    #cmh-pv-portal .cmh-pvp-speaker { font-size: 11.5px; font-weight: 800; color: #5479A8; }
    #cmh-pv-portal .cmh-pvp-greeting-tag {
      background: #E7F0FA; color: #4A74A8; border-radius: 999px;
      padding: 0 6px; font-size: 9.5px; font-weight: 750;
    }
    #cmh-pv-portal .cmh-pvp-bubble {
      flex: 0 1 auto; min-width: 0;
      padding: 10px 13px; border-radius: 15px;
      font-size: 13.5px; line-height: 1.82; letter-spacing: 0.015em; color: #3D3532;
      white-space: pre-wrap; word-break: break-word;
      box-shadow: 0 2px 6px rgba(84, 72, 64, 0.06);
      user-select: text; -webkit-user-select: text;
    }
    #cmh-pv-portal .cmh-pvp-msg.assistant .cmh-pvp-bubble {
      background: #FFFFFF; border: 1px solid rgba(220, 226, 236, 0.88);
      border-top-left-radius: 5px;
    }
    #cmh-pv-portal .cmh-pvp-msg.user .cmh-pvp-bubble {
      background: linear-gradient(135deg, #E8F2FC, #DCEAF9);
      border: 1px solid rgba(178, 204, 234, 0.88);
      border-top-right-radius: 5px; color: #2F3C4D;
    }
    #cmh-pv-portal .cmh-pvp-msg.system .cmh-pvp-bubble {
      background: rgba(240, 243, 247, 0.92); border: 1px dashed rgba(190, 204, 220, 0.85);
      color: #766E6B; font-size: 11.5px; text-align: center;
    }
    #cmh-pv-portal .cmh-pvp-para {
      display: block; padding: 4px 7px; margin: 4px 0; border-radius: 9px;
      border: 1px dashed rgba(132, 169, 214, 0.65);
      background: rgba(240, 246, 253, 0.55);
      cursor: pointer; transition: all .14s;
      user-select: none; -webkit-user-select: none;
    }
    #cmh-pv-portal .cmh-pvp-para:hover, #cmh-pv-portal .cmh-pvp-para:active {
      background: #FDECEF; border-color: #D47888; color: #8F3E4E;
    }
    #cmh-pv-portal .cmh-pvp-mark { background: #FCE598; color: #3E3431; border-radius: 3px; padding: 0 2px; }
    #cmh-pv-portal .cmh-pvp-fold {
      margin: 4px 0; border-radius: 10px;
      background: #F4F7FB; border: 1px solid rgba(196, 214, 236, 0.85);
      overflow: hidden;
    }
    #cmh-pv-portal .cmh-pvp-fold + .cmh-pvp-fold { margin-top: 4px; }
    #cmh-pv-portal .cmh-pvp-fold-sum {
      padding: 5px 10px; font-size: 12px; font-weight: 750; line-height: 1.4; color: #4A71A3;
      cursor: pointer; list-style: none; display: flex; align-items: center; gap: 6px;
      user-select: none; -webkit-user-select: none;
    }
    #cmh-pv-portal .cmh-pvp-fold-sum::-webkit-details-marker { display: none; }
    #cmh-pv-portal .cmh-pvp-fold-sum::before {
      content: '▸'; font-size: 11px; color: #6B93C4; transition: transform .15s ease;
      display: inline-block; flex: 0 0 auto;
    }
    #cmh-pv-portal .cmh-pvp-fold[open] > .cmh-pvp-fold-sum::before { transform: rotate(90deg); }
    #cmh-pv-portal .cmh-pvp-fold[open] > .cmh-pvp-fold-sum {
      border-bottom: 1px dashed rgba(196, 214, 236, 0.8);
      background: rgba(235, 242, 250, 0.72);
    }
    #cmh-pv-portal .cmh-pvp-fold-body {
      padding: 8px 11px; font-size: 12.5px; line-height: 1.72; color: #524946;
      white-space: pre-wrap; word-break: break-word;
      user-select: text; -webkit-user-select: text;
    }
    #cmh-pv-portal .cmh-pvp-actionbar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 7px 11px; border-radius: 13px;
      background: linear-gradient(135deg, rgba(72, 60, 56, 0.94), rgba(92, 126, 168, 0.94));
      color: #ffffff; font-size: 11.5px; font-weight: 700;
      box-shadow: 0 6px 18px rgba(48, 62, 82, 0.22);
    }
    #cmh-pv-portal .cmh-pvp-actionbar[hidden] { display: none !important; }
    #cmh-pv-portal .cmh-pvp-pager {
      display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap;
    }
    #cmh-pv-portal .cmh-pvp-page-btn {
      border: 1px solid rgba(206, 220, 236, 0.85); background: rgba(255, 255, 255, 0.92);
      color: #4C4340; border-radius: 999px; padding: 4px 11px;
      font-size: 11px; font-weight: 700; cursor: pointer;
    }
    #cmh-pv-portal .cmh-pvp-empty {
      text-align: center; padding: 28px 14px; color: #9C9694; font-size: 12px; line-height: 1.7;
    }
    #cmh-pv-portal .cmh-pvp-hidden-list {
      overflow-y: auto; max-height: 52vh; display: flex; flex-direction: column; gap: 7px;
    }
    #cmh-pv-portal .cmh-pvp-hidden-item {
      padding: 8px 10px; border-radius: 12px;
      background: rgba(255, 255, 255, 0.94); border: 1px solid rgba(214, 226, 240, 0.85);
      display: flex; flex-direction: column; gap: 5px; font-size: 11px;
    }
    #cmh-pv-portal .cmh-pvp-hidden-snippet {
      color: #766E6B; font-size: 11px; line-height: 1.45;
      white-space: pre-wrap; word-break: break-word;
      max-height: 70px; overflow: hidden;
      background: #F6F8FB; border-radius: 8px; padding: 5px 7px;
    }
    #cmh-pv-portal .cmh-pvp-toast {
      position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
      z-index: 2147483647; padding: 7px 15px; border-radius: 999px;
      background: rgba(70, 58, 54, 0.92); color: #ffffff;
      font-size: 11.5px; font-weight: 650; pointer-events: none;
      box-shadow: 0 8px 22px rgba(62, 52, 49, 0.25);
    }
  `;

  function ensurePreviewPortal() {
    if (!document.getElementById('cmh-pv-portal-style')) {
      const st = document.createElement('style');
      st.id = 'cmh-pv-portal-style';
      st.textContent = PV_PORTAL_CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    let portal = document.getElementById('cmh-pv-portal');
    if (!portal) {
      portal = document.createElement('div');
      portal.id = 'cmh-pv-portal';
      (document.body || document.documentElement).appendChild(portal);
    }
    return portal;
  }

  function showPortalToast(msg) {
    showToast(msg, 'ok');
    const portal = ensurePreviewPortal();
    portal.querySelector('.cmh-pvp-toast')?.remove();
    const t = document.createElement('div');
    t.className = 'cmh-pvp-toast';
    t.textContent = String(msg || '');
    portal.appendChild(t);
    setTimeout(() => { t.remove(); }, 2800);
  }

  // 存档 / 主对话导出版本选择弹窗（原版 vs 纯净阅读版，均默认附带开场白）
  function openArchiveExportChoiceModal(role, archive = null, archiveIdx = 0) {
    if (!role || !role.id) return;
    if (state.archiveExportJob) {
      showPortalToast('当前已有导出任务正在进行，请稍候或先停止');
      return;
    }
    const portal = ensurePreviewPortal();
    portal.querySelector('.cmh-pvp-mask.exp-choice-mask')?.remove();

    const label = archive ? getArchiveDisplayTitle(archive, archiveIdx) : '当前主对话';
    const scopeKey = getPreviewScopeKey(role, archive);
    const hiddenN = getPreviewHiddenList(scopeKey).filter((x) => (x.mode || 'hide') !== 'fold').length;

    const mask = document.createElement('div');
    mask.className = 'cmh-pvp-mask exp-choice-mask';
    mask.style.zIndex = '2147483647';
    mask.innerHTML = `
      <div class="cmh-pvp-dialog">
        <div class="cmh-pvp-head">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">导出对话 · ${escHtml(getRoleDisplayName(role))}</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        <div style="font-size:11px;color:#677A8F;background:rgba(255,255,255,0.78);padding:6px 10px;border-radius:10px;border:1px solid rgba(203,216,232,0.55);">
          来源：<b>${escHtml(label)}</b>（默认 .txt 格式，包含角色开场白）
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="padding:10px 11px;border-radius:13px;background:#fff;border:1px solid rgba(203,216,232,0.65);display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:12.5px;font-weight:800;color:#3E3431;">1. 原版导出</div>
            <div style="font-size:11px;color:#766E6B;line-height:1.5;">保留全部原始内容，适合完整备份。</div>
            <button type="button" class="cmh-pvp-btn" id="exp-mode-orig">${ico('download')}<span>导出原版</span></button>
          </div>
          <div style="padding:10px 11px;border-radius:13px;background:#fff;border:1px solid #B9D0EA;display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:12.5px;font-weight:800;color:#446D9E;">2. 纯净阅读版</div>
            <div style="font-size:11px;color:#766E6B;line-height:1.5;">去除标签和特殊符号${hiddenN ? `，剔除 <b style="color:#B85265;">${hiddenN}</b> 处隐藏` : ''}。</div>
            <button type="button" class="cmh-pvp-btn primary" id="exp-mode-clean">${ico('download')}<span>导出纯净阅读版</span></button>
          </div>
        </div>
      </div>
    `;
    portal.appendChild(mask);
    mask.addEventListener('click', (e) => { if (e.target === mask) mask.remove(); });
    mask.querySelector('[data-close]').onclick = () => mask.remove();
    mask.querySelector('#exp-mode-orig').onclick = () => {
      mask.remove();
      portal.querySelector('.cmh-pvp-mask.reader-mask')?.remove();
      void exportSessionOrArchiveTxt(role, archive, archiveIdx, 'original');
    };
    mask.querySelector('#exp-mode-clean').onclick = () => {
      mask.remove();
      portal.querySelector('.cmh-pvp-mask.reader-mask')?.remove();
      void exportSessionOrArchiveTxt(role, archive, archiveIdx, 'clean');
    };
  }

  // 阅读模式预览弹窗（支持划选隐藏/折叠与点段隐藏）
  async function openArchivePreviewModal(role, archive = null, archiveIdx = 0) {
    if (!role || !role.id) return;
    scanStoredAuth();
    if (!authToken) {
      showToast('未检测到登录凭证，请先确认已登录', 'err');
      return;
    }

    const portal = ensurePreviewPortal();
    portal.querySelectorAll('.cmh-pvp-mask.reader-mask').forEach((m) => m.remove());

    const DISPLAY_PAGE_SIZE = 10;
    const scopeKey = getPreviewScopeKey(role, archive);
    let label = archive ? getArchiveDisplayTitle(archive, archiveIdx) : '当前主对话';
    const roleName = getRoleDisplayName(role);

    const mask = document.createElement('div');
    mask.className = 'cmh-pvp-mask reader-mask';
    mask.innerHTML = `
      <div class="cmh-pvp-dialog is-reader">
        <div class="cmh-pvp-head">
          <div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:2px;">
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span id="pv-title-text" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(roleName)} · ${escHtml(label)}">${escHtml(roleName)} · ${escHtml(label)}</span>
              ${archive ? `<button type="button" class="cmh-pvp-pill secondary" id="pv-rename-btn" style="padding:2px 7px;font-size:10px;flex:0 0 auto;">${ico('edit')}<span>改名</span></button>` : ''}
            </div>
            <span style="font-size:10.5px;font-weight:600;color:#6C88A8;">当前为阅读模式 · 支持划选隐藏/折叠或「点段隐藏」，导出可选原版或清理后纯净版</span>
          </div>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>

        <div class="cmh-pvp-subbar">
          <span id="pv-meta-text">正在读取对话内容...</span>
          <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="cmh-pvp-pill active" id="pv-hide-tags-btn" title="隐藏标签壳、**、- **、*斜体*、\`\`\`符号行与注释">隐藏标签 ✓</button>
            <button type="button" class="cmh-pvp-pill secondary" id="pv-tap-hide-btn" title="手机端快捷模式：开启后轻点任意段落即可直接隐藏并缓存">点段隐藏</button>
            <button type="button" class="cmh-pvp-pill secondary" id="pv-hidden-mgr" title="查看或恢复已隐藏、已折叠的内容">隐藏/折叠 (0)</button>
            ${archive ? `<button type="button" class="cmh-pvp-pill secondary" id="pv-load-archive" title="调用官方载入接口设为当前对话并打开">${ico('link')}<span>载入打开</span></button>` : ''}
            <button type="button" class="cmh-pvp-pill secondary" id="pv-open-tab" disabled title="在新标签页放大阅读当前页">${ico('resize')}<span>新页放大</span></button>
            <button type="button" class="cmh-pvp-pill secondary" id="pv-export-all" ${state.archiveExportJob ? 'disabled' : ''} title="选择导出原版或纯净阅读版 .txt">${ico('download')}<span>导出</span></button>
            ${archive ? `<button type="button" class="cmh-pvp-pill danger" id="pv-delete-btn" title="删除该条历史存档">${ico('trash')}<span>删除</span></button>` : ''}
          </div>
        </div>

        <div id="pv-tap-hint" class="cmh-pvp-tap-hint" style="display:none;">
          点段隐藏已开启：轻点任意虚线框段落即可直接隐藏并缓存；再次点击顶部「点段隐藏 ✓」退出。
        </div>

        <div class="cmh-pvp-search">
          <input type="search" class="cmh-pvp-input" id="pv-search-input" placeholder="在本页内容中搜索关键词高亮...">
          <span id="pv-search-hit" style="font-size:10.5px;color:#766E6B;white-space:nowrap;"></span>
        </div>

        <div class="cmh-pvp-scroll" id="pv-body">
          <div class="cmh-pvp-empty">正在读取对话内容，请稍候...</div>
        </div>

        <div class="cmh-pvp-actionbar" id="pv-sel-bar" hidden>
          <span id="pv-sel-info" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">已选中文字</span>
          <div style="display:flex;gap:5px;flex:0 0 auto;">
            <button type="button" class="cmh-pvp-btn primary" id="pv-sel-fold-btn" style="padding:4px 10px;font-size:11px;" title="保留首行作标题，后续行折叠收起">📂 折叠</button>
            <button type="button" class="cmh-pvp-btn danger" id="pv-sel-hide-btn" style="padding:4px 10px;font-size:11px;" title="彻底隐藏选中片段">🙈 隐藏</button>
            <button type="button" class="cmh-pvp-btn" id="pv-sel-cancel-btn" style="padding:4px 8px;font-size:11px;">取消</button>
          </div>
        </div>

        <div class="cmh-pvp-pager">
          <div style="display:flex;gap:4px;">
            <button type="button" class="cmh-pvp-btn" id="pv-first" style="padding:4px 9px;font-size:11px;" disabled>开头</button>
            <button type="button" class="cmh-pvp-btn" id="pv-prev" style="padding:4px 10px;font-size:11px;" disabled>上一页</button>
          </div>
          <button type="button" class="cmh-pvp-page-btn" id="pv-page-indicator" disabled title="点击输入页码快速跳转">第 - / - 页</button>
          <div style="display:flex;gap:4px;">
            <button type="button" class="cmh-pvp-btn" id="pv-next" style="padding:4px 10px;font-size:11px;" disabled>下一页</button>
            <button type="button" class="cmh-pvp-btn" id="pv-last" style="padding:4px 9px;font-size:11px;" disabled>最新</button>
          </div>
        </div>
        <div class="cmh-pvp-foot-note">提示：可手动隐藏代码或不需要的指令后再导出纯净版；折叠仅方便阅读收纳，导出时仍完整保留。</div>
      </div>
    `;
    portal.appendChild(mask);

    let closed = false;
    let selTimer = 0;
    let tapHideMode = false;
    let pendingSel = null; // { msgKey, msgLabel, text }
    let renderedParas = []; // Array<{ msgKey, msgLabel, text }>

    const titleTextEl = mask.querySelector('#pv-title-text');
    const bodyEl = mask.querySelector('#pv-body');
    const metaEl = mask.querySelector('#pv-meta-text');
    const tapHintEl = mask.querySelector('#pv-tap-hint');
    const pageIndEl = mask.querySelector('#pv-page-indicator');
    const btnFirst = mask.querySelector('#pv-first');
    const btnPrev = mask.querySelector('#pv-prev');
    const btnNext = mask.querySelector('#pv-next');
    const btnLast = mask.querySelector('#pv-last');
    const btnOpenTab = mask.querySelector('#pv-open-tab');
    const btnExportAll = mask.querySelector('#pv-export-all');
    const btnHideTags = mask.querySelector('#pv-hide-tags-btn');
    const btnTapHide = mask.querySelector('#pv-tap-hide-btn');
    const btnHiddenMgr = mask.querySelector('#pv-hidden-mgr');
    const selBarEl = mask.querySelector('#pv-sel-bar');
    const selInfoEl = mask.querySelector('#pv-sel-info');
    const selFoldBtn = mask.querySelector('#pv-sel-fold-btn');
    const selHideBtn = mask.querySelector('#pv-sel-hide-btn');
    const selCancelBtn = mask.querySelector('#pv-sel-cancel-btn');
    const searchInput = mask.querySelector('#pv-search-input');
    const searchHitEl = mask.querySelector('#pv-search-hit');

    const hideSelBar = () => {
      pendingSel = null;
      selBarEl.hidden = true;
    };

    const findBubbleFromNode = (node) => {
      let cur = node && node.nodeType === 3 ? node.parentElement : node;
      while (cur && cur !== bodyEl && cur !== mask) {
        if (cur.classList && cur.classList.contains('cmh-pvp-bubble')) return cur;
        cur = cur.parentElement;
      }
      return null;
    };

    const checkSelectionForHideBar = () => {
      if (closed || tapHideMode) return;
      let sel = null;
      try { sel = W.getSelection(); } catch (_) {}
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        return;
      }
      const b1 = findBubbleFromNode(sel.anchorNode);
      const b2 = findBubbleFromNode(sel.focusNode);
      if (!b1 || b1 !== b2) return;
      const selectedText = String(sel.toString() || '').replace(/\r\n/g, '\n').trim();
      if (selectedText.length < 1) return;
      const msgKey = b1.dataset.msgKey || '';
      const msgLabel = b1.dataset.msgLabel || '';
      if (!msgKey) return;

      pendingSel = { msgKey, msgLabel, text: selectedText };
      selInfoEl.textContent = `已选中 ${msgLabel} · ${selectedText.length} 字`;
      selBarEl.hidden = false;
    };

    const onDocSelectionChange = () => {
      if (closed || tapHideMode) return;
      clearTimeout(selTimer);
      selTimer = setTimeout(() => {
        let sel = null;
        try { sel = W.getSelection(); } catch (_) {}
        if (!sel || sel.isCollapsed || !String(sel.toString() || '').trim()) {
          // 若选区已完全清空且用户不是正在点底部操作条，延时收起
          return;
        }
        checkSelectionForHideBar();
      }, 100);
    };
    document.addEventListener('selectionchange', onDocSelectionChange);
    bodyEl.addEventListener('mouseup', () => setTimeout(checkSelectionForHideBar, 30));
    bodyEl.addEventListener('touchend', () => setTimeout(checkSelectionForHideBar, 160));

    const closeModal = () => {
      closed = true;
      clearTimeout(selTimer);
      document.removeEventListener('selectionchange', onDocSelectionChange);
      mask.remove();
    };
    mask.querySelector('[data-close]').onclick = closeModal;
    mask.addEventListener('click', (e) => { if (e.target === mask) closeModal(); });

    const updateHiddenMgrBtn = () => {
      const n = getPreviewHiddenList(scopeKey).length;
      btnHiddenMgr.textContent = `隐藏/折叠 (${n})`;
      btnHiddenMgr.classList.toggle('secondary', n === 0);
    };
    updateHiddenMgrBtn();

    const captureBubbleAnchor = (msgKey) => {
      try {
        const el = [...bodyEl.querySelectorAll('.cmh-pvp-bubble')].find((b) => b.dataset.msgKey === msgKey);
        if (!el) return 'keep';
        return { anchorMsgKey: msgKey, anchorOffset: el.getBoundingClientRect().top - bodyEl.getBoundingClientRect().top };
      } catch (_) { return 'keep'; }
    };
    const commitPendingSelectionHide = () => {
      if (!pendingSel) return;
      const { msgKey, msgLabel, text } = pendingSel;
      const anchorOpt = captureBubbleAnchor(msgKey);
      const added = addPreviewHiddenSnippet(scopeKey, msgKey, msgLabel, text);
      try { W.getSelection()?.removeAllRanges?.(); } catch (_) {}
      hideSelBar();
      if (added) {
        updateHiddenMgrBtn();
        renderCurrentMessages(anchorOpt);
        showPortalToast(`已隐藏 ${msgLabel} 中的选中片段（已缓存）`);
        checkPreviewCacheWarning();
      } else {
        showPortalToast('该片段已在隐藏列表中');
      }
    };
    const commitPendingSelectionFold = () => {
      if (!pendingSel) return;
      const { msgKey, msgLabel, text } = pendingSel;
      const res = addPreviewFoldSnippet(scopeKey, msgKey, msgLabel, text);
      if (!res.ok) {
        if (res.reason === 'single-line') {
          showPortalToast('请至少选中两行内容（第一行作标题，其余行将折叠）');
        } else if (res.reason === 'dup') {
          showPortalToast('该片段已设置折叠');
        }
        return;
      }
      try { W.getSelection()?.removeAllRanges?.(); } catch (_) {}
      hideSelBar();
      updateHiddenMgrBtn();
      renderCurrentMessages({ foldId: res.id, anchorMsgKey: msgKey });
      showPortalToast(`已折叠 ${msgLabel} 中的选中内容（保留首行标题）`);
      checkPreviewCacheWarning();
    };
    selFoldBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); });
    selFoldBtn.addEventListener('mousedown', (e) => { e.preventDefault(); });
    selFoldBtn.onclick = commitPendingSelectionFold;

    selHideBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); });
    selHideBtn.addEventListener('mousedown', (e) => { e.preventDefault(); });
    selHideBtn.onclick = commitPendingSelectionHide;
    selCancelBtn.onclick = () => {
      try { W.getSelection()?.removeAllRanges?.(); } catch (_) {}
      hideSelBar();
    };

    // 点段隐藏模式开关
    btnTapHide.onclick = () => {
      tapHideMode = !tapHideMode;
      btnTapHide.textContent = tapHideMode ? '点段隐藏 ✓' : '点段隐藏';
      btnTapHide.classList.toggle('active', tapHideMode);
      btnTapHide.classList.toggle('secondary', !tapHideMode);
      tapHintEl.style.display = tapHideMode ? 'block' : 'none';
      bodyEl.classList.toggle('tap-mode', tapHideMode);
      if (tapHideMode) {
        try { W.getSelection()?.removeAllRanges?.(); } catch (_) {}
        hideSelBar();
      }
      renderCurrentMessages('keep');
    };

    const checkPreviewCacheWarning = () => {
      if (previewCacheWarnedOnce) return;
      const stats = getPreviewCacheStats();
      if (!stats.isNearLimit) return;
      previewCacheWarnedOnce = true;
      showPortalToast(`缓存已达 ${stats.totalEntries} 条（约 ${stats.kb} KB），如需导出纯净版请尽快保存，或前往「隐藏/折叠」手动清理旧缓存`);
    };

    // 隐藏与折叠管理子弹窗（拆分为「已隐藏」「已折叠」两个主分类 + 缓存防丢失提示与手动清理）
    const openHiddenManagerSubModal = () => {
      portal.querySelector('.cmh-pvp-mask.hidden-mgr-mask')?.remove();
      const subMask = document.createElement('div');
      subMask.className = 'cmh-pvp-mask hidden-mgr-mask';
      subMask.style.zIndex = '2147483647';
      portal.appendChild(subMask);

      const initList = getPreviewHiddenList(scopeKey);
      const initHideN = initList.filter((x) => (x.mode || 'hide') !== 'fold').length;
      const initFoldN = initList.filter((x) => x.mode === 'fold').length;
      let activeTab = (initHideN === 0 && initFoldN > 0) ? 'fold' : 'hide';

      const renderSub = () => {
        const allList = getPreviewHiddenList(scopeKey);
        const hideList = allList.filter((x) => (x.mode || 'hide') !== 'fold');
        const foldList = allList.filter((x) => x.mode === 'fold');
        const shownList = activeTab === 'fold' ? foldList : hideList;
        const cacheStats = getPreviewCacheStats();
        const isFoldTab = activeTab === 'fold';

        subMask.innerHTML = `
          <div class="cmh-pvp-dialog">
            <div class="cmh-pvp-head">
              <span>隐藏与折叠管理 (${allList.length})</span>
              <button type="button" class="cmh-pvp-close" data-sub-close>${ico('close')}</button>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
              <button type="button" class="cmh-pvp-pill ${!isFoldTab ? 'active' : 'secondary'}" data-hm-tab="hide" style="padding:6px 8px;font-size:11.5px;">已隐藏 (${hideList.length})</button>
              <button type="button" class="cmh-pvp-pill ${isFoldTab ? 'active' : 'secondary'}" data-hm-tab="fold" style="padding:6px 8px;font-size:11.5px;">已折叠 (${foldList.length})</button>
            </div>

            ${cacheStats.isNearLimit ? `
              <div style="padding:7px 10px;border-radius:11px;background:#FDF3E1;border:1px solid #E6C184;font-size:11px;color:#8F5B1F;line-height:1.5;display:flex;flex-direction:column;gap:5px;">
                <div><b>缓存提醒：</b>当前全账号共缓存 <b>${cacheStats.totalEntries}</b> 条（约 ${cacheStats.kb} KB），未自动清理。如需导出剔除隐藏与标签的纯净版请尽快保存，再按需手动清理旧缓存。</div>
              </div>
            ` : ''}

            <div style="font-size:10.5px;color:#677A8F;background:rgba(255,255,255,0.72);padding:6px 9px;border-radius:10px;border:1px solid rgba(203,216,232,0.55);line-height:1.5;">
              记录仅保存在本地浏览器（全账号共 ${cacheStats.totalEntries} 条 / 约 ${cacheStats.kb} KB），清除浏览器缓存、重装脚本或更换设备后记录会丢失；如需保留剔除隐藏与标签的纯净版，请及时导出保存。
            </div>

            <div class="cmh-pvp-hidden-list">
              ${shownList.length ? shownList.slice().reverse().map((item) => {
                const isFold = item.mode === 'fold';
                const charLen = Number(item.textLen || item.text?.length || 0);
                const snippetDisp = isFold
                  ? `标题：${item.title || item.preview || ''}`
                  : `${item.wholeMsg ? '【整条气泡】' : ''}${String(item.preview || item.text || '').slice(0, 140)}`;
                return `
                  <div class="cmh-pvp-hidden-item">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                      <span style="font-weight:750;color:${isFold ? '#4A71A3' : '#B85265'};">
                        ${escHtml(item.msgLabel || item.msgKey)} · 约 ${charLen} 字
                      </span>
                      <button type="button" class="cmh-pvp-pill secondary" data-restore-id="${escHtml(item.id)}">${isFold ? '取消折叠' : '恢复显示'}</button>
                    </div>
                    <div class="cmh-pvp-hidden-snippet">${escHtml(snippetDisp)}${snippetDisp.length >= 140 ? '…' : ''}</div>
                  </div>
                `;
              }).join('') : `<div class="cmh-pvp-empty" style="padding:20px 10px;">当前对话还没有${isFoldTab ? '已折叠' : '已隐藏'}的内容。<br>${isFoldTab ? '在阅读模式中划选多行文字后点「📂 折叠」即可折叠。' : '在阅读模式中划选文字点「🙈 隐藏」，或开启「点段隐藏」。'}</div>`}
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                ${shownList.length ? `<button type="button" class="cmh-pvp-btn danger" id="hm-clear-tab" style="padding:5px 10px;font-size:11px;">${isFoldTab ? '清空本页折叠' : '恢复本页隐藏'}</button>` : ''}
                ${cacheStats.totalEntries > allList.length || cacheStats.isNearLimit ? `<button type="button" class="cmh-pvp-btn" id="hm-clear-global" style="padding:5px 10px;font-size:11px;color:#B85265;" title="清空所有角色和存档的隐藏与折叠缓存">清理全部缓存 (${cacheStats.totalEntries})</button>` : ''}
              </div>
              <button type="button" class="cmh-pvp-btn primary" data-sub-close>完成</button>
            </div>
          </div>
        `;
        subMask.querySelectorAll('[data-sub-close]').forEach((b) => { b.onclick = () => subMask.remove(); });
        subMask.querySelectorAll('[data-hm-tab]').forEach((b) => {
          b.onclick = () => { activeTab = b.dataset.hmTab; renderSub(); };
        });
        subMask.querySelectorAll('[data-restore-id]').forEach((b) => {
          b.onclick = () => {
            removePreviewHiddenSnippet(scopeKey, b.dataset.restoreId);
            updateHiddenMgrBtn();
            renderCurrentMessages('keep');
            renderSub();
            showPortalToast(isFoldTab ? '已取消该段折叠' : '已恢复该片段显示');
          };
        });
        subMask.querySelector('#hm-clear-tab')?.addEventListener('click', () => {
          const msg = isFoldTab ? '确认取消当前对话全部已折叠的内容吗？' : '确认恢复当前对话全部已隐藏的内容吗？';
          if (!W.confirm(msg)) return;
          clearPreviewHiddenForScopeByMode(scopeKey, activeTab);
          updateHiddenMgrBtn();
          renderCurrentMessages('keep');
          renderSub();
          showPortalToast(isFoldTab ? '已清空当前对话折叠' : '已恢复当前对话隐藏内容');
        });
        subMask.querySelector('#hm-clear-global')?.addEventListener('click', () => {
          if (!W.confirm(`确认清理全账号全部 ${cacheStats.totalEntries} 条隐藏与折叠缓存吗？\n\n清理后所有对话将恢复原始显示，如需保存纯净版请先取消并导出。`)) return;
          clearAllPreviewCache();
          updateHiddenMgrBtn();
          renderCurrentMessages('keep');
          renderSub();
          showPortalToast('已清理全部隐藏与折叠缓存');
        });
      };

      subMask.addEventListener('click', (e) => { if (e.target === subMask) subMask.remove(); });
      renderSub();
    };
    btnHiddenMgr.onclick = openHiddenManagerSubModal;

    // 标题改名
    mask.querySelector('#pv-rename-btn')?.addEventListener('click', async () => {
      if (!archive) return;
      const aid = getArchiveRecordId(archive);
      if (aid == null) { showPortalToast('未识别到该存档的 archiveId，请先刷新存档列表'); return; }
      const currentRemark = String(archive.remark || archive.name || '').trim();
      const input = W.prompt('请输入新的存档名称（备注）：', currentRemark);
      if (input === null) return;
      const nextRemark = input.trim();
      if (nextRemark === currentRemark) return;
      try {
        await renameArchiveApi(aid, nextRemark);
        archive.remark = nextRemark;
        if ('name' in archive) archive.name = nextRemark;
        label = getArchiveDisplayTitle(archive, archiveIdx);
        titleTextEl.textContent = `${roleName} · ${label}`;
        titleTextEl.title = `${roleName} · ${label}`;
        await saveCacheNow();
        showPortalToast(nextRemark ? `已重命名为「${nextRemark}」` : '已恢复默认时间名称');
        if (state.view === 'archives') renderMainList();
      } catch (err) {
        showPortalToast(`重命名失败：${err?.message || err}`);
      }
    });

    // 删除历史存档
    mask.querySelector('#pv-delete-btn')?.addEventListener('click', async () => {
      if (!archive) return;
      const aid = getArchiveRecordId(archive);
      if (aid == null) { showPortalToast('未识别到该存档的 archiveId，请先刷新存档列表'); return; }
      const timeStr = formatDateTimeShort(archive?.createdAt || archive?.updatedAt || '');
      if (!W.confirm(
        `确认删除角色「${roleName}」的存档「${label}」（${timeStr}）吗？\n\n· 仅删除这一条历史存档，不会影响角色收藏或其他存档\n· 删除后无法恢复`
      )) return;
      if (!W.confirm(`再次确认：永久删除存档「${label}」？`)) return;
      try {
        await deleteArchiveApi(aid);
        const archList = state.archiveMap.get(role.id);
        if (Array.isArray(archList)) {
          const realIdx = archList.indexOf(archive);
          if (realIdx >= 0) archList.splice(realIdx, 1);
        }
        await saveCacheNow();
        closeModal();
        showToast(`已删除存档「${label}」`, 'ok');
        renderAll();
      } catch (err) {
        showPortalToast(`删除失败：${err?.message || err}`);
      }
    });

    mask.querySelector('#pv-load-archive')?.addEventListener('click', () => {
      void loadArchiveAndOpen(role, archiveIdx);
    });
    btnExportAll.onclick = () => {
      openArchiveExportChoiceModal(role, archive, archiveIdx);
    };

    // 状态与 API 分页缓存
    let fetcher = null;
    let apiPageSize = 80;
    let totalCount = 0;
    let hasKnownTotal = false;
    let totalDisplayPages = 1;
    let hasMoreUnknown = false;
    let apiOrder = 'asc';
    let curDisplayPage = 1;
    let curMessages = [];
    let greetingTextClean = '';
    let searchKw = '';
    let hideTags = true;
    let loadingPage = false;
    const rawApiCache = new Map();

    const parseRowsToMsgs = (rows) => {
      return (rows || []).map((r) => {
        const timeStr = String(r.createdTime || r.updatedTime || r.createdAt || '');
        return {
          dialogsId: getDialogRowUniqueId(r),
          role: normalizeDialogSpeakerRole(r),
          time: timeStr,
          ts: parseDateTimestamp(timeStr),
          text: plainDialogTextFast(r) || '（空消息）',
        };
      });
    };

    const detectOrder = (msgs, defaultDesc = false) => {
      if (!msgs || msgs.length < 2) return defaultDesc ? 'desc' : 'asc';
      let firstTs = 0;
      let lastTs = 0;
      for (let i = 0; i < msgs.length; i++) { if (msgs[i].ts > 0) { firstTs = msgs[i].ts; break; } }
      for (let i = msgs.length - 1; i >= 0; i--) { if (msgs[i].ts > 0) { lastTs = msgs[i].ts; break; } }
      if (firstTs > 0 && lastTs > 0) return firstTs > lastTs ? 'desc' : 'asc';
      return defaultDesc ? 'desc' : 'asc';
    };

    const highlightHtml = (text, kw) => {
      const safe = escHtml(text);
      const q = String(kw || '').trim();
      if (!q) return { html: safe, hits: 0 };
      const escReg = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      let hits = 0;
      const html = safe.replace(new RegExp(escReg, 'gi'), (m) => {
        hits++;
        return `<mark class="cmh-pvp-mark">${m}</mark>`;
      });
      return { html, hits };
    };

    const getVisibleDisplayMessages = () => {
      const list = [];
      if (curDisplayPage === 1 && greetingTextClean && !isGreetingDuplicatedWithFirst(greetingTextClean, curMessages[0])) {
        list.push({
          isGreeting: true,
          num: 0,
          msgKey: 'greeting',
          role: 'assistant',
          time: '',
          ts: 0,
          text: greetingTextClean,
        });
      }
      for (const m of curMessages) {
        list.push({ ...m, msgKey: buildDialogMsgKey(m, m.num) });
      }
      return list;
    };

    const formatMessageForReading = (m) => {
      const baseText = formatPreviewDisplayText(m.text, hideTags, false);
      const hid = applyPreviewHiddenToMessage(scopeKey, m.msgKey, baseText);
      if (hid.text) return { text: hid.text, isPlaceholder: false, isHiddenAll: false, rawBase: baseText };
      if (hid.hiddenApplied > 0) return { text: '（该条消息内容已手动隐藏，点击气泡旁恢复按钮或顶部「隐藏/折叠」可恢复）', isPlaceholder: true, isHiddenAll: true, rawBase: baseText };
      return { text: '（该条消息仅包含已隐藏的标签内容，关闭「隐藏标签」可查看原文）', isPlaceholder: true, isHiddenAll: false, rawBase: baseText };
    };

    const updatePagerButtons = () => {
      const busy = loadingPage;
      const canGoNext = curDisplayPage < totalDisplayPages || (apiOrder === 'asc' && hasMoreUnknown);
      const canGoPrev = curDisplayPage > 1;
      pageIndEl.textContent = hasKnownTotal
        ? `第 ${curDisplayPage} / ${totalDisplayPages} 页`
        : `第 ${curDisplayPage} 页${hasMoreUnknown ? '（可翻下页）' : ` / 共 ${totalDisplayPages} 页`}`;
      pageIndEl.disabled = busy || (!hasKnownTotal && totalDisplayPages <= 1);
      btnFirst.disabled = busy || curDisplayPage <= 1;
      btnPrev.disabled = busy || !canGoPrev;
      btnNext.disabled = busy || !canGoNext;
      btnLast.disabled = busy || !hasKnownTotal || curDisplayPage >= totalDisplayPages;
      btnOpenTab.disabled = busy || (!curMessages.length && !greetingTextClean);
    };

    const renderCurrentMessages = (scrollPos = 'top') => {
      if (closed) return;
      const prevScrollTop = bodyEl.scrollTop;
      hideSelBar();
      renderedParas = [];
      const displayMsgs = getVisibleDisplayMessages();
      if (!displayMsgs.length) {
        bodyEl.innerHTML = '<div class="cmh-pvp-empty">本页暂无消息记录。</div>';
        searchHitEl.textContent = '';
        updatePagerButtons();
        return;
      }

      let totalHits = 0;
      const html = displayMsgs.map((m) => {
        const cls = m.role === 'user' ? 'user' : m.role === 'system' ? 'system' : 'assistant';
        const who = m.role === 'user' ? '我' : m.role === 'system' ? '系统' : roleName;
        const tPart = m.time ? formatDateTimeShort(m.time) : '';
        const msgLabel = m.isGreeting ? '开场白' : `#${m.num}`;
        const formatted = formatMessageForReading(m);

        let bubbleInner = '';
        if (formatted.isPlaceholder) {
          const { html: msgHtml, hits } = highlightHtml(formatted.text, searchKw);
          totalHits += hits;
          bubbleInner = msgHtml;
        } else {
          const segments = buildFoldedSegmentsForMessage(scopeKey, m.msgKey, formatted.text);
          bubbleInner = segments.map((seg) => {
            if (seg.type === 'fold') {
              const tRes = highlightHtml(seg.title, searchKw);
              const bRes = highlightHtml(seg.body, searchKw);
              totalHits += tRes.hits + bRes.hits;
              const autoOpen = Boolean(searchKw.trim() && bRes.hits > 0);
              return `<details class="cmh-pvp-fold" data-fold-id="${escHtml(seg.id || '')}"${autoOpen ? ' open' : ''}><summary class="cmh-pvp-fold-sum">${tRes.html}</summary><div class="cmh-pvp-fold-body">${bRes.html}</div></details>`;
            }
            if (tapHideMode) {
              const paras = seg.text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
              return paras.map((paraText) => {
                const pIdx = renderedParas.length;
                renderedParas.push({ msgKey: m.msgKey, msgLabel, text: paraText });
                const { html: pHtml, hits } = highlightHtml(paraText, searchKw);
                totalHits += hits;
                return `<div class="cmh-pvp-para" data-para-idx="${pIdx}" title="轻点隐藏此段">${pHtml}</div>`;
              }).join('');
            }
            const { html: segHtml, hits } = highlightHtml(seg.text, searchKw);
            totalHits += hits;
            return segHtml;
          }).join('');
        }

        const hideToggleHtml = cls !== 'system'
          ? `<button type="button" class="cmh-pvp-bhide${formatted.isHiddenAll ? ' is-restore' : ''}" data-whole-toggle="${escHtml(m.msgKey)}" data-whole-label="${escHtml(msgLabel)}" data-whole-hidden="${formatted.isHiddenAll ? '1' : '0'}" title="${formatted.isHiddenAll ? '恢复整条气泡显示' : '一键隐藏整条气泡'}">${formatted.isHiddenAll ? ico('eye') : ico('eyeOff')}</button>`
          : '';
        return `
          <div class="cmh-pvp-msg ${cls}">
            <div class="cmh-pvp-meta">
              <span class="cmh-pvp-speaker">${escHtml(who)}</span>
              ${m.isGreeting ? `<span class="cmh-pvp-greeting-tag">开场白</span>` : `<span>#${m.num}</span>`}
              ${tPart ? `<span>${escHtml(tPart)}</span>` : ''}
            </div>
            <div class="cmh-pvp-bwrap">
              <div class="cmh-pvp-bubble" data-msg-key="${escHtml(m.msgKey)}" data-msg-label="${escHtml(msgLabel)}">${bubbleInner}</div>
              ${hideToggleHtml}
            </div>
          </div>
        `;
      }).join('');

      bodyEl.innerHTML = html;
      searchHitEl.textContent = searchKw.trim() ? `命中 ${totalHits} 处` : '';
      updatePagerButtons();

      const msgLookup = new Map(displayMsgs.map((x) => [x.msgKey, x]));
      bodyEl.querySelectorAll('[data-whole-toggle]').forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const mKey = btn.dataset.wholeToggle || '';
          const mLabel = btn.dataset.wholeLabel || '';
          const isHiddenNow = btn.dataset.wholeHidden === '1';
          const anchorOpt = captureBubbleAnchor(mKey);
          if (isHiddenNow) {
            if (restorePreviewMessageHiddenAll(scopeKey, mKey)) {
              updateHiddenMgrBtn();
              renderCurrentMessages(anchorOpt);
              showPortalToast(`已恢复 ${mLabel} 的完整显示`);
            }
          } else {
            const rawObj = msgLookup.get(mKey);
            const rawPreview = rawObj ? formatPreviewDisplayText(rawObj.text, hideTags, false) : '';
            if (addPreviewWholeMessageHide(scopeKey, mKey, mLabel, rawPreview)) {
              updateHiddenMgrBtn();
              renderCurrentMessages(anchorOpt);
              showPortalToast(`已隐藏整条 ${mLabel}（点击气泡旁眼睛或「隐藏/折叠」可恢复）`);
              checkPreviewCacheWarning();
            }
          }
        };
      });

      if (tapHideMode) {
        bodyEl.querySelectorAll('[data-para-idx]').forEach((el) => {
          el.onclick = () => {
            const info = renderedParas[Number(el.dataset.paraIdx)];
            if (!info) return;
            const anchorOpt = captureBubbleAnchor(info.msgKey);
            const added = addPreviewHiddenSnippet(scopeKey, info.msgKey, info.msgLabel, info.text);
            if (added) {
              updateHiddenMgrBtn();
              renderCurrentMessages(anchorOpt);
              showPortalToast(`已隐藏 ${info.msgLabel} 中该段（点「隐藏/折叠」可恢复）`);
              checkPreviewCacheWarning();
            }
          };
        });
      }

      if (scrollPos && typeof scrollPos === 'object') {
        if (scrollPos.foldId) {
          const fEl = [...bodyEl.querySelectorAll('.cmh-pvp-fold')].find((el) => el.dataset.foldId === scrollPos.foldId);
          if (fEl) {
            fEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            fEl.classList.add('just-folded');
            setTimeout(() => fEl.classList.remove('just-folded'), 1600);
            return;
          }
        }
        if (scrollPos.anchorMsgKey) {
          const bEl = [...bodyEl.querySelectorAll('.cmh-pvp-bubble')].find((b) => b.dataset.msgKey === scrollPos.anchorMsgKey);
          if (bEl) {
            if (Number.isFinite(scrollPos.anchorOffset)) {
              const curOff = bEl.getBoundingClientRect().top - bodyEl.getBoundingClientRect().top;
              const targetTop = Math.max(0, bodyEl.scrollTop + (curOff - scrollPos.anchorOffset));
              bodyEl.scrollTop = targetTop;
            } else {
              bEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
          }
        }
        bodyEl.scrollTop = prevScrollTop;
      } else if (searchKw.trim() && totalHits > 0) {
        const firstMark = bodyEl.querySelector('.cmh-pvp-mark');
        if (firstMark) firstMark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (scrollPos === 'bottom') {
        bodyEl.scrollTop = bodyEl.scrollHeight;
      } else if (scrollPos === 'top') {
        bodyEl.scrollTop = 0;
      } else if (scrollPos === 'keep') {
        bodyEl.scrollTop = prevScrollTop;
      }
    };

    const ensureRawApiPage = async (apiPage) => {
      if (rawApiCache.has(apiPage)) return { msgs: rawApiCache.get(apiPage), res: null };
      const res = await fetcher(apiPage, apiPageSize);
      const msgs = parseRowsToMsgs(res.rows);
      rawApiCache.set(apiPage, msgs);
      if (res.hasTotal && res.total > totalCount) {
        hasKnownTotal = true;
        totalCount = res.total;
        totalDisplayPages = Math.max(1, Math.ceil(totalCount / DISPLAY_PAGE_SIZE));
        hasMoreUnknown = false;
      }
      return { msgs, res };
    };

    const loadDisplayPage = async (targetDisplayPage, scrollPos = 'top') => {
      if (loadingPage || !fetcher || closed) return;
      let dp = Number(targetDisplayPage) || 1;
      if (hasKnownTotal) dp = Math.max(1, Math.min(totalDisplayPages, dp));
      else dp = Math.max(1, dp);

      const startIdx = (dp - 1) * DISPLAY_PAGE_SIZE;
      const endIdx = hasKnownTotal ? Math.min(totalCount, dp * DISPLAY_PAGE_SIZE) : dp * DISPLAY_PAGE_SIZE;

      const neededApiPages = new Set();
      for (let k = startIdx; k < endIdx; k++) {
        if (apiOrder === 'desc' && hasKnownTotal) {
          const descPos = (totalCount - 1) - k;
          if (descPos < 0) continue;
          neededApiPages.add(Math.floor(descPos / apiPageSize) + 1);
        } else {
          neededApiPages.add(Math.floor(k / apiPageSize) + 1);
        }
      }

      const needNetwork = [...neededApiPages].some((ap) => !rawApiCache.has(ap));
      loadingPage = true;
      updatePagerButtons();
      if (needNetwork) {
        bodyEl.innerHTML = `<div class="cmh-pvp-empty">正在读取第 ${dp}${hasKnownTotal ? ` / ${totalDisplayPages}` : ''} 页...</div>`;
      }

      try {
        let lastRes = null;
        for (const ap of [...neededApiPages].sort((a, b) => a - b)) {
          const fetched = await ensureRawApiPage(ap);
          if (closed) return;
          if (fetched.res) lastRes = fetched.res;
        }

        const sliceMsgs = [];
        const finalEnd = hasKnownTotal ? Math.min(totalCount, dp * DISPLAY_PAGE_SIZE) : dp * DISPLAY_PAGE_SIZE;
        for (let k = startIdx; k < finalEnd; k++) {
          let item = null;
          if (apiOrder === 'desc' && hasKnownTotal) {
            const descPos = (totalCount - 1) - k;
            if (descPos < 0) continue;
            const ap = Math.floor(descPos / apiPageSize) + 1;
            const off = descPos % apiPageSize;
            item = (rawApiCache.get(ap) || [])[off] || null;
          } else {
            const ap = Math.floor(k / apiPageSize) + 1;
            const off = k % apiPageSize;
            item = (rawApiCache.get(ap) || [])[off] || null;
          }
          if (item) {
            sliceMsgs.push({ ...item, num: k + 1 });
          }
        }

        if (!sliceMsgs.length) {
          hasMoreUnknown = false;
          totalDisplayPages = Math.max(1, Math.min(totalDisplayPages, dp - 1));
          showPortalToast('已经到最后一页了');
          loadingPage = false;
          renderCurrentMessages('keep');
          return;
        }

        if (!hasKnownTotal) {
          totalDisplayPages = Math.max(totalDisplayPages, dp);
          if (sliceMsgs.length < DISPLAY_PAGE_SIZE || lastRes?.explicitHasNext === false) {
            hasMoreUnknown = false;
          } else {
            hasMoreUnknown = true;
          }
        }

        curDisplayPage = dp;
        curMessages = sliceMsgs;
        if (hasKnownTotal && totalCount > 0) {
          metaEl.innerHTML = `${greetingTextClean ? '含开场白 · ' : ''}共 <b>${totalCount}</b> 条（约 <b>${Math.floor(totalCount / 2)}</b> 轮）· 每页 ${DISPLAY_PAGE_SIZE} 条`;
        }
        renderCurrentMessages(scrollPos);
      } catch (err) {
        if (!closed) {
          bodyEl.innerHTML = `<div class="cmh-pvp-empty" style="color:#C25567;">读取第 ${dp} 页失败：${escHtml(err?.message || err)}</div>`;
        }
      } finally {
        loadingPage = false;
        if (!closed) updatePagerButtons();
      }
    };

    btnHideTags.onclick = () => {
      hideTags = !hideTags;
      btnHideTags.textContent = hideTags ? '隐藏标签 ✓' : '显示原标签';
      btnHideTags.classList.toggle('active', hideTags);
      btnHideTags.classList.toggle('secondary', !hideTags);
      renderCurrentMessages('keep');
    };

    pageIndEl.onclick = () => {
      if (loadingPage || totalDisplayPages <= 1) return;
      const input = W.prompt(`请输入要跳转的页码（1 ~ ${totalDisplayPages}）：`, String(curDisplayPage));
      if (input === null) return;
      const target = Math.floor(Number(input));
      if (!Number.isFinite(target) || target < 1 || target > totalDisplayPages) {
        showPortalToast(`请输入 1 ~ ${totalDisplayPages} 之间的页码`);
        return;
      }
      void loadDisplayPage(target, 'top');
    };

    btnOpenTab.onclick = () => {
      const initMsgs = getVisibleDisplayMessages();
      if (!initMsgs.length) return;

      const tabWin = W.open('', '_blank');
      if (!tabWin) {
        showPortalToast('新标签页被浏览器拦截，请允许弹窗后重试');
        return;
      }

      const shellHtml = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escHtml(roleName)} · ${escHtml(label)}（阅读模式）</title>
<style>
*{box-sizing:border-box;}
body{margin:0;background:#F6F3EE;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;color:#3D3532;min-height:100vh;}
button,input{font-family:inherit;}
.wrap{max-width:860px;margin:0 auto;padding:0 16px 96px;}
.hd{position:sticky;top:0;z-index:20;background:rgba(255,253,250,0.97);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid #E4ECF5;border-top:0;border-radius:0 0 18px 18px;padding:calc(12px + env(safe-area-inset-top, 0px)) 15px 12px;margin-bottom:16px;box-shadow:0 8px 24px rgba(84,102,126,0.10);display:flex;flex-direction:column;gap:8px;}
.hd-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}
.hd h1{margin:0;font-size:16px;font-weight:800;color:#3E3431;word-break:break-word;}
.hd-meta{font-size:12px;color:#6E7D90;}
.tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
.pill{display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:4px 11px;border-radius:999px;background:#EDF3FA;border:1px solid #C8D9EE;color:#5077A6;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;transition:all .14s;}
.pill:hover:not(:disabled){background:#84A9D6;color:#fff;border-color:transparent;}
.pill.sec{background:#FAF8F6;color:#766E6B;border-color:#DFDBD6;}
.pill.sec:hover:not(:disabled){background:#EDF3FA;color:#5077A6;border-color:#C2D5EC;}
.pill.act{background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#fff;border-color:transparent;}
.pill.dng{background:#FDF2F4;color:#B85265;border-color:#EBC0C8;}
.pill.dng:hover:not(:disabled){background:#D47888;color:#fff;border-color:transparent;}
.pill:disabled{opacity:.45;cursor:not-allowed;}
.search-row{display:flex;align-items:center;gap:8px;}
.search-inp{flex:1;min-width:0;padding:7px 13px;border-radius:999px;border:1px solid #D2E0EF;background:#fff;color:#3D3532;font-size:13px;outline:none;}
.search-inp:focus{border-color:#8EB3DD;box-shadow:0 0 0 3px rgba(132,169,214,0.2);}
.tap-hint{padding:7px 11px;border-radius:11px;background:#EAF2FC;border:1px dashed #8EB3DD;font-size:12px;color:#456D9E;font-weight:650;}
.list{display:flex;flex-direction:column;gap:14px;}
.list.tap-mode{user-select:none;-webkit-user-select:none;}
.m{display:flex;flex-direction:column;max-width:92%;}
.m.user{align-self:flex-end;align-items:flex-end;}
.m.assistant{align-self:flex-start;align-items:flex-start;}
.m.system{align-self:center;align-items:center;max-width:94%;}
.meta{font-size:11.5px;color:#948B86;margin-bottom:4px;padding:0 4px;display:flex;align-items:center;gap:6px;}
.m.user .meta{flex-direction:row-reverse;}
.who{font-weight:800;color:#5479A8;font-size:12.5px;}
.gtag{background:#E7F0FA;color:#4A74A8;border-radius:999px;padding:0 7px;font-size:10.5px;font-weight:750;}
.bwrap{display:flex;align-items:flex-end;gap:6px;max-width:100%;}
.m.user .bwrap{flex-direction:row-reverse;}
.b{flex:0 1 auto;min-width:0;padding:13px 16px;border-radius:16px;font-size:15px;line-height:1.86;letter-spacing:0.02em;white-space:pre-wrap;word-break:break-word;box-shadow:0 2px 6px rgba(84,72,64,0.06);user-select:text;-webkit-user-select:text;}
.m.assistant .b{background:#FFFFFF;border:1px solid #DCE2EC;border-top-left-radius:5px;}
.m.user .b{background:linear-gradient(135deg,#E8F2FC,#DCEAF9);border:1px solid #B2CCEA;border-top-right-radius:5px;color:#2F3C4D;}
.m.system .b{background:#F1F4F8;border:1px dashed #CBD7E6;font-size:13px;color:#766E6B;text-align:center;}
.bhide{width:26px;height:26px;padding:0;flex:0 0 26px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid #D2DFEE;background:rgba(255,255,255,0.86);color:#8A98A8;cursor:pointer;user-select:none;-webkit-user-select:none;opacity:.8;transition:all .15s;}
.bhide svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}
.bhide:hover{opacity:1;background:#FDECEF;border-color:#E7B3BD;color:#B85265;}
.bhide.rst{background:#EDF3FA;border-color:#B4CCE8;color:#4E76A8;opacity:.96;}
.bhide.rst:hover{background:#84A9D6;border-color:transparent;color:#fff;}
.fld{margin:4px 0;border-radius:10px;background:#F4F7FB;border:1px solid #C4D6EC;overflow:hidden;transition:box-shadow .4s,border-color .4s;}
.fld+.fld{margin-top:4px;}
.fld.just-folded{border-color:#7EA5D5;box-shadow:0 0 0 3px rgba(126,165,213,0.34);}
.fld-s{padding:6px 11px;font-size:13.5px;font-weight:750;line-height:1.45;color:#4A71A3;cursor:pointer;list-style:none;display:flex;align-items:center;gap:6px;user-select:none;-webkit-user-select:none;}
.fld-s::-webkit-details-marker{display:none;}
.fld-s::before{content:'▸';font-size:12px;color:#6B93C4;transition:transform .15s;display:inline-block;}
.fld[open]>.fld-s::before{transform:rotate(90deg);}
.fld[open]>.fld-s{border-bottom:1px dashed #C4D6EC;background:rgba(235,242,250,0.72);}
.fld-b{padding:9px 12px;font-size:14px;line-height:1.76;color:#524946;white-space:pre-wrap;word-break:break-word;user-select:text;-webkit-user-select:text;}
.para{display:block;padding:5px 8px;margin:4px 0;border-radius:9px;border:1px dashed rgba(132,169,214,0.7);background:rgba(240,246,253,0.58);cursor:pointer;user-select:none;-webkit-user-select:none;}
.para:hover{background:#FDECEF;border-color:#D47888;color:#8F3E4E;}
.mark{background:#FCE598;color:#3E3431;border-radius:3px;padding:0 2px;}
.empty{text-align:center;padding:36px 14px;color:#9C9694;font-size:13px;line-height:1.7;}
.foot-note{margin-top:18px;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,0.72);border:1px solid #E4ECF5;font-size:11.5px;color:#7D8A99;text-align:center;line-height:1.55;}
.selbar{position:fixed;left:50%;bottom:66px;transform:translateX(-50%);z-index:40;max-width:calc(100vw - 20px);display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:16px;background:linear-gradient(135deg,rgba(72,60,56,0.96),rgba(92,126,168,0.96));color:#fff;font-size:12.5px;font-weight:700;box-shadow:0 10px 28px rgba(48,62,82,0.28);}
.selbar[hidden]{display:none!important;}
.sel-info{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1 1 auto;}
.sel-btns{display:flex;align-items:center;gap:6px;flex:0 0 auto;}
.pager{position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom, 0px));transform:translateX(-50%);z-index:30;max-width:calc(100vw - 16px);background:rgba(255,253,250,0.95);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid #DCE6F2;border-radius:999px;padding:6px 10px;box-shadow:0 8px 24px rgba(84,102,126,0.16);display:flex;align-items:center;gap:5px;white-space:nowrap;}
@media (max-width:640px){
  .wrap{padding:0 10px 104px;}
  .hd{padding:calc(10px + env(safe-area-inset-top, 0px)) 12px 10px;border-radius:0 0 16px 16px;}
  .b{padding:11px 13px;font-size:14.5px;}
  .selbar{width:calc(100vw - 20px);bottom:calc(62px + env(safe-area-inset-bottom, 0px));flex-direction:column;align-items:stretch;gap:7px;padding:9px 12px;border-radius:16px;}
  .sel-info{text-align:center;font-size:12px;}
  .sel-btns{width:100%;justify-content:center;}
  .sel-btns .pill{flex:1;padding:6px 8px;font-size:12px;}
  .pager .pill{padding:4px 8px;font-size:11.5px;}
}
.toast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:60;padding:8px 16px;border-radius:999px;background:rgba(70,58,54,0.92);color:#fff;font-size:12.5px;font-weight:650;pointer-events:none;opacity:0;transition:opacity .2s;}
.toast.show{opacity:1;}
.mask{position:fixed;inset:0;z-index:50;background:rgba(62,52,49,0.32);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;}
.dlg{width:min(540px,100%);max-height:86vh;display:flex;flex-direction:column;gap:9px;padding:15px;border-radius:20px;background:linear-gradient(175deg,#EAF1FA,#FAF8F5);border:1.5px solid #fff;box-shadow:0 20px 50px rgba(72,92,118,0.28);}
.dlg-hd{display:flex;align-items:center;justify-content:space-between;font-weight:800;font-size:14.5px;color:#3E3431;}
.hm-list{overflow-y:auto;max-height:50vh;display:flex;flex-direction:column;gap:7px;}
.hm-item{padding:9px 11px;border-radius:12px;background:#fff;border:1px solid #D6E2F0;display:flex;flex-direction:column;gap:5px;font-size:12px;}
.hm-snip{background:#F6F8FB;border-radius:8px;padding:6px 8px;color:#766E6B;font-size:11.5px;line-height:1.5;max-height:74px;overflow:hidden;white-space:pre-wrap;word-break:break-word;}
</style></head><body>
<div class="wrap">
  <div class="hd">
    <div class="hd-top">
      <div>
        <h1>${escHtml(roleName)} · ${escHtml(label)}</h1>
        <div class="hd-meta" id="tb-meta"></div>
      </div>
      <div class="tools">
        <button type="button" class="pill ${hideTags ? 'act' : 'sec'}" id="tb-hide-tags">${hideTags ? '隐藏标签 ✓' : '显示原标签'}</button>
        <button type="button" class="pill sec" id="tb-tap-hide">点段隐藏</button>
        <button type="button" class="pill sec" id="tb-mgr">隐藏/折叠 (0)</button>
        <button type="button" class="pill sec" id="tb-export">导出</button>
      </div>
    </div>
    <div class="tap-hint" id="tb-tap-hint" style="display:none;">点段隐藏已开启：轻点任意虚线框段落即可直接隐藏并同步保存；再次点击「点段隐藏 ✓」退出。</div>
    <div class="search-row">
      <input type="search" class="search-inp" id="tb-search" placeholder="在本页内容中搜索关键词高亮..." value="${escHtml(searchKw)}">
      <span id="tb-hit" style="font-size:12px;color:#766E6B;white-space:nowrap;"></span>
    </div>
  </div>
  <div class="list" id="tb-list"></div>
  <div class="foot-note">提示：可手动隐藏代码或不需要的指令后再导出纯净版；折叠仅方便阅读收纳，导出时仍完整保留。</div>
</div>
<div class="selbar" id="tb-selbar" hidden>
  <span class="sel-info" id="tb-sel-info">已选中文字</span>
  <div class="sel-btns">
    <button type="button" class="pill act" id="tb-sel-fold">📂 折叠</button>
    <button type="button" class="pill dng" id="tb-sel-hide">🙈 隐藏</button>
    <button type="button" class="pill sec" id="tb-sel-cancel">取消</button>
  </div>
</div>
<div class="pager">
  <button type="button" class="pill sec" id="tb-first">开头</button>
  <button type="button" class="pill sec" id="tb-prev">上一页</button>
  <button type="button" class="pill" id="tb-page" title="点击输入页码跳转">第 - / - 页</button>
  <button type="button" class="pill sec" id="tb-next">下一页</button>
  <button type="button" class="pill sec" id="tb-last">最新</button>
</div>
<div class="toast" id="tb-toast"></div>
</body></html>`;

      tabWin.document.open();
      tabWin.document.write(shellHtml);
      tabWin.document.close();

      const tDoc = tabWin.document;
      const tList = tDoc.getElementById('tb-list');
      const tMeta = tDoc.getElementById('tb-meta');
      const tHideBtn = tDoc.getElementById('tb-hide-tags');
      const tTapBtn = tDoc.getElementById('tb-tap-hide');
      const tTapHint = tDoc.getElementById('tb-tap-hint');
      const tMgrBtn = tDoc.getElementById('tb-mgr');
      const tExportBtn = tDoc.getElementById('tb-export');
      const tSearch = tDoc.getElementById('tb-search');
      const tHit = tDoc.getElementById('tb-hit');
      const tSelBar = tDoc.getElementById('tb-selbar');
      const tSelInfo = tDoc.getElementById('tb-sel-info');
      const tSelFold = tDoc.getElementById('tb-sel-fold');
      const tSelHide = tDoc.getElementById('tb-sel-hide');
      const tSelCancel = tDoc.getElementById('tb-sel-cancel');
      const tFirst = tDoc.getElementById('tb-first');
      const tPrev = tDoc.getElementById('tb-prev');
      const tPage = tDoc.getElementById('tb-page');
      const tNext = tDoc.getElementById('tb-next');
      const tLast = tDoc.getElementById('tb-last');
      const tToast = tDoc.getElementById('tb-toast');

      let tHideTags = hideTags;
      let tTapMode = false;
      let tSearchKw = searchKw;
      let tPageNum = curDisplayPage;
      let tMessages = curMessages.slice();
      let tLoading = false;
      let tPendingSel = null;
      let tRenderedParas = [];
      let tToastTimer = 0;
      let tSelTimer = 0;

      const showTabToast = (msg) => {
        if (!tToast || tabWin.closed) return;
        tToast.textContent = String(msg || '');
        tToast.classList.add('show');
        clearTimeout(tToastTimer);
        tToastTimer = setTimeout(() => { if (!tabWin.closed) tToast.classList.remove('show'); }, 2600);
      };

      const syncBackToOpener = () => {
        if (!closed) {
          updateHiddenMgrBtn();
          renderCurrentMessages('keep');
        }
      };

      const hideTabSelBar = () => {
        tPendingSel = null;
        if (tSelBar) tSelBar.hidden = true;
      };

      const updateTabMgrBtn = () => {
        const n = getPreviewHiddenList(scopeKey).length;
        tMgrBtn.textContent = `隐藏/折叠 (${n})`;
        tMgrBtn.className = n ? 'pill' : 'pill sec';
      };

      const formatTabMsg = (m) => {
        const baseText = formatPreviewDisplayText(m.text, tHideTags, false);
        const hid = applyPreviewHiddenToMessage(scopeKey, m.msgKey, baseText);
        if (hid.text) return { text: hid.text, isPlaceholder: false, isHiddenAll: false, rawBase: baseText };
        if (hid.hiddenApplied > 0) return { text: '（该条消息内容已手动隐藏，点击气泡旁恢复按钮或顶部「隐藏/折叠」可恢复）', isPlaceholder: true, isHiddenAll: true, rawBase: baseText };
        return { text: '（该条消息仅包含已隐藏的标签内容，关闭「隐藏标签」可查看原文）', isPlaceholder: true, isHiddenAll: false, rawBase: baseText };
      };

      const getTabVisibleMsgs = () => {
        const list = [];
        if (tPageNum === 1 && greetingTextClean) {
          if (!tMessages.length || !isGreetingDuplicatedWithFirst(greetingTextClean, tMessages[0])) {
            list.push({
              isGreeting: true,
              msgKey: 'greeting',
              dialogsId: '',
              num: 0,
              role: 'assistant',
              time: '',
              ts: 0,
              text: greetingTextClean,
            });
          }
        }
        for (const m of tMessages) {
          list.push({ ...m, msgKey: m.msgKey || buildDialogMsgKey(m, m.num) });
        }
        return list;
      };

      const updateTabPager = () => {
        if (tabWin.closed) return;
        const canNext = tPageNum < totalDisplayPages || (apiOrder === 'asc' && hasMoreUnknown);
        const canPrev = tPageNum > 1;
        tPage.textContent = hasKnownTotal
          ? `第 ${tPageNum} / ${totalDisplayPages} 页`
          : `第 ${tPageNum} 页${hasMoreUnknown ? '（可翻下页）' : ` / 共 ${totalDisplayPages} 页`}`;
        tPage.disabled = tLoading || (!hasKnownTotal && totalDisplayPages <= 1);
        tFirst.disabled = tLoading || tPageNum <= 1;
        tPrev.disabled = tLoading || !canPrev;
        tNext.disabled = tLoading || !canNext;
        tLast.disabled = tLoading || !hasKnownTotal || tPageNum >= totalDisplayPages;
        tMeta.textContent = hasKnownTotal
          ? `当前为阅读模式 · 支持划选隐藏/折叠或「点段隐藏」，导出可选原版或清理后纯净版 · 第 ${tPageNum} / ${totalDisplayPages} 页（共 ${totalCount} 条）`
          : `当前为阅读模式 · 支持划选隐藏/折叠或「点段隐藏」，导出可选原版或清理后纯净版 · 第 ${tPageNum} 页`;
      };

      const highlightTabHtml = (text, kw) => {
        const res = highlightHtml(text, kw);
        return { html: res.html.replace(/class="cmh-pvp-mark"/g, 'class="mark"'), hits: res.hits };
      };

      const renderTabMessages = (scrollPos = 'top') => {
        if (tabWin.closed) return;
        const prevY = tabWin.scrollY;
        hideTabSelBar();
        tRenderedParas = [];
        updateTabMgrBtn();
        const displayMsgs = getTabVisibleMsgs();
        if (!displayMsgs.length) {
          tList.innerHTML = '<div class="empty">本页暂无消息记录。</div>';
          tHit.textContent = '';
          updateTabPager();
          return;
        }

        let totalHits = 0;
        tList.innerHTML = displayMsgs.map((m) => {
          const cls = m.role === 'user' ? 'user' : m.role === 'system' ? 'system' : 'assistant';
          const who = m.role === 'user' ? '我' : m.role === 'system' ? '系统' : roleName;
          const tPart = m.time ? formatDateTimeShort(m.time) : '';
          const msgLabel = m.isGreeting ? '开场白' : `#${m.num}`;
          const formatted = formatTabMsg(m);

          let inner = '';
          if (formatted.isPlaceholder) {
            const r = highlightTabHtml(formatted.text, tSearchKw);
            totalHits += r.hits;
            inner = r.html;
          } else {
            const segs = buildFoldedSegmentsForMessage(scopeKey, m.msgKey, formatted.text);
            inner = segs.map((seg) => {
              if (seg.type === 'fold') {
                const tr = highlightTabHtml(seg.title, tSearchKw);
                const br = highlightTabHtml(seg.body, tSearchKw);
                totalHits += tr.hits + br.hits;
                const autoOpen = Boolean(tSearchKw.trim() && br.hits > 0);
                return `<details class="fld" data-fold-id="${escHtml(seg.id || '')}"${autoOpen ? ' open' : ''}><summary class="fld-s">${tr.html}</summary><div class="fld-b">${br.html}</div></details>`;
              }
              if (tTapMode) {
                const paras = seg.text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
                return paras.map((paraText) => {
                  const pIdx = tRenderedParas.length;
                  tRenderedParas.push({ msgKey: m.msgKey, msgLabel, text: paraText });
                  const pr = highlightTabHtml(paraText, tSearchKw);
                  totalHits += pr.hits;
                  return `<div class="para" data-t-para="${pIdx}" title="轻点隐藏此段">${pr.html}</div>`;
                }).join('');
              }
              const sr = highlightTabHtml(seg.text, tSearchKw);
              totalHits += sr.hits;
              return sr.html;
            }).join('');
          }

          const hideBtnHtml = cls !== 'system'
            ? `<button type="button" class="bhide${formatted.isHiddenAll ? ' rst' : ''}" data-t-whole="${escHtml(m.msgKey)}" data-t-label="${escHtml(msgLabel)}" data-t-hidden="${formatted.isHiddenAll ? '1' : '0'}" title="${formatted.isHiddenAll ? '恢复整条气泡显示' : '一键隐藏整条气泡'}">${formatted.isHiddenAll ? ico('eye') : ico('eyeOff')}</button>`
            : '';
          return `<div class="m ${cls}"><div class="meta"><span class="who">${escHtml(who)}</span>${m.isGreeting ? '<span class="gtag">开场白</span>' : `<span>#${m.num}</span>`}${tPart ? `<span>${escHtml(tPart)}</span>` : ''}</div><div class="bwrap"><div class="b" data-msg-key="${escHtml(m.msgKey)}" data-msg-label="${escHtml(msgLabel)}">${inner}</div>${hideBtnHtml}</div></div>`;
        }).join('');

        tHit.textContent = tSearchKw.trim() ? `命中 ${totalHits} 处` : '';
        updateTabPager();

        const captureTabBubbleAnchor = (msgKey) => {
          try {
            const b = [...tList.querySelectorAll('.b')].find((el) => el.dataset.msgKey === msgKey);
            if (!b) return 'keep';
            return { anchorMsgKey: msgKey, anchorTop: b.getBoundingClientRect().top };
          } catch (_) { return 'keep'; }
        };

        const tMsgMap = new Map(displayMsgs.map((x) => [x.msgKey, x]));
        tList.querySelectorAll('[data-t-whole]').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const mKey = btn.dataset.tWhole || '';
            const mLabel = btn.dataset.tLabel || '';
            const isHiddenNow = btn.dataset.tHidden === '1';
            const anchorOpt = captureTabBubbleAnchor(mKey);
            if (isHiddenNow) {
              if (restorePreviewMessageHiddenAll(scopeKey, mKey)) {
                renderTabMessages(anchorOpt);
                syncBackToOpener();
                showTabToast(`已恢复 ${mLabel} 的完整显示`);
              }
            } else {
              const rawObj = tMsgMap.get(mKey);
              const rawPreview = rawObj ? formatPreviewDisplayText(rawObj.text, tHideTags, false) : '';
              if (addPreviewWholeMessageHide(scopeKey, mKey, mLabel, rawPreview)) {
                renderTabMessages(anchorOpt);
                syncBackToOpener();
                showTabToast(`已隐藏整条 ${mLabel}（点击气泡旁眼睛可恢复）`);
                checkPreviewCacheWarning();
              }
            }
          };
        });

        if (tTapMode) {
          tList.querySelectorAll('[data-t-para]').forEach((el) => {
            el.onclick = () => {
              const info = tRenderedParas[Number(el.dataset.tPara)];
              if (!info) return;
              const anchorOpt = captureTabBubbleAnchor(info.msgKey);
              if (addPreviewHiddenSnippet(scopeKey, info.msgKey, info.msgLabel, info.text)) {
                renderTabMessages(anchorOpt);
                syncBackToOpener();
                showTabToast(`已隐藏 ${info.msgLabel} 中该段`);
                checkPreviewCacheWarning();
              }
            };
          });
        }

        if (scrollPos && typeof scrollPos === 'object') {
          if (scrollPos.foldId) {
            const fEl = [...tList.querySelectorAll('.fld')].find((el) => el.dataset.foldId === scrollPos.foldId);
            if (fEl) {
              fEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
              fEl.classList.add('just-folded');
              setTimeout(() => { if (!tabWin.closed) fEl.classList.remove('just-folded'); }, 1600);
              return;
            }
          }
          if (scrollPos.anchorMsgKey) {
            const bEl = [...tList.querySelectorAll('.b')].find((el) => el.dataset.msgKey === scrollPos.anchorMsgKey);
            if (bEl) {
              if (Number.isFinite(scrollPos.anchorTop)) {
                const curTop = bEl.getBoundingClientRect().top;
                tabWin.scrollTo({ top: Math.max(0, tabWin.scrollY + (curTop - scrollPos.anchorTop)) });
              } else {
                bEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
              return;
            }
          }
          tabWin.scrollTo({ top: prevY });
        } else if (tSearchKw.trim() && totalHits > 0) {
          tList.querySelector('.mark')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (scrollPos === 'top') {
          tabWin.scrollTo({ top: 0 });
        } else if (scrollPos === 'bottom') {
          tabWin.scrollTo({ top: tDoc.documentElement.scrollHeight });
        } else if (scrollPos === 'keep') {
          tabWin.scrollTo({ top: prevY });
        }
      };

      const loadTabDisplayPage = async (targetPage, scrollPos = 'top') => {
        if (tLoading || !fetcher || tabWin.closed) return;
        let dp = Number(targetPage) || 1;
        if (hasKnownTotal) dp = Math.max(1, Math.min(totalDisplayPages, dp));
        else dp = Math.max(1, dp);

        const startIdx = (dp - 1) * DISPLAY_PAGE_SIZE;
        const endIdx = hasKnownTotal ? Math.min(totalCount, dp * DISPLAY_PAGE_SIZE) : dp * DISPLAY_PAGE_SIZE;
        const neededApiPages = new Set();
        for (let k = startIdx; k < endIdx; k++) {
          if (apiOrder === 'desc' && hasKnownTotal) {
            const descPos = (totalCount - 1) - k;
            if (descPos >= 0) neededApiPages.add(Math.floor(descPos / apiPageSize) + 1);
          } else {
            neededApiPages.add(Math.floor(k / apiPageSize) + 1);
          }
        }

        const needNet = [...neededApiPages].some((ap) => !rawApiCache.has(ap));
        tLoading = true;
        updateTabPager();
        if (needNet) tList.innerHTML = `<div class="empty">正在读取第 ${dp}${hasKnownTotal ? ` / ${totalDisplayPages}` : ''} 页...</div>`;

        try {
          let lastRes = null;
          for (const ap of [...neededApiPages].sort((a, b) => a - b)) {
            const fetched = await ensureRawApiPage(ap);
            if (tabWin.closed) return;
            if (fetched.res) lastRes = fetched.res;
          }
          const sliceMsgs = [];
          const finalEnd = hasKnownTotal ? Math.min(totalCount, dp * DISPLAY_PAGE_SIZE) : dp * DISPLAY_PAGE_SIZE;
          for (let k = startIdx; k < finalEnd; k++) {
            let item = null;
            if (apiOrder === 'desc' && hasKnownTotal) {
              const descPos = (totalCount - 1) - k;
              if (descPos < 0) continue;
              item = (rawApiCache.get(Math.floor(descPos / apiPageSize) + 1) || [])[descPos % apiPageSize] || null;
            } else {
              item = (rawApiCache.get(Math.floor(k / apiPageSize) + 1) || [])[k % apiPageSize] || null;
            }
            if (item) sliceMsgs.push({ ...item, num: k + 1 });
          }
          if (!sliceMsgs.length) {
            hasMoreUnknown = false;
            totalDisplayPages = Math.max(1, Math.min(totalDisplayPages, dp - 1));
            showTabToast('已经到最后一页了');
            tLoading = false;
            renderTabMessages('keep');
            return;
          }
          if (!hasKnownTotal) {
            totalDisplayPages = Math.max(totalDisplayPages, dp);
            hasMoreUnknown = !(sliceMsgs.length < DISPLAY_PAGE_SIZE || lastRes?.explicitHasNext === false);
          }
          tPageNum = dp;
          tMessages = sliceMsgs;
          renderTabMessages(scrollPos);
        } catch (err) {
          if (!tabWin.closed) tList.innerHTML = `<div class="empty" style="color:#C25567;">读取失败：${escHtml(err?.message || err)}</div>`;
        } finally {
          tLoading = false;
          if (!tabWin.closed) updateTabPager();
        }
      };

      const findTabBubble = (node) => {
        let cur = node && node.nodeType === 3 ? node.parentElement : node;
        while (cur && cur !== tList && cur !== tDoc.body) {
          if (cur.classList && cur.classList.contains('b')) return cur;
          cur = cur.parentElement;
        }
        return null;
      };

      const getTabSelection = () => {
        try { return tabWin.getSelection?.() || tDoc.getSelection?.() || null; } catch (_) { return null; }
      };

      const checkTabSelection = () => {
        if (tabWin.closed || tTapMode) return;
        const sel = getTabSelection();
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
        const b1 = findTabBubble(sel.anchorNode);
        const b2 = findTabBubble(sel.focusNode);
        if (!b1 || b1 !== b2) return;
        const selectedText = String(sel.toString() || '').replace(/\r\n/g, '\n').trim();
        if (!selectedText) return;
        const msgKey = b1.dataset.msgKey || '';
        const msgLabel = b1.dataset.msgLabel || '';
        if (!msgKey) return;
        tPendingSel = { msgKey, msgLabel, text: selectedText };
        tSelInfo.textContent = `已选中 ${msgLabel} · ${selectedText.length} 字`;
        tSelBar.hidden = false;
      };

      tDoc.addEventListener('selectionchange', () => {
        if (tabWin.closed || tTapMode) return;
        clearTimeout(tSelTimer);
        tSelTimer = setTimeout(() => {
          const sel = getTabSelection();
          if (!sel || sel.isCollapsed || !String(sel.toString() || '').trim()) return;
          checkTabSelection();
        }, 100);
      });
      tList.addEventListener('mouseup', () => setTimeout(checkTabSelection, 30));
      tList.addEventListener('touchend', () => setTimeout(checkTabSelection, 160));

      tSelFold.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
      tSelFold.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
      tSelFold.onclick = () => {
        if (!tPendingSel) return;
        const { msgKey, msgLabel, text } = tPendingSel;
        const res = addPreviewFoldSnippet(scopeKey, msgKey, msgLabel, text);
        if (!res.ok) {
          showTabToast(res.reason === 'single-line' ? '请至少选中两行内容（第一行作标题，其余行将折叠）' : '该片段已设置折叠');
          return;
        }
        try { tabWin.getSelection()?.removeAllRanges?.(); } catch (_) {}
        hideTabSelBar();
        renderTabMessages({ foldId: res.id, anchorMsgKey: msgKey });
        syncBackToOpener();
        showTabToast(`已折叠 ${msgLabel} 中的选中内容`);
        checkPreviewCacheWarning();
      };

      tSelHide.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
      tSelHide.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
      tSelHide.onclick = () => {
        if (!tPendingSel) return;
        const { msgKey, msgLabel, text } = tPendingSel;
        let anchorOpt = 'keep';
        try {
          const b = [...tList.querySelectorAll('.b')].find((el) => el.dataset.msgKey === msgKey);
          if (b) anchorOpt = { anchorMsgKey: msgKey, anchorTop: b.getBoundingClientRect().top };
        } catch (_) {}
        const ok = addPreviewHiddenSnippet(scopeKey, msgKey, msgLabel, text);
        try { tabWin.getSelection()?.removeAllRanges?.(); } catch (_) {}
        hideTabSelBar();
        if (ok) {
          renderTabMessages(anchorOpt);
          syncBackToOpener();
          showTabToast(`已隐藏 ${msgLabel} 中的选中片段`);
          checkPreviewCacheWarning();
        } else {
          showTabToast('该片段已在隐藏列表中');
        }
      };

      tSelCancel.onclick = () => {
        try { tabWin.getSelection()?.removeAllRanges?.(); } catch (_) {}
        hideTabSelBar();
      };

      tHideBtn.onclick = () => {
        tHideTags = !tHideTags;
        tHideBtn.textContent = tHideTags ? '隐藏标签 ✓' : '显示原标签';
        tHideBtn.className = tHideTags ? 'pill act' : 'pill sec';
        renderTabMessages('keep');
      };

      tTapBtn.onclick = () => {
        tTapMode = !tTapMode;
        tTapBtn.textContent = tTapMode ? '点段隐藏 ✓' : '点段隐藏';
        tTapBtn.className = tTapMode ? 'pill act' : 'pill sec';
        tTapHint.style.display = tTapMode ? 'block' : 'none';
        tList.classList.toggle('tap-mode', tTapMode);
        if (tTapMode) {
          try { tabWin.getSelection()?.removeAllRanges?.(); } catch (_) {}
          hideTabSelBar();
        }
        renderTabMessages('keep');
      };

      // 新页内的隐藏与折叠管理弹窗
      tMgrBtn.onclick = () => {
        tDoc.querySelector('.mask.hm-mask')?.remove();
        const hmMask = tDoc.createElement('div');
        hmMask.className = 'mask hm-mask';
        tDoc.body.appendChild(hmMask);

        const initList = getPreviewHiddenList(scopeKey);
        const initHideN = initList.filter((x) => (x.mode || 'hide') !== 'fold').length;
        const initFoldN = initList.filter((x) => x.mode === 'fold').length;
        let activeTab = (initHideN === 0 && initFoldN > 0) ? 'fold' : 'hide';

        const renderHm = () => {
          const allList = getPreviewHiddenList(scopeKey);
          const hideList = allList.filter((x) => (x.mode || 'hide') !== 'fold');
          const foldList = allList.filter((x) => x.mode === 'fold');
          const shownList = activeTab === 'fold' ? foldList : hideList;
          const cacheStats = getPreviewCacheStats();
          const isFoldTab = activeTab === 'fold';

          hmMask.innerHTML = `
            <div class="dlg">
              <div class="dlg-hd">
                <span>隐藏与折叠管理 (${allList.length})</span>
                <button type="button" class="pill sec" data-hm-close>关闭</button>
              </div>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
                <button type="button" class="pill ${!isFoldTab ? 'act' : 'sec'}" data-hm-tab="hide">已隐藏 (${hideList.length})</button>
                <button type="button" class="pill ${isFoldTab ? 'act' : 'sec'}" data-hm-tab="fold">已折叠 (${foldList.length})</button>
              </div>
              <div style="font-size:11px;color:#677A8F;background:rgba(255,255,255,0.75);padding:7px 10px;border-radius:10px;border:1px solid #D6E2F0;line-height:1.5;">
                修改与主页面实时同步（全账号共 ${cacheStats.totalEntries} 条 / 约 ${cacheStats.kb} KB）；如需保留纯净版请及时导出。
              </div>
              <div class="hm-list">
                ${shownList.length ? shownList.slice().reverse().map((item) => {
                  const isFold = item.mode === 'fold';
                  const charLen = Number(item.textLen || item.text?.length || 0);
                  const snip = isFold ? `标题：${item.title || item.preview || ''}` : `${item.wholeMsg ? '【整条气泡】' : ''}${String(item.preview || item.text || '').slice(0, 140)}`;
                  return `<div class="hm-item"><div style="display:flex;align-items:center;justify-content:space-between;gap:6px;"><span style="font-weight:750;color:${isFold ? '#4A71A3' : '#B85265'};">${escHtml(item.msgLabel || item.msgKey)} · 约 ${charLen} 字</span><button type="button" class="pill sec" data-hm-restore="${escHtml(item.id)}">${isFold ? '取消折叠' : '恢复显示'}</button></div><div class="hm-snip">${escHtml(snip)}${snip.length >= 140 ? '…' : ''}</div></div>`;
                }).join('') : `<div class="empty" style="padding:20px 10px;">当前对话还没有${isFoldTab ? '已折叠' : '已隐藏'}的内容。</div>`}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <div>${shownList.length ? `<button type="button" class="pill dng" id="hm-t-clear">${isFoldTab ? '清空本页折叠' : '恢复本页隐藏'}</button>` : ''}</div>
                <button type="button" class="pill act" data-hm-close>完成</button>
              </div>
            </div>`;
          hmMask.querySelectorAll('[data-hm-close]').forEach((b) => { b.onclick = () => hmMask.remove(); });
          hmMask.querySelectorAll('[data-hm-tab]').forEach((b) => { b.onclick = () => { activeTab = b.dataset.hmTab; renderHm(); }; });
          hmMask.querySelectorAll('[data-hm-restore]').forEach((b) => {
            b.onclick = () => {
              removePreviewHiddenSnippet(scopeKey, b.dataset.hmRestore);
              renderTabMessages('keep');
              syncBackToOpener();
              renderHm();
              showTabToast(isFoldTab ? '已取消该段折叠' : '已恢复该片段显示');
            };
          });
          hmMask.querySelector('#hm-t-clear')?.addEventListener('click', () => {
            if (!tabWin.confirm(isFoldTab ? '确认清空当前对话全部已折叠的内容吗？' : '确认恢复当前对话全部已隐藏的内容吗？')) return;
            clearPreviewHiddenForScopeByMode(scopeKey, activeTab);
            renderTabMessages('keep');
            syncBackToOpener();
            renderHm();
            showTabToast(isFoldTab ? '已清空当前对话折叠' : '已恢复当前对话隐藏内容');
          });
        };
        hmMask.addEventListener('click', (e) => { if (e.target === hmMask) hmMask.remove(); });
        renderHm();
      };

      // 新页内导出选择弹窗
      tExportBtn.onclick = () => {
        if (state.archiveExportJob) { showTabToast('当前已有导出任务正在进行'); return; }
        tDoc.querySelector('.mask.exp-mask')?.remove();
        const eMask = tDoc.createElement('div');
        eMask.className = 'mask exp-mask';
        const hidN = getPreviewHiddenList(scopeKey).filter((x) => (x.mode || 'hide') !== 'fold').length;
        eMask.innerHTML = `
          <div class="dlg">
            <div class="dlg-hd">
              <span>导出对话 · ${escHtml(roleName)}</span>
              <button type="button" class="pill sec" data-e-close>关闭</button>
            </div>
            <div style="font-size:12px;color:#677A8F;">来源：<b>${escHtml(label)}</b>（默认 .txt 格式，包含角色开场白）</div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div style="padding:11px;border-radius:13px;background:#fff;border:1px solid #D6E2F0;display:flex;flex-direction:column;gap:6px;">
                <b style="font-size:13px;">1. 原版导出</b>
                <div style="font-size:11.5px;color:#766E6B;">保留全部原始内容，适合完整备份。</div>
                <button type="button" class="pill sec" id="tb-exp-orig">导出原版</button>
              </div>
              <div style="padding:11px;border-radius:13px;background:#fff;border:1px solid #B9D0EA;display:flex;flex-direction:column;gap:6px;">
                <b style="font-size:13px;color:#446D9E;">2. 纯净阅读版</b>
                <div style="font-size:11.5px;color:#766E6B;">去除标签和特殊符号${hidN ? `，剔除 <b style="color:#B85265;">${hidN}</b> 处隐藏` : ''}。</div>
                <button type="button" class="pill act" id="tb-exp-clean">导出纯净阅读版</button>
              </div>
            </div>
          </div>`;
        tDoc.body.appendChild(eMask);
        eMask.addEventListener('click', (e) => { if (e.target === eMask) eMask.remove(); });
        eMask.querySelector('[data-e-close]').onclick = () => eMask.remove();
        eMask.querySelector('#tb-exp-orig').onclick = () => {
          eMask.remove();
          showTabToast('已开始导出原版，请稍候...');
          void exportSessionOrArchiveTxt(role, archive, archiveIdx, 'original');
        };
        eMask.querySelector('#tb-exp-clean').onclick = () => {
          eMask.remove();
          showTabToast('已开始导出纯净阅读版，请稍候...');
          void exportSessionOrArchiveTxt(role, archive, archiveIdx, 'clean');
        };
      };

      let tComp = false;
      tSearch.addEventListener('compositionstart', () => { tComp = true; });
      tSearch.addEventListener('compositionend', () => { tComp = false; tSearchKw = tSearch.value || ''; renderTabMessages('keep'); });
      tSearch.addEventListener('input', () => { if (tComp) return; tSearchKw = tSearch.value || ''; renderTabMessages('keep'); });

      tFirst.onclick = () => void loadTabDisplayPage(1, 'top');
      tPrev.onclick = () => void loadTabDisplayPage(tPageNum - 1, 'top');
      tNext.onclick = () => void loadTabDisplayPage(tPageNum + 1, 'top');
      tLast.onclick = () => void loadTabDisplayPage(totalDisplayPages, 'bottom');
      tPage.onclick = () => {
        if (tLoading || totalDisplayPages <= 1) return;
        const input = tabWin.prompt(`请输入要跳转的页码（1 ~ ${totalDisplayPages}）：`, String(tPageNum));
        if (input === null) return;
        const target = Math.floor(Number(input));
        if (!Number.isFinite(target) || target < 1 || target > totalDisplayPages) {
          showTabToast(`请输入 1 ~ ${totalDisplayPages} 之间的页码`);
          return;
        }
        void loadTabDisplayPage(target, 'top');
      };

      renderTabMessages('top');
    };

    btnFirst.onclick = () => void loadDisplayPage(1, 'top');
    btnPrev.onclick = () => void loadDisplayPage(curDisplayPage - 1, 'top');
    btnNext.onclick = () => void loadDisplayPage(curDisplayPage + 1, 'top');
    btnLast.onclick = () => void loadDisplayPage(totalDisplayPages, 'bottom');

    let pvComp = false;
    searchInput.addEventListener('compositionstart', () => { pvComp = true; });
    searchInput.addEventListener('compositionend', () => { pvComp = false; searchKw = searchInput.value || ''; renderCurrentMessages('keep'); });
    searchInput.addEventListener('input', () => { if (pvComp) return; searchKw = searchInput.value || ''; renderCurrentMessages('keep'); });

    // 初始化首屏数据加载（并发预取角色开场白 greeting）
    loadingPage = true;
    const greetingPromise = fetchRoleGreeting(role).then((rawG) => {
      if (rawG) greetingTextClean = cleanDialogFragment(rawG);
    }).catch(() => {});

    try {
      let firstRes = null;
      let usedOfficial = false;

      if (archive) {
        const aid = getArchiveRecordId(archive);
        if (aid != null) {
          try {
            apiPageSize = 80;
            const r = await requestArchiveExportDialogPage(aid, 1, apiPageSize);
            if (r && r.rows && r.rows.length > 0) {
              firstRes = r;
              usedOfficial = true;
              fetcher = (p, sz) => requestArchiveExportDialogPage(aid, p, sz);
            }
          } catch (_) {}
        }
        if (!firstRes && !closed) {
          const resolved = await resolveBestArchiveSessionId(role, archive, state.archiveMap.get(role.id));
          if (resolved.sessionId) {
            apiPageSize = 50;
            const r = await requestDialogPage(role.id, resolved.sessionId, 1, apiPageSize);
            if (r && r.rows && r.rows.length > 0) {
              firstRes = r;
              fetcher = (p, sz) => requestDialogPage(role.id, resolved.sessionId, p, sz);
            }
          }
        }
      } else {
        const tryLoadMainSid = async (sidToTry) => {
          if (!sidToTry || closed) return false;
          for (const sz of [50, 16]) {
            if (closed) return false;
            try {
              const r = await requestDialogPage(role.id, sidToTry, 1, sz);
              if (r && r.rows && r.rows.length > 0) {
                apiPageSize = sz;
                firstRes = r;
                fetcher = (p, pageSz) => requestDialogPage(role.id, sidToTry, p, pageSz);
                return true;
              }
            } catch (_) {}
          }
          return false;
        };

        const cachedSid = realSessionId(role.lastSessionId) || realSessionId(state.chatMetaMap.get(role.id)?.sessionId);
        let okMain = await tryLoadMainSid(cachedSid);

        if (!okMain && !closed) {
          metaEl.textContent = '正在同步最新会话...';
          const freshSid = await refreshLatestSessionIdForRole(role, 5);
          if (freshSid && freshSid !== cachedSid) {
            okMain = await tryLoadMainSid(freshSid);
          }
        }
      }

      await greetingPromise;
      if (closed) return;

      if (!firstRes || !firstRes.rows.length) {
        if (greetingTextClean) {
          metaEl.textContent = '暂无后续聊天记录（已显示角色开场白）';
          curDisplayPage = 1;
          curMessages = [];
          loadingPage = false;
          renderCurrentMessages('top');
          return;
        }
        metaEl.textContent = '暂无可阅读的对话记录';
        bodyEl.innerHTML = '<div class="cmh-pvp-empty">没有读取到任何聊天消息（可能是空会话或已被平台清理）。</div>';
        loadingPage = false;
        updatePagerButtons();
        return;
      }

      const rawMsgs = parseRowsToMsgs(firstRes.rows);
      apiOrder = detectOrder(rawMsgs, !usedOfficial);
      hasKnownTotal = Boolean(firstRes.hasTotal);
      totalCount = firstRes.hasTotal ? Math.max(firstRes.total, rawMsgs.length) : rawMsgs.length;

      if (archive && firstRes.hasTotal && totalCount > 0) {
        archive.__resolvedTotal = totalCount;
        scheduleSaveCache();
      } else if (!archive && firstRes.hasTotal && totalCount > 0) {
        const prevSt = state.roleStatsMap.get(role.id);
        if (prevSt && !prevSt.error && totalCount > (prevSt.mainTotal || 0)) {
          prevSt.mainTotal = totalCount;
          scheduleSaveCache();
        }
      }

      if (firstRes.hasTotal && firstRes.total > rawMsgs.length && rawMsgs.length > 0 && rawMsgs.length < apiPageSize) {
        apiPageSize = rawMsgs.length;
      }

      rawApiCache.set(1, rawMsgs);
      totalDisplayPages = Math.max(1, Math.ceil(totalCount / DISPLAY_PAGE_SIZE));
      hasMoreUnknown = !hasKnownTotal && (
        firstRes.explicitHasNext === true ||
        (firstRes.explicitHasNext !== false && rawMsgs.length >= Math.min(apiPageSize, 16))
      );

      const roundsEst = Math.floor(totalCount / 2);
      metaEl.innerHTML = hasKnownTotal
        ? `${greetingTextClean ? '含开场白 · ' : ''}共 <b>${totalCount}</b> 条（约 <b>${roundsEst}</b> 轮）· 每页 ${DISPLAY_PAGE_SIZE} 条`
        : `${greetingTextClean ? '含开场白 · ' : ''}当前已缓存 ${rawMsgs.length} 条 · 每页 ${DISPLAY_PAGE_SIZE} 条`;

      loadingPage = false;
      const initialPage = (!archive && hasKnownTotal && apiOrder === 'desc') ? totalDisplayPages : 1;
      await loadDisplayPage(initialPage, initialPage === totalDisplayPages && !archive && apiOrder === 'desc' ? 'bottom' : 'top');
    } catch (err) {
      loadingPage = false;
      if (!closed) {
        metaEl.textContent = '阅读模式加载失败';
        bodyEl.innerHTML = `<div class="cmh-pvp-empty" style="color:#C25567;">读取失败：${escHtml(err?.message || err)}</div>`;
        updatePagerButtons();
      }
    }
  }

  async function openQuickAddToFolderModal(role) {
    if (!role || !role.id) return;
    const old = panel.querySelector('.cmh-modal-mask');
    if (old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'cmh-modal-mask';
    mask.innerHTML = `
      <div class="cmh-modal">
        <div class="cmh-modal-head">
          <span>加入指定收藏夹 · ${escHtml(role.name)}</span>
          <button type="button" class="cmh-close" data-close>✕</button>
        </div>
        <div style="font-size:11px;color:#96908E;">正在读取收藏夹列表...</div>
      </div>
    `;
    panel.appendChild(mask);
    mask.querySelector('[data-close]').onclick = () => mask.remove();
    mask.addEventListener('click', (e) => { if (e.target === mask) mask.remove(); });

    try {
      const folders = await requestFavoriteFolders();
      state.orgFolders = folders;
      const modal = mask.querySelector('.cmh-modal');
      let searchKw = '';
      let selectedFid = '';

      modal.innerHTML = `
        <div class="cmh-modal-head">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">加入指定收藏夹 · ${escHtml(role.name)}</span>
          <button type="button" class="cmh-close" data-close>✕</button>
        </div>
        <div class="cmh-tip-text">仅将此角色加入目标收藏夹，不影响原有收藏。</div>
        <input type="text" class="cmh-input" id="qa-folder-search" autocomplete="off" placeholder="搜索收藏夹名称...">
        <select class="cmh-select" id="qa-folder-select" style="width:100%;"></select>
        <div class="cmh-btn-row" style="justify-content:flex-end;">
          <button type="button" class="cmh-btn" data-close>取消</button>
          <button type="button" class="cmh-btn primary" id="qa-submit" disabled>确认加入</button>
        </div>
      `;
      modal.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => mask.remove(); });
      const sInput = modal.querySelector('#qa-folder-search');
      const selEl = modal.querySelector('#qa-folder-select');
      const submitEl = modal.querySelector('#qa-submit');

      const updateSelectOptions = () => {
        const kw = searchKw.trim().toLocaleLowerCase('zh-CN');
        const list = folders.filter((f) => !kw || String(f.name || '').toLocaleLowerCase('zh-CN').includes(kw));
        selEl.innerHTML = `
          <option value="" ${!selectedFid ? 'selected' : ''}>-- 请选择目标收藏夹（匹配 ${list.length} 个）--</option>
          <option value="__new__" ${selectedFid === '__new__' ? 'selected' : ''}>➕ 新建收藏夹...</option>
          ${list.map((f) => `<option value="${escHtml(f.id)}" ${String(selectedFid) === String(f.id) ? 'selected' : ''}>${escHtml(f.name || '未命名')}（${f.characterCnt || 0} 张）</option>`).join('')}
        `;
        submitEl.disabled = !selectedFid;
      };
      updateSelectOptions();

      let qaComposing = false;
      sInput.addEventListener('compositionstart', () => { qaComposing = true; });
      sInput.addEventListener('compositionend', () => { qaComposing = false; searchKw = sInput.value || ''; updateSelectOptions(); });
      sInput.addEventListener('input', () => { if (qaComposing) return; searchKw = sInput.value || ''; updateSelectOptions(); });
      selEl.onchange = (e) => { selectedFid = e.target.value; submitEl.disabled = !selectedFid; };

      submitEl.onclick = async () => {
          if (!selectedFid) return;
          let fid = selectedFid;
          let fname = '';
          if (selectedFid === '__new__') {
            const input = W.prompt('请输入新收藏夹名称：', getAuthorCleanName(role.authorId, role.authorName) || '新建收藏夹');
            if (input === null) return;
            fname = input.trim();
            if (!fname) { showToast('收藏夹名称不能为空', 'warn'); return; }
          } else {
            const found = folders.find((x) => String(x.id) === String(fid));
            fname = found ? found.name : `收藏夹 ${fid}`;
          }
          const btn = modal.querySelector('#qa-submit');
          btn.disabled = true;
          btn.textContent = '处理中...';
          try {
            if (!(role.favoriteKnown && role.isFav)) {
              await requestFollowCharacter(role.id, true);
              role.isFav = true;
              role.favoriteKnown = true;
            }
            if (selectedFid === '__new__') {
              const created = await createFavoriteFolder(fname);
              fid = String(created.id);
              state.orgFolders.unshift({ id: created.id, name: fname, characterCnt: 0 });
            }
            const res = await addCharsToFolderBatch(fid, [role.id]);
            await saveCacheNow();
            mask.remove();
            const msg = res.skipped
              ? `「${role.name}」已在「${fname}」中`
              : `已将「${role.name}」加入「${fname}」`;
            setStatus(msg, 'ok');
            showToast(msg, 'ok');
            renderAll();
          } catch (err) {
            showToast(`加入失败：${err?.message || err}`, 'err');
            btn.disabled = false;
            btn.textContent = '确认加入';
          }
        };
    } catch (err) {
      mask.remove();
      showToast(`读取收藏夹失败：${err?.message || err}`, 'err');
    }
  }


  function renderUpdateUI() {
    if (!uiReady) return;
    if (fab) fab.classList.toggle('has-update', Boolean(state.updateAvailable));

    if (updateBannerEl) {
      if (state.updateAvailable && !state.updateDismissed) {
        updateBannerEl.hidden = false;
        updateBannerEl.innerHTML = `
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🎉 发现新版本 <b>v${escHtml(state.latestVersion)}</b>（当前 v${escHtml(SCRIPT_VERSION)}）</span>
          <div class="cmh-update-actions">
            <button type="button" class="cmh-btn primary" id="cmh-banner-update" style="padding:3px 9px;font-size:11px;">⬆️ 立即更新</button>
            <button type="button" class="cmh-btn" id="cmh-banner-later" style="padding:3px 7px;font-size:11px;">稍后</button>
          </div>
        `;
        updateBannerEl.querySelector('#cmh-banner-update').onclick = openScriptUpdateInstall;
        updateBannerEl.querySelector('#cmh-banner-later').onclick = () => {
          state.updateDismissed = true;
          renderUpdateUI();
        };
      } else {
        updateBannerEl.hidden = true;
      }
    }

    if (state.view === 'home') {
      renderHeader();
      renderHomeView();
    }
  }

  function renderHeader() {
    if (!headerTitleBoxEl) return;
    const viewTitles = {
      home: '角色卡小助手ᗜ×ᗜ',
      roles: '角色总览×一键SayHi',
      page: '当前页收藏',
      organize: '收藏整理',
      chat: '主对话整理',
      archives: '存档整理',
      accounts: '账号管理',
    };
    const isHome = state.view === 'home';
    const logBtn = panel?.querySelector('#cmh-btn-log');
    const expBtn = panel?.querySelector('#cmh-btn-export');
    if (logBtn) logBtn.hidden = !isHome;
    if (expBtn) expBtn.hidden = !isHome;

    if (isHome) {
      headerTitleBoxEl.innerHTML = `
        <span class="cmh-title">角色卡小助手ᗜ×ᗜ</span>
        <button type="button" class="cmh-ver-btn ${state.updateAvailable ? 'has-new' : ''}" id="cmh-ver-check" title="点击检查更新">
          ${state.updateAvailable ? `v${escHtml(SCRIPT_VERSION)} 有新版` : `v${escHtml(SCRIPT_VERSION)}`}
        </button>
      `;
      headerTitleBoxEl.querySelector('#cmh-ver-check').onclick = () => {
        if (state.updateAvailable) openScriptUpdateInstall();
        else void checkForScriptUpdate(true);
      };
    } else {
      headerTitleBoxEl.innerHTML = `
        <button type="button" class="cmh-back-btn" id="cmh-btn-back">${ico('back')}<span>主页</span></button>
        <span class="cmh-title">${escHtml(viewTitles[state.view] || '角色卡小助手ᗜ×ᗜ')}</span>
      `;
      headerTitleBoxEl.querySelector('#cmh-btn-back').onclick = () => navigateTo('home');
    }
  }

  function renderStats() {
    if (state.view !== 'roles' || !controlsEl) return;
    const roles = state.roles;
    const counts = {
      all: roles.length,
      public: roles.filter((r) => !isRoleInvalid(r) && r.visibility === '公开').length,
      unfav: roles.filter((r) => !r.isFav && r.hasChatHistory && !isRoleRemovedOrDeleted(r)).length,
      'fav-unchatted': roles.filter((r) => r.isFav && !isRoleInvalid(r) && !r.hasChatHistory).length,
      'link-only': roles.filter((r) => !isRoleInvalid(r) && r.visibility === '仅链接').length,
      invalid: roles.filter(isRoleInvalid).length,
    };
    controlsEl.querySelectorAll('[data-cat]').forEach((chip) => {
      const key = chip.dataset.cat;
      const numEl = chip.querySelector('.cmh-cat-num');
      if (numEl && key in counts) numEl.textContent = String(counts[key]);
      chip.classList.toggle('active', state.category === key);
    });

    const activeN = roles.filter((r) => r.linkStatus === 'active').length;
    const expiredN = roles.filter((r) => r.linkStatus === 'expired').length;
    const deletedN = roles.filter((r) => r.linkStatus === 'deleted').length;
    const qaActiveBtn = controlsEl.querySelector('#btn-quick-active');
    if (qaActiveBtn) qaActiveBtn.innerHTML = `${ico('check')}<span>一键收藏到「有效卡」(${activeN} 张)</span>`;
    const qaInvalidBtn = controlsEl.querySelector('#btn-quick-invalid');
    if (qaInvalidBtn) qaInvalidBtn.innerHTML = `${ico('ban')}<span>失效卡加入收藏夹 (${expiredN})</span>`;
    const subAll = controlsEl.querySelector('[data-inv-sub="all"]');
    if (subAll) subAll.textContent = `全部失效 (${counts.invalid})`;
    const subExp = controlsEl.querySelector('[data-inv-sub="expired"]');
    if (subExp) subExp.innerHTML = `${ico('link')}<span>分享失效 (${expiredN})</span>`;
    const subDel = controlsEl.querySelector('[data-inv-sub="deleted"]');
    if (subDel) subDel.innerHTML = `${ico('trash')}<span>已删/下架 (${deletedN})</span>`;
  }

  function renderControls() {
    if (!controlsEl) return;

    if (state.view === 'home') {
      controlsEl.innerHTML = '';
      return;
    }

    if (state.view === 'accounts') {
      const pwdCount = state.savedAccounts.filter((a) => a.hasPwd).length;
      const busy = state.accountSwitching || state.accountCheckinRunning;
      controlsEl.innerHTML = `
        <div class="cmh-btn-row">
          ${state.accountCheckinRunning ? `
            <button type="button" class="cmh-btn danger flex1" id="acc-checkin-stop">停止签到</button>
          ` : `
            <button type="button" class="cmh-btn primary flex1" id="acc-checkin-all" ${state.accountSwitching || (!pwdCount && !state.currentAccountInfo) ? 'disabled' : ''}>
              ${ico('bolt')}<span>静默一键签到${pwdCount ? ` (${pwdCount})` : ''}</span>
            </button>
          `}
          <button type="button" class="cmh-btn sky" id="acc-add-btn" ${busy ? 'disabled' : ''}>${ico('plus')}<span>添加账号</span></button>
        </div>
        <div class="cmh-tip-text" style="background:rgba(255,255,255,0.68);padding:5px 9px;border-radius:10px;border:1px solid rgba(255,255,255,0.9);">
          密码仅保存在本地，保证隐私安全，仅在登录和签到时定向发给 Mufy 官方接口；切换账号自动隔离各号数据。
        </div>
      `;

      controlsEl.querySelector('#acc-checkin-all')?.addEventListener('click', () => void runSilentBatchCheckIn());
      controlsEl.querySelector('#acc-checkin-stop')?.addEventListener('click', () => {
        state.accountCheckinStopRequested = true;
        setStatus('正在停止批量签到...', 'warn');
      });
      controlsEl.querySelector('#acc-add-btn')?.addEventListener('click', () => void openAccountEditorModal(null, false));
      return;
    }

    if (state.view === 'roles') {
      const pendingN = state.roles.filter((r) => !r.detailScanned || r.linkStatus === 'unknown').length;
      const activeN = state.roles.filter((r) => r.linkStatus === 'active').length;
      const invalidN = state.roles.filter(isRoleInvalid).length;
      const filteredNow = getFilteredRoles();
      const unchattedSelN = state.category === 'fav-unchatted'
        ? filteredNow.filter((r) => state.selectedRoleIds.has(r.id)).length
        : 0;

      controlsEl.innerHTML = `
        <div class="cmh-btn-row">
          ${state.scanning ? `
            <button type="button" class="cmh-btn warn flex1" id="btn-pause">${state.paused ? '▶ 继续扫描' : '⏸ 暂停扫描'}</button>
            <button type="button" class="cmh-btn danger" id="btn-stop">停止</button>
          ` : `
            <button type="button" class="cmh-btn primary flex1" id="btn-scan-full">${ico('scan')}<span>扫描全部角色</span></button>
            <button type="button" class="cmh-btn sky" id="btn-scan-update" ${state.roles.length ? '' : 'disabled'}>${ico('refresh')}<span>增量更新</span></button>
            ${pendingN ? `<button type="button" class="cmh-btn warn" id="btn-scan-pending">补扫(${pendingN})</button>` : ''}
          `}
        </div>
        <div class="cmh-cat-grid-6">
          <button type="button" class="cmh-cat-chip ${state.category === 'all' ? 'active' : ''}" data-cat="all"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">全部</span></button>
          <button type="button" class="cmh-cat-chip ${state.category === 'public' ? 'active' : ''}" data-cat="public"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">公开卡片</span></button>
          <button type="button" class="cmh-cat-chip ${state.category === 'link-only' ? 'active' : ''}" data-cat="link-only"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">仅链接</span></button>
          <button type="button" class="cmh-cat-chip ${state.category === 'unfav' ? 'active' : ''}" data-cat="unfav"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">聊过未收藏</span></button>
          <button type="button" class="cmh-cat-chip ${state.category === 'fav-unchatted' ? 'active' : ''}" data-cat="fav-unchatted"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">收藏未聊</span></button>
          <button type="button" class="cmh-cat-chip ${state.category === 'invalid' ? 'active' : ''}" data-cat="invalid"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">已经失效</span></button>
        </div>
        ${state.category === 'all' ? `
          <div class="cmh-btn-row">
            <button type="button" class="cmh-btn sky flex1" id="btn-quick-active" ${state.quickArchiveBusy || state.scanning || !activeN ? 'disabled' : ''}>
              ${ico('check')}<span>一键收藏到「有效卡」(${activeN} 张)</span>
            </button>
          </div>
        ` : ''}
        ${state.category === 'invalid' ? (() => {
          const expiredN = state.roles.filter((r) => r.linkStatus === 'expired').length;
          const deletedN = state.roles.filter((r) => r.linkStatus === 'deleted').length;
          return `
            <div class="cmh-soft-box">
              <div class="cmh-sub-pills">
                <button type="button" class="cmh-sub-pill ${state.invalidSubFilter === 'all' ? 'active' : ''}" data-inv-sub="all">全部失效 (${invalidN})</button>
                <button type="button" class="cmh-sub-pill ${state.invalidSubFilter === 'expired' ? 'active' : ''}" data-inv-sub="expired">${ico('link')}<span>分享失效 (${expiredN})</span></button>
                <button type="button" class="cmh-sub-pill ${state.invalidSubFilter === 'deleted' ? 'active' : ''}" data-inv-sub="deleted">${ico('trash')}<span>已删/下架 (${deletedN})</span></button>
              </div>
              <div class="cmh-tip-text">
                ${state.invalidSubFilter === 'deleted'
                  ? '<b>已删除/下架</b>：角色已被移除但仍保留历史记录，不会自动取消收藏。'
                  : state.invalidSubFilter === 'expired'
                    ? '<b>分享已失效</b>：角色可能仍在平台，仅分享链接暂时不可访问，可随时点击复查或归入收藏夹。'
                    : '<b>全部失效</b>：汇总分享失效与已删/下架角色；切至「分享失效」可复查恢复或批量加夹。'}
              </div>
              ${state.invalidSubFilter === 'expired' ? `
                <div class="cmh-btn-row">
                  <button type="button" class="cmh-btn primary flex1" id="btn-recheck-invalid" ${state.recheckingInvalid || state.scanning || !expiredN ? 'disabled' : ''}>
                    ${state.recheckingInvalid ? '⏳ 正在复查...' : `${ico('refresh')}<span>复查是否恢复</span>`}
                  </button>
                  <button type="button" class="cmh-btn warn flex1" id="btn-quick-invalid" ${state.quickArchiveBusy || state.scanning || !expiredN ? 'disabled' : ''} title="将分享已失效的角色加入「链接已失效」收藏夹（已删除的角色无法写入收藏夹）">
                    ${ico('ban')}<span>失效卡加入收藏夹 (${expiredN})</span>
                  </button>
                </div>
              ` : ''}
            </div>
          `;
        })() : ''}
        ${state.category === 'fav-unchatted' ? `
          <div class="cmh-soft-box">
            <div class="cmh-tip-text">仅显示当前有效角色，固定使用 <b>${MUMU_MODEL.name}</b> 模型在后台发送。</div>
            <div class="cmh-btn-row">
              ${state.recheckingUnchatted ? `
                <button type="button" class="cmh-btn danger flex1" id="roles-recheck-stop">⏹ 停止复查</button>
              ` : `
                <button type="button" class="cmh-btn primary flex1" id="roles-recheck" ${state.silentRunning || state.scanning ? 'disabled' : ''}>🔄 复查未聊</button>
              `}
              <button type="button" class="cmh-btn" id="roles-unchatted-all">
                ${filteredNow.length && unchattedSelN === filteredNow.length ? '☐ 取消全选' : `☑ 全选 (${filteredNow.length})`}
              </button>
            </div>
            <div class="cmh-inline-row">
              <input type="text" class="cmh-input" id="roles-greet-msg" placeholder="默认发送 hi" value="${escHtml(state.silentMessage)}" style="flex:1;min-width:100px;">
              <span style="font-size:11px;color:#766E6B;">间隔(秒)</span>
              <input type="number" class="cmh-num-input" id="roles-delay-min" min="0.5" max="60" step="0.5" value="${state.silentDelayMin}">
              <span style="font-size:11px;color:#766E6B;">~</span>
              <input type="number" class="cmh-num-input" id="roles-delay-max" min="0.5" max="120" step="0.5" value="${state.silentDelayMax}">
            </div>
            <div class="cmh-btn-row">
              ${state.silentRunning ? `
                <button type="button" class="cmh-btn danger flex1" id="roles-greet-stop">⏹ 停止静默打招呼</button>
              ` : `
                <button type="button" class="cmh-btn sky flex1" id="roles-greet-run" ${!unchattedSelN || state.scanning || state.recheckingUnchatted ? 'disabled' : ''}>
                  💬 一键静默打招呼 (${unchattedSelN} 张)
                </button>
              `}
            </div>
          </div>
        ` : ''}
        <div class="cmh-search-row">
          <input type="search" class="cmh-input" id="cmh-search" placeholder="搜索角色/作者/UID，多标签空格隔开（如 #校园 #纯爱 -#虐）..." value="${escHtml(state.searchQuery)}">
        </div>
      `;

      renderStats();
      controlsEl.querySelector('#btn-scan-full')?.addEventListener('click', () => startRoleScan('full'));
      controlsEl.querySelector('#btn-scan-update')?.addEventListener('click', () => startRoleScan('update'));
      controlsEl.querySelector('#btn-scan-pending')?.addEventListener('click', () => startRoleScan('pending'));
      controlsEl.querySelector('#btn-quick-active')?.addEventListener('click', () => quickArchiveByStatus('active'));
      controlsEl.querySelector('#btn-quick-invalid')?.addEventListener('click', () => quickArchiveByStatus('invalid'));
      controlsEl.querySelector('#btn-recheck-invalid')?.addEventListener('click', recheckInvalidCards);
      controlsEl.querySelectorAll('[data-inv-sub]').forEach((btn) => {
        btn.onclick = () => {
          state.invalidSubFilter = btn.dataset.invSub;
          renderControls();
          renderMainList();
        };
      });
      controlsEl.querySelector('#btn-pause')?.addEventListener('click', () => {
        state.paused = !state.paused;
        if (!state.paused) resumePausedWaiters();
        renderControls();
      });
      controlsEl.querySelector('#btn-stop')?.addEventListener('click', () => {
        state.stopRequested = true;
        state.paused = false;
        resumePausedWaiters();
        setStatus('正在停止扫描...', 'warn');
      });
      controlsEl.querySelectorAll('[data-cat]').forEach((chip) => {
        chip.onclick = () => {
          state.category = chip.dataset.cat;
          if (state.category === 'all') state.rolesAllRenderLimit = 200;
          renderControls();
          renderMainList();
        };
      });
      controlsEl.querySelector('#roles-recheck')?.addEventListener('click', recheckFavUnchatted);
      controlsEl.querySelector('#roles-recheck-stop')?.addEventListener('click', () => {
        state.recheckStopRequested = true;
        setStatus('正在停止复查...', 'warn');
      });
      controlsEl.querySelector('#roles-greet-msg')?.addEventListener('input', (e) => {
        state.silentMessage = e.target.value;
      });
      controlsEl.querySelector('#roles-delay-min')?.addEventListener('change', (e) => {
        state.silentDelayMin = Math.max(0.5, Number(e.target.value) || 1.2);
      });
      controlsEl.querySelector('#roles-delay-max')?.addEventListener('change', (e) => {
        state.silentDelayMax = Math.max(state.silentDelayMin, Number(e.target.value) || 2.5);
      });
      controlsEl.querySelector('#roles-unchatted-all')?.addEventListener('click', () => {
        const curVisible = getFilteredRoles();
        const allChecked = curVisible.length > 0 && curVisible.every((r) => state.selectedRoleIds.has(r.id));
        if (allChecked) curVisible.forEach((r) => state.selectedRoleIds.delete(r.id));
        else curVisible.forEach((r) => state.selectedRoleIds.add(r.id));
        renderControls();
        renderMainList();
      });
      controlsEl.querySelector('#roles-greet-run')?.addEventListener('click', runSilentGreetBatch);
      controlsEl.querySelector('#roles-greet-stop')?.addEventListener('click', () => {
        state.silentStopRequested = true;
        setStatus('正在停止静默打招呼...', 'warn');
      });
      const rolesSearchInput = controlsEl.querySelector('#cmh-search');
      let rolesComposing = false;
      rolesSearchInput.addEventListener('compositionstart', () => { rolesComposing = true; });
      rolesSearchInput.addEventListener('compositionend', () => { rolesComposing = false; state.searchQuery = rolesSearchInput.value || ''; renderMainList(); });
      rolesSearchInput.addEventListener('input', () => { if (rolesComposing) return; state.searchQuery = rolesSearchInput.value || ''; renderMainList(); });
      return;
    }

    if (state.view === 'page') {
      const visiblePageItems = getVisiblePageRoles();
      const unfavSelected = visiblePageItems.filter((r) => state.selectedPageIds.has(r.id) && !(r.favoriteKnown && r.isFav)).length;
      const allVisibleSelected = visiblePageItems.length > 0 && visiblePageItems.every((r) => state.selectedPageIds.has(r.id));
      controlsEl.innerHTML = `
        <div class="cmh-tip-text" style="background:rgba(255,255,255,0.72);padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.92);">
          新增收藏默认不加入收藏夹，已收藏角色会自动跳过。
        </div>
        <div class="cmh-btn-row">
          <button type="button" class="cmh-btn primary flex1" id="btn-page-scan" ${state.pageBusy ? 'disabled' : ''}>${ico('radar')}<span>扫描当前页角色</span></button>
          <button type="button" class="cmh-btn flex1" id="btn-page-verify" ${state.pageBusy || !state.pageRoles.length ? 'disabled' : ''}>${ico('scan')}<span>核对收藏状态</span></button>
        </div>
        <div class="cmh-btn-row">
          <button type="button" class="cmh-btn flex1 ${state.pageOnlyUnfav ? 'active-toggle' : ''}" id="btn-page-only-unfav" ${!state.pageRoles.length ? 'disabled' : ''}>
            ${ico('eye')}<span>${state.pageOnlyUnfav ? '只看未藏 ✓' : '只看未收藏'}</span>
          </button>
          <button type="button" class="cmh-btn flex1 ${state.pageGroupByAuthor ? 'active-toggle' : ''}" id="btn-page-by-author" ${!state.pageRoles.length ? 'disabled' : ''}>
            ${ico('user')}<span>${state.pageGroupByAuthor ? '按作者 ✓' : '按作者查看'}</span>
          </button>
          <button type="button" class="cmh-btn flex1" id="btn-page-sel-all" ${!visiblePageItems.length ? 'disabled' : ''}>
            ${ico('check')}<span>${allVisibleSelected ? '取消全选' : `全选 (${visiblePageItems.length})`}</span>
          </button>
        </div>
        <div class="cmh-btn-row">
          <button type="button" class="cmh-btn sky flex1" id="btn-page-fav" ${state.pageBusy || !unfavSelected ? 'disabled' : ''}>${ico('star')}<span>一键收藏 (${unfavSelected})</span></button>
        </div>
        <div class="cmh-search-row">
          <input type="search" class="cmh-input" id="cmh-page-search" placeholder="在当前页捕获的角色中搜索..." value="${escHtml(state.pageSearchQuery)}">
        </div>
      `;

      controlsEl.querySelector('#btn-page-scan').onclick = scanCurrentPageActive;
      controlsEl.querySelector('#btn-page-verify').onclick = verifyCurrentPageFavStatus;
      controlsEl.querySelector('#btn-page-only-unfav').onclick = () => {
        state.pageOnlyUnfav = !state.pageOnlyUnfav;
        renderControls();
        renderMainList();
      };
      controlsEl.querySelector('#btn-page-by-author').onclick = () => {
        state.pageGroupByAuthor = !state.pageGroupByAuthor;
        renderControls();
        renderMainList();
      };
      controlsEl.querySelector('#btn-page-sel-all').onclick = () => {
        const cur = getVisiblePageRoles();
        if (cur.length && cur.every((r) => state.selectedPageIds.has(r.id))) {
          cur.forEach((r) => state.selectedPageIds.delete(r.id));
        } else {
          cur.forEach((r) => state.selectedPageIds.add(r.id));
        }
        renderControls();
        renderMainList();
      };
      controlsEl.querySelector('#btn-page-fav').onclick = batchFavoritePageRoles;
      const pageSearchInput = controlsEl.querySelector('#cmh-page-search');
      let pageComposing = false;
      const syncPageSearch = () => {
        state.pageSearchQuery = pageSearchInput.value || '';
        const vis = getVisiblePageRoles();
        const unfavSel = vis.filter((r) => state.selectedPageIds.has(r.id) && !(r.favoriteKnown && r.isFav)).length;
        const allSel = vis.length > 0 && vis.every((r) => state.selectedPageIds.has(r.id));
        const selAllBtn = controlsEl.querySelector('#btn-page-sel-all');
        if (selAllBtn) {
          selAllBtn.innerHTML = `${ico('check')}<span>${allSel ? '取消全选' : `全选 (${vis.length})`}</span>`;
          selAllBtn.disabled = !vis.length;
        }
        const favBtn = controlsEl.querySelector('#btn-page-fav');
        if (favBtn) {
          favBtn.innerHTML = `${ico('star')}<span>一键收藏 (${unfavSel})</span>`;
          favBtn.disabled = state.pageBusy || !unfavSel;
        }
        renderMainList();
      };
      pageSearchInput.addEventListener('compositionstart', () => { pageComposing = true; });
      pageSearchInput.addEventListener('compositionend', () => { pageComposing = false; syncPageSearch(); });
      pageSearchInput.addEventListener('input', () => { if (pageComposing) return; syncPageSearch(); });
      return;
    }

    if (state.view === 'organize') {
      const orphanBadge = state.orphanScannedOnce ? ` (${state.orphanRoles.length})` : '';
      controlsEl.innerHTML = `
        <div class="cmh-org-nav">
          <button type="button" class="cmh-org-tab ${state.orgSubTab === 'pick' ? 'active' : ''}" data-org-sub="pick">按作者查询</button>
          <button type="button" class="cmh-org-tab ${state.orgSubTab === 'uid' ? 'active' : ''}" data-org-sub="uid">按UID查询</button>
          <button type="button" class="cmh-org-tab lg ${state.orgSubTab === 'single' ? 'active' : ''}" data-org-sub="single">按角色或标签查询</button>
          <button type="button" class="cmh-org-tab wide ${state.orgSubTab === 'orphan' ? 'active' : ''}" data-org-sub="orphan">不在收藏夹的角色${orphanBadge}</button>
          <button type="button" class="cmh-org-tab wide ${state.orgSubTab === 'folders' ? 'active' : ''}" data-org-sub="folders">收藏夹整理</button>
        </div>
      `;
      controlsEl.querySelectorAll('[data-org-sub]').forEach((btn) => {
        btn.onclick = () => {
          state.orgSubTab = btn.dataset.orgSub;
          renderControls();
          renderMainList();
          if (state.orgSubTab === 'folders' && !state.folderMgrLoadedOnce && !state.folderMgrLoading) {
            void loadFolderManagerData();
          }
        };
      });
      return;
    }

    if (state.view === 'chat') {
      if (state.chatScopeFilter === 'public') state.chatScopeFilter = 'all';
      if (state.chatStatusFilter === 'has-msg') state.chatStatusFilter = 'all';
      const scopeRoles = getChatOrganizerRoles(false);
      const checkedCount = scopeRoles.filter((r) => {
        const m = state.chatMetaMap.get(r.id);
        return m && !m.error;
      }).length;
      const attentionCount = scopeRoles.filter((r) => {
        const m = state.chatMetaMap.get(r.id);
        return m && !m.error && Math.floor(m.total / 2) > 450;
      }).length;
      const noMsgCount = scopeRoles.filter((r) => {
        const m = state.chatMetaMap.get(r.id);
        return !isRoleInvalid(r) && !isRoleRemovedOrDeleted(r) && m && !m.error && m.total === 0;
      }).length;
      const uncheckedCount = Math.max(0, scopeRoles.length - checkedCount);
      const shownNow = getChatOrganizerRoles(true);
      const greetableNow = shownNow.filter((r) => !isRoleInvalid(r));
      const selGreetN = greetableNow.filter((r) => state.chatSelectedIds.has(r.id)).length;
      const showGreetBox = state.chatStatusFilter === 'no-msg';
      const showAttentionNotice = state.chatStatusFilter === 'attention';
      const job = state.archiveExportJob;
      const scanCtx = getChatScanContext();

      controlsEl.innerHTML = `
        ${!state.roles.length ? `
          <div class="cmh-soft-box" style="background:rgba(253,243,225,0.88);border-color:rgba(232,190,130,0.65);">
            <div class="cmh-tip-text" style="color:#8F5F22;font-weight:700;">
              提示：使用主对话整理前，请先在「角色总览×一键SayHi」扫描全部角色，否则此处无数据可检测。
            </div>
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn warn flex1" id="chat-go-roles">${ico('scan')}<span>前往「角色总览」扫描全部角色</span></button>
            </div>
          </div>
        ` : `
          <div class="cmh-tip-text" style="background:rgba(255,255,255,0.68);padding:5px 9px;border-radius:10px;border:1px solid rgba(255,255,255,0.9);">
            检测各角色当前正在进行的主对话，可直接预览与导出；此页面时间代表最后一次聊天时间。
          </div>
        `}

        ${job ? `
          <div class="cmh-soft-box">
            <div class="cmh-tip-text" style="color:#3E3431;">
              正在导出 <b>${escHtml(job.roleName)} · ${escHtml(job.label)}</b><br>
              第 ${job.pages} 页 · 已读 <b>${job.fetched}</b>${job.total ? ` / ${job.total}` : ''} 条 · 约 <b>${(job.chars / 10000).toFixed(1)} 万字</b>
            </div>
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn warn flex1" id="chat-exp-stop-save" ${job.fetched ? '' : 'disabled'}>停止并保存已读</button>
              <button type="button" class="cmh-btn danger" id="chat-exp-cancel">取消</button>
            </div>
          </div>
        ` : ''}

        <div class="cmh-sub-pills">
          <button type="button" class="cmh-sub-pill ${state.chatScopeFilter === 'all' ? 'active' : ''}" data-chat-scope="all">全部</button>
          <button type="button" class="cmh-sub-pill ${state.chatScopeFilter === 'link-only' ? 'active' : ''}" data-chat-scope="link-only">仅链接</button>
          <button type="button" class="cmh-sub-pill ${state.chatScopeFilter === 'removed' ? 'active' : ''}" data-chat-scope="removed">已下架</button>
        </div>

        <div class="cmh-btn-row">
          ${state.chatScanning ? `
            <button type="button" class="cmh-btn danger flex1" id="chat-scan-stop">停止检测</button>
          ` : `
            <button type="button" class="cmh-btn primary flex1" id="chat-scan-unchecked" ${state.chatGreetRunning || !scanCtx.primaryTargets.length ? 'disabled' : ''}>
              ${ico('clock')}<span>${escHtml(scanCtx.primaryLabel)}</span>
            </button>
            <button type="button" class="cmh-btn" id="chat-scan-all" style="${scanCtx.showFullRetestBtn ? '' : 'display:none;'}" ${state.chatGreetRunning || !scanCtx.shown.length ? 'disabled' : ''}>重新检测 (${scanCtx.shown.length})</button>
          `}
        </div>

        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">
          <button type="button" class="cmh-sub-pill ${state.chatStatusFilter === 'all' ? 'active' : ''}" data-chat-st="all">全部 (${scopeRoles.length})</button>
          <button type="button" class="cmh-sub-pill ${state.chatStatusFilter === 'attention' ? 'active' : ''}" data-chat-st="attention">需要关注 (${attentionCount})</button>
          <button type="button" class="cmh-sub-pill ${state.chatStatusFilter === 'no-msg' ? 'active' : ''}" data-chat-st="no-msg">无记录 (${noMsgCount})</button>
          <button type="button" class="cmh-sub-pill ${state.chatStatusFilter === 'unchecked' ? 'active' : ''}" data-chat-st="unchecked">未检测 (${uncheckedCount})</button>
        </div>

        ${showAttentionNotice ? `
          <div class="cmh-soft-box" style="background:rgba(253,236,239,0.92);border-color:rgba(226,152,165,0.75);">
            <div class="cmh-tip-text" style="color:#A83B4E;font-weight:650;">
              超过 450 轮会标记提示：通过角色对话页面存档后再载入记录疑似会导致早期对话丢失，若有开新档需求，建议先通过本页导出保存到本地再开启新对话。
            </div>
          </div>
        ` : ''}

        ${showGreetBox ? `
          <div class="cmh-soft-box">
            <div class="cmh-tip-text">此处仅显示当前有效且实际 0 条消息的角色（已排除链接失效与已下架），可直接补发打招呼（${MUMU_MODEL.name}）。</div>
            <div class="cmh-inline-row">
              <input type="text" class="cmh-input" id="chat-greet-msg" placeholder="默认发送 hi" value="${escHtml(state.silentMessage)}" style="flex:1;min-width:100px;">
              <button type="button" class="cmh-btn" id="chat-sel-all" style="padding:5px 9px;font-size:11px;">
                ${greetableNow.length && selGreetN === greetableNow.length ? '取消全选' : `全选 (${greetableNow.length})`}
              </button>
            </div>
            <div class="cmh-btn-row">
              ${state.chatGreetRunning ? `
                <button type="button" class="cmh-btn danger flex1" id="chat-greet-stop">停止发送</button>
              ` : `
                <button type="button" class="cmh-btn sky flex1" id="chat-greet-run" ${!selGreetN || state.chatScanning ? 'disabled' : ''}>
                  ${ico('chat')}<span>补发静默打招呼 (${selGreetN} 张)</span>
                </button>
              `}
            </div>
          </div>
        ` : ''}

        <div class="cmh-search-row">
          <input type="search" class="cmh-input" id="chat-search-input" placeholder="搜角色/作者/UID，多标签空格隔开..." value="${escHtml(state.chatSearchQuery)}">
          <select class="cmh-select" id="chat-sort-select" style="flex:0 0 auto;">
            <option value="recent" ${state.chatSortMode === 'recent' ? 'selected' : ''}>最近聊过</option>
            <option value="oldest" ${state.chatSortMode === 'oldest' ? 'selected' : ''}>最久未聊</option>
            <option value="msgs-desc" ${state.chatSortMode === 'msgs-desc' ? 'selected' : ''}>轮数最多</option>
            <option value="default" ${state.chatSortMode === 'default' ? 'selected' : ''}>默认顺序</option>
          </select>
        </div>
      `;

      controlsEl.querySelector('#chat-go-roles')?.addEventListener('click', () => navigateTo('roles'));
      controlsEl.querySelector('#chat-exp-stop-save')?.addEventListener('click', () => {
        if (state.archiveExportJob) state.archiveExportJob.stopAndSave = true;
      });
      controlsEl.querySelector('#chat-exp-cancel')?.addEventListener('click', () => {
        if (state.archiveExportJob) state.archiveExportJob.cancel = true;
      });
      controlsEl.querySelectorAll('[data-chat-scope]').forEach((b) => {
        b.onclick = () => { state.chatScopeFilter = b.dataset.chatScope; renderAll(); };
      });
      controlsEl.querySelectorAll('[data-chat-st]').forEach((b) => {
        b.onclick = () => { state.chatStatusFilter = b.dataset.chatSt; renderAll(); };
      });
      const refreshChatScanButtons = () => {
        const cur = getChatScanContext();
        const btnPrimary = controlsEl.querySelector('#chat-scan-unchecked');
        if (btnPrimary) {
          btnPrimary.disabled = state.chatGreetRunning || !cur.primaryTargets.length;
          btnPrimary.innerHTML = `${ico('clock')}<span>${escHtml(cur.primaryLabel)}</span>`;
        }
        const btnAll = controlsEl.querySelector('#chat-scan-all');
        if (btnAll) {
          btnAll.style.display = cur.showFullRetestBtn ? '' : 'none';
          btnAll.disabled = state.chatGreetRunning || !cur.shown.length;
          btnAll.textContent = `重新检测 (${cur.shown.length})`;
        }
      };

      controlsEl.querySelector('#chat-scan-unchecked')?.addEventListener('click', () => {
        const cur = getChatScanContext();
        void scanChatOrganizerMeta(cur.onlyUncheckedDefault, cur.primaryTargets, cur.labelName);
      });
      controlsEl.querySelector('#chat-scan-all')?.addEventListener('click', () => {
        const cur = getChatScanContext();
        void scanChatOrganizerMeta(false, cur.shown, cur.labelName);
      });
      controlsEl.querySelector('#chat-scan-stop')?.addEventListener('click', () => {
        state.chatStopRequested = true;
        setStatus('正在停止聊天记录检测...', 'warn');
      });
      controlsEl.querySelector('#chat-greet-msg')?.addEventListener('input', (e) => {
        state.silentMessage = e.target.value;
      });
      controlsEl.querySelector('#chat-sel-all')?.addEventListener('click', () => {
        const cur = getChatOrganizerRoles(true).filter((r) => !isRoleInvalid(r));
        const allSel = cur.length > 0 && cur.every((r) => state.chatSelectedIds.has(r.id));
        if (allSel) cur.forEach((r) => state.chatSelectedIds.delete(r.id));
        else cur.forEach((r) => state.chatSelectedIds.add(r.id));
        renderControls();
        renderMainList();
      });
      controlsEl.querySelector('#chat-greet-run')?.addEventListener('click', runChatOrganizerSilentGreet);
      controlsEl.querySelector('#chat-greet-stop')?.addEventListener('click', () => {
        state.chatGreetStopRequested = true;
        setStatus('正在停止补发...', 'warn');
      });
      controlsEl.querySelector('#chat-sort-select').onchange = (e) => {
        state.chatSortMode = e.target.value;
        renderMainList();
      };
      const cInput = controlsEl.querySelector('#chat-search-input');
      let cComp = false;
      cInput.addEventListener('compositionstart', () => { cComp = true; });
      cInput.addEventListener('compositionend', () => { cComp = false; state.chatSearchQuery = cInput.value || ''; refreshChatScanButtons(); renderMainList(); });
      cInput.addEventListener('input', () => { if (cComp) return; state.chatSearchQuery = cInput.value || ''; refreshChatScanButtons(); renderMainList(); });
      return;
    }

    if (state.view === 'archives') {
      const checkedRoles = state.roles.filter((r) => Array.isArray(state.archiveMap.get(r.id)));
      const hasArchRoles = checkedRoles.filter((r) => state.archiveMap.get(r.id).length > 0);
      const totalArchCount = hasArchRoles.reduce((sum, r) => sum + state.archiveMap.get(r.id).length, 0);
      const pendingRolesN = Math.max(0, state.roles.length - checkedRoles.length);
      const removedN = state.roles.filter(isRoleRemovedOrDeleted).length;

      const getCurrentArchScopeInfo = () => {
        const hasSearch = Boolean(String(state.archiveSearchQuery || '').trim());
        const scopedRoles = getArchiveViewRoles();
        const scopeName = hasSearch
          ? '筛选'
          : state.archiveFilterMode === 'unchecked'
            ? '待确认'
            : state.archiveFilterMode === 'has'
              ? '有存档'
              : state.archiveFilterMode === 'removed'
                ? '已下架'
                : '全部';

        const pendingInScope = scopedRoles.filter((r) => !Array.isArray(state.archiveMap.get(r.id)));
        const checkedInScope = scopedRoles.length - pendingInScope.length;
        const chattedInScope = scopedRoles.filter((r) => {
          const a = state.archiveMap.get(r.id);
          return Boolean(r.hasChatHistory || r.lastSessionId || (Array.isArray(a) && a.length > 0));
        });
        const statsRemainInScope = chattedInScope.filter((r) => {
          const st = state.roleStatsMap.get(r.id);
          return !st || Boolean(st.error);
        });
        const statsDoneInScope = chattedInScope.length - statsRemainInScope.length;

        let scanLabel = '扫描全部存档';
        let scanTargets = null;
        let scanOnlyUnchecked = false;
        let scanDisabled = false;

        if (!state.roles.length) {
          scanLabel = '扫描全部存档';
        } else if (!scopedRoles.length) {
          scanLabel = `当前${scopeName}无角色`;
          scanDisabled = true;
        } else if (state.archiveFilterMode === 'unchecked') {
          scanLabel = `扫描${scopeName} (${scopedRoles.length})`;
          scanTargets = scopedRoles;
          scanOnlyUnchecked = false;
        } else if (state.archiveFilterMode === 'has') {
          scanLabel = `更新${scopeName} (${scopedRoles.length})`;
          scanTargets = scopedRoles;
          scanOnlyUnchecked = false;
        } else if (pendingInScope.length > 0 && checkedInScope > 0) {
          scanLabel = `续扫${scopeName} (${pendingInScope.length})`;
          scanTargets = pendingInScope;
          scanOnlyUnchecked = true;
        } else if (pendingInScope.length > 0) {
          scanLabel = `扫描${scopeName} (${pendingInScope.length})`;
          scanTargets = pendingInScope;
          scanOnlyUnchecked = false;
        } else {
          scanLabel = `更新${scopeName} (${scopedRoles.length})`;
          scanTargets = scopedRoles;
          scanOnlyUnchecked = false;
        }

        let statsLabel = '计算轮数/初识';
        let statsTargets = null;
        let statsOnlyUnchecked = true;
        let statsDisabled = false;

        if (!state.roles.length) {
          statsLabel = '计算轮数/初识';
        } else if (!chattedInScope.length) {
          statsLabel = '无可算轮数';
          statsDisabled = true;
        } else if (statsRemainInScope.length > 0 && statsDoneInScope > 0) {
          statsLabel = `续算${scopeName}轮数 (${statsRemainInScope.length})`;
          statsTargets = statsRemainInScope;
          statsOnlyUnchecked = true;
        } else if (statsRemainInScope.length > 0) {
          statsLabel = `计算${scopeName}轮数 (${statsRemainInScope.length})`;
          statsTargets = statsRemainInScope;
          statsOnlyUnchecked = false;
        } else {
          statsLabel = `更新${scopeName}轮数 (${chattedInScope.length})`;
          statsTargets = chattedInScope;
          statsOnlyUnchecked = false;
        }

        return {
          scopeName,
          scopedRoles,
          chattedInScope,
          scanLabel,
          scanTargets,
          scanOnlyUnchecked,
          scanDisabled,
          statsLabel,
          statsTargets,
          statsOnlyUnchecked,
          statsDisabled,
        };
      };

      const info = getCurrentArchScopeInfo();
      const job = state.archiveExportJob;
      const busyAny = Boolean(job || state.archiveScanning || state.statsBatchScanning);

      controlsEl.innerHTML = `
        <div class="cmh-btn-row">
          ${state.archiveScanning ? `
            <button type="button" class="cmh-btn danger flex1" id="arch-scan-stop">停止扫描存档</button>
          ` : `
            <button type="button" class="cmh-btn primary flex1" id="arch-scan-all" ${busyAny || info.scanDisabled ? 'disabled' : ''}>
              ${ico('archive')}<span id="arch-scan-all-lbl">${escHtml(info.scanLabel)}</span>
            </button>
          `}

          ${state.statsBatchScanning ? `
            <button type="button" class="cmh-btn danger flex1" id="arch-stats-stop">停止计算</button>
          ` : `
            <button type="button" class="cmh-btn sky flex1" id="arch-stats-batch" ${busyAny || info.statsDisabled ? 'disabled' : ''} title="仅计算当前分类/搜索筛选结果的跨存档轮数与初识日期（仅参考）">
              ${ico('clock')}<span id="arch-stats-batch-lbl">${escHtml(info.statsLabel)}</span>
            </button>
          `}

          ${(!state.archiveScanning && !state.statsBatchScanning && state.roles.length > 0) ? `
            <button type="button" class="cmh-btn" id="arch-rescan-menu" ${job || !info.scopedRoles.length ? 'disabled' : ''} title="对当前分类/搜索筛选结果重扫存档或估算轮数">重扫</button>
          ` : ''}
        </div>

        <div class="cmh-tip-text" style="background:rgba(255,255,255,0.68);padding:5px 9px;border-radius:10px;border:1px solid rgba(255,255,255,0.9);">
          上方按钮仅作用于<b>当前分类及搜索筛选结果</b>；可先扫描存档，再按需估算跨档轮数与初识日期（依据当前主对话与现有存档，<b>仅参考</b>）。
        </div>

        ${job ? `
          <div class="cmh-soft-box">
            <div class="cmh-tip-text" style="color:#3E3431;">
              正在导出 <b>${escHtml(job.roleName)} · ${escHtml(job.label)}</b><br>
              第 ${job.pages} 页 · 已读 <b>${job.fetched}</b>${job.total ? ` / ${job.total}` : ''} 条 · 约 <b>${(job.chars / 10000).toFixed(1)} 万字</b>
            </div>
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn warn flex1" id="arch-exp-stop-save" ${job.fetched ? '' : 'disabled'}>停止并保存已读</button>
              <button type="button" class="cmh-btn danger" id="arch-exp-cancel">取消</button>
            </div>
          </div>
        ` : ''}

        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;">
          <button type="button" class="cmh-sub-pill ${state.archiveFilterMode === 'all' ? 'active' : ''}" data-arch-mode="all">全部角色 (${state.roles.length})</button>
          <button type="button" class="cmh-sub-pill ${state.archiveFilterMode === 'unchecked' ? 'active' : ''}" data-arch-mode="unchecked">待确认 (${pendingRolesN})</button>
          <button type="button" class="cmh-sub-pill ${state.archiveFilterMode === 'has' ? 'active' : ''}" data-arch-mode="has">有存档 (${hasArchRoles.length}卡/${totalArchCount}档)</button>
          <button type="button" class="cmh-sub-pill ${state.archiveFilterMode === 'removed' ? 'active' : ''}" data-arch-mode="removed">已下架 (${removedN})</button>
        </div>

        <div class="cmh-search-row">
          <input type="search" class="cmh-input" id="arch-search-input" placeholder="搜角色名、作者、UID 或存档备注..." value="${escHtml(state.archiveSearchQuery)}">
          <select class="cmh-select" id="arch-sort-select" style="flex:0 0 auto;">
            <option value="rounds-desc" ${state.archiveSortMode === 'rounds-desc' ? 'selected' : ''}>轮数最多</option>
            <option value="first-met-asc" ${state.archiveSortMode === 'first-met-asc' ? 'selected' : ''}>相识最久</option>
            <option value="archives-desc" ${state.archiveSortMode === 'archives-desc' ? 'selected' : ''}>存档最多</option>
            <option value="name" ${state.archiveSortMode === 'name' ? 'selected' : ''}>按名称</option>
          </select>
        </div>
      `;

      const refreshArchiveScopeButtons = () => {
        const cur = getCurrentArchScopeInfo();
        const busy = Boolean(state.archiveExportJob || state.archiveScanning || state.statsBatchScanning);
        const scanBtn = controlsEl.querySelector('#arch-scan-all');
        const scanLbl = controlsEl.querySelector('#arch-scan-all-lbl');
        if (scanBtn && scanLbl) {
          scanLbl.textContent = cur.scanLabel;
          scanBtn.disabled = busy || cur.scanDisabled;
        }
        const statsBtn = controlsEl.querySelector('#arch-stats-batch');
        const statsLbl = controlsEl.querySelector('#arch-stats-batch-lbl');
        if (statsBtn && statsLbl) {
          statsLbl.textContent = cur.statsLabel;
          statsBtn.disabled = busy || cur.statsDisabled;
        }
        const rescanBtn = controlsEl.querySelector('#arch-rescan-menu');
        if (rescanBtn) {
          rescanBtn.disabled = Boolean(state.archiveExportJob) || !cur.scopedRoles.length;
        }
      };

      controlsEl.querySelector('#arch-scan-all')?.addEventListener('click', () => {
        const cur = getCurrentArchScopeInfo();
        void scanAllRoleArchives(cur.scanOnlyUnchecked, cur.scanTargets, cur.scopeName);
      });
      controlsEl.querySelector('#arch-scan-stop')?.addEventListener('click', () => {
        state.archiveStopRequested = true;
        setStatus('正在停止存档扫描...', 'warn');
      });
      controlsEl.querySelector('#arch-stats-batch')?.addEventListener('click', () => {
        const cur = getCurrentArchScopeInfo();
        void scanAllRolesStatsBatch(cur.statsOnlyUnchecked, cur.statsTargets, cur.scopeName);
      });
      controlsEl.querySelector('#arch-stats-stop')?.addEventListener('click', () => {
        state.statsBatchStopRequested = true;
        setStatus('正在停止轮数与初识计算...', 'warn');
      });
      controlsEl.querySelector('#arch-rescan-menu')?.addEventListener('click', () => {
        const cur = getCurrentArchScopeInfo();
        if (!cur.scopedRoles.length) return;
        const old = panel.querySelector('.cmh-modal-mask');
        if (old) old.remove();
        const mask = document.createElement('div');
        mask.className = 'cmh-modal-mask';
        mask.innerHTML = `
          <div class="cmh-modal">
            <div class="cmh-modal-head">
              <span>重扫当前「${escHtml(cur.scopeName)}」范围</span>
              <button type="button" class="cmh-close" data-close>${ico('close')}</button>
            </div>
            <div class="cmh-tip-text">当前作用范围包含 <b>${cur.scopedRoles.length}</b> 个角色（其中已聊 ${cur.chattedInScope.length} 个），请选择要重新执行的操作：</div>
            <div style="display:flex;flex-direction:column;gap:7px;">
              <button type="button" class="cmh-btn primary" id="rs-arch-list">${ico('archive')}<span>重扫存档列表 (${cur.scopedRoles.length} 张)</span></button>
              <button type="button" class="cmh-btn sky" id="rs-arch-stats" ${!cur.chattedInScope.length ? 'disabled' : ''}>${ico('clock')}<span>估算轮数 (${cur.chattedInScope.length} 张)</span></button>
              <button type="button" class="cmh-btn" data-close>取消</button>
            </div>
          </div>
        `;
        panel.appendChild(mask);
        mask.addEventListener('click', (e) => { if (e.target === mask) mask.remove(); });
        mask.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => mask.remove(); });
        mask.querySelector('#rs-arch-list').onclick = () => {
          mask.remove();
          void scanAllRoleArchives(false, cur.scopedRoles, cur.scopeName);
        };
        mask.querySelector('#rs-arch-stats').onclick = () => {
          mask.remove();
          void scanAllRolesStatsBatch(false, cur.chattedInScope, cur.scopeName);
        };
      });
      controlsEl.querySelector('#arch-exp-stop-save')?.addEventListener('click', () => {
        if (state.archiveExportJob) state.archiveExportJob.stopAndSave = true;
      });
      controlsEl.querySelector('#arch-exp-cancel')?.addEventListener('click', () => {
        if (state.archiveExportJob) state.archiveExportJob.cancel = true;
      });
      controlsEl.querySelectorAll('[data-arch-mode]').forEach((b) => {
        b.onclick = () => { state.archiveFilterMode = b.dataset.archMode; renderAll(); };
      });
      controlsEl.querySelector('#arch-sort-select').onchange = (e) => {
        state.archiveSortMode = e.target.value;
        renderMainList();
      };
      const aInput = controlsEl.querySelector('#arch-search-input');
      let aComp = false;
      aInput.addEventListener('compositionstart', () => { aComp = true; });
      aInput.addEventListener('compositionend', () => {
        aComp = false;
        state.archiveSearchQuery = aInput.value || '';
        refreshArchiveScopeButtons();
        renderMainList();
      });
      aInput.addEventListener('input', () => {
        if (aComp) return;
        state.archiveSearchQuery = aInput.value || '';
        refreshArchiveScopeButtons();
        renderMainList();
      });
    }
  }

  function renderHomeView() {
    const total = state.roles.length;
    const linkOnlyN = state.roles.filter((r) => !isRoleInvalid(r) && r.visibility === '仅链接').length;
    const invalidN = state.roles.filter(isRoleInvalid).length;
    const totalArchCnt = [...state.archiveMap.values()].filter((v) => Array.isArray(v)).reduce((sum, arr) => sum + arr.length, 0);
    const curAcc = findMatchedSavedAccount();
    const accSubText = curAcc
      ? `${curAcc.note}${curAcc.totalGem != null ? ` · ${formatGemCompact(curAcc.totalGem)}` : ''}`
      : (state.savedAccounts.length ? `已存 ${state.savedAccounts.length} 个 · 切号/签到` : '切号与静默签到');

    listEl.innerHTML = `
      <div class="cmh-home-wrap">
        <div class="cmh-home-main">
          <div class="cmh-home-top-row">
            <div class="cmh-home-summary">
              <div><div class="cmh-sum-num">${total}</div><div class="cmh-sum-lbl">角色卡数量</div></div>
              <div><div class="cmh-sum-num" style="color:#6B72A8;">${linkOnlyN}</div><div class="cmh-sum-lbl">仅链接数量</div></div>
              <div><div class="cmh-sum-num" style="color:${invalidN ? '#C25567' : '#3E3431'};">${invalidN}</div><div class="cmh-sum-lbl">已失效数量</div></div>
            </div>
            <button type="button" class="cmh-home-acc-card" data-go="accounts" title="点击进入账号管理：切换账号、备注与静默一键签到">
              <div class="cmh-home-acc-top">
                <span style="display:inline-flex;align-items:center;gap:4px;">${ico('user')}<span>账号管理</span></span>
                <span style="font-size:14px;color:#8FB0D6;font-weight:700;">›</span>
              </div>
              <div class="cmh-home-acc-sub">${escHtml(accSubText)}</div>
            </button>
          </div>

          <div class="cmh-menu-list">
            <div class="cmh-home-mid-row">
              <button type="button" class="cmh-home-sync-tile" id="cmh-home-sync-names" ${state.cloudNamesSyncing ? 'disabled' : ''} title="一键同步共享原名库，自动还原默认名作者（mufyer）与已下架角色原名">
                <div class="cmh-home-sync-ico">${ico('cloudSync')}</div>
                <div class="cmh-home-sync-lbl">${state.cloudNamesSyncing ? '同步中...' : '找回原名'}</div>
                <div class="cmh-home-sync-sub">作者·角色</div>
              </button>
              <button type="button" class="cmh-roles-hero-card" data-go="roles">
                <div class="cmh-roles-hero-top">
                  <div class="cmh-roles-hero-ico">${ico('scan')}</div>
                  <div class="cmh-roles-hero-title">角色总览×一键SayHi</div>
                  <div class="cmh-menu-right">
                    <span class="cmh-menu-badge">${total}</span>
                    <span class="cmh-menu-arrow">›</span>
                  </div>
                </div>
                <div class="cmh-roles-hero-desc">扫描状态、标签搜索、静默打招呼与归档</div>
              </button>
            </div>

            <div class="cmh-menu-grid-2">
              <button type="button" class="cmh-menu-tile" data-go="page">
                <div class="cmh-tile-top">
                  <div class="cmh-tile-icon">${ico('radar')}</div>
                  <span class="cmh-menu-badge">${state.pageRoles.length}</span>
                </div>
                <div class="cmh-tile-title">当前页收藏</div>
                <div class="cmh-tile-desc">网页角色查看与批量一键收藏</div>
              </button>

              <button type="button" class="cmh-menu-tile" data-go="organize">
                <div class="cmh-tile-top">
                  <div class="cmh-tile-icon">${ico('folder')}</div>
                  <span class="cmh-menu-badge">${state.orgFolders.length || '整理'}</span>
                </div>
                <div class="cmh-tile-title">收藏整理</div>
                <div class="cmh-tile-desc">按作者/UID/标签与收藏夹管理</div>
              </button>

              <button type="button" class="cmh-menu-tile" data-go="chat">
                <div class="cmh-tile-top">
                  <div class="cmh-tile-icon">${ico('clock')}</div>
                  <span class="cmh-menu-badge">${state.chatMetaMap.size || '检测'}</span>
                </div>
                <div class="cmh-tile-title">主对话整理</div>
                <div class="cmh-tile-desc">轮数检测、预览、导出与无记录</div>
              </button>

              <button type="button" class="cmh-menu-tile" data-go="archives">
                <div class="cmh-tile-top">
                  <div class="cmh-tile-icon">${ico('archive')}</div>
                  <span class="cmh-menu-badge">${totalArchCnt || '存档'}</span>
                </div>
                <div class="cmh-tile-title">存档整理</div>
                <div class="cmh-tile-desc">历史存档载入、阅读与导出</div>
              </button>
            </div>

            <button type="button" class="cmh-home-tool-row" id="cmh-home-toggle-scroll-dock">
              <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                <div class="cmh-tile-icon" style="width:28px;height:28px;flex:0 0 28px;border-radius:10px;">${ico('scrollTool')}</div>
                <div style="min-width:0;">
                  <div style="font-size:12.5px;font-weight:800;color:var(--oreo-title);">翻页小工具</div>
                  <div style="font-size:10px;color:var(--oreo-muted);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">悬浮常驻连翻、一键回顶与回底</div>
                </div>
              </div>
              <span class="cmh-menu-badge" style="flex:0 0 auto;${state.scrollDockVisible ? 'background:var(--salt-blue);color:#fff;' : ''}">${state.scrollDockVisible ? '已开启 ✓' : '点击开启'}</span>
            </button>
          </div>
        </div>

        <div class="cmh-home-footer">
          <div class="cmh-home-update-float-row">
            <button type="button" class="cmh-home-update-pill ${state.updateAvailable ? 'is-update-new' : ''}" id="cmh-home-update-tile" ${state.updateChecking ? 'disabled' : ''} title="${state.updateAvailable ? `发现新版本 v${escHtml(state.latestVersion)}，点击立即更新` : '检查云端脚本更新'}">
              ${ico('refresh')}<span>${state.updateChecking ? '检查中...' : (state.updateAvailable ? '立即更新' : '检查更新')}</span>
            </button>
          </div>
          <div class="cmh-author-credit">
            <div>角色卡小助手ᗜ×ᗜ · 作者 <b>Choyi</b> · 反馈 <button type="button" class="cmh-credit-mail" id="cmh-copy-feedback-mail" style="font-size:8.5px;" title="点击复制反馈邮箱">choyi62ll@gmail.com</button></div>
            <div><b>禁止二传二改，仅限交流学习使用</b></div>
          </div>
        </div>
      </div>
    `;

    listEl.querySelectorAll('[data-go]').forEach((btn) => {
      btn.onclick = () => navigateTo(btn.dataset.go);
    });
    listEl.querySelector('#cmh-home-toggle-scroll-dock')?.addEventListener('click', () => {
      setScrollDockVisible(!state.scrollDockVisible);
    });
    listEl.querySelector('#cmh-home-sync-names')?.addEventListener('click', async () => {
      const pop = showNameSyncGuidePopover('正在核对并同步共享原名库...');
      const res = await loadCloudKnownNames('light');
      if (pop && res && res.message) {
        pop.setStatusText(res.message, !res.ok);
      }
    });
    listEl.querySelector('#cmh-home-update-tile')?.addEventListener('click', () => {
      if (state.updateAvailable) openScriptUpdateInstall();
      else void checkForScriptUpdate(true);
    });
    listEl.querySelector('#cmh-copy-feedback-mail')?.addEventListener('click', () => {
      void copyToClipboard('choyi62ll@gmail.com').then((ok) => {
        showToast(ok ? '已复制问题反馈邮箱：choyi62ll@gmail.com' : '反馈邮箱：choyi62ll@gmail.com', 'ok');
      });
    });
  }

  function renderFolderMgrListOnly() {
    if (state.view !== 'organize' || state.orgSubTab !== 'folders' || !listEl) return;
    const statusBox = listEl.querySelector('#fm-status');
    const listBox = listEl.querySelector('#fm-list');
    const refreshBtn = listEl.querySelector('#fm-refresh-btn');
    if (!listBox) return;

    const q = String(state.folderMgrQuery || '').trim().toLocaleLowerCase('zh-CN');
    const folders = state.orgFolders || [];
    const pendingN = folders.filter((f) => !state.folderMgrMembers.has(String(f.id))).length;

    const hl = (text) => {
      const s = String(text || '');
      if (!q) return escHtml(s);
      const idx = s.toLocaleLowerCase('zh-CN').indexOf(q);
      if (idx < 0) return escHtml(s);
      return `${escHtml(s.slice(0, idx))}<mark class="cmh-fm-mark">${escHtml(s.slice(idx, idx + q.length))}</mark>${escHtml(s.slice(idx + q.length))}`;
    };

    const rows = [];
    for (const f of folders) {
      const fid = String(f.id);
      const members = state.folderMgrMembers.get(fid);
      const allCards = Array.isArray(members) ? members : [];
      const count = Array.isArray(members) ? members.length : (typeof f.characterCnt === 'number' ? f.characterCnt : null);

      if (state.folderMgrOnlyEmpty && count !== 0) continue;

      const nameHit = !q || String(f.name || '').toLocaleLowerCase('zh-CN').includes(q);
      const cardHits = q ? allCards.filter((c) => `${getRoleRemark(c.id)} ${c.name}`.toLocaleLowerCase('zh-CN').includes(q) || c.id === q) : [];
      if (!nameHit && !cardHits.length) continue;
      rows.push({ f, fid, members, allCards, count, nameHit, cardHits });
    }

    if (refreshBtn) {
      refreshBtn.disabled = state.folderMgrLoading;
      refreshBtn.textContent = state.folderMgrLoading ? '读取中...' : '🔄 刷新全部';
    }
    if (statusBox) {
      statusBox.textContent = `共 ${folders.length} 个收藏夹${pendingN && state.folderMgrLoading ? `（正在读取收藏夹内角色，剩余 ${pendingN} 个）` : ''}${q || state.folderMgrOnlyEmpty ? ` · 当前匹配 ${rows.length} 个` : ''}`;
    }

    if (!rows.length) {
      listBox.innerHTML = `<div class="cmh-empty" style="padding:18px;">${folders.length ? '没有符合条件的收藏夹' : (state.folderMgrLoading ? '正在读取收藏夹...' : '暂无收藏夹，可在上方直接新建')}</div>`;
      return;
    }

    listBox.innerHTML = rows.map(({ f, fid, members, allCards, count, nameHit, cardHits }) => {
      const isOpen = state.folderMgrExpanded.has(fid) || Boolean(q && cardHits.length > 0);
      const shown = (q && !nameHit) ? cardHits : allCards;
      const countBadge = count === null ? '读取中' : `${count} 张`;
      return `
        <div class="cmh-fm-row">
          <div class="cmh-fm-head">
            <button type="button" class="cmh-fm-title-btn" data-fm-toggle="${escHtml(fid)}">
              <span>${isOpen ? '▾' : '▸'}</span>
              <span class="cmh-fm-name" title="${escHtml(f.name || '未命名')}">${hl(f.name || '未命名收藏夹')}</span>
              <span class="cmh-pill ${count === 0 ? 'unchatted' : 'vis-public'}" style="flex:0 0 auto;">${countBadge}</span>
            </button>
            <button type="button" class="cmh-btn danger" style="padding:3px 8px;font-size:11px;" data-fm-del="${escHtml(fid)}">🗑 删除</button>
          </div>
          ${isOpen ? `
            <div class="cmh-fm-cards">
              ${members && members.error
                ? `<div style="font-size:11px;color:#C25567;padding:4px;">读取失败：${escHtml(members.error)}</div>`
                : !Array.isArray(members)
                  ? `<div style="font-size:11px;color:#96908E;padding:4px;">正在读取收藏夹内角色...</div>`
                  : shown.length
                    ? shown.map((c) => `
                        <div class="cmh-fm-card-item">
                          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;" title="${escHtml(getRoleTitleTooltip(c))}">${hl(getRoleDisplayName(c))}</span>
                          <div style="display:flex;align-items:center;gap:4px;flex:0 0 auto;">
                            <a class="cmh-jump-link" href="${escHtml(getRoleUrl(c))}" target="_blank" rel="noopener">查看</a>
                            <button type="button" class="cmh-jump-link fm-remove-btn" data-fm-remove-fid="${escHtml(fid)}" data-fm-remove-cid="${escHtml(c.id)}" title="仅从该收藏夹移出，不会取消角色收藏">移出</button>
                          </div>
                        </div>
                      `).join('')
                    : `<div style="font-size:11px;color:#96908E;padding:4px;">空收藏夹</div>`
              }
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  function renderOrganizeView() {
    if (state.orgSubTab === 'pick') {
      const selectedGroup = state.orgAuthorGroups.find((g) => g.key === state.orgSelectedAuthorKey) || null;
      const pickedCount = selectedGroup
        ? selectedGroup.chars.filter((c) => state.orgPickSelectedCardIds.has(c.id)).length
        : 0;

      listEl.innerHTML = `
        <div class="cmh-org-card">
          <div class="cmh-tip-text">按作者 <b>UID</b> 筛选分组；已收藏或失效的角色不会被取消收藏。</div>
          <div class="cmh-btn-row">
            <button type="button" class="cmh-btn primary flex1" id="org-scan-authors" ${state.orgBusy ? 'disabled' : ''}>
              ${state.orgBusy ? '处理中...' : `${ico('refresh')}<span>扫描作者列表</span>`}
            </button>
            <button type="button" class="cmh-btn" id="org-sync-cloud-names" ${state.orgBusy || state.cloudNamesSyncing ? 'disabled' : ''} title="轻量同步云端共享原名库（已有备注/原名则跳过，不重复请求）">${ico('cloudSync')}<span>${state.cloudNamesSyncing ? '同步中...' : '同步原名'}</span></button>
            <button type="button" class="cmh-btn" id="org-refresh-folders" ${state.orgBusy ? 'disabled' : ''}>刷新</button>
          </div>
        </div>

        <div class="cmh-org-card">
          <div class="cmh-org-label">① 筛选并选择作者（共 ${state.orgAuthorGroups.length} 位）</div>
          <div class="cmh-search-row">
            <input type="text" class="cmh-input" id="org-author-search" autocomplete="off" placeholder="输入作者名或 UID 快速筛选..." value="${escHtml(state.orgAuthorSearch)}">
            <button type="button" class="cmh-btn ${String(state.orgAuthorSearch || '').trim().toLowerCase() === 'mufyer' ? 'active-toggle' : ''}" id="org-quick-mufyer" style="padding:5px 10px;font-size:11px;flex:0 0 auto;" title="一键填入 mufyer 快速筛选默认名作者">mufyer</button>
          </div>
          <select class="cmh-select" id="org-author-select" style="width:100%;"></select>

          ${selectedGroup ? `
            <div class="cmh-soft-box" style="padding:7px 9px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                <span style="font-size:12px;font-weight:700;color:#3E3431;">${escHtml(getAuthorDisplayName(selectedGroup.authorId, selectedGroup.authorName))}</span>
                <div style="display:flex;gap:4px;align-items:center;">
                  ${selectedGroup.authorId ? `<button type="button" class="cmh-uid-btn" id="org-edit-author-remark" title="给该作者设置全局备注，可选共享原名至云端原名库">${ico('edit')}<span>改备注</span></button>` : ''}
                  ${selectedGroup.authorId ? `<button type="button" class="cmh-uid-btn" id="org-copy-uid" title="点击复制完整 UID 并跳转按UID查询：${escHtml(selectedGroup.authorId)}">UID:${escHtml(selectedGroup.authorId.slice(0, 8))}</button>` : ''}
                </div>
              </div>
              <div class="cmh-btn-row">
                <button type="button" class="cmh-btn" id="org-pick-all" style="padding:3px 8px;font-size:11px;">☑ 全选</button>
                <button type="button" class="cmh-btn" id="org-pick-none" style="padding:3px 8px;font-size:11px;">☐ 全不选</button>
                <span style="font-size:11px;color:#766E6B;margin-left:auto;">已选 ${pickedCount}/${selectedGroup.chars.length} 张</span>
              </div>
              <div style="max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;background:rgba(255,255,255,0.75);padding:6px;border-radius:8px;border:1px solid var(--border);">
                ${selectedGroup.chars.map((c) => `
                  <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
                    <input type="checkbox" class="cmh-chk" style="margin:0;" data-org-card="${escHtml(c.id)}" ${state.orgPickSelectedCardIds.has(c.id) ? 'checked' : ''}>
                    <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(getRoleTitleTooltip(c))}">${escHtml(getRoleDisplayName(c))}</span>
                    <a class="cmh-jump-link" href="${escHtml(getRoleUrl(c))}" target="_blank" rel="noopener">查看</a>
                  </label>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="cmh-org-card">
          <div class="cmh-org-label">② 选择目标收藏夹</div>
          <input type="text" class="cmh-input" id="org-folder-search" autocomplete="off" placeholder="搜索已有收藏夹名称..." value="${escHtml(state.orgPickFolderSearch)}">
          <select class="cmh-select" id="org-folder-select" style="width:100%;"></select>
          <button type="button" class="cmh-btn sky" id="org-do-pick" ${state.orgBusy || !pickedCount || !state.orgPickTargetFolderId ? 'disabled' : ''}>
            📂 加入目标收藏夹（${pickedCount} 张）
          </button>
        </div>
      `;

      const authorSelectEl = listEl.querySelector('#org-author-select');
      const folderSelectEl = listEl.querySelector('#org-folder-select');

      const updateAuthorOptions = () => {
        const q = String(state.orgAuthorSearch || '').trim().toLocaleLowerCase('zh-CN');
        const filteredGroups = state.orgAuthorGroups.filter((g) => {
          const disp = getAuthorDisplayName(g.authorId, g.authorName);
          return !q || `${disp} ${g.authorName} ${g.authorId}`.toLocaleLowerCase('zh-CN').includes(q);
        });
        authorSelectEl.innerHTML = `
          <option value="">${state.orgAuthorGroups.length ? `-- 请选择作者（匹配 ${filteredGroups.length} 位）--` : '（请先点击上方扫描作者列表）'}</option>
          ${filteredGroups.map((g) => {
            const disp = getAuthorDisplayName(g.authorId, g.authorName);
            const uidTag = g.authorId ? `UID:${g.authorId.slice(0, 8)}` : '无UID';
            return `<option value="${escHtml(g.key)}" ${g.key === state.orgSelectedAuthorKey ? 'selected' : ''}>${escHtml(disp)} [${uidTag}]（${g.chars.length} 张）</option>`;
          }).join('')}
        `;
      };

      const updateFolderOptions = () => {
        const fq = String(state.orgPickFolderSearch || '').trim().toLocaleLowerCase('zh-CN');
        const filteredFolders = state.orgFolders.filter((f) =>
          !fq || String(f.name || '').toLocaleLowerCase('zh-CN').includes(fq)
        );
        folderSelectEl.innerHTML = `
          <option value="" ${!state.orgPickTargetFolderId ? 'selected' : ''}>-- 请选择目标收藏夹（匹配 ${filteredFolders.length} 个）--</option>
          <option value="__new__" ${state.orgPickTargetFolderId === '__new__' ? 'selected' : ''}>➕ 新建收藏夹...</option>
          ${filteredFolders.map((f) => `
            <option value="${escHtml(f.id)}" ${String(state.orgPickTargetFolderId) === String(f.id) ? 'selected' : ''}>${escHtml(f.name || '未命名')}（${f.characterCnt || 0} 张）</option>
          `).join('')}
        `;
      };

      updateAuthorOptions();
      updateFolderOptions();

      listEl.querySelector('#org-scan-authors').onclick = scanAuthorsForOrganize;
      listEl.querySelector('#org-sync-cloud-names')?.addEventListener('click', () => void loadCloudKnownNames('light'));
      listEl.querySelector('#org-refresh-folders').onclick = async () => {
        await refreshOrgFolders(false);
        updateFolderOptions();
      };

      const authorSearchEl = listEl.querySelector('#org-author-search');
      const mufyerBtnEl = listEl.querySelector('#org-quick-mufyer');
      const syncMufyerBtnState = () => {
        if (mufyerBtnEl) {
          mufyerBtnEl.classList.toggle('active-toggle', String(state.orgAuthorSearch || '').trim().toLowerCase() === 'mufyer');
        }
      };
      let aComp = false;
      authorSearchEl.addEventListener('compositionstart', () => { aComp = true; });
      authorSearchEl.addEventListener('compositionend', () => { aComp = false; state.orgAuthorSearch = authorSearchEl.value || ''; syncMufyerBtnState(); updateAuthorOptions(); });
      authorSearchEl.addEventListener('input', () => { if (aComp) return; state.orgAuthorSearch = authorSearchEl.value || ''; syncMufyerBtnState(); updateAuthorOptions(); });

      mufyerBtnEl?.addEventListener('click', () => {
        if (!state.orgAuthorGroups.length) {
          showToast('请先点击上方「扫描作者列表」', 'warn');
          return;
        }
        const isActive = String(state.orgAuthorSearch || '').trim().toLowerCase() === 'mufyer';
        state.orgAuthorSearch = isActive ? '' : 'mufyer';
        authorSearchEl.value = state.orgAuthorSearch;
        syncMufyerBtnState();
        updateAuthorOptions();
        if (!isActive) {
          const firstMufyer = state.orgAuthorGroups.find((g) => {
            const disp = getAuthorDisplayName(g.authorId, g.authorName);
            return `${disp} ${g.authorName} ${g.authorId}`.toLocaleLowerCase('zh-CN').includes('mufyer');
          });
          if (firstMufyer) {
            state.orgSelectedAuthorKey = firstMufyer.key;
            state.orgPickSelectedCardIds = new Set((firstMufyer.chars || []).map((c) => c.id));
            renderMainList();
          } else {
            showToast('当前作者列表中没有 mufyer 默认名作者', 'ok');
          }
        }
      });

      authorSelectEl.onchange = (e) => {
        state.orgSelectedAuthorKey = e.target.value;
        const g = state.orgAuthorGroups.find((x) => x.key === state.orgSelectedAuthorKey);
        state.orgPickSelectedCardIds = new Set((g?.chars || []).map((c) => c.id));
        renderMainList();
      };

      listEl.querySelector('#org-edit-author-remark')?.addEventListener('click', () => {
        if (selectedGroup?.authorId) editAuthorRemark(selectedGroup.authorId, selectedGroup.authorName);
      });
      listEl.querySelector('#org-copy-uid')?.addEventListener('click', () => {
        if (selectedGroup?.authorId) jumpToAuthorUidLookup(selectedGroup.authorId);
      });
      listEl.querySelector('#org-pick-all')?.addEventListener('click', () => {
        if (!selectedGroup) return;
        selectedGroup.chars.forEach((c) => state.orgPickSelectedCardIds.add(c.id));
        renderMainList();
      });
      listEl.querySelector('#org-pick-none')?.addEventListener('click', () => {
        state.orgPickSelectedCardIds.clear();
        renderMainList();
      });
      listEl.querySelectorAll('[data-org-card]').forEach((cb) => {
        cb.onchange = () => {
          const cid = cb.dataset.orgCard;
          if (cb.checked) state.orgPickSelectedCardIds.add(cid);
          else state.orgPickSelectedCardIds.delete(cid);
          renderMainList();
        };
      });

      const folderSearchEl = listEl.querySelector('#org-folder-search');
      let fComp = false;
      folderSearchEl.addEventListener('compositionstart', () => { fComp = true; });
      folderSearchEl.addEventListener('compositionend', () => { fComp = false; state.orgPickFolderSearch = folderSearchEl.value || ''; updateFolderOptions(); });
      folderSearchEl.addEventListener('input', () => { if (fComp) return; state.orgPickFolderSearch = folderSearchEl.value || ''; updateFolderOptions(); });

      folderSelectEl.onchange = (e) => {
        state.orgPickTargetFolderId = e.target.value;
        const btn = listEl.querySelector('#org-do-pick');
        if (btn) btn.disabled = state.orgBusy || !pickedCount || !state.orgPickTargetFolderId;
      };
      listEl.querySelector('#org-do-pick').onclick = executePickAuthorAddToFolder;
      return;
    }

    if (state.orgSubTab === 'uid') {
      const visibleUidCards = getVisibleUidCards();
      const selUidCount = visibleUidCards.filter((c) => state.orgUidSelectedIds.has(c.id)).length;
      const favN = state.orgUidCards.filter((c) => c.isFollowed).length;
      const chatN = state.orgUidCards.filter((c) => c.isChatted && !c.isFollowed).length;
      const noneN = state.orgUidCards.length - favN - chatN;

      listEl.innerHTML = `
        <div class="cmh-org-card">
          <div class="cmh-org-label">输入作者 UID 查找名下公开角色</div>
          <div class="cmh-search-row">
            <input type="text" class="cmh-input" id="uid-input" autocomplete="off" placeholder="粘贴作者 UID" value="${escHtml(state.orgUidInput)}">
            <button type="button" class="cmh-btn primary" id="uid-lookup-btn" ${state.orgBusy ? 'disabled' : ''}>${ico('scan')}<span>查找</span></button>
          </div>
          <div class="cmh-tip-text">默认全选，仅补充未收藏或不在目标收藏夹的角色，不影响原有收藏。</div>
        </div>

        ${state.orgUidCards.length ? `
          <div class="cmh-org-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;">
                <span style="font-size:13px;font-weight:800;color:#3E3431;">${escHtml(state.orgUidAuthorName)}</span>
                ${state.orgUidInput ? `<a class="cmh-jump-link" href="${escHtml(ORIGIN + '/profile/role?id=' + encodeURIComponent(state.orgUidInput))}" target="_blank" rel="noopener">${ico('link')}<span>作者主页</span></a>` : ''}
              </div>
              <span style="font-size:11px;color:#766E6B;">共 ${state.orgUidCards.length} 张 · 已藏 ${favN} · 聊过 ${chatN} · 未互动 ${noneN}</span>
            </div>

            <div class="cmh-inline-row">
              <span style="font-size:11px;color:#766E6B;">已勾选 <b>${selUidCount}</b> / ${visibleUidCards.length} 张</span>
              <button type="button" class="cmh-btn" id="uid-sel-all" style="padding:3px 9px;font-size:11px;margin-left:auto;">☑ 全选</button>
              <button type="button" class="cmh-btn" id="uid-sel-none" style="padding:3px 9px;font-size:11px;">☐ 取消全选</button>
            </div>

            <div style="max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;background:rgba(246,249,252,0.85);padding:6px;border-radius:10px;border:1px solid var(--border);">
              ${visibleUidCards.map((c) => {
                const tagHtml = c.isFollowed
                  ? `<span class="cmh-pill active">已收藏</span>`
                  : c.isChatted
                    ? `<span class="cmh-pill chatted">聊过</span>`
                    : `<span class="cmh-pill unknown">未互动</span>`;
                return `
                  <div style="display:flex;align-items:center;gap:7px;font-size:12px;padding:5px 6px;border-radius:8px;background:#fff;border:1px solid rgba(218,230,242,0.75);">
                    <input type="checkbox" class="cmh-chk" style="margin:0;" data-uid-card="${escHtml(c.id)}" ${state.orgUidSelectedIds.has(c.id) ? 'checked' : ''}>
                    <span class="cmh-name" style="flex:1;font-size:12px;cursor:pointer;" data-uid-toggle-row="${escHtml(c.id)}" title="${escHtml(getRoleTitleTooltip(c))}">${escHtml(getRoleDisplayName(c))}</span>
                    ${tagHtml}
                    <a class="cmh-jump-link" href="${escHtml(getRoleUrl(c))}" target="_blank" rel="noopener">查看</a>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="cmh-inline-row">
              <span style="font-size:12px;font-weight:700;color:#3E3431;">收藏夹：</span>
              <select class="cmh-select" id="uid-folder-select" style="flex:1;">
                <option value="" ${!state.orgUidTargetFolderId ? 'selected' : ''}>不加入收藏夹（仅收藏）</option>
                <option value="__new__" ${state.orgUidTargetFolderId === '__new__' ? 'selected' : ''}>➕ 新建收藏夹...</option>
                ${state.orgFolders.map((f) => `
                  <option value="${escHtml(f.id)}" ${String(state.orgUidTargetFolderId) === String(f.id) ? 'selected' : ''}>${escHtml(f.name || '未命名')}（${f.characterCnt || 0} 张）</option>
                `).join('')}
              </select>
            </div>

            <button type="button" class="cmh-btn sky" id="uid-do-btn" ${state.orgBusy || !selUidCount ? 'disabled' : ''}>
              ${state.orgUidTargetFolderId ? `加入目标收藏夹（已选 ${selUidCount} 张）` : `仅收藏选中项（${selUidCount} 张）`}
            </button>
          </div>
        ` : `<div class="cmh-empty">输入作者 UID 并点击「查找」，或在角色总览里直接点击任意作者的蓝色 <b>UID</b> 标签跳转。</div>`}
      `;

      const uidInput = listEl.querySelector('#uid-input');
      uidInput.addEventListener('input', (e) => { state.orgUidInput = e.target.value; });
      uidInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') void lookupAuthorByUid(); });
      listEl.querySelector('#uid-lookup-btn').onclick = () => void lookupAuthorByUid();

      if (state.orgUidCards.length) {
        listEl.querySelector('#uid-sel-all').onclick = () => {
          visibleUidCards.forEach((c) => state.orgUidSelectedIds.add(c.id));
          renderMainList();
        };
        listEl.querySelector('#uid-sel-none').onclick = () => {
          state.orgUidSelectedIds.clear();
          renderMainList();
        };
        listEl.querySelectorAll('[data-uid-card]').forEach((cb) => {
          cb.onchange = () => {
            const cid = cb.dataset.uidCard;
            if (cb.checked) state.orgUidSelectedIds.add(cid);
            else state.orgUidSelectedIds.delete(cid);
            renderMainList();
          };
        });
        listEl.querySelectorAll('[data-uid-toggle-row]').forEach((sp) => {
          sp.onclick = () => {
            const cid = sp.dataset.uidToggleRow;
            if (state.orgUidSelectedIds.has(cid)) state.orgUidSelectedIds.delete(cid);
            else state.orgUidSelectedIds.add(cid);
            renderMainList();
          };
        });
        listEl.querySelector('#uid-folder-select').onchange = (e) => {
          state.orgUidTargetFolderId = e.target.value;
          renderMainList();
        };
        listEl.querySelector('#uid-do-btn').onclick = executeUidAction;
      }
      return;
    }

    if (state.orgSubTab === 'single') {
      listEl.innerHTML = `
        <div class="cmh-org-card">
          <div class="cmh-org-label">① 搜索角色或标签（多标签空格隔开，或粘贴链接/ID 查询）</div>
          <div class="cmh-search-row">
            <input type="text" class="cmh-input" id="single-search-input" autocomplete="off" placeholder="多标签用空格隔开筛选（如 #校园 #纯爱），也可搜角色/作者或粘贴链接/ID" value="${escHtml(state.orgSingleQuery)}">
            <button type="button" class="cmh-btn primary" id="single-lookup-btn" ${state.orgBusy ? 'disabled' : ''}>查询</button>
          </div>
          <div class="cmh-inline-row">
            <span style="font-size:11px;color:#766E6B;" id="single-stats-line"></span>
            <button type="button" class="cmh-btn" id="single-sel-all" style="padding:3px 8px;font-size:11px;margin-left:auto;">☑ 全选</button>
            <button type="button" class="cmh-btn" id="single-sel-none" style="padding:3px 8px;font-size:11px;">☐ 清空</button>
          </div>
          <div id="single-results-box" style="max-height:200px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;background:rgba(246,249,252,0.85);padding:6px;border-radius:10px;border:1px solid var(--border);"></div>
        </div>

        <div class="cmh-org-card">
          <div class="cmh-org-label">② 选择目标收藏夹</div>
          <div class="cmh-search-row">
            <input type="text" class="cmh-input" id="single-folder-search" autocomplete="off" placeholder="搜索已有收藏夹名称..." value="${escHtml(state.orgSingleFolderSearch)}">
            <button type="button" class="cmh-btn" id="single-refresh-folders" ${state.orgBusy ? 'disabled' : ''}>刷新</button>
          </div>
          <select class="cmh-select" id="single-folder-select" style="width:100%;"></select>
          <button type="button" class="cmh-btn sky" id="single-do-btn" disabled></button>
        </div>
      `;

      const resBox = listEl.querySelector('#single-results-box');
      const statsLine = listEl.querySelector('#single-stats-line');
      const folderSel = listEl.querySelector('#single-folder-select');
      const doBtn = listEl.querySelector('#single-do-btn');

      const updateSingleResults = () => {
        const matches = getSingleSearchMatches();
        const selCount = matches.filter((c) => state.orgSingleSelectedIds.has(c.id)).length;
        statsLine.innerHTML = `匹配 ${matches.length} 张 · 已选 <b>${selCount}</b> 张`;
        doBtn.textContent = `📂 将选中的 ${selCount} 张加入指定收藏夹`;
        doBtn.disabled = state.orgBusy || !selCount || !state.orgSingleTargetFolderId;

        resBox.innerHTML = matches.length ? matches.slice(0, 80).map((c) => {
          const tags = (c.tags || []).slice(0, 8);
          const more = (c.tags || []).length > 8 ? `<span class="cmh-pill unknown">+${c.tags.length - 8}</span>` : '';
          return `
            <div style="flex-shrink:0;display:flex;flex-direction:column;gap:5px;font-size:12px;padding:7px 8px;border-radius:10px;background:#fff;border:1px solid rgba(218,230,242,0.8);">
              <div style="display:flex;align-items:center;gap:7px;">
                <input type="checkbox" class="cmh-chk" style="margin:0;" data-single-card="${escHtml(c.id)}" ${state.orgSingleSelectedIds.has(c.id) ? 'checked' : ''}>
                <div style="flex:1;min-width:0;cursor:pointer;" data-single-toggle="${escHtml(c.id)}">
                  <div style="font-weight:700;color:#3E3431;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(getRoleTitleTooltip(c))}">${escHtml(getRoleDisplayName(c))}</div>
                  <div style="font-size:10px;color:#96908E;display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:2px;">
                    <span>✍️ ${escHtml(getAuthorDisplayName(c.authorId, c.authorName))}</span>
                    ${c.authorId ? `<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(c.authorId)}" title="点击复制完整 UID 并跳转按UID查询：${escHtml(c.authorId)}">UID:${escHtml(c.authorId.slice(0, 6))}</button>` : ''}
                  </div>
                </div>
                ${c.isFav ? '<span class="cmh-pill active">已藏</span>' : '<span class="cmh-pill unchatted">未藏</span>'}
                <a class="cmh-jump-link" href="${escHtml(getRoleUrl(c))}" target="_blank" rel="noopener">查看</a>
              </div>
              ${tags.length ? `
                <div class="cmh-tags" style="margin-top:0;padding-left:24px;">
                  ${tags.map((t) => `<button type="button" class="cmh-tag" data-single-tag="${escHtml(t)}" title="按标签搜索">#${escHtml(t)}</button>`).join('')}${more}
                </div>
              ` : ''}
            </div>
          `;
        }).join('') : '<div class="cmh-empty" style="padding:16px;">未找到匹配的角色卡，可换个关键词或粘贴角色链接点击「查询」。</div>';

        resBox.querySelectorAll('[data-single-card]').forEach((cb) => {
          cb.onchange = () => {
            const cid = cb.dataset.singleCard;
            if (cb.checked) state.orgSingleSelectedIds.add(cid);
            else state.orgSingleSelectedIds.delete(cid);
            updateSingleResults();
          };
        });
        resBox.querySelectorAll('[data-single-toggle]').forEach((div) => {
          div.onclick = (e) => {
            if (e.target.closest('[data-jump-uid]')) return;
            const cid = div.dataset.singleToggle;
            if (state.orgSingleSelectedIds.has(cid)) state.orgSingleSelectedIds.delete(cid);
            else state.orgSingleSelectedIds.add(cid);
            updateSingleResults();
          };
        });
        resBox.querySelectorAll('[data-jump-uid]').forEach((uidBtn) => {
          uidBtn.onclick = (e) => {
            e.stopPropagation();
            jumpToAuthorUidLookup(uidBtn.dataset.jumpUid);
          };
        });
        resBox.querySelectorAll('[data-single-tag]').forEach((tb) => {
          tb.onclick = (e) => {
            e.stopPropagation();
            state.orgSingleQuery = toggleTagTokenInQuery(state.orgSingleQuery, tb.dataset.singleTag);
            const inp = listEl.querySelector('#single-search-input');
            if (inp) inp.value = state.orgSingleQuery;
            updateSingleResults();
          };
        });
      };

      const updateSingleFolders = () => {
        const fq = String(state.orgSingleFolderSearch || '').trim().toLocaleLowerCase('zh-CN');
        const filteredFolders = state.orgFolders.filter((f) => !fq || String(f.name || '').toLocaleLowerCase('zh-CN').includes(fq));
        folderSel.innerHTML = `
          <option value="" ${!state.orgSingleTargetFolderId ? 'selected' : ''}>-- 请选择目标收藏夹（匹配 ${filteredFolders.length} 个）--</option>
          <option value="__new__" ${state.orgSingleTargetFolderId === '__new__' ? 'selected' : ''}>➕ 新建收藏夹...</option>
          ${filteredFolders.map((f) => `
            <option value="${escHtml(f.id)}" ${String(state.orgSingleTargetFolderId) === String(f.id) ? 'selected' : ''}>${escHtml(f.name || '未命名')}（${f.characterCnt || 0} 张）</option>
          `).join('')}
        `;
      };

      updateSingleFolders();
      updateSingleResults();

      const sInput = listEl.querySelector('#single-search-input');
      let sComp = false;
      sInput.addEventListener('compositionstart', () => { sComp = true; });
      sInput.addEventListener('compositionend', () => { sComp = false; state.orgSingleQuery = sInput.value || ''; updateSingleResults(); });
      sInput.addEventListener('input', () => { if (sComp) return; state.orgSingleQuery = sInput.value || ''; updateSingleResults(); });
      sInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') void lookupSingleCardByIdOrUrl(); });

      listEl.querySelector('#single-lookup-btn').onclick = () => void lookupSingleCardByIdOrUrl();
      listEl.querySelector('#single-sel-all').onclick = () => {
        getSingleSearchMatches().slice(0, 80).forEach((c) => state.orgSingleSelectedIds.add(c.id));
        updateSingleResults();
      };
      listEl.querySelector('#single-sel-none').onclick = () => {
        state.orgSingleSelectedIds.clear();
        updateSingleResults();
      };

      const sfInput = listEl.querySelector('#single-folder-search');
      let sfComp = false;
      sfInput.addEventListener('compositionstart', () => { sfComp = true; });
      sfInput.addEventListener('compositionend', () => { sfComp = false; state.orgSingleFolderSearch = sfInput.value || ''; updateSingleFolders(); });
      sfInput.addEventListener('input', () => { if (sfComp) return; state.orgSingleFolderSearch = sfInput.value || ''; updateSingleFolders(); });

      listEl.querySelector('#single-refresh-folders').onclick = async () => {
        await refreshOrgFolders(false);
        updateSingleFolders();
      };
      folderSel.onchange = (e) => {
        state.orgSingleTargetFolderId = e.target.value;
        updateSingleResults();
      };
      doBtn.onclick = executeSingleCardsAddToFolder;
      return;
    }

    if (state.orgSubTab === 'orphan') {
      listEl.innerHTML = `
        <div class="cmh-org-card">
          <div class="cmh-tip-text">核对全部收藏夹，找出不在任何收藏夹中的已收藏角色（自动排除已删/下架，保留分享失效角色），支持批量加入收藏夹。</div>
          <div class="cmh-btn-row">
            <button type="button" class="cmh-btn primary flex1" id="orphan-scan-btn" ${state.orphanScanning || state.orgBusy ? 'disabled' : ''}>
              ${state.orphanScanning ? '正在核对收藏夹...' : `${ico('scan')}<span>开始扫描</span>`}
            </button>
          </div>
        </div>

        ${state.orphanScannedOnce ? `
          <div class="cmh-org-card">
            <div class="cmh-search-row">
              <input type="text" class="cmh-input" id="orphan-search-input" autocomplete="off" placeholder="多标签用空格隔开筛选（如 #校园 #纯爱），或搜角色/作者..." value="${escHtml(state.orphanQuery)}">
              <button type="button" class="cmh-btn" id="orphan-sel-all" style="padding:5px 8px;font-size:11px;">☑ 全选</button>
              <button type="button" class="cmh-btn" id="orphan-sel-none" style="padding:5px 8px;font-size:11px;">☐ 清空</button>
            </div>
            <div id="orphan-stats-line" style="font-size:11px;color:#766E6B;"></div>
            <div id="orphan-list-box" style="max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;background:rgba(246,249,252,0.85);padding:6px;border-radius:10px;border:1px solid var(--border);"></div>
          </div>

          <div class="cmh-org-card">
            <div class="cmh-org-label">选择目标收藏夹</div>
            <div class="cmh-search-row">
              <input type="text" class="cmh-input" id="orphan-folder-search" autocomplete="off" placeholder="搜索已有收藏夹名称..." value="${escHtml(state.orphanFolderSearch)}">
              <button type="button" class="cmh-btn" id="orphan-refresh-folders" ${state.orgBusy ? 'disabled' : ''}>刷新</button>
            </div>
            <select class="cmh-select" id="orphan-folder-select" style="width:100%;"></select>
            <button type="button" class="cmh-btn sky" id="orphan-do-btn" disabled></button>
          </div>
        ` : `<div class="cmh-empty">点击上方「开始扫描」即可核对不在收藏夹的角色。</div>`}
      `;

      listEl.querySelector('#orphan-scan-btn').onclick = scanOrphanRoles;

      if (state.orphanScannedOnce) {
        const listBox = listEl.querySelector('#orphan-list-box');
        const statsLine = listEl.querySelector('#orphan-stats-line');
        const folderSel = listEl.querySelector('#orphan-folder-select');
        const doBtn = listEl.querySelector('#orphan-do-btn');

        const getFilteredOrphans = () => state.orphanRoles.filter((r) => !isRoleRemovedOrDeleted(r) && matchesSearch(r, state.orphanQuery));

        const updateOrphanList = () => {
          const items = getFilteredOrphans();
          const selCount = items.filter((c) => state.orphanSelectedIds.has(c.id)).length;
          statsLine.innerHTML = `共 ${state.orphanRoles.length} 张 · 当前显示 ${items.length} 张 · 已勾选 <b>${selCount}</b> 张`;
          doBtn.textContent = `📂 将选中的 ${selCount} 张加入指定收藏夹`;
          doBtn.disabled = state.orgBusy || state.orphanScanning || !selCount || !state.orphanTargetFolderId;

          listBox.innerHTML = items.length ? items.slice(0, 120).map((c) => {
            const tags = (c.tags || []).slice(0, 6);
            return `
              <div style="flex-shrink:0;display:flex;flex-direction:column;gap:4px;font-size:12px;padding:7px 8px;border-radius:9px;background:#fff;border:1px solid rgba(218,230,242,0.8);">
                <div style="display:flex;align-items:center;gap:7px;">
                  <input type="checkbox" class="cmh-chk" style="margin:0;" data-orphan-chk="${escHtml(c.id)}" ${state.orphanSelectedIds.has(c.id) ? 'checked' : ''}>
                  <div style="flex:1;min-width:0;cursor:pointer;" data-orphan-toggle="${escHtml(c.id)}">
                    <div style="font-weight:700;color:#3E3431;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(getRoleTitleTooltip(c))}">${escHtml(getRoleDisplayName(c))}</div>
                    <div style="font-size:10px;color:#96908E;display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:2px;">
                      <span>✍️ ${escHtml(getAuthorDisplayName(c.authorId, c.authorName))}</span>
                      ${c.authorId ? `<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(c.authorId)}" title="点击复制完整 UID 并跳转按UID查询：${escHtml(c.authorId)}">UID:${escHtml(c.authorId.slice(0, 6))}</button>` : ''}
                      ${isRoleLinkExpired(c) ? '<span class="cmh-pill expired">分享失效</span>' : ''}
                    </div>
                  </div>
                  <a class="cmh-jump-link" href="${escHtml(getRoleUrl(c))}" target="_blank" rel="noopener">查看</a>
                </div>
                ${tags.length ? `
                  <div class="cmh-tags" style="margin-top:0;padding-left:24px;">
                    ${tags.map((t) => `<button type="button" class="cmh-tag" data-orphan-tag="${escHtml(t)}" title="点击添加/取消该标签筛选">#${escHtml(t)}</button>`).join('')}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('') : '<div class="cmh-empty" style="padding:16px;">没有符合条件的角色卡</div>';

          listBox.querySelectorAll('[data-orphan-chk]').forEach((cb) => {
            cb.onchange = () => {
              const cid = cb.dataset.orphanChk;
              if (cb.checked) state.orphanSelectedIds.add(cid);
              else state.orphanSelectedIds.delete(cid);
              updateOrphanList();
            };
          });
          listBox.querySelectorAll('[data-orphan-toggle]').forEach((div) => {
            div.onclick = (e) => {
              if (e.target.closest('[data-jump-uid]')) return;
              const cid = div.dataset.orphanToggle;
              if (state.orphanSelectedIds.has(cid)) state.orphanSelectedIds.delete(cid);
              else state.orphanSelectedIds.add(cid);
              updateOrphanList();
            };
          });
          listBox.querySelectorAll('[data-jump-uid]').forEach((uidBtn) => {
            uidBtn.onclick = (e) => {
              e.stopPropagation();
              jumpToAuthorUidLookup(uidBtn.dataset.jumpUid);
            };
          });
          listBox.querySelectorAll('[data-orphan-tag]').forEach((tb) => {
            tb.onclick = (e) => {
              e.stopPropagation();
              state.orphanQuery = toggleTagTokenInQuery(state.orphanQuery, tb.dataset.orphanTag);
              const inp = listEl.querySelector('#orphan-search-input');
              if (inp) inp.value = state.orphanQuery;
              updateOrphanList();
            };
          });
        };

        const updateOrphanFolders = () => {
          const fq = String(state.orphanFolderSearch || '').trim().toLocaleLowerCase('zh-CN');
          const filteredFolders = state.orgFolders.filter((f) => !fq || String(f.name || '').toLocaleLowerCase('zh-CN').includes(fq));
          folderSel.innerHTML = `
            <option value="" ${!state.orphanTargetFolderId ? 'selected' : ''}>-- 请选择目标收藏夹（匹配 ${filteredFolders.length} 个）--</option>
            <option value="__new__" ${state.orphanTargetFolderId === '__new__' ? 'selected' : ''}>➕ 新建收藏夹...</option>
            ${filteredFolders.map((f) => `
              <option value="${escHtml(f.id)}" ${String(state.orphanTargetFolderId) === String(f.id) ? 'selected' : ''}>${escHtml(f.name || '未命名')}（${f.characterCnt || 0} 张）</option>
            `).join('')}
          `;
        };

        updateOrphanFolders();
        updateOrphanList();

        const oSearch = listEl.querySelector('#orphan-search-input');
        let oComp = false;
        oSearch.addEventListener('compositionstart', () => { oComp = true; });
        oSearch.addEventListener('compositionend', () => { oComp = false; state.orphanQuery = oSearch.value || ''; updateOrphanList(); });
        oSearch.addEventListener('input', () => { if (oComp) return; state.orphanQuery = oSearch.value || ''; updateOrphanList(); });

        listEl.querySelector('#orphan-sel-all').onclick = () => {
          getFilteredOrphans().slice(0, 120).forEach((c) => state.orphanSelectedIds.add(c.id));
          updateOrphanList();
        };
        listEl.querySelector('#orphan-sel-none').onclick = () => {
          state.orphanSelectedIds.clear();
          updateOrphanList();
        };

        const ofSearch = listEl.querySelector('#orphan-folder-search');
        let ofComp = false;
        ofSearch.addEventListener('compositionstart', () => { ofComp = true; });
        ofSearch.addEventListener('compositionend', () => { ofComp = false; state.orphanFolderSearch = ofSearch.value || ''; updateOrphanFolders(); });
        ofSearch.addEventListener('input', () => { if (ofComp) return; state.orphanFolderSearch = ofSearch.value || ''; updateOrphanFolders(); });

        listEl.querySelector('#orphan-refresh-folders').onclick = async () => {
          await refreshOrgFolders(false);
          updateOrphanFolders();
        };
        folderSel.onchange = (e) => {
          state.orphanTargetFolderId = e.target.value;
          updateOrphanList();
        };
        doBtn.onclick = executeOrphanAddToFolder;
      }
      return;
    }

    // 子页 4：收藏夹整理（新增、搜索收藏夹与角色、删除）
    listEl.innerHTML = `
      <div class="cmh-org-card">
        <div class="cmh-org-label">新增收藏夹</div>
        <div class="cmh-search-row">
          <input type="text" class="cmh-input" id="fm-new-name" autocomplete="off" maxlength="60" placeholder="输入新收藏夹名称..." value="${escHtml(state.folderMgrNewName)}">
          <button type="button" class="cmh-btn primary" id="fm-create-btn">新增</button>
        </div>
        <div class="cmh-tip-text">删除收藏夹或移出角色仅操作分组，不会取消角色收藏。</div>
      </div>

      <div class="cmh-org-card">
        <div class="cmh-search-row">
          <input type="text" class="cmh-input" id="fm-search-input" autocomplete="off" placeholder="搜索收藏夹名称或其中的角色..." value="${escHtml(state.folderMgrQuery)}">
          <button type="button" class="cmh-btn ${state.folderMgrOnlyEmpty ? 'active-toggle' : ''}" id="fm-only-empty">只看空收藏夹</button>
          <button type="button" class="cmh-btn" id="fm-refresh-btn">🔄 刷新全部</button>
        </div>
        <div id="fm-status" style="font-size:11px;color:#766E6B;"></div>
        <div id="fm-list" style="display:flex;flex-direction:column;gap:6px;"></div>
      </div>
    `;

    const newNameInput = listEl.querySelector('#fm-new-name');
    newNameInput.addEventListener('input', () => { state.folderMgrNewName = newNameInput.value || ''; });
    newNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') void createFolderFromManager(); });
    listEl.querySelector('#fm-create-btn').onclick = () => void createFolderFromManager();

    const fmSearch = listEl.querySelector('#fm-search-input');
    let fmComp = false;
    fmSearch.addEventListener('compositionstart', () => { fmComp = true; });
    fmSearch.addEventListener('compositionend', () => { fmComp = false; state.folderMgrQuery = fmSearch.value || ''; renderFolderMgrListOnly(); });
    fmSearch.addEventListener('input', () => { if (fmComp) return; state.folderMgrQuery = fmSearch.value || ''; renderFolderMgrListOnly(); });

    const onlyEmptyBtn = listEl.querySelector('#fm-only-empty');
    onlyEmptyBtn.onclick = () => {
      state.folderMgrOnlyEmpty = !state.folderMgrOnlyEmpty;
      onlyEmptyBtn.classList.toggle('active-toggle', state.folderMgrOnlyEmpty);
      renderFolderMgrListOnly();
    };
    listEl.querySelector('#fm-refresh-btn').onclick = () => void loadFolderManagerData();

    const fmListBox = listEl.querySelector('#fm-list');
    fmListBox.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('[data-fm-toggle]');
      if (toggleBtn) {
        const fid = toggleBtn.dataset.fmToggle;
        if (state.folderMgrExpanded.has(fid)) state.folderMgrExpanded.delete(fid);
        else state.folderMgrExpanded.add(fid);
        renderFolderMgrListOnly();
        return;
      }
      const rmBtn = e.target.closest('[data-fm-remove-cid]');
      if (rmBtn) {
        const fid = rmBtn.dataset.fmRemoveFid;
        const cid = rmBtn.dataset.fmRemoveCid;
        const folder = state.orgFolders.find((x) => String(x.id) === fid);
        const members = state.folderMgrMembers.get(fid);
        const charItem = Array.isArray(members) ? members.find((x) => String(x.id) === cid) : null;
        if (folder && charItem) void removeCharFromFolderInManager(folder, charItem);
        return;
      }
      const delBtn = e.target.closest('[data-fm-del]');
      if (delBtn) {
        const fid = delBtn.dataset.fmDel;
        const folder = state.orgFolders.find((x) => String(x.id) === fid);
        if (folder) void deleteFolderFromManager(folder);
      }
    });

    renderFolderMgrListOnly();
  }

  function renderCardHtml(r, opts = {}) {
    const { showCheck = false, checked = false, isPageItem = false } = opts;
    const statusCls = r.linkStatus === 'active' ? 'active' : r.linkStatus === 'expired' ? 'expired' : r.linkStatus === 'deleted' ? 'deleted' : 'unknown';
    const visCls = r.visibility === '公开' ? 'vis-public' : r.visibility === '仅链接' ? 'vis-link' : r.visibility === '私密' ? 'vis-private' : '';
    const displayName = getRoleDisplayName(r);
    const remark = getRoleRemark(r.id);
    const isRemoved = isRoleRemovedOrDeleted(r);
    const avatarHtml = r.avatarUrl
      ? `<img class="cmh-avatar" src="${escHtml(r.avatarUrl)}" loading="lazy" alt="">`
      : `<div class="cmh-avatar-ph">${escHtml((displayName || '?').slice(0, 1))}</div>`;
    const tags = (r.tags || []).slice(0, 8);
    const moreTags = (r.tags || []).length > 8 ? `<span class="cmh-pill unknown">+${r.tags.length - 8}</span>` : '';

    return `
      <div class="cmh-card ${checked ? 'checked' : ''}" data-card-id="${escHtml(r.id)}">
        ${showCheck ? `<input type="checkbox" class="cmh-chk" data-chk-id="${escHtml(r.id)}" ${checked ? 'checked' : ''}>` : ''}
        ${avatarHtml}
        <div class="cmh-card-body">
          <div class="cmh-card-top">
            <a class="cmh-name" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener" title="${escHtml(getRoleTitleTooltip(r))}">${escHtml(displayName)}</a>
            <button type="button" class="cmh-star ${r.isFav ? 'fav' : ''}" data-toggle-fav="${escHtml(r.id)}" title="${r.isFav ? '取消收藏' : '收藏（优先跳转分享页，不加入收藏夹）'}">${r.isFav ? '★' : '☆'}</button>
          </div>
          <div class="cmh-meta">
            <span>✍️ ${escHtml(getAuthorDisplayName(r.authorId, r.authorName))}</span>
            ${r.authorId ? `<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(r.authorId)}" title="点击复制完整 UID 并查看该作者作品：${escHtml(r.authorId)}">UID:${escHtml(r.authorId.slice(0, 6))}</button>` : ''}
            ${!isPageItem ? `<span class="cmh-pill ${statusCls}">${escHtml(getStatusLabel(r))}</span>` : ''}
            ${remark ? `<span class="cmh-pill vis-private" title="平台原名：${escHtml(r.name)}">已备注</span>` : ''}
            ${r.visibility && r.visibility !== '未知' ? `<span class="cmh-pill ${visCls}">${escHtml(r.visibility)}</span>` : ''}
            ${isPageItem
              ? `<span class="cmh-pill ${r.favoriteKnown ? (r.isFav ? 'active' : 'unchatted') : 'unknown'}">${r.favoriteKnown ? (r.isFav ? '已收藏' : '未收藏') : '状态待核对'}</span>`
              : `<span class="cmh-pill ${r.hasChatHistory ? 'chatted' : 'unchatted'}">${r.hasChatHistory ? '已聊' : '未聊'}</span>`
            }
          </div>
          ${r.detailError && r.linkStatus === 'unknown' ? `<div style="margin-top:3px;font-size:10px;color:#b45309;">原因：${escHtml(r.detailError)}</div>` : ''}
          ${tags.length ? `
            <div class="cmh-tags">
              ${tags.map((t) => `<button type="button" class="cmh-tag" data-click-tag="${escHtml(t)}" title="点击搜索标签 #${escHtml(t)}">#${escHtml(t)}</button>`).join('')}${moreTags}
            </div>
          ` : ''}
          <div class="cmh-card-footer">
            <a class="cmh-jump-link" href="${escHtml(isPageItem ? getRoleUrl(r) : getSessionUrl(r))}" target="_blank" rel="noopener">${ico('link')}<span>${isPageItem ? '查看角色' : '打开对话'}</span></a>
            ${(!isPageItem && (isRemoved || remark)) ? `<button type="button" class="cmh-jump-link secondary" data-edit-remark="${escHtml(r.id)}" title="为已下架/已删除角色设置自定义备注，全页面同步显示">${ico('edit')}<span>改备注</span></button>` : ''}
            <button type="button" class="cmh-jump-link secondary" data-quick-folder="${escHtml(r.id)}" style="margin-left:auto;">${ico('folder')}<span>加入指定收藏夹</span></button>
          </div>
        </div>
      </div>
    `;
  }

  function getVisiblePageRoles() {
    const q = String(state.pageSearchQuery || '').trim().toLocaleLowerCase('zh-CN');
    return state.pageRoles.filter((r) => {
      if (state.pageOnlyUnfav && r.favoriteKnown && r.isFav) return false;
      if (!q) return true;
      return `${getRoleRemark(r.id)} ${r.name} ${r.authorName} ${r.authorId} ${(r.tags || []).join(' ')}`.toLocaleLowerCase('zh-CN').includes(q);
    });
  }


  function renderAccountsView() {
    const today = getTodayDateKey();
    const curInfo = state.currentAccountInfo;
    const matchedCur = findMatchedSavedAccount(curInfo);
    const busy = state.accountSwitching || state.accountCheckinRunning;

    const renderCheckInBadge = (obj) => {
      if (!obj) return '<span class="cmh-pill unknown">未检测</span>';
      if (obj.lastCheckInDate === today || obj.needCheckIn === false) {
        const rewardText = obj.lastCheckInReward > 0 ? ` +${formatGemNumber(obj.lastCheckInReward)}` : '';
        return `<span class="cmh-pill active">今日已签${escHtml(rewardText)}</span>`;
      }
      if (obj.needCheckIn === true) {
        return '<span class="cmh-pill expired">今日未签</span>';
      }
      return '<span class="cmh-pill unknown">待签到</span>';
    };

    const renderAccountAvatarHtml = (obj, fallbackLabel) => {
      const av = String(obj?.avatarUrl || '').trim();
      const ch = String(fallbackLabel || obj?.note || obj?.username || '?').trim().slice(0, 1) || '?';
      if (av) {
        return `<img class="cmh-acc-avatar" src="${escHtml(av)}" loading="lazy" alt="" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"><div class="cmh-acc-avatar-ph" style="display:none;">${escHtml(ch)}</div>`;
      }
      return `<div class="cmh-acc-avatar-ph">${escHtml(ch)}</div>`;
    };

    const renderGemDetailsHtml = (obj) => {
      if (!obj || obj.totalGem == null) {
        return '<div class="cmh-acc-gem-box"><span>剩余口粮：暂未读取（签到或刷新后显示）</span></div>';
      }
      const details = [];
      if (obj.freeGem != null) details.push(`猫粮 ${formatGemNumber(obj.freeGem)}`);
      if (obj.paidGem != null) details.push(`罐头 ${formatGemNumber(obj.paidGem)}`);
      if (obj.rebateGem != null) details.push(`鱼干 ${formatGemNumber(obj.rebateGem)}`);
      const vipBadges = getAccountVipBadges(obj);
      const vipHtml = vipBadges.length
        ? vipBadges.map((b) => `<span class="cmh-vip-pill ${b.level}">${escHtml(b.text)}</span>`).join('')
        : '<span class="cmh-vip-pill none">无会员</span>';
      return `
        <div class="cmh-acc-gem-box">
          <div class="cmh-acc-gem-left">
            <div class="cmh-acc-gem-total">
              <b style="color:#3E3431;font-size:11.5px;">剩余口粮 ${escHtml(formatGemNumber(obj.totalGem))}</b>
            </div>
            ${details.length ? `<div class="cmh-acc-gem-sub">${escHtml(details.join(' · '))}</div>` : ''}
          </div>
          <div class="cmh-acc-vip-col">${vipHtml}</div>
        </div>
      `;
    };

    const curBannerHtml = curInfo && !matchedCur ? `
      <div class="cmh-acc-card is-current">
        <div class="cmh-acc-head-row">
          ${renderAccountAvatarHtml(curInfo, curInfo.username || '我')}
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(curInfo.username || '当前登录账号')}</span>
              <span class="cmh-pill vis-public">当前登录 · 未保存</span>
              ${renderCheckInBadge(curInfo)}
            </div>
            <div style="font-size:10px;color:#766E6B;margin-top:2px;">
              ${curInfo.maskedEmail ? `邮箱：${escHtml(curInfo.maskedEmail)}` : ''}${curInfo.lastCheckInAt ? ` · 签到时间 ${escHtml(curInfo.lastCheckInAt)}` : ''}
            </div>
          </div>
        </div>
        ${renderGemDetailsHtml(curInfo)}
        <div class="cmh-card-footer" style="margin-top:0;padding-top:6px;">
          <button type="button" class="cmh-jump-link" id="acc-cur-save" ${busy ? 'disabled' : ''}>${ico('plus')}<span>保存此账号</span></button>
          <button type="button" class="cmh-jump-link secondary" id="acc-cur-refresh" ${busy ? 'disabled' : ''}>${ico('refresh')}<span>刷新余额</span></button>
        </div>
      </div>
    ` : '';

    const cardsHtml = state.savedAccounts.map((acc) => {
      const isCur = matchedCur?.id === acc.id;
      const isRefreshing = state.accountRefreshingId === acc.id;
      return `
        <div class="cmh-acc-card ${isCur ? 'is-current' : ''}">
          <div class="cmh-acc-head-row">
            ${renderAccountAvatarHtml(acc, acc.note)}
            <div style="min-width:0;flex:1;">
              <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(acc.note)}</span>
                ${isCur ? '<span class="cmh-pill vis-public">当前登录</span>' : ''}
                ${renderCheckInBadge(acc)}
                <span class="cmh-pill ${acc.hasPwd ? 'chatted' : 'unknown'}">${acc.hasPwd ? '已存密码' : '仅填表'}</span>
              </div>
              <div style="font-size:10px;color:#766E6B;margin-top:3px;word-break:break-all;">
                ${escHtml(acc.email)}${acc.username && acc.username !== acc.note ? ` · ${escHtml(acc.username)}` : ''}
              </div>
              ${acc.lastCheckInAt ? `<div style="font-size:9.5px;color:#8D8784;margin-top:2px;">最近签到：${escHtml(acc.lastCheckInAt)}</div>` : ''}
              ${acc.lastErr ? `<div style="font-size:10px;color:#B85265;margin-top:2px;">上次提示：${escHtml(acc.lastErr)}</div>` : ''}
            </div>
          </div>
          ${renderGemDetailsHtml(acc)}
          <div class="cmh-card-footer" style="margin-top:0;padding-top:6px;">
            ${!isCur ? `<button type="button" class="cmh-jump-link" data-acc-switch="${escHtml(acc.id)}" ${busy ? 'disabled' : ''}>${ico('switchAcc')}<span>${acc.hasPwd ? '一键切换' : '填表切换'}</span></button>` : ''}
            <button type="button" class="cmh-jump-link secondary" data-acc-refresh="${escHtml(acc.id)}" ${busy || isRefreshing ? 'disabled' : ''}>${ico('refresh')}<span>${isRefreshing ? '查询中...' : (isCur ? '刷新余额' : '签到/刷新')}</span></button>
            <button type="button" class="cmh-jump-link secondary" data-acc-edit="${escHtml(acc.id)}" ${busy ? 'disabled' : ''}>${ico('edit')}<span>编辑</span></button>
            <button type="button" class="cmh-jump-link danger-soft" data-acc-del="${escHtml(acc.id)}" ${busy ? 'disabled' : ''} style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
          </div>
        </div>
      `;
    }).join('');

    listEl.innerHTML = `
      ${curBannerHtml}
      ${cardsHtml || (!curBannerHtml ? `<div class="cmh-empty">还没有保存任何账号。<br>如果已登录 Mufy，稍候片刻会自动显示当前账号卡片；也可直接点上方「添加账号」录入。</div>` : `<div class="cmh-empty" style="padding:18px 12px;">还没有保存账号，点击上方「保存此账号」或「添加账号」开始管理多账号。</div>`)}
    `;

    listEl.querySelector('#acc-cur-save')?.addEventListener('click', () => void openAccountEditorModal(null, true));
    listEl.querySelector('#acc-cur-refresh')?.addEventListener('click', () => void syncCurrentAccountSnapshot(false));
    listEl.querySelectorAll('[data-acc-switch]').forEach((btn) => {
      btn.onclick = () => {
        const acc = state.savedAccounts.find((a) => a.id === btn.dataset.accSwitch);
        if (acc) void switchToAccount(acc);
      };
    });
    listEl.querySelectorAll('[data-acc-refresh]').forEach((btn) => {
      btn.onclick = () => {
        const acc = state.savedAccounts.find((a) => a.id === btn.dataset.accRefresh);
        if (acc) void refreshSingleSavedAccount(acc);
      };
    });
    listEl.querySelectorAll('[data-acc-edit]').forEach((btn) => {
      btn.onclick = () => {
        const acc = state.savedAccounts.find((a) => a.id === btn.dataset.accEdit);
        if (acc) void openAccountEditorModal(acc, false);
      };
    });
    listEl.querySelectorAll('[data-acc-del]').forEach((btn) => {
      btn.onclick = () => {
        const acc = state.savedAccounts.find((a) => a.id === btn.dataset.accDel);
        if (acc) void deleteSavedAccount(acc);
      };
    });
  }

  function renderChatView() {
    if (!state.roles.length) {
      listEl.innerHTML = `<div class="cmh-empty">暂无角色数据，请先在「角色总览」扫描全部角色。</div>`;
      return;
    }
    const items = getChatOrganizerRoles(true);
    if (!items.length) {
      const tip = state.chatStatusFilter === 'no-msg' || state.chatStatusFilter === 'has-msg'
        ? '当前筛选下没有已检测角色，请先点击上方按钮检测聊天记录。'
        : '当前条件下没有匹配的角色。';
      listEl.innerHTML = `<div class="cmh-empty">${tip}</div>`;
      return;
    }

    const showCheck = state.chatStatusFilter === 'no-msg';
    const jobBusy = Boolean(state.archiveExportJob);
    const html = items.map((r) => {
      const m = state.chatMetaMap.get(r.id);
      const canGreet = !isRoleInvalid(r);
      const checked = showCheck && canGreet && state.chatSelectedIds.has(r.id);
      const visCls = r.visibility === '公开' ? 'vis-public' : r.visibility === '仅链接' ? 'vis-link' : 'vis-private';
      const displayName = getRoleDisplayName(r);
      const remark = getRoleRemark(r.id);
      const isRemoved = isRoleRemovedOrDeleted(r);
      const isExpired = isRoleLinkExpired(r);
      const avatarHtml = r.avatarUrl
        ? `<img class="cmh-avatar" src="${escHtml(r.avatarUrl)}" loading="lazy" alt="">`
        : `<div class="cmh-avatar-ph">${escHtml((displayName || '?').slice(0, 1))}</div>`;

      let chatBadge = '<span class="cmh-pill unknown">未检测</span>';
      let timeText = '';
      if (m) {
        if (m.error) {
          chatBadge = '<span class="cmh-pill deleted">检测失败</span>';
        } else if (m.total === 0) {
          chatBadge = '<span class="cmh-pill unchatted">0 轮 · 无记录</span>';
        } else {
          const rds = Math.floor(m.total / 2);
          if (rds > 450) {
            chatBadge = `<button type="button" class="cmh-pill expired" style="border:1px solid rgba(224,186,120,0.65);cursor:pointer;" data-chat-exp="${escHtml(r.id)}" title="超过 450 轮（当前约 ${rds} 轮）：通过角色对话页面存档后再载入疑似会导致早期对话丢失，点击可直接导出到本地备份。">${rds} 轮</button>`;
          } else {
            const lbl = rds > 0 ? `${rds} 轮` : `不足1轮 (${m.total}条)`;
            chatBadge = `<span class="cmh-pill active" title="一来一回计 1 轮 · 当前会话共 ${m.total} 条消息">${lbl}</span>`;
          }
          if (m.lastChatAt) {
            timeText = `<span class="cmh-pill chatted" title="${escHtml(formatDateTimeShort(m.lastChatAt))}">${escHtml(formatRelativeTime(m.lastChatAt))} · ${escHtml(formatDateTimeShort(m.lastChatAt).slice(0, 10))}</span>`;
          }
        }
      }

      return `
        <div class="cmh-card ${checked ? 'checked' : ''}">
          ${showCheck && canGreet ? `<input type="checkbox" class="cmh-chk" data-chat-chk="${escHtml(r.id)}" ${checked ? 'checked' : ''}>` : ''}
          ${avatarHtml}
          <div class="cmh-card-body">
            <div class="cmh-card-top">
              <a class="cmh-name" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener" title="${escHtml(getRoleTitleTooltip(r))}">${escHtml(displayName)}</a>
              <button type="button" class="cmh-star ${r.isFav ? 'fav' : ''}" data-toggle-fav="${escHtml(r.id)}" title="${r.isFav ? '取消收藏' : '收藏（优先跳转分享页，不加入收藏夹）'}">${r.isFav ? '★' : '☆'}</button>
            </div>
            <div class="cmh-meta">
              <span>✍️ ${escHtml(getAuthorDisplayName(r.authorId, r.authorName))}</span>
              ${r.authorId ? `<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(r.authorId)}" title="点击复制完整 UID 并跳转按UID查询：${escHtml(r.authorId)}">UID:${escHtml(r.authorId.slice(0, 6))}</button>` : ''}
              ${isRemoved ? `<span class="cmh-pill deleted">已下架/已删</span>` : (isExpired ? `<span class="cmh-pill expired">链接失效</span>` : (r.visibility && r.visibility !== '未知' ? `<span class="cmh-pill ${visCls}">${escHtml(r.visibility)}</span>` : ''))}
              ${remark ? `<span class="cmh-pill vis-private" title="平台原名：${escHtml(r.name)}">已备注</span>` : ''}
              ${chatBadge}
              ${timeText}
            </div>
            <div class="cmh-card-footer">
              <a class="cmh-jump-link" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener">${ico('link')}<span>打开对话</span></a>
              <button type="button" class="cmh-jump-link secondary" data-chat-pv="${escHtml(r.id)}" title="打开阅读模式预览当前主对话内容">${ico('eye')}<span>预览</span></button>
              <button type="button" class="cmh-jump-link secondary" data-chat-exp="${escHtml(r.id)}" ${jobBusy ? 'disabled' : ''} title="导出当前主对话（可选原版或纯净阅读版）">${ico('download')}<span>导出</span></button>
              ${(isRemoved || remark) ? `<button type="button" class="cmh-jump-link secondary" data-edit-remark="${escHtml(r.id)}" title="为已下架/已删除角色设置自定义备注，全页面同步显示">${ico('edit')}<span>改备注</span></button>` : ''}
              <button type="button" class="cmh-jump-link secondary" data-chat-recheck="${escHtml(r.id)}" style="margin-left:auto;">${ico('refresh')}<span>单独重测</span></button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    listEl.innerHTML = html;

    listEl.querySelectorAll('[data-chat-chk]').forEach((cb) => {
      cb.onchange = () => {
        const id = cb.dataset.chatChk;
        if (cb.checked) state.chatSelectedIds.add(id);
        else state.chatSelectedIds.delete(id);
        cb.closest('.cmh-card')?.classList.toggle('checked', cb.checked);
        renderControls();
      };
    });
    listEl.querySelectorAll('[data-toggle-fav]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((r) => r.id === btn.dataset.toggleFav);
        if (role) void handleToggleRoleFavorite(role, btn);
      };
    });
    listEl.querySelectorAll('[data-jump-uid]').forEach((btn) => {
      btn.onclick = (e) => { e.stopPropagation(); jumpToAuthorUidLookup(btn.dataset.jumpUid); };
    });
    listEl.querySelectorAll('[data-edit-remark]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const role = state.roles.find((r) => r.id === btn.dataset.editRemark);
        if (role) void editRoleRemark(role);
      };
    });
    listEl.querySelectorAll('[data-chat-pv]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((r) => r.id === btn.dataset.chatPv);
        if (role) void openArchivePreviewModal(role, null, -1);
      };
    });
    listEl.querySelectorAll('[data-chat-exp]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((r) => r.id === btn.dataset.chatExp);
        if (role) openArchiveExportChoiceModal(role, null, -1);
      };
    });
    listEl.querySelectorAll('[data-chat-recheck]').forEach((btn) => {
      btn.onclick = async () => {
        const role = state.roles.find((r) => r.id === btn.dataset.chatRecheck);
        if (!role) return;
        btn.disabled = true;
        try {
          const m = await inspectSingleRoleChatMeta(role, true);
          scheduleSaveCache();
          showToast(`「${getRoleDisplayName(role)}」检测结果：约 ${Math.floor(m.total / 2)} 轮（共 ${m.total} 条消息）${m.lastChatAt ? ` · ${formatRelativeTime(m.lastChatAt)}` : ''}`, 'ok');
          renderAll();
        } catch (err) {
          showToast(`重测失败：${err?.message || err}`, 'err');
          btn.disabled = false;
        }
      };
    });
  }

  function renderArchivesView() {
    if (!state.roles.length && !state.archiveScanning) {
      listEl.innerHTML = `<div class="cmh-empty">还没有角色列表。<br>点击上方「扫描全部存档」会自动拉取角色并轻量检测存档数量；需要时再点「计算轮数/初识」。</div>`;
      return;
    }

    const items = getArchiveViewRoles();
    if (!items.length) {
      const msg = state.archiveFilterMode === 'has'
        ? '还没有发现带存档的角色。<br>点上方「扫描全部存档」，或切到「全部角色」搜某个角色单独查看。'
        : state.archiveFilterMode === 'removed'
          ? '当前没有已下架/已删除角色。'
          : state.archiveFilterMode === 'unchecked'
            ? '当前没有待确认的角色，已全部完成扫描。'
            : '没有匹配的角色或存档备注。';
      listEl.innerHTML = `<div class="cmh-empty">${msg}</div>`;
      return;
    }

    const jobBusy = Boolean(state.archiveExportJob);
    const activeChatId = (state.archiveFilterMode === 'all' || state.archiveFilterMode === 'has')
      ? getCurrentChattingRoleId()
      : '';
    listEl.innerHTML = items.map((r) => {
      const id = r.id;
      const isChattingNow = Boolean(activeChatId && id === activeChatId);
      const cached = state.archiveMap.get(id);
      const isList = Array.isArray(cached);
      const isLoading = state.archiveLoadingIds.has(id);
      const isExpanded = state.archiveExpandedIds.has(id);
      const stats = state.roleStatsMap.get(id);
      const statsBusy = state.roleStatsLoadingIds.has(id);
      const displayName = getRoleDisplayName(r);
      const remark = getRoleRemark(id);
      const isRemoved = isRoleRemovedOrDeleted(r);
      const isExpired = isRoleLinkExpired(r);

      const avatarHtml = r.avatarUrl
        ? `<img class="cmh-avatar" src="${escHtml(r.avatarUrl)}" loading="lazy" alt="">`
        : `<div class="cmh-avatar-ph">${escHtml((displayName || '?').slice(0, 1))}</div>`;

      let badge = '<span class="cmh-pill unknown">未查询</span>';
      if (isLoading) badge = '<span class="cmh-pill chatted">读取中...</span>';
      else if (cached?.error) badge = '<span class="cmh-pill deleted">读取失败</span>';
      else if (isList) badge = cached.length > 0
        ? `<span class="cmh-pill active">${cached.length} 个存档</span>`
        : '<span class="cmh-pill unknown">0 个存档</span>';

      let statsBanner = '';
      if (statsBusy) {
        statsBanner = `<div style="margin-top:5px;padding:5px 8px;border-radius:10px;background:#EEF4FB;font-size:10.5px;color:#557CAB;">正在跨存档统计总对话轮数与初识日期...</div>`;
      } else if (stats && !stats.error) {
        const firstPart = stats.firstMetTs
          ? `初次见面：<b>${escHtml(formatDateOnly(stats.firstMetTs))}</b> · 距今：<b>${calcDaysSince(stats.firstMetTs)}</b> 天`
          : '初次见面：暂未获取到时间';
        statsBanner = `
          <div style="margin-top:5px;padding:6px 9px;border-radius:11px;background:linear-gradient(135deg,#F0F6FC,#FAF7F2);border:1px solid rgba(206,220,236,0.75);font-size:10.5px;color:#4C4340;line-height:1.55;">
            <div>${firstPart}</div>
            <div>跨 <b>${stats.sessionCount}</b> 个会话，累计 <b>${stats.totalRounds}</b> 轮（共 ${stats.totalMessages} 条消息 · <span style="color:#96908E;">仅参考</span>）</div>
          </div>
        `;
      }

      let expandedHtml = '';
      if (isExpanded) {
        if (isLoading) {
          expandedHtml = `<div class="cmh-arch-list"><div style="font-size:11px;color:#96908E;padding:4px 2px;">正在读取该角色的存档列表...</div></div>`;
        } else if (cached?.error) {
          expandedHtml = `<div class="cmh-arch-list"><div style="font-size:11px;color:#C25567;padding:4px 2px;">读取失败：${escHtml(cached.error)}</div></div>`;
        } else if (isList) {
          const mainSid = realSessionId(r.lastSessionId) || realSessionId(state.chatMetaMap.get(id)?.sessionId);
          const mainMsgs = getRoleMainSessionTotal(r);
          const mainHint = mainMsgs > 0 ? `进行中 · 约${Math.floor(mainMsgs / 2)}轮` : '进行中的对话';
          const mainRow = mainSid ? `
            <div class="cmh-arch-item main-sess">
              <div class="cmh-arch-top">
                <div class="cmh-arch-name">当前主对话</div>
                <div class="cmh-arch-time">${mainHint}</div>
              </div>
              <div class="cmh-arch-ops">
                <a class="cmh-jump-link" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener">${ico('link')}<span>跳转</span></a>
                <button type="button" class="cmh-jump-link secondary" data-arch-pv-main="${escHtml(id)}" title="预览当前主对话内容">${ico('eye')}<span>预览</span></button>
                <button type="button" class="cmh-jump-link secondary" data-arch-exp-main="${escHtml(id)}" ${jobBusy ? 'disabled' : ''}>${ico('download')}<span>导出</span></button>
              </div>
            </div>
          ` : '';

          const archRows = cached.length
            ? cached.map((a, idx) => {
                const tCnt = Number(a.__resolvedTotal || 0);
                const rds = Math.floor(tCnt / 2);
                const roundsHint = tCnt >= 1000
                  ? ` · <span style="color:#B85265;font-weight:700;">${rds}轮</span>`
                  : tCnt > 0
                    ? ` · 约${rds}轮`
                    : '';
                return `
                  <div class="cmh-arch-item">
                    <div class="cmh-arch-top">
                      <div class="cmh-arch-name" title="${escHtml(getArchiveDisplayTitle(a, idx))}">${escHtml(getArchiveDisplayTitle(a, idx))}</div>
                      <div class="cmh-arch-time">${escHtml(formatDateTimeShort(a?.createdAt || a?.updatedAt || ''))}${roundsHint}</div>
                    </div>
                    <div class="cmh-arch-ops">
                      <button type="button" class="cmh-jump-link" data-arch-load-role="${escHtml(id)}" data-arch-load-idx="${idx}" ${jobBusy ? 'disabled' : ''} title="调用官方接口载入该存档为当前对话并直接打开">${ico('link')}<span>载入</span></button>
                      <button type="button" class="cmh-jump-link secondary" data-arch-pv-role="${escHtml(id)}" data-arch-pv-idx="${idx}" title="打开阅读模式查看该存档，不导入、不覆盖当前对话">${ico('eye')}<span>预览</span></button>
                      <button type="button" class="cmh-jump-link secondary" data-arch-exp-role="${escHtml(id)}" data-arch-exp-idx="${idx}" ${jobBusy ? 'disabled' : ''}>${ico('download')}<span>导出</span></button>
                      <button type="button" class="cmh-jump-link secondary" data-arch-rename-role="${escHtml(id)}" data-arch-rename-idx="${idx}" ${jobBusy ? 'disabled' : ''}>${ico('edit')}<span>改名</span></button>
                      <button type="button" class="cmh-jump-link danger-soft" data-arch-del-role="${escHtml(id)}" data-arch-del-idx="${idx}" ${jobBusy ? 'disabled' : ''} style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
                    </div>
                  </div>
                `;
              }).join('')
            : `<div style="font-size:11px;color:#96908E;padding:4px 2px;">该角色暂无历史存档（如需查看或导出正在进行的主对话，请前往「主对话整理」）</div>`;

          expandedHtml = `<div class="cmh-arch-list">${mainRow}${archRows}</div>`;
        }
      }

      return `
        <div class="cmh-card ${isChattingNow ? 'is-chatting-now' : ''}" data-arch-card-id="${escHtml(id)}">
          ${avatarHtml}
          <div class="cmh-card-body">
            <div class="cmh-card-top">
              <div style="display:flex;align-items:center;gap:5px;min-width:0;flex:1;">
                <a class="cmh-name" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener" title="${escHtml(getRoleTitleTooltip(r))}">${escHtml(displayName)}</a>
                ${isChattingNow ? '<span class="cmh-pill active" style="background:var(--salt-grad);color:#fff;flex:0 0 auto;">当前在聊</span>' : ''}
              </div>
              ${badge}
            </div>
            <div class="cmh-meta">
              <span>✍️ ${escHtml(getAuthorDisplayName(r.authorId, r.authorName))}</span>
              ${r.authorId ? `<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(r.authorId)}" title="点击复制完整 UID 并跳转按UID查询：${escHtml(r.authorId)}">UID:${escHtml(r.authorId.slice(0, 6))}</button>` : ''}
              ${isRemoved ? `<span class="cmh-pill deleted">已下架/已删</span>` : (isExpired ? `<span class="cmh-pill expired">链接失效</span>` : '')}
              ${remark ? `<span class="cmh-pill vis-private" title="平台原名：${escHtml(r.name)}">已备注</span>` : ''}
            </div>
            ${statsBanner}
            <div class="cmh-card-footer">
              <button type="button" class="cmh-jump-link" data-arch-toggle="${escHtml(id)}" ${isLoading ? 'disabled' : ''}>${ico('archive')}<span>${isExpanded ? '收起存档' : '查看存档'}</span></button>
              <button type="button" class="cmh-jump-link secondary" data-arch-stats="${escHtml(id)}" ${statsBusy || jobBusy || state.statsBatchScanning ? 'disabled' : ''}>${ico('clock')}<span>${stats ? '重算轮数/初识' : '统计轮数/初识'}</span></button>
              ${(isRemoved || remark) ? `<button type="button" class="cmh-jump-link secondary" data-edit-remark="${escHtml(id)}" title="为已下架/已删除角色设置自定义备注，全页面同步显示">${ico('edit')}<span>改备注</span></button>` : ''}
              <button type="button" class="cmh-jump-link secondary" data-arch-refresh="${escHtml(id)}" ${isLoading ? 'disabled' : ''} style="margin-left:auto;">${ico('refresh')}<span>刷新</span></button>
            </div>
            ${expandedHtml}
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-jump-uid]').forEach((btn) => {
      btn.onclick = (e) => { e.stopPropagation(); jumpToAuthorUidLookup(btn.dataset.jumpUid); };
    });
    listEl.querySelectorAll('[data-edit-remark]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const role = state.roles.find((x) => x.id === btn.dataset.editRemark);
        if (role) void editRoleRemark(role);
      };
    });
    listEl.querySelectorAll('[data-arch-toggle]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archToggle);
        if (role) void loadArchivesForSingleRole(role, false);
      };
    });
    listEl.querySelectorAll('[data-arch-stats]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archStats);
        if (role) void computeRoleCrossArchiveStats(role);
      };
    });
    listEl.querySelectorAll('[data-arch-refresh]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archRefresh);
        if (role) void loadArchivesForSingleRole(role, true);
      };
    });
    listEl.querySelectorAll('[data-arch-load-role]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archLoadRole);
        const idx = Number(btn.dataset.archLoadIdx);
        if (role) void loadArchiveAndOpen(role, idx);
      };
    });
    listEl.querySelectorAll('[data-arch-pv-main]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archPvMain);
        if (role) void openArchivePreviewModal(role, null, -1);
      };
    });
    listEl.querySelectorAll('[data-arch-exp-main]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archExpMain);
        if (role) openArchiveExportChoiceModal(role, null, -1);
      };
    });
    listEl.querySelectorAll('[data-arch-pv-role]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archPvRole);
        const idx = Number(btn.dataset.archPvIdx);
        const archList = state.archiveMap.get(btn.dataset.archPvRole);
        if (role && Array.isArray(archList) && archList[idx]) {
          void openArchivePreviewModal(role, archList[idx], idx);
        }
      };
    });
    listEl.querySelectorAll('[data-arch-exp-role]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archExpRole);
        const idx = Number(btn.dataset.archExpIdx);
        const archList = state.archiveMap.get(btn.dataset.archExpRole);
        if (role && Array.isArray(archList) && archList[idx]) {
          openArchiveExportChoiceModal(role, archList[idx], idx);
        }
      };
    });
    listEl.querySelectorAll('[data-arch-rename-role]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archRenameRole);
        const idx = Number(btn.dataset.archRenameIdx);
        if (role) void renameArchiveFromView(role, idx);
      };
    });
    listEl.querySelectorAll('[data-arch-del-role]').forEach((btn) => {
      btn.onclick = () => {
        const role = state.roles.find((x) => x.id === btn.dataset.archDelRole);
        const idx = Number(btn.dataset.archDelIdx);
        if (role) void deleteArchiveFromView(role, idx);
      };
    });
  }

  function renderMainList() {
    if (!listEl) return;
    listEl.classList.toggle('is-home', state.view === 'home');

    if (state.view === 'home') {
      renderHomeView();
      return;
    }

    if (state.view === 'accounts') {
      renderAccountsView();
      return;
    }

    if (state.view === 'organize') {
      renderOrganizeView();
      return;
    }

    if (state.view === 'chat') {
      renderChatView();
      return;
    }

    if (state.view === 'archives') {
      renderArchivesView();
      return;
    }

    if (state.view === 'page') {
      const items = getVisiblePageRoles();
      if (!items.length) {
        listEl.innerHTML = state.pageRoles.length && state.pageOnlyUnfav
          ? `<div class="cmh-empty">当前页捕获的 ${state.pageRoles.length} 张角色卡均已收藏。<br>关闭「只看未收藏」可查看全部。</div>`
          : `<div class="cmh-empty">当前页面尚未捕获到角色卡。<br>在发现页、搜索页或作者主页浏览/滚动时会自动捕获，<br>也可点击上方「扫描当前页角色」主动获取。<div style="margin-top:12px;"><button type="button" class="cmh-btn" id="btn-page-reload-capture">${ico('refresh')}<span>刷新当前网页以重新捕获</span></button></div></div>`;
        listEl.querySelector('#btn-page-reload-capture')?.addEventListener('click', () => {
          addDiagLog('info', '用户手动触发刷新网页重新捕获', W.location.href);
          W.location.reload();
        });
        return;
      }

      if (state.pageGroupByAuthor) {
        const groups = new Map();
        for (const r of items) {
          const key = pageAuthorKey(r);
          if (!groups.has(key)) {
            groups.set(key, {
              key,
              authorId: r.authorId || '',
              authorName: r.authorName || (r.authorId ? '未命名作者' : '未知作者'),
              rows: [],
            });
          }
          const g = groups.get(key);
          if (r.authorName && (g.authorName === '未命名作者' || g.authorName === '未知作者')) {
            g.authorName = r.authorName;
          }
          g.rows.push(r);
        }
        const sorted = [...groups.values()].sort((a, b) => b.rows.length - a.rows.length);
        const autoOpenAll = sorted.length <= 3;

        listEl.innerHTML = sorted.map((g) => {
          const isOpen = autoOpenAll || state.pageOpenAuthors.has(g.key);
          const unfavN = g.rows.filter((r) => !(r.favoriteKnown && r.isFav)).length;
          return `
            <div class="cmh-author-box">
              <div class="cmh-author-bar" data-page-author-toggle="${escHtml(g.key)}">
                <div class="cmh-author-title">
                  <span>${isOpen ? '▾' : '▸'}</span>
                  <span class="cmh-author-name-txt" title="${escHtml(g.authorName)}">${escHtml(g.authorName)}</span>
                  ${g.authorId ? `<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(g.authorId)}" title="点击复制完整 UID 并查看该作者作品：${escHtml(g.authorId)}">UID:${escHtml(g.authorId.slice(0, 6))}</button>` : ''}
                  <span style="font-size:10px;color:#96908E;font-weight:600;">(${g.rows.length}张)</span>
                </div>
                <button type="button" class="cmh-btn sky" style="padding:4px 9px;font-size:11px;"
                  data-page-author-fav="${escHtml(g.key)}" data-page-author-name="${escHtml(g.authorName)}"
                  ${state.pageBusy || !unfavN ? 'disabled' : ''}>
                  ${unfavN ? `⭐ 收藏 (${unfavN})` : '已全部收藏'}
                </button>
              </div>
              ${isOpen ? `
                <div class="cmh-author-body">
                  ${g.rows.map((r) => renderCardHtml(r, {
                    showCheck: true,
                    checked: state.selectedPageIds.has(r.id),
                    isPageItem: true,
                  })).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }).join('');

        listEl.querySelectorAll('[data-page-author-toggle]').forEach((bar) => {
          bar.onclick = (e) => {
            if (e.target.closest('[data-page-author-fav], [data-jump-uid]')) return;
            const k = bar.dataset.pageAuthorToggle;
            if (state.pageOpenAuthors.has(k)) state.pageOpenAuthors.delete(k);
            else state.pageOpenAuthors.add(k);
            renderMainList();
          };
        });
        listEl.querySelectorAll('[data-page-author-fav]').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            void batchFavoritePageAuthorGroup(btn.dataset.pageAuthorFav, btn.dataset.pageAuthorName);
          };
        });
        bindListEvents(true);
        return;
      }

      listEl.innerHTML = items.map((r) => renderCardHtml(r, {
        showCheck: true,
        checked: state.selectedPageIds.has(r.id),
        isPageItem: true,
      })).join('');
      bindListEvents(true);
      return;
    }

    const filtered = getFilteredRoles();
    if (!filtered.length) {
      listEl.innerHTML = state.roles.length
        ? `<div class="cmh-empty">当前筛选条件下没有匹配的角色卡。</div>`
        : `<div class="cmh-empty">还没有扫描数据。<br>点击上方「🔍 扫描全部角色」开始检测链接状态与加载标签。</div>`;
      return;
    }

    const showCheck = state.view === 'roles' && state.category === 'fav-unchatted';
    const isAllCat = state.category === 'all';
    const limit = isAllCat ? Math.max(200, Number(state.rolesAllRenderLimit) || 200) : filtered.length;
    const sliced = filtered.slice(0, limit);
    const remain = filtered.length - sliced.length;

    listEl.innerHTML = sliced.map((r) => renderCardHtml(r, {
      showCheck,
      checked: state.selectedRoleIds.has(r.id),
      isPageItem: false,
    })).join('') + (remain > 0
      ? `<div class="cmh-load-more-bar">
          <button type="button" class="cmh-btn" id="btn-roles-load-more">加载更多（剩余 ${remain} 条）</button>
          <button type="button" class="cmh-btn" id="btn-roles-load-all">显示全部 (${filtered.length})</button>
        </div>`
      : '');

    listEl.querySelector('#btn-roles-load-more')?.addEventListener('click', () => {
      state.rolesAllRenderLimit = limit + 200;
      renderMainList();
    });
    listEl.querySelector('#btn-roles-load-all')?.addEventListener('click', () => {
      state.rolesAllRenderLimit = filtered.length;
      renderMainList();
    });

    bindListEvents(false);
  }

  function bindListEvents(isPageTab) {
    listEl.querySelectorAll('[data-chk-id]').forEach((cb) => {
      cb.onchange = () => {
        const id = cb.dataset.chkId;
        const set = isPageTab ? state.selectedPageIds : state.selectedRoleIds;
        if (cb.checked) set.add(id);
        else set.delete(id);
        cb.closest('.cmh-card')?.classList.toggle('checked', cb.checked);
        renderControls();
      };
    });

    listEl.querySelectorAll('[data-toggle-fav]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.toggleFav;
        const list = isPageTab ? state.pageRoles : state.roles;
        const role = list.find((r) => r.id === id);
        if (role) void handleToggleRoleFavorite(role, btn);
      };
    });

    listEl.querySelectorAll('[data-jump-uid]').forEach((uidBtn) => {
      uidBtn.onclick = (e) => {
        e.stopPropagation();
        jumpToAuthorUidLookup(uidBtn.dataset.jumpUid);
      };
    });

    listEl.querySelectorAll('[data-click-tag]').forEach((tagBtn) => {
      tagBtn.onclick = () => {
        const tag = tagBtn.dataset.clickTag;
        if (state.view === 'page') {
          state.pageSearchQuery = state.pageSearchQuery === tag ? '' : tag;
        } else {
          state.searchQuery = toggleTagTokenInQuery(state.searchQuery, tag);
        }
        renderControls();
        renderMainList();
      };
    });

    listEl.querySelectorAll('[data-edit-remark]').forEach((rBtn) => {
      rBtn.onclick = (e) => {
        e.stopPropagation();
        const id = rBtn.dataset.editRemark;
        const list = isPageTab ? state.pageRoles : state.roles;
        const role = list.find((r) => r.id === id);
        if (role) void editRoleRemark(role);
      };
    });

    listEl.querySelectorAll('[data-quick-folder]').forEach((fBtn) => {
      fBtn.onclick = (e) => {
        e.stopPropagation();
        const id = fBtn.dataset.quickFolder;
        const list = isPageTab ? state.pageRoles : state.roles;
        const role = list.find((r) => r.id === id);
        if (role) void openQuickAddToFolderModal(role);
      };
    });
  }

  function renderAll() {
    if (!uiReady) return;
    renderHeader();
    renderControls();
    renderMainList();
    setStatus(state.statusText, state.statusTone, true);
    setProgress(state.phaseText, state.progressPct, true);
    if (statusWrapEl && !statusWrapEl.classList.contains('is-hidden')) {
      if (hasActiveBackgroundTask()) {
        clearTimeout(statusFadeTimer);
        statusFadeTimer = 0;
      } else if (!statusFadeTimer) {
        scheduleStatusBarAutoFade(10000);
      }
    }
  }

  // ══════════════════════════════════════════════════════
  // 13. 拖拽、缩放与初始化挂载
  // ══════════════════════════════════════════════════════
  function bindDraggable(el, handle, onClickIfNotMoved) {
    let dragging = false, moved = false;
    let sx = 0, sy = 0, initL = 0, initT = 0;

    handle.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') && handle !== el) return;
      dragging = true;
      moved = false;
      sx = e.clientX;
      sy = e.clientY;
      const rect = el.getBoundingClientRect();
      initL = rect.left;
      initT = rect.top;
      try { handle.setPointerCapture(e.pointerId); } catch (_) {}
    });

    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (!moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
      moved = true;
      const maxL = Math.max(0, W.innerWidth - el.offsetWidth);
      const maxT = Math.max(0, W.innerHeight - Math.min(el.offsetHeight, 60));
      const nl = Math.max(0, Math.min(maxL, initL + dx));
      const nt = Math.max(0, Math.min(maxT, initT + dy));
      el.style.left = nl + 'px';
      el.style.top = nt + 'px';
      el.style.right = 'auto';
      el.style.bottom = 'auto';
    });

    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      try { handle.releasePointerCapture(e.pointerId); } catch (_) {}
      if (moved && el === panel) savePanelRect(el);
      if (!moved && typeof onClickIfNotMoved === 'function') onClickIfNotMoved();
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  const PANEL_RECT_KEY = 'cmh_panel_rect_v1';
  let panelSizePresetIdx = 0; // 0: 默认, 1: 紧凑半屏, 2: 展开大屏

  function savePanelRect(panelEl) {
    try {
      const r = panelEl.getBoundingClientRect();
      if (r.width < 200 || r.height < 200) return;
      W.localStorage.setItem(PANEL_RECT_KEY, JSON.stringify({
        w: Math.round(r.width),
        h: Math.round(r.height),
        l: Math.round(r.left),
        t: Math.round(r.top),
      }));
    } catch (_) {}
  }

  function restorePanelRect(panelEl) {
    try {
      const saved = JSON.parse(W.localStorage.getItem(PANEL_RECT_KEY) || 'null');
      if (!saved || !saved.w || !saved.h) return;
      const maxW = Math.max(280, W.innerWidth - 12);
      const maxH = Math.max(280, W.innerHeight - 24);
      const w = Math.max(280, Math.min(maxW, Number(saved.w)));
      const h = Math.max(280, Math.min(maxH, Number(saved.h)));
      const l = Math.max(6, Math.min(W.innerWidth - w - 6, Number(saved.l) || 10));
      const t = Math.max(8, Math.min(W.innerHeight - Math.min(h, 80) - 8, Number(saved.t) || 40));
      panelEl.style.width = `${w}px`;
      panelEl.style.height = `${h}px`;
      panelEl.style.left = `${l}px`;
      panelEl.style.top = `${t}px`;
      panelEl.style.right = 'auto';
      panelEl.style.bottom = 'auto';
    } catch (_) {}
  }

  function cyclePanelSizePreset(panelEl) {
    panelSizePresetIdx = (panelSizePresetIdx + 1) % 3;
    const isMobile = W.innerWidth <= 640;
    let w, h, l, t, label;
    if (panelSizePresetIdx === 1) {
      // 紧凑半屏小窗（保证首页底部文字完整展示）
      w = isMobile ? Math.max(290, W.innerWidth - 28) : 370;
      h = Math.min(Math.max(548, Math.round(W.innerHeight * 0.62)), W.innerHeight - 28);
      l = Math.round((W.innerWidth - w) / 2);
      t = Math.max(12, Math.round(W.innerHeight - h - 20));
      label = '已切换为紧凑小窗（可拖右下角自由调节）';
    } else if (panelSizePresetIdx === 2) {
      // 展开大屏
      w = isMobile ? W.innerWidth - 12 : Math.min(620, W.innerWidth - 28);
      h = Math.round(W.innerHeight * 0.88);
      l = Math.round((W.innerWidth - w) / 2);
      t = Math.max(8, Math.round(W.innerHeight * 0.05));
      label = '已切换为展开视图';
    } else {
      // 默认舒适尺寸
      w = isMobile ? W.innerWidth - 20 : Math.min(460, W.innerWidth - 24);
      h = Math.min(740, Math.round(W.innerHeight * 0.76));
      l = isMobile ? 10 : Math.max(16, W.innerWidth - w - 24);
      t = Math.max(12, Math.round(W.innerHeight * 0.08));
      label = '已恢复标准尺寸';
    }
    panelEl.style.width = `${w}px`;
    panelEl.style.height = `${h}px`;
    panelEl.style.left = `${l}px`;
    panelEl.style.top = `${t}px`;
    panelEl.style.right = 'auto';
    panelEl.style.bottom = 'auto';
    savePanelRect(panelEl);
    showToast(label, 'ok');
  }

  function bindResize(panelEl, gripEl) {
    let resizing = false, sx = 0, sy = 0, iw = 0, ih = 0, il = 0, it = 0;

    const startResize = (cx, cy) => {
      resizing = true;
      sx = cx;
      sy = cy;
      const r = panelEl.getBoundingClientRect();
      iw = r.width;
      ih = r.height;
      il = r.left;
      it = r.top;
      panelEl.style.left = `${il}px`;
      panelEl.style.top = `${it}px`;
      panelEl.style.right = 'auto';
      panelEl.style.bottom = 'auto';
    };

    const moveResize = (cx, cy) => {
      if (!resizing) return;
      const maxW = Math.max(280, W.innerWidth - il - 6);
      const maxH = Math.max(280, W.innerHeight - it - 8);
      const nw = Math.max(280, Math.min(maxW, iw + (cx - sx)));
      const nh = Math.max(280, Math.min(maxH, ih + (cy - sy)));
      panelEl.style.width = `${nw}px`;
      panelEl.style.height = `${nh}px`;
    };

    const endResize = () => {
      if (!resizing) return;
      resizing = false;
      savePanelRect(panelEl);
    };

    gripEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      startResize(e.clientX, e.clientY);
      try { gripEl.setPointerCapture(e.pointerId); } catch (_) {}
    });
    gripEl.addEventListener('pointermove', (e) => {
      if (!resizing) return;
      e.preventDefault();
      moveResize(e.clientX, e.clientY);
    });
    gripEl.addEventListener('pointerup', (e) => {
      try { gripEl.releasePointerCapture(e.pointerId); } catch (_) {}
      endResize();
    });
    gripEl.addEventListener('pointercancel', endResize);

    // 兼容部分 iOS Safari 触摸事件
    gripEl.addEventListener('touchstart', (e) => {
      if (resizing || !e.touches?.[0]) return;
      e.preventDefault();
      startResize(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    gripEl.addEventListener('touchmove', (e) => {
      if (!resizing || !e.touches?.[0]) return;
      e.preventDefault();
      moveResize(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    gripEl.addEventListener('touchend', endResize);
  }

  // ══════════════════════════════════════════════════════
  // 12.5 常驻半透明悬浮「翻页小工具」（支持 Mufy 内嵌聊天滚动容器 + 连续上翻加载）
  // ══════════════════════════════════════════════════════
  const SCROLL_DOCK_VIS_KEY = 'cmh_scroll_dock_vis_v1';
  const SCROLL_DOCK_POS_KEY = 'cmh_scroll_dock_pos_v1';
  let scrollClimbToken = 0;

  function findActiveScrollContainer() {
    const vw = W.innerWidth || 1000;
    const vh = W.innerHeight || 800;
    const centerX = vw / 2;
    let bestEl = null;
    let bestScore = -1;

    try {
      const nodes = document.querySelectorAll('main, section, article, div');
      const limit = Math.min(nodes.length, 1200);
      for (let i = 0; i < limit; i++) {
        const el = nodes[i];
        if (!el || el.id === 'cmh-host') continue;
        if (el.scrollHeight <= el.clientHeight + 28) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 180 || rect.height < 140) continue;
        if (rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw) continue;

        const st = W.getComputedStyle(el);
        const oy = st.overflowY;
        if (oy !== 'auto' && oy !== 'scroll' && oy !== 'overlay') continue;

        const area = rect.width * rect.height;
        const elCenterX = rect.left + rect.width / 2;
        const centerBonus = Math.abs(elCenterX - centerX) < vw * 0.25 ? 1.6 : 0.7;
        const scrollBonus = Math.min(2.5, Math.log10(Math.max(10, el.scrollHeight - el.clientHeight)));
        const score = area * centerBonus * scrollBonus;
        if (score > bestScore) {
          bestScore = score;
          bestEl = el;
        }
      }
    } catch (_) {}

    if (bestEl) return bestEl;
    return document.scrollingElement || document.documentElement || document.body;
  }

  function isColumnReverseContainer(el) {
    try {
      if (!el || el === document.documentElement || el === document.body) return false;
      return W.getComputedStyle(el).flexDirection === 'column-reverse';
    } catch (_) {
      return false;
    }
  }

  function scrollPageToEdge(direction = 'top', smooth = true) {
    const el = findActiveScrollContainer();
    const behavior = smooth ? 'smooth' : 'auto';
    if (!el || el === document.documentElement || el === document.body || el === document.scrollingElement) {
      const maxH = Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0);
      W.scrollTo({ top: direction === 'top' ? 0 : maxH, behavior });
      return el;
    }
    const rev = isColumnReverseContainer(el);
    const maxOffset = Math.max(0, el.scrollHeight - el.clientHeight);
    let targetTop = 0;
    if (direction === 'top') {
      targetTop = rev ? -maxOffset : 0;
    } else {
      targetTop = rev ? 0 : maxOffset;
    }
    try {
      el.scrollTo({ top: targetTop, behavior });
    } catch (_) {
      el.scrollTop = targetTop;
    }
    return el;
  }

  function updateScrollDockBtnState() {
    if (!scrollDock) return;
    const climbBtn = scrollDock.querySelector('#cmh-sd-climb');
    if (climbBtn) {
      climbBtn.classList.toggle('climbing', state.scrollAutoClimbing);
      climbBtn.innerHTML = state.scrollAutoClimbing
        ? `${ico('stopSq')}<span>停止</span>`
        : `${ico('doubleUp')}<span>连翻</span>`;
      climbBtn.title = state.scrollAutoClimbing
        ? '点击停止连续上翻加载'
        : '连续自动上翻至最顶，自动触发网页加载更早的历史对话';
    }
  }

  function stopAutoClimbUp() {
    scrollClimbToken++;
    if (state.scrollAutoClimbing) {
      state.scrollAutoClimbing = false;
      updateScrollDockBtnState();
    }
  }

  async function toggleAutoClimbUp() {
    if (state.scrollAutoClimbing) {
      stopAutoClimbUp();
      showToast('已停止连续上翻', 'ok');
      return;
    }
    const myToken = ++scrollClimbToken;
    state.scrollAutoClimbing = true;
    updateScrollDockBtnState();
    showToast('开始连续上翻加载历史对话（再点一次可随时停止）', 'ok');

    let stableRounds = 0;
    let prevHeight = -1;
    let steps = 0;

    try {
      while (myToken === scrollClimbToken && state.scrollAutoClimbing && steps < 260) {
        steps++;
        const el = scrollPageToEdge('top', false);
        const h = el ? el.scrollHeight : Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight || 0);
        if (prevHeight > 0 && Math.abs(h - prevHeight) < 8) {
          stableRounds++;
          // 微调一下滚动位置，再次触发部分虚拟列表的顶部 IntersectionObserver
          if (el && stableRounds === 2) {
            try {
              const rev = isColumnReverseContainer(el);
              el.scrollTop = rev ? -(el.scrollHeight - el.clientHeight - 12) : 12;
              await sleep(120);
              scrollPageToEdge('top', false);
            } catch (_) {}
          }
          if (stableRounds >= 4) break;
        } else {
          stableRounds = 0;
        }
        prevHeight = h;
        await sleep(520);
      }
      if (myToken === scrollClimbToken && state.scrollAutoClimbing) {
        showToast('已翻到当前对话最顶部', 'ok');
      }
    } finally {
      if (myToken === scrollClimbToken) {
        state.scrollAutoClimbing = false;
        updateScrollDockBtnState();
      }
    }
  }

  function setScrollDockVisible(visible, persist = true) {
    state.scrollDockVisible = Boolean(visible);
    if (!state.scrollDockVisible) stopAutoClimbUp();
    if (scrollDock) scrollDock.hidden = !state.scrollDockVisible;
    if (persist) {
      try { W.localStorage.setItem(SCROLL_DOCK_VIS_KEY, state.scrollDockVisible ? '1' : '0'); } catch (_) {}
      showToast(state.scrollDockVisible ? '已开启常驻翻页小工具（可拖动摆放）' : '已收起翻页小工具', 'ok');
    }
    if (state.view === 'home') renderHomeView();
  }

  function mountUI() {
    if (document.getElementById('cmh-host')) return;
    host = document.createElement('div');
    host.id = 'cmh-host';
    host.style.cssText = 'all:initial;position:fixed;z-index:2147483640;top:0;left:0;width:0;height:0;';
    document.documentElement.appendChild(host);

    shadow = host.attachShadow({ mode: 'open' });
    const styleEl = document.createElement('style');
    styleEl.textContent = STYLE_CSS;
    shadow.appendChild(styleEl);

    fab = document.createElement('div');
    fab.id = 'cmh-fab';
    fab.title = '角色卡小助手ᗜ×ᗜ（可拖动，靠边自动吸附）';
    fab.innerHTML = `<span class="cmh-fab-icon"><span class="cmh-fab-dot"></span><span class="cmh-fab-dot"></span><span class="cmh-fab-dot"></span></span>`;
    shadow.appendChild(fab);

    // 常驻半透明磨砂翻页小工具
    scrollDock = document.createElement('div');
    scrollDock.id = 'cmh-scroll-dock';
    scrollDock.hidden = true;
    scrollDock.innerHTML = `
      <div class="cmh-sd-drag" id="cmh-sd-drag" title="按住拖动翻页小工具"><span></span><span></span><span></span></div>
      <button type="button" class="cmh-sd-btn" id="cmh-sd-climb" title="连续自动上翻至最顶，自动触发网页加载更早的历史对话">${ico('doubleUp')}<span>连翻</span></button>
      <button type="button" class="cmh-sd-btn" id="cmh-sd-top" title="一键回到当前已加载内容顶部">${ico('toTop')}<span>回顶</span></button>
      <button type="button" class="cmh-sd-btn" id="cmh-sd-bottom" title="一键回到底部最新对话">${ico('toBottom')}<span>回底</span></button>
      <button type="button" class="cmh-sd-close" id="cmh-sd-close" title="收起翻页小工具（可在主页重新开启）">${ico('close')}</button>
    `;
    shadow.appendChild(scrollDock);

    // 恢复翻页小工具位置与显隐状态
    (() => {
      try {
        const vis = W.localStorage.getItem(SCROLL_DOCK_VIS_KEY) === '1';
        state.scrollDockVisible = vis;
        scrollDock.hidden = !vis;
      } catch (_) {}
      try {
        const pos = JSON.parse(W.localStorage.getItem(SCROLL_DOCK_POS_KEY) || 'null');
        if (pos && Number.isFinite(pos.left) && Number.isFinite(pos.top)) {
          scrollDock.style.left = `${Math.max(6, Math.min(W.innerWidth - 54, pos.left))}px`;
          scrollDock.style.top = `${Math.max(12, Math.min(W.innerHeight - 190, pos.top))}px`;
          scrollDock.style.right = 'auto';
          scrollDock.style.bottom = 'auto';
        }
      } catch (_) {}

      const dragHandle = scrollDock.querySelector('#cmh-sd-drag');
      let sdDrag = false, sdSx = 0, sdSy = 0, sdInitL = 0, sdInitT = 0;
      dragHandle.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        sdDrag = true;
        sdSx = e.clientX; sdSy = e.clientY;
        const r = scrollDock.getBoundingClientRect();
        sdInitL = r.left; sdInitT = r.top;
        try { dragHandle.setPointerCapture(e.pointerId); } catch (_) {}
      });
      dragHandle.addEventListener('pointermove', (e) => {
        if (!sdDrag) return;
        const nl = Math.max(4, Math.min(W.innerWidth - scrollDock.offsetWidth - 4, sdInitL + (e.clientX - sdSx)));
        const nt = Math.max(8, Math.min(W.innerHeight - scrollDock.offsetHeight - 8, sdInitT + (e.clientY - sdSy)));
        scrollDock.style.left = `${nl}px`;
        scrollDock.style.top = `${nt}px`;
        scrollDock.style.right = 'auto';
        scrollDock.style.bottom = 'auto';
      });
      const finishSdDrag = () => {
        if (!sdDrag) return;
        sdDrag = false;
        try {
          const r = scrollDock.getBoundingClientRect();
          W.localStorage.setItem(SCROLL_DOCK_POS_KEY, JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) }));
        } catch (_) {}
      };
      dragHandle.addEventListener('pointerup', finishSdDrag);
      dragHandle.addEventListener('pointercancel', finishSdDrag);

      scrollDock.querySelector('#cmh-sd-climb').onclick = () => void toggleAutoClimbUp();
      scrollDock.querySelector('#cmh-sd-top').onclick = () => {
        stopAutoClimbUp();
        scrollPageToEdge('top', true);
      };
      scrollDock.querySelector('#cmh-sd-bottom').onclick = () => {
        stopAutoClimbUp();
        scrollPageToEdge('bottom', true);
      };
      scrollDock.querySelector('#cmh-sd-close').onclick = () => setScrollDockVisible(false);
    })();

    panel = document.createElement('div');
    panel.id = 'cmh-panel';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="cmh-header" id="cmh-drag-bar">
        <div class="cmh-title-box" id="cmh-header-title"></div>
        <div class="cmh-head-actions">
          <button type="button" class="cmh-icon-btn" id="cmh-btn-log" title="查看报错与诊断日志">日志</button>
          <button type="button" class="cmh-icon-btn" id="cmh-btn-guide" title="查看当前页面操作说明">说明</button>
          <button type="button" class="cmh-icon-btn" id="cmh-btn-export" title="导出 Excel / Word">导出</button>
          <button type="button" class="cmh-icon-btn sq" id="cmh-btn-size" title="切换窗口大小（也可拖动右下角自由缩放）">${ico('resize')}</button>
          <button type="button" class="cmh-close" id="cmh-btn-close" aria-label="关闭">${ico('close')}</button>
        </div>
      </div>

      <div class="cmh-status-wrap is-hidden" id="cmh-status-wrap">
        <div class="cmh-status-line" id="cmh-status">准备就绪</div>
        <div class="cmh-progress-track"><div class="cmh-progress-fill" id="cmh-progress"></div></div>
      </div>

      <div class="cmh-update-banner" id="cmh-update-banner" hidden></div>

      <div class="cmh-controls" id="cmh-controls"></div>
      <div class="cmh-list" id="cmh-list"></div>
      <div id="cmh-toast"></div>
      <div class="cmh-resize" id="cmh-resize"></div>
    `;
    shadow.appendChild(panel);

    headerTitleBoxEl = panel.querySelector('#cmh-header-title');
    updateBannerEl = panel.querySelector('#cmh-update-banner');
    controlsEl = panel.querySelector('#cmh-controls');
    listEl = panel.querySelector('#cmh-list');
    statusWrapEl = panel.querySelector('#cmh-status-wrap');
    statusEl = panel.querySelector('#cmh-status');
    progressFillEl = panel.querySelector('#cmh-progress');
    toastEl = panel.querySelector('#cmh-toast');

    // 防止宿主网页拦截面板内的键盘输入（彻底保证电脑端所有输入框可流畅打字）
    ['keydown', 'keyup', 'keypress'].forEach((evName) => {
      panel.addEventListener(evName, (e) => { e.stopPropagation(); }, false);
    });

    const FAB_POS_KEY = 'cmh_fab_dock_pos_v1';
    const setFabVisual = (mode, side) => {
      fab.classList.remove('is-ball', 'is-bar', 'is-left-bar', 'is-right-bar');
      if (mode === 'bar') {
        fab.classList.add('is-bar', side === 'left' ? 'is-left-bar' : 'is-right-bar');
        fab.style.borderRadius = side === 'left' ? '0 18px 18px 0' : '18px 0 0 18px';
        fab.innerHTML = `<span class="cmh-fab-icon"><span class="cmh-fab-dot"></span><span class="cmh-fab-dot"></span><span class="cmh-fab-dot"></span></span><span class="cmh-fab-badge"></span>`;
      } else {
        fab.classList.add('is-ball');
        fab.style.borderRadius = '50%';
        fab.innerHTML = `<span class="cmh-fab-icon">${ico('spark')}</span><span class="cmh-fab-badge"></span>`;
      }
    };
    const saveFabPos = () => {
      try {
        const r = fab.getBoundingClientRect();
        const isBar = fab.classList.contains('is-bar');
        const side = r.left + r.width / 2 < W.innerWidth / 2 ? 'left' : 'right';
        W.localStorage.setItem(FAB_POS_KEY, JSON.stringify({
          mode: isBar ? 'bar' : 'ball',
          side,
          top: Math.round(r.top),
          left: Math.round(r.left),
        }));
      } catch (_) {}
    };
    const snapFabToEdge = (side, topPx, persist = true) => {
      setFabVisual('bar', side);
      const clampedTop = Math.max(12, Math.min(W.innerHeight - 110, Number(topPx) || Math.round(W.innerHeight * 0.42)));
      fab.style.top = `${clampedTop}px`;
      fab.style.bottom = 'auto';
      if (side === 'left') {
        fab.style.left = '-16px';
        fab.style.right = 'auto';
      } else {
        fab.style.left = 'auto';
        fab.style.right = '-16px';
      }
      if (persist) saveFabPos();
    };
    const restoreFabPos = () => {
      let saved = null;
      try { saved = JSON.parse(W.localStorage.getItem(FAB_POS_KEY) || 'null'); } catch (_) {}
      if (!saved || saved.mode !== 'ball') {
        snapFabToEdge(saved?.side === 'left' ? 'left' : 'right', saved?.top ?? Math.round(W.innerHeight * 0.42), false);
      } else {
        setFabVisual('ball', 'right');
        fab.style.left = `${Math.max(6, Math.min(W.innerWidth - 52, Number(saved.left) || W.innerWidth - 60))}px`;
        fab.style.top = `${Math.max(12, Math.min(W.innerHeight - 58, Number(saved.top) || Math.round(W.innerHeight * 0.42)))}px`;
        fab.style.right = 'auto';
        fab.style.bottom = 'auto';
      }
    };
    restoreFabPos();

    // 侧边吸附拖动逻辑
    (() => {
      let dragging = false, moved = false, sx = 0, sy = 0, initL = 0, initT = 0;
      fab.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dragging = true; moved = false;
        sx = e.clientX; sy = e.clientY;
        const r = fab.getBoundingClientRect();
        initL = r.left; initT = r.top;
        try { fab.setPointerCapture(e.pointerId); } catch (_) {}
      });
      fab.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        if (!moved) setFabVisual('ball', 'right');
        moved = true;
        const nl = Math.max(0, Math.min(W.innerWidth - 46, initL + dx));
        const nt = Math.max(8, Math.min(W.innerHeight - 54, initT + dy));
        fab.style.left = `${nl}px`; fab.style.top = `${nt}px`;
        fab.style.right = 'auto'; fab.style.bottom = 'auto';
      });
      const finish = (e) => {
        if (!dragging) return;
        dragging = false;
        try { fab.releasePointerCapture(e.pointerId); } catch (_) {}
        if (!moved) {
          panel.hidden = !panel.hidden;
          if (!panel.hidden) {
            const r = fab.getBoundingClientRect();
            const onLeft = r.left + r.width / 2 < W.innerWidth / 2;
            if (W.innerWidth > 640) {
              panel.style.left = onLeft ? '26px' : 'auto';
              panel.style.right = onLeft ? 'auto' : '26px';
            }
            scanStoredAuth();
            renderAll();
            void checkForScriptUpdate(false);
          }
          return;
        }
        const r = fab.getBoundingClientRect();
        if (r.left < 46) snapFabToEdge('left', r.top, true);
        else if (W.innerWidth - r.right < 46) snapFabToEdge('right', r.top, true);
        else {
          setFabVisual('ball', 'right');
          saveFabPos();
        }
      };
      fab.addEventListener('pointerup', finish);
      fab.addEventListener('pointercancel', finish);
      W.addEventListener('resize', () => {
        const r = fab.getBoundingClientRect();
        if (fab.classList.contains('is-bar')) {
          snapFabToEdge(r.left + r.width / 2 < W.innerWidth / 2 ? 'left' : 'right', r.top, false);
        }
      });
    })();

    bindDraggable(panel, panel.querySelector('#cmh-drag-bar'));
    bindResize(panel, panel.querySelector('#cmh-resize'));

    restorePanelRect(panel);
    panel.querySelector('#cmh-btn-close').onclick = () => { panel.hidden = true; };
    panel.querySelector('#cmh-btn-log').onclick = openLogModal;
    panel.querySelector('#cmh-btn-guide').onclick = openGuideModal;
    panel.querySelector('#cmh-btn-export').onclick = openExportModal;
    panel.querySelector('#cmh-btn-size').onclick = () => cyclePanelSizePreset(panel);
    updateLogBtnBadge();

    let lastHref = W.location.href;
    setInterval(() => {
      if (W.location.href !== lastHref) {
        lastHref = W.location.href;
        if (syncPageCaptureScope() && (state.view === 'page' || state.view === 'home')) renderAll();
        else if (state.view === 'archives') renderMainList();
      }
    }, 800);

    // 监听网页顶部分类/标签切换点击：仅在命中前端缓存且未发新请求时同步可见角色（绝不干扰下拉翻页）
    let pageClickSyncTimer = 0;
    document.addEventListener('click', (ev) => {
      try {
        const target = ev?.target;
        if (!target || target.closest?.('#cmh-host, #cmh-pv-portal')) return;
        if (isAuthorProfilePage() || /^\/chat(?:\/|$)/i.test(W.location.pathname)) return;
        const interactive = target.closest?.('button, [role="tab"], [role="option"], [role="menuitem"]');
        if (!interactive) return;
        const txt = String(interactive.textContent || '').trim();
        if (!txt || txt.length > 24) return;
        if (getMainScrollTop() > 260) return;

        const clickTs = Date.now();
        lastFilterClickAt = clickTs;
        clearTimeout(pageClickSyncTimer);
        pageClickSyncTimer = setTimeout(async () => {
          if (state.pageBusy || isAuthorProfilePage() || /^\/chat(?:\/|$)/i.test(W.location.pathname)) return;
          if (lastNetworkPageUpdateAt >= clickTs) return;
          if (getMainScrollTop() > 260) return;
          const fiberRows = await requestFiberScanAsync(420);
          if (!fiberRows.length || lastNetworkPageUpdateAt >= clickTs) return;
          const nextHead = fiberRows.slice(0, 4).map((x) => x.id).join(',');
          const curHead = state.pageRoles.slice(0, 4).map((x) => x.id).join(',');
          if (nextHead && nextHead !== curHead) {
            replaceCapturedPageRows(fiberRows);
          }
        }, 680);
      } catch (_) {}
    }, true);

    uiReady = true;
    pageCaptureScopeKey = getPageScopeKey();
    if (pendingPageCaptures.length) {
      pendingPageCaptures.splice(0).forEach((item) => onCapturedPageRows(item.rows, item.scope, item.meta || {}));
    }

    scanStoredAuth();
    void Promise.all([loadAccountVault(), loadCachedDataForAccount()]).then(() => {
      renderAll();
      void resumePendingShareFavorite();
      resumePendingAccountFormFill();
      void syncCurrentAccountSnapshot(true);
    });
    renderAll();
    setTimeout(() => { void checkForScriptUpdate(false); }, 3000);
    setTimeout(() => { void loadCloudKnownNames('auto'); }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountUI, { once: true });
  } else {
    mountUI();
  }
})();
