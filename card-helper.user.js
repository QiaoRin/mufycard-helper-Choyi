// ==UserScript==
// @name         角色卡小助手ᗜ×ᗜ
// @namespace    local.choyi.card.helper
// @version      2.6.6
// @author       Choyi
// @description  角色扫描与链接状态检测、人设面具库与全局指令拼装、当前页按作者一键收藏、收藏未聊复查与MUMU-1.5静默打招呼、按作者/UID/角色与标签整理收藏夹、当前对话管理、存档查询与导出、Excel/Word导出。作者 Choyi，禁止二传二改，仅限交流学习使用。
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
// Author: Choyi (ee) | 禁止二传二改，仅限交流学习使用
(function(){'use strict';const W=typeof unsafeWindow!=='undefined'?unsafeWindow:window;const ORIGIN='https://chat.mufy.ai';const MUMU_MODEL={name:'MUMU-1.5',modelId:25,modelTemplateId:67};const EMPTY_UUID='00000000-0000-0000-0000-000000000000';const HOOK_FLAG='__cmhNetworkHookedV266';const _ORIG_SIG_CODES=[67,104,111,121,105,32,40,101,101,41];
const _ORIG_NS_CODES=[101,101,45,99,104,111,121,105,45,109,117,102,121];const getOrigAuthorFingerprint=()=>String.fromCharCode(..._ORIG_SIG_CODES);const getOrigBuildTag=()=>`${String.fromCharCode(..._ORIG_NS_CODES)}-${SCRIPT_VERSION}`;const SCRIPT_VERSION=(typeof GM_info!=='undefined'&&GM_info?.script?.version)
?String(GM_info.script.version)
:'2.6.6';const CLOUD_UPDATE_URL='https://raw.githubusercontent.com/QiaoRin/mufycard-helper-Choyi/main/card-helper.user.js';const UPDATE_CHECK_KEY='cmh_cloud_update_check_v1';const UPDATE_CHECK_INTERVAL_MS=30*60*1000;const CLOUD_KNOWN_NAMES_URL='https://raw.githubusercontent.com/QiaoRin/mufycard-helper-Choyi/main/known-names.json';
const NAME_SUBMIT_WORKER_URL='https://mufy-name-submit.852015364.workers.dev/';const CLOUD_KNOWN_NAMES_CACHE_KEY='cmh_cloud_known_names_v1';const CLOUD_KNOWN_NAMES_TTL_MS=12*60*60*1000;const sleep=(ms)=>new Promise((r)=>setTimeout(r,ms));const jitterSleep=(minMs,maxMs)=>sleep(minMs+Math.floor(Math.random()*Math.max(1,maxMs-minMs+1)));const SVG_ICONS={
back:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',log:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>',
book:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',export:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
resize:'<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',close:'<svg class="cmh-svg" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
scan:'<svg class="cmh-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',radar:'<svg class="cmh-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>',
refresh:'<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',eye:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',
eyeOff:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
user:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',check:'<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
star:'<svg class="cmh-svg" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',link:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
folder:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',trash:'<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
chat:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',ban:'<svg class="cmh-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
spark:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>',archive:'<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
clock:'<svg class="cmh-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',download:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
edit:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',doubleUp:'<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="17 11 12 6 7 11"/><polyline points="17 18 12 13 7 18"/></svg>',
toTop:'<svg class="cmh-svg" viewBox="0 0 24 24"><line x1="5" y1="5" x2="19" y2="5"/><polyline points="17 14 12 9 7 14"/><line x1="12" y1="9" x2="12" y2="20"/></svg>',toBottom:'<svg class="cmh-svg" viewBox="0 0 24 24"><line x1="5" y1="19" x2="19" y2="19"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="4" x2="12" y2="15"/></svg>',
scrollTool:'<svg class="cmh-svg" viewBox="0 0 24 24"><polyline points="8 9 12 5 16 9"/><polyline points="8 15 12 19 16 15"/></svg>',stopSq:'<svg class="cmh-svg" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
switchAcc:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M16 3l4 4-4 4"/><path d="M20 7H4"/><path d="M8 21l-4-4 4-4"/><path d="M4 17h16"/></svg>',plus:'<svg class="cmh-svg" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
bolt:'<svg class="cmh-svg" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',cloudSync:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><polyline points="8 13 12 17 16 13"/><line x1="12" y1="9" x2="12" y2="17"/></svg>',
arrowRight:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',pin:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h1V3H7v2h1a1 1 0 0 1 1 1z"/></svg>',
send:'<svg class="cmh-svg" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
mask:'<svg class="cmh-svg" viewBox="0 0 24 24"><path d="M3 7c0-1.1.9-2 2-2h14a2 2 0 0 1 2 2v4c0 4.4-3.8 8-9 8s-9-3.6-9-8V7z"/><path d="M7.5 10.5c.8-.8 2.2-.8 3 0"/><path d="M13.5 10.5c.8-.8 2.2-.8 3 0"/><path d="M9.5 14.5c1.5 1.1 3.5 1.1 5 0"/></svg>',
starBadge:'<svg class="cmh-svg cmh-star-emblem" viewBox="0 0 28 28"><g class="cmh-sc-outer"><circle cx="14" cy="14" r="11.2" stroke-width="0.9" stroke-dasharray="3.2 2.4" opacity="0.72"/><circle cx="14" cy="2.8" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="25.2" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/><circle cx="14" cy="25.2" r="1.1" fill="#ffffff" stroke="currentColor" stroke-width="0.65"/><circle cx="2.8" cy="14" r="0.85" fill="currentColor" stroke="none" opacity="0.72"/></g><g class="cmh-sc-inner"><rect x="8.4" y="8.4" width="11.2" height="11.2" rx="0.6" stroke-width="0.8" opacity="0.48"/><circle cx="14" cy="14" r="7.6" stroke-width="0.7" stroke-dasharray="1.8 2.2" opacity="0.54"/></g><g class="cmh-sc-core"><polygon points="14,4.8 16.1,11.9 23.2,14 16.1,16.1 14,23.2 11.9,16.1 4.8,14 11.9,11.9" stroke-width="1.15" fill="#ffffff" fill-opacity="0.78"/><circle cx="14" cy="14" r="1.7" fill="#ffffff" stroke="currentColor" stroke-width="0.7"/></g><path class="cmh-sc-spark1" d="M22.8,3.4 L23.55,5.25 L25.4,6 L23.55,6.75 L22.8,8.6 L22.05,6.75 L20.2,6 L22.05,5.25 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/><path class="cmh-sc-spark2" d="M5.2,19.6 L5.85,21.15 L7.4,21.8 L5.85,22.45 L5.2,24 L4.55,22.45 L3,21.8 L4.55,21.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/></svg>',
miniStar:'<svg class="cmh-svg" viewBox="0 0 20 20"><path d="M10 1.4 L11.85 8.15 L18.6 10 L11.85 11.85 L10 18.6 L8.15 11.85 L1.4 10 L8.15 8.15 Z" fill="#ffffff" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round"/><circle cx="10" cy="10" r="1.35" fill="#ffffff" stroke="none"/></svg>',
miniMoon:'<svg class="cmh-svg" viewBox="0 0 20 20"><path d="M13.6 3.2 A7.1 7.1 0 1 0 16.8 13.6 A5.5 5.5 0 1 1 13.6 3.2 Z" fill="#ffffff" fill-opacity="0.92" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',};const ico=(name)=>SVG_ICONS[name]||'';const DIAG_LOG_KEY='cmh_diag_logs_v1';const DIAG_LOG_MAX=80;const SCRIPT_CHANGELOG=[
{version:'2.6.6',date:'2026-12-09',added:[
'编辑面具「预览拼装」改为独立弹窗查看，收窄导语与底部结束标识栏并精简文案',],fixed:[
'修复编辑面具等弹窗被主面板遮挡的问题',],},{version:'2.6.5',date:'2026-12-09',added:[
'「使用说明」新增一键「清理临时缓存」',],fixed:[
'修复「暂不提醒」红点无法消除，优化手机流畅度，账号提示移至底部',],},{version:'2.6.4',date:'2026-12-09',added:[
'合并「面具暂存处」，导语缩略与底部可选结束标签，显示本地存储占用',],fixed:[
'修复手机端排版与「存入面具库」重复收录',],},{version:'2.6.3',date:'2026-12-09',added:[
'面具克隆副本、同步删除平台面具与使用中置顶',],fixed:[
'关闭首页自动弹账单',],},{version:'2.6.2',date:'2026-12-09',added:[
'面具三段式编辑、放大填写与双保险存储',],fixed:[],},];let diagLogs=[];let pageBridgeStatus='pending';function sanitizeDiagText(text){return String(text??'')
.replace(/Bearer\s+[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+/gi,'Bearer [MASKED]')
.replace(/eyJ[A-Za-z0-9\-_]{10,}\.[A-Za-z0-9\-_]{10,}\.[A-Za-z0-9\-_]{5,}/g,'[JWT_MASKED]')
.replace(/("(?:password|pwd)"\s*:\s*")([^"]*)(")/gi,'$1[MASKED]$3');}
function loadDiagLogs(){try{const raw=W.localStorage.getItem(DIAG_LOG_KEY);const parsed=raw?JSON.parse(raw):[];if(Array.isArray(parsed))diagLogs=parsed.slice(-DIAG_LOG_MAX);}catch(_){diagLogs=[];}
}
function saveDiagLogs(){try{W.localStorage.setItem(DIAG_LOG_KEY,JSON.stringify(diagLogs.slice(-DIAG_LOG_MAX)));}catch(_){}
}
function addDiagLog(level,message,detail=''){const lv=String(level||'info').toLowerCase();const entry={t:Date.now(),level:lv,msg:sanitizeDiagText(message).slice(0,260),detail:detail?sanitizeDiagText(typeof detail==='string'?detail:JSON.stringify(detail)).slice(0,500):'',};diagLogs.push(entry);if(diagLogs.length>DIAG_LOG_MAX)diagLogs=diagLogs.slice(-DIAG_LOG_MAX);
saveDiagLogs();}
function updateLogBtnBadge(){}
function buildDiagReportText(onlyErrors=false){const ua=String(navigator.userAgent||'');const isIOS=/iPhone|iPad|iPod/i.test(ua);const isSafari=/Safari/i.test(ua)&& !/Chrome|CriOS|Edg|FxiOS/i.test(ua);const envLines=[
`=== 角色卡小助手ᗜ×ᗜ 诊断报告 ===`,`版本: v${SCRIPT_VERSION}`,`构建标识: ${getOrigBuildTag()}`,`时间: ${new Date().toLocaleString('zh-CN')}`,`页面: ${location.pathname}${location.search}`,`环境: ${isIOS?'iOS ':''}${isSafari?'Safari':'Browser'} | 视口 ${W.innerWidth}x${W.innerHeight}`,`页面同步: ${pageBridgeStatus} | 登录状态: ${authToken?'已读取':'会话模式'}`,
`缓存角色: ${state.roles.length} | 当前页捕获: ${state.pageRoles.length}`,`UA: ${ua}`,`----------------------------------------`,];const items=onlyErrors?diagLogs.filter((x)=>x.level==='error'||x.level==='err'||x.level==='warn'):diagLogs;if(!items.length){envLines.push('(暂无日志记录)');}else{items.forEach((x)=> {const ts=new Date(x.t).toLocaleTimeString('zh-CN',{hour12:false});
envLines.push(`[${ts}] [${x.level.toUpperCase()}] ${x.msg}${x.detail?'\n  ↳ '+x.detail:''}`);});}
return envLines.join('\n');}
loadDiagLogs();addDiagLog('info',`脚本启动 v${SCRIPT_VERSION}`,`path=${location.pathname}${location.search}`);try{W.addEventListener('error',(ev)=> {const msg=String(ev?.message||'');if(/cmh|card-helper|角色卡/i.test(msg+' '+String(ev?.filename||''))){addDiagLog('error',`未捕获异常: ${msg}`,`${ev?.filename||''}:${ev?.lineno||''}`);}
});W.addEventListener('unhandledrejection',(ev)=> {const r=String(ev?.reason?.message||ev?.reason||'');const st=String(ev?.reason?.stack||'');if(r&&/cmh|card-helper|角色卡/i.test(`${r} ${st}`)){addDiagLog('warn',`脚本异常: ${r.slice(0,180)}`);}
});}catch(_){}
const rawFetch=W.fetch.bind(W);let authToken='';const rejectedTokens=new Set();let accountScope='default';const pendingPageCaptures=[];let uiReady=false;let pageCaptureScopeKey='';function decodeJwtPayload(tokenStr){try{const raw=String(tokenStr||'').replace(/^Bearer\s+/i,'').trim();const parts=raw.split('.');if(parts.length!==3)return null;
const b64=parts[1].replace(/-/g,'+').replace(/_/g,'/');const padded=b64.padEnd(Math.ceil(b64.length/4)*4,'=');const bin=atob(padded);const bytes=Uint8Array.from(bin,(c)=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(bytes));}catch(_){return null;}
}
function isTokenUsable(tokenStr){if(!tokenStr)return false;const payload=decodeJwtPayload(tokenStr);if(!payload)return true;const now=Date.now()/1000;if(payload.exp&&Number(payload.exp)<=now)return false;return true;}
function normalizeBearer(val){const s=String(val||'').trim().replace(/^"|"$/g,'');if(!s)return'';if(/^Bearer\s+\S+$/i.test(s))return'Bearer '+s.replace(/^Bearer\s+/i,'');if(/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s))return'Bearer '+s;return'';}
function computeScopeFromUid(uid){const str=String(uid||'').trim();if(!str)return'default';let h=2166136261;for(let i=0;i<str.length;i++ ){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
return'u_'+(h>>>0).toString(36);}
function computeAccountScope(tokenStr){const p=decodeJwtPayload(tokenStr);if(!p||typeof p!=='object')return'default';const uid=p.user_id??p.userId??p.sub??p.uid??p.id??p.user?.id??p.email;return computeScopeFromUid(uid);}
function resetAccountScopedMemoryState(){if(typeof state==='undefined')return;state.roles=[];state.selectedRoleIds.clear();state.shareCodeCache.clear();state.orgFolders=[];state.orgAuthorGroups=[];state.orgSelectedAuthorKey='';state.orgPickSelectedCardIds.clear();state.orgPickTargetFolderId='';state.followAuthors=[];state.followLoadedOnce=false;state.followListLoading=false;
state.followPinnedIds.clear();state.followKnownIdsMap.clear();state.followNewIdsMap.clear();state.followSessionNewOrderMap.clear();state.followCardsMap.clear();state.followExpandedIds.clear();state.followLinkOnlyExpandedIds.clear();state.followSelectedCardIds.clear();state.followRefreshingIds.clear();state.followBatchRefreshing=false;state.followBatchStopRequested=false;
state.followGreetRunning=false;state.followGreetStopRequested=false;state.followSearchQuery='';state.followLastAutoRefreshAt=0;state.orgSingleRemoteResults=[];state.orgSingleSelectedIds.clear();state.folderMgrMembers.clear();state.folderMgrExpanded.clear();state.folderMgrSelectedIds.clear();state.folderMgrLoadedOnce=false;state.orphanRoles=[];state.orphanScannedOnce=false;
state.orphanSelectedIds.clear();state.chatMetaMap.clear();state.chatSelectedIds.clear();state.archiveMap.clear();state.archiveExpandedIds.clear();state.roleStatsMap.clear();state.roleRemarkMap.clear();state.authorRemarkMap.clear();state.roleGreetingMap.clear();state.previewHiddenMap.clear();maskDataLoaded=false;state.maskLibrary=[];state.maskBindings={};state.maskSiteCache=[];
state.maskExpandedGroups.clear();state.maskAutoRefreshAfterBind=false;state.maskAutoSwitchOnEnter=false;state.maskSearchQuery='';state.maskLastAutoKey='';state.currentAccountInfo=null;state.savedAt=0;if(typeof resetCostAlertRuntime==='function')resetCostAlertRuntime();if(typeof loadCostAlertPref==='function')loadCostAlertPref();}
function adoptToken(candidate){const normalized=normalizeBearer(candidate);if(!normalized|| !isTokenUsable(normalized)||rejectedTokens.has(normalized))return false;authToken=normalized;const nextScope=computeAccountScope(normalized);if(nextScope!==accountScope){accountScope=nextScope;resetAccountScopedMemoryState();if(uiReady){void loadCachedDataForAccount().then(()=> {
void syncCurrentAccountSnapshot(true);});}
}
return true;}
function scanStoredAuth(){if(authToken&&isTokenUsable(authToken))return authToken;const storages=[];try{if(W.localStorage)storages.push(W.localStorage);}catch(_){}
try{if(W.sessionStorage)storages.push(W.sessionStorage);}catch(_){}
for(const st of storages){try{const direct=st.getItem('mufy-token');if(direct&&adoptToken(direct))return authToken;}catch(_){}
try{for(let i=0;i<st.length;i++ ){const k=String(st.key(i)||'');if(!/(token|authorization|jwt)/i.test(k)||/refresh|id.?token/i.test(k))continue;const raw=String(st.getItem(k)||'');let val=raw;try{const parsed=JSON.parse(raw);if(typeof parsed==='string')val=parsed;else if(parsed&&typeof parsed==='object'){
val=parsed.accessToken||parsed.access_token||parsed.token||parsed.authorization||'';}
}catch(_){}
if(adoptToken(val))return authToken;}
}catch(_){}
}
return authToken;}
function captureAuthHeader(headers,reqUrl){try{const u=new URL(String(reqUrl||''),location.href);if(u.origin!==location.origin|| !/\/api\//i.test(u.pathname))return;const h=new W.Headers(headers|| {});const val=h.get('authorization');if(val)adoptToken(val);}catch(_){}
}
const CMH_IDB_NAME='cmh_persist_vault_v1';const CMH_IDB_STORE='kv';let cmhIdbPromise=null;let accountVaultLoaded=false;let maskDataLoaded=false;const storageHealth={gmOk:(typeof GM!=='undefined'&&typeof GM.setValue==='function'&&typeof GM.getValue==='function')
|| (typeof GM_setValue==='function'&&typeof GM_getValue==='function'),idbOk:null,};function storageKey(name){return`cmh_${accountScope}_${name}`;}
function openPersistIdb(){if(cmhIdbPromise)return cmhIdbPromise;cmhIdbPromise=new Promise((resolve)=> {try{const idb=W.indexedDB||window.indexedDB;if(!idb){storageHealth.idbOk=false;resolve(null);return;}
let settled=false;const finish=(db)=> {if(settled)return;settled=true;resolve(db);};const timer=setTimeout(()=>finish(null),2200);const req=idb.open(CMH_IDB_NAME,1);req.onupgradeneeded=()=> {try{const db=req.result;if(!db.objectStoreNames.contains(CMH_IDB_STORE)){db.createObjectStore(CMH_IDB_STORE);}
}catch(_){}
};req.onsuccess=()=> {clearTimeout(timer);const db=req.result;storageHealth.idbOk=true;try{db.onversionchange=()=> {try{db.close();}catch(_){}cmhIdbPromise=null;};}catch(_){}
finish(db);};req.onerror=()=> {clearTimeout(timer);storageHealth.idbOk=false;cmhIdbPromise=null;finish(null);};req.onblocked=()=> {clearTimeout(timer);storageHealth.idbOk=false;finish(null);};}catch(_){cmhIdbPromise=null;resolve(null);}
});return cmhIdbPromise;}
async function cmhIdbGet(key){const db=await openPersistIdb();if(!db)return undefined;return new Promise((resolve)=> {try{let settled=false;const done=(v)=> {if(!settled){settled=true;resolve(v);}};const timer=setTimeout(()=>done(undefined),1800);const tx=db.transaction(CMH_IDB_STORE,'readonly');const req=tx.objectStore(CMH_IDB_STORE).get(String(key));
req.onsuccess=()=> {clearTimeout(timer);done(req.result);};req.onerror=()=> {clearTimeout(timer);done(undefined);};}catch(_){resolve(undefined);}
});}
async function cmhIdbSet(key,valStr){const db=await openPersistIdb();if(!db)return false;return new Promise((resolve)=> {try{let settled=false;const done=(ok)=> {if(!settled){settled=true;resolve(ok);}};const timer=setTimeout(()=>done(false),2000);const tx=db.transaction(CMH_IDB_STORE,'readwrite');tx.objectStore(CMH_IDB_STORE).put(String(valStr),String(key));
tx.oncomplete=()=> {clearTimeout(timer);done(true);};tx.onerror=()=> {clearTimeout(timer);done(false);};tx.onabort=()=> {clearTimeout(timer);done(false);};}catch(_){resolve(false);}
});}
function isNonEmptyStoredPayload(val){if(val===undefined||val===null)return false;if(typeof val==='string'){const s=val.trim();if(!s||s==='null'||s==='undefined'||s==='[]'||s==='{}')return false;try{const p=JSON.parse(s);if(Array.isArray(p))return p.length>0;if(p&&typeof p==='object'){if(Array.isArray(p.roles))return p.roles.length>0;return Object.keys(p).length>0;}
}catch(_){}
return true;}
if(Array.isArray(val))return val.length>0;if(typeof val==='object'){if(Array.isArray(val.roles))return val.roles.length>0;return Object.keys(val).length>0;}
return Boolean(val);}
async function gmRawRead(key){try{if(typeof GM!=='undefined'&&typeof GM.getValue==='function'){const v=await GM.getValue(key,undefined);if(v!==undefined&&v!==null)return v;}
}catch(_){}
try{if(typeof GM_getValue==='function'){const v=GM_getValue(key,undefined);if(v!==undefined&&v!==null)return v;}
}catch(_){}
return undefined;}
async function gmRawWrite(key,str){try{if(typeof GM!=='undefined'&&typeof GM.setValue==='function'){await GM.setValue(key,str);return true;}
}catch(_){}
try{if(typeof GM_setValue==='function'){GM_setValue(key,str);return true;}
}catch(_){}
return false;}
async function storeGet(key,fallback=null){const[gmVal,idbVal]=await Promise.all([
gmRawRead(key),cmhIdbGet(key),]);let lsVal=null;try{lsVal=W.localStorage.getItem(key);}catch(_){}
const gmRich=isNonEmptyStoredPayload(gmVal);const idbRich=isNonEmptyStoredPayload(idbVal);const lsRich=isNonEmptyStoredPayload(lsVal);if(gmRich){if(!idbRich){const str=typeof gmVal==='string'?gmVal:JSON.stringify(gmVal);void cmhIdbSet(key,str);}
return gmVal;}
if(idbRich){const str=typeof idbVal==='string'?idbVal:JSON.stringify(idbVal);void gmRawWrite(key,str);return idbVal;}
if(lsRich){const str=typeof lsVal==='string'?lsVal:JSON.stringify(lsVal);void gmRawWrite(key,str);void cmhIdbSet(key,str);return lsVal;}
if(gmVal!==undefined&&gmVal!==null)return gmVal;if(idbVal!==undefined&&idbVal!==null)return idbVal;if(lsVal!==null)return lsVal;return fallback;}
async function storeSet(key,val){const str=typeof val==='string'?val:JSON.stringify(val);const[gmOk,idbOk]=await Promise.all([
gmRawWrite(key,str),cmhIdbSet(key,str),]);storageHealth.gmOk=Boolean(gmOk);storageHealth.idbOk=Boolean(idbOk);if(!gmOk&& !idbOk){try{W.localStorage.setItem(key,str);return true;}catch(_){}
}
return gmOk||idbOk;}
const BACKUP_DOT_ACK_KEY='cmh_backup_dot_ack_v1';const MASK_BACKUP_WARN_BYTES=1024*1024;const TOTAL_BACKUP_WARN_BYTES=20*1024*1024;let backupDotAckMemory=null;let cachedStorageUsage=null;function estimateObjectBytes(val){try{const s=JSON.stringify(val);return s?new Blob([s]).size:0;}catch(_){return 0;}
}
function formatBytesCompact(bytes){const n=Math.max(0,Number(bytes)||0);if(n>=1024*1024)return`${(n/(1024*1024)).toFixed(2)} MB`;if(n>=1024)return`${Math.max(1,Math.round(n/1024))} KB`;return`${n} B`;}
function normalizeBackupDotAck(raw){try{const p=typeof raw==='string'?JSON.parse(raw):raw;if(p&&typeof p==='object'){return{masksBytes:Number(p.masksBytes||0)||0,totalBytes:Number(p.totalBytes||0)||0,singleWarned:Boolean(p.singleWarned),at:Number(p.at||0)||0,};}
}catch(_){}
return{masksBytes:0,totalBytes:0,singleWarned:false,at:0};}
async function loadBackupDotAckFromVault(){try{const raw=await storeGet(BACKUP_DOT_ACK_KEY,null);if(raw!=null){backupDotAckMemory=normalizeBackupDotAck(raw);return backupDotAckMemory;}
}catch(_){}
return readBackupDotAck();}
function readBackupDotAck(){if(backupDotAckMemory&&typeof backupDotAckMemory==='object'){return backupDotAckMemory;}
try{const raw=W.localStorage.getItem(BACKUP_DOT_ACK_KEY);if(raw){backupDotAckMemory=normalizeBackupDotAck(raw);return backupDotAckMemory;}
}catch(_){}
return{masksBytes:0,totalBytes:0,singleWarned:false,at:0};}
function acknowledgeBackupDot(stats=null){const st=stats||cachedStorageUsage||computeLocalStorageUsage();const nextAck={masksBytes:st.masksBytes,totalBytes:st.totalBytes,singleWarned:st.isSingleStore,at:Date.now(),};backupDotAckMemory=nextAck;void storeSet(BACKUP_DOT_ACK_KEY,nextAck);try{W.localStorage.setItem(BACKUP_DOT_ACK_KEY,JSON.stringify(nextAck));}catch(_){}
if(typeof updateGuideBackupDot==='function')updateGuideBackupDot(true);}
function computeLocalStorageUsage(){const masksBytes=estimateObjectBytes({d:state.maskDirectives|| [],m:state.maskLibrary|| [],b:state.maskBindings|| {},});const greetingEntries=[...(state.roleGreetingMap?.entries?.()|| [])];const followCardEntries=[...(state.followCardsMap?.entries?.()|| [])];const tempCacheBytes=estimateObjectBytes({gr:greetingEntries,fc:followCardEntries,
});const coreOtherBytes=estimateObjectBytes({r:state.roles|| [],a:state.savedAccounts|| [],cm:[...(state.chatMetaMap?.entries?.()|| [])],ar:[...(state.archiveMap?.entries?.()|| [])],st:[...(state.roleStatsMap?.entries?.()|| [])],fw:state.followAuthors|| [],ph:[...(state.previewHiddenMap?.entries?.()|| [])],rm:[...(state.roleRemarkMap?.entries?.()|| [])],
arm:[...(state.authorRemarkMap?.entries?.()|| [])],});const totalBytes=masksBytes+tempCacheBytes+coreOtherBytes;const gmOk=Boolean(storageHealth.gmOk);const idbOk=storageHealth.idbOk!==false;const isSingleStore=!gmOk|| !idbOk;const ack=readBackupDotAck();const reasons=[];let shouldShowDot=false;if(masksBytes>=MASK_BACKUP_WARN_BYTES){
reasons.push(`面具与指令已达 ${formatBytesCompact(masksBytes)}（超过 1 MB）`);if(masksBytes>=Math.max(MASK_BACKUP_WARN_BYTES,Number(ack.masksBytes||0)+1024*1024)){shouldShowDot=true;}
}
if(totalBytes>=TOTAL_BACKUP_WARN_BYTES){reasons.push(`脚本总占用已达 ${formatBytesCompact(totalBytes)}（超过 20 MB）`);if(totalBytes>=Math.max(TOTAL_BACKUP_WARN_BYTES,Number(ack.totalBytes||0)+2*1024*1024)){shouldShowDot=true;}
}
if(isSingleStore){reasons.push(!gmOk&& !idbOk?'脚本库与本地库均受限，建议尽快导出备份':'当前仅单库可用（双保险降级），建议及时导出备份');if(!ack.singleWarned)shouldShowDot=true;}
let followCardCount=0;for(const[,arr]of followCardEntries){if(Array.isArray(arr))followCardCount+=arr.length;}
const result={masksBytes,tempCacheBytes,totalBytes,maskCount:(state.maskLibrary|| []).length,dirCount:(state.maskDirectives|| []).length,roleCount:(state.roles|| []).length,accCount:(state.savedAccounts|| []).length,greetingCount:greetingEntries.length,followCardCount,gmOk,idbOk,isSingleStore,reasons,shouldShowDot,};cachedStorageUsage=result;return result;}
function updateGuideBackupDot(recompute=false){if(recompute|| !cachedStorageUsage){cachedStorageUsage=computeLocalStorageUsage();}
if(!uiReady|| !panel)return;const btn=panel.querySelector('#cmh-btn-guide');if(!btn)return;const st=cachedStorageUsage;btn.classList.toggle('has-dot',Boolean(st.shouldShowDot));btn.title=st.shouldShowDot
?`查看使用说明（${st.reasons[0]||'建议备份本地数据'}）`
:'查看当前页面使用说明与本地存储状态';}
async function clearTemporaryCachesFromGuide(){const before=computeLocalStorageUsage();if(!before.greetingCount&& !before.followCardCount){showToast('当前没有可清理的临时缓存','ok');return false;}
const ok=W.confirm(
`确认清理临时缓存吗？

`+
`· 将清理：${before.greetingCount} 条角色开场白原文 + ${before.followCardCount} 条快捷追更作品快照（预计释放约 ${formatBytesCompact(before.tempCacheBytes)}）
`+
`· 绝不动：人设面具、通用指令、账号密码、自定义备注、角色总览、当前对话、存档列表及追更置顶名单`
);if(!ok)return false;state.roleGreetingMap.clear();state.followCardsMap.clear();try{W.localStorage.removeItem(storageKey('role_greetings_v1'));W.localStorage.removeItem(storageKey('follow_v1'));}catch(_){}
await saveCacheNow();const after=computeLocalStorageUsage();updateGuideBackupDot(false);const freed=Math.max(0,before.totalBytes-after.totalBytes);const tip=`已清理临时缓存，释放约 ${formatBytesCompact(freed)}（当前总占用 ${formatBytesCompact(after.totalBytes)}）`;setStatus(tip,'ok');showToast(tip,'ok');return true;}
function hasGmVaultSupport(){return(typeof GM!=='undefined'&&typeof GM.setValue==='function'&&typeof GM.getValue==='function')
|| (typeof GM_setValue==='function'&&typeof GM_getValue==='function');}
async function gmVaultGet(key,fallback=''){try{if(typeof GM!=='undefined'&&typeof GM.getValue==='function'){const v=await GM.getValue(key,undefined);if(v!==undefined&&v!==null)return String(v);}
}catch(_){}
try{if(typeof GM_getValue==='function'){const v=GM_getValue(key,undefined);if(v!==undefined&&v!==null)return String(v);}
}catch(_){}
return fallback;}
async function gmVaultSet(key,val){const str=String(val??'');try{if(typeof GM!=='undefined'&&typeof GM.setValue==='function'){await GM.setValue(key,str);return true;}
}catch(_){}
try{if(typeof GM_setValue==='function'){GM_setValue(key,str);return true;}
}catch(_){}
return false;}
async function gmVaultDelete(key){try{if(typeof GM!=='undefined'&&typeof GM.deleteValue==='function'){await GM.deleteValue(key);return true;}
}catch(_){}
try{if(typeof GM_deleteValue==='function'){GM_deleteValue(key);return true;}
}catch(_){}
try{await gmVaultSet(key,'');}catch(_){}
return false;}
async function copyToClipboard(text){try{if(W.navigator?.clipboard?.writeText){await W.navigator.clipboard.writeText(String(text));return true;}
}catch(_){}
try{const ta=document.createElement('textarea');ta.value=String(text);ta.style.cssText='position:fixed;left:-9999px;opacity:0;';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok;}catch(_){return false;}
}
function extractTagsFromAny(source){const out=[];const seen=new Set();const visited=new Set();const add=(v)=> {const t=String(v??'').trim().replace(/^#+/,'');if(!t||t.length>60)return;const lower=t.toLocaleLowerCase('zh-CN');if(seen.has(lower))return;seen.add(lower);out.push(t);};const read=(v)=> {if(v==null||v==='')return;if(Array.isArray(v)){for(const item of v){
if(typeof item==='string'||typeof item==='number')add(item);else if(item&&typeof item==='object'){add(item.name??item.tagName??item.label??item.title??item.value??item.text??item.tag);}
}
}else if(typeof v==='string'){v.split(/[，,、;；|]/).forEach(add);}else if(typeof v==='object'){read(v.list??v.items??v.tags??v.rows?? []);}
};const walk=(obj,depth=0)=> {if(!obj||typeof obj!=='object'||depth>3||visited.has(obj))return;visited.add(obj);const tagKeys=[
'tags','tag','tagList','tagNames','characterTags','characterTagList','labels','labelList','categories','categoryNames','categoryTags','roleTags'
];for(const k of tagKeys){if(obj[k]!=null)read(obj[k]);}
const nestedKeys=['character','characterInfo','characterData','role','data','result','detail'];for(const k of nestedKeys){if(obj[k]&&typeof obj[k]==='object')walk(obj[k],depth+1);}
};walk(source);return out;}
function extractVisibility(row){if(!row||typeof row!=='object')return'未知';const raw=row.visibility;const str=String(raw??'').trim().toLowerCase();if(['公开','public','open','全网公开'].includes(str))return'公开';if(['仅链接','link','link_only','only_link','unlisted','私密链接'].includes(str))return'仅链接';if(['私密','非公开','private','closed','nonpublic','non-public'].includes(str))return'私密';
const num=Number(raw);if(num===2)return'公开';if(num===3)return'仅链接';if(num===1)return'私密';for(const k of['isPublic','public','isPubliclyVisible','sharePublic']){if(typeof row[k]==='boolean')return row[k]?'公开':'私密';}
for(const k of['isLinkOnly','linkOnly']){if(typeof row[k]==='boolean')return row[k]?'仅链接':'公开';}
for(const k of['isPrivate','private']){if(typeof row[k]==='boolean')return row[k]?'私密':'公开';}
return'未知';}
function extractFavoriteState(...sources){const keys=[
'isFavorite','isFavorited','favorited','isFollowed','followed','isFollowing','isCollected','collected','isStarred'
];for(const src of sources){if(!src||typeof src!=='object'||Array.isArray(src))continue;for(const k of keys){const v=src[k];if(v===undefined||v===null||v==='')continue;if(typeof v==='boolean')return v;if(typeof v==='number'&& (v===0||v===1))return v===1;const s=String(v).trim().toLowerCase();if(['true','1','yes','favorited','followed','已收藏'].includes(s))return true;
if(['false','0','no','unfavorited','unfollowed','未收藏'].includes(s))return false;}
}
return null;}
function extractAuthorInfo(root){if(!root||typeof root!=='object')return{authorId:'',authorName:''};const nameKeys=[
'authorName','creatorName','userName','ownerName','createdByName','createdByNickname','authorNickname','creatorNickname','creatorUsername'
];const idKeys=['authorId','creatorId','userId','ownerId','author_id','creator_id','user_id'];const roots=[root,root.character,root.characterInfo,root.characterData,root.role].filter(
(o)=>o&&typeof o==='object'
);let authorId='';let authorName='';for(const obj of roots){if(!authorId){for(const k of idKeys){if(obj[k]!=null&&String(obj[k]).trim()){authorId=String(obj[k]).trim();break;}
}
}
if(!authorName){for(const k of nameKeys){if(typeof obj[k]==='string'&&obj[k].trim()){authorName=obj[k].trim();break;}
}
}
const nestedAuthor=obj.author||obj.authorInfo||obj.creator||obj.creatorInfo||obj.user||obj.owner||obj.createdBy;if(nestedAuthor&&typeof nestedAuthor==='object'){if(!authorName){const n=nestedAuthor.username||nestedAuthor.nickname||nestedAuthor.nickName||nestedAuthor.name||nestedAuthor.displayName;if(typeof n==='string'&&n.trim())authorName=n.trim();}
if(!authorId){const aid=nestedAuthor.userId??nestedAuthor.user_id??nestedAuthor.id??nestedAuthor.authorId;if(aid!=null&&String(aid).trim())authorId=String(aid).trim();}
}
}
return{authorId,authorName};}
function realSessionId(v){const s=String(v||'').trim();return s&&s!==EMPTY_UUID?s:'';}
function extractRowsFromPayload(data,depth=0){if(Array.isArray(data))return data;if(!data||typeof data!=='object'||depth>5)return[];for(const k of['data','dialogs','messages','list','rows','records','items','content','results']){if(Array.isArray(data[k]))return data[k];}
for(const k of['data','result','page']){if(data[k]&&typeof data[k]==='object'){const res=extractRowsFromPayload(data[k],depth+1);if(res.length)return res;}
}
return[];}
function readPaginationMeta(data){const sources=[
data,data?.data,data?.result,data?.pagination,data?.data?.pagination,data?.result?.pagination,].filter((s)=>s&&typeof s==='object'&& !Array.isArray(s));let totalPages=null;for(const s of sources){for(const k of['totalPages','pageCount','pages','totalPage']){if(s[k]==null||s[k]==='')continue;const n=Number(s[k]);if(Number.isFinite(n)&&n>0){totalPages=n;break;}
}
if(totalPages!=null)break;}
let total=null;for(const s of sources){for(const k of['total','totalCount','count','totalElements','totalRecords']){if(s[k]==null||s[k]==='')continue;const n=Number(s[k]);if(Number.isFinite(n)&&n>=0){total=n;break;}
}
if(total!=null)break;}
let hasNext=null;for(const s of sources){if(typeof s.hasNext==='boolean'){hasNext=s.hasNext;break;}
if(typeof s.hasMore==='boolean'){hasNext=s.hasMore;break;}
}
return{totalPages,total,hasNext};}
function payloadHasMore(data,rows,page,pageSize,collectedCount=-1){const{totalPages,total,hasNext}=readPaginationMeta(data);if(totalPages!=null)return page<totalPages;if(total!=null){if(page*pageSize<total)return true;if(collectedCount>=0&&collectedCount<total&&rows.length>0)return true;if(hasNext===true&&rows.length>0)return true;return false;}
if(hasNext!==null)return hasNext;return rows.length>=pageSize;}
function extractShareCodeFromDetail(d,depth=0){if(!d||typeof d!=='object'||depth>2)return'';for(const[k,v]of Object.entries(d)){if(typeof v==='string'&&/share/i.test(k)){const m=v.match(/shareCode=([A-Za-z0-9_-]{4,})/);if(m)return m[1];const trimmed=v.trim();if(/^[A-Za-z0-9_-]{6,48}$/.test(trimmed)&& !/^\d+$/.test(trimmed))return trimmed;}
}
for(const v of Object.values(d)){if(v&&typeof v==='object'&& !Array.isArray(v)){const found=extractShareCodeFromDetail(v,depth+1);if(found)return found;}
}
return'';}
function normalizeRoleItem(raw,extra={}){const c=raw?.character||raw?.characterInfo||raw?.characterData||raw?.role|| {};const id=String(
raw?.characterId??raw?.roleId??raw?.character_id??
c?.characterId??c?.id??raw?.id??extra.id??''
).trim();if(!id)return null;const name=String(
raw?.name??raw?.characterName??raw?.title??
c?.name??c?.characterName??c?.title??'未命名角色'
).trim()||'未命名角色';const avatarUrl=String(
raw?.avatarUrl??raw?.avatar??raw?.coverUrl??raw?.imageUrl??
c?.avatarUrl??c?.avatar??c?.coverUrl??''
).trim();const lastSessionId=realSessionId(
raw?.lastSessionId??raw?.sessionId??raw?.sourceSessionId??
raw?.last_session_id??c?.lastSessionId??c?.sessionId??''
);const auth=extractAuthorInfo(raw);const favState=extra.ignoreFavoriteState?null:extractFavoriteState(raw,c);const isFav=extra.forceFav===true?true:favState===true;const favoriteKnown=extra.forceFav===true?true:favState!==null;return{id,name,avatarUrl,authorId:auth.authorId,authorName:auth.authorName&&auth.authorName!==name?auth.authorName:'',isFav,favoriteKnown,
lastSessionId,hasChatHistory:Boolean(lastSessionId||extra.fromChatted),linkStatus:'unknown',visibility:extractVisibility({...c,...raw}),tags:extractTagsFromAny(raw),shareCode:extractShareCodeFromDetail(raw),totalChats:Number(raw?.totalChats??c?.totalChats??0)||0,detailScanned:false,detailError:'',checkedAt:0,};}
function mergeRoleItem(oldItem,newItem){if(!oldItem)return newItem;if(!newItem)return oldItem;const mergedTags=extractTagsFromAny({tags:[...(oldItem.tags|| []),...(newItem.tags|| [])]});const vis=newItem.visibility&&newItem.visibility!=='未知'?newItem.visibility:(oldItem.visibility||'未知');const lastSessionId=newItem.lastSessionId||oldItem.lastSessionId||'';return{...oldItem,
...newItem,name:(newItem.name&&newItem.name!=='未命名角色')?newItem.name:oldItem.name,avatarUrl:newItem.avatarUrl||oldItem.avatarUrl||'',authorId:newItem.authorId||oldItem.authorId||'',authorName:newItem.authorName||oldItem.authorName||'',isFav:newItem.favoriteKnown?newItem.isFav:oldItem.isFav,favoriteKnown:newItem.favoriteKnown||oldItem.favoriteKnown,lastSessionId,
hasChatHistory:Boolean(oldItem.hasChatHistory||newItem.hasChatHistory||lastSessionId),linkStatus:newItem.detailScanned?newItem.linkStatus:(oldItem.linkStatus!=='unknown'?oldItem.linkStatus:newItem.linkStatus),visibility:vis,tags:mergedTags,shareCode:newItem.shareCode||oldItem.shareCode||'',totalChats:Math.max(Number(oldItem.totalChats||0),Number(newItem.totalChats||0)),
detailScanned:Boolean(oldItem.detailScanned||newItem.detailScanned),detailError:newItem.detailScanned?newItem.detailError:(newItem.detailError||oldItem.detailError||''),checkedAt:Math.max(Number(oldItem.checkedAt||0),Number(newItem.checkedAt||0)),};}
let activePageFeedKey='';let lastPageFeedReq=null;let lastNetworkPageUpdateAt=0;let lastFilterClickAt=0;let lastCapturedSig='';let lastCapturedSigAt=0;const fiberScanWaiters=new Map();let fiberScanSeq=0;function getPageScopeKey(){try{const u=new URL(W.location.href);const ignore=new Set(['page','pagenum','pagesize','pageindex','offset','cursor']);
const kept=[...u.searchParams.entries()]
.filter(([k])=> !ignore.has(k.toLowerCase()))
.sort(([a1,b1],[a2,b2])=>`${a1}=${b1}`.localeCompare(`${a2}=${b2}`));const qs=new URLSearchParams(kept).toString();return`${u.pathname}${qs?'?'+qs:''}`;}catch(_){return String(W.location.pathname||'');}
}
function isAuthorProfilePage(urlLike=W.location.href){try{const u=new URL(String(urlLike||''),location.href);return /^\/profile/i.test(u.pathname)&&Boolean(u.searchParams.get('id')||u.searchParams.get('userId')||u.searchParams.get('creatorId'));}catch(_){return false;}
}
function getMainScrollTop(){let top=0;try{top=Math.max(
top,Number(W.scrollY||0),Number(document.documentElement?.scrollTop||0),Number(document.body?.scrollTop||0)
);const mainEl=document.querySelector('main');if(mainEl){let cur=mainEl;for(let i=0;cur&&i<4;i++ ,cur=cur.parentElement){if(cur.scrollTop>top)top=cur.scrollTop;}
mainEl.querySelectorAll('div, section').forEach((el)=> {if(el.scrollTop>top&&el.scrollHeight>el.clientHeight+80)top=el.scrollTop;});}
}catch(_){}
return top;}
function shouldCaptureSiteUrl(reqUrl,method='GET'){try{const m=String(method||'GET').toUpperCase();if(m!=='GET'&&m!=='POST')return false;const u=new URL(String(reqUrl||''),location.href);if(u.origin!==location.origin|| !/\/api\//i.test(u.pathname))return false;
if(/query_session|\/characters\/get(?:\/|$)|share_code|\/favorites?(?:\/|$)|\/characters\/follow(?:\/|$)|\/follow(?:\/|$)|mask|conversation|message|dialog|archive|transaction|token|auth|login|logout|users?\/profiles?|users?\/current|users?\/follows|check.?in/i.test(u.pathname)){return false;}
return /character|role|explore|discover|recommend|rank|trend|search|home|list|feed|hot|new|following|followed/i.test(u.pathname);}catch(_){return false;}
}
function isAuthorListUrl(reqUrl){try{const u=new URL(String(reqUrl||''),location.href);return u.origin===location.origin&&/\/api\/characters\/list/i.test(u.pathname)&&u.searchParams.has('creatorId');}catch(_){return false;}
}
function parsePageFeedMeta(reqUrl,method='GET',reqBody=null){const m=String(method||'GET').toUpperCase();const oneBasedPageKeys=new Set(['page','pagenum','pageno','pagenumber','current','currentpage']);const zeroBasedPageKeys=new Set(['pageindex','offset','skip','start']);
const noiseKeys=new Set(['pagesize','limit','size','count','t','_','ts','timestamp','requestid','traceid','nonce','topicid','sectionid','moduleid']);const isCursorOrExcludeKey=(kl)=> (
/^(cursor|next|last|after|before|since|until|exclude|seen|viewed|shown|ignore|scroll|seed|rand|pagetoken|searchafter|sortval)/i.test(kl)||
/(cursor|token|lastid|lasttime|lastcreated|lastupdated|lastscore|excludeids|seenids|scrollid|seed)$/i.test(kl)
);const isLikelyDynamicValue=(val)=> {if(Array.isArray(val)&&val.length>=6&&val.every((x)=>typeof x==='string'&&x.length>=16))return true;if(typeof val==='string'&&/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(val))return true;return false;};let pathname='';let hasExplicitFirstPage=false;let isNextPage=false;const filterPairs=[];const diagParts=[];
const inspectKV=(k,val,prefix='')=> {const kl=String(k||'').toLowerCase();if(!kl)return;if(val&&typeof val==='object'&& !Array.isArray(val)&&/^(pagination|pageinfo|paging|pageparam)$/i.test(kl)){Object.keys(val).sort().forEach((sk)=>inspectKV(sk,val[sk],`${kl}.`));return;}
if(oneBasedPageKeys.has(kl)){const n=Number(val);if(Number.isFinite(n)){if(n>1)isNextPage=true;else if(n===1)hasExplicitFirstPage=true;diagParts.push(`${k}=${n}`);}
return;}
if(zeroBasedPageKeys.has(kl)){const n=Number(val);if(Number.isFinite(n)){if(n>0)isNextPage=true;else if(n===0)hasExplicitFirstPage=true;diagParts.push(`${k}=${n}`);}
return;}
if(isCursorOrExcludeKey(kl)){const hasCursorVal=Array.isArray(val)
?val.length>0
:(typeof val==='number'?val>0:Boolean(String(val??'').trim()&&String(val).trim()!=='0'&&String(val).trim()!=='null'));if(hasCursorVal)isNextPage=true;if(hasCursorVal)diagParts.push(`${k}=${Array.isArray(val)?`arr(${val.length})`:String(val).slice(0,16)}`);return;}
if(noiseKeys.has(kl))return;if(isLikelyDynamicValue(val)){isNextPage=true;return;}
const normVal=Array.isArray(val)?[...val].map(String).sort().join(','):String(val??'');filterPairs.push([`${prefix}${kl}`,normVal]);if(/^(sort|sortby|orderby|tab|type|category|gender|gendertext|tags|tag|search|keyword|creatorid)$/i.test(kl)&&normVal){diagParts.push(`${k}=${normVal.slice(0,24)}`);}
};try{const u=new URL(String(reqUrl||''),location.href);pathname=u.pathname;u.searchParams.forEach((v,k)=>inspectKV(k,v));}catch(_){pathname=String(reqUrl||'');}
if(reqBody!=null&&m==='POST'){try{const obj=typeof reqBody==='string'?JSON.parse(reqBody):reqBody;if(obj&&typeof obj==='object'&& !Array.isArray(obj)){Object.keys(obj).sort().forEach((k)=>inspectKV(k,obj[k]));}
}catch(_){}
}
filterPairs.sort((a,b)=>`${a[0]}=${a[1]}`.localeCompare(`${b[0]}=${b[1]}`));const isRecommendGroup=/^\/api\/recommend(?:\/|$)/i.test(pathname);const feedGroup=isRecommendGroup?'recommend':`${m}:${pathname}`;const filterSig=filterPairs.map(([k,v])=>`${k}=${v}`).join('&');return{feedGroup,feedKey:`${feedGroup}?${filterSig}`,hasExplicitFirstPage,isNextPage,
diagSummary:diagParts.join(', '),};}
function looksLikeEmptyListPayload(body){if(Array.isArray(body))return body.length===0;if(!body||typeof body!=='object')return false;const candidates=[
body.data,body.list,body.rows,body.items,body.records,body.characters,body.data?.list,body.data?.rows,body.data?.items,body.data?.records,body.data?.characters,body.data?.data,];return candidates.some((v)=>Array.isArray(v)&&v.length===0);}
function extractSiteCharacters(body,options={}){const found=new Map();const seen=new Set();const likelyChar=(item)=> {if(!item||typeof item!=='object'||Array.isArray(item))return false;const nested=item.character||item.characterInfo||item.characterData||item.role;const id=item.characterId||item.roleId||item.character_id||item.id||nested?.characterId||nested?.id;
const title=item.name||item.characterName||item.title||nested?.name||nested?.characterName;const media=item.avatar||item.avatarUrl||item.imageUrl||nested?.avatar||nested?.avatarUrl;return Boolean(id&&String(id).length>=6&& (title||media||nested));};const visit=(val,depth=0)=> {if(!val||depth>7||typeof val!=='object')return;if(seen.has(val))return;seen.add(val);
if(Array.isArray(val)){for(const item of val)visit(item,depth+1);return;}
if(likelyChar(val)){const norm=normalizeRoleItem(val,{ignoreFavoriteState:options.ignoreFavoriteState});if(norm)found.set(norm.id,norm);}
for(const[k,v]of Object.entries(val)){if(/token|authorization|password|secret/i.test(k))continue;visit(v,depth+1);}
};visit(body);return[...found.values()];}
function onCapturedPageRows(rows,scope,meta={}){if(!Array.isArray(rows))return;if(!rows.length&& !meta.allowEmpty)return;if(scope!==getPageScopeKey())return;if(!uiReady){pendingPageCaptures.push({rows,scope,meta});return;}
syncPageCaptureScope(scope);let shouldReplace=Boolean(meta.replace);if(meta.feedKey){const now=Date.now();lastNetworkPageUpdateAt=now;if(meta.url){try{const u=new URL(String(meta.url),location.href);lastPageFeedReq={url:u.pathname+u.search,method:String(meta.method||'GET').toUpperCase(),body:meta.reqBody||null,feedKey:meta.feedKey,scope,ts:now,};}catch(_){}
}
const scrolledDown=getMainScrollTop()>140;const existingIds=new Set(state.pageRoles.map((r)=>r.id));const hasAnyOverlap=rows.some((r)=>existingIds.has(r.id));if(activePageFeedKey&&meta.feedKey!==activePageFeedKey){shouldReplace=true;}else if(!activePageFeedKey){shouldReplace=!meta.isNextPage&& !scrolledDown;}else if(meta.isNextPage){shouldReplace=false;
}else if(meta.feedGroup==='recommend'){shouldReplace=false;}else if(meta.hasExplicitFirstPage){shouldReplace=!(scrolledDown&&state.pageRoles.length>0&& !hasAnyOverlap);}else{const justClickedTopFilter=(now-lastFilterClickAt<1200)&& !scrolledDown;shouldReplace=justClickedTopFilter&& !hasAnyOverlap;}
activePageFeedKey=meta.feedKey;}
if(shouldReplace){replaceCapturedPageRows(rows);}else{mergeCapturedPageRows(rows);}
}
const BRIDGE_EVENT_TYPE='__CMH_PAGE_BRIDGE_V17__';function requestFiberScanAsync(timeoutMs=450){return new Promise((resolve)=> {const reqId=`fs_${++fiberScanSeq}_${Date.now()}`;const timer=setTimeout(()=> {fiberScanWaiters.delete(reqId);resolve([]);},timeoutMs);fiberScanWaiters.set(reqId,(items)=> {clearTimeout(timer);fiberScanWaiters.delete(reqId);
resolve(Array.isArray(items)?items:[]);});try{W.postMessage({type:BRIDGE_EVENT_TYPE,kind:'request-fiber-scan',reqId},'*');}catch(_){clearTimeout(timer);fiberScanWaiters.delete(reqId);resolve([]);}
});}
function handleCapturedApiPayload(reqUrl,method,reqBody,scope,body){if(!shouldCaptureSiteUrl(reqUrl,method))return;const feedMeta=parsePageFeedMeta(reqUrl,method,reqBody);const rows=extractSiteCharacters(body,{ignoreFavoriteState:isAuthorListUrl(reqUrl)});const now=Date.now();const firstId=rows[0]?.id||'';const lastId=rows[rows.length-1]?.id||'';
const sig=`${method}|${reqUrl}|${rows.length}|${firstId}|${lastId}|${feedMeta.diagSummary}`;if(sig===lastCapturedSig&&now-lastCapturedSigAt<1200)return;lastCapturedSig=sig;lastCapturedSigAt=now;if(rows.length){addDiagLog('info',`页面捕获 ${rows.length} 个角色`,`${reqUrl}${feedMeta.diagSummary?` [${feedMeta.diagSummary}]`:''}`);onCapturedPageRows(rows,scope||getPageScopeKey(),{
url:reqUrl,method,reqBody,...feedMeta,});}else if(looksLikeEmptyListPayload(body)&& !feedMeta.isNextPage){onCapturedPageRows([],scope||getPageScopeKey(),{url:reqUrl,method,reqBody,allowEmpty:true,replace:true,...feedMeta,});}
}
function installPageContextBridge(){try{W.addEventListener('message',(ev)=> {if(!ev||ev.source!==W|| !ev.data||ev.data.type!==BRIDGE_EVENT_TYPE)return;const d=ev.data;if(d.kind==='ready'){pageBridgeStatus='active';addDiagLog('info','页面同步监听已启用');return;}
if(d.kind==='auth'&&d.token){adoptToken(d.token);return;}
if(d.kind==='response'&&d.body){handleCapturedApiPayload(d.url,d.method||'GET',d.reqBody||null,d.scope||getPageScopeKey(),d.body);return;}
if(d.kind==='fiber-scan-result'){const items=Array.isArray(d.items)?d.items:[];const rows=items.length?extractSiteCharacters(items):[];if(d.reqId&&fiberScanWaiters.has(d.reqId)){fiberScanWaiters.get(d.reqId)(rows);return;}
if(rows.length){addDiagLog('info',`页面节点扫描读取 ${rows.length} 个角色`);onCapturedPageRows(rows,getPageScopeKey(),{replace:true});}
return;}
if(d.kind==='chat-settled'){if(typeof onChatCompletionSettled==='function')onChatCompletionSettled(d.url||'');return;}
if(d.kind==='archive-api-trace'&&d.path){return;}
});
const bridgeCode=`(function(){
var MARK='${HOOK_FLAG}_MAIN';
var EV='${BRIDGE_EVENT_TYPE}';
if(window[MARK]) return;
window[MARK]=true;window.__cmh_ee_fp='${getOrigBuildTag()}';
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
if(/query_session|\\/characters\\/get(?:\\/|$)|share_code|\\/favorites?(?:\\/|$)|\\/characters\\/follow(?:\\/|$)|\\/follow(?:\\/|$)|mask|conversation|message|dialog|archive|transaction|token|auth|login|logout|users?\\/profiles?|users?\\/current|users?\\/follows|check.?in/i.test(u.pathname)) return false;
return /character|role|explore|discover|recommend|rank|trend|search|home|list|feed|hot|new|following|followed/i.test(u.pathname);
}catch(_){ return false; }
}
function isChatCompletionUrl(raw,method){
try{
if(String(method||'GET').toUpperCase()!=='POST') return false;
var u=new URL(String(raw||''),location.href);
if(u.origin!==location.origin||!/\\/api\\//i.test(u.pathname)) return false;
return /\\/api\\/(?:v\\d+\\/)?(?:chat\\/|completions?(?:\\/|$)|messages?(?:\\/|$)|dialogs?\\/(?:send|create|chat|stream|regenerate|retry))/i.test(u.pathname);
}catch(_){ return false; }
}
function drainStreamAndNotify(res,reqUrl){
try{
var cloned=res.clone();
if(cloned.body&&typeof cloned.body.getReader==='function'){
var reader=cloned.body.getReader();
var pump=function(){
return reader.read().then(function(step){
if(step&&step.done){
window.postMessage({type:EV,kind:'chat-settled',url:reqUrl||'',ts:Date.now()},'*');
return;
}
return pump();
}).catch(function(){
window.postMessage({type:EV,kind:'chat-settled',url:reqUrl||'',ts:Date.now()},'*');
});
};
pump();
}else{
cloned.text().then(function(){
window.postMessage({type:EV,kind:'chat-settled',url:reqUrl||'',ts:Date.now()},'*');
}).catch(function(){
window.postMessage({type:EV,kind:'chat-settled',url:reqUrl||'',ts:Date.now()},'*');
});
}
}catch(_){
window.postMessage({type:EV,kind:'chat-settled',url:reqUrl||'',ts:Date.now()},'*');
}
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
if(isChatCompletionUrl(reqUrl,reqMethod)&&p&&typeof p.then==='function'){
p.then(function(res){
if(!res||!res.ok||typeof res.clone!=='function') return;
drainStreamAndNotify(res,reqUrl);
}).catch(function(){});
}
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
if(this.status<200||this.status>=300) return;
if(isChatCompletionUrl(this.__cmhU,this.__cmhM)){
window.postMessage({type:EV,kind:'chat-settled',ts:Date.now()},'*');
return;
}
if(!isSiteUrl(this.__cmhU,this.__cmhM)) return;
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
const inject=()=> {try{const s=document.createElement('script');s.textContent=bridgeCode;(document.head||document.documentElement).appendChild(s);s.remove();}catch(err){pageBridgeStatus='blocked';addDiagLog('warn','页面监听受限，已切换兼容读取模式',err?.message||String(err));}
};if(document.documentElement)inject();else document.addEventListener('DOMContentLoaded',inject,{once:true});}catch(err){pageBridgeStatus='blocked';addDiagLog('warn','页面同步初始化异常',err?.message||String(err));}
}
function installNetworkHooks(){installPageContextBridge();if(W.fetch&& !W.fetch[HOOK_FLAG]){const origFetch=W.fetch;const wrapped=function(input,init){let reqUrl='';let reqMethod='GET';let reqBody=null;const scope=getPageScopeKey();try{reqUrl=typeof input==='string'?input:input?.url||'';}catch(_){}
try{reqMethod=String(init?.method||input?.method||'GET').toUpperCase();}catch(_){}
try{if(init&&typeof init.body==='string'&&init.body.length<=20000)reqBody=init.body;}catch(_){}
try{captureAuthHeader(init?.headers||input?.headers,reqUrl);}catch(_){}
const p=origFetch.apply(this,arguments);if(pageBridgeStatus!=='active'&&reqMethod==='POST'){try{const cu=new URL(String(reqUrl||''),location.href);if(cu.origin===location.origin&&/\/api\/(?:v\d+\/)?(?:chat\/|completions?(?:\/|$)|messages?(?:\/|$)|dialogs?\/(?:send|create|chat|stream|regenerate|retry))/i.test(cu.pathname)){p.then((res)=> {
if(pageBridgeStatus==='active'|| !res|| !res.ok||typeof res.clone!=='function')return;const cl=res.clone();if(cl.body&&typeof cl.body.getReader==='function'){const reader=cl.body.getReader();const pump=()=>reader.read().then((st)=> {if(st&&st.done){if(typeof onChatCompletionSettled==='function')onChatCompletionSettled(reqUrl);return;}
return pump();}).catch(()=> {if(typeof onChatCompletionSettled==='function')onChatCompletionSettled(reqUrl);});void pump();}else{cl.text().finally(()=> {if(typeof onChatCompletionSettled==='function')onChatCompletionSettled(reqUrl);});}
}).catch(()=> {});}
}catch(_){}
}
if(pageBridgeStatus!=='active'&&shouldCaptureSiteUrl(reqUrl,reqMethod)){Promise.resolve(p).then((res)=> {if(!res|| !res.ok||typeof res.clone!=='function')return;res.clone().json().then((body)=> {if(pageBridgeStatus==='active')return;handleCapturedApiPayload(reqUrl,reqMethod,reqBody,scope,body);}).catch(()=> {});}).catch(()=> {});}
return p;};wrapped[HOOK_FLAG]=true;W.fetch=wrapped;}
const XHR=W.XMLHttpRequest;if(XHR&& !XHR.prototype[HOOK_FLAG]){const origOpen=XHR.prototype.open;const origSend=XHR.prototype.send;const origSetHeader=XHR.prototype.setRequestHeader;XHR.prototype.open=function(method,url){this.__cmhUrl=String(url||'');this.__cmhMethod=String(method||'GET').toUpperCase();this.__cmhScope=getPageScopeKey();this.__cmhBody=null;
if(!this.__cmhBound){this.__cmhBound=true;this.addEventListener('loadend',function(){try{if(pageBridgeStatus==='active')return;if(this.status<200||this.status>=300)return;if(this.__cmhMethod==='POST'){const xu=new URL(String(this.__cmhUrl||''),location.href);
if(xu.origin===location.origin&&/\/api\/(?:v\d+\/)?(?:chat\/|completions?(?:\/|$)|messages?(?:\/|$)|dialogs?\/(?:send|create|chat|stream|regenerate|retry))/i.test(xu.pathname)){if(typeof onChatCompletionSettled==='function')onChatCompletionSettled(this.__cmhUrl);return;}
}
if(!shouldCaptureSiteUrl(this.__cmhUrl,this.__cmhMethod))return;const body=this.responseType==='json'&&this.response
?this.response
:JSON.parse(String(this.responseText||''));handleCapturedApiPayload(this.__cmhUrl,this.__cmhMethod,this.__cmhBody,this.__cmhScope,body);}catch(_){}
});}
return origOpen.apply(this,arguments);};XHR.prototype.send=function(body){try{if(typeof body==='string'&&body.length<=20000)this.__cmhBody=body;}catch(_){}
return origSend.apply(this,arguments);};XHR.prototype.setRequestHeader=function(name,value){if(/^authorization$/i.test(String(name))){captureAuthHeader({authorization:value},this.__cmhUrl);}
return origSetHeader.apply(this,arguments);};XHR.prototype[HOOK_FLAG]=true;}
}
try{installNetworkHooks();}catch(_){}
try{scanStoredAuth();}catch(_){}
async function tryRefreshToken(){try{const res=await rawFetch(ORIGIN+'/api/users/refresh',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json',...(authToken?{Authorization:authToken}:{}),},credentials:'include',body:'{}',});if(!res.ok)return false;const j=await res.json().catch(()=>null);
const d=(j?.data?.data&&typeof j.data.data==='object')?j.data.data:(j?.data||j|| {});const tok=typeof j?.data==='string'
?j.data.trim()
:String(d?.accessToken||d?.access_token||d?.token||j?.token||'').trim();if(tok&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(tok.replace(/^Bearer\s+/i,''))){const pure=tok.replace(/^Bearer\s+/i,'');rejectedTokens.delete(normalizeBearer(pure));adoptToken(pure);try{W.localStorage.setItem('mufy-token',pure);}catch(_){}
return true;}
}catch(_){}
return false;}
async function apiRequest(path,method='GET',body=null,signal=undefined,rawEnvelope=false){scanStoredAuth();const url=new URL(path,location.origin).href;const payloadStr=body?JSON.stringify(body):undefined;const doSend=(tokenToUse)=> {const headers={Accept:'application/json'};if(tokenToUse)headers.Authorization=tokenToUse;if(body)headers['Content-Type']='application/json';
return rawFetch(url,{method,headers,credentials:'include',body:payloadStr,signal});};let res=await doSend(authToken);if(res.status===401){const refreshed=await tryRefreshToken();if(refreshed){res=await doSend(authToken);}else if(authToken){authToken='';res=await doSend('');}
}
const rawText=await res.text();let json=null;try{json=rawText?JSON.parse(rawText):null;}catch(_){}
if(!res.ok){const detail=json?.reason||json?.message||rawText.slice(0,180)||'';const err=new Error(`HTTP ${res.status}${detail?'：'+detail:''}`);err.status=res.status;err.body=json;err.rawText=rawText;const isRoutineProbe=/\/characters\/get|\/dialogs\/query|\/query_archives|\/export\/query_dialogs|\/users\/profiles/i.test(path);
if(!isRoutineProbe&& ![400,404,410,429,500,503].includes(res.status)){addDiagLog('error',`接口异常 ${method} ${path}`,err.message);}
throw err;}
if(json&&Object.prototype.hasOwnProperty.call(json,'code')&&Number(json.code)!==200){const err=new Error(json.reason||json.message||`接口返回 code=${json.code}`);err.status=Number(json.code);err.body=json;err.rawText=rawText;throw err;}
if(rawEnvelope)return json;return json&&Object.prototype.hasOwnProperty.call(json,'data')?json.data:json;}
function classifyDetailError(err){const status=Number(err?.status||0);const msg=String(err?.message||err||'');const raw=String(err?.rawText||'');const body=err?.body|| {};const errCodes=[body?.error,body?.errorCode,body?.reasonCode,body?.data?.error,body?.data?.errorCode]
.filter((v)=>v!=null)
.map((v)=>String(v).trim().toLowerCase());const all=(errCodes.join(' ')+' '+msg+' '+raw).toLowerCase();if(status===401||status===403||/未登录|登录凭证|unauthorized|forbidden/.test(all)){return'auth';}
if(status===429||/too many|rate.?limit|频繁|过快|限流/.test(all)){return'ratelimit';}
if(
errCodes.some((c)=> ['share_link_expired','share_expired','invalid_share_link'].includes(c))||
/share_link_expired|share_expired|invalid_share_link|分享(?:链接|码).{0,12}(?:失效|过期|不存在)|share.{0,16}(?:expired|invalid)/.test(all)
){return'expired';}
if(
errCodes.some((c)=> ['character_deleted','character_not_found','role_deleted','role_not_found','character removed by creator'].includes(c))||
/角色.{0,18}(?:已被.{0,10}删除|已删除|不存在|找不到|已下架)|(?:character|role).{0,30}(?:removed by creator|deleted|not found|does not exist)|character_deleted|character_not_found|已删除|已下架/.test(all)
){return'deleted';}
if(status===503){return'expired';}
if(status===404||status===410||status===500){return'deleted';}
return'transient';}
async function safeApiWrite(path,method,body,maxRetries=2){for(let i=0;i<=maxRetries;i++ ){try{return await apiRequest(path,method,body);}catch(err){if(classifyDetailError(err)==='ratelimit'&&i<maxRetries){await jitterSleep(5500,8000);continue;}
throw err;}
}
}
async function requestFollowCharacter(characterId,isFavorite=true){return safeApiWrite('/api/characters/follow','POST',{characterId:String(characterId),isFavorite:Boolean(isFavorite),});}
async function requestFavoriteFolders(){const folderMap=new Map();const seenSigs=new Set();const pageSize=20;for(let page=1;page<=200;page++ ){const env=await apiRequest(`/api/favorites/list?pageNum=${page}&pageSize=${pageSize}`,'GET',null,undefined,true);const rows=extractRowsFromPayload(env).filter((f)=>f&&f.id!=null);if(!rows.length)break;
const sig=rows.map((f)=>String(f.id)).join('|');if(sig&&seenSigs.has(sig))break;if(sig)seenSigs.add(sig);const before=folderMap.size;for(const f of rows){const fid=String(f.id);if(!folderMap.has(fid))folderMap.set(fid,f);}
const added=folderMap.size-before;if(!added)break;if(!payloadHasMore(env,rows,page,pageSize,folderMap.size))break;await sleep(80);}
return[...folderMap.values()];}
async function requestFolderCharacterItems(folderId){const data=await apiRequest(`/api/favorites/?id=${encodeURIComponent(folderId)}`);const arr=data?.characters||data?.data||data?.items||data?.list|| [];return Array.isArray(arr)?arr:[];}
async function createFavoriteFolder(name){const r=await safeApiWrite('/api/favorites/','POST',{name:String(name).trim(),customCover:''});if(!r||r.id==null)throw new Error('新建收藏夹未返回有效 ID');return r;}
async function deleteFavoriteFolderApi(folderId){const numericId=Number(folderId);const idVal=Number.isFinite(numericId)&&/^\d+$/.test(String(folderId))?numericId:String(folderId);try{const r=await safeApiWrite('/api/favorites/','DELETE',{id:idVal});if(r&&typeof r==='object'&&r.success===false){throw new Error('网站返回删除未成功');}
return true;}catch(err){const status=Number(err?.status||0);if(status===400||status===404||status===405){const r2=await apiRequest(`/api/favorites/?id=${encodeURIComponent(String(folderId))}`,'DELETE');if(r2&&typeof r2==='object'&&r2.success===false){throw new Error('网站返回删除未成功');}
return true;}
throw err;}
}
async function addCharsToFolderBatch(folderId,charIds,onProgress){const uniqueIds=[...new Set((charIds|| []).map(String).filter(Boolean))];if(!uniqueIds.length)return{added:0,skipped:0,failed:0};let existingSet=new Set();try{const cur=await requestFolderCharacterItems(folderId);existingSet=new Set(cur.map((c)=>String(c?.characterId??c?.id??'')).filter(Boolean));}catch(_){}
const toAdd=uniqueIds.filter((id)=> !existingSet.has(id));const skipped=uniqueIds.length-toAdd.length;if(!toAdd.length)return{added:0,skipped,failed:0};const fid=/^\d+$/.test(String(folderId))?Number(folderId):String(folderId);const BATCH=20;let added=0;let failed=0;for(let i=0;i<toAdd.length;i+=BATCH){const batch=toAdd.slice(i,i+BATCH);
if(onProgress)onProgress(Math.min(i+batch.length,toAdd.length),toAdd.length);try{await safeApiWrite('/api/favorites/characters','PUT',{folderId:fid,addCharacterIds:batch});added+=batch.length;}catch(_){for(const id of batch){try{await safeApiWrite('/api/favorites/characters','PUT',{folderId:fid,addCharacterIds:[id]});added++ ;}catch(_e2){failed++ ;}
await sleep(300);}
}
if(i+BATCH<toAdd.length)await jitterSleep(500,900);}
return{added,skipped,failed};}
async function removeCharFromFolderApi(folderId,charId){const fid=/^\d+$/.test(String(folderId))?Number(folderId):String(folderId);const cid=String(charId||'').trim();if(!cid)throw new Error('无效的角色 ID');return safeApiWrite('/api/favorites/characters','PUT',{folderId:fid,removeCharacterIds:[cid],});}
async function requestCreatorPublicCards(creatorId){const out=[];const pageSize=200;for(let page=1;page<=50;page++ ){const data=await apiRequest(`/api/characters/list?creatorId=${encodeURIComponent(creatorId)}&pageNum=${page}&pageSize=${pageSize}`);const rows=extractRowsFromPayload(data);if(!rows.length)break;out.push(...rows);
if(rows.length<pageSize|| !payloadHasMore(data,rows,page,pageSize))break;await sleep(100);}
return out;}
async function requestArchives(characterId){const data=await apiRequest(`/api/sessions/query_archives?characterId=${encodeURIComponent(characterId)}`);return extractRowsFromPayload(data);}
async function requestShareCode(characterId){const id=String(characterId||'').trim();if(!id)return'';if(state.shareCodeCache.has(id))return state.shareCodeCache.get(id);scanStoredAuth();const url=new URL('/api/characters/share_code',location.origin);url.searchParams.set('id',id);const doReq=(tokenToUse)=> {const headers={Accept:'application/json'};
if(tokenToUse)headers.Authorization=tokenToUse;return rawFetch(url.href,{method:'GET',credentials:'include',headers});};let res=await doReq(authToken);if((res.status===401||res.status===403)&&authToken){res=await doReq('');}
if(res.status===429){const err=new Error('HTTP 429：分享链接查询频繁');err.status=429;throw err;}
if(!res.ok)return'';let json=null;try{json=await res.json();}catch(_){}
if(!json|| (json.code!=null&&Number(json.code)!==200))return'';const codeStr=String(json?.data?.shareCode||'').trim();if(codeStr){state.shareCodeCache.set(id,codeStr);}
return codeStr;}
function getShareUrl(codeOrRole){const sc=typeof codeOrRole==='string'
?codeOrRole
:(codeOrRole?.shareCode||state.shareCodeCache.get(String(codeOrRole?.id||''))||'');return sc?`${ORIGIN}/chat?shareCode=${encodeURIComponent(sc)}`:'';}
function parseSseField(text,fieldType){for(const line of String(text||'').split(/\r?\n/)){if(!line.startsWith('data:'))continue;const raw=line.slice(5).trim();if(!raw||raw==='[DONE]')continue;try{const item=JSON.parse(raw);if(item?.type===fieldType&&item?.content)return String(item.content);if(fieldType==='error'&& (item?.type==='error'||item?.success===false||item?.error)){
return String(item?.error?.message||item?.error||item?.reason||item?.message||'模型返回错误');}
}catch(_){}
}
return'';}
async function sendSilentMessage(role,message='hi'){scanStoredAuth();const payload={userInput:String(message||'hi'),sessionId:realSessionId(role.lastSessionId)||EMPTY_UUID,characterId:String(role.id),modelId:MUMU_MODEL.modelId,modelTemplateId:MUMU_MODEL.modelTemplateId,itemText:null,skipRedPacket:false,};const doSend=(tokenToUse)=> {const headers={
Accept:'text/event-stream, application/json','Content-Type':'application/json',};if(tokenToUse)headers.Authorization=tokenToUse;return rawFetch(ORIGIN+'/api/v1/chat/completions',{method:'POST',headers,credentials:'include',body:JSON.stringify(payload),});};let res=await doSend(authToken);if(res.status===401){const refreshed=await tryRefreshToken();
if(refreshed)res=await doSend(authToken);else if(authToken){authToken='';res=await doSend('');}
}
const text=await res.text();if(!res.ok){let detail=text;try{const j=JSON.parse(text);detail=j?.reason||j?.message||text;}catch(_){}
throw new Error(`HTTP ${res.status}${detail?'：'+String(detail).slice(0,160):''}`);}
let maybeJson=null;try{maybeJson=JSON.parse(text);}catch(_){}
if(maybeJson&&Object.prototype.hasOwnProperty.call(maybeJson,'code')&&Number(maybeJson.code)!==200){throw new Error(maybeJson.reason||maybeJson.message||`接口返回 code=${maybeJson.code}`);}
const sseErr=parseSseField(text,'error');if(sseErr)throw new Error(sseErr);const newSid=parseSseField(text,'sessionId');if(newSid)role.lastSessionId=newSid;role.hasChatHistory=true;return newSid;}
const state={view:'home',category:'all',invalidSubFilter:'all',recheckingInvalid:false,searchQuery:'',rolesGroupByAuthor:false,rolesOpenAuthors:new Set(),roles:[],selectedRoleIds:new Set(),authorCache:new Map(),shareCodeCache:new Map(),exportBusy:false,quickArchiveBusy:false,pageRoles:[],selectedPageIds:new Set(),pageSearchQuery:'',pageOnlyUnfav:false,pageGroupByAuthor:false,
pageOpenAuthors:new Set(),pageClosedAuthors:new Set(),pageBusy:false,scanning:false,paused:false,stopRequested:false,phaseText:'等待开始',progressPct:0,recheckingUnchatted:false,recheckStopRequested:false,silentMessage:'hi',silentDelayMin:1.2,silentDelayMax:2.5,silentRunning:false,silentStopRequested:false,orgSubTab:'pick',orgFolders:[],orgBusy:false,orgAuthorGroups:[],
orgAuthorSearch:'',orgSelectedAuthorKey:'',orgPickSelectedCardIds:new Set(),orgPickFolderSearch:'',orgPickTargetFolderId:'',followAuthors:[],followLoadedOnce:false,followListLoading:false,followPinnedIds:new Set(),followKnownIdsMap:new Map(),followNewIdsMap:new Map(),followSessionNewOrderMap:new Map(),followCardsMap:new Map(),followExpandedIds:new Set(),
followLinkOnlyExpandedIds:new Set(),followSelectedCardIds:new Set(),followRefreshingIds:new Set(),followBatchRefreshing:false,followBatchStopRequested:false,followGreetRunning:false,followGreetStopRequested:false,followSearchQuery:'',followLastAutoRefreshAt:0,orgSingleQuery:'',orgSingleRemoteResults:[],orgSingleSelectedIds:new Set(),orgSingleFolderSearch:'',
orgSingleTargetFolderId:'',folderMgrQuery:'',folderMgrNewName:'',folderMgrOnlyEmpty:false,folderMgrLoading:false,folderMgrMembers:new Map(),folderMgrExpanded:new Set(),folderMgrSelectedIds:new Set(),folderMgrLoadedOnce:false,orphanRoles:[],orphanScannedOnce:false,orphanScanning:false,orphanQuery:'',orphanSelectedIds:new Set(),orphanFolderSearch:'',orphanTargetFolderId:'',
updateChecking:false,updateAvailable:false,updateDismissed:false,latestVersion:'',updateInstallUrl:'',updateCheckedAt:0,updateError:'',rolesAllRenderLimit:200,chatScopeFilter:'all',chatStatusFilter:'all',chatSortMode:'recent',chatSearchQuery:'',chatScanning:false,chatStopRequested:false,chatRecentSyncing:false,chatRecentLastSyncAt:0,newRoleBadges:new Map(),
chatMetaMap:new Map(),chatSelectedIds:new Set(),chatGreetRunning:false,chatGreetStopRequested:false,chatRoundBubbleEnabled:true,chatAttentionTipOpen:false,archiveScanning:false,archiveStopRequested:false,archiveFilterMode:'has',archiveSortMode:'archives-desc',archiveSearchQuery:'',archiveMap:new Map(),archiveExpandedIds:new Set(),archiveLoadingIds:new Set(),
archiveHighlightMainId:'',archiveExportJob:null,roleStatsMap:new Map(),roleRemarkMap:new Map(),authorRemarkMap:new Map(),authorOrigNameMap:new Map(),roleOrigNameMap:new Map(),cloudKnownNames:{authors:{},characters:{},updatedAt:''},cloudNamesSyncing:false,roleGreetingMap:new Map(),previewHiddenMap:new Map(),roleStatsLoadingIds:new Set(),statsBatchScanning:false,
statsBatchStopRequested:false,scrollDockVisible:false,scrollAutoClimbing:false,savedAccounts:[],currentAccountInfo:null,accountSwitching:false,accountCheckinRunning:false,accountCheckinStopRequested:false,accountRefreshingId:'',ledgerBusy:false,costAlertEnabled:true,maskDirectives:[],maskLibrary:[],maskBindings:{},maskSiteCache:[],maskDirectivesOpen:false,
maskExpandedGroups:new Set(),maskSearchQuery:'',maskAutoRefreshAfterBind:false,maskAutoSwitchOnEnter:false,maskBusy:false,maskLastAutoKey:'',statusText:'准备就绪，请选择功能模块',statusTone:'info',savedAt:0,};let pauseResolvers=[];const waitIfPaused=async()=> {while(state.paused&& !state.stopRequested){await new Promise((r)=>pauseResolvers.push(r));}
};function resumePausedWaiters(){const list=pauseResolvers.splice(0);list.forEach((fn)=>fn());}
let newBadgeCleanupTimer=0;function markRolesAsNew(ids,durationMs=6500){const list=Array.isArray(ids)?ids.map(String).filter(Boolean):[];if(!list.length)return;const expireAt=Date.now()+durationMs;list.forEach((id)=>state.newRoleBadges.set(id,expireAt));clearTimeout(newBadgeCleanupTimer);newBadgeCleanupTimer=setTimeout(()=> {const now=Date.now();let changed=false;
for(const[id,ts]of state.newRoleBadges.entries()){if(ts<=now){state.newRoleBadges.delete(id);changed=true;}
}
if(changed&&uiReady&& (state.view==='roles'||state.view==='chat'||state.view==='follow')){listEl?.querySelectorAll('.cmh-new-badge').forEach((el)=>el.remove());}
},durationMs+200);}
let saveTimer=0;function scheduleSaveCache(){if(saveTimer)return;saveTimer=setTimeout(()=> {saveTimer=0;void saveCacheNow();},1500);}
async function saveCacheNow(){clearTimeout(saveTimer);saveTimer=0;state.savedAt=Date.now();await storeSet(storageKey('roles_v1'),{savedAt:state.savedAt,roles:state.roles,silentMessage:state.silentMessage,});const authorsObj=Object.fromEntries(state.authorCache.entries());await storeSet('cmh_author_cache_v1',authorsObj);
const scObj=Object.fromEntries(state.shareCodeCache.entries());await storeSet(storageKey('share_codes_v1'),scObj);const chatMetaObj=Object.fromEntries(
[...state.chatMetaMap.entries()].filter(([,v])=>v&& !v.error)
);await storeSet(storageKey('chat_meta_v1'),chatMetaObj);const archObj=Object.fromEntries(
[...state.archiveMap.entries()].filter(([,v])=>Array.isArray(v))
);await storeSet(storageKey('archives_v1'),archObj);const statsObj=Object.fromEntries(
[...state.roleStatsMap.entries()].filter(([,v])=>v&&typeof v==='object'&& !v.error)
);await storeSet(storageKey('role_stats_v1'),statsObj);const remarksObj=Object.fromEntries(
[...state.roleRemarkMap.entries()].filter(([,v])=>typeof v==='string'&&v.trim())
);await storeSet(storageKey('role_remarks_v1'),remarksObj);const greetingsObj=Object.fromEntries(
[...state.roleGreetingMap.entries()].filter(([,v])=>typeof v==='string'&&v.trim())
);await storeSet(storageKey('role_greetings_v1'),greetingsObj);const hiddenObj=Object.fromEntries(
[...state.previewHiddenMap.entries()].filter(([,v])=>Array.isArray(v)&&v.length>0)
);await storeSet(storageKey('pv_hidden_v1'),hiddenObj);const authorRemObj=Object.fromEntries(
[...state.authorRemarkMap.entries()].filter(([,v])=>typeof v==='string'&&v.trim())
);await storeSet(storageKey('author_remarks_v1'),authorRemObj);const authorOrigObj=Object.fromEntries(
[...state.authorOrigNameMap.entries()].filter(([,v])=>typeof v==='string'&&v.trim())
);await storeSet('cmh_author_orig_names_v1',authorOrigObj);const roleOrigObj=Object.fromEntries(
[...state.roleOrigNameMap.entries()].filter(([,v])=>typeof v==='string'&&v.trim())
);await storeSet('cmh_role_orig_names_v1',roleOrigObj);const followSaveObj={authors:(state.followAuthors|| []).filter((a)=>a&&a.userId&& !a.isManualLookup).map((a)=> ({userId:a.userId,username:a.username||'',avatarUrl:a.avatarUrl||'',followedAt:a.followedAt||'',})),pinnedIds:[...state.followPinnedIds],
knownIds:Object.fromEntries([...state.followKnownIdsMap.entries()].filter(([,v])=>Array.isArray(v))),newIds:Object.fromEntries([...state.followNewIdsMap.entries()].filter(([,v])=>Array.isArray(v)&&v.length>0)),cards:Object.fromEntries([...state.followCardsMap.entries()].filter(([,v])=>Array.isArray(v)).map(([k,arr])=> [
k,arr.map((c)=> ({id:c.id,name:c.name,avatarUrl:c.avatarUrl||'',authorId:c.authorId||k,authorName:c.authorName||'',isFav:Boolean(c.isFav),favoriteKnown:Boolean(c.favoriteKnown),lastSessionId:c.lastSessionId||'',hasChatHistory:Boolean(c.hasChatHistory),visibility:c.visibility||'公开',tags:Array.isArray(c.tags)?c.tags.slice(0,12):[],shareCode:c.shareCode||'',})),])),};
await storeSet(storageKey('follow_v1'),followSaveObj);if(maskDataLoaded){await saveMaskDataNow();}
updateGuideBackupDot(true);}
async function saveMaskDataNow(){if(!maskDataLoaded&& !state.maskDirectives.length&& !state.maskLibrary.length)return;await Promise.all([
storeSet('cmh_global_mask_directives_v1',Array.isArray(state.maskDirectives)?state.maskDirectives:[]),storeSet(storageKey('mask_library_v1'),Array.isArray(state.maskLibrary)?state.maskLibrary:[]),storeSet(storageKey('mask_bindings_v1'),state.maskBindings&&typeof state.maskBindings==='object'?state.maskBindings:{}),storeSet(storageKey('mask_prefs_v1'),{
autoRefreshAfterBind:Boolean(state.maskAutoRefreshAfterBind),autoSwitchOnEnter:Boolean(state.maskAutoSwitchOnEnter),}),]);updateGuideBackupDot(true);}
async function loadCachedDataForAccount(){try{const rawAuthors=await storeGet('cmh_author_cache_v1',null);const parsedAuthors=typeof rawAuthors==='string'?JSON.parse(rawAuthors):rawAuthors;if(parsedAuthors&&typeof parsedAuthors==='object'){for(const[k,v]of Object.entries(parsedAuthors)){if(k&&typeof v==='string'&&v)state.authorCache.set(k,v);}
}
}catch(_){}
try{const rawSc=await storeGet(storageKey('share_codes_v1'),null);const parsedSc=typeof rawSc==='string'?JSON.parse(rawSc):rawSc;state.shareCodeCache.clear();if(parsedSc&&typeof parsedSc==='object'){for(const[k,v]of Object.entries(parsedSc)){if(k&&typeof v==='string'&&v)state.shareCodeCache.set(k,v);}
}
}catch(_){}
try{const raw=await storeGet(storageKey('roles_v1'),null);const data=typeof raw==='string'?JSON.parse(raw):raw;if(data&&Array.isArray(data.roles)){state.roles=data.roles;state.savedAt=Number(data.savedAt||0);if(typeof data.silentMessage==='string'&&data.silentMessage.trim()){state.silentMessage=data.silentMessage;}
if(state.roles.length){setStatus(`已恢复本地缓存：共 ${state.roles.length} 张角色卡`,'ok');}
}else{state.roles=[];}
}catch(_){state.roles=[];}
try{const rawChatMeta=await storeGet(storageKey('chat_meta_v1'),null);const parsedChatMeta=typeof rawChatMeta==='string'?JSON.parse(rawChatMeta):rawChatMeta;state.chatMetaMap.clear();if(parsedChatMeta&&typeof parsedChatMeta==='object'){for(const[k,v]of Object.entries(parsedChatMeta)){if(k&&v&&typeof v==='object')state.chatMetaMap.set(k,v);}
}
}catch(_){}
try{const rawArch=await storeGet(storageKey('archives_v1'),null);const parsedArch=typeof rawArch==='string'?JSON.parse(rawArch):rawArch;state.archiveMap.clear();if(parsedArch&&typeof parsedArch==='object'){for(const[k,v]of Object.entries(parsedArch)){if(k&&Array.isArray(v))state.archiveMap.set(k,v);}
}
}catch(_){}
try{const rawStats=await storeGet(storageKey('role_stats_v1'),null);const parsedStats=typeof rawStats==='string'?JSON.parse(rawStats):rawStats;state.roleStatsMap.clear();if(parsedStats&&typeof parsedStats==='object'){for(const[k,v]of Object.entries(parsedStats)){if(k&&v&&typeof v==='object')state.roleStatsMap.set(k,v);}
}
}catch(_){}
try{const rawRemarks=await storeGet(storageKey('role_remarks_v1'),null);const parsedRemarks=typeof rawRemarks==='string'?JSON.parse(rawRemarks):rawRemarks;state.roleRemarkMap.clear();if(parsedRemarks&&typeof parsedRemarks==='object'){for(const[k,v]of Object.entries(parsedRemarks)){if(k&&typeof v==='string'&&v.trim())state.roleRemarkMap.set(k,v.trim());}
}
}catch(_){}
try{const rawGreet=await storeGet(storageKey('role_greetings_v1'),null);const parsedGreet=typeof rawGreet==='string'?JSON.parse(rawGreet):rawGreet;state.roleGreetingMap.clear();if(parsedGreet&&typeof parsedGreet==='object'){for(const[k,v]of Object.entries(parsedGreet)){if(k&&typeof v==='string'&&v.trim())state.roleGreetingMap.set(k,v.trim());}
}
}catch(_){}
try{const rawHidden=await storeGet(storageKey('pv_hidden_v1'),null);const parsedHidden=typeof rawHidden==='string'?JSON.parse(rawHidden):rawHidden;state.previewHiddenMap.clear();if(parsedHidden&&typeof parsedHidden==='object'){for(const[k,v]of Object.entries(parsedHidden)){if(k&&Array.isArray(v)&&v.length)state.previewHiddenMap.set(k,v);}
}
}catch(_){}
try{const rawAuRem=await storeGet(storageKey('author_remarks_v1'),null);const parsedAuRem=typeof rawAuRem==='string'?JSON.parse(rawAuRem):rawAuRem;state.authorRemarkMap.clear();if(parsedAuRem&&typeof parsedAuRem==='object'){for(const[k,v]of Object.entries(parsedAuRem)){if(k&&typeof v==='string'&&v.trim())state.authorRemarkMap.set(k,v.trim());}
}
}catch(_){}
try{const rawAuOrig=await storeGet('cmh_author_orig_names_v1',null);const parsedAuOrig=typeof rawAuOrig==='string'?JSON.parse(rawAuOrig):rawAuOrig;if(parsedAuOrig&&typeof parsedAuOrig==='object'){for(const[k,v]of Object.entries(parsedAuOrig)){if(k&&typeof v==='string'&&v.trim())state.authorOrigNameMap.set(k,v.trim());}
}
}catch(_){}
try{const rawRoOrig=await storeGet('cmh_role_orig_names_v1',null);const parsedRoOrig=typeof rawRoOrig==='string'?JSON.parse(rawRoOrig):rawRoOrig;if(parsedRoOrig&&typeof parsedRoOrig==='object'){for(const[k,v]of Object.entries(parsedRoOrig)){if(k&&typeof v==='string'&&v.trim())state.roleOrigNameMap.set(k,v.trim());}
}
}catch(_){}
try{const rawFollow=await storeGet(storageKey('follow_v1'),null);const parsedFollow=typeof rawFollow==='string'?JSON.parse(rawFollow):rawFollow;state.followAuthors=[];state.followPinnedIds.clear();state.followKnownIdsMap.clear();state.followNewIdsMap.clear();state.followSessionNewOrderMap.clear();state.followCardsMap.clear();if(parsedFollow&&typeof parsedFollow==='object'){
if(Array.isArray(parsedFollow.authors)){state.followAuthors=parsedFollow.authors
.filter((a)=>a&&a.userId)
.map((a)=> ({userId:String(a.userId),username:String(a.username||''),avatarUrl:String(a.avatarUrl||''),followedAt:String(a.followedAt||''),isManualLookup:false,}));}
if(Array.isArray(parsedFollow.pinnedIds)){parsedFollow.pinnedIds.forEach((id)=> {if(id)state.followPinnedIds.add(String(id));});}
if(parsedFollow.knownIds&&typeof parsedFollow.knownIds==='object'){for(const[k,v]of Object.entries(parsedFollow.knownIds)){if(k&&Array.isArray(v))state.followKnownIdsMap.set(k,v.map(String));}
}
if(parsedFollow.newIds&&typeof parsedFollow.newIds==='object'){for(const[k,v]of Object.entries(parsedFollow.newIds)){if(k&&Array.isArray(v)&&v.length)state.followNewIdsMap.set(k,v.map(String));}
}
if(parsedFollow.cards&&typeof parsedFollow.cards==='object'){for(const[k,v]of Object.entries(parsedFollow.cards)){if(k&&Array.isArray(v))state.followCardsMap.set(k,v);}
}
}
}catch(_){}
try{const rawDirs=await storeGet('cmh_global_mask_directives_v1',null);const parsedDirs=typeof rawDirs==='string'?JSON.parse(rawDirs):rawDirs;if(Array.isArray(parsedDirs)){state.maskDirectives=parsedDirs
.filter((d)=>d&&typeof d==='object'&&d.id)
.map((d)=> ({id:String(d.id),name:String(d.name||'未命名指令').trim()||'未命名指令',content:String(d.content||''),updatedAt:Number(d.updatedAt||Date.now()),}));}
}catch(_){}
try{const rawMasks=await storeGet(storageKey('mask_library_v1'),null);const parsedMasks=typeof rawMasks==='string'?JSON.parse(rawMasks):rawMasks;state.maskLibrary=Array.isArray(parsedMasks)
?parsedMasks.filter((m)=>m&&typeof m==='object'&&m.id).map((m)=>normalizeLocalMaskRecord(m))
:[];}catch(_){state.maskLibrary=[];}
try{const rawBinds=await storeGet(storageKey('mask_bindings_v1'),null);const parsedBinds=typeof rawBinds==='string'?JSON.parse(rawBinds):rawBinds;state.maskBindings=(parsedBinds&&typeof parsedBinds==='object'&& !Array.isArray(parsedBinds))?parsedBinds:{};}catch(_){state.maskBindings={};}
try{const rawPrefs=await storeGet(storageKey('mask_prefs_v1'),null);const parsedPrefs=typeof rawPrefs==='string'?JSON.parse(rawPrefs):rawPrefs;state.maskAutoRefreshAfterBind=Boolean(parsedPrefs?.autoRefreshAfterBind);state.maskAutoSwitchOnEnter=Boolean(parsedPrefs?.autoSwitchOnEnter);}catch(_){state.maskAutoRefreshAfterBind=false;state.maskAutoSwitchOnEnter=false;}
if(accountScope!=='default'){try{const defRaw=await storeGet('cmh_default_mask_library_v1',null);const defParsed=typeof defRaw==='string'?JSON.parse(defRaw):defRaw;if(Array.isArray(defParsed)&&defParsed.length){let migrated=0;const curIdSet=new Set(state.maskLibrary.map((x)=>x.id));
const curHashSet=new Set(state.maskLibrary.map((x)=>computeMaskPayloadHash(assembleMaskPayload(x))));for(const rawM of defParsed){if(!rawM||typeof rawM!=='object'|| !rawM.id)continue;const norm=normalizeLocalMaskRecord(rawM);const h=computeMaskPayloadHash(assembleMaskPayload(norm));if(curIdSet.has(norm.id)||curHashSet.has(h))continue;state.maskLibrary.push(norm);
curIdSet.add(norm.id);curHashSet.add(h);migrated++ ;}
if(migrated>0){maskDataLoaded=true;await storeSet(storageKey('mask_library_v1'),state.maskLibrary);await storeSet('cmh_default_mask_library_v1',[]);addDiagLog('info',`已自动合并未登录态面具 ${migrated} 个至当前账号`);}
}
}catch(_){}
}
maskDataLoaded=true;await loadBackupDotAckFromVault();updateGuideBackupDot(true);restoreCloudKnownNamesCacheSync();rememberOriginalNamesFromRoles(state.roles);renderAll();if(state.maskAutoSwitchOnEnter){scheduleAutoMaskSwitchForCurrentChat(900);}
}
async function fetchSessionList(isFollowed,label){const found=new Map();const seenSigs=new Set();const pageSize=20;let pageParam='pageNum';let lastApiTotal=null;let pagesRead=0;let consecutiveNoNew=0;let stopReason='end';const requestPageSafe=async(paramName,pageNo)=> {for(let attempt=0;attempt<3;attempt++ ){try{return await apiRequest(
`/api/characters/query_session?${paramName}=${pageNo}&pageSize=${pageSize}&isFollowed=${isFollowed}`,'GET',null,undefined,true
);}catch(err){const kind=classifyDetailError(err);if(kind==='ratelimit'&&attempt<2){const waitMs=3000*(attempt+1);setStatus(`${label}第 ${pageNo} 页请求较快，${Math.round(waitMs/1000)} 秒后重试...`,'warn');await sleep(waitMs);continue;}
if(kind==='transient'&&attempt<2){await sleep(700*(attempt+1));continue;}
throw err;}
}
return null;};for(let page=1;page<=500;page++ ){if(state.stopRequested){stopReason='stopped';break;}
await waitIfPaused();const pctEst=lastApiTotal&&lastApiTotal>0
?Math.min(94,Math.round((found.size/lastApiTotal)*94))
:Math.min(92,page*3);setStatus(`正在读取${label}第 ${page} 页（已获取 ${found.size}${lastApiTotal?`/${lastApiTotal}`:''} 张）...`);setProgress(`阶段 1/2 · 扫描${label}`,pctEst);let env=await requestPageSafe(pageParam,page);let rows=extractRowsFromPayload(env);let meta=readPaginationMeta(env);if(meta.total!=null)lastApiTotal=meta.total;
let hasMore=payloadHasMore(env,rows,page,pageSize,found.size);if(!rows.length&&hasMore){for(let retry=0;retry<2&& !rows.length;retry++ ){await sleep(450);env=await requestPageSafe(pageParam,page);rows=extractRowsFromPayload(env);meta=readPaginationMeta(env);if(meta.total!=null)lastApiTotal=meta.total;hasMore=payloadHasMore(env,rows,page,pageSize,found.size);}
}
let normalized=rows
.map((r)=>normalizeRoleItem(r,{forceFav:isFollowed==='true',fromChatted:isFollowed==='false'}))
.filter(Boolean);let sig=normalized.map((x)=>x.id).join('|');if(sig&&seenSigs.has(sig)&&pageParam==='pageNum'){pageParam='page';env=await requestPageSafe('page',page);rows=extractRowsFromPayload(env);meta=readPaginationMeta(env);if(meta.total!=null)lastApiTotal=meta.total;normalized=rows
.map((r)=>normalizeRoleItem(r,{forceFav:isFollowed==='true',fromChatted:isFollowed==='false'}))
.filter(Boolean);sig=normalized.map((x)=>x.id).join('|');}
if(!normalized.length){stopReason='empty';break;}
if(sig&&seenSigs.has(sig)){stopReason='dup-page';break;}
seenSigs.add(sig);pagesRead=page;const beforeSize=found.size;for(const item of normalized){const prev=found.get(item.id);found.set(item.id,prev?mergeRoleItem(prev,item):item);}
const addedThisPage=found.size-beforeSize;consecutiveNoNew=addedThisPage===0?consecutiveNoNew+1:0;hasMore=payloadHasMore(env,rows,page,pageSize,found.size);const totalStillShort=lastApiTotal!=null&&found.size<lastApiTotal;const shouldContinue=hasMore|| (totalStillShort&&rows.length>0&&consecutiveNoNew<2);if(!shouldContinue){stopReason='complete';break;}
if(consecutiveNoNew>=2){stopReason='no-new';break;}
await sleep(100);}
addDiagLog('info',`读取${label}结束`,`pages=${pagesRead}, unique=${found.size}, apiTotal=${lastApiTotal??'未知'}, stop=${stopReason}`);return[...found.values()];}
async function discoverMissingFromFolders(existingMap,priorMap){const extras=[];try{const folders=await requestFavoriteFolders();for(const f of folders){if(state.stopRequested)break;try{const chars=await requestFolderCharacterItems(f.id);for(const raw of chars){const norm=normalizeRoleItem(raw,{forceFav:true});if(!norm||existingMap.has(norm.id))continue;
const prior=priorMap.get(norm.id);const item=prior?mergeRoleItem(prior,norm):norm;existingMap.set(item.id,item);extras.push(item);}
}catch(_){}
await sleep(80);}
}catch(_){}
return extras;}
const authorInflight=new Map();async function resolveAuthorName(authorId){const key=String(authorId||'').trim();if(!key)return'';if(state.authorCache.has(key))return state.authorCache.get(key);if(authorInflight.has(key))return authorInflight.get(key);const p=(async()=> {try{const d=await apiRequest(`/api/users/profiles?userId=${encodeURIComponent(key)}`);
const prof=d?.data||d?.profile||d;const name=String(
prof?.username||prof?.nickname||prof?.nickName||prof?.name||prof?.displayName||''
).trim();if(name){state.authorCache.set(key,name);return name;}
}catch(_){}
return'';})().finally(()=>authorInflight.delete(key));authorInflight.set(key,p);return p;}
async function runDetailScanQueue(targets){if(!targets.length)return;let concurrency=3;const maxConcurrency=4;let active=0;let minGap=140;let lastStart=0;let cooldownUntil=0;let rateStreak=0;let successStreak=0;const acquire=async()=> {for(;;){if(state.stopRequested)return false;await waitIfPaused();while(!state.stopRequested&&Date.now()<cooldownUntil){
const sec=Math.max(1,Math.ceil((cooldownUntil-Date.now())/1000));setStatus(`请求较快，等待 ${sec} 秒后自动继续...`,'warn');await sleep(Math.min(1000,cooldownUntil-Date.now()));}
const now=Date.now();if(active<concurrency&&now-lastStart>=minGap){active++ ;lastStart=now;return true;}
await sleep(50);}
};const inspectOne=async(role)=> {for(let attempt=0;attempt<3&& !state.stopRequested;attempt++ ){if(!(await acquire()))return false;let held=true;const release=()=> {if(held){held=false;active-- ;}};try{const data=await apiRequest(`/api/characters/get?id=${encodeURIComponent(role.id)}`);release();rateStreak=0;minGap=Math.max(120,Math.round(minGap*0.94));successStreak++ ;
if(successStreak>=20&&concurrency<maxConcurrency){concurrency++ ;successStreak=0;}
const d=data?.data||data?.character||data;const looksValid=Boolean(d&&typeof d==='object'&& !Array.isArray(d)&& (d.id||d.characterId||d.name||d.characterName||d.creatorId));const statusStr=String(d?.status??d?.state??'').toLowerCase();const explicitlyDeleted=d?.isDeleted===true||d?.deleted===true||d?.isAvailable===false||
/^(deleted|removed|offline|disabled|已删除|已下架)$/.test(statusStr);if(!looksValid||explicitlyDeleted){role.linkStatus='deleted';}else{role.linkStatus='active';const vis=extractVisibility(d);if(vis!=='未知')role.visibility=vis;const tags=extractTagsFromAny(d);if(tags.length)role.tags=extractTagsFromAny({tags:[...(role.tags|| []),...tags]});const sc=extractShareCodeFromDetail(d);
if(sc){role.shareCode=sc;state.shareCodeCache.set(role.id,sc);}
const fav=extractFavoriteState(d);if(fav!==null){role.isFav=fav;role.favoriteKnown=true;}
const nameFromDetail=String(d.name||d.characterName||'').trim();if(nameFromDetail)role.name=nameFromDetail;const avatar=String(d.avatarUrl||d.avatar||d.coverUrl||'').trim();if(avatar)role.avatarUrl=avatar;const gr=String(d.greeting??d.prologue??d.firstMessage??d.opening??'').trim();if(gr)state.roleGreetingMap.set(role.id,gr);const auth=extractAuthorInfo(d);
if(auth.authorId)role.authorId=auth.authorId;if(auth.authorName&&auth.authorName!==role.name)role.authorName=auth.authorName;if(!role.authorName&&role.authorId){const fetchedName=await resolveAuthorName(role.authorId);if(fetchedName&&fetchedName!==role.name)role.authorName=fetchedName;}
}
role.detailScanned=true;role.detailError='';rememberOriginalNamesFromRoles([role]);role.checkedAt=Date.now();return true;}catch(err){release();const kind=classifyDetailError(err);const msg=String(err?.message||err).slice(0,160);if(kind==='deleted'){role.linkStatus='deleted';role.detailScanned=true;role.detailError='';role.checkedAt=Date.now();return true;}
if(kind==='expired'){role.linkStatus='expired';role.detailScanned=true;role.detailError='链接失效 / 503';role.checkedAt=Date.now();return true;}
if(kind==='ratelimit'){rateStreak++ ;successStreak=0;concurrency=Math.max(1,concurrency-1);minGap=Math.min(2000,Math.round(minGap*1.6));cooldownUntil=Math.max(cooldownUntil,Date.now()+Math.min(15000,1500*Math.pow(2,Math.min(4,rateStreak-1))));attempt-- ;if(rateStreak>10){role.detailError='请求频繁，稍后可点击补扫';return false;}
continue;}
if(kind==='auth'){role.detailError='登录态异常，请刷新页面';state.paused=true;setStatus('检测到登录状态异常，已暂停。请在页面点开任意角色后点击「继续」','err');renderControls();await waitIfPaused();scanStoredAuth();continue;}
role.detailError=msg;await sleep(500*(attempt+1));}
}
return false;};let cursor=0;let doneCount=0;let lastRender=0;const total=targets.length;const worker=async()=> {while(!state.stopRequested&&cursor<total){const item=targets[cursor++ ];if(!item)continue;await inspectOne(item);doneCount++ ;scheduleSaveCache();const now=Date.now();if(now-lastRender>350||doneCount===total){lastRender=now;
const pct=Math.round((doneCount/total)*100);setProgress(`阶段 2/2 · 检测链接与标签 (${doneCount}/${total})`,pct);setStatus(`正在检测详情：${doneCount}/${total}（并发 ${concurrency}）`);if(state.view==='roles'){renderStats();renderMainList();}else if(state.view==='home'){renderMainList();}
}
}
};await Promise.all(Array.from({length:Math.min(maxConcurrency,total)},()=>worker()));}
async function startRoleScan(mode='full'){if(state.scanning)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录 Mufy 并点开任意角色页','err');setStatus('未检测到登录凭证，请刷新页面或点开任意角色后重试','err');return;}
state.scanning=true;state.paused=false;state.stopRequested=false;renderControls();try{const priorMap=new Map(state.roles.map((r)=> [r.id,r]));if(mode==='pending'){const pendingTargets=state.roles.filter((r)=> !r.detailScanned||r.linkStatus==='unknown');if(!pendingTargets.length){showToast('没有待确认的角色卡','ok');return;}
setStatus(`准备补扫 ${pendingTargets.length} 张待确认角色卡...`);await runDetailScanQueue(pendingTargets);}else{setProgress('阶段 1/2 · 拉取会话与收藏列表',5);const[chattedRows,favRows]=await Promise.all([
fetchSessionList('false','聊过列表'),fetchSessionList('true','收藏列表'),]);if(state.stopRequested)return;const mergedMap=new Map();for(const r of[...chattedRows,...favRows]){const prev=mergedMap.get(r.id);mergedMap.set(r.id,prev?mergeRoleItem(prev,r):r);}
setStatus('正在核对收藏夹中的遗漏角色...');const folderExtras=await discoverMissingFromFolders(mergedMap,priorMap);const nextList=[];const newlyAddedList=[];const seenNextIds=new Set();for(const[id,fresh]of mergedMap.entries()){const prior=priorMap.get(id);seenNextIds.add(id);const isBrandNew=mode==='update'&&priorMap.size>0&& !prior;
if(mode==='update'&&prior&&prior.detailScanned&&prior.linkStatus!=='unknown'){const combined=mergeRoleItem(prior,fresh);combined.isFav=fresh.isFav;combined.favoriteKnown=fresh.favoriteKnown;if(fresh.hasChatHistory)combined.hasChatHistory=true;if(fresh.lastSessionId)combined.lastSessionId=fresh.lastSessionId;combined.detailScanned=true;nextList.push(combined);}else{
const combined=prior?mergeRoleItem(prior,fresh):fresh;combined.isFav=fresh.isFav;combined.favoriteKnown=true;combined.detailScanned=mode==='update'?Boolean(prior?.detailScanned&&prior.linkStatus!=='unknown'):false;if(isBrandNew)newlyAddedList.push(combined);else nextList.push(combined);}
}
if(newlyAddedList.length){nextList.unshift(...newlyAddedList);markRolesAsNew(newlyAddedList.map((r)=>r.id),6500);}
let keptPriorCount=0;if(mode==='update'){for(const[id,prior]of priorMap.entries()){if(!seenNextIds.has(id)){nextList.push(prior);keptPriorCount++ ;}
}
}
addDiagLog(
'info',`列表汇总完成（${mode==='update'?'增量更新':'全量扫描'}）`,`聊过=${chattedRows.length}, 收藏=${favRows.length}, 收藏夹补齐=${folderExtras.length}, 保留旧缓存=${keptPriorCount}, 合计=${nextList.length}`
);state.roles=nextList;await saveCacheNow();renderAll();const toInspect=state.roles.filter((r)=> !r.detailScanned);if(toInspect.length){await runDetailScanQueue(toInspect);let prevUnknown=toInspect.length;for(let round=1;round<=3&& !state.stopRequested;round++ ){const retryTargets=state.roles.filter((r)=> !r.detailScanned||r.linkStatus==='unknown');
if(!retryTargets.length||retryTargets.length>=prevUnknown)break;prevUnknown=retryTargets.length;const waitSec=2*round;setStatus(`第 ${round} 轮自动复查剩余 ${retryTargets.length} 张待确认角色卡（${waitSec} 秒后开始）...`,'warn');await sleep(waitSec*1000);if(!state.stopRequested)await runDetailScanQueue(retryTargets);}
}
}
await saveCacheNow();const pendingN=state.roles.filter((r)=> !r.detailScanned||r.linkStatus==='unknown').length;setProgress(state.stopRequested?'已手动停止':'扫描完成',100);if(state.stopRequested){setStatus(`扫描已停止，已保留当前 ${state.roles.length} 张角色卡结果`,'warn');}else if(pendingN>0){setStatus(`扫描完成（共 ${state.roles.length} 张），仍有 ${pendingN} 张待确认，可点「补扫待确认」`,'warn');}else{
setStatus(`扫描完成：共 ${state.roles.length} 张角色卡，状态与标签已更新`,'ok');}
showToast(`扫描结束，共 ${state.roles.length} 张角色卡`,pendingN?'warn':'ok');}catch(err){setStatus(`扫描失败：${err?.message||err}`,'err');showToast(`扫描失败：${err?.message||err}`,'err');}finally{state.scanning=false;state.paused=false;state.stopRequested=false;resumePausedWaiters();renderAll();}
}
function syncPageCaptureScope(scope=getPageScopeKey()){if(pageCaptureScopeKey===scope)return false;pageCaptureScopeKey=scope;activePageFeedKey='';lastPageFeedReq=null;state.pageRoles=[];state.selectedPageIds.clear();state.pageOpenAuthors.clear();state.pageClosedAuthors.clear();return true;}
function normalizeCapturedPageBatch(rows){const knownMap=new Map(state.roles.map((r)=> [r.id,r]));const outMap=new Map();for(const r of rows|| []){if(!r|| !r.id)continue;const existing=outMap.get(r.id);const known=knownMap.get(r.id);let merged=existing?mergeRoleItem(existing,r):r;if(!merged.favoriteKnown&&known?.favoriteKnown){merged.isFav=known.isFav;
merged.favoriteKnown=true;}
outMap.set(merged.id,merged);}
return[...outMap.values()];}
function replaceCapturedPageRows(rows){state.pageRoles=normalizeCapturedPageBatch(rows);const validIds=new Set(state.pageRoles.map((r)=>r.id));for(const id of[...state.selectedPageIds]){if(!validIds.has(id))state.selectedPageIds.delete(id);}
if(uiReady&& (state.view==='page'||state.view==='home')){renderAll();}
}
function mergeCapturedPageRows(rows){const knownMap=new Map(state.roles.map((r)=> [r.id,r]));const pageMap=new Map(state.pageRoles.map((r)=> [r.id,r]));for(const r of rows|| []){if(!r|| !r.id)continue;const existing=pageMap.get(r.id);const known=knownMap.get(r.id);let merged=existing?mergeRoleItem(existing,r):r;if(!merged.favoriteKnown&&known?.favoriteKnown){
merged.isFav=known.isFav;merged.favoriteKnown=true;}
pageMap.set(merged.id,merged);}
state.pageRoles=[...pageMap.values()];if(uiReady&& (state.view==='page'||state.view==='home')){renderAll();}
}
async function scanCurrentPageActive(){if(state.pageBusy)return;state.pageBusy=true;renderAll();addDiagLog('info','开始主动扫描当前页',`url=${W.location.pathname}${W.location.search}, bridge=${pageBridgeStatus}`);try{const u=new URL(W.location.href);const curScope=getPageScopeKey();syncPageCaptureScope(curScope);if(isAuthorProfilePage(u.href)){
const cid=u.searchParams.get('id')||u.searchParams.get('userId')||u.searchParams.get('creatorId');setStatus('检测到作者主页，正在拉取该作者公开作品...');const rows=await requestCreatorPublicCards(cid);const found=rows
.map((item)=>normalizeRoleItem(item,{ignoreFavoriteState:true}))
.filter(Boolean);addDiagLog('info',`作者主页直连拉取 ${found.length} 张`,`creatorId=${cid}`);replaceCapturedPageRows(found);showToast(found.length?`已刷新当前作者页 ${state.pageRoles.length} 张角色卡`:'该作者暂无公开角色卡',found.length?'ok':'warn');setStatus(`当前页已刷新 ${state.pageRoles.length} 张角色卡`,found.length?'ok':'warn');return;}
const currentRoleId=u.searchParams.get('roleId')||u.searchParams.get('characterId');if(currentRoleId&&/^\/chat/i.test(u.pathname)){try{const detail=await apiRequest(`/api/characters/get?id=${encodeURIComponent(currentRoleId)}`);const norm=normalizeRoleItem(detail?.data||detail?.character||detail,{id:currentRoleId});if(norm){replaceCapturedPageRows([norm]);
showToast(`已捕获当前角色「${norm.name}」`,'ok');setStatus(`当前页已捕获角色「${norm.name}」`,'ok');return;}
}catch(e){addDiagLog('warn',`角色信息拉取失败: ${currentRoleId}`,e?.message||String(e));}
}
setStatus('正在同步当前页面展示的角色卡...');const fiberRows=await requestFiberScanAsync(450);if(fiberRows.length){replaceCapturedPageRows(fiberRows);addDiagLog('info',`当前页可见节点同步 ${state.pageRoles.length} 张`);showToast(`已刷新当前页 ${state.pageRoles.length} 张角色卡`,'ok');setStatus(`当前页已同步 ${state.pageRoles.length} 张角色卡`,'ok');return;}
if(lastPageFeedReq&&lastPageFeedReq.scope===curScope&&lastPageFeedReq.url){setStatus('正在重新读取当前筛选列表...');try{let parsedBody=null;if(lastPageFeedReq.body&&lastPageFeedReq.method==='POST'){try{parsedBody=JSON.parse(lastPageFeedReq.body);}catch(_){}
}
const data=await apiRequest(lastPageFeedReq.url,lastPageFeedReq.method,parsedBody);const rows=extractSiteCharacters(data,{ignoreFavoriteState:isAuthorListUrl(lastPageFeedReq.url)});if(rows.length||looksLikeEmptyListPayload(data)){activePageFeedKey=lastPageFeedReq.feedKey||'';replaceCapturedPageRows(rows);
showToast(rows.length?`已刷新当前页 ${state.pageRoles.length} 张角色卡`:'当前筛选条件下暂无角色卡',rows.length?'ok':'warn');setStatus(`当前页已刷新 ${state.pageRoles.length} 张角色卡`,'ok');return;}
}catch(err){addDiagLog('warn',`重读当前列表失败: ${lastPageFeedReq.url}`,err?.message||String(err));}
}
const domRoot=document.querySelector('main')||document.body;const domIds=new Set();domRoot.querySelectorAll('a[href*="roleId="], a[href*="characterId="], a[href*="/chat/"], [data-character-id], [data-role-id]').forEach((el)=> {if(el.closest('#cmh-host, #cmh-pv-portal'))return;const r=el.getBoundingClientRect?.();if(r&&r.width===0&&r.height===0)return;
const attrId=el.getAttribute('data-character-id')||el.getAttribute('data-role-id');if(attrId)domIds.add(attrId.trim());const href=el.getAttribute('href')||'';const m=href.match(/[?&](?:roleId|characterId)=([^&#]+)/i)||href.match(/\/chat\/([0-9a-f-]{12,})/i);if(m&&m[1])domIds.add(decodeURIComponent(m[1]));});if(domIds.size){const domRows=[...domIds].map((id)=> ({id,
name:`角色 ${id.slice(0,8)}`,avatarUrl:'',authorId:'',authorName:'',isFav:false,favoriteKnown:false,lastSessionId:'',hasChatHistory:false,linkStatus:'unknown',visibility:'未知',tags:[],shareCode:'',totalChats:0,detailScanned:false,detailError:'',checkedAt:0,}));activePageFeedKey='';replaceCapturedPageRows(domRows);
showToast(`已捕获当前页 ${state.pageRoles.length} 张角色卡（可点「核对收藏状态」补全名称）`,'ok');setStatus(`当前页已捕获 ${state.pageRoles.length} 张角色卡`,'ok');return;}
if(state.pageRoles.length){showToast(`当前页已捕获 ${state.pageRoles.length} 张角色卡（切换筛选或滚动页面会自动同步）`,'ok');}else{addDiagLog('warn','当前页主动扫描未命中任何角色卡',`url=${W.location.href}, hasLastReq=${Boolean(lastPageFeedReq)}`);showToast('暂未读取到角色卡，请点击任意分类标签或轻滑页面后再试','warn');setStatus('当前页暂未捕获到角色卡，可切换筛选或滚动页面后重试','warn');}
}catch(err){addDiagLog('error',`扫描当前页失败: ${err?.message||err}`,W.location.href);showToast(`扫描当前页失败：${err?.message||err}`,'err');setStatus(`扫描当前页失败：${err?.message||err}`,'err');}finally{state.pageBusy=false;renderAll();}
}
async function verifyCurrentPageFavStatus(){if(state.pageBusy|| !state.pageRoles.length)return;state.pageBusy=true;renderAll();let ok=0;try{for(let i=0;i<state.pageRoles.length;i++ ){const r=state.pageRoles[i];setStatus(`核对当前页收藏状态：${i+1}/${state.pageRoles.length} · ${r.name}`);setProgress('核对收藏状态',Math.round(((i+1)/state.pageRoles.length)*100));try{
const data=await apiRequest(`/api/characters/get?id=${encodeURIComponent(r.id)}`);const d=data?.data||data?.character||data;const fav=extractFavoriteState(d);if(fav!==null){r.isFav=fav;r.favoriteKnown=true;}
const name=String(d?.name||d?.characterName||'').trim();if(name)r.name=name;const tags=extractTagsFromAny(d);if(tags.length)r.tags=tags;const auth=extractAuthorInfo(d);if(auth.authorId)r.authorId=auth.authorId;if(auth.authorName&&auth.authorName!==r.name)r.authorName=auth.authorName;if(!r.authorName&&r.authorId){const an=await resolveAuthorName(r.authorId);
if(an)r.authorName=an;}
r.linkStatus='active';ok++ ;}catch(_){}
if(i<state.pageRoles.length-1)await sleep(180);}
setStatus(`已核对 ${ok}/${state.pageRoles.length} 张当前页角色状态`,'ok');showToast(`核对完成：${ok} 张角色状态已更新`,'ok');}finally{state.pageBusy=false;renderAll();}
}
async function batchFavoritePageRoles(){if(state.pageBusy)return;const targets=getVisiblePageRoles().filter((r)=>state.selectedPageIds.has(r.id)&& !(r.favoriteKnown&&r.isFav));if(!targets.length){showToast('请先勾选未收藏的角色卡','warn');return;}
if(!W.confirm(`确认收藏已选中的 ${targets.length} 个角色吗？\n（仅收藏，不加入收藏夹）`))return;state.pageBusy=true;renderAll();let success=0;let fail=0;try{for(let i=0;i<targets.length;i++ ){const r=targets[i];setStatus(`正在收藏：${i+1}/${targets.length} · ${r.name}`);setProgress('批量收藏',Math.round(((i+1)/targets.length)*100));try{await requestFollowCharacter(r.id,true);r.isFav=true;r.favoriteKnown=true;
const existing=state.roles.find((x)=>x.id===r.id);if(existing){existing.isFav=true;existing.favoriteKnown=true;}
success++ ;}catch(err){fail++ ;if(classifyDetailError(err)==='ratelimit'){setStatus('请求较快，等待 6 秒后继续...','warn');await sleep(6000);}
}
renderMainList();if(i<targets.length-1)await jitterSleep(700,1200);}
await saveCacheNow();setStatus(`一键收藏完成（未加入收藏夹）：成功 ${success} 张${fail?`，失败 ${fail} 张`:''}`,fail?'warn':'ok');showToast(`收藏完成：成功 ${success} 张${fail?`，失败 ${fail} 张`:''}`,fail?'warn':'ok');}finally{state.pageBusy=false;renderAll();}
}
async function batchFavoritePageAuthorGroup(authorKey,authorLabel){if(state.pageBusy)return;const groupCards=getVisiblePageRoles().filter((r)=>pageAuthorKey(r)===authorKey);const targets=groupCards.filter((r)=> !(r.favoriteKnown&&r.isFav));if(!targets.length){showToast(`作者「${authorLabel}」当前页角色均已收藏`,'ok');return;}
if(!W.confirm(`确认收藏作者「${authorLabel}」当前页未收藏的 ${targets.length} 个角色吗？\n（仅收藏，不加入收藏夹）`))return;state.pageBusy=true;renderAll();let success=0;let fail=0;try{for(let i=0;i<targets.length;i++ ){const r=targets[i];setStatus(`正在收藏「${authorLabel}」(${i+1}/${targets.length})：${r.name}`);setProgress(`收藏作者作品 (${i+1}/${targets.length})`,Math.round(((i+1)/targets.length)*100));try{
await requestFollowCharacter(r.id,true);r.isFav=true;r.favoriteKnown=true;const existing=state.roles.find((x)=>x.id===r.id);if(existing){existing.isFav=true;existing.favoriteKnown=true;}
success++ ;}catch(err){fail++ ;if(classifyDetailError(err)==='ratelimit'){setStatus('请求较快，等待 6 秒后继续...','warn');await sleep(6000);}
}
renderMainList();if(i<targets.length-1)await jitterSleep(700,1100);}
await saveCacheNow();setStatus(`作者「${authorLabel}」收藏完成（未加入收藏夹）：成功 ${success} 张${fail?`，失败 ${fail} 张`:''}`,fail?'warn':'ok');showToast(`收藏完成：成功 ${success} 张${fail?`，失败 ${fail} 张`:''}`,fail?'warn':'ok');}finally{state.pageBusy=false;renderAll();}
}
function pageAuthorKey(r){if(r.authorId)return'uid:'+r.authorId;if(r.authorName)return'name:'+r.authorName;return'unknown';}
function isRoleInvalid(r){return r.linkStatus==='deleted'||r.linkStatus==='expired';}
function isRoleRemovedOrDeleted(r){if(!r)return false;if(r.linkStatus==='deleted')return true;return /已下架|已删除|角色不存在/.test(String(r.name||''));}
function isRoleLinkExpired(r){if(!r)return false;return r.linkStatus==='expired'&& !isRoleRemovedOrDeleted(r);}
function isGenericAuthorName(name){const s=String(name||'').trim();if(!s)return true;return /^(mufyer[\w-]*|未知作者|未命名作者|匿名作者|默认作者|默认用户|作者|用户|unknown|anonymous|default)$/i.test(s);}
function isGenericRoleName(name){const s=String(name||'').trim();if(!s)return true;return /^(已下架角色|已删除角色|角色不存在|未命名角色)$/.test(s);}
function rememberOriginalNamesFromRoles(rolesList){let changed=false;for(const r of rolesList|| []){if(!r|| !r.id)continue;const rName=String(r.name||'').trim();if(rName&& !isGenericRoleName(rName)&& !isRoleRemovedOrDeleted(r)){if(state.roleOrigNameMap.get(r.id)!==rName){state.roleOrigNameMap.set(r.id,rName);changed=true;}
}
const aId=String(r.authorId||'').trim();const aName=String(r.authorName||'').trim();if(aId&&aName&& !isGenericAuthorName(aName)){if(state.authorOrigNameMap.get(aId)!==aName){state.authorOrigNameMap.set(aId,aName);changed=true;}
}
}
if(changed)scheduleSaveCache();}
function getAuthorRemark(authorId){const uid=String(authorId||'').trim();return uid?String(state.authorRemarkMap.get(uid)||'').trim():'';}
function shouldShowAuthorRemarkBtn(authorId,rawAuthorName=''){const uid=String(authorId||'').trim();if(!uid)return false;return isGenericAuthorName(rawAuthorName)||Boolean(getAuthorRemark(uid));}
function getAuthorCleanName(authorId,rawAuthorName=''){const uid=String(authorId||'').trim();const raw=String(rawAuthorName||'').trim();const localRemark=getAuthorRemark(uid);if(localRemark)return localRemark;const cloudName=uid?String(state.cloudKnownNames?.authors?.[uid]||'').trim():'';if(cloudName)return cloudName;
const localOrig=uid?String(state.authorOrigNameMap.get(uid)||'').trim():'';if(localOrig&&isGenericAuthorName(raw))return localOrig;return raw&& !/^(未知作者|未命名作者|无法获取作者)$/.test(raw)?raw:'';}
function getAuthorDisplayName(authorId,rawAuthorName=''){const uid=String(authorId||'').trim();const raw=String(rawAuthorName||'').trim();const localRemark=getAuthorRemark(uid);const cloudName=uid?String(state.cloudKnownNames?.authors?.[uid]||'').trim():'';const localOrig=uid?String(state.authorOrigNameMap.get(uid)||'').trim():'';if(localRemark){
if(raw&&raw!==localRemark&& !/^(未知作者|未命名作者)$/.test(raw)){return`${localRemark}（现：${raw}）`;}
return localRemark;}
if(cloudName){if(raw&&raw!==cloudName&& !/^(未知作者|未命名作者)$/.test(raw)){return`${cloudName}（现：${raw}）`;}
return cloudName;}
if(localOrig&&isGenericAuthorName(raw)){if(raw&& !/^(未知作者|未命名作者)$/.test(raw)&&raw!==localOrig){return`${localOrig}（现：${raw}）`;}
return localOrig;}
return raw|| (uid?'未命名作者':'未知作者');}
function getRoleRemark(roleOrId){const id=typeof roleOrId==='string'?roleOrId:String(roleOrId?.id||'');return id?String(state.roleRemarkMap.get(id)||'').trim():'';}
function getRoleDisplayName(r){if(!r)return'未命名角色';const remark=getRoleRemark(r.id);if(remark)return remark;const raw=String(r.name||'').trim();const cloudName=String(state.cloudKnownNames?.characters?.[r.id]||'').trim();const localOrig=String(state.roleOrigNameMap.get(r.id)||'').trim();if(cloudName){return cloudName;}
if(localOrig&& (isGenericRoleName(raw)||isRoleRemovedOrDeleted(r))){return localOrig;}
return raw||'未命名角色';}
function getRoleTitleTooltip(r){if(!r)return'';const remark=getRoleRemark(r.id);const orig=String(r.name||'未命名角色');const disp=getRoleDisplayName(r);if(remark)return`${remark}（平台原名：${orig}）`;if(disp!==orig)return`${disp}（平台当前：${orig}）`;return orig;}
function restoreCloudKnownNamesCacheSync(){try{const cached=JSON.parse(W.localStorage.getItem(CLOUD_KNOWN_NAMES_CACHE_KEY)||'null');if(cached&&cached.data&&typeof cached.data==='object'){state.cloudKnownNames={authors:cached.data.authors&&typeof cached.data.authors==='object'?cached.data.authors:{},
characters:cached.data.characters&&typeof cached.data.characters==='object'?cached.data.characters:{},updatedAt:String(cached.data.updatedAt||''),};return Number(cached.fetchedAt||0);}
}catch(_){}
return 0;}
function getMissingKnownNameTargets(){const needAuthorIds=new Set();const needRoleIds=new Set();const checkAuthor=(uid,rawName)=> {const id=String(uid||'').trim();if(!id)return;if(!isGenericAuthorName(rawName))return;if(getAuthorRemark(id))return;if(state.cloudKnownNames?.authors?.[id])return;if(state.authorOrigNameMap.get(id))return;needAuthorIds.add(id);};
for(const r of state.roles){if(!r|| !r.id)continue;checkAuthor(r.authorId,r.authorName);if(isGenericRoleName(r.name)||isRoleRemovedOrDeleted(r)){if(!getRoleRemark(r.id)&& !state.cloudKnownNames?.characters?.[r.id]&& !state.roleOrigNameMap.get(r.id)){needRoleIds.add(r.id);}
}
}
for(const g of state.orgAuthorGroups){if(g&&g.authorId)checkAuthor(g.authorId,g.authorName);}
return{authorIds:[...needAuthorIds],roleIds:[...needRoleIds],};}
async function loadCloudKnownNames(mode='auto'){if(state.cloudNamesSyncing)return;const isManual=mode==='light'||mode===true;const cachedAt=restoreCloudKnownNamesCacheSync();const missingBefore=getMissingKnownNameTargets();if(!isManual){if(cachedAt&& (Date.now()-cachedAt<CLOUD_KNOWN_NAMES_TTL_MS)){if(uiReady)renderAll();return;}
if(state.roles.length>0&& !missingBefore.authorIds.length&& !missingBefore.roleIds.length){return;}
}else{if(!missingBefore.authorIds.length&& !missingBefore.roleIds.length){const msg='当前改名作者与已下架角色均已有备注/原名，无需重复同步云端';setStatus(msg,'ok');showToast(msg,'ok');return{ok:true,message:msg};}
}
state.cloudNamesSyncing=true;if(isManual){setStatus(`正在轻量同步云端原名库（待匹配 ${missingBefore.authorIds.length} 位作者 / ${missingBefore.roleIds.length} 个下架角色）...`);renderAll();}
try{const text=await fetchRemoteUpdateText(`${CLOUD_KNOWN_NAMES_URL}?t=${Date.now()}`);const parsed=JSON.parse(text);if(parsed&&typeof parsed==='object'){state.cloudKnownNames={authors:parsed.authors&&typeof parsed.authors==='object'?parsed.authors:{},characters:parsed.characters&&typeof parsed.characters==='object'?parsed.characters:{},updatedAt:String(parsed.updatedAt||''),
};try{W.localStorage.setItem(CLOUD_KNOWN_NAMES_CACHE_KEY,JSON.stringify({fetchedAt:Date.now(),data:state.cloudKnownNames,}));}catch(_){}
const aCnt=Object.keys(state.cloudKnownNames.authors).length;const cCnt=Object.keys(state.cloudKnownNames.characters).length;const matchedAuthors=missingBefore.authorIds.filter((uid)=>Boolean(state.cloudKnownNames.authors[uid])).length;const matchedRoles=missingBefore.roleIds.filter((rid)=>Boolean(state.cloudKnownNames.characters[rid])).length;
addDiagLog('info',`已同步云端原名库`,`库内作者 ${aCnt} 条 / 角色 ${cCnt} 条 · 新匹配作者 ${matchedAuthors} / 角色 ${matchedRoles}`);if(isManual){const tip=(matchedAuthors||matchedRoles)
?`同步完成：新恢复 ${matchedAuthors} 位作者、${matchedRoles} 个已下架角色（已缓存本地）`
:`已同步原名库（收录作者 ${aCnt} 条、角色 ${cCnt} 条），当前待匹配项暂未收录`;setStatus(tip,'ok');showToast(tip,'ok');return{ok:true,message:tip};}
}
}catch(err){addDiagLog('warn','读取云端原名库失败（不影响本地使用）',err?.message||String(err));if(isManual){const msg=`同步云端原名库失败：${err?.message||err}`;setStatus(msg,'warn');showToast(msg,'warn');return{ok:false,message:msg};}
}finally{state.cloudNamesSyncing=false;if(uiReady)renderAll();}
return{ok:true,message:''};}
function submitKnownNameToWorker({type,id,originalName,currentName}){const payloadStr=JSON.stringify({type,id,originalName,currentName});return new Promise((resolve,reject)=> {const gmXhr=(typeof GM!=='undefined'&&typeof GM.xmlHttpRequest==='function')
?GM.xmlHttpRequest
:(typeof GM_xmlhttpRequest==='function'?GM_xmlhttpRequest:null);if(gmXhr){try{gmXhr({method:'POST',url:NAME_SUBMIT_WORKER_URL,timeout:15000,headers:{'Content-Type':'application/json',Accept:'application/json'},data:payloadStr,onload:(res)=> {let data=null;try{data=JSON.parse(res.responseText||'{}');}catch(_){}
if(res.status>=200&&res.status<300&&data?.ok)resolve(data);else reject(new Error(data?.error||`HTTP ${res.status}`));},onerror:()=>reject(new Error('网络请求失败')),ontimeout:()=>reject(new Error('提交超时')),});return;}catch(_){}
}
rawFetch(NAME_SUBMIT_WORKER_URL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:payloadStr,credentials:'omit',})
.then(async(res)=> {const data=await res.json().catch(()=> ({}));if(res.ok&&data?.ok)resolve(data);else reject(new Error(data?.error||`HTTP ${res.status}`));})
.catch(reject);});}
function openRemarkEditModal({type,id,currentName,currentRemark,onSaved}){if(!id)return;const isAuthor=type==='author';const existingCloudName=isAuthor
?String(state.cloudKnownNames?.authors?.[id]||'').trim()
:String(state.cloudKnownNames?.characters?.[id]||'').trim();const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.remark-edit-mask')?.remove();const clearHintText=existingCloudName
?`留空将恢复为资料库原名「${existingCloudName}」`
:'留空将恢复平台默认显示';const mask=document.createElement('div');mask.className='cmh-pvp-mask remark-edit-mask';mask.style.zIndex='2147483647';
mask.innerHTML=`
      <div class="cmh-pvp-dialog">
        <div class="cmh-pvp-head">
          <span>${isAuthor?'设置作者备注 / 共创资料库':'设置角色备注 / 共创资料库'}</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        <div style="font-size:11px;color:#677A8F;background:rgba(255,255,255,0.78);padding:7px 10px;border-radius:10px;border:1px solid rgba(203,216,232,0.55);line-height:1.55;">
          <div>${isAuthor?'作者 UID':'角色 ID'}：<code>${escHtml(id)}</code></div>
          <div>当前平台显示：<b>${escHtml(currentName||'未知')}</b></div>
          ${existingCloudName?`<div style="color:#4A8565;margin-top:2px;">共创资料库已收录：<b>${escHtml(existingCloudName)}</b></div>`:''}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          <label style="font-size:11.5px;font-weight:750;color:#3E3431;">备注名 / 平台原名（${escHtml(clearHintText)}）：</label>
          <input type="text" class="cmh-pvp-input" id="rm-input" placeholder="${isAuthor?'输入该作者的原名或备注...':'输入该角色的原名或备注...'}" value="${escHtml(currentRemark||'')}">
        </div>
        <label style="display:flex;align-items:flex-start;gap:7px;padding:8px 10px;border-radius:11px;background:rgba(237,243,250,0.82);border:1px solid rgba(186,208,234,0.78);font-size:11px;color:#446488;line-height:1.52;cursor:pointer;">
          <input type="checkbox" id="rm-share-chk" style="margin-top:2px;accent-color:#7EA5D5;">
          <span style="display:flex;flex-direction:column;gap:2px;">
            <b>${existingCloudName?'投稿更正资料库原名（该 ID 已收录）':'投稿至共创资料库'}</b>
            <span style="color:#C25567;font-weight:700;">※ 如要投稿共享，请务必填入准确${isAuthor?'作者名':'角色名'}；私人备注或不确定的原名请勿勾选。</span>
            <span style="color:#6B7F96;">${existingCloudName?'仅上传上方 ID 与原名，不含账号或聊天隐私；仅确认资料库原名有误需更正时再勾选。':'仅上传上方 ID 与原名，不含账号或聊天隐私；收录后换设备/切号可一键同步。'}</span>
          </span>
        </label>
        <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
          <button type="button" class="cmh-pvp-btn" data-close>取消</button>
          <button type="button" class="cmh-pvp-btn primary" id="rm-save-btn">保存并应用</button>
        </div>
      </div>
    `;
portal.appendChild(mask);const inputEl=mask.querySelector('#rm-input');const shareChk=mask.querySelector('#rm-share-chk');const shareLabel=shareChk?.closest('label');const saveBtn=mask.querySelector('#rm-save-btn');let userWantedShare=false;const syncShareBoxState=()=> {const hasVal=Boolean(String(inputEl?.value||'').trim());if(!shareChk)return;if(!hasVal){
shareChk.checked=false;shareChk.disabled=true;if(shareLabel){shareLabel.style.opacity='0.52';shareLabel.style.cursor='not-allowed';}
}else{const wasDisabled=shareChk.disabled;shareChk.disabled=false;if(wasDisabled)shareChk.checked=userWantedShare;if(shareLabel){shareLabel.style.opacity='1';shareLabel.style.cursor='pointer';}
}
};shareChk?.addEventListener('change',()=> {if(!shareChk.disabled)userWantedShare=shareChk.checked;});inputEl?.addEventListener('input',syncShareBoxState);syncShareBoxState();setTimeout(()=> {inputEl?.focus();inputEl?.select();},30);mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});
mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>mask.remove();});const doSave=async()=> {const nextVal=String(inputEl.value||'').trim();const cloudExisting=isAuthor
?String(state.cloudKnownNames?.authors?.[id]||'').trim()
:String(state.cloudKnownNames?.characters?.[id]||'').trim();const alreadyInCloud=Boolean(nextVal&&cloudExisting&&cloudExisting===nextVal);const shouldShare=Boolean(shareChk.checked&&nextVal&& !alreadyInCloud);saveBtn.disabled=true;saveBtn.textContent=shouldShare?'保存并投稿中...':'保存中...';if(isAuthor){if(nextVal)state.authorRemarkMap.set(id,nextVal);
else state.authorRemarkMap.delete(id);}else{if(nextVal)state.roleRemarkMap.set(id,nextVal);else state.roleRemarkMap.delete(id);}
await saveCacheNow();let shareMsg='';if(alreadyInCloud&&shareChk.checked){shareMsg='（资料库已收录同名记录，已跳过重复投稿）';}else if(shouldShare){try{await submitKnownNameToWorker({type:isAuthor?'author':'character',id,originalName:nextVal,currentName:String(currentName||''),});shareMsg='，已投稿至共创资料库待审核';addDiagLog('info',`共创资料库投稿成功 (${type})`,`${id} -> ${nextVal}`);}catch(err){
shareMsg=`（本地已生效，云端投稿失败：${err?.message||err}）`;addDiagLog('warn',`共创资料库投稿失败 (${type})`,err?.message||String(err));}
}
mask.remove();const tip=nextVal
?`已备注为「${nextVal}」（全页面同步）${shareMsg}`
:(cloudExisting
?`已清除本地备注，恢复为资料库原名「${cloudExisting}」`
:`已清除本地${isAuthor?'作者':'角色'}备注，恢复平台默认显示`);setStatus(tip,'ok');showToast(tip,'ok');if(onSaved)onSaved(nextVal);renderAll();};saveBtn.onclick=()=>void doSave();inputEl.addEventListener('keydown',(e)=> {if(e.key==='Enter')void doSave();});}
function editRoleRemark(role){if(!role|| !role.id)return;openRemarkEditModal({type:'character',id:role.id,currentName:role.name||'未命名角色',currentRemark:getRoleRemark(role.id),});}
function editAuthorRemark(authorId,currentAuthorName=''){const uid=String(authorId||'').trim();if(!uid){showToast('该作者缺少 UID，无法全局备注','warn');return;}
openRemarkEditModal({type:'author',id:uid,currentName:currentAuthorName||'未知作者',currentRemark:getAuthorRemark(uid),});}
const CAPACITY_WARN_MSGS=900;const CAPACITY_DANGER_MSGS=1000;function getRoleMainSessionTotal(role){if(!role|| !role.id)return 0;const cm=state.chatMetaMap.get(role.id);const cTotal=(cm&& !cm.error&&Number.isFinite(cm.total))?Number(cm.total):0;const st=state.roleStatsMap.get(role.id);const sTotal=(st&& !st.error&&Number.isFinite(st.mainTotal))?Number(st.mainTotal):0;
return Math.max(cTotal,sTotal);}
function getPendingShareFavKey(){return storageKey('pending_share_fav_v1');}
function loadPendingShareFavTask(){try{const raw=W.localStorage.getItem(getPendingShareFavKey());const task=raw?JSON.parse(raw):null;if(!task|| !task.characterId|| !task.shareCode)return null;if(Date.now()-Number(task.createdAt||0)>2*60*1000){W.localStorage.removeItem(getPendingShareFavKey());return null;}
return task;}catch(_){return null;}
}
function clearPendingShareFavTask(){try{W.localStorage.removeItem(getPendingShareFavKey());}catch(_){}
}
function syncRoleFavoriteEverywhere(characterId,isFav){const id=String(characterId||'');if(!id)return;const flag=Boolean(isFav);for(const list of[state.roles,state.pageRoles,state.orgSingleRemoteResults,...state.followCardsMap.values()]){if(!Array.isArray(list))continue;for(const item of list){if(String(item?.id||'')===id){item.isFav=flag;item.favoriteKnown=true;
if('isFollowed'in item)item.isFollowed=flag;}
}
}
scheduleSaveCache();}
function getNativeWebsiteFavoriteState(el){if(!el)return null;const meta=[
el.getAttribute('aria-label'),el.getAttribute('title'),el.getAttribute('data-tooltip'),el.getAttribute('data-tooltip-content'),el.className,].filter(Boolean).join(' ').toLowerCase();const iconText=String(el.textContent||'').trim();const pressed=el.getAttribute('aria-pressed');const dataState=String(el.getAttribute('data-state')||el.getAttribute('data-active')||'');
if(/^★$/.test(iconText))return true;if(/^[☆✩]$/.test(iconText))return false;if(pressed==='true'||/^(on|active|true|checked|selected)$/i.test(dataState))return true;if(pressed==='false'||/^(off|inactive|false|unchecked|unselected)$/i.test(dataState))return false;if(/已收藏|取消收藏|已关注|取消关注|unfollow|unfavorite|is-favorite|favorited|followed/i.test(`${meta} ${iconText}`))return true;
if(/未收藏|添加收藏|加入收藏|收藏角色|^关注$|^收藏$|关注角色|add to favorites|favorite this|follow this/i.test(`${meta} ${iconText}`.trim()))return false;const svg=el.querySelector?.('svg');const fill=String(svg?.getAttribute?.('fill')||svg?.style?.fill||'').trim().toLowerCase();if(fill&& !['none','transparent'].includes(fill))return true;if(fill==='none')return false;return null;}
function findNativeWebsiteFavoriteControl(characterId,roleName=''){const id=String(characterId||'').toLowerCase();const name=String(roleName||'').trim().toLowerCase();const seen=new Set();const candidates=[];const selectors=['button','[role="button"]','[aria-label*="收藏" i]','[title*="收藏" i]','[aria-label*="favorite" i]','[title*="favorite" i]'];for(const sel of selectors){try{
document.querySelectorAll(sel).forEach((el)=> {if(seen.has(el)||el.closest('#cmh-host, #cmh-pv-portal'))return;seen.add(el);const rect=el.getBoundingClientRect?.();if(!rect||rect.width<=0||rect.height<=0)return;const label=[el.getAttribute('aria-label'),el.getAttribute('title'),el.textContent,el.className].filter(Boolean).join(' ').toLowerCase();
if(!/(收藏|关注|favorite|follow|star)/i.test(label))return;let score=4;let node=el;for(let depth=0;node&&depth<6;depth++ ,node=node.parentElement){for(const attr of['data-character-id','data-role-id','data-id']){if(id&&String(node.getAttribute?.(attr)||'').toLowerCase()===id)score+=120;}
const href=String(node.getAttribute?.('href')||'').toLowerCase();if(id&&href.includes(id))score+=60;const txt=String(node.textContent||'').trim().toLowerCase();if(name&&depth<=3&&txt.length<=800&&txt.includes(name))score+=25;if(node===document.body)break;}
if(id&&String(W.location.href||'').toLowerCase().includes(id))score+=15;candidates.push({el,score});});}catch(_){}
}
candidates.sort((a,b)=>b.score-a.score);if(!candidates.length)return null;if(candidates[0].score>=25||candidates.length===1)return candidates[0].el;return null;}
let resumingShareFav=false;async function resumePendingShareFavorite(){if(resumingShareFav)return;const task=loadPendingShareFavTask();if(!task)return;try{const u=new URL(W.location.href);const curSc=String(u.searchParams.get('shareCode')||'').trim();const curRid=String(u.searchParams.get('roleId')||u.searchParams.get('characterId')||'').trim();
if(curSc!==String(task.shareCode)&&curRid!==String(task.characterId)){return;}
}catch(_){return;}
resumingShareFav=true;clearPendingShareFavTask();const displayName=String(task.name||'该角色');setStatus(`正在分享页自动完成收藏「${displayName}」...`);showToast(`正在分享页自动收藏「${displayName}」...`,'ok');try{await sleep(1600);scanStoredAuth();const checkIsFavNow=async()=> {try{const data=await apiRequest(`/api/characters/get?id=${encodeURIComponent(task.characterId)}`);
const d=data?.data||data?.character||data;return extractFavoriteState(d)===true;}catch(_){return false;}
};let done=await checkIsFavNow();if(!done){let control=null;for(let i=0;i<16;i++ ){control=findNativeWebsiteFavoriteControl(task.characterId,displayName);if(control)break;await sleep(250);}
const nativeSt=control?getNativeWebsiteFavoriteState(control):null;if(control&&nativeSt===false){control.click();for(let j=0;j<3;j++ ){await sleep(800);if(await checkIsFavNow()){done=true;break;}
}
}
if(!done){await requestFollowCharacter(task.characterId,true);done=true;}
}
if(done){syncRoleFavoriteEverywhere(task.characterId,true);await saveCacheNow();setStatus(`已通过分享页收藏「${displayName}」（未加入收藏夹）`,'ok');showToast(`已通过分享页收藏「${displayName}」`,'ok');renderAll();}
}catch(err){addDiagLog('warn',`分享页自动收藏失败: ${displayName}`,err?.message||String(err));setStatus(`分享页自动收藏失败：${err?.message||err}`,'err');showToast(`自动收藏失败：${err?.message||err}`,'err');}finally{resumingShareFav=false;}
}
async function handleToggleRoleFavorite(role,btnEl=null){if(!role|| !role.id)return;const id=String(role.id);const displayName=getRoleDisplayName(role);const nextFav=!role.isFav;if(!nextFav){if(isRoleInvalid(role)){if(!W.confirm(`「${displayName}」目前处于失效/下架状态，取消收藏后若以后恢复可能难以找回。\n\n确定要取消收藏吗？`)){return;}
}
if(btnEl)btnEl.disabled=true;try{await requestFollowCharacter(id,false);syncRoleFavoriteEverywhere(id,false);showToast(`已取消收藏「${displayName}」`,'ok');renderStats();renderMainList();}catch(err){showToast(`取消收藏失败：${err?.message||err}`,'err');}finally{if(btnEl)btnEl.disabled=false;}
return;}
if(btnEl)btnEl.disabled=true;try{let sc=String(role.shareCode||state.shareCodeCache.get(id)||'').trim();if(!sc&& !isRoleInvalid(role)){try{sc=await requestShareCode(id);if(sc)role.shareCode=sc;}catch(err){addDiagLog('warn',`收藏前查询分享码失败，将回退静默收藏: ${displayName}`,err?.message||String(err));}
}
if(sc){try{W.localStorage.setItem(getPendingShareFavKey(),JSON.stringify({characterId:id,name:displayName,shareCode:sc,createdAt:Date.now(),}));}catch(_){}
await saveCacheNow();showToast(`已获取分享链接，正在跳转分享页收藏「${displayName}」...`,'ok');W.location.assign(getShareUrl(sc));return;}
await requestFollowCharacter(id,true);syncRoleFavoriteEverywhere(id,true);showToast(`无可用分享链接，已直接收藏「${displayName}」（未加入收藏夹）`,'ok');renderStats();renderMainList();}catch(err){showToast(`收藏失败：${err?.message||err}`,'err');}finally{if(btnEl)btnEl.disabled=false;}
}
function formatPreviewDisplayText(text,hideTags=true,emptyFallback=true){let s=String(text??'');if(!hideTags)return s;s=s
.replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi,'')
.replace(/<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi,'')
.replace(/<\/?(?:think|thinking)\b[^>]*>/gi,'')
.replace(/<!--[\s\S]*?-->/g,'')
.replace(/<(style|script|svg|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
.replace(/<br\s*\/?>/gi,'\n')
.replace(/<hr\s*\/?>/gi,'\n')
.replace(/<input\b[^>]*>/gi,(m)=> {if(/type\s*=\s*["']?checkbox["']?/i.test(m)){return /\bchecked\b/i.test(m)?' ☑ ':' ☐ ';}
return'';})
.replace(/<\/?[^\s<>\r\n][^<>\r\n]{0,119}>/g,'')
.replace(/^[ \t]*```[^\n]*$/gm,'')
.replace(/```/g,'')
.replace(/^([ \t]*)-\s+\*\*/gm,'$1')
.replace(/\*\*/g,'')
.replace(/(^|[^A-Za-z0-9_*])\*([^\s*](?:[^*\r\n]*?[^\s*])?)\*(?![A-Za-z0-9_*])/g,'$1$2')
.replace(/\r\n/g,'\n')
.replace(/[ \t]+\n/g,'\n')
.replace(/[ \t]{2,}/g,' ')
.replace(/\n{3,}/g,'\n\n')
.trim();if(!s&&emptyFallback){return'（该条消息仅包含已隐藏的标签内容，关闭「隐藏标签」可查看原文）';}
return s;}
async function fetchRoleGreeting(role){if(!role|| !role.id)return'';const id=String(role.id);if(state.roleGreetingMap.has(id)){return String(state.roleGreetingMap.get(id)||'');}
if(isRoleRemovedOrDeleted(role))return'';try{const data=await apiRequest(`/api/characters/get?id=${encodeURIComponent(id)}`);const d=data?.data||data?.character||data;const gr=String(d?.greeting??d?.prologue??d?.firstMessage??d?.opening??'').trim();if(gr){state.roleGreetingMap.set(id,gr);scheduleSaveCache();return gr;}
}catch(_){}
return'';}
function isGreetingDuplicatedWithFirst(greetingClean,firstMsg){if(!greetingClean|| !firstMsg)return false;if(firstMsg.role!=='assistant')return false;const gNorm=greetingClean.replace(/\s+/g,'').slice(0,60);const mNorm=String(firstMsg.text||'').replace(/\s+/g,'').slice(0,60);return Boolean(gNorm&&mNorm&& (gNorm===mNorm||mNorm.startsWith(gNorm.slice(0,30))));}
const PREVIEW_CACHE_WARN_ENTRIES=1500;const PREVIEW_CACHE_WARN_BYTES=500*1024;let previewCacheWarnedOnce=false;function getPreviewScopeKey(role,archive=null){const rid=String(role?.id||'');if(archive){const aid=getArchiveRecordId(archive);if(aid!=null)return`${rid}::arch::${aid}`;}
return`${rid}::main`;}
function buildDialogMsgKey(msg,fallbackNum=0){if(msg?.isGreeting)return'greeting';const did=String(msg?.dialogsId||'').trim();if(did)return`id:${did}`;const num=Number(msg?.num||fallbackNum||0);const role=String(msg?.role||'');const ts=Number(msg?.ts||0);return`pos:${num}:${role}:${ts}`;}
function getPreviewHiddenList(scopeKey){const arr=state.previewHiddenMap.get(scopeKey);return Array.isArray(arr)?arr:[];}
function getPreviewCacheStats(){let totalEntries=0;let totalScopes=0;for(const[k,list]of state.previewHiddenMap.entries()){if(!Array.isArray(list)|| !list.length){state.previewHiddenMap.delete(k);continue;}
totalScopes++ ;totalEntries+=list.length;}
let bytes=0;try{bytes=JSON.stringify(Object.fromEntries(state.previewHiddenMap.entries())).length*2;}catch(_){}
const kb=Math.max(1,Math.round(bytes/1024));const isNearLimit=totalEntries>=PREVIEW_CACHE_WARN_ENTRIES||bytes>=PREVIEW_CACHE_WARN_BYTES;return{totalEntries,totalScopes,bytes,kb,isNearLimit};}
function clearPreviewHiddenForScopeByMode(scopeKey,mode){const list=getPreviewHiddenList(scopeKey);const next=list.filter((x)=> {const m=(x.mode||'hide')==='fold'?'fold':'hide';return m!==mode;});if(next.length)state.previewHiddenMap.set(scopeKey,next);else state.previewHiddenMap.delete(scopeKey);scheduleSaveCache();}
function clearAllPreviewCache(){state.previewHiddenMap.clear();previewCacheWarnedOnce=false;scheduleSaveCache();}
function buildCompactSnippetMatcher(cleanText){if(cleanText.length<=160){return{text:cleanText,textLen:cleanText.length,preview:cleanText.slice(0,80)};}
return{startAnchor:cleanText.slice(0,48),endAnchor:cleanText.slice(-40),textLen:cleanText.length,preview:cleanText.slice(0,80),};}
function findSnippetSpanInText(source,item){const s=String(source??'');if(!s|| !item)return null;if(item.text){const needle=String(item.text);const idx=s.indexOf(needle);if(idx!== -1)return{start:idx,end:idx+needle.length};const parts=needle.split(/\s+/).filter(Boolean).map((p)=>p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));if(parts.length&&parts.length<=80){
const m=new RegExp(parts.join('\\s+')).exec(s);if(m)return{start:m.index,end:m.index+m[0].length};}
return null;}
if(item.startAnchor&&item.endAnchor){const sa=String(item.startAnchor);const ea=String(item.endAnchor);let startIdx=s.indexOf(sa);if(startIdx=== -1){const saTrim=sa.trim();if(saTrim)startIdx=s.indexOf(saTrim);}
if(startIdx=== -1)return null;const minEndStart=startIdx+Math.min(sa.length,16);const targetLen=Number(item.textLen||0);let bestEnd=-1;let bestDiff=Infinity;let pos=minEndStart;while(pos<s.length){const hit=s.indexOf(ea,pos);if(hit=== -1)break;const candEnd=hit+ea.length;const diff=targetLen>0?Math.abs((candEnd-startIdx)-targetLen):(candEnd-startIdx);if(diff<bestDiff){
bestDiff=diff;bestEnd=candEnd;}
pos=hit+1;}
if(bestEnd!== -1&&bestEnd>startIdx){return{start:startIdx,end:bestEnd};}
}
return null;}
function cleanFoldTitleText(firstLine){const raw=String(firstLine||'').trim();const cleaned=raw.replace(/^[▼▾▸▶▷▽>·•\s]+/,'').trim();return(cleaned||raw||'已折叠内容').slice(0,72);}
function addPreviewHiddenSnippet(scopeKey,msgKey,msgLabel,text){const clean=String(text??'').replace(/\r\n/g,'\n').trim();if(!scopeKey|| !msgKey|| !clean)return false;const list=getPreviewHiddenList(scopeKey).slice();const matcher=buildCompactSnippetMatcher(clean);const isDup=list.some((item)=> {if((item.mode||'hide')!=='hide'||item.wholeMsg||item.msgKey!==msgKey)return false;
if(matcher.text&&item.text)return item.text===matcher.text;return Boolean(matcher.startAnchor&&item.startAnchor===matcher.startAnchor&&item.endAnchor===matcher.endAnchor);});if(isDup)return false;list.push({id:`${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`,mode:'hide',msgKey:String(msgKey),msgLabel:String(msgLabel||''),...matcher,createdAt:Date.now(),});
state.previewHiddenMap.set(scopeKey,list);scheduleSaveCache();return true;}
function addPreviewWholeMessageHide(scopeKey,msgKey,msgLabel,fullText){if(!scopeKey|| !msgKey)return false;const list=getPreviewHiddenList(scopeKey).slice();if(list.some((item)=> (item.mode||'hide')!=='fold'&&item.wholeMsg&&item.msgKey===msgKey)){return false;}
const clean=String(fullText??'').replace(/\r\n/g,'\n').trim();list.push({id:`${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`,mode:'hide',wholeMsg:true,msgKey:String(msgKey),msgLabel:String(msgLabel||''),textLen:clean.length,preview:clean.slice(0,80)||'整条气泡内容',createdAt:Date.now(),});state.previewHiddenMap.set(scopeKey,list);scheduleSaveCache();return true;
}
function restorePreviewMessageHiddenAll(scopeKey,msgKey){if(!scopeKey|| !msgKey)return false;const list=getPreviewHiddenList(scopeKey);const next=list.filter((x)=> !(x.msgKey===msgKey&& (x.mode||'hide')!=='fold'));if(next.length===list.length)return false;if(next.length)state.previewHiddenMap.set(scopeKey,next);else state.previewHiddenMap.delete(scopeKey);scheduleSaveCache();
return true;}
function addPreviewFoldSnippet(scopeKey,msgKey,msgLabel,text){const clean=String(text??'').replace(/\r\n/g,'\n').trim();if(!scopeKey|| !msgKey|| !clean)return{ok:false,reason:'empty'};const nlIdx=clean.indexOf('\n');if(nlIdx=== -1)return{ok:false,reason:'single-line'};const firstLine=clean.slice(0,nlIdx).trim();const restText=clean.slice(nlIdx+1).trim();
if(!firstLine|| !restText)return{ok:false,reason:'single-line'};const list=getPreviewHiddenList(scopeKey).slice();const matcher=buildCompactSnippetMatcher(clean);const isDup=list.some((item)=> {if(item.mode!=='fold'||item.msgKey!==msgKey)return false;if(matcher.text&&item.text)return item.text===matcher.text;
return Boolean(matcher.startAnchor&&item.startAnchor===matcher.startAnchor&&item.endAnchor===matcher.endAnchor);});if(isDup)return{ok:false,reason:'dup'};const entryId=`${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`;list.push({id:entryId,mode:'fold',msgKey:String(msgKey),msgLabel:String(msgLabel||''),title:cleanFoldTitleText(firstLine),...matcher,
createdAt:Date.now(),});state.previewHiddenMap.set(scopeKey,list);scheduleSaveCache();return{ok:true,id:entryId};}
function removePreviewHiddenSnippet(scopeKey,entryId){const list=getPreviewHiddenList(scopeKey);const next=list.filter((x)=>x.id!==entryId);if(next.length)state.previewHiddenMap.set(scopeKey,next);else state.previewHiddenMap.delete(scopeKey);scheduleSaveCache();}
function clearPreviewHiddenForScope(scopeKey){state.previewHiddenMap.delete(scopeKey);scheduleSaveCache();}
function applyPreviewHiddenToMessage(scopeKey,msgKey,text){let s=String(text??'');if(!scopeKey|| !msgKey)return{text:s,hiddenApplied:0,wholeHidden:false};const items=getPreviewHiddenList(scopeKey).filter((x)=>x.msgKey===msgKey&& (x.mode||'hide')!=='fold');if(!items.length)return{text:s,hiddenApplied:0,wholeHidden:false};if(items.some((x)=>x.wholeMsg)){
return{text:'',hiddenApplied:items.length,wholeHidden:true};}
if(!s)return{text:s,hiddenApplied:0,wholeHidden:false};let applied=0;for(const item of items){const span=findSnippetSpanInText(s,item);if(span){s=s.slice(0,span.start)+s.slice(span.end);applied++ ;}
}
if(applied>0){s=s.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();}
return{text:s,hiddenApplied:applied,wholeHidden:false};}
function buildFoldedSegmentsForMessage(scopeKey,msgKey,text){const s=String(text??'');if(!s|| !scopeKey|| !msgKey)return[{type:'text',text:s}];const foldItems=getPreviewHiddenList(scopeKey).filter((x)=>x.msgKey===msgKey&&x.mode==='fold');if(!foldItems.length)return[{type:'text',text:s}];const spans=[];for(const item of foldItems){const sp=findSnippetSpanInText(s,item);
if(!sp||sp.end<=sp.start)continue;const chunk=s.slice(sp.start,sp.end);const nlIdx=chunk.indexOf('\n');if(nlIdx=== -1)continue;const titleLine=item.title||cleanFoldTitleText(chunk.slice(0,nlIdx));const bodyText=chunk.slice(nlIdx+1).replace(/^\n+/,'').replace(/\n+$/,'');if(!bodyText)continue;spans.push({id:item.id||'',start:sp.start,end:sp.end,title:titleLine,body:bodyText});}
if(!spans.length)return[{type:'text',text:s}];spans.sort((a,b)=>a.start-b.start|| (b.end-b.start)-(a.end-a.start));const segments=[];let cursor=0;for(const sp of spans){if(sp.start<cursor)continue;if(sp.start>cursor){segments.push({type:'text',text:s.slice(cursor,sp.start)});}
segments.push({type:'fold',id:sp.id,title:sp.title,body:sp.body});cursor=sp.end;}
if(cursor<s.length){segments.push({type:'text',text:s.slice(cursor)});}
const compact=[];for(let i=0;i<segments.length;i++ ){const seg=segments[i];if(seg.type!=='text'){compact.push(seg);continue;}
let txt=seg.text;const prevFold=i>0&&segments[i-1].type==='fold';const nextFold=i<segments.length-1&&segments[i+1].type==='fold';if(prevFold)txt=txt.replace(/^[ \t]*\n+/,'');if(nextFold)txt=txt.replace(/\n+[ \t]*$/,'');if(!txt.trim())continue;compact.push({type:'text',text:txt});}
return compact.length?compact:[{type:'text',text:s}];}
function getFavUnchattedList(){return state.roles.filter((r)=> {if(!r.isFav||isRoleInvalid(r)||r.hasChatHistory)return false;return true;});}
async function recheckFavUnchatted(){if(state.recheckingUnchatted||state.silentRunning)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.recheckingUnchatted=true;state.recheckStopRequested=false;renderAll();try{setStatus('复查第 1 步：拉取最新会话列表核对聊天记录...');const chattedRows=await fetchSessionList('false','聊过列表');const chattedIds=new Map(chattedRows.map((x)=> [x.id,x]));let markedChatted=0;for(const r of state.roles){const hit=chattedIds.get(r.id);if(hit&& (hit.lastSessionId||hit.hasChatHistory)){
if(!r.hasChatHistory)markedChatted++ ;r.hasChatHistory=true;if(hit.lastSessionId)r.lastSessionId=hit.lastSessionId;}
}
const candidates=getFavUnchattedList();let markedInvalid=0;let markedUnfav=0;let verifiedOk=0;setStatus(`复查第 2 步：逐张校验 ${candidates.length} 张收藏未聊卡的状态与存档...`);for(let i=0;i<candidates.length;i++ ){if(state.recheckStopRequested)break;const r=candidates[i];setProgress(`复查收藏未聊 (${i+1}/${candidates.length})`,Math.round(((i+1)/Math.max(1,candidates.length))*100));
setStatus(`复查 ${i+1}/${candidates.length} · ${r.name}`);try{const data=await apiRequest(`/api/characters/get?id=${encodeURIComponent(r.id)}`);const d=data?.data||data?.character||data;const fav=extractFavoriteState(d);if(fav===false){r.isFav=false;r.favoriteKnown=true;markedUnfav++ ;continue;}
const tags=extractTagsFromAny(d);if(tags.length)r.tags=extractTagsFromAny({tags:[...(r.tags|| []),...tags]});r.linkStatus='active';r.detailScanned=true;try{const archives=await requestArchives(r.id);if(archives&&archives.length>0){r.hasChatHistory=true;const sid=realSessionId(archives[0]?.sourceSessionId||archives[0]?.sessionId);if(sid)r.lastSessionId=sid;markedChatted++ ;
continue;}
}catch(_){}
verifiedOk++ ;}catch(err){const kind=classifyDetailError(err);if(kind==='deleted'){r.linkStatus='deleted';r.detailScanned=true;markedInvalid++ ;}else if(kind==='expired'){r.linkStatus='expired';r.detailScanned=true;markedInvalid++ ;}else if(kind==='ratelimit'){setStatus('请求较快，等待 5 秒后继续...','warn');await sleep(5000);i-- ;continue;}
}
if(i%5===0||i===candidates.length-1){renderMainList();}
await sleep(180);}
await saveCacheNow();const summary=`复查完成：确认未聊 ${verifiedOk} 张，筛出已聊 ${markedChatted} 张，失效/已删 ${markedInvalid} 张${markedUnfav?`，已取消收藏 ${markedUnfav} 张`:''}`;setStatus(summary,'ok');showToast(summary,'ok');}catch(err){setStatus(`复查失败：${err?.message||err}`,'err');showToast(`复查失败：${err?.message||err}`,'err');}finally{state.recheckingUnchatted=false;state.recheckStopRequested=false;
renderAll();}
}
async function runSilentGreetBatch(){if(state.silentRunning||state.recheckingUnchatted)return;const msg=String(state.silentMessage||'hi').trim()||'hi';const visibleTargets=getFavUnchattedList().filter((r)=>state.selectedRoleIds.has(r.id));if(!visibleTargets.length){showToast('请先在「收藏未聊」中勾选要发送的角色','warn');return;}
const ok=W.confirm(
`即将使用 ${MUMU_MODEL.name} 模型（静默接口），向已勾选的 ${visibleTargets.length} 张「收藏未聊」角色发送：\n\n「${msg.slice(0,120)}」\n\n`+
`· 不会跳转页面，后台逐张静默发送\n· 随机间隔 ${state.silentDelayMin}~${state.silentDelayMax} 秒\n· 随时可点击停止\n\n确认开始吗？`
);if(!ok)return;state.silentRunning=true;state.silentStopRequested=false;await saveCacheNow();renderAll();let success=0;let fail=0;let firstErr='';try{for(let i=0;i<visibleTargets.length;i++ ){if(state.silentStopRequested)break;const r=visibleTargets[i];setProgress(`静默打招呼 (${i+1}/${visibleTargets.length})`,Math.round(((i+1)/visibleTargets.length)*100));
setStatus(`正在使用 ${MUMU_MODEL.name} 发送 (${i+1}/${visibleTargets.length})：${r.name}`);try{await sendSilentMessage(r,msg);state.selectedRoleIds.delete(r.id);success++ ;scheduleSaveCache();}catch(err){fail++ ;const reason=String(err?.message||err);if(!firstErr)firstErr=`${r.name}：${reason}`;if(i===0){setStatus(`首张发送失败，已自动停止：${reason}`,'err');showToast(`首张发送失败：${reason}`,'err');
break;}
if(/429|频繁|限流/i.test(reason)){setStatus('请求较快，等待 8 秒后继续...','warn');await sleep(8000);}
}
renderMainList();if(i<visibleTargets.length-1&& !state.silentStopRequested){const minMs=Math.max(500,Math.round(Number(state.silentDelayMin)*1000));const maxMs=Math.max(minMs,Math.round(Number(state.silentDelayMax)*1000));await jitterSleep(minMs,maxMs);}
}
await saveCacheNow();const stopped=state.silentStopRequested;const tip=`${stopped?'已停止':'静默打招呼完成'}：成功 ${success} 张，失败 ${fail} 张${firstErr?`（${firstErr}）`:''}`;setStatus(tip,fail?'warn':'ok');showToast(tip,fail?'warn':'ok');}finally{state.silentRunning=false;state.silentStopRequested=false;renderAll();}
}
async function recheckInvalidCards(){if(state.recheckingInvalid||state.scanning||state.quickArchiveBusy)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
const targets=state.roles.filter((r)=> {if(state.invalidSubFilter==='expired')return r.linkStatus==='expired';if(state.invalidSubFilter==='deleted')return r.linkStatus==='deleted';return isRoleInvalid(r);});if(!targets.length){showToast('当前分类下没有需要复查的失效卡','warn');return;}
state.recheckingInvalid=true;renderControls();let recovered=0;let stillExpired=0;let stillDeleted=0;try{for(let i=0;i<targets.length;i++ ){const r=targets[i];setProgress(`复查失效卡 (${i+1}/${targets.length})`,Math.round(((i+1)/targets.length)*100));setStatus(`正在复查 (${i+1}/${targets.length})：${r.name}`);try{
const data=await apiRequest(`/api/characters/get?id=${encodeURIComponent(r.id)}`);const d=data?.data||data?.character||data;const looksValid=Boolean(d&&typeof d==='object'&& !Array.isArray(d)&& (d.id||d.characterId||d.name||d.characterName||d.creatorId));const statusStr=String(d?.status??d?.state??'').toLowerCase();
const explicitlyDeleted=d?.isDeleted===true||d?.deleted===true||d?.isAvailable===false||
/^(deleted|removed|offline|disabled|已删除|已下架)$/.test(statusStr);if(looksValid&& !explicitlyDeleted){r.linkStatus='active';r.detailError='';const vis=extractVisibility(d);if(vis!=='未知')r.visibility=vis;const tags=extractTagsFromAny(d);if(tags.length)r.tags=extractTagsFromAny({tags:[...(r.tags|| []),...tags]});const nameFromDetail=String(d.name||d.characterName||'').trim();
if(nameFromDetail)r.name=nameFromDetail;recovered++ ;}else{r.linkStatus='deleted';stillDeleted++ ;}
r.detailScanned=true;r.checkedAt=Date.now();}catch(err){const kind=classifyDetailError(err);if(kind==='expired'){r.linkStatus='expired';r.detailError='分享已失效 / 503';stillExpired++ ;}else if(kind==='deleted'){r.linkStatus='deleted';r.detailError='';stillDeleted++ ;}else if(kind==='ratelimit'){setStatus('请求较快，等待 5 秒后继续...','warn');await sleep(5000);i-- ;continue;}
}
if(i%5===0||i===targets.length-1){renderStats();renderMainList();}
await sleep(160);}
await saveCacheNow();const summary=`复查完成：恢复正常 ${recovered} 张，仍分享失效 ${stillExpired} 张，仍已删除/下架 ${stillDeleted} 张`;setStatus(summary,recovered?'ok':'info');showToast(summary,recovered?'ok':'warn');}catch(err){setStatus(`复查失败：${err?.message||err}`,'err');showToast(`复查失败：${err?.message||err}`,'err');}finally{state.recheckingInvalid=false;renderAll();}
}
async function quickArchiveByStatus(mode){if(state.quickArchiveBusy||state.scanning)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
const isGood=mode==='active';const folderName=isGood?'有效卡':'链接已失效';const targets=isGood
?state.roles.filter((r)=>r.linkStatus==='active')
:(state.invalidSubFilter==='deleted'
?state.roles.filter((r)=>r.linkStatus==='deleted')
:state.roles.filter((r)=>r.linkStatus==='expired'));if(!targets.length){showToast(isGood?'当前没有已确认的有效卡，请先扫描全部角色':'当前没有失效卡','warn');return;}
const needFollow=targets.filter((r)=> !r.isFav);const confirmText=isGood
?`将把 ${targets.length} 个有效角色加入「${folderName}」收藏夹（其中 ${needFollow.length} 个未收藏的将先收藏，收藏夹不存在时自动新建）。\n\n确认继续？`
:`将把 ${targets.length} 个分享失效角色加入「${folderName}」收藏夹（保留原收藏，收藏夹不存在时自动新建，无法写入的会自动跳过）。\n\n确认继续？`;if(!W.confirm(confirmText))return;state.quickArchiveBusy=true;renderAll();try{let followOk=0;const readyIds=[];if(isGood&&needFollow.length){setStatus(`正在先收藏 ${needFollow.length} 张未收藏的有效卡...`);for(let i=0;i<needFollow.length;i++ ){const r=needFollow[i];
setProgress(`自动收藏 (${i+1}/${needFollow.length})`,Math.round(((i+1)/needFollow.length)*50));try{await requestFollowCharacter(r.id,true);r.isFav=true;r.favoriteKnown=true;followOk++ ;}catch(err){if(classifyDetailError(err)==='ratelimit'){setStatus('请求较快，等待 6 秒后继续...','warn');await sleep(6000);}
}
await jitterSleep(700,1100);}
}
for(const r of targets){if(isGood?r.isFav:true)readyIds.push(r.id);}
if(!readyIds.length){showToast('没有可加入收藏夹的角色','warn');return;}
setStatus(`正在查找或创建「${folderName}」收藏夹...`);const folders=await requestFavoriteFolders();state.orgFolders=folders;let folder=folders.find((f)=>String(f.name||'').trim()===folderName);if(!folder){const created=await createFavoriteFolder(folderName);folder={id:created.id,name:folderName,characterCnt:0};state.orgFolders.unshift(folder);}
setStatus(`正在将 ${readyIds.length} 个角色加入「${folderName}」...`);const res=await addCharsToFolderBatch(
folder.id,readyIds,(done,total)=>setProgress(`加入「${folderName}」(${done}/${total})`,50+Math.round((done/total)*50))
);await saveCacheNow();const summary=`完成「${folderName}」：新加入 ${res.added} 张${res.skipped?`，已在收藏夹内跳过 ${res.skipped} 张`:''}${followOk?`，新收藏 ${followOk} 张`:''}${res.failed?`，无法写入 ${res.failed} 张`:''}`;setStatus(summary,res.failed?'warn':'ok');showToast(summary,res.failed?'warn':'ok');}catch(err){setStatus(`一键归档失败：${err?.message||err}`,'err');
showToast(`一键归档失败：${err?.message||err}`,'err');}finally{state.quickArchiveBusy=false;renderAll();}
}
async function refreshOrgFolders(silent=false){try{const folders=await requestFavoriteFolders();state.orgFolders=folders;if(!silent)showToast(`已刷新 ${folders.length} 个收藏夹`,'ok');}catch(err){if(!silent)showToast(`读取收藏夹失败：${err?.message||err}`,'err');}
}
async function promptAndCreateFolderQuick(defaultName=''){if(state.orgBusy)return'';scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return'';}
const suggestion=String(defaultName||'').trim()||'新建收藏夹';const input=W.prompt('请输入新收藏夹名称：',suggestion);if(input===null)return'';const name=input.trim();if(!name){showToast('收藏夹名称不能为空','warn');return'';}
const existing=state.orgFolders.find((f)=>String(f.name||'').trim()===name);if(existing){showToast(`已存在同名收藏夹「${name}」，已自动为你选中`,'ok');return String(existing.id);}
state.orgBusy=true;try{setStatus(`正在新建收藏夹「${name}」...`);const created=await createFavoriteFolder(name);const fid=String(created.id);state.orgFolders.unshift({id:created.id,name,characterCnt:0});state.folderMgrMembers.set(fid,[]);setStatus(`已新建收藏夹「${name}」并自动选中`,'ok');showToast(`已新建收藏夹「${name}」`,'ok');return fid;}catch(err){setStatus(`新建收藏夹失败：${err?.message||err}`,'err');
showToast(`新建收藏夹失败：${err?.message||err}`,'err');return'';}finally{state.orgBusy=false;syncBackgroundRunningUI();}
}
async function promptCreateFolderAndAddCards({defaultName='',cards=[],promptTitle='',ensureFollow=false,onDone=null,}={}){if(state.orgBusy||state.orphanScanning)return'';scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return'';}
const targets=Array.isArray(cards)?cards.filter((c)=>c&&c.id):[];if(!targets.length){return promptAndCreateFolderQuick(defaultName);}
const suggestion=String(defaultName||'').trim()||'新建收藏夹';const tip=promptTitle
||`新建收藏夹并一键归入已选的 ${targets.length} 张角色卡（如已存在同名收藏夹则直接归入，可修改名称）：`;const input=W.prompt(tip,suggestion);if(input===null)return'';const folderName=input.trim();if(!folderName){showToast('收藏夹名称不能为空','warn');return'';}
state.orgBusy=true;renderAll();try{if(!state.orgFolders.length){try{state.orgFolders=await requestFavoriteFolders();}catch(_){}
}
let existing=state.orgFolders.find((f)=>String(f.name||'').trim()===folderName);let folderId=existing?String(existing.id):'';let createdNew=false;if(!folderId){setStatus(`正在新建收藏夹「${folderName}」...`);const created=await createFavoriteFolder(folderName);folderId=String(created.id);state.orgFolders.unshift({id:created.id,name:folderName,characterCnt:0});
state.folderMgrMembers.set(folderId,[]);createdNew=true;}
let followOk=0;let followFail=0;const readyIds=[];if(ensureFollow){for(let i=0;i<targets.length;i++ ){const c=targets[i];const alreadyFav=('isFollowed'in c)?Boolean(c.isFollowed):Boolean(c.favoriteKnown&&c.isFav);if(alreadyFav){readyIds.push(c.id);continue;}
setStatus(`正在收藏 (${i+1}/${targets.length})：${getRoleDisplayName(c)}`);setProgress('收藏角色',Math.round(((i+1)/targets.length)*50));try{await requestFollowCharacter(c.id,true);syncRoleFavoriteEverywhere(c.id,true);followOk++ ;readyIds.push(c.id);}catch(err){followFail++ ;if(classifyDetailError(err)==='ratelimit'){setStatus('请求较快，等待 6 秒后继续...','warn');await sleep(6000);}
}
await jitterSleep(650,1050);}
}else{targets.forEach((c)=>readyIds.push(c.id));}
if(!readyIds.length){showToast('没有可归入收藏夹的角色','warn');return folderId;}
setStatus(`正在将 ${readyIds.length} 张卡一键归入「${folderName}」...`);const res=await addCharsToFolderBatch(
folderId,readyIds,(done,total)=>setProgress(`一键归入「${folderName}」(${done}/${total})`,Math.round((done/total)*100))
);await refreshOrgFolders(true);await saveCacheNow();if(typeof onDone==='function')onDone({folderId,folderName,createdNew,res,followOk,followFail,targets});const actionLabel=createdNew?`已新建「${folderName}」并归入`:`已归入同名收藏夹「${folderName}」`;
const summary=`${actionLabel} ${res.added} 张${res.skipped?`，夹内已有跳过 ${res.skipped} 张`:''}${followOk?`，新收藏 ${followOk} 张`:''}${res.failed||followFail?`，失败 ${res.failed+followFail} 张`:''}`;setProgress('一键归入完成',100);setStatus(summary,(res.failed||followFail)?'warn':'ok');showToast(summary,(res.failed||followFail)?'warn':'ok');return folderId;}catch(err){
setStatus(`新建并归入失败：${err?.message||err}`,'err');showToast(`新建并归入失败：${err?.message||err}`,'err');return'';}finally{state.orgBusy=false;renderAll();}
}
async function scanAuthorsForOrganize(){if(state.orgBusy)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.orgBusy=true;renderAll();try{setStatus('正在拉取已收藏列表与收藏夹...');setProgress('扫描作者列表',10);const[favRows,folders]=await Promise.all([
fetchSessionList('true','收藏列表'),requestFavoriteFolders(),]);state.orgFolders=folders;const knownMap=new Map(state.roles.map((r)=> [r.id,r]));let targetChars=favRows.map((r)=> {const known=knownMap.get(r.id);return known?mergeRoleItem(known,r):r;});if(!targetChars.length){state.orgAuthorGroups=[];state.orgSelectedAuthorKey='';state.orgPickSelectedCardIds.clear();
const msg='没有已收藏的角色卡';setStatus(msg,'ok');showToast(msg,'ok');return;}
const needDetail=targetChars.filter((c)=> !c.authorId);for(let i=0;i<needDetail.length;i++ ){const c=needDetail[i];setStatus(`补全卡作者信息 (${i+1}/${needDetail.length})：${c.name}`);setProgress('识别作者 UID',50+Math.round(((i+1)/needDetail.length)*35));try{const data=await apiRequest(`/api/characters/get?id=${encodeURIComponent(c.id)}`);const d=data?.data||data?.character||data;
const auth=extractAuthorInfo(d);if(auth.authorId)c.authorId=auth.authorId;if(auth.authorName&&auth.authorName!==c.name)c.authorName=auth.authorName;const tags=extractTagsFromAny(d);if(tags.length)c.tags=extractTagsFromAny({tags:[...(c.tags|| []),...tags]});c.linkStatus='active';c.detailScanned=true;const globalHit=knownMap.get(c.id);if(globalHit){
if(c.authorId)globalHit.authorId=c.authorId;if(c.authorName)globalHit.authorName=c.authorName;}
}catch(_){}
await sleep(140);}
const missingAuthorIds=[...new Set(targetChars.filter((c)=>c.authorId&& !c.authorName).map((c)=>c.authorId))];for(let i=0;i<missingAuthorIds.length;i++ ){const aid=missingAuthorIds[i];setStatus(`查询作者昵称 (${i+1}/${missingAuthorIds.length})...`);setProgress('查询作者名称',85+Math.round(((i+1)/Math.max(1,missingAuthorIds.length))*15));const name=await resolveAuthorName(aid);if(name){
targetChars.forEach((c)=> {if(c.authorId===aid&& !c.authorName)c.authorName=name;});state.roles.forEach((r)=> {if(r.authorId===aid&& !r.authorName)r.authorName=name;});}
await sleep(100);}
const groupMap=new Map();for(const c of targetChars){const key=c.authorId?c.authorId:'__unknown__';if(!groupMap.has(key)){groupMap.set(key,{key,authorId:c.authorId||'',authorName:c.authorName|| (c.authorId?`未命名作者`:'无法获取作者'),isDupName:false,chars:[],});}
const g=groupMap.get(key);if(c.authorName&& (g.authorName==='未命名作者'||g.authorName==='无法获取作者')){g.authorName=c.authorName;}
g.chars.push(c);}
const nameCount=new Map();for(const g of groupMap.values()){if(!g.authorId)continue;nameCount.set(g.authorName,(nameCount.get(g.authorName)||0)+1);}
for(const g of groupMap.values()){g.isDupName=Boolean(g.authorId&& (nameCount.get(g.authorName)||0)>1);}
const sortedGroups=[...groupMap.values()].sort((a,b)=>b.chars.length-a.chars.length);state.orgAuthorGroups=sortedGroups;if(!sortedGroups.some((g)=>g.key===state.orgSelectedAuthorKey)){state.orgSelectedAuthorKey='';state.orgPickSelectedCardIds.clear();}else{const activeGroup=sortedGroups.find((g)=>g.key===state.orgSelectedAuthorKey);
state.orgPickSelectedCardIds=new Set((activeGroup?.chars|| []).map((c)=>c.id));}
await saveCacheNow();const dupAuthorGroups=sortedGroups.filter((g)=>g.isDupName).length;setProgress('扫描作者完成',100);setStatus(
`已识别 ${sortedGroups.length} 位作者（按 UID 独立区分${dupAuthorGroups?`，其中发现 ${dupAuthorGroups} 个同名作者组`:''}），共 ${targetChars.length} 张卡`,'ok'
);showToast(`扫描完成：共 ${sortedGroups.length} 位作者`,'ok');}catch(err){setStatus(`扫描作者失败：${err?.message||err}`,'err');showToast(`扫描作者失败：${err?.message||err}`,'err');}finally{state.orgBusy=false;renderAll();}
}
async function executePickAuthorAddToFolder(){if(state.orgBusy)return;const group=state.orgAuthorGroups.find((g)=>g.key===state.orgSelectedAuthorKey);if(!group){showToast('请先选择一位作者','warn');return;}
const selectedCards=group.chars.filter((c)=>state.orgPickSelectedCardIds.has(c.id));if(!selectedCards.length){showToast('请至少勾选 1 张要加入收藏夹的角色卡','warn');return;}
const folderId=state.orgPickTargetFolderId;if(!folderId){showToast('请先选择要加入的已有收藏夹','warn');return;}
const f=state.orgFolders.find((x)=>String(x.id)===String(folderId));const folderName=f?f.name:`收藏夹 ${folderId}`;const uidTip=group.authorId?` [UID:${group.authorId.slice(0,8)}]`:'';const ok=W.confirm(
`确认将作者「${getAuthorDisplayName(group.authorId,group.authorName)}」${uidTip} 的 ${selectedCards.length} 张角色卡加入收藏夹「${folderName}」吗？`
);if(!ok)return;state.orgBusy=true;renderAll();try{setStatus(`正在将 ${selectedCards.length} 张卡加入「${folderName}」...`);const res=await addCharsToFolderBatch(
folderId,selectedCards.map((c)=>c.id),(done,total)=>setProgress(`加入收藏夹进度 (${done}/${total})`,Math.round((done/total)*100))
);await refreshOrgFolders(true);const summary=`已加入「${folderName}」：新增 ${res.added} 张${res.skipped?`，已在收藏夹内跳过 ${res.skipped} 张`:''}${res.failed?`，失败 ${res.failed} 张`:''}`;setStatus(summary,res.failed?'warn':'ok');showToast(summary,res.failed?'warn':'ok');}catch(err){setStatus(`加入收藏夹失败：${err?.message||err}`,'err');showToast(`加入收藏夹失败：${err?.message||err}`,'err');}finally{
state.orgBusy=false;renderAll();}
}
function extractAuthorUidFromInput(raw){const s=String(raw||'').trim();if(!s)return'';const m=s.match(/[?&](?:id|userId|creatorId)=([0-9a-f-]{8,})/i);if(m&&m[1])return m[1].trim();if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s))return s;return'';}
async function requestFollowedAuthorsList(onProgress=null){const authorMap=new Map();const seenSigs=new Set();const pageSize=20;let apiTotal=null;for(let page=1;page<=200;page++ ){const env=await apiRequest(`/api/users/follows/list?pageNum=${page}&pageSize=${pageSize}&type=1`,'GET',null,undefined,true);const rows=extractRowsFromPayload(env).filter((r)=>r&& (r.userId||r.id));
const meta=readPaginationMeta(env);if(meta.total!=null)apiTotal=meta.total;if(!rows.length)break;const sig=rows.map((r)=>String(r.userId||r.id)).join('|');if(sig&&seenSigs.has(sig))break;if(sig)seenSigs.add(sig);const before=authorMap.size;for(const r of rows){const uid=String(r.userId||r.id||'').trim();if(!uid||authorMap.has(uid))continue;
const username=String(r.username||r.nickname||r.name||'').trim();const avatarUrl=String(r.avatarUrl||r.avatar||'').trim();const followedAt=String(r.followedAt||'').trim();authorMap.set(uid,{userId:uid,username,avatarUrl,followedAt,isManualLookup:false});if(username&& !isGenericAuthorName(username)){state.authorCache.set(uid,username);
if(state.authorOrigNameMap.get(uid)!==username){state.authorOrigNameMap.set(uid,username);}
}
}
if(typeof onProgress==='function'){onProgress(authorMap.size,apiTotal,page);}
if(authorMap.size===before)break;if(!payloadHasMore(env,rows,page,pageSize,authorMap.size))break;await sleep(75);}
return[...authorMap.values()];}
async function fetchAuthorProfileMeta(uid){const key=String(uid||'').trim();if(!key)return{userId:'',username:'',avatarUrl:''};try{const d=await apiRequest(`/api/users/profiles?userId=${encodeURIComponent(key)}`);const prof=d?.data||d?.profile||d|| {};const username=String(prof?.username||prof?.nickname||prof?.nickName||prof?.name||prof?.displayName||'').trim();
const avatarUrl=String(prof?.avatarUrl||prof?.avatar||prof?.profileImage||prof?.headImg||'').trim();if(username&& !isGenericAuthorName(username)){state.authorCache.set(key,username);if(state.authorOrigNameMap.get(key)!==username)state.authorOrigNameMap.set(key,username);}
return{userId:key,username,avatarUrl};}catch(_){return{userId:key,username:state.authorCache.get(key)||'',avatarUrl:''};}
}
async function syncFollowedAuthorsList(silent=false){if(state.followListLoading)return false;scanStoredAuth();if(!authToken){if(!silent)showToast('未检测到登录凭证，请先确认已登录','err');return false;}
state.followListLoading=true;syncBackgroundRunningUI();if(state.view==='follow')renderControls();try{setProgress('同步关注列表',10);setStatus('正在同步关注作者列表...');const fetched=await requestFollowedAuthorsList((count,total,page)=> {const pct=total&&total>0
?Math.min(95,Math.max(12,Math.round((count/total)*95)))
:Math.min(92,12+page*12);setProgress('同步关注列表',pct);setStatus(`正在同步关注作者列表（已获取 ${count}${total?`/${total}`:''} 位）...`);});const fetchedIds=new Set(fetched.map((a)=>a.userId));const manualKept=(state.followAuthors|| []).filter((a)=>a&&a.isManualLookup&& !fetchedIds.has(a.userId));state.followAuthors=[...manualKept,...fetched];state.followLoadedOnce=true;await saveCacheNow();
setProgress('同步完成',100);if(!silent){const msg=`已同步 ${fetched.length} 位关注作者`;setStatus(msg,'ok');showToast(msg,'ok');}
return true;}catch(err){if(!silent){setStatus(`同步关注列表失败：${err?.message||err}`,'err');showToast(`同步关注列表失败：${err?.message||err}`,'err');}
return false;}finally{state.followListLoading=false;syncBackgroundRunningUI();if(state.view==='follow'||state.view==='home')renderAll();}
}
function buildFollowKnownRoleMaps(extraFavSet=null,extraChatMap=null){const knownMap=new Map(state.roles.map((r)=> [r.id,r]));return{knownMap,extraFavSet,extraChatMap};}
async function refreshFollowAuthorCards(author,options={}){const uid=String(author?.userId||'').trim();if(!uid)return{ok:false,count:0,newIds:[]};if(state.followRefreshingIds.has(uid))return{ok:false,count:0,newIds:[]};scanStoredAuth();if(!authToken){if(!options.silent)showToast('未检测到登录凭证，请先确认已登录','err');return{ok:false,count:0,newIds:[]};}
state.followRefreshingIds.add(uid);syncBackgroundRunningUI();if(state.view==='follow'&& !options.batchMode)renderMainList();try{let favSet=options.favSet||null;let chatMap=options.chatMap||null;if(!favSet&&state.roles.length===0){try{const[favList,chatList]=await Promise.all([
fetchSessionList('true','收藏列表'),fetchSessionList('false','聊过列表'),]);favSet=new Set(favList.map((x)=>x.id));chatMap=new Map(chatList.map((x)=> [x.id,x]));}catch(_){}
}
const rawCards=await requestCreatorPublicCards(uid);const{knownMap}=buildFollowKnownRoleMaps(favSet,chatMap);const authorLabel=String(author.username||state.authorCache.get(uid)||'').trim();const cards=rawCards.map((raw)=> {const norm=normalizeRoleItem(raw,{ignoreFavoriteState:true});if(!norm)return null;norm.authorId=norm.authorId||uid;
if(!norm.authorName&&authorLabel)norm.authorName=authorLabel;const known=knownMap.get(norm.id);const chatHit=chatMap?chatMap.get(norm.id):null;if(known){norm.isFav=Boolean(known.isFav);norm.favoriteKnown=Boolean(known.favoriteKnown||favSet);if(known.lastSessionId)norm.lastSessionId=known.lastSessionId;norm.hasChatHistory=Boolean(known.hasChatHistory||known.lastSessionId);
if(known.shareCode&& !norm.shareCode)norm.shareCode=known.shareCode;if(known.tags?.length)norm.tags=extractTagsFromAny({tags:[...norm.tags,...known.tags]});}
if(favSet){norm.isFav=favSet.has(norm.id);norm.favoriteKnown=true;}else if(!known&&state.roles.length>0){norm.isFav=false;norm.favoriteKnown=true;}
if(chatHit){norm.hasChatHistory=true;if(chatHit.lastSessionId)norm.lastSessionId=chatHit.lastSessionId;}
if(norm.visibility==='未知')norm.visibility='公开';norm.linkStatus='active';return norm;}).filter(Boolean);if(!author.username&&cards[0]?.authorName){author.username=cards[0].authorName;}
const prevKnownArr=state.followKnownIdsMap.get(uid);let newlyFoundIds=[];if(Array.isArray(prevKnownArr)&&prevKnownArr.length>0){const prevKnownSet=new Set(prevKnownArr);newlyFoundIds=cards.filter((c)=> !prevKnownSet.has(c.id)).map((c)=>c.id);const mergedKnown=new Set([...prevKnownArr,...cards.map((c)=>c.id)]);state.followKnownIdsMap.set(uid,[...mergedKnown]);}else{
state.followKnownIdsMap.set(uid,cards.map((c)=>c.id));}
state.followCardsMap.set(uid,cards);if(newlyFoundIds.length){if(state.followExpandedIds.has(uid)){const prevOrder=state.followSessionNewOrderMap.get(uid)||new Set();newlyFoundIds.forEach((id)=>prevOrder.add(id));state.followSessionNewOrderMap.set(uid,prevOrder);markRolesAsNew(newlyFoundIds,6500);}else{const prevNew=state.followNewIdsMap.get(uid)|| [];
const mergedNew=[...new Set([...newlyFoundIds,...prevNew])];state.followNewIdsMap.set(uid,mergedNew);}
}
scheduleSaveCache();if(!options.batchMode&& !options.silent){const dispName=getAuthorDisplayName(uid,author.username);const tip=newlyFoundIds.length
?`「${dispName}」发现 ${newlyFoundIds.length} 张上新（共 ${cards.length} 张）`
:`「${dispName}」已刷新，共 ${cards.length} 张公开作品`;setStatus(tip,'ok');showToast(tip,'ok');}
return{ok:true,count:cards.length,newIds:newlyFoundIds};}catch(err){if(!options.batchMode&& !options.silent){setStatus(`刷新失败：${err?.message||err}`,'err');showToast(`刷新失败：${err?.message||err}`,'err');}
return{ok:false,count:0,newIds:[],err};}finally{state.followRefreshingIds.delete(uid);syncBackgroundRunningUI();if(state.view==='follow'&& !options.batchMode)renderAll();}
}
async function batchRefreshFollowAuthors(targets,label='作者上新',silentEmpty=false){if(state.followBatchRefreshing||state.followGreetRunning)return;const list=Array.isArray(targets)?targets.filter((a)=>a&&a.userId):[];if(!list.length){if(!silentEmpty)showToast('没有可刷新的作者','warn');return;}
scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.followBatchRefreshing=true;state.followBatchStopRequested=false;syncBackgroundRunningUI();if(state.view==='follow')renderControls();let done=0;let totalNewCards=0;let newAuthorsN=0;let failN=0;let lastRender=0;try{let favSet=null;let chatMap=null;if(state.roles.length===0){setStatus('正在同步收藏与聊天状态...');try{const[favList,chatList]=await Promise.all([
fetchSessionList('true','收藏列表'),fetchSessionList('false','聊过列表'),]);favSet=new Set(favList.map((x)=>x.id));chatMap=new Map(chatList.map((x)=> [x.id,x]));}catch(_){}
}
const total=list.length;for(let i=0;i<total;i++ ){if(state.followBatchStopRequested)break;const author=list[i];const disp=getAuthorDisplayName(author.userId,author.username);setProgress(`检测${label} (${i+1}/${total})`,Math.round(((i+1)/total)*100));setStatus(`正在检测 (${i+1}/${total})：${disp}`);
const res=await refreshFollowAuthorCards(author,{batchMode:true,silent:true,favSet,chatMap});if(res.ok){if(res.newIds.length){newAuthorsN++ ;totalNewCards+=res.newIds.length;}
}else{failN++ ;if(res.err&&classifyDetailError(res.err)==='ratelimit'){setStatus('请求较快，等待 5 秒后继续...','warn');await sleep(5000);}
}
done++ ;const now=Date.now();if(now-lastRender>360||done===total){lastRender=now;if(state.view==='follow')renderAll();}
if(i<total-1&& !state.followBatchStopRequested)await sleep(140);}
await saveCacheNow();setProgress(state.followBatchStopRequested?'已停止检测':'上新检测完成',100);const summary=totalNewCards>0
?`${state.followBatchStopRequested?'已停止':'检测完成'}：${newAuthorsN} 位作者共上新 ${totalNewCards} 张角色卡`
:`${state.followBatchStopRequested?'已停止':'检测完成'}：已刷新 ${done} 位作者，暂无新卡${failN?`（失败 ${failN}）`:''}`;setStatus(summary,totalNewCards?'ok':(failN?'warn':'ok'));showToast(summary,totalNewCards?'ok':(failN?'warn':'ok'));}finally{state.followBatchRefreshing=false;state.followBatchStopRequested=false;syncBackgroundRunningUI();if(state.view==='follow'||state.view==='home')renderAll();}
}
async function enterFollowViewAutoRun(){if(!state.followLoadedOnce){const ok=await syncFollowedAuthorsList(true);if(!ok&& !state.followAuthors.length)return;}
if(state.view!=='follow')return;const now=Date.now();if(state.followLastAutoRefreshAt&&now-state.followLastAutoRefreshAt<30000)return;const followedOnly=state.followAuthors.filter((a)=> !a.isManualLookup);const pinnedTargets=state.followAuthors.filter((a)=> !a.isManualLookup&&state.followPinnedIds.has(a.userId));if(pinnedTargets.length>0){state.followLastAutoRefreshAt=now;
void batchRefreshFollowAuthors(pinnedTargets,'置顶作者上新',true);}else if(followedOnly.length>0&&followedOnly.length<5){state.followLastAutoRefreshAt=now;void batchRefreshFollowAuthors(followedOnly,'关注作者上新',true);}
}
async function requestFollowAuthorApi(userId,follow=true){return safeApiWrite('/api/users/follow','POST',{userId:String(userId),operation:Boolean(follow),});}
function clearManualFollowLookups(specificUid=''){const target=String(specificUid||'').trim();const removed=[];state.followAuthors=state.followAuthors.filter((a)=> {if(!a|| !a.isManualLookup)return true;if(target&&a.userId!==target)return true;removed.push(a.userId);return false;});if(removed.length){removed.forEach((uid)=> {state.followExpandedIds.delete(uid);
state.followLinkOnlyExpandedIds.delete(uid);});}
return removed.length>0;}
async function followAuthorFromFollowView(author,btnEl=null){if(!author|| !author.userId)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
const uid=author.userId;const disp=getAuthorDisplayName(uid,author.username);if(btnEl){btnEl.disabled=true;btnEl.textContent='关注中...';}
try{await requestFollowAuthorApi(uid,true);author.isManualLookup=false;author.followedAt=new Date().toISOString();await saveCacheNow();setStatus(`已关注作者「${disp}」`,'ok');showToast(`已关注「${disp}」`,'ok');renderAll();}catch(err){setStatus(`关注失败：${err?.message||err}`,'err');showToast(`关注失败：${err?.message||err}`,'err');
if(btnEl){btnEl.disabled=false;btnEl.innerHTML=`${ico('plus')}<span>关注</span>`;}
}
}
async function lookupFollowAuthorByUid(uidOverride=''){const raw=String(uidOverride||state.followSearchQuery||'').trim();const uid=extractAuthorUidFromInput(raw)||raw;if(!uid||uid.length<6){showToast('请输入或粘贴有效的作者 UID（或作者主页链接）','warn');return;}
scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
clearManualFollowLookups();let author=state.followAuthors.find((a)=>a.userId===uid);setStatus(`正在拉取作者 UID：${uid.slice(0,12)}...`);if(!author){const prof=await fetchAuthorProfileMeta(uid);author={userId:uid,username:prof.username||'',avatarUrl:prof.avatarUrl||'',followedAt:'',isManualLookup:true,};state.followAuthors.unshift(author);
}else if(!author.avatarUrl|| !author.username){const prof=await fetchAuthorProfileMeta(uid);if(prof.username&& !author.username)author.username=prof.username;if(prof.avatarUrl&& !author.avatarUrl)author.avatarUrl=prof.avatarUrl;}
state.followExpandedIds.clear();state.followExpandedIds.add(uid);if(state.followSearchQuery&&extractAuthorUidFromInput(state.followSearchQuery)===uid){state.followSearchQuery=uid;}
renderAll();const res=await refreshFollowAuthorCards(author,{silent:false});if(res.ok&&res.count===0){const disp=getAuthorDisplayName(uid,author.username);showToast(`作者「${disp}」当前暂无公开角色卡`,'warn');}
if(state.view==='follow'){renderAll();if(listEl)listEl.scrollTop=0;}
}
function toggleFollowAuthorPin(uid){const id=String(uid||'').trim();if(!id)return;if(state.followPinnedIds.has(id)){state.followPinnedIds.delete(id);showToast('已取消置顶','ok');}else{state.followPinnedIds.add(id);showToast('已置顶，下次进入将自动刷新上新','ok');}
scheduleSaveCache();renderAll();}
function toggleFollowAuthorExpand(uid){const id=String(uid||'').trim();if(!id)return;const isClosing=state.followExpandedIds.has(id);const needFetch=!isClosing&& !state.followCardsMap.has(id);pinListAnchor('data-fw-au',id,needFetch);if(isClosing){state.followExpandedIds.delete(id);renderAll();return;}
state.followExpandedIds.clear();state.followExpandedIds.add(id);const unreadNew=state.followNewIdsMap.get(id);if(Array.isArray(unreadNew)&&unreadNew.length){const orderSet=state.followSessionNewOrderMap.get(id)||new Set();unreadNew.forEach((cid)=>orderSet.add(cid));state.followSessionNewOrderMap.set(id,orderSet);markRolesAsNew(unreadNew,6500);state.followNewIdsMap.delete(id);
scheduleSaveCache();}
renderAll();if(needFetch){const author=state.followAuthors.find((a)=>a.userId===id);if(author)void refreshFollowAuthorCards(author,{silent:true});}
}
function getSortedFollowAuthorsForView(){const q=String(state.followSearchQuery||'').trim().toLocaleLowerCase('zh-CN');const qUid=extractAuthorUidFromInput(state.followSearchQuery).toLocaleLowerCase('zh-CN');const list=state.followAuthors.filter((a)=> {if(!q)return true;const uidLow=String(a.userId||'').toLocaleLowerCase('zh-CN');if(qUid&&uidLow===qUid)return true;
const dispName=getAuthorDisplayName(a.userId,a.username);const authorHay=`${dispName} ${a.username||''} ${a.userId||''}`.toLocaleLowerCase('zh-CN');const terms=q.split(/[\s,，、]+/).filter(Boolean);const plainTerms=terms.filter((t)=> !t.startsWith('#')&& !t.startsWith('-#'));if(plainTerms.length&&terms.length===plainTerms.length&&plainTerms.every((t)=>authorHay.includes(t))){
return true;}
const cards=state.followCardsMap.get(a.userId)|| [];if(cards.some((c)=>matchesSearch(c,state.followSearchQuery)))return true;const linkOnlyCards=getFollowAuthorLinkOnlyCards(a.userId);return linkOnlyCards.some((c)=>matchesSearch(c,state.followSearchQuery));});list.sort((a,b)=> {const mA=a.isManualLookup?1:0;const mB=b.isManualLookup?1:0;if(mA!==mB)return mB-mA;
const pinA=state.followPinnedIds.has(a.userId)?1:0;const pinB=state.followPinnedIds.has(b.userId)?1:0;const newA=(state.followNewIdsMap.get(a.userId)?.length||0)>0?1:0;const newB=(state.followNewIdsMap.get(b.userId)?.length||0)>0?1:0;const rankA=(pinA?2:0)+newA+(pinA&&newA?1:0);const rankB=(pinB?2:0)+newB+(pinB&&newB?1:0);if(rankA!==rankB)return rankB-rankA;
const tA=parseDateTimestamp(a.followedAt);const tB=parseDateTimestamp(b.followedAt);if(tB!==tA)return tB-tA;return getAuthorDisplayName(a.userId,a.username).localeCompare(getAuthorDisplayName(b.userId,b.username),'zh-CN');});return list;}
function getFollowAuthorLinkOnlyCards(uid){const id=String(uid||'').trim();if(!id|| !state.roles.length)return[];const pubIds=new Set((state.followCardsMap.get(id)|| []).map((c)=>String(c?.id||'')));const out=[];const seen=new Set();for(const r of state.roles){if(!r|| !r.id)continue;if(String(r.authorId||'').trim()!==id)continue;if(r.visibility!=='仅链接')continue;
if(isRoleInvalid(r))continue;if(pubIds.has(r.id)||seen.has(r.id))continue;seen.add(r.id);out.push(r);}
return out;}
function findFollowRoleCard(auId,cardId){const cid=String(cardId||'');if(!cid)return null;const hit=(state.followCardsMap.get(auId)|| []).find((x)=>x.id===cid);if(hit)return hit;return state.roles.find((x)=>x.id===cid)||null;}
function getFollowExpandedVisibleCards(){const out=[];const seen=new Set();const authors=getSortedFollowAuthorsForView();for(const a of authors){if(!state.followExpandedIds.has(a.userId))continue;const cards=state.followCardsMap.get(a.userId)|| [];for(const c of cards){if(!c|| !c.id||seen.has(c.id))continue;seen.add(c.id);out.push(c);}
if(state.followLinkOnlyExpandedIds.has(a.userId)){for(const lc of getFollowAuthorLinkOnlyCards(a.userId)){if(!lc|| !lc.id||seen.has(lc.id))continue;seen.add(lc.id);out.push(lc);}
}
}
return out;}
function syncFollowRoleChatStatus(roleId,sessionId){const id=String(roleId||'');if(!id)return;const hit=state.roles.find((r)=>r.id===id);if(hit){hit.hasChatHistory=true;if(sessionId)hit.lastSessionId=sessionId;}
for(const arr of state.followCardsMap.values()){if(!Array.isArray(arr))continue;for(const c of arr){if(c.id===id){c.hasChatHistory=true;if(sessionId)c.lastSessionId=sessionId;}
}
}
scheduleSaveCache();}
async function sendSingleFollowCardGreet(card,btnEl=null){if(!card|| !card.id||state.followGreetRunning)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
const msg=String(state.silentMessage||'hi').trim()||'hi';const dispName=getRoleDisplayName(card);if(btnEl){btnEl.disabled=true;btnEl.textContent='...';}
try{setStatus(`正在向「${dispName}」静默发送「${msg.slice(0,20)}」...`);const newSid=await sendSilentMessage(card,msg);syncFollowRoleChatStatus(card.id,newSid||card.lastSessionId);state.followSelectedCardIds.delete(card.id);await saveCacheNow();setStatus(`已向「${dispName}」发送打招呼`,'ok');showToast(`已向「${dispName}」发送 Hi`,'ok');renderAll();}catch(err){const reason=String(err?.message||err);
setStatus(`发送失败：${reason}`,'err');showToast(`发送失败：${reason}`,'err');if(btnEl){btnEl.disabled=false;btnEl.innerHTML=`${ico('send')}<span>Hi</span>`;}
}
}
async function runFollowBatchGreet(){if(state.followGreetRunning||state.followBatchRefreshing)return;const msg=String(state.silentMessage||'hi').trim()||'hi';const allCardsMap=new Map();for(const arr of state.followCardsMap.values()){for(const c of arr|| []){if(c&&c.id&& !allCardsMap.has(c.id))allCardsMap.set(c.id,c);}
}
for(const r of state.roles){if(r&&r.id&& !allCardsMap.has(r.id))allCardsMap.set(r.id,r);}
const targets=[...state.followSelectedCardIds].map((id)=>allCardsMap.get(id)).filter(Boolean);if(!targets.length){showToast('请先展开作者作品并勾选要打招呼的角色','warn');return;}
const ok=W.confirm(
`即将使用 ${MUMU_MODEL.name} 模型（静默接口），向已勾选的 ${targets.length} 个角色发送：

「${msg.slice(0,120)}」

`+
`· 不会跳转页面，后台逐张静默发送
· 随机间隔 ${state.silentDelayMin}~${state.silentDelayMax} 秒
· 随时可点击停止

确认开始吗？`
);if(!ok)return;state.followGreetRunning=true;state.followGreetStopRequested=false;syncBackgroundRunningUI();renderAll();let success=0;let fail=0;let firstErr='';try{for(let i=0;i<targets.length;i++ ){if(state.followGreetStopRequested)break;const c=targets[i];const disp=getRoleDisplayName(c);
setProgress(`快捷打招呼 (${i+1}/${targets.length})`,Math.round(((i+1)/targets.length)*100));setStatus(`正在发送 (${i+1}/${targets.length})：${disp}`);try{const newSid=await sendSilentMessage(c,msg);syncFollowRoleChatStatus(c.id,newSid||c.lastSessionId);state.followSelectedCardIds.delete(c.id);success++ ;}catch(err){fail++ ;const reason=String(err?.message||err);
if(!firstErr)firstErr=`${disp}：${reason}`;if(i===0){setStatus(`首张发送失败，已自动停止：${reason}`,'err');showToast(`首张发送失败：${reason}`,'err');break;}
if(/429|频繁|限流/i.test(reason)){setStatus('请求较快，等待 8 秒后继续...','warn');await sleep(8000);}
}
renderMainList();if(i<targets.length-1&& !state.followGreetStopRequested){const minMs=Math.max(500,Math.round(Number(state.silentDelayMin)*1000));const maxMs=Math.max(minMs,Math.round(Number(state.silentDelayMax)*1000));await jitterSleep(minMs,maxMs);}
}
await saveCacheNow();const tip=`${state.followGreetStopRequested?'已停止':'批量打招呼完成'}：成功 ${success} 张，失败 ${fail} 张${firstErr?`（${firstErr}）`:''}`;setStatus(tip,fail?'warn':'ok');showToast(tip,fail?'warn':'ok');}finally{state.followGreetRunning=false;state.followGreetStopRequested=false;syncBackgroundRunningUI();renderAll();}
}
async function openFollowAuthorFavModal(author){if(!author|| !author.userId)return;const uid=author.userId;if(!state.followCardsMap.has(uid)){const res=await refreshFollowAuthorCards(author,{silent:true});if(!res.ok){showToast('读取该作者作品失败，请稍后重试','err');return;}
}
const pubCards=state.followCardsMap.get(uid)|| [];const linkOnlyCards=getFollowAuthorLinkOnlyCards(uid);const mergedMap=new Map();for(const c of[...pubCards,...linkOnlyCards]){if(c&&c.id&& !mergedMap.has(c.id))mergedMap.set(c.id,c);}
const cards=[...mergedMap.values()];if(!cards.length){showToast('该作者暂无可收藏的角色卡','warn');return;}
const dispAuthor=getAuthorDisplayName(uid,author.username);void openPageAuthorFolderModal(`uid:${uid}`,author.username||dispAuthor,cards,{source:'follow',authorId:uid});}
function extractRoleIdFromInput(raw){const s=String(raw||'').trim();if(!s)return'';const m=s.match(/[?&](?:roleId|characterId|id)=([0-9a-f-]{8,})/i);if(m&&m[1])return m[1].trim();if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s))return s;return'';}
function getSingleSearchMatches(){const q=String(state.orgSingleQuery||'').trim();const directId=extractRoleIdFromInput(q);const map=new Map();for(const r of state.orgSingleRemoteResults){if(!q|| (directId&&r.id===directId)||matchesSearch(r,q)){map.set(r.id,r);}
}
if(q){for(const r of state.roles){if(matchesSearch(r,q)&& !map.has(r.id))map.set(r.id,r);}
for(const r of state.pageRoles){if(matchesSearch(r,q)&& !map.has(r.id))map.set(r.id,r);}
}else{for(const r of state.roles.slice(0,30)){if(!map.has(r.id))map.set(r.id,r);}
}
return[...map.values()];}
async function lookupSingleCardByIdOrUrl(){const raw=String(state.orgSingleQuery||'').trim();const cid=extractRoleIdFromInput(raw);if(!cid){showToast('请输入关键词搜索，或粘贴角色链接 / 角色ID 进行查询','warn');return;}
if(state.orgBusy)return;state.orgBusy=true;renderAll();try{setStatus(`正在查询角色 ID：${cid.slice(0,12)}...`);const data=await apiRequest(`/api/characters/get?id=${encodeURIComponent(cid)}`);const d=data?.data||data?.character||data;const norm=normalizeRoleItem(d,{id:cid});if(!norm)throw new Error('未返回有效角色信息');if(!norm.authorName&&norm.authorId){
const an=await resolveAuthorName(norm.authorId);if(an)norm.authorName=an;}
norm.linkStatus='active';norm.detailScanned=true;state.orgSingleRemoteResults=[norm,...state.orgSingleRemoteResults.filter((x)=>x.id!==norm.id)];state.orgSingleSelectedIds.add(norm.id);if(!state.orgFolders.length)await refreshOrgFolders(true);setStatus(`已查到角色「${norm.name}」并自动勾选`,'ok');showToast(`已查到「${norm.name}」`,'ok');}catch(err){
setStatus(`角色查询失败：${err?.message||err}`,'err');showToast(`角色查询失败：${err?.message||err}`,'err');}finally{state.orgBusy=false;renderAll();}
}
async function executeSingleCardsAddToFolder(){if(state.orgBusy)return;const pool=getSingleSearchMatches();const targets=pool.filter((c)=>state.orgSingleSelectedIds.has(c.id));if(!targets.length){showToast('请先搜索并勾选至少 1 张角色卡','warn');return;}
const folderId=state.orgSingleTargetFolderId;if(!folderId){showToast('请先选择要加入的已有收藏夹','warn');return;}
const f=state.orgFolders.find((x)=>String(x.id)===String(folderId));const folderName=f?f.name:`收藏夹 ${folderId}`;const needFollow=targets.filter((c)=> !(c.favoriteKnown&&c.isFav));const ok=W.confirm(
`确认将选中的 ${targets.length} 个角色加入「${folderName}」吗？\n未收藏的 ${needFollow.length} 个将先自动收藏，收藏夹内已有的会自动跳过。`
);if(!ok)return;state.orgBusy=true;renderAll();try{let followOk=0;const readyIds=[];for(let i=0;i<targets.length;i++ ){const c=targets[i];if(c.favoriteKnown&&c.isFav){readyIds.push(c.id);continue;}
setStatus(`先收藏 (${i+1}/${targets.length})：${c.name}`);try{await requestFollowCharacter(c.id,true);c.isFav=true;c.favoriteKnown=true;const hit=state.roles.find((x)=>x.id===c.id);if(hit){hit.isFav=true;hit.favoriteKnown=true;}
followOk++ ;readyIds.push(c.id);}catch(_){}
await jitterSleep(600,1000);}
setStatus(`正在加入「${folderName}」...`);const res=await addCharsToFolderBatch(
folderId,readyIds,(done,total)=>setProgress(`加入收藏夹 (${done}/${total})`,Math.round((done/total)*100))
);await refreshOrgFolders(true);await saveCacheNow();const summary=`已加入「${folderName}」：新增 ${res.added} 张${res.skipped?`，收藏夹内已有跳过 ${res.skipped} 张`:''}${followOk?`，新收藏 ${followOk} 张`:''}`;setStatus(summary,res.failed?'warn':'ok');showToast(summary,res.failed?'warn':'ok');}catch(err){setStatus(`加入收藏夹失败：${err?.message||err}`,'err');showToast(`加入收藏夹失败：${err?.message||err}`,'err');
}finally{state.orgBusy=false;renderAll();}
}
async function loadFolderManagerData(){if(state.folderMgrLoading)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.folderMgrLoading=true;state.folderMgrLoadedOnce=true;renderFolderMgrListOnly();try{setStatus('正在读取收藏夹列表...');const folders=await requestFavoriteFolders();state.orgFolders=folders;state.folderMgrMembers=new Map();renderFolderMgrListOnly();let cursor=0;let done=0;const total=folders.length;const worker=async()=> {while(cursor<total){const f=folders[cursor++ ];
const fid=String(f.id);try{const rawItems=await requestFolderCharacterItems(f.id);const chars=rawItems.map((item)=> {const id=String(item?.characterId??item?.character?.id??item?.id??'').trim();const name=String(item?.characterName??item?.name??item?.character?.name??'未命名角色').trim()||'未命名角色';return id?{id,name}:null;}).filter(Boolean);state.folderMgrMembers.set(fid,chars);
}catch(e){state.folderMgrMembers.set(fid,{error:String(e?.message||e)});}
done++ ;setProgress(`读取收藏夹内容 (${done}/${total})`,Math.round((done/Math.max(1,total))*100));renderFolderMgrListOnly();await sleep(60);}
};await Promise.all([worker(),worker(),worker()]);setStatus(`收藏夹读取完成：共 ${folders.length} 个收藏夹`,'ok');}catch(err){setStatus(`读取收藏夹失败：${err?.message||err}`,'err');showToast(`读取收藏夹失败：${err?.message||err}`,'err');}finally{state.folderMgrLoading=false;syncBackgroundRunningUI();renderFolderMgrListOnly();}
}
async function createFolderFromManager(){if(state.orgBusy)return;const name=String(state.folderMgrNewName||'').trim();if(!name){showToast('请先输入新收藏夹名称','warn');return;}
if(state.orgFolders.some((f)=>String(f.name||'').trim()===name)){showToast(`已存在同名收藏夹「${name}」`,'warn');return;}
state.orgBusy=true;try{setStatus(`正在新增收藏夹「${name}」...`);const created=await createFavoriteFolder(name);const newFolder={id:created.id,name,characterCnt:0};state.orgFolders.unshift(newFolder);state.folderMgrMembers.set(String(created.id),[]);state.folderMgrNewName='';const inputEl=listEl?.querySelector('#fm-new-name');if(inputEl)inputEl.value='';
setStatus(`已新增收藏夹「${name}」`,'ok');showToast(`已新增收藏夹「${name}」`,'ok');renderFolderMgrListOnly();}catch(err){setStatus(`新增收藏夹失败：${err?.message||err}`,'err');showToast(`新增失败：${err?.message||err}`,'err');}finally{state.orgBusy=false;syncBackgroundRunningUI();}
}
async function deleteFolderFromManager(folder){if(!folder||state.orgBusy)return;const fid=String(folder.id);const label=String(folder.name||`收藏夹 ${fid}`);const members=state.folderMgrMembers.get(fid);const count=Array.isArray(members)?members.length:(folder.characterCnt??null);if(!W.confirm(
`确认删除收藏夹「${label}」吗？${count!==null?`（内含 ${count} 个角色）`:''}\n仅删除收藏夹分组，不会取消角色收藏；删除后无法恢复。`
))return;if(!W.confirm(`再次确认：删除收藏夹「${label}」？`))return;state.orgBusy=true;try{setStatus(`正在删除收藏夹「${label}」...`);await deleteFavoriteFolderApi(folder.id);state.orgFolders=state.orgFolders.filter((f)=>String(f.id)!==fid);state.folderMgrMembers.delete(fid);state.folderMgrExpanded.delete(fid);state.folderMgrSelectedIds.delete(fid);setStatus(`已删除收藏夹「${label}」（角色收藏未受影响）`,'ok');
showToast(`已删除收藏夹「${label}」`,'ok');renderFolderMgrListOnly();}catch(err){setStatus(`删除收藏夹失败：${err?.message||err}`,'err');showToast(`删除失败：${err?.message||err}`,'err');}finally{state.orgBusy=false;syncBackgroundRunningUI();}
}
async function batchDeleteSelectedFolders(){if(state.orgBusy||state.folderMgrLoading)return;const targets=(state.orgFolders|| []).filter((f)=>state.folderMgrSelectedIds.has(String(f.id)));if(!targets.length){showToast('请先勾选要删除的收藏夹','warn');return;}
const previewNames=targets.slice(0,6).map((f)=>`「${f.name||f.id}」`).join('、');const moreTip=targets.length>6?` 等共 ${targets.length} 个`:'';if(!W.confirm(
`确认批量删除已勾选的 ${targets.length} 个收藏夹吗？

${previewNames}${moreTip}

仅删除收藏夹分组，不会取消角色收藏；删除后无法恢复。`
))return;if(!W.confirm(`再次确认：永久删除这 ${targets.length} 个收藏夹？`))return;state.orgBusy=true;renderFolderMgrListOnly();let okN=0;let failN=0;try{for(let i=0;i<targets.length;i++ ){const f=targets[i];const fid=String(f.id);const label=String(f.name||fid);setProgress(`批量删除收藏夹 (${i+1}/${targets.length})`,Math.round(((i+1)/targets.length)*100));
setStatus(`正在删除 (${i+1}/${targets.length})：「${label}」...`);try{await deleteFavoriteFolderApi(f.id);state.orgFolders=state.orgFolders.filter((x)=>String(x.id)!==fid);state.folderMgrMembers.delete(fid);state.folderMgrExpanded.delete(fid);state.folderMgrSelectedIds.delete(fid);okN++ ;}catch(err){failN++ ;if(classifyDetailError(err)==='ratelimit'){
setStatus('请求较快，等待 5 秒后继续...','warn');await sleep(5000);}
}
renderFolderMgrListOnly();if(i<targets.length-1)await jitterSleep(320,620);}
const msg=`批量删除完成：成功 ${okN} 个${failN?`，失败 ${failN} 个`:''}（角色收藏未受影响）`;setProgress('批量删除完成',100);setStatus(msg,failN?'warn':'ok');showToast(msg,failN?'warn':'ok');}finally{state.orgBusy=false;syncBackgroundRunningUI();renderFolderMgrListOnly();}
}
async function removeCharFromFolderInManager(folder,charItem){if(!folder|| !charItem||state.orgBusy)return;const fid=String(folder.id);const cid=String(charItem.id);const folderLabel=String(folder.name||`收藏夹 ${fid}`);const charLabel=getRoleDisplayName(charItem);if(!W.confirm(`确认将「${charLabel}」从收藏夹「${folderLabel}」移出吗？\n\n仅移出该收藏夹，不会取消角色收藏。`))return;state.orgBusy=true;try{
setStatus(`正在将「${charLabel}」移出「${folderLabel}」...`);await removeCharFromFolderApi(folder.id,cid);const members=state.folderMgrMembers.get(fid);if(Array.isArray(members)){state.folderMgrMembers.set(fid,members.filter((x)=>String(x.id)!==cid));}
if(typeof folder.characterCnt==='number'&&folder.characterCnt>0){folder.characterCnt-=1;}
const msg=`已从「${folderLabel}」移出「${charLabel}」（保留角色收藏）`;setStatus(msg,'ok');showToast(msg,'ok');renderFolderMgrListOnly();}catch(err){setStatus(`移出失败：${err?.message||err}`,'err');showToast(`移出失败：${err?.message||err}`,'err');}finally{state.orgBusy=false;syncBackgroundRunningUI();}
}
async function scanOrphanRoles(){if(state.orphanScanning||state.orgBusy)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.orphanScanning=true;state.orphanScannedOnce=true;renderAll();try{setStatus('正在拉取已收藏列表与全部收藏夹...');setProgress('扫描不在收藏夹的角色',10);const[favRows,folders]=await Promise.all([
fetchSessionList('true','收藏列表'),requestFavoriteFolders(),]);state.orgFolders=folders;const inAnyFolder=new Set();let cursor=0;let done=0;const total=folders.length;const worker=async()=> {while(cursor<total){const f=folders[cursor++ ];try{const items=await requestFolderCharacterItems(f.id);items.forEach((c)=> {
const cid=String(c?.characterId??c?.character?.id??c?.id??'').trim();if(cid)inAnyFolder.add(cid);});}catch(_){}
done++ ;setProgress(`排查收藏夹 (${done}/${total})`,15+Math.round((done/Math.max(1,total))*60));setStatus(`排查收藏夹 (${done}/${total})：${f.name||f.id}`);await sleep(70);}
};if(total)await Promise.all([worker(),worker(),worker()]);const knownMap=new Map(state.roles.map((r)=> [r.id,r]));const rawOrphans=favRows
.filter((r)=> !inAnyFolder.has(r.id))
.map((r)=> {const known=knownMap.get(r.id);return known?mergeRoleItem(known,r):r;});const candidates=rawOrphans.filter((c)=> !isRoleRemovedOrDeleted(c));const needCheck=candidates.filter((c)=> !c.detailScanned||c.linkStatus==='unknown'|| !c.authorId);for(let i=0;i<needCheck.length;i++ ){const c=needCheck[i];
setProgress(`核对状态与信息 (${i+1}/${needCheck.length})`,75+Math.round(((i+1)/needCheck.length)*25));setStatus(`核对角色状态 (${i+1}/${needCheck.length})：${c.name}`);let retried=false;for(;;){try{const data=await apiRequest(`/api/characters/get?id=${encodeURIComponent(c.id)}`);const d=data?.data||data?.character||data;
const looksValid=Boolean(d&&typeof d==='object'&& !Array.isArray(d)&& (d.id||d.characterId||d.name||d.characterName||d.creatorId));const statusStr=String(d?.status??d?.state??'').toLowerCase();const explicitlyDeleted=d?.isDeleted===true||d?.deleted===true||d?.isAvailable===false||
/^(deleted|removed|offline|disabled|已删除|已下架)$/.test(statusStr);if(!looksValid||explicitlyDeleted){c.linkStatus='deleted';}else{c.linkStatus='active';const auth=extractAuthorInfo(d);if(auth.authorId)c.authorId=auth.authorId;if(auth.authorName&&auth.authorName!==c.name)c.authorName=auth.authorName;if(!c.authorName&&c.authorId){const an=await resolveAuthorName(c.authorId);
if(an)c.authorName=an;}
const tags=extractTagsFromAny(d);if(tags.length)c.tags=extractTagsFromAny({tags:[...(c.tags|| []),...tags]});}
c.detailScanned=true;const globalHit=knownMap.get(c.id);if(globalHit){globalHit.linkStatus=c.linkStatus;globalHit.detailScanned=true;if(c.authorId)globalHit.authorId=c.authorId;if(c.authorName)globalHit.authorName=c.authorName;if(c.tags?.length)globalHit.tags=c.tags;}
break;}catch(err){const kind=classifyDetailError(err);if(kind==='ratelimit'&& !retried){retried=true;setStatus('请求较快，等待 5 秒后继续核对...','warn');await sleep(5000);continue;}
if(kind==='expired'||kind==='deleted'){c.linkStatus=kind;c.detailScanned=true;const globalHit=knownMap.get(c.id);if(globalHit){globalHit.linkStatus=kind;globalHit.detailScanned=true;}
}
break;}
}
await sleep(120);}
const validOrphans=candidates.filter((c)=> !isRoleRemovedOrDeleted(c));const excludedRemovedN=Math.max(0,rawOrphans.length-validOrphans.length);state.orphanRoles=validOrphans;state.orphanSelectedIds=new Set();await saveCacheNow();setProgress('扫描完成',100);const excludedTip=excludedRemovedN?`（已自动排除 ${excludedRemovedN} 张已删/下架）`:'';const summary=validOrphans.length
?`扫描完成：共发现 ${validOrphans.length} 张不在任何收藏夹里的已收藏卡${excludedTip}`
:`所有可加入收藏夹的角色都已在收藏夹中${excludedTip}。`;setStatus(summary,'ok');showToast(summary,'ok');}catch(err){setStatus(`扫描失败：${err?.message||err}`,'err');showToast(`扫描失败：${err?.message||err}`,'err');}finally{state.orphanScanning=false;renderAll();}
}
async function executeOrphanAddToFolder(){if(state.orgBusy||state.orphanScanning)return;const targets=state.orphanRoles.filter((c)=> !isRoleRemovedOrDeleted(c)&&state.orphanSelectedIds.has(c.id));if(!targets.length){showToast('请先勾选要加入收藏夹的角色卡','warn');return;}
const folderId=state.orphanTargetFolderId;if(!folderId){showToast('请先选择要加入的已有收藏夹','warn');return;}
const f=state.orgFolders.find((x)=>String(x.id)===String(folderId));const folderName=f?f.name:`收藏夹 ${folderId}`;if(!W.confirm(`确认将选中的 ${targets.length} 个角色加入「${folderName}」吗？`))return;state.orgBusy=true;renderAll();try{setStatus(`正在将 ${targets.length} 张卡加入「${folderName}」...`);const res=await addCharsToFolderBatch(
folderId,targets.map((c)=>c.id),(done,total)=>setProgress(`加入收藏夹进度 (${done}/${total})`,Math.round((done/total)*100))
);if(res.added+res.skipped>0){const movedIds=new Set(targets.map((c)=>c.id));state.orphanRoles=state.orphanRoles.filter((c)=> !movedIds.has(c.id));movedIds.forEach((id)=>state.orphanSelectedIds.delete(id));}
await refreshOrgFolders(true);const summary=`已加入「${folderName}」：新增 ${res.added} 张${res.skipped?`，收藏夹内已有跳过 ${res.skipped} 张`:''}${res.failed?`，失败 ${res.failed} 张`:''}`;setStatus(summary,res.failed?'warn':'ok');showToast(summary,res.failed?'warn':'ok');}catch(err){setStatus(`加入收藏夹失败：${err?.message||err}`,'err');showToast(`加入收藏夹失败：${err?.message||err}`,'err');}finally{
state.orgBusy=false;renderAll();}
}
function jumpToAuthorUidLookup(authorId,autoCopy=true){const uid=String(authorId||'').trim();if(!uid)return;if(autoCopy){void copyToClipboard(uid).then((ok)=> {showToast(ok?'已复制作者 UID 并跳转至「快捷追更」':'正在跳转至「快捷追更」...','ok');});}
dismissNameSyncGuidePopover(true);state.view='follow';state.followSearchQuery=uid;renderAll();void lookupFollowAuthorByUid(uid);}
function parseDialogPagePayload(envelope){const rows=extractRowsFromPayload(envelope).filter((r)=>r&&typeof r==='object');const containers=[
envelope,envelope?.data,envelope?.result,envelope?.pagination,envelope?.data?.pagination,envelope?.page,envelope?.data?.page,].filter((c)=>c&&typeof c==='object'&& !Array.isArray(c));let total=null;for(const c of containers){for(const k of['total','totalCount','count','totalElements','totalRecords','totalSize']){if(c[k]==null||c[k]==='')continue;const n=Number(c[k]);
if(Number.isFinite(n)&&n>=0){total=n;break;}
}
if(total!=null)break;}
let totalPages=null;for(const c of containers){for(const k of['totalPages','pageCount','pages','totalPage']){if(c[k]==null||c[k]==='')continue;const n=Number(c[k]);if(Number.isFinite(n)&&n>0){totalPages=n;break;}
}
if(totalPages!=null)break;}
let explicitHasNext=null;for(const c of containers){for(const k of['hasNext','hasMore','has_next','has_more']){if(typeof c[k]==='boolean'){explicitHasNext=c[k];break;}
}
if(explicitHasNext!==null)break;}
return{rows,total:total!=null?total:rows.length,hasTotal:total!=null,totalPages,explicitHasNext,raw:envelope,};}
async function requestDialogPage(characterId,sessionId,pageNum=1,pageSize=50){const path=`/api/dialogs/query?sessionId=${encodeURIComponent(String(sessionId))}&pageNum=${pageNum}&pageSize=${pageSize}&characterId=${encodeURIComponent(String(characterId))}`;const envelope=await apiRequest(path,'GET',null,undefined,true);return parseDialogPagePayload(envelope);}
function getArchiveRecordId(archive){const raw=archive?.archiveId??archive?.id??'';const str=String(raw).trim();if(!str)return null;return /^\d+$/.test(str)?Number(str):str;}
async function requestArchiveExportDialogPage(archiveId,pageNum=1,pageSize=80){const path=`/api/sessions/export/query_dialogs?archiveId=${encodeURIComponent(String(archiveId))}&pageNum=${pageNum}&pageSize=${pageSize}`;const envelope=await apiRequest(path,'GET',null,undefined,true);return parseDialogPagePayload(envelope);}
async function loadArchiveApi(characterId,archiveId){const idVal=/^\d+$/.test(String(archiveId))?Number(archiveId):String(archiveId);return safeApiWrite('/api/sessions/load','POST',{characterId:String(characterId),archiveId:idVal,});}
async function loadArchiveAndOpen(role,archiveIdx){const archList=state.archiveMap.get(role.id);const arch=Array.isArray(archList)?archList[archiveIdx]:null;if(!arch)return;const aid=getArchiveRecordId(arch);if(aid==null){showToast('未识别到该存档的 archiveId，请先点击「刷新」再试','warn');return;}
const label=getArchiveDisplayTitle(arch,archiveIdx);const timeStr=formatDateTimeShort(arch?.createdAt||arch?.updatedAt||'');const ok=W.confirm(
`确认调用官方载入接口，将「${role.name}」的存档「${label}」（${timeStr}）设为当前对话并打开吗？\n\n`+
`· 等同于在 Mufy 网页里点击该存档的「载入」\n`+
`· 如果当前主对话有未保存的新剧情，请先在网页存个档，避免被覆盖`
);if(!ok)return;let popup=null;try{popup=W.open('about:blank','_blank');}catch(_){}
try{setStatus(`正在通过官方接口载入「${role.name} · ${label}」...`);const res=await loadArchiveApi(role.id,aid);const newSid=realSessionId(
typeof res==='string'
?res
:(res?.sessionId||res?.data||res?.id||'')
);const targetUrl=newSid
?`${ORIGIN}/chat?roleId=${encodeURIComponent(String(role.id))}&sessionId=${encodeURIComponent(newSid)}`
:`${ORIGIN}/chat?roleId=${encodeURIComponent(String(role.id))}`;if(newSid){role.lastSessionId=newSid;role.hasChatHistory=true;arch.__resolvedSid=newSid;await saveCacheNow();}
if(popup&& !popup.closed){popup.location.href=targetUrl;}else{W.open(targetUrl,'_blank','noopener');}
addDiagLog('info',`官方载入存档成功: ${role.name} · ${label}`,`archiveId=${aid}, newSid=${newSid||'(none)'}`);setStatus(`已载入存档「${label}」并打开聊天页`,'ok');showToast(`已载入「${label}」`,'ok');renderAll();}catch(err){if(popup&& !popup.closed){try{popup.close();}catch(_){}
}
addDiagLog('error',`官方载入存档失败: archiveId=${aid}`,err?.message||String(err));setStatus(`载入存档失败：${err?.message||err}`,'err');showToast(`载入失败：${err?.message||err}`,'err');}
}
async function renameArchiveApi(archiveId,remark){const idVal=/^\d+$/.test(String(archiveId))?Number(archiveId):String(archiveId);return safeApiWrite('/api/sessions/archive','PUT',{archiveId:idVal,remark:String(remark??'').trim(),});}
async function deleteArchiveApi(archiveId){const idVal=/^\d+$/.test(String(archiveId))?Number(archiveId):String(archiveId);return safeApiWrite('/api/sessions/archive','DELETE',{archiveId:idVal,});}
async function renameArchiveFromView(role,archiveIdx){const archList=state.archiveMap.get(role.id);const arch=Array.isArray(archList)?archList[archiveIdx]:null;if(!arch)return;const aid=getArchiveRecordId(arch);if(aid==null){showToast('未识别到该存档的 archiveId，请先点击「刷新」再试','warn');return;}
const currentRemark=String(arch.remark||arch.name||'').trim();const input=W.prompt('请输入新的存档名称（备注）：',currentRemark);if(input===null)return;const nextRemark=input.trim();if(nextRemark===currentRemark)return;try{setStatus(`正在重命名存档为「${nextRemark||'默认时间'}」...`);await renameArchiveApi(aid,nextRemark);arch.remark=nextRemark;if('name'in arch)arch.name=nextRemark;await saveCacheNow();
const tip=nextRemark?`已将存档重命名为「${nextRemark}」`:'已清空存档备注（恢复默认时间显示）';setStatus(tip,'ok');showToast(tip,'ok');renderAll();}catch(err){addDiagLog('error',`重命名存档失败: archiveId=${aid}`,err?.message||String(err));setStatus(`重命名失败：${err?.message||err}`,'err');showToast(`重命名失败：${err?.message||err}`,'err');}
}
async function deleteArchiveFromView(role,archiveIdx){const archList=state.archiveMap.get(role.id);const arch=Array.isArray(archList)?archList[archiveIdx]:null;if(!arch)return;const aid=getArchiveRecordId(arch);if(aid==null){showToast('未识别到该存档的 archiveId，请先点击「刷新」再试','warn');return;}
const label=getArchiveDisplayTitle(arch,archiveIdx);const timeStr=formatDateTimeShort(arch?.createdAt||arch?.updatedAt||'');if(!W.confirm(
`确认删除角色「${role.name}」的存档「${label}」（${timeStr}）吗？\n\n· 仅删除这一条历史存档，不会影响角色收藏或其他存档\n· 删除后无法恢复`
))return;if(!W.confirm(`再次确认：永久删除存档「${label}」？`))return;try{setStatus(`正在删除存档「${label}」...`);await deleteArchiveApi(aid);archList.splice(archiveIdx,1);await saveCacheNow();setStatus(`已删除存档「${label}」`,'ok');showToast(`已删除存档「${label}」`,'ok');renderAll();}catch(err){addDiagLog('error',`删除存档失败: archiveId=${aid}`,err?.message||String(err));
setStatus(`删除存档失败：${err?.message||err}`,'err');showToast(`删除失败：${err?.message||err}`,'err');}
}
function parseDateTimestamp(raw){if(raw==null||raw==='')return 0;if(typeof raw==='number'){if(!Number.isFinite(raw)||raw<=0)return 0;return raw<1e12?raw*1000:raw;}
const s=String(raw).trim();if(!s)return 0;if(/^\d{10,13}$/.test(s)){const n=Number(s);return n<1e12?n*1000:n;}
const normalized=s.includes('T')?s:s.replace(/-/g,'/');const t=Date.parse(normalized);if(!Number.isNaN(t))return t;const t2=Date.parse(s);return Number.isNaN(t2)?0:t2;}
function formatRelativeTime(ts){if(!ts)return'无时间';const now=new Date();const diffMs=Math.max(0,now.getTime()-ts);const mins=Math.floor(diffMs/60000);if(mins<2)return'刚刚';if(mins<60)return`${mins}分钟前`;const todayMid=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();if(ts>=todayMid){const hours=Math.floor(mins/60);return`${hours}小时前`;}
const target=new Date(ts);const targetMid=new Date(target.getFullYear(),target.getMonth(),target.getDate()).getTime();const calDays=Math.max(1,Math.round((todayMid-targetMid)/86400000));if(calDays===1)return'昨天';return`${calDays}天前`;}
function formatDateTimeShort(tsOrRaw){const ts=typeof tsOrRaw==='number'?tsOrRaw:parseDateTimestamp(tsOrRaw);if(!ts)return String(tsOrRaw||'').trim()||'未知时间';const d=new Date(ts);const pad=(n)=>String(n).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;}
function formatDateOnly(ts){if(!ts)return'未知';const d=new Date(ts);const pad=(n)=>String(n).padStart(2,'0');return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
function calcDaysSince(ts){if(!ts)return 0;const now=new Date();const start=new Date(ts);const todayMid=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();const startMid=new Date(start.getFullYear(),start.getMonth(),start.getDate()).getTime();return Math.max(1,Math.round((todayMid-startMid)/86400000)+1);}
function cleanDialogFragment(rawStr){let raw=String(rawStr??'');if(!raw)return'';raw=raw
.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi,'')
.replace(/<br\s*\/?>/gi,'\n')
.replace(/<\/(?:p|div|li|tr|h[1-6]|blockquote|details|summary|section|article)>/gi,'\n')
.replace(/<hr\s*\/?>/gi,'\n---\n')
.replace(/<\/?(?:p|div|span|b|strong|i|em|u|s|del|ins|mark|details|summary|h[1-6]|ul|ol|li|table|thead|tbody|tfoot|tr|td|th|blockquote|pre|code|a|img|font|center|small|sub|sup|section|article|header|footer|aside|main|figure|figcaption|label)\b[^>]*>/gi,'')
.replace(/&nbsp;/gi,' ')
.replace(/&lt;/gi,'<')
.replace(/&gt;/gi,'>')
.replace(/&quot;/gi,'"')
.replace(/&#39;/gi,"'")
.replace(/&amp;/gi,'&');return raw.replace(/\r\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();}
function plainDialogTextFast(row){if(!row||typeof row!=='object')return'';const parts=[];const pushItem=(item)=> {if(item==null)return;if(typeof item==='string'||typeof item==='number'){const cleaned=cleanDialogFragment(item);if(cleaned)parts.push(cleaned);return;}
if(Array.isArray(item)){item.forEach(pushItem);return;}
if(typeof item==='object'){const t=item.text??item.content??item.value??item.message??item.thinking??item.thought;if(t!=null){pushItem(t);}else{try{const s=JSON.stringify(item);if(s&&s!=='{}')parts.push(s);}catch(_){}
}
}
};if(row.content!=null)pushItem(row.content);if(!parts.length&&row.text!=null)pushItem(row.text);if(!parts.length&&row.message!=null)pushItem(row.message);if(!parts.length&&row.answer!=null)pushItem(row.answer);if(!parts.length&&row.reply!=null)pushItem(row.reply);if(!parts.length&&row.response!=null)pushItem(row.response);return parts.join('\n').trim();}
function normalizeDialogSpeakerRole(row){const raw=String(row?.role??row?.sender??row?.senderRole??row?.speaker??row?.type??'').trim().toLowerCase();if(['user','human','me','self'].includes(raw)||row?.isUser===true)return'user';if(['assistant','ai','model','character','char','bot'].includes(raw)||row?.isUser===false)return'assistant';if(raw==='system')return'system';
return raw||'assistant';}
function dialogSpeakerLabel(roleStr,characterName){const s=String(roleStr||'').trim().toLowerCase();if(s==='user')return'【我】';if(s==='assistant')return`【${characterName||'角色'}】`;if(s==='system')return'【系统】';return s?`【${s}】`:'【消息】';}
function getArchiveCandidateIds(archive){const exclude=/^(character|user|creator|author|mask|model|modeltemplate|owner|account|commentator|folder)_?id$/i;const out=[];const seen=new Set();const pushVal=(field,v)=> {if(v==null||typeof v==='object')return;const s=realSessionId(v);if(!s||seen.has(s))return;seen.add(s);out.push({field,value:s});};
pushVal('__resolvedSid',archive?.__resolvedSid);pushVal('sourceSessionId',archive?.sourceSessionId);pushVal('sessionId',archive?.sessionId);pushVal('archiveSessionId',archive?.archiveSessionId);pushVal('targetSessionId',archive?.targetSessionId);pushVal('newSessionId',archive?.newSessionId);pushVal('archiveId',archive?.archiveId);pushVal('id',archive?.id);
for(const[k,v]of Object.entries(archive|| {})){if(!/id$/i.test(k)||exclude.test(k))continue;pushVal(k,v);}
return out;}
function getArchiveDisplayTitle(archive,idx=0){const remark=String(archive?.remark||archive?.name||archive?.title||'').trim();if(remark)return remark;const t=archive?.createdAt||archive?.updatedAt||'';if(t)return`存档 · ${formatDateTimeShort(t)}`;return`存档 ${idx+1}`;}
function getArchiveJumpUrl(roleId,archive){const sid=realSessionId(
archive?.__resolvedSid||
archive?.sourceSessionId||
archive?.sessionId||
archive?.archiveSessionId||
archive?.archiveId||''
);return sid
?`${ORIGIN}/chat?roleId=${encodeURIComponent(String(roleId))}&sessionId=${encodeURIComponent(sid)}`
:`${ORIGIN}/chat?roleId=${encodeURIComponent(String(roleId))}`;}
async function refreshLatestSessionIdForRole(role,maxPages=15){const id=String(role.id);try{const u=new URL(W.location.href);const urlRole=String(u.searchParams.get('roleId')||u.searchParams.get('characterId')||'').trim();const urlSid=realSessionId(u.searchParams.get('sessionId'));if(urlRole===id&&urlSid){role.lastSessionId=urlSid;role.hasChatHistory=true;return urlSid;}
}catch(_){}
for(const isFollowed of['false','true']){for(let page=1;page<=maxPages;page++ ){try{const data=await apiRequest(`/api/characters/query_session?pageNum=${page}&pageSize=20&isFollowed=${isFollowed}`);const rows=extractRowsFromPayload(data);if(!rows.length)break;const hit=rows.find((raw)=> {const c=raw?.character||raw?.characterInfo||raw?.role|| {};
const rid=String(raw?.characterId??raw?.roleId??raw?.id??c?.characterId??c?.id??'').trim();return rid===id;});if(hit){const norm=normalizeRoleItem(hit);if(norm?.lastSessionId){role.lastSessionId=norm.lastSessionId;role.hasChatHistory=true;return norm.lastSessionId;}
break;}
if(rows.length<20|| !payloadHasMore(data,rows,page,20))break;}catch(_){break;}
await sleep(60);}
}
try{const d=await apiRequest(`/api/characters/get?id=${encodeURIComponent(id)}`);const obj=d?.data||d?.character||d;const sid=realSessionId(obj?.lastSessionId||obj?.sessionId||obj?.sourceSessionId);if(sid){role.lastSessionId=sid;role.hasChatHistory=true;return sid;}
}catch(_){}
return realSessionId(role.lastSessionId);}
async function inspectSingleRoleChatMeta(role,forceSyncSession=false){const id=String(role.id);const sid=forceSyncSession
?await refreshLatestSessionIdForRole(role)
:realSessionId(role.lastSessionId);if(!sid){const meta={total:0,lastChatAt:0,lastChatRaw:'',checkedAt:Date.now(),sessionId:'',error:''};state.chatMetaMap.set(id,meta);return meta;}
const page=await requestDialogPage(id,sid,1,1);const first=page.rows[0]||null;const rawTime=first?String(first.createdTime||first.updatedTime||first.createdAt||first.updatedAt||''):'';const ts=parseDateTimestamp(rawTime);const total=page.total>0?page.total:page.rows.length;const meta={total,lastChatAt:ts,lastChatRaw:rawTime,checkedAt:Date.now(),sessionId:sid,error:'',};
state.chatMetaMap.set(id,meta);if(total>0)role.hasChatHistory=true;return meta;}
function getChatOrganizerRoles(applyAllFilters=true){if(state.chatScopeFilter==='public')state.chatScopeFilter='all';if(state.chatStatusFilter==='has-msg')state.chatStatusFilter='all';const base=state.roles.filter((r)=> {if(state.chatScopeFilter==='link-only')return!isRoleInvalid(r)&&r.visibility==='仅链接';if(state.chatScopeFilter==='removed')return isRoleRemovedOrDeleted(r);
return true;});if(!applyAllFilters)return base;const filtered=base.filter((r)=> {const m=state.chatMetaMap.get(r.id);if(state.chatStatusFilter==='attention'){if(!m||m.error|| !(Math.floor(m.total/2)>450))return false;}else if(state.chatStatusFilter==='no-msg'){if(isRoleInvalid(r)||isRoleRemovedOrDeleted(r)|| !m||m.error||m.total!==0)return false;
}else if(state.chatStatusFilter==='unchecked'){if(m&& !m.error)return false;}
return matchesSearch(r,state.chatSearchQuery);});if(state.chatSortMode==='recent'){filtered.sort((a,b)=> {const ma=state.chatMetaMap.get(a.id);const mb=state.chatMetaMap.get(b.id);const ta=ma&& !ma.error?Number(ma.lastChatAt||0):-1;const tb=mb&& !mb.error?Number(mb.lastChatAt||0):-1;if(tb!==ta)return tb-ta;return(Number(mb?.total||0))-(Number(ma?.total||0));});
}else if(state.chatSortMode==='oldest'){filtered.sort((a,b)=> {const ma=state.chatMetaMap.get(a.id);const mb=state.chatMetaMap.get(b.id);const hasA=ma&& !ma.error&&ma.total>0&&ma.lastChatAt>0;const hasB=mb&& !mb.error&&mb.total>0&&mb.lastChatAt>0;if(hasA&&hasB)return ma.lastChatAt-mb.lastChatAt;if(hasA!==hasB)return hasA?-1:1;const zeroA=ma&& !ma.error&&ma.total===0;
const zeroB=mb&& !mb.error&&mb.total===0;if(zeroA!==zeroB)return zeroA?-1:1;return 0;});}else if(state.chatSortMode==='msgs-desc'){filtered.sort((a,b)=> {const ma=state.chatMetaMap.get(a.id);const mb=state.chatMetaMap.get(b.id);const ca=ma&& !ma.error?Number(ma.total||0):-1;const cb=mb&& !mb.error?Number(mb.total||0):-1;return cb-ca;});}
const activeChatId=getCurrentChattingRoleId();if(activeChatId){const actIdx=filtered.findIndex((r)=>r.id===activeChatId);if(actIdx>0){const[actRole]=filtered.splice(actIdx,1);filtered.unshift(actRole);}
}
return filtered;}
function getChatScanContext(){const shown=getChatOrganizerRoles(true);const unchecked=shown.filter((r)=> {const m=state.chatMetaMap.get(r.id);return!m||Boolean(m.error);});const hasQuery=Boolean(String(state.chatSearchQuery||'').trim());const topName=state.chatScopeFilter==='link-only'?'仅链接'
:state.chatScopeFilter==='removed'?'已下架'
:'全部';let subName='全部';if(state.chatStatusFilter==='attention')subName='需要关注';else if(state.chatStatusFilter==='no-msg')subName='无记录';else if(state.chatStatusFilter==='unchecked')subName='未检测';let labelName=topName;if(hasQuery){labelName='筛选结果';}else if(state.chatStatusFilter!=='all'){labelName=topName==='全部'?subName:`${topName}·${subName}`;}
const onlyUncheckedDefault=state.chatStatusFilter==='unchecked'|| (state.chatStatusFilter==='all'&&unchecked.length>0);const primaryTargets=onlyUncheckedDefault?unchecked:shown;let primaryLabel='';if(!state.roles.length){primaryLabel='请先去角色总览扫描全部角色';}else if(!shown.length){primaryLabel=`当前${labelName}无角色`;}else if(state.chatStatusFilter==='unchecked'){
primaryLabel=`检测${labelName} (${unchecked.length})`;}else if(state.chatStatusFilter==='all'&&unchecked.length>0){primaryLabel=`检测未测项 (${unchecked.length})`;}else{primaryLabel=labelName==='全部'?`重新检测 (${shown.length})`:`重新检测「${labelName}」(${shown.length})`;}
const showFullRetestBtn=state.chatStatusFilter==='all'&&unchecked.length>0&&shown.length>unchecked.length;return{shown,unchecked,labelName,onlyUncheckedDefault,primaryTargets,primaryLabel,showFullRetestBtn};}
async function syncRecentChatsTwoDays(force=false){if(state.chatRecentSyncing||state.chatScanning||state.chatGreetRunning)return;if(!force&&state.chatRecentLastSyncAt&&Date.now()-state.chatRecentLastSyncAt<20000)return;scanStoredAuth();if(!authToken)return;state.chatRecentSyncing=true;if(state.view==='chat'){renderControls();setProgress('同步近 2 日对话',12);
setStatus('正在自动同步今天与昨天的最近对话...');}
const now=new Date();const yesterdayMid=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1).getTime();let updatedCount=0;let newRoleIds=[];let olderStreak=0;let doneTip='';let doneTone='ok';let doneToast=false;try{const roleMap=new Map(state.roles.map((r)=> [r.id,r]));const seenIds=new Set();for(let page=1;page<=3;page++ ){if(state.view==='chat'){
setProgress('同步近 2 日对话',Math.min(92,16+(page-1)*24));}
const env=await apiRequest(`/api/characters/query_session?pageNum=${page}&pageSize=20&isFollowed=false`,'GET',null,undefined,true);const rows=extractRowsFromPayload(env);if(!rows.length)break;for(let ri=0;ri<rows.length;ri++ ){const raw=rows[ri];const norm=normalizeRoleItem(raw,{fromChatted:true});if(!norm||seenIds.has(norm.id))continue;seenIds.add(norm.id);
let role=roleMap.get(norm.id);const isNew=!role;if(!role){role=norm;roleMap.set(role.id,role);state.roles.unshift(role);newRoleIds.push(role.id);}else{if(norm.lastSessionId)role.lastSessionId=norm.lastSessionId;role.hasChatHistory=true;if(norm.name&&norm.name!=='未命名角色'&& (!role.name||role.name==='未命名角色')){role.name=norm.name;}
if(norm.avatarUrl&& !role.avatarUrl)role.avatarUrl=norm.avatarUrl;}
if(role.lastSessionId){try{const meta=await inspectSingleRoleChatMeta(role,false);updatedCount++ ;if(state.view==='chat'){const itemPct=Math.round(74*(1-Math.exp(-updatedCount/7)));const pct=Math.min(95,Math.max(15,14+itemPct+olderStreak*5));setProgress('同步近 2 日对话',pct);setStatus(`正在同步今天与昨天的最近对话（已核对 ${updatedCount} 个）...`);}
if(meta.lastChatAt>0&&meta.lastChatAt<yesterdayMid){olderStreak++ ;}else{olderStreak=0;}
}catch(err){if(classifyDetailError(err)==='ratelimit'){olderStreak=99;break;}
}
await sleep(75);}
if(isNew&& !role.detailScanned){try{const detail=await apiRequest(`/api/characters/get?id=${encodeURIComponent(role.id)}`);const d=detail?.data||detail?.character||detail;if(d&&typeof d==='object'){role.linkStatus='active';role.detailScanned=true;const vis=extractVisibility(d);if(vis!=='未知')role.visibility=vis;const tags=extractTagsFromAny(d);if(tags.length)role.tags=tags;
const auth=extractAuthorInfo(d);if(auth.authorId)role.authorId=auth.authorId;if(auth.authorName&&auth.authorName!==role.name)role.authorName=auth.authorName;if(!role.authorName&&role.authorId){const an=await resolveAuthorName(role.authorId);if(an)role.authorName=an;}
}
}catch(_){}
}
if(olderStreak>=4)break;}
if(olderStreak>=4||rows.length<20)break;await sleep(90);}
if(newRoleIds.length){markRolesAsNew(newRoleIds,6500);}
state.chatRecentLastSyncAt=Date.now();await saveCacheNow();if(state.view==='chat'){doneTip=`已同步近 2 日对话：更新 ${updatedCount} 个${newRoleIds.length?`，新收录 ${newRoleIds.length} 个`:''}`;doneTone='ok';doneToast=Boolean(force);}
}catch(err){if(force&&state.view==='chat'){doneTip=`同步近 2 日对话失败：${err?.message||err}`;doneTone='warn';doneToast=true;}
}finally{state.chatRecentSyncing=false;if(uiReady&&state.view==='chat'){if(doneTip){setProgress('同步完成',100);setStatus(doneTip,doneTone);if(doneToast)showToast(doneTip,doneTone);}else{syncBackgroundRunningUI();}
renderAll();}else{syncBackgroundRunningUI();}
}
}
async function scanChatOrganizerMeta(onlyUnchecked=false,customTargets=null,customLabel=''){if(state.chatScanning||state.chatGreetRunning)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
if(!state.roles.length){showToast('请先在「角色总览」扫描角色','warn');return;}
const ctx=getChatScanContext();const baseTargets=Array.isArray(customTargets)?customTargets.slice():ctx.shown.slice();const targets=onlyUnchecked
?baseTargets.filter((r)=> {const m=state.chatMetaMap.get(r.id);return!m||Boolean(m.error);})
:baseTargets;const scopeLabel=customLabel||ctx.labelName||'全部';if(!targets.length){showToast(onlyUnchecked?`当前「${scopeLabel}」已全部检测完成`:`当前「${scopeLabel}」没有可检测的角色`,'ok');return;}
state.chatScanning=true;state.chatStopRequested=false;renderControls();try{const syncPerRole=!onlyUnchecked&&targets.length<=3;if(!onlyUnchecked&& !syncPerRole){setStatus('正在同步各角色最新会话 ID...');try{const[chattedRows,favRows]=await Promise.all([
fetchSessionList('false','聊过列表'),fetchSessionList('true','收藏列表'),]);const latestSidMap=new Map();for(const row of[...chattedRows,...favRows]){if(row.lastSessionId)latestSidMap.set(row.id,row.lastSessionId);}
state.roles.forEach((r)=> {const newSid=latestSidMap.get(r.id);if(newSid){r.lastSessionId=newSid;r.hasChatHistory=true;}
});}catch(_){}
}
let cursor=0;let done=0;let emptyCount=0;let errCount=0;let cooldownUntil=0;let lastRender=0;const total=targets.length;const worker=async()=> {while(!state.chatStopRequested&&cursor<total){while(!state.chatStopRequested&&Date.now()<cooldownUntil){await sleep(300);}
if(state.chatStopRequested)break;const r=targets[cursor++ ];if(!r)continue;let success=false;for(let attempt=0;attempt<2&& !state.chatStopRequested;attempt++ ){try{const meta=await inspectSingleRoleChatMeta(r,syncPerRole);if(!isRoleInvalid(r)&& !isRoleRemovedOrDeleted(r)&&meta.total===0)emptyCount++ ;success=true;break;}catch(err){const kind=classifyDetailError(err);
if(kind==='ratelimit'){cooldownUntil=Math.max(cooldownUntil,Date.now()+5500);setStatus('请求较快，等待 5 秒后自动继续...','warn');await sleep(5500);continue;}
if(kind==='deleted'||kind==='expired'){if(r.linkStatus==='unknown')r.linkStatus=kind;state.chatMetaMap.set(r.id,{total:0,lastChatAt:0,lastChatRaw:'',checkedAt:Date.now(),sessionId:r.lastSessionId||'',error:''});success=true;break;}
if(attempt===1){state.chatMetaMap.set(r.id,{total:0,lastChatAt:0,lastChatRaw:'',checkedAt:Date.now(),sessionId:r.lastSessionId||'',error:String(err?.message||err)});errCount++ ;}else{await sleep(600);}
}
}
done++ ;if(success)scheduleSaveCache();const now=Date.now();if(now-lastRender>320||done===total){lastRender=now;setProgress(`检测「${scopeLabel}」主对话 (${done}/${total})`,Math.round((done/total)*100));setStatus(`检测「${scopeLabel}」进度 ${done}/${total} · 有效无记录 ${emptyCount} 张${errCount?` · 失败 ${errCount} 张`:''}`);if(state.view==='chat')renderAll();}
await sleep(110);}
};await Promise.all([worker(),worker()]);await saveCacheNow();const summary=`${state.chatStopRequested?'已停止检测':`「${scopeLabel}」检测完成`}：已核对 ${done} 张，有效无记录 ${emptyCount} 张${errCount?`，失败 ${errCount} 张`:''}`;setStatus(summary,errCount?'warn':'ok');showToast(summary,errCount?'warn':'ok');}catch(err){setStatus(`检测失败：${err?.message||err}`,'err');
showToast(`检测失败：${err?.message||err}`,'err');}finally{state.chatScanning=false;state.chatStopRequested=false;renderAll();}
}
async function runChatOrganizerSilentGreet(){if(state.chatGreetRunning||state.chatScanning)return;const msg=String(state.silentMessage||'hi').trim()||'hi';const targets=getChatOrganizerRoles(true).filter((r)=> !isRoleInvalid(r)&&state.chatSelectedIds.has(r.id));if(!targets.length){showToast('请先勾选需要发送打招呼的角色','warn');return;}
const ok=W.confirm(
`即将使用 ${MUMU_MODEL.name} 向选中的 ${targets.length} 个角色发送：\n\n「${msg.slice(0,120)}」\n\n· 后台静默发送，不跳转页面\n· 随机间隔 ${state.silentDelayMin}~${state.silentDelayMax} 秒\n\n确认继续？`
);if(!ok)return;state.chatGreetRunning=true;state.chatGreetStopRequested=false;renderAll();let success=0;let fail=0;let firstErr='';try{for(let i=0;i<targets.length;i++ ){if(state.chatGreetStopRequested)break;const r=targets[i];setProgress(`补发打招呼 (${i+1}/${targets.length})`,Math.round(((i+1)/targets.length)*100));setStatus(`正在发送 (${i+1}/${targets.length})：${r.name}`);try{
await sendSilentMessage(r,msg);const now=Date.now();const prev=state.chatMetaMap.get(r.id);state.chatMetaMap.set(r.id,{total:Math.max(1,Number(prev?.total||0)+1),lastChatAt:now,lastChatRaw:formatDateTimeShort(now),checkedAt:now,sessionId:r.lastSessionId||'',error:'',});state.chatSelectedIds.delete(r.id);success++ ;scheduleSaveCache();}catch(err){fail++ ;
const reason=String(err?.message||err);if(!firstErr)firstErr=`${r.name}：${reason}`;if(i===0){setStatus(`首张发送失败，已停止：${reason}`,'err');showToast(`首张发送失败：${reason}`,'err');break;}
if(/429|频繁|限流/i.test(reason)){setStatus('请求较快，等待 8 秒后继续...','warn');await sleep(8000);}
}
renderMainList();if(i<targets.length-1&& !state.chatGreetStopRequested){const minMs=Math.max(500,Math.round(Number(state.silentDelayMin)*1000));const maxMs=Math.max(minMs,Math.round(Number(state.silentDelayMax)*1000));await jitterSleep(minMs,maxMs);}
}
await saveCacheNow();const summary=`${state.chatGreetStopRequested?'已停止':'补发完成'}：成功 ${success} 张，失败 ${fail} 张${firstErr?`（${firstErr}）`:''}`;setStatus(summary,fail?'warn':'ok');showToast(summary,fail?'warn':'ok');}finally{state.chatGreetRunning=false;state.chatGreetStopRequested=false;renderAll();}
}
function buildSharedArchiveIdSet(role,allArchives){const notOwn=new Set();const curSid=realSessionId(role?.lastSessionId);if(curSid)notOwn.add(curSid);if(Array.isArray(allArchives)&&allArchives.length>1){const counts=new Map();for(const a of allArchives){for(const c of getArchiveCandidateIds(a)){counts.set(c.value,(counts.get(c.value)||0)+1);}
}
for(const[val,n]of counts.entries()){if(n>1)notOwn.add(val);}
}
return notOwn;}
async function resolveBestArchiveSessionId(role,archive,allArchives=null){const cands=getArchiveCandidateIds(archive);if(!cands.length)return{sessionId:'',total:0};const notOwn=buildSharedArchiveIdSet(role,allArchives||state.archiveMap.get(role.id));const ownCands=cands.filter((c)=> !notOwn.has(c.value));const sharedCands=cands.filter((c)=>notOwn.has(c.value));
const ordered=[...ownCands,...sharedCands];let bestSid='';let bestTotal=-1;for(const c of ordered){try{const res=await requestDialogPage(role.id,c.value,1,1);if(res.total>bestTotal){bestTotal=res.total;bestSid=c.value;}
if(res.total>0&& !notOwn.has(c.value))break;}catch(_){}
await sleep(70);}
if(bestSid&&bestTotal>0){archive.__resolvedSid=bestSid;archive.__resolvedTotal=bestTotal;scheduleSaveCache();return{sessionId:bestSid,total:bestTotal};}
addDiagLog('warn',`存档未探测到消息: ${role.name}`,`fields=${Object.keys(archive|| {}).join(',')} | cands=${cands.map((x)=>x.field).join(',')}`);const fallbackSid=ordered[0]?.value||'';return{sessionId:fallbackSid,total:Math.max(0,bestTotal)};}
async function computeRoleCrossArchiveStatsCore(role,options={}){const{skipSessionSync=false,silentProgress=false,shouldStop=()=>false}=options;const id=String(role.id);const latestSid=skipSessionSync
?realSessionId(role.lastSessionId)
:await refreshLatestSessionIdForRole(role);let archives=state.archiveMap.get(id);if(!Array.isArray(archives)){archives=await requestArchives(id);state.archiveMap.set(id,archives);if(archives.length>0)role.hasChatHistory=true;}
const countedBuckets=[];const seenKeys=new Set();const seenSigs=new Set();let earliestTs=0;let earliestFallbackTs=0;let mainTotal=0;const recordTime=(ts)=> {if(ts>0&& (!earliestTs||ts<earliestTs))earliestTs=ts;};const recordFallbackTime=(ts)=> {if(ts>0&& (!earliestFallbackTs||ts<earliestFallbackTs))earliestFallbackTs=ts;};const scanRowsForEarliest=(rows)=> {
for(const row of rows|| []){recordTime(parseDateTimestamp(row?.createdTime||row?.updatedTime||row?.createdAt));}
};if(latestSid&& !shouldStop()){try{const p1=await requestDialogPage(id,latestSid,1,16);if(p1.total>0){scanRowsForEarliest(p1.rows);const firstId=String(p1.rows[0]?.dialogsId||p1.rows[0]?.dialogId||p1.rows[0]?.id||'');const sig=firstId?`${p1.total}:${firstId}`:'';if(sig)seenSigs.add(sig);mainTotal=p1.total;seenKeys.add('sess:'+latestSid);
countedBuckets.push({key:'sess:'+latestSid,total:p1.total});const lastPage=Math.max(1,Math.ceil(p1.total/16));if(lastPage>1&& !shouldStop()){try{const tail=await requestDialogPage(id,latestSid,lastPage,16);scanRowsForEarliest(tail.rows);if(!tail.rows.length){const exact=await requestDialogPage(id,latestSid,p1.total,1);scanRowsForEarliest(exact.rows);}
}catch(_){}
}
}
}catch(err){if(classifyDetailError(err)==='ratelimit')throw err;}
}
for(let i=0;i<archives.length;i++ ){if(shouldStop())break;const a=archives[i];recordFallbackTime(parseDateTimestamp(a?.createdAt||a?.updatedAt));if(!silentProgress){setProgress(`统计存档 (${i+1}/${Math.max(1,archives.length)})`,15+Math.round(((i+1)/Math.max(1,archives.length))*80));}
const aid=getArchiveRecordId(a);let handled=false;if(aid!=null){try{const p1=await requestArchiveExportDialogPage(aid,1,80);if(p1.total>0||p1.rows.length>0){const total=Math.max(p1.total,p1.rows.length);a.__resolvedTotal=total;scanRowsForEarliest(p1.rows);const firstId=String(p1.rows[0]?.dialogsId||p1.rows[0]?.dialogId||p1.rows[0]?.id||'');
const sig=firstId?`${total}:${firstId}`:'';const bKey='arch:'+aid;if(!seenKeys.has(bKey)&& (!sig|| !seenSigs.has(sig))){seenKeys.add(bKey);if(sig)seenSigs.add(sig);countedBuckets.push({key:bKey,total});}
const lastPage=Math.max(1,Math.ceil(total/80));if(lastPage>1&& !shouldStop()){try{const tail=await requestArchiveExportDialogPage(aid,lastPage,80);scanRowsForEarliest(tail.rows);}catch(e2){if(classifyDetailError(e2)==='ratelimit')throw e2;}
}
handled=true;}
}catch(err){if(classifyDetailError(err)==='ratelimit')throw err;}
}
if(!handled&& !shouldStop()){const resolved=await resolveBestArchiveSessionId(role,a,archives);if(resolved.sessionId&&resolved.total>0&& !seenKeys.has('sess:'+resolved.sessionId)){seenKeys.add('sess:'+resolved.sessionId);countedBuckets.push({key:'sess:'+resolved.sessionId,total:resolved.total});try{const lastPage=Math.max(1,Math.ceil(resolved.total/16));
const tail=await requestDialogPage(id,resolved.sessionId,lastPage,16);scanRowsForEarliest(tail.rows);}catch(e3){if(classifyDetailError(e3)==='ratelimit')throw e3;}
}
}
await sleep(silentProgress?55:70);}
const totalMessages=countedBuckets.reduce((sum,b)=>sum+Number(b.total||0),0);const totalRounds=Math.floor(totalMessages/2);const finalFirstTs=earliestTs||earliestFallbackTs;const statsObj={totalRounds,totalMessages,mainTotal,sessionCount:countedBuckets.length,firstMetTs:finalFirstTs,checkedAt:Date.now(),};state.roleStatsMap.set(id,statsObj);return statsObj;}
async function computeRoleCrossArchiveStats(role){const id=String(role.id);if(state.roleStatsLoadingIds.has(id)||state.statsBatchScanning)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.roleStatsLoadingIds.add(id);renderMainList();try{setStatus(`正在统计「${role.name}」跨存档轮数与初识日期...`);setProgress(`统计「${role.name}」`,8);const statsObj=await computeRoleCrossArchiveStatsCore(role,{skipSessionSync:false,silentProgress:false});await saveCacheNow();const daysText=statsObj.firstMetTs
?`初识 ${formatDateOnly(statsObj.firstMetTs)}（已相识 ${calcDaysSince(statsObj.firstMetTs)} 天）`
:'暂未获取初识日期';const msg=`「${role.name}」统计完成：累计 ${statsObj.totalRounds} 轮（${statsObj.totalMessages} 条消息 · ${statsObj.sessionCount} 个会话），${daysText}（仅参考）`;setProgress('统计完成',100);setStatus(msg,'ok');showToast(msg,'ok');}catch(err){setStatus(`统计失败：${err?.message||err}`,'err');showToast(`统计失败：${err?.message||err}`,'err');}finally{state.roleStatsLoadingIds.delete(id);
syncBackgroundRunningUI();renderAll();}
}
async function loadArchivesForSingleRole(role,forceRefresh=false){const id=String(role.id);if(state.archiveLoadingIds.has(id))return;if(!forceRefresh&&Array.isArray(state.archiveMap.get(id))){pinListAnchor('data-arch-card-id',id,false);if(state.archiveExpandedIds.has(id)){state.archiveExpandedIds.delete(id);}else{state.archiveExpandedIds.clear();
state.archiveExpandedIds.add(id);}
renderMainList();return;}
pinListAnchor('data-arch-card-id',id,true);state.archiveLoadingIds.add(id);state.archiveExpandedIds.clear();state.archiveExpandedIds.add(id);const dispName=getRoleDisplayName(role);setStatus(`正在读取「${dispName}」存档列表...`);setProgress(`读取「${dispName}」存档`,35);renderMainList();try{const rows=await requestArchives(id);state.archiveMap.set(id,rows);
if(rows.length>0)role.hasChatHistory=true;scheduleSaveCache();setProgress('读取完成',100);setStatus(`「${dispName}」找到 ${rows.length} 个存档`,'ok');showToast(`「${dispName}」找到 ${rows.length} 个存档`,'ok');}catch(err){state.archiveMap.set(id,{error:String(err?.message||err)});setStatus(`读取「${dispName}」存档失败：${err?.message||err}`,'err');
showToast(`读取「${dispName}」存档失败：${err?.message||err}`,'err');}finally{state.archiveLoadingIds.delete(id);syncBackgroundRunningUI();renderAll();}
}
async function scanAllRoleArchives(onlyUnchecked=false,customTargets=null,scopeLabel='全部'){if(state.archiveScanning||state.statsBatchScanning||state.archiveExportJob)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.archiveScanning=true;state.archiveStopRequested=false;renderControls();try{if(!state.roles.length){setStatus('正在拉取角色列表...');setProgress('拉取角色列表',8);const[chattedRows,favRows]=await Promise.all([
fetchSessionList('false','聊过列表'),fetchSessionList('true','收藏列表'),]);const merged=new Map();for(const r of[...chattedRows,...favRows]){const prev=merged.get(r.id);merged.set(r.id,prev?mergeRoleItem(prev,r):r);}
state.roles=[...merged.values()];await saveCacheNow();}
const sourcePool=Array.isArray(customTargets)?customTargets:state.roles;const candidates=sourcePool.filter((r)=> {if(!r|| !r.id)return false;if(onlyUnchecked&&Array.isArray(state.archiveMap.get(r.id)))return false;return Array.isArray(customTargets)?true:Boolean(r.hasChatHistory||r.lastSessionId||r.isFav);});if(!candidates.length){
showToast(onlyUnchecked?`当前「${scopeLabel}」范围已全部扫描完毕`:`当前「${scopeLabel}」范围没有可扫描的角色`,'ok');return;}
let cursor=0;let done=0;let withArchiveRoles=0;let totalArchiveCount=0;let cooldownUntil=0;let lastRender=0;const total=candidates.length;const worker=async()=> {while(!state.archiveStopRequested&&cursor<total){while(!state.archiveStopRequested&&Date.now()<cooldownUntil){await sleep(300);}
if(state.archiveStopRequested)break;const r=candidates[cursor++ ];if(!r)continue;for(let attempt=0;attempt<2&& !state.archiveStopRequested;attempt++ ){try{const rows=await requestArchives(r.id);state.archiveMap.set(r.id,rows);if(rows.length>0){r.hasChatHistory=true;withArchiveRoles++ ;totalArchiveCount+=rows.length;}
scheduleSaveCache();break;}catch(err){const kind=classifyDetailError(err);if(kind==='ratelimit'){cooldownUntil=Math.max(cooldownUntil,Date.now()+5500);setStatus('请求较快，等待 5 秒后自动继续...','warn');await sleep(5500);continue;}
if(attempt===1){state.archiveMap.set(r.id,{error:String(err?.message||err)});}else{await sleep(500);}
}
}
done++ ;const now=Date.now();if(now-lastRender>650||done===total){lastRender=now;setProgress(`扫描${scopeLabel}存档 (${done}/${total})`,Math.round((done/total)*100));setStatus(`已扫「${scopeLabel}」${done}/${total} 个角色 · 发现 ${withArchiveRoles} 个有存档（共 ${totalArchiveCount} 档）`);if(state.view==='archives')renderAll();}
await sleep(85);}
};await Promise.all([worker(),worker(),worker()]);await saveCacheNow();const summary=`${state.archiveStopRequested?'已停止扫描':`「${scopeLabel}」存档扫描完成`}：共核对 ${done} 张，发现 ${withArchiveRoles} 个角色有存档（累计 ${totalArchiveCount} 档）`;setProgress(state.archiveStopRequested?'已手动停止':'扫描完成',100);setStatus(summary,'ok');showToast(summary,'ok');}catch(err){
setStatus(`存档扫描失败：${err?.message||err}`,'err');showToast(`存档扫描失败：${err?.message||err}`,'err');}finally{state.archiveScanning=false;state.archiveStopRequested=false;renderAll();}
}
async function scanAllRolesStatsBatch(onlyUnchecked=true,customTargets=null,scopeLabel='全部'){if(state.statsBatchScanning||state.archiveScanning||state.archiveExportJob)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.statsBatchScanning=true;state.statsBatchStopRequested=false;renderControls();try{const isFullScope=!Array.isArray(customTargets);if(!state.roles.length|| (isFullScope&& !onlyUnchecked)){setStatus('正在同步最新会话与收藏列表...');setProgress('准备轮数计算',5);try{const[chattedRows,favRows]=await Promise.all([
fetchSessionList('false','聊过列表'),fetchSessionList('true','收藏列表'),]);if(state.statsBatchStopRequested)return;const map=new Map(state.roles.map((r)=> [r.id,r]));for(const r of[...chattedRows,...favRows]){const prev=map.get(r.id);if(prev){const merged=mergeRoleItem(prev,r);if(r.lastSessionId)merged.lastSessionId=r.lastSessionId;map.set(r.id,merged);}else{map.set(r.id,r);}
}
state.roles=[...map.values()];await saveCacheNow();}catch(_){}
}
const sourcePool=Array.isArray(customTargets)?customTargets:state.roles;const withArchRoles=[];const noArchChattedRoles=[];for(const r of sourcePool){if(!r|| !r.id)continue;const arch=state.archiveMap.get(r.id);const hasArch=Array.isArray(arch)&&arch.length>0;const st=state.roleStatsMap.get(r.id);const needStats=!onlyUnchecked|| !st||Boolean(st.error);if(!needStats)continue;
if(hasArch)withArchRoles.push(r);else if(r.hasChatHistory||r.lastSessionId)noArchChattedRoles.push(r);}
withArchRoles.sort((a,b)=> {const ca=Array.isArray(state.archiveMap.get(a.id))?state.archiveMap.get(a.id).length:0;const cb=Array.isArray(state.archiveMap.get(b.id))?state.archiveMap.get(b.id).length:0;return cb-ca;});const targets=[
...withArchRoles.map((r)=> ({role:r,hasArch:true})),...noArchChattedRoles.map((r)=> ({role:r,hasArch:false})),];if(!targets.length){const tip=`当前「${scopeLabel}」范围的轮数与初识日期都已计算完成`;setStatus(tip,'ok');showToast(tip,'ok');return;}
let cursor=0;let done=0;let okN=0;let errN=0;let cooldownUntil=0;let lastRender=0;const total=targets.length;const syncPerRole=!isFullScope&&total<=12;const worker=async()=> {while(!state.statsBatchStopRequested&&cursor<total){while(!state.statsBatchStopRequested&&Date.now()<cooldownUntil){await sleep(300);}
if(state.statsBatchStopRequested)break;const task=targets[cursor++ ];if(!task)continue;const r=task.role;let success=false;for(let attempt=0;attempt<2&& !state.statsBatchStopRequested;attempt++ ){try{await computeRoleCrossArchiveStatsCore(r,{skipSessionSync:!syncPerRole,silentProgress:true,shouldStop:()=>state.statsBatchStopRequested,});okN++ ;success=true;break;}catch(err){
const kind=classifyDetailError(err);if(kind==='ratelimit'){cooldownUntil=Math.max(cooldownUntil,Date.now()+6000);setStatus('请求较快，等待 6 秒后自动继续计算...','warn');await sleep(6000);continue;}
if(attempt===1){errN++ ;}else{await sleep(600);}
}
}
done++ ;if(success)scheduleSaveCache();const now=Date.now();if(now-lastRender>800||done===total){lastRender=now;setProgress(`计算${scopeLabel}轮数 (${done}/${total})`,Math.round((done/total)*100));setStatus(`正在计算「${scopeLabel}」轮数 (${done}/${total}) · 已完成 ${okN} 卡${errN?` · 失败 ${errN}`:''}`);if(state.view==='archives')renderMainList();}
await sleep(110);}
};await Promise.all([worker(),worker()]);await saveCacheNow();const summary=`${state.statsBatchStopRequested?'已停止计算':`「${scopeLabel}」轮数与初识计算完成`}：已统计 ${okN} 个角色${errN?`（失败 ${errN}）`:''}（仅参考）`;setProgress(state.statsBatchStopRequested?'已手动停止':'计算完成',100);setStatus(summary,errN?'warn':'ok');showToast(summary,errN?'warn':'ok');}catch(err){
setStatus(`批量计算失败：${err?.message||err}`,'err');showToast(`批量计算失败：${err?.message||err}`,'err');}finally{state.statsBatchScanning=false;state.statsBatchStopRequested=false;renderAll();}
}
function getDialogRowUniqueId(r){if(!r||typeof r!=='object')return'';const v=r.dialogsId??r.dialogId??r.dialog_id??r.messageId??r.message_id??r.msgId??r.id??'';const s=String(v??'').trim();return s;}
async function readDialogsCompleteWithFetcher(fetchPage,job,pageSize,modeLabel=''){const collected=[];const seenIds=new Set();const pageSigs=new Set();let expectedTotal=0;let expectedTotalPages=0;let reachedEnd=false;let abortedByError='';let lastUiUpdate=0;let charCount=0;let consecutiveDupPages=0;for(let page=1;page<=8000;page++ ){if(job.cancel||job.stopAndSave)break;
let res=null;let lastErr=null;for(let attempt=0;attempt<5;attempt++ ){if(job.cancel||job.stopAndSave)break;try{res=await fetchPage(page,pageSize);lastErr=null;break;}catch(err){lastErr=err;const kind=classifyDetailError(err);if(kind==='ratelimit'){const waitMs=Math.min(18000,4500*(attempt+1));
setStatus(`导出请求较快，等待 ${Math.round(waitMs/1000)} 秒后继续（已读 ${collected.length} 条）...`,'warn');await sleep(waitMs);continue;}
if(kind==='auth')throw err;if(attempt<4){const waitMs=1200*(attempt+1);setStatus(`第 ${page} 页波动，${(waitMs/1000).toFixed(1)} 秒后自动重试 (${attempt+1}/4)...`,'warn');await sleep(waitMs);}
}
}
if(job.cancel||job.stopAndSave)break;if(!res){if(collected.length>0){abortedByError=String(lastErr?.message||lastErr||'请求超时');addDiagLog('warn',`分页读取第 ${page} 页连续失败，保留已读 ${collected.length} 条`,abortedByError);break;}
throw lastErr||new Error('读取对话失败');}
if(page===1){const rawTopKeys=res.raw&&typeof res.raw==='object'?Object.keys(res.raw).join(','):typeof res.raw;const rawDataKeys=res.raw?.data&&typeof res.raw.data==='object'&& !Array.isArray(res.raw.data)
?Object.keys(res.raw.data).join(',')
:(Array.isArray(res.raw?.data)?`Array(${res.raw.data.length})`:'');const sampleRowKeys=res.rows[0]?Object.keys(res.rows[0]).slice(0,12).join(','):'';}
if(res.hasTotal&&res.total>expectedTotal)expectedTotal=res.total;if(res.totalPages&&res.totalPages>expectedTotalPages)expectedTotalPages=res.totalPages;job.pages=page;job.total=expectedTotal;const rows=res.rows;if(!rows.length){reachedEnd=true;break;}
const rowPrints=[];let newAdded=0;for(let ri=0;ri<rows.length;ri++ ){const r=rows[ri];const rid=getDialogRowUniqueId(r);const speaker=normalizeDialogSpeakerRole(r);const text=plainDialogTextFast(r);const timeStr=String(r.createdTime||r.updatedTime||r.createdAt||r.createTime||'');const print=rid||`${speaker}|${timeStr}|${text.length}|${text.slice(0,40)}|${text.slice(-24)}`;
rowPrints.push(print);const dedupeKey=rid?`id:${rid}`:(timeStr?`tm:${speaker}|${timeStr}|${text.length}|${text.slice(0,48)}`:'');if(dedupeKey&&seenIds.has(dedupeKey))continue;if(dedupeKey)seenIds.add(dedupeKey);newAdded++ ;charCount+=text.length;collected.push({dialogsId:rid,role:speaker,time:timeStr,ts:parseDateTimestamp(timeStr),text,});}
const sig=`${rows.length}:${rowPrints[0]||''}::${rowPrints[rowPrints.length-1]||''}::${rowPrints.slice(0,8).join('|')}`;if(pageSigs.has(sig)){if(newAdded===0){reachedEnd=true;break;}
consecutiveDupPages++ ;if(consecutiveDupPages>=2){reachedEnd=true;break;}
}else{pageSigs.add(sig);consecutiveDupPages=0;}
job.fetched=collected.length;job.chars=charCount;const now=Date.now();if(now-lastUiUpdate>240){lastUiUpdate=now;const pct=expectedTotal>0
?Math.min(99,Math.round((collected.length/expectedTotal)*100))
:(expectedTotalPages>0?Math.min(99,Math.round((page/expectedTotalPages)*100)):Math.min(95,page*3));const wan=(charCount/10000).toFixed(1);setProgress(`导出 (${collected.length}${expectedTotal?'/'+expectedTotal:''} 条)`,pct);
setStatus(`正在读取「${job.roleName} · ${job.label}」${modeLabel?`(${modeLabel})`:''}：第 ${page} 页 · ${collected.length}${expectedTotal?'/'+expectedTotal:''} 条 · 约 ${wan} 万字`);if(state.view==='archives'||state.view==='chat')renderControls();}
const doneByExplicit=res.explicitHasNext===false;const doneByTotal=expectedTotal>0&&collected.length>=expectedTotal;const doneByTotalPages=expectedTotalPages>0&&page>=expectedTotalPages&& (expectedTotal===0||collected.length>=expectedTotal);if(doneByExplicit||doneByTotal||doneByTotalPages){reachedEnd=true;break;}
await sleep(75);}
const complete=!abortedByError&&reachedEnd&& (expectedTotal===0||collected.length>=expectedTotal);return{collected,expectedTotal,reachedEnd,complete,charCount,abortedByError};}
function ensureChronologicalOrder(messages,defaultReverseIfNoTime=true){if(!messages||messages.length<2)return messages;let firstTs=0;let lastTs=0;for(let i=0;i<messages.length;i++ ){if(messages[i].ts>0){firstTs=messages[i].ts;break;}
}
for(let i=messages.length-1;i>=0;i-- ){if(messages[i].ts>0){lastTs=messages[i].ts;break;}
}
if(firstTs>0&&lastTs>0){if(firstTs>lastTs)messages.reverse();return messages;}
if(defaultReverseIfNoTime)messages.reverse();return messages;}
async function exportSessionOrArchiveTxt(role,archive=null,archiveIdx=0,exportMode='original'){if(state.archiveExportJob){showToast('当前已有存档正在导出，请稍候或先停止','warn');return;}
scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
const label=archive?getArchiveDisplayTitle(archive,archiveIdx):'当前主对话';const job={roleId:role.id,roleName:getRoleDisplayName(role),label,pages:0,fetched:0,total:0,chars:0,stopAndSave:false,cancel:false,};state.archiveExportJob=job;renderControls();try{let result=null;let usedOfficialExportApi=false;if(archive){const aid=getArchiveRecordId(archive);if(aid!=null){
setStatus(`正在通过官方存档导出接口读取「${role.name} · ${label}」...`);try{result=await readDialogsCompleteWithFetcher(
(page,size)=>requestArchiveExportDialogPage(aid,page,size),job,80,'官方存档接口'
);if(result&&result.collected.length>0){usedOfficialExportApi=true;archive.__resolvedTotal=Math.max(result.expectedTotal,result.collected.length);scheduleSaveCache();}
}catch(err){addDiagLog('warn',`官方存档接口读取失败，尝试会话接口兜底: archiveId=${aid}`,err?.message||String(err));}
}
if(!job.cancel&& !job.stopAndSave&& (!result|| !result.collected.length)){setStatus(`正在定位「${role.name} · ${label}」会话...`);const resolved=await resolveBestArchiveSessionId(role,archive,state.archiveMap.get(role.id));if(resolved.sessionId){job.pages=0;job.fetched=0;job.chars=0;result=await readDialogsCompleteWithFetcher(
(page,size)=>requestDialogPage(role.id,resolved.sessionId,page,size),job,50,'会话接口'
);if(!job.cancel&& !job.stopAndSave&& !result.complete&&result.expectedTotal>result.collected.length){job.pages=0;job.fetched=0;job.chars=0;result=await readDialogsCompleteWithFetcher(
(page,size)=>requestDialogPage(role.id,resolved.sessionId,page,size),job,16,'16条/页核对'
);}
}
}
}else{setStatus(`正在同步「${role.name}」当前主对话...`);const sessionId=await refreshLatestSessionIdForRole(role);if(!sessionId){showToast('当前角色没有有效的主对话会话','warn');return;}
result=await readDialogsCompleteWithFetcher(
(page,size)=>requestDialogPage(role.id,sessionId,page,size),job,50,'主对话'
);if(!job.cancel&& !job.stopAndSave&& !result.complete&&result.expectedTotal>result.collected.length){addDiagLog('warn',`主对话快速分页不完整 (${result.collected.length}/${result.expectedTotal})，切换 16 条/页重读`,job.roleName);job.pages=0;job.fetched=0;job.chars=0;result=await readDialogsCompleteWithFetcher(
(page,size)=>requestDialogPage(role.id,sessionId,page,size),job,16,'16条/页核对'
);}
}
if(job.cancel){setStatus('已取消存档导出','warn');showToast('已取消导出','warn');return;}
if(!result|| !result.collected.length){setStatus(`「${job.roleName} · ${label}」没有读取到聊天消息`,'warn');showToast('该存档暂无可导出的聊天内容','warn');return;}
const{collected,expectedTotal,reachedEnd}=result;ensureChronologicalOrder(collected,!usedOfficialExportApi);const isCleanMode=exportMode==='clean';const scopeKey=getPreviewScopeKey(role,archive);let greetingText='';try{const rawGreeting=await fetchRoleGreeting(role);if(rawGreeting){const cleanedG=cleanDialogFragment(rawGreeting);
if(cleanedG&& !isGreetingDuplicatedWithFirst(cleanedG,collected[0])){greetingText=cleanedG;}
}
}catch(_){}
const exportEntries=[];let totalHiddenRemoved=0;let finalCharCount=0;if(greetingText){let gOut=greetingText;if(isCleanMode){gOut=formatPreviewDisplayText(gOut,true,false);const hid=applyPreviewHiddenToMessage(scopeKey,'greeting',gOut);gOut=hid.text;totalHiddenRemoved+=hid.hiddenApplied;}
if(gOut){finalCharCount+=gOut.length;exportEntries.push({isGreeting:true,num:0,role:'assistant',time:'',text:gOut});}
}
for(let i=0;i<collected.length;i++ ){const m=collected[i];const num=i+1;let outText=m.text;if(isCleanMode){outText=formatPreviewDisplayText(outText,true,false);const msgKey=buildDialogMsgKey(m,num);const hid=applyPreviewHiddenToMessage(scopeKey,msgKey,outText);outText=hid.text;totalHiddenRemoved+=hid.hiddenApplied;if(!outText)continue;}
finalCharCount+=outText.length;exportEntries.push({isGreeting:false,num,role:m.role,time:m.time,text:outText});}
const userCount=collected.filter((m)=>m.role==='user').length;const charMsgCount=collected.filter((m)=>m.role==='assistant').length;const rounds=Math.floor(collected.length/2);const modeDesc=isCleanMode
?`纯净阅读版（已隐藏标签/代码符号${totalHiddenRemoved?` · 已剔除 ${totalHiddenRemoved} 处划选隐藏内容`:''}）`
:'原版（无删减）';addDiagLog('info',`导出存档完成: ${job.roleName} · ${label}`,`版本=${modeDesc}, 方式=${usedOfficialExportApi?'官方存档接口':'会话接口'}, 开场白=${greetingText?'有':'无'}, 总计=${collected.length}/${expectedTotal}, 字数=${finalCharCount}`);const headerLines=[
`角色：${job.roleName}`,`来源：${label}`,`导出版本：${modeDesc}`,`开场白：${greetingText?'已附带在正文最开头':'无（角色未设置或已下架）'}`,`导出时间：${new Date().toLocaleString('zh-CN')}`,`消息条数：${collected.length}${expectedTotal?` / ${expectedTotal}`:''}（我 ${userCount} 条 · 角色 ${charMsgCount} 条 · 约 ${rounds} 轮）`,`总字数：约 ${finalCharCount.toLocaleString('zh-CN')} 字`,
`完整性：${result.complete&& !job.stopAndSave?'已完整读取至末尾':(result.abortedByError?`部分导出（中途接口中断：${result.abortedByError}）`:'部分导出（已手动停止或接口分页受限）')}`,'==================================================','',];const blobParts=['\uFEFF',headerLines.join('\n')];const CHUNK=200;for(let i=0;i<exportEntries.length;i+=CHUNK){const slice=exportEntries.slice(i,i+CHUNK);
const block=slice.map((m)=> {if(m.isGreeting){return`【开场白 · ${job.roleName}】\n${m.text}\n`;}
const tPart=m.time?` [${formatDateTimeShort(m.time)}]`:'';return`#${m.num}${tPart} ${dialogSpeakerLabel(m.role,job.roleName)}\n${m.text}\n`;}).join('\n');blobParts.push(block,'\n');}
const safeFile=(s)=>String(s||'').replace(/[\\/:*?"<>|\r\n]+/g,'_').trim().slice(0,40)||'存档';const dateStr=new Date().toISOString().slice(0,10);const suffix=isCleanMode?'_纯净版':'';const filename=`${safeFile(job.roleName)}_${safeFile(label)}${suffix}_${dateStr}.txt`;const blob=new Blob(blobParts,{type:'text/plain;charset=utf-8'});downloadBlobFile(filename,blob);
const wanFinal=(finalCharCount/10000).toFixed(1);const doneMsg=`${isCleanMode?'纯净版':'原版'}导出完成：${greetingText?'含开场白 + ':''}共 ${collected.length} 条（约 ${wanFinal} 万字）`;setProgress('导出完成',100);setStatus(doneMsg,'ok');showToast(doneMsg,'ok');}catch(err){addDiagLog('error',`存档导出失败: ${job.roleName} - ${label}`,err?.message||String(err));setStatus(`存档导出失败：${err?.message||err}`,'err');
showToast(`存档导出失败：${err?.message||err}`,'err');}finally{state.archiveExportJob=null;renderAll();}
}
function getCurrentChattingRoleId(){try{const u=new URL(W.location.href);if(!/^\/chat(?:\/|$)/i.test(u.pathname))return'';const directId=String(u.searchParams.get('roleId')||u.searchParams.get('characterId')||'').trim();if(directId)return directId;const pathMatch=u.pathname.match(/^\/chat\/([0-9a-f-]{12,})/i);if(pathMatch&&pathMatch[1])return pathMatch[1];
const sc=String(u.searchParams.get('shareCode')||'').trim();if(sc){const hit=state.roles.find((r)=>r.shareCode===sc||state.shareCodeCache.get(r.id)===sc);if(hit)return hit.id;}
const sid=realSessionId(u.searchParams.get('sessionId'));if(sid){const hit=state.roles.find((r)=>realSessionId(r.lastSessionId)===sid);if(hit)return hit.id;}
}catch(_){}
return'';}
function getArchiveViewRoles(){const q=String(state.archiveSearchQuery||'').trim().toLocaleLowerCase('zh-CN');const list=state.roles.filter((r)=> {const arch=state.archiveMap.get(r.id);const hasList=Array.isArray(arch);const count=hasList?arch.length:-1;if(state.archiveFilterMode==='has'&& !(count>0))return false;
if(state.archiveFilterMode==='removed'&& !isRoleRemovedOrDeleted(r))return false;if(state.archiveFilterMode==='unchecked'&&hasList)return false;if(!q)return true;const archNames=hasList?arch.map((a,idx)=>getArchiveDisplayTitle(a,idx)).join(' '):'';const remark=getRoleRemark(r.id);
const hay=`${remark} ${r.name} ${r.authorName} ${r.authorId} ${r.id} ${archNames}`.toLocaleLowerCase('zh-CN');return q.split(/\s+/).filter(Boolean).every((term)=>hay.includes(term));});const getRounds=(r)=> {const st=state.roleStatsMap.get(r.id);return st&& !st.error&&Number.isFinite(st.totalRounds)?st.totalRounds:-1;};const getFirstMet=(r)=> {
const st=state.roleStatsMap.get(r.id);return st&& !st.error&&st.firstMetTs>0?st.firstMetTs:0;};const getArchCnt=(r)=> {const a=state.archiveMap.get(r.id);return Array.isArray(a)?a.length:-1;};const activeChatId=(state.archiveFilterMode==='all'||state.archiveFilterMode==='has')
?getCurrentChattingRoleId()
:'';const sortMode=state.archiveSortMode||'archives-desc';list.sort((a,b)=> {if(activeChatId){const aAct=a.id===activeChatId?1:0;const bAct=b.id===activeChatId?1:0;if(aAct!==bAct)return bAct-aAct;}
if(sortMode==='rounds-desc'){const ra=getRounds(a);const rb=getRounds(b);if(rb!==ra)return rb-ra;const ca=getArchCnt(a);const cb=getArchCnt(b);if(cb!==ca)return cb-ca;return(a.name||'').localeCompare(b.name||'','zh-CN');}
if(sortMode==='first-met-asc'){const fa=getFirstMet(a);const fb=getFirstMet(b);if(fa>0&&fb>0&&fa!==fb)return fa-fb;if((fa>0)!== (fb>0))return fa>0?-1:1;const ra=getRounds(a);const rb=getRounds(b);if(rb!==ra)return rb-ra;return(a.name||'').localeCompare(b.name||'','zh-CN');}
if(sortMode==='archives-desc'){const ca=getArchCnt(a);const cb=getArchCnt(b);if(cb!==ca)return cb-ca;const ra=getRounds(a);const rb=getRounds(b);if(rb!==ra)return rb-ra;return(a.name||'').localeCompare(b.name||'','zh-CN');}
return(a.name||'').localeCompare(b.name||'','zh-CN');});return list;}
function getStatusLabel(r){if(r.linkStatus==='active')return'正常';if(r.linkStatus==='expired')return'分享已失效';if(r.linkStatus==='deleted')return'已删除/下架';return'待确认';}
function getRoleUrl(r){return`${ORIGIN}/chat?roleId=${encodeURIComponent(r.id)}`;}
function getSessionUrl(r){const sid=realSessionId(r.lastSessionId);return sid
?`${ORIGIN}/chat?roleId=${encodeURIComponent(r.id)}&sessionId=${encodeURIComponent(sid)}`
:getRoleUrl(r);}
function toggleTagTokenInQuery(rawQuery,tag){const cleanTag=String(tag||'').trim().replace(/^#+/,'');if(!cleanTag)return String(rawQuery||'');const targetToken=`#${cleanTag}`;const targetLower=targetToken.toLocaleLowerCase('zh-CN');const tokens=String(rawQuery||'').trim().split(/\s+/).filter(Boolean);const exists=tokens.some((t)=>t.toLocaleLowerCase('zh-CN')===targetLower);
const next=exists
?tokens.filter((t)=>t.toLocaleLowerCase('zh-CN')!==targetLower)
:[...tokens,targetToken];return next.join(' ');}
function matchesSearch(role,rawQuery){const q=String(rawQuery||'').trim().toLocaleLowerCase('zh-CN');if(!q)return true;const tagsLower=(role.tags|| []).map((t)=>String(t).toLocaleLowerCase('zh-CN'));const tokens=q.split(/[\s,，、]+/).filter(Boolean);const mustTags=tokens.filter((t)=>t.startsWith('#')&&t.length>1).map((t)=>t.slice(1));
const banTags=tokens.filter((t)=>t.startsWith('-#')&&t.length>2).map((t)=>t.slice(2));if(mustTags.some((mt)=> !tagsLower.some((t)=>t.includes(mt))))return false;if(banTags.some((bt)=>tagsLower.some((t)=>t.includes(bt))))return false;const textTerms=tokens.filter((t)=> !t.startsWith('#')&& !t.startsWith('-#'));if(!textTerms.length)return true;
const hay=`${getRoleDisplayName(role)} ${getRoleRemark(role.id)} ${role.name} ${getAuthorDisplayName(role.authorId,role.authorName)} ${role.authorName} ${role.authorId} ${role.id} ${tagsLower.join(' ')} ${getStatusLabel(role)} ${role.visibility}`.toLocaleLowerCase('zh-CN');return textTerms.every((term)=>hay.includes(term));}
function getFilteredRoles(){return state.roles.filter((r)=> {switch(state.category){case'public':
if(isRoleInvalid(r)||r.visibility!=='公开')return false;break;case'unfav':
if(r.isFav|| !r.hasChatHistory||isRoleRemovedOrDeleted(r))return false;break;case'fav-unchatted':
if(!r.isFav||isRoleInvalid(r)||r.hasChatHistory)return false;break;case'link-only':
if(isRoleInvalid(r)||r.visibility!=='仅链接')return false;break;case'invalid':
if(!isRoleInvalid(r))return false;if(state.invalidSubFilter==='expired'&&r.linkStatus!=='expired')return false;if(state.invalidSubFilter==='deleted'&&r.linkStatus!=='deleted')return false;break;default:
break;}
return matchesSearch(r,state.searchQuery);});}
function escHtml(v){return String(v??'').replace(/[&<>"']/g,(ch)=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',}[ch]));}
function downloadBlobFile(filename,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);}
function exportRolesExcel(){const rows=state.roles;if(!rows.length){showToast('当前没有可导出的角色数据，请先扫描全部角色','warn');return;}
const headers=[
'序号','角色名字','作者名字','作者UID','卡片状态','可见性','是否已收藏','是否已聊过','标签','角色链接','会话链接','角色ID'
];const bodyRows=rows.map((r,idx)=> {const roleUrl=getRoleUrl(r);const sessUrl=getSessionUrl(r);const cells=[
idx+1,getRoleDisplayName(r),getAuthorDisplayName(r.authorId,r.authorName),r.authorId||'',getStatusLabel(r),r.visibility||'未知',r.isFav?'是':'否',r.hasChatHistory?'是':'否',(r.tags|| []).join('、'),`<a href="${escHtml(roleUrl)}">${escHtml(roleUrl)}</a>`,`<a href="${escHtml(sessUrl)}">${escHtml(sessUrl)}</a>`,r.id,];return`<tr>${cells.map((c,ci)=> {
if(ci===9||ci===10)return`<td>${c}</td>`;return`<td style="mso-number-format:'\\@';">${escHtml(c)}</td>`;}).join('')}</tr>`;}).join('');
const html=`<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
table{border-collapse:collapse;font-family:"Microsoft YaHei",sans-serif;font-size:12px;}
th{background:#2563eb;color:#ffffff;font-weight:bold;padding:8px 10px;border:1px solid #bfdbfe;}
td{padding:6px 10px;border:1px solid #dbeafe;vertical-align:middle;}
tr:nth-child(even) td{background:#f8fbff;}
</style></head><body>
<table><thead><tr>${headers.map((h)=>`<th>${escHtml(h)}</th>`).join('')}</tr></thead><tbody>${bodyRows}</tbody></table>
</body></html>`;
const blob=new Blob(['\uFEFF',html],{type:'application/vnd.ms-excel;charset=utf-8'});const dateStr=new Date().toISOString().slice(0,10);downloadBlobFile(`角色卡小助手ᗜ×ᗜ_全部角色_${dateStr}.xls`,blob);showToast(`已导出 ${rows.length} 条全部角色卡（Excel）`,'ok');}
async function exportByFoldersExcel(onStep){if(state.exportBusy)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.exportBusy=true;try{if(onStep)onStep('正在读取全部收藏夹列表...');const folders=await requestFavoriteFolders();state.orgFolders=folders;const knownMap=new Map(state.roles.map((r)=> [r.id,r]));const inAnyFolder=new Set();const folderGroups=[];let cursor=0;let done=0;const total=folders.length;const folderResults=new Array(total);const worker=async()=> {while(cursor<total){
const idx=cursor++ ;const f=folders[idx];const items=[];try{const rawList=await requestFolderCharacterItems(f.id);for(const raw of rawList){const norm=normalizeRoleItem(raw,{forceFav:true});if(!norm)continue;const known=knownMap.get(norm.id);const merged=known?mergeRoleItem(known,norm):norm;inAnyFolder.add(merged.id);items.push(merged);}
}catch(_){}
folderResults[idx]={folderName:String(f.name||`收藏夹_${f.id}`),items};done++ ;if(onStep)onStep(`正在读取收藏夹 (${done}/${total})：${f.name||f.id}`);await sleep(70);}
};if(total)await Promise.all([worker(),worker(),worker()]);for(const fg of folderResults){if(fg&&fg.items.length)folderGroups.push(fg);}
const unfoldered=state.roles.filter((r)=> !inAnyFolder.has(r.id));if(unfoldered.length){folderGroups.push({folderName:'未收藏',items:unfoldered});}
if(!folderGroups.length){showToast('没有可导出的收藏夹或角色数据，请先扫描全部角色','warn');return;}
const headers=['收藏夹名字','作者名字','作者UID','角色名字','卡片状态','角色链接','会话链接'];const trs=[];let totalRows=0;for(const grp of folderGroups){const sortedItems=[...grp.items].sort((a,b)=> {const auA=a.authorName||a.authorId||'zzz';const auB=b.authorName||b.authorId||'zzz';const cmp=auA.localeCompare(auB,'zh-CN');if(cmp!==0)return cmp;return(a.name||'').localeCompare(b.name||'','zh-CN');});
trs.push(`<tr><td colspan="7" style="background:#dbeafe;color:#1e3a8a;font-weight:bold;padding:8px 10px;">📂 ${escHtml(grp.folderName)}（${sortedItems.length} 张）</td></tr>`);for(const r of sortedItems){totalRows++ ;const roleUrl=getShareUrl(r)||getRoleUrl(r);const sessUrl=getSessionUrl(r);const authorDisp=getAuthorDisplayName(r.authorId,r.authorName);
trs.push(`<tr>
            <td style="mso-number-format:'\\@';">${escHtml(grp.folderName)}</td>
            <td style="mso-number-format:'\\@';">${escHtml(authorDisp)}</td>
            <td style="mso-number-format:'\\@';">${escHtml(r.authorId||'')}</td>
            <td style="mso-number-format:'\\@';">${escHtml(getRoleDisplayName(r))}</td>
            <td style="mso-number-format:'\\@';">${escHtml(getStatusLabel(r))}</td>
            <td><a href="${escHtml(roleUrl)}">${escHtml(roleUrl)}</a></td>
            <td><a href="${escHtml(sessUrl)}">${escHtml(sessUrl)}</a></td>
          </tr>`);
}
}
const html=`<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
table{border-collapse:collapse;font-family:"Microsoft YaHei",sans-serif;font-size:12px;}
th{background:#2563eb;color:#ffffff;font-weight:bold;padding:8px 10px;border:1px solid #bfdbfe;}
td{padding:6px 10px;border:1px solid #dbeafe;vertical-align:middle;}
</style></head><body>
<table><thead><tr>${headers.map((h)=>`<th>${escHtml(h)}</th>`).join('')}</tr></thead><tbody>${trs.join('')}</tbody></table>
</body></html>`;
const blob=new Blob(['\uFEFF',html],{type:'application/vnd.ms-excel;charset=utf-8'});const dateStr=new Date().toISOString().slice(0,10);downloadBlobFile(`角色卡小助手ᗜ×ᗜ_按收藏夹导出_${dateStr}.xls`,blob);setStatus(`按收藏夹导出完成：共 ${folderGroups.length} 个分类，${totalRows} 条记录`,'ok');showToast(`已导出 ${folderGroups.length} 个收藏夹分类（${totalRows} 条）`,'ok');}catch(err){
setStatus(`按收藏夹导出失败：${err?.message||err}`,'err');showToast(`导出失败：${err?.message||err}`,'err');}finally{state.exportBusy=false;syncBackgroundRunningUI();}
}
const CMH_CRC_TABLE=(()=> {const t=new Uint32Array(256);for(let n=0;n<256;n++ ){let c=n;for(let k=0;k<8;k++ )c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}
return t;})();function calcCrc32(bytes){let c=0xFFFFFFFF;for(let i=0;i<bytes.length;i++ )c=CMH_CRC_TABLE[(c^bytes[i])&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
function buildStoredZipBlob(files,mime){const enc=new TextEncoder();const parts=[];const central=[];let offset=0;const d=new Date();const dosTime=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);const dosDate=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();for(const f of files){const nameBytes=enc.encode(f.name);
const dataBytes=typeof f.data==='string'?enc.encode(f.data):f.data;const crc=calcCrc32(dataBytes);const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,dosTime,true);lh.setUint16(12,dosDate,true);lh.setUint32(14,crc,true);lh.setUint32(18,dataBytes.length,true);
lh.setUint32(22,dataBytes.length,true);lh.setUint16(26,nameBytes.length,true);lh.setUint16(28,0,true);parts.push(new Uint8Array(lh.buffer),nameBytes,dataBytes);const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,dosTime,true);
ch.setUint16(14,dosDate,true);ch.setUint32(16,crc,true);ch.setUint32(20,dataBytes.length,true);ch.setUint32(24,dataBytes.length,true);ch.setUint16(28,nameBytes.length,true);ch.setUint32(42,offset,true);central.push(new Uint8Array(ch.buffer),nameBytes);offset+=30+nameBytes.length+dataBytes.length;}
const cdSize=central.reduce((sum,arr)=>sum+arr.length,0);const eocd=new DataView(new ArrayBuffer(22));eocd.setUint32(0,0x06054b50,true);eocd.setUint16(8,files.length,true);eocd.setUint16(10,files.length,true);eocd.setUint32(12,cdSize,true);eocd.setUint32(16,offset,true);return new Blob([...parts,...central,new Uint8Array(eocd.buffer)],{type:mime});}
function xmlEsc(v){return String(v??'')
.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')
.replace(/&/g,'&amp;')
.replace(/</g,'&lt;')
.replace(/>/g,'&gt;')
.replace(/"/g,'&quot;');}
async function exportCleanWordDocx(options={}){if(state.exportBusy)return;if(!state.roles.length){showToast('当前没有可导出的角色数据，请先扫描全部角色','warn');return;}
const{fetchMissingShareCodes=true,onStep,isSkipRequested}=options;state.exportBusy=true;try{const validRoles=state.roles.filter((r)=> !isRoleInvalid(r));const expiredRoles=state.roles.filter((r)=>r.linkStatus==='expired');const deletedRoles=state.roles.filter((r)=>r.linkStatus==='deleted');if(fetchMissingShareCodes){
const missing=validRoles.filter((r)=> !r.shareCode&& !state.shareCodeCache.has(r.id));if(missing.length){let cursor=0;let done=0;const total=missing.length;let rateCoolUntil=0;const worker=async()=> {while(cursor<total){if(isSkipRequested&&isSkipRequested())return;while(Date.now()<rateCoolUntil){if(isSkipRequested&&isSkipRequested())return;await sleep(300);}
const r=missing[cursor++ ];try{const sc=await requestShareCode(r.id);if(sc)r.shareCode=sc;}catch(err){if(Number(err?.status)===429){rateCoolUntil=Date.now()+5000;}
}
done++ ;if(onStep)onStep(`正在获取分享链接 (${done}/${total})：${r.name}`);await sleep(110);}
};await Promise.all([worker(),worker(),worker()]);await saveCacheNow();}
}
if(onStep)onStep('正在生成 Word 文档 (.docx)...');const bodyParas=[];const rels=[];let relSeq=1;const addHeading=(text,sizeHalfPt=32,colorHex='1E3A8A',spaceBefore=240,spaceAfter=120)=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:b/><w:color w:val="${colorHex}"/><w:sz w:val="${sizeHalfPt}"/><w:szCs w:val="${sizeHalfPt}"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addSubNote=(text,colorHex='64748B')=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="40" w:after="140"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:color w:val="${colorHex}"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addAuthorTitle=(text)=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="200" w:after="60"/>`+
`<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="3" w:color="BFDBFE"/></w:pBdr></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:b/><w:color w:val="1D4ED8"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addRoleLinkLine=(labelText,url,suffixNote='')=> {const rid=`rIdLink${relSeq++}`;rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${xmlEsc(url)}" TargetMode="External"/>`);bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="30" w:after="30"/><w:ind w:left="160"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:color w:val="0F172A"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(labelText)}</w:t></w:r>`+
`<w:hyperlink r:id="${rid}" w:history="1"><w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:eastAsia="Microsoft YaHei"/>`+
`<w:color w:val="2563EB"/><w:u w:val="single"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(url)}</w:t></w:r></w:hyperlink>`+
(suffixNote?`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/><w:color w:val="94A3B8"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr><w:t xml:space="preserve">${xmlEsc(suffixNote)}</w:t></w:r>`:'')+
`</w:p>`
);};const nowStr=new Date().toLocaleString('zh-CN');addHeading('角色卡分享链接目录',34,'1E3A8A',0,80);addSubNote(`导出时间：${nowStr}  ·  有效角色 ${validRoles.length} 张  ·  分享已失效 ${expiredRoles.length} 张  ·  已删除/下架 ${deletedRoles.length} 张`);const authorMap=new Map();for(const r of validRoles){const key=r.authorId?`uid:${r.authorId}`:(r.authorName?`name:${r.authorName}`:'unknown');
if(!authorMap.has(key)){authorMap.set(key,{authorName:r.authorName||'未知作者',authorId:r.authorId||'',rows:[],});}
const g=authorMap.get(key);if(r.authorName&&g.authorName==='未知作者')g.authorName=r.authorName;g.rows.push(r);}
const sortedAuthors=[...authorMap.values()].sort((a,b)=>b.rows.length-a.rows.length||a.authorName.localeCompare(b.authorName,'zh-CN'));let shareCodeHitCount=0;for(const g of sortedAuthors){const headerText=g.authorId
?`作者名：${g.authorName}（UID: ${g.authorId}）`
:`作者名：${g.authorName}`;addAuthorTitle(headerText);g.rows.sort((a,b)=> (a.name||'').localeCompare(b.name||'','zh-CN'));for(const r of g.rows){const shareUrl=getShareUrl(r);if(shareUrl){shareCodeHitCount++ ;addRoleLinkLine(`${getRoleDisplayName(r)}：`,shareUrl);}else{addRoleLinkLine(`${getRoleDisplayName(r)}：`,getRoleUrl(r),'（无分享码，附角色链接）');}
}
}
if(expiredRoles.length||deletedRoles.length){addHeading('已失效 / 已删除角色',28,'B91C1C',320,80);addSubNote('以下卡片目前无法直接访问，保留原记录以便后续关注是否恢复：');if(expiredRoles.length){addAuthorTitle(`分享已失效（${expiredRoles.length} 张 · 卡可能仍在平台）`);for(const r of expiredRoles){const authorPart=r.authorName?` [作者：${r.authorName}${r.authorId?` / ${r.authorId.slice(0,8)}`:''}]`:'';
const link=getShareUrl(r)||getRoleUrl(r);addRoleLinkLine(`${getRoleDisplayName(r)}${authorPart}：`,link);}
}
if(deletedRoles.length){addAuthorTitle(`角色已删除 / 下架（${deletedRoles.length} 张）`);for(const r of deletedRoles){const authorPart=r.authorName?` [作者：${r.authorName}${r.authorId?` / ${r.authorId.slice(0,8)}`:''}]`:'';addRoleLinkLine(`${getRoleDisplayName(r)}${authorPart}：`,getRoleUrl(r));}
}
}
const documentXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyParas.join('\n    ')}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>
  </w:body>
</w:document>`;
const zipFiles=[
{name:'[Content_Types].xml',
data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
},{name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,},{name:'word/document.xml',data:documentXml,},{
name:'word/_rels/document.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`,},];const docxBlob=buildStoredZipBlob(zipFiles,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
const dateStr=new Date().toISOString().slice(0,10);downloadBlobFile(`角色卡小助手ᗜ×ᗜ_分享链接目录_${dateStr}.docx`,docxBlob);const msg=`已导出 Word 文档：有效 ${validRoles.length} 张（含分享链接 ${shareCodeHitCount} 条），失效/删除 ${expiredRoles.length+deletedRoles.length} 张`;setStatus(msg,'ok');showToast(msg,'ok');}catch(err){setStatus(`Word 导出失败：${err?.message||err}`,'err');
showToast(`Word 导出失败：${err?.message||err}`,'err');}finally{state.exportBusy=false;syncBackgroundRunningUI();}
}
async function exportMinimalWordDocx(mode='all',onStep=null){if(state.exportBusy)return;const byFolder=mode==='folders';if(byFolder){scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
}else if(!state.roles.length){showToast('当前没有可导出的角色数据，请先扫描全部角色','warn');return;}
state.exportBusy=true;syncBackgroundRunningUI();try{const groupByAuthor=(items)=> {const map=new Map();for(const r of items|| []){if(!r|| !r.id)continue;const key=r.authorId?`uid:${r.authorId}`:(r.authorName?`name:${r.authorName}`:'unknown');if(!map.has(key)){map.set(key,{key,authorId:r.authorId||'',authorName:r.authorName||'',rows:[],seenIds:new Set(),});}
const g=map.get(key);if(r.authorName&& !g.authorName)g.authorName=r.authorName;if(!g.seenIds.has(r.id)){g.seenIds.add(r.id);g.rows.push(r);}
}
const groups=[...map.values()].map((g)=> ({...g,dispName:g.key==='unknown'?'未知作者':getAuthorDisplayName(g.authorId,g.authorName),}));groups.sort((a,b)=> {if(a.key==='unknown'&&b.key!=='unknown')return 1;if(b.key==='unknown'&&a.key!=='unknown')return-1;if(b.rows.length!==a.rows.length)return b.rows.length-a.rows.length;return a.dispName.localeCompare(b.dispName,'zh-CN');});
groups.forEach((g)=> {g.rows.sort((a,b)=>getRoleDisplayName(a).localeCompare(getRoleDisplayName(b),'zh-CN'));});return groups;};const bodyParas=[];const addDocTitle=(text)=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="0" w:after="70"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:b/><w:color w:val="1E3A8A"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addSubNote=(text)=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="20" w:after="130"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:color w:val="64748B"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addSectionHeading=(text,colorHex='1E3A8A',borderHex='BFDBFE',spaceBefore=240)=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="${spaceBefore}" w:after="70"/>`+
`<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="3" w:color="${borderHex}"/></w:pBdr></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:b/><w:color w:val="${colorHex}"/><w:sz w:val="25"/><w:szCs w:val="25"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addAuthorHeading=(text,indentLeft=0,withBorder=false,colorHex='1D4ED8')=> {const indXml=indentLeft>0?`<w:ind w:left="${indentLeft}"/>`:'';const bdrXml=withBorder?`<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="2" w:color="DCE8F8"/></w:pBdr>`:'';bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="${withBorder?160:90}" w:after="36"/>${indXml}${bdrXml}</w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:b/><w:color w:val="${colorHex}"/><w:sz w:val="${withBorder?22:21}"/><w:szCs w:val="${withBorder?22:21}"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addRoleLine=(roleName,suffix='',indentLeft=200)=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="18" w:after="18"/><w:ind w:left="${indentLeft}"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:color w:val="1E293B"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(roleName)}</w:t></w:r>`+
(suffix?`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/><w:color w:val="94A3B8"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr><w:t xml:space="preserve">${xmlEsc(suffix)}</w:t></w:r>`:'')+
`</w:p>`
);};const appendInvalidSection=(invalidItems,authorIndent=120,roleIndent=300)=> {if(!invalidItems.length)return;addSectionHeading(`已失效（${invalidItems.length} 张）`,'B91C1C','FECACA',280);const invGroups=groupByAuthor(invalidItems);for(const g of invGroups){addAuthorHeading(`${g.dispName}（${g.rows.length} 张）`,authorIndent,false,'991B1B');for(const r of g.rows){
const tag=r.linkStatus==='expired'?'（分享失效）':'（已删除/下架）';addRoleLine(`· ${getRoleDisplayName(r)}`,tag,roleIndent);}
}
};const nowStr=new Date().toLocaleString('zh-CN');const dateStr=new Date().toISOString().slice(0,10);let filename='';let summaryMsg='';if(byFolder){if(onStep)onStep('正在读取全部收藏夹列表...');const folders=await requestFavoriteFolders();state.orgFolders=folders;const knownMap=new Map(state.roles.map((r)=> [r.id,r]));const inAnyFolderAll=new Set();const invalidMap=new Map();
for(const r of state.roles){if(isRoleInvalid(r))invalidMap.set(r.id,r);}
let cursor=0;let done=0;const total=folders.length;const folderResults=new Array(total);const worker=async()=> {while(cursor<total){const idx=cursor++ ;const f=folders[idx];const validItems=[];const seenInFolder=new Set();try{const rawList=await requestFolderCharacterItems(f.id);for(const raw of rawList){const norm=normalizeRoleItem(raw,{forceFav:true});
if(!norm||seenInFolder.has(norm.id))continue;seenInFolder.add(norm.id);const known=knownMap.get(norm.id);const merged=known?mergeRoleItem(known,norm):norm;inAnyFolderAll.add(merged.id);if(isRoleInvalid(merged)){invalidMap.set(merged.id,merged);}else{validItems.push(merged);}
}
}catch(_){}
folderResults[idx]={folderName:String(f.name||`收藏夹_${f.id}`),items:validItems};done++ ;if(onStep)onStep(`正在读取收藏夹 (${done}/${total})：${f.name||f.id}`);await sleep(70);}
};if(total)await Promise.all([worker(),worker(),worker()]);const folderGroups=[];const uniqueValidIds=new Set();for(const fg of folderResults){if(fg&&fg.items.length){folderGroups.push(fg);fg.items.forEach((r)=>uniqueValidIds.add(r.id));}
}
const unfolderedValid=state.roles.filter((r)=> !isRoleInvalid(r)&& !inAnyFolderAll.has(r.id));if(unfolderedValid.length){folderGroups.push({folderName:'未归入收藏夹',items:unfolderedValid});unfolderedValid.forEach((r)=>uniqueValidIds.add(r.id));}
const invalidList=[...invalidMap.values()];if(!folderGroups.length&& !invalidList.length){showToast('没有可导出的收藏夹或角色数据，请先扫描全部角色','warn');return;}
if(onStep)onStep('正在生成极简 Word 清单...');addDocTitle('角色卡极简清单（按收藏夹）');addSubNote(`导出时间：${nowStr}  ·  ${folderGroups.length} 个分组  ·  有效角色 ${uniqueValidIds.size} 张  ·  已失效 ${invalidList.length} 张`);for(const grp of folderGroups){addSectionHeading(`${grp.folderName}（${grp.items.length} 张）`,'1E3A8A','BFDBFE',220);const authorGroups=groupByAuthor(grp.items);
for(const g of authorGroups){addAuthorHeading(`${g.dispName}（${g.rows.length} 张）`,140,false,'3B679B');for(const r of g.rows){addRoleLine(`· ${getRoleDisplayName(r)}`,'',340);}
}
}
appendInvalidSection(invalidList,140,340);filename=`角色卡小助手ᗜ×ᗜ_极简清单_按收藏夹_${dateStr}.docx`;summaryMsg=`已导出极简清单（按收藏夹）：${folderGroups.length} 个分组，有效 ${uniqueValidIds.size} 张，已失效 ${invalidList.length} 张`;}else{if(onStep)onStep('正在生成极简 Word 清单...');const validRoles=state.roles.filter((r)=> !isRoleInvalid(r));const invalidRoles=state.roles.filter((r)=>isRoleInvalid(r));
addDocTitle('角色卡极简清单（全部）');addSubNote(`导出时间：${nowStr}  ·  有效角色 ${validRoles.length} 张  ·  已失效 ${invalidRoles.length} 张`);const authorGroups=groupByAuthor(validRoles);for(const g of authorGroups){addAuthorHeading(`${g.dispName}（${g.rows.length} 张）`,0,true,'1D4ED8');for(const r of g.rows){addRoleLine(`· ${getRoleDisplayName(r)}`,'',200);}
}
appendInvalidSection(invalidRoles,100,280);filename=`角色卡小助手ᗜ×ᗜ_极简清单_全部_${dateStr}.docx`;summaryMsg=`已导出极简清单（全部）：有效 ${validRoles.length} 张，已失效 ${invalidRoles.length} 张`;}
const documentXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyParas.join('\n    ')}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>
  </w:body>
</w:document>`;
const zipFiles=[
{name:'[Content_Types].xml',
data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
},{name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,},{name:'word/document.xml',data:documentXml,},{
name:'word/_rels/document.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`,},];const docxBlob=buildStoredZipBlob(zipFiles,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');downloadBlobFile(filename,docxBlob);
setStatus(summaryMsg,'ok');showToast(summaryMsg,'ok');}catch(err){setStatus(`极简清单导出失败：${err?.message||err}`,'err');showToast(`极简清单导出失败：${err?.message||err}`,'err');}finally{state.exportBusy=false;syncBackgroundRunningUI();}
}
function compareSemver(a,b){const pa=String(a||'').replace(/^v/i,'').split(/[^\d]+/).filter(Boolean).map(Number);const pb=String(b||'').replace(/^v/i,'').split(/[^\d]+/).filter(Boolean).map(Number);const len=Math.max(pa.length,pb.length);for(let i=0;i<len;i++ ){const na=pa[i]||0;const nb=pb[i]||0;if(na!==nb)return na>nb?1:-1;}
return 0;}
function fetchRemoteUpdateText(url){return new Promise((resolve,reject)=> {const gmXhr=(typeof GM!=='undefined'&&typeof GM.xmlHttpRequest==='function')
?GM.xmlHttpRequest
:(typeof GM_xmlhttpRequest==='function'?GM_xmlhttpRequest:null);if(gmXhr){try{gmXhr({method:'GET',url,nocache:true,timeout:15000,headers:{Accept:'text/plain, */*','Cache-Control':'no-cache',Pragma:'no-cache'},onload:(res)=> {if(res.status>=200&&res.status<300)resolve(String(res.responseText||''));else reject(new Error(`HTTP ${res.status}`));},
onerror:()=>reject(new Error('网络连接失败（可能需要检查网络或代理）')),ontimeout:()=>reject(new Error('连接 GitHub 超时')),});return;}catch(_){}
}
rawFetch(url,{method:'GET',cache:'no-store',credentials:'omit'})
.then((res)=> {if(!res.ok)throw new Error(`HTTP ${res.status}`);return res.text();})
.then(resolve)
.catch((err)=>reject(err));});}
async function checkForScriptUpdate(manual=false){if(state.updateChecking)return false;if(!manual){try{const cached=JSON.parse(W.localStorage.getItem(UPDATE_CHECK_KEY)||'null');if(cached&&cached.checkedAt&&Date.now()-Number(cached.checkedAt)<UPDATE_CHECK_INTERVAL_MS){state.latestVersion=String(cached.latestVersion||'');state.updateCheckedAt=Number(cached.checkedAt||0);
state.updateInstallUrl=`${CLOUD_UPDATE_URL}?t=${cached.checkedAt}`;state.updateAvailable=compareSemver(state.latestVersion,SCRIPT_VERSION)>0;renderUpdateUI();return state.updateAvailable;}
}catch(_){}
}
state.updateChecking=true;state.updateError='';if(manual){state.updateDismissed=false;showToast('正在连接云端检查更新...','ok');}
renderUpdateUI();try{const now=Date.now();const checkUrl=`${CLOUD_UPDATE_URL}?t=${now}`;const text=await fetchRemoteUpdateText(checkUrl);const header=text.slice(0,3500);const match=header.match(/^\/\/\s*@version\s+([^\s]+)\s*$/mi);const latest=match?String(match[1]).trim():'';if(!latest)throw new Error('云端文件未识别到 @version 版本号');state.latestVersion=latest;
state.updateCheckedAt=now;state.updateInstallUrl=checkUrl;state.updateAvailable=compareSemver(latest,SCRIPT_VERSION)>0;if(state.updateAvailable)state.updateDismissed=false;try{W.localStorage.setItem(UPDATE_CHECK_KEY,JSON.stringify({checkedAt:now,latestVersion:latest,}));}catch(_){}
if(state.updateAvailable){showToast(`发现新版本 v${latest}（当前 v${SCRIPT_VERSION}），可点击顶部横幅一键更新`,'ok');}else if(manual){showToast(`当前已是最新版本 (v${SCRIPT_VERSION})`,'ok');}
return state.updateAvailable;}catch(err){const msg=String(err?.message||err);state.updateError=msg;if(manual){showToast(`检查更新失败：${msg}`,'warn');}
return false;}finally{state.updateChecking=false;renderUpdateUI();}
}
function openScriptUpdateInstall(){const url=state.updateInstallUrl||`${CLOUD_UPDATE_URL}?t=${Date.now()}`;W.open(url,'_blank','noopener');showToast('已打开新版安装页，在油猴弹窗点「更新/重新安装」后刷新本页即可','ok');}
const ACCOUNT_VAULT_KEY='cmh_account_vault_v1';const ACCOUNT_CRED_PREFIX='cmh_acc_cred_v1_';const ACCOUNT_FORM_PENDING_KEY='cmh_acc_form_pending_v1';const MAIN_CHECKIN_PENDING_KEY='cmh_main_checkin_pending_v1';function getTodayDateKey(offsetDays=0){const d=new Date();if(offsetDays)d.setDate(d.getDate()+offsetDays);const pad=(n)=>String(n).padStart(2,'0');
return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;}
function getCheckInDateKey(ts=Date.now()){const t=Number(ts);const shifted=new Date((Number.isFinite(t)&&t>0?t:Date.now())-4*3600*1000);const pad=(n)=>String(n).padStart(2,'0');return`${shifted.getFullYear()}-${pad(shifted.getMonth()+1)}-${pad(shifted.getDate())}`;}
function formatGemNumber(val){const n=Number(val);if(!Number.isFinite(n))return'-';const fixed=Number(n.toFixed(2));return fixed.toLocaleString('zh-CN',{maximumFractionDigits:2});}
function formatGemCompact(val){const n=Number(val);if(!Number.isFinite(n))return'-';if(n>=10000)return`${(n/10000).toFixed(2)}w`;return formatGemNumber(n);}
function extractVipLabelFromUser(u){if(!u||typeof u!=='object')return'';const parts=[];const bas=Number(u.basicVipDays||0);const mid=Number(u.middleVipDays||0);const adv=Number(u.advancedVipDays||0);if(bas>0)parts.push(`初级会员 · ${bas}天`);if(mid>0)parts.push(`中级会员 · ${mid}天`);if(adv>0)parts.push(`高级会员 · ${adv}天`);return parts.join(' / ');}
function getAccountVipBadges(obj){if(!obj||typeof obj!=='object')return[];let bas=Number(obj.basicVipDays||0);let mid=Number(obj.middleVipDays||0);let adv=Number(obj.advancedVipDays||0);if(bas<=0&&mid<=0&&adv<=0&&obj.vipLabel){const s=String(obj.vipLabel);const mBas=s.match(/(?:初级|基础)会员[\s·]*([0-9]+)\s*天/);const mMid=s.match(/(?:中级|进阶)会员[\s·]*([0-9]+)\s*天/);
const mAdv=s.match(/(?:高级|超级)会员[\s·]*([0-9]+)\s*天/);if(mBas)bas=Number(mBas[1])||0;if(mMid)mid=Number(mMid[1])||0;if(mAdv)adv=Number(mAdv[1])||0;}
const badges=[];if(bas>0)badges.push({level:'bas',text:`初级会员 · ${bas}天`});if(mid>0)badges.push({level:'mid',text:`中级会员 · ${mid}天`});if(adv>0)badges.push({level:'adv',text:`高级会员 · ${adv}天`});return badges;}
function parseCheckInFromHistoryRows(rows,checkInDayKey=getCheckInDateKey()){if(!Array.isArray(rows)|| !rows.length)return null;for(const item of rows){if(!item||typeof item!=='object')continue;const desc=String(item.description||item.title||item.reason||'').trim();if(!/签到|check.?in/i.test(desc))continue;
const createdAt=String(item.createdAt||item.createdTime||item.time||'').trim();const ts=parseDateTimestamp(createdAt);const itemCheckInDay=ts?getCheckInDateKey(ts):createdAt.slice(0,10);if(itemCheckInDay===checkInDayKey){return{date:checkInDayKey,amount:Number(item.amount||0)||0,createdAt:createdAt||formatDateTimeShort(Date.now()),description:desc,};}
}
return null;}
async function loadAccountVault(){try{const raw=await storeGet(ACCOUNT_VAULT_KEY,null);const parsed=typeof raw==='string'?JSON.parse(raw):raw;if(Array.isArray(parsed)){state.savedAccounts=parsed
.filter((a)=>a&&typeof a==='object'&&a.id&&a.email)
.map((a)=> ({id:String(a.id),note:String(a.note||a.email.split('@')[0]||'未命名账号').trim(),email:String(a.email||'').trim(),maskedEmail:String(a.maskedEmail||''),userId:String(a.userId||''),scope:String(a.scope|| (a.userId?computeScopeFromUid(a.userId):'')),username:String(a.username||''),avatarUrl:String(a.avatarUrl||''),hasPwd:Boolean(a.hasPwd),
totalGem:a.totalGem!=null&&Number.isFinite(Number(a.totalGem))?Number(a.totalGem):null,freeGem:a.freeGem!=null&&Number.isFinite(Number(a.freeGem))?Number(a.freeGem):null,paidGem:a.paidGem!=null&&Number.isFinite(Number(a.paidGem))?Number(a.paidGem):null,rebateGem:a.rebateGem!=null&&Number.isFinite(Number(a.rebateGem))?Number(a.rebateGem):null,
basicVipDays:Number(a.basicVipDays||0)||0,middleVipDays:Number(a.middleVipDays||0)||0,advancedVipDays:Number(a.advancedVipDays||0)||0,vipLabel:String(a.vipLabel||''),lastCheckInDate:String(a.lastCheckInDate||''),lastCheckInReward:Number(a.lastCheckInReward||0)||0,lastCheckInAt:String(a.lastCheckInAt||''),needCheckIn:typeof a.needCheckIn==='boolean'?a.needCheckIn:null,
infoUpdatedAt:Number(a.infoUpdatedAt||0),createdAt:Number(a.createdAt||Date.now()),lastUsedAt:Number(a.lastUsedAt||0),lastErr:String(a.lastErr||''),}));if(hasGmVaultSupport()){for(const acc of state.savedAccounts){const p=await getAccountCred(acc.id);acc.hasPwd=Boolean(p);}
}
}else{state.savedAccounts=[];}
}catch(_){state.savedAccounts=[];}finally{accountVaultLoaded=true;}
}
async function saveAccountVault(){if(!accountVaultLoaded&& !state.savedAccounts.length)return;const cleanList=state.savedAccounts.slice(0,50).map((a)=> ({id:a.id,note:a.note,email:a.email,maskedEmail:a.maskedEmail||'',userId:a.userId||'',scope:a.scope||'',username:a.username||'',avatarUrl:a.avatarUrl||'',hasPwd:Boolean(a.hasPwd),totalGem:a.totalGem,freeGem:a.freeGem,
paidGem:a.paidGem,rebateGem:a.rebateGem,basicVipDays:Number(a.basicVipDays||0)||0,middleVipDays:Number(a.middleVipDays||0)||0,advancedVipDays:Number(a.advancedVipDays||0)||0,vipLabel:a.vipLabel||'',lastCheckInDate:a.lastCheckInDate||'',lastCheckInReward:Number(a.lastCheckInReward||0)||0,lastCheckInAt:a.lastCheckInAt||'',
needCheckIn:typeof a.needCheckIn==='boolean'?a.needCheckIn:null,infoUpdatedAt:Number(a.infoUpdatedAt||0),createdAt:Number(a.createdAt||Date.now()),lastUsedAt:Number(a.lastUsedAt||0),lastErr:a.lastErr||'',}));await storeSet(ACCOUNT_VAULT_KEY,cleanList);}
async function getAccountCred(accountId){if(!accountId)return'';return gmVaultGet(ACCOUNT_CRED_PREFIX+String(accountId),'');}
async function setAccountCred(accountId,pwd){if(!accountId)return false;return gmVaultSet(ACCOUNT_CRED_PREFIX+String(accountId),String(pwd||''));}
async function clearAccountCred(accountId){if(!accountId)return;await gmVaultDelete(ACCOUNT_CRED_PREFIX+String(accountId));}
function emailMatchesMaskedPattern(email,masked){const e=String(email||'').trim().toLowerCase();const m=String(masked||'').trim().toLowerCase();if(!e|| !m)return false;if(!m.includes('*'))return e===m;const[mLocal,mDomain]=m.split('@');const[eLocal,eDomain]=e.split('@');if(!mDomain||eDomain!==mDomain)return false;const firstStar=mLocal.indexOf('*');
const lastStar=mLocal.lastIndexOf('*');const prefix=mLocal.slice(0,firstStar);const suffix=mLocal.slice(lastStar+1);if(prefix&& !eLocal.startsWith(prefix))return false;if(suffix&& !eLocal.endsWith(suffix))return false;return true;}
function findMatchedSavedAccount(userInfo=state.currentAccountInfo){const curUid=String(userInfo?.userId||'').trim();const curScope=curUid?computeScopeFromUid(curUid):(accountScope!=='default'?accountScope:'');const byId=(curUid||curScope)
?state.savedAccounts.find((a)=>
(curUid&&a.userId&&a.userId===curUid)||
(curScope&&a.scope&&a.scope===curScope)
)
:null;if(byId)return byId;if(userInfo){const fullEmail=extractFullEmailForCurrentAccount(userInfo).toLowerCase();if(fullEmail){const byEmail=state.savedAccounts.find((a)=>String(a.email||'').trim().toLowerCase()===fullEmail);if(byEmail)return byEmail;}
const masked=String(userInfo.maskedEmail||'').trim();if(masked){const maskHits=state.savedAccounts.filter((a)=>emailMatchesMaskedPattern(a.email,masked));if(maskHits.length===1)return maskHits[0];}
}
return null;}
function applySnapshotToSavedAccount(acc,userObj,checkInHit){if(!acc|| !userObj||typeof userObj!=='object')return;const today=getCheckInDateKey();if(userObj.userId){acc.userId=String(userObj.userId);acc.scope=computeScopeFromUid(acc.userId);}
if(userObj.email)acc.maskedEmail=String(userObj.email);if(userObj.username)acc.username=String(userObj.username);const nextAv=String(userObj.avatarUrl||userObj.avatar||userObj.profileImage||userObj.headImg||'').trim();if(nextAv)acc.avatarUrl=nextAv;if(userObj.totalGem!=null&&Number.isFinite(Number(userObj.totalGem)))acc.totalGem=Number(userObj.totalGem);
if(userObj.freeGem!=null&&Number.isFinite(Number(userObj.freeGem)))acc.freeGem=Number(userObj.freeGem);if(userObj.paidGem!=null&&Number.isFinite(Number(userObj.paidGem)))acc.paidGem=Number(userObj.paidGem);if(userObj.rebateGem!=null&&Number.isFinite(Number(userObj.rebateGem)))acc.rebateGem=Number(userObj.rebateGem);acc.basicVipDays=Number(userObj.basicVipDays||0)||0;
acc.middleVipDays=Number(userObj.middleVipDays||0)||0;acc.advancedVipDays=Number(userObj.advancedVipDays||0)||0;acc.vipLabel=extractVipLabelFromUser(userObj);if(typeof userObj.needCheckIn==='boolean'){acc.needCheckIn=userObj.needCheckIn;if(userObj.needCheckIn===false){acc.lastCheckInDate=today;}else if(!checkInHit&&acc.lastCheckInDate===today){acc.lastCheckInDate='';}
}
if(checkInHit){acc.lastCheckInDate=today;acc.lastCheckInReward=Number(checkInHit.amount||0);acc.lastCheckInAt=String(checkInHit.createdAt||'');acc.needCheckIn=false;}
acc.infoUpdatedAt=Date.now();acc.lastErr='';}
function locateSiteTokenSlot(){const storages=[];try{if(W.localStorage)storages.push(['localStorage',W.localStorage]);}catch(_){}
try{if(W.sessionStorage)storages.push(['sessionStorage',W.sessionStorage]);}catch(_){}
for(const[name,st]of storages){try{const direct=st.getItem('mufy-token');if(direct!=null){return{storageName:name,key:'mufy-token',field:'',quoted:/^"[\s\S]*"$/.test(direct),bearer:/^"?Bearer\s+/i.test(direct)};}
}catch(_){}
}
for(const[name,st]of storages){try{for(let i=0;i<st.length;i++ ){const k=String(st.key(i)||'');if(!/(token|authorization|jwt)/i.test(k)||/refresh|id.?token|^cmh_/i.test(k))continue;const raw=String(st.getItem(k)||'');let field='';let val=raw.replace(/^"|"$/g,'');try{const p=JSON.parse(raw);if(p&&typeof p==='object'&& !Array.isArray(p)){
field=['accessToken','access_token','token','authorization'].find((f)=>p[f])||'';if(field)val=String(p[field]);}
}catch(_){}
if(/^[\w-]+\.[\w-]+\.[\w-]+$/.test(val.replace(/^Bearer\s+/i,''))){return{storageName:name,key:k,field,quoted:/^"[\s\S]*"$/.test(raw),bearer:/^Bearer\s+/i.test(val)};}
}
}catch(_){}
}
return{storageName:'localStorage',key:'mufy-token',field:'',quoted:false,bearer:false};}
function writeTokenToSiteStorage(rawToken,slot=null){const pure=String(rawToken||'').replace(/^Bearer\s+/i,'').trim();if(!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(pure))return false;const target=slot||locateSiteTokenSlot();const st=target.storageName==='sessionStorage'?W.sessionStorage:W.localStorage;try{const formatted=target.bearer?`Bearer ${pure}`:pure;if(target.field){
const parsed=JSON.parse(String(st.getItem(target.key)||'{}'));if(parsed&&typeof parsed==='object'&& !Array.isArray(parsed)){parsed[target.field]=formatted;st.setItem(target.key,JSON.stringify(parsed));}
}else{st.setItem(target.key,target.quoted?JSON.stringify(formatted):formatted);}
try{W.localStorage.setItem('mufy-token',pure);}catch(_){}
return true;}catch(_){return false;}
}
function clearSiteStoredTokens(){for(const st of[W.localStorage,W.sessionStorage]){if(!st)continue;try{st.removeItem('mufy-token');}catch(_){}
}
authToken='';}
async function rawAccountApiCall(path,{method='GET',body=null,token='',credentials='include'}={}){const targetUrl=new URL(String(path||''),ORIGIN);if(targetUrl.origin!==ORIGIN|| !targetUrl.pathname.startsWith('/api/')){throw new Error('已拦截非官方接口请求');}
if(body&&typeof body==='object'&&Object.prototype.hasOwnProperty.call(body,'password')&&targetUrl.pathname!=='/api/users/login'){throw new Error('已拦截密码发往非官方登录接口');}
const headers={Accept:'application/json'};if(token)headers.Authorization=normalizeBearer(token)||`Bearer ${token}`;if(body!=null)headers['Content-Type']='application/json';const res=await rawFetch(targetUrl.href,{method,headers,credentials,cache:'no-store',body:body!=null?JSON.stringify(body):undefined,});const text=await res.text();let json=null;
try{json=text?JSON.parse(text):null;}catch(_){}
const isCfBlock=(res.status===403||res.status===503)&& !json&&/cloudflare|just a moment|cf-browser-verification/i.test(text);const headerTok=String(res.headers.get('authorization')||'').replace(/^Bearer\s+/i,'').trim();return{ok:res.ok,status:res.status,json,text,isCfBlock,headerTok};}
function isAuthExpiredResponse(resObj){if(!resObj)return false;if(resObj.isCfBlock||resObj.status===401||resObj.status===403)return true;const codeNum=Number(resObj.json?.code);if(codeNum===401||codeNum===403||codeNum===40100||codeNum===40101)return true;const msg=String(resObj.json?.reason||resObj.json?.message||resObj.json?.error||'').trim();
if(/expired|log\s*in\s*again|unauthorized|not\s*logged|invalid\s*token|token.*expired|登录.*(?:过期|失效)|重新登录|请先登录|未登录/i.test(msg)){return true;}
return false;}
function extractTokenFromAuthResponse(resObj){const j=resObj?.json|| {};if(typeof j?.data==='string'&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(j.data.trim())){return j.data.trim();}
const d=(j?.data?.data&&typeof j.data.data==='object')
?j.data.data
:((j?.data&&typeof j.data==='object')?j.data:(j&&typeof j==='object'?j:{}));const cand=String(
d?.accessToken||d?.access_token||d?.token||d?.jwt||d?.authToken||d?.bearerToken||
j?.accessToken||j?.access_token||j?.token||
resObj?.headerTok||''
).trim();return cand.replace(/^Bearer\s+/i,'');}
async function requestSessionRefreshToken(existingTok='',credentials='include'){try{const refRes=await rawAccountApiCall('/api/users/refresh',{method:'POST',body:{},token:existingTok,credentials,});if(refRes.ok&& (refRes.json?.code==null||Number(refRes.json.code)===200)){const t=extractTokenFromAuthResponse(refRes);if(t)return t;}
}catch(_){}
return'';}
async function currentAccountApiCall(path,{method='GET',body=null}={}){scanStoredAuth();const initialTok=authToken;let res=await rawAccountApiCall(path,{method,body,token:initialTok,credentials:'include'});if(!isAuthExpiredResponse(res))return res;if(initialTok){rejectedTokens.add(initialTok);if(authToken===initialTok)authToken='';
const cookieRes=await rawAccountApiCall(path,{method,body,token:'',credentials:'include'});if(!isAuthExpiredResponse(cookieRes))return cookieRes;res=cookieRes;}
let newTok=await requestSessionRefreshToken('','include');if(!newTok&&initialTok){newTok=await requestSessionRefreshToken(initialTok,'include');}
if(newTok){const pure=newTok.replace(/^Bearer\s+/i,'').trim();const norm=normalizeBearer(pure);if(norm)rejectedTokens.delete(norm);adoptToken(pure);writeTokenToSiteStorage(pure);const retryWithNew=await rawAccountApiCall(path,{method,body,token:pure,credentials:'include'});if(!isAuthExpiredResponse(retryWithNew))return retryWithNew;res=retryWithNew;}
const finalCookieRes=await rawAccountApiCall(path,{method,body,token:'',credentials:'include'});return!isAuthExpiredResponse(finalCookieRes)?finalCookieRes:res;}
async function syncCurrentAccountSnapshot(silent=true){scanStoredAuth();try{const curRes=await currentAccountApiCall('/api/users/current',{method:'GET'});if(!curRes.ok||Number(curRes.json?.code)!==200|| !curRes.json?.data?.userId){if(!silent)showToast('当前未登录或获取账号信息失败','warn');return null;}
const userObj=curRes.json.data;if(userObj.accessToken){rejectedTokens.delete(normalizeBearer(userObj.accessToken));adoptToken(userObj.accessToken);}
const nextScope=computeScopeFromUid(userObj.userId);if(nextScope!=='default'&&nextScope!==accountScope){accountScope=nextScope;resetAccountScopedMemoryState();await loadCachedDataForAccount();}
let checkInHit=null;let latestTxRows=[];try{const histRes=await currentAccountApiCall('/api/transactions/history',{method:'POST',body:{pageNum:1,pageSize:10},});if(histRes.ok&&Number(histRes.json?.code)===200){latestTxRows=extractRowsFromPayload(histRes.json);checkInHit=parseCheckInFromHistoryRows(latestTxRows);}
}catch(_){}
if(latestTxRows.length&&typeof seedCostAlertBaseline==='function'){seedCostAlertBaseline(latestTxRows);}
const today=getCheckInDateKey();const snapshot={userId:String(userObj.userId),scope:nextScope,maskedEmail:String(userObj.email||''),username:String(userObj.username||''),avatarUrl:String(userObj.avatarUrl||userObj.avatar||userObj.profileImage||userObj.headImg||'').trim(),totalGem:Number(userObj.totalGem??0),freeGem:Number(userObj.freeGem??0),paidGem:Number(userObj.paidGem??0),
rebateGem:Number(userObj.rebateGem??0),basicVipDays:Number(userObj.basicVipDays||0)||0,middleVipDays:Number(userObj.middleVipDays||0)||0,advancedVipDays:Number(userObj.advancedVipDays||0)||0,vipLabel:extractVipLabelFromUser(userObj),needCheckIn:typeof userObj.needCheckIn==='boolean'?userObj.needCheckIn:null,lastCheckInDate:(checkInHit||userObj.needCheckIn===false)?today:'',
lastCheckInReward:checkInHit?Number(checkInHit.amount||0):0,lastCheckInAt:checkInHit?String(checkInHit.createdAt||''):'',updatedAt:Date.now(),};state.currentAccountInfo=snapshot;const matched=findMatchedSavedAccount(snapshot);if(matched){applySnapshotToSavedAccount(matched,userObj,checkInHit);matched.lastUsedAt=Date.now();await saveAccountVault();}
if(uiReady&& (state.view==='home'||state.view==='accounts'))renderAll();return snapshot;}catch(err){if(!silent)showToast(`刷新当前账号失败：${err?.message||err}`,'err');return null;}
}
async function probeSingleAccountSilentOmit(acc,pwd){const loginRes=await rawAccountApiCall('/api/users/login',{method:'POST',body:{email:acc.email,password:pwd},credentials:'omit',});if(loginRes.isCfBlock)return{needCookieFallback:true,reason:'需要浏览器验证 Cookie'};if(!loginRes.ok|| (loginRes.json?.code!=null&&Number(loginRes.json.code)!==200)){
const reason=loginRes.json?.reason||loginRes.json?.message||`HTTP ${loginRes.status}`;if(loginRes.status===403||isAuthExpiredResponse(loginRes))return{needCookieFallback:true,reason};return{ok:false,reason};}
let tok=extractTokenFromAuthResponse(loginRes);if(!tok)return{needCookieFallback:true,reason:'登录依赖会话 Cookie，需走会话模式'};const readStatus=async()=> {const curRes=await rawAccountApiCall('/api/users/current',{method:'GET',token:tok,credentials:'omit',});if(isAuthExpiredResponse(curRes)){
return{needCookieFallback:true,reason:curRes.json?.reason||curRes.json?.message||`HTTP ${curRes.status}`};}
if(!curRes.ok||Number(curRes.json?.code)!==200|| !curRes.json?.data){return{ok:false,reason:curRes.json?.reason||curRes.json?.message||`HTTP ${curRes.status}`};}
let checkInHit=null;const latestTok=curRes.json.data.accessToken||curRes.json.data.token||tok;try{const hRes=await rawAccountApiCall('/api/transactions/history',{method:'POST',body:{pageNum:1,pageSize:10},token:latestTok,credentials:'omit',});if(hRes.ok&&Number(hRes.json?.code)===200){checkInHit=parseCheckInFromHistoryRows(extractRowsFromPayload(hRes.json));}
}catch(_){}
return{ok:true,userObj:curRes.json.data,checkInHit};};let info=await readStatus();if(info.needCookieFallback|| !info.ok)return info;if(info.userObj.needCheckIn===true&& !info.checkInHit){await sleep(750);const retry=await readStatus();if(retry.ok)info=retry;}
applySnapshotToSavedAccount(acc,info.userObj,info.checkInHit);return{ok:true,reward:acc.lastCheckInReward,totalGem:acc.totalGem};}
async function probeSingleAccountWithCookie(acc,pwd,prevToken=''){try{await rawAccountApiCall('/api/users/logout',{method:'POST',token:prevToken,credentials:'include'});}catch(_){}
await sleep(260);const loginRes=await rawAccountApiCall('/api/users/login',{method:'POST',body:{email:acc.email,password:pwd},credentials:'include',});if(!loginRes.ok|| (loginRes.json?.code!=null&&Number(loginRes.json.code)!==200)){const reason=loginRes.json?.reason||loginRes.json?.message||`HTTP ${loginRes.status}`;
addDiagLog('warn',`账号「${acc.note}」登录未通过`,`status=${loginRes.status}, code=${loginRes.json?.code??''}`);return{ok:false,reason};}
let tok=extractTokenFromAuthResponse(loginRes);let refreshedOnce=false;if(!tok){await sleep(160);tok=await requestSessionRefreshToken('','include');refreshedOnce=true;}
const fetchInfo=async()=> {let curRes=await rawAccountApiCall('/api/users/current',{method:'GET',token:tok,credentials:'include',});if(isAuthExpiredResponse(curRes)&& !refreshedOnce){refreshedOnce=true;await sleep(220);const newTok=await requestSessionRefreshToken(tok,'include');if(newTok)tok=newTok;curRes=await rawAccountApiCall('/api/users/current',{method:'GET',token:tok,
credentials:'include',});}
if(isAuthExpiredResponse(curRes)&&tok){const cookieOnlyRes=await rawAccountApiCall('/api/users/current',{method:'GET',token:'',credentials:'include',});if(cookieOnlyRes.ok&&Number(cookieOnlyRes.json?.code)===200&&cookieOnlyRes.json?.data){curRes=cookieOnlyRes;tok=cookieOnlyRes.json.data.accessToken||cookieOnlyRes.json.data.token||tok;}
}
if(!curRes.ok||Number(curRes.json?.code)!==200|| !curRes.json?.data){const reason=curRes.json?.reason||curRes.json?.message||`HTTP ${curRes.status}`;addDiagLog('warn',`账号「${acc.note}」读取余额失败`,`status=${curRes.status}, code=${curRes.json?.code??''}, hasTok=${Boolean(tok)}`);return{ok:false,reason};}
const latestTok=curRes.json.data.accessToken||curRes.json.data.token||tok;let checkInHit=null;try{const hRes=await rawAccountApiCall('/api/transactions/history',{method:'POST',body:{pageNum:1,pageSize:10},token:latestTok,credentials:'include',});if(hRes.ok&&Number(hRes.json?.code)===200){checkInHit=parseCheckInFromHistoryRows(extractRowsFromPayload(hRes.json));}
}catch(_){}
return{ok:true,userObj:curRes.json.data,checkInHit,token:latestTok};};let info=await fetchInfo();if(!info.ok)return info;if(info.userObj.needCheckIn===true&& !info.checkInHit){await sleep(750);const retry=await fetchInfo();if(retry.ok)info=retry;}
applySnapshotToSavedAccount(acc,info.userObj,info.checkInHit);return{ok:true,token:info.token,reward:acc.lastCheckInReward,totalGem:acc.totalGem};}
async function refreshSingleSavedAccount(acc){if(!acc||state.accountCheckinRunning||state.accountSwitching||state.accountRefreshingId)return;const isCurrent=findMatchedSavedAccount()?.id===acc.id;if(isCurrent){state.accountRefreshingId=acc.id;renderAll();try{await syncCurrentAccountSnapshot(false);showToast(`已刷新「${acc.note}」余额与签到状态`,'ok');}finally{state.accountRefreshingId='';
renderAll();}
return;}
const pwd=await getAccountCred(acc.id);if(!pwd){showToast(`「${acc.note}」未保存密码，请点击「编辑」补充密码后再静默签到`,'warn');return;}
state.accountRefreshingId=acc.id;setStatus(`正在静默签到并查询「${acc.note}」...`);renderAll();try{const omitRes=await probeSingleAccountSilentOmit(acc,pwd);if(omitRes.ok){await saveAccountVault();const tip=`「${acc.note}」${acc.lastCheckInDate===getCheckInDateKey()?`今日已签${acc.lastCheckInReward?` (+${acc.lastCheckInReward})`:''}`:'已更新'} · 剩余口粮 ${formatGemCompact(acc.totalGem)}`;
setStatus(tip,'ok');showToast(tip,'ok');return;}
if(omitRes.needCookieFallback){const curAcc=findMatchedSavedAccount();const curPwd=curAcc?await getAccountCred(curAcc.id):'';if(!curAcc|| !curPwd){acc.lastErr='需会话验证（当前主号未存密码）';await saveAccountVault();showToast('网站需携带当前会话验证；请先保存当前主号密码后再静默签到其他号','warn');return;}
const slot=locateSiteTokenSlot();const ckRes=await probeSingleAccountWithCookie(acc,pwd,authToken);const backRes=await probeSingleAccountWithCookie(curAcc,curPwd,ckRes.token||'');if(backRes.ok){if(backRes.token){writeTokenToSiteStorage(backRes.token,slot);authToken=normalizeBearer(backRes.token);}
await syncCurrentAccountSnapshot(true);}
if(ckRes.ok){await saveAccountVault();const tip=`「${acc.note}」签到完成（已自动切回「${curAcc.note}」）· 剩余口粮 ${formatGemCompact(acc.totalGem)}`;setStatus(tip,'ok');showToast(tip,'ok');}else{acc.lastErr=ckRes.reason||'登录失败';await saveAccountVault();showToast(`「${acc.note}」签到失败：${acc.lastErr}`,'err');}
return;}
acc.lastErr=omitRes.reason||'登录失败';await saveAccountVault();showToast(`「${acc.note}」签到失败：${acc.lastErr}`,'err');}finally{state.accountRefreshingId='';renderAll();}
}
async function runSilentBatchCheckIn(){if(state.accountCheckinRunning||state.accountSwitching)return;if(!state.savedAccounts.length){showToast('请先添加或保存至少一个账号','warn');return;}
state.accountCheckinRunning=true;state.accountCheckinStopRequested=false;renderAll();try{setStatus('正在刷新当前登录账号的签到与猫粮余额...');await syncCurrentAccountSnapshot(true);const curMatched=findMatchedSavedAccount();const credList=[];for(const acc of state.savedAccounts){const pwd=await getAccountCred(acc.id);acc.hasPwd=Boolean(pwd);if(pwd&& (!curMatched||acc.id!==curMatched.id)){
credList.push({acc,pwd});}
}
if(!credList.length){await saveAccountVault();const curMsg=curMatched
?`已更新当前号「${curMatched.note}」（${curMatched.lastCheckInDate===getCheckInDateKey()?'今日已签':'未签'} · 剩余口粮 ${formatGemCompact(curMatched.totalGem)}）；其他账号未保存密码`
:'已刷新当前登录账号；没有其他已保存密码的账号可执行批量签到';setStatus(curMsg,'ok');showToast(curMsg,'ok');return;}
let okCount=curMatched?1:0;let failCount=0;const needCookieQueue=[];for(let i=0;i<credList.length;i++ ){if(state.accountCheckinStopRequested)break;const{acc,pwd}=credList[i];setProgress(`静默签到 (${i+1}/${credList.length})`,Math.round(((i+1)/credList.length)*100));setStatus(`正在后台静默签到 (${i+1}/${credList.length})：${acc.note}...`);renderMainList();
const res=await probeSingleAccountSilentOmit(acc,pwd);if(res.ok){okCount++ ;}else if(res.needCookieFallback){needCookieQueue.push({acc,pwd});if(i===0&&credList.length>1){for(let j=1;j<credList.length;j++ )needCookieQueue.push(credList[j]);break;}
}else{acc.lastErr=res.reason||'登录失败';failCount++ ;}
await saveAccountVault();renderMainList();if(i<credList.length-1&& !state.accountCheckinStopRequested)await jitterSleep(450,900);}
if(needCookieQueue.length&& !state.accountCheckinStopRequested){const curPwd=curMatched?await getAccountCred(curMatched.id):'';if(!curMatched|| !curPwd){const tip=`检测到网站需要携带 Cookie 验证，但当前主号尚未保存密码；为避免签完后退出当前主号，请先保存当前主号并填写密码后再试。`;setStatus(tip,'warn');showToast(tip,'warn');return;}
const allowFallback=W.confirm(
`Mufy 登录校验需要携带当前浏览器验证状态。\n\n`+
`脚本可在后台依次静默登录其余 ${needCookieQueue.length} 个账号完成签到并读取余额，全部完成后自动切回当前主号「${curMatched.note}」。\n\n确认继续吗？`
);if(allowFallback){const slot=locateSiteTokenSlot();let lastStepTok=authToken;for(let i=0;i<needCookieQueue.length;i++ ){if(state.accountCheckinStopRequested)break;const{acc,pwd}=needCookieQueue[i];setProgress(`轮询签到 (${i+1}/${needCookieQueue.length})`,Math.round(((i+1)/(needCookieQueue.length+1))*100));setStatus(`正在签到 (${i+1}/${needCookieQueue.length})：${acc.note}...`);
const res=await probeSingleAccountWithCookie(acc,pwd,lastStepTok);if(res.token)lastStepTok=res.token;if(res.ok)okCount++ ;else{acc.lastErr=res.reason||'登录失败';failCount++ ;}
await saveAccountVault();renderMainList();await jitterSleep(500,900);}
setStatus(`正在自动切回原主号「${curMatched.note}」...`);const back=await probeSingleAccountWithCookie(curMatched,curPwd,lastStepTok);if(back.ok){if(back.token){writeTokenToSiteStorage(back.token,slot);authToken=normalizeBearer(back.token);}
await syncCurrentAccountSnapshot(true);}else{showToast(`切回原主号「${curMatched.note}」时出现异常，请手动点切换`,'warn');}
}
}
await saveAccountVault();setProgress('签到完成',100);const summary=`${state.accountCheckinStopRequested?'已停止签到':'静默一键签到完成'}：成功 ${okCount} 个${failCount?`，失败 ${failCount} 个`:''}`;setStatus(summary,failCount?'warn':'ok');showToast(summary,failCount?'warn':'ok');}catch(err){setStatus(`一键签到异常：${err?.message||err}`,'err');showToast(`一键签到异常：${err?.message||err}`,'err');}finally{
state.accountCheckinRunning=false;state.accountCheckinStopRequested=false;renderAll();}
}
async function switchToAccount(acc){if(!acc||state.accountSwitching||state.accountCheckinRunning)return;const isCurrent=findMatchedSavedAccount()?.id===acc.id;if(isCurrent){showToast(`当前已经登录「${acc.note}」`,'ok');return;}
const pwd=await getAccountCred(acc.id);const hasPwd=Boolean(pwd);const confirmTip=hasPwd
?`确认切换到账号「${acc.note}」（${acc.email}）吗？\n\n切换前会自动保存当前账号缓存，切换后刷新页面并加载该账号独立数据。`
:`「${acc.note}」未保存密码，将以「填表模式」切换：退出当前账号后自动打开登录框并填入邮箱，需你手动或用浏览器填充密码登录。\n\n确认继续吗？`;if(!W.confirm(confirmTip))return;state.accountSwitching=true;renderAll();try{if(accountScope!=='default'||state.roles.length>0){setStatus('正在保存当前账号数据...');await saveCacheNow();}
const tokenSlot=locateSiteTokenSlot();setStatus('正在退出当前账号...');try{await rawAccountApiCall('/api/users/logout',{method:'POST',token:authToken,credentials:'include',});}catch(_){}
clearSiteStoredTokens();resetAccountScopedMemoryState();accountScope='default';if(!hasPwd){try{W.sessionStorage.setItem(ACCOUNT_FORM_PENDING_KEY,JSON.stringify({id:acc.id,note:acc.note,email:acc.email,ts:Date.now(),}));}catch(_){}
setStatus(`已退出原账号，正在跳转并自动填入「${acc.note}」邮箱...`,'ok');showToast('正在跳转登录页并自动填入邮箱...','ok');W.location.assign('/');return;}
setStatus(`正在登录目标账号「${acc.note}」...`);const loginRes=await rawAccountApiCall('/api/users/login',{method:'POST',body:{email:acc.email,password:pwd},credentials:'include',});if(!loginRes.ok|| (loginRes.json?.code!=null&&Number(loginRes.json.code)!==200)){const reason=loginRes.json?.reason||loginRes.json?.message||`HTTP ${loginRes.status}`;acc.lastErr=reason;
await saveAccountVault();throw new Error(`登录失败：${reason}`);}
let newTok=extractTokenFromAuthResponse(loginRes);if(!newTok){await sleep(160);newTok=await requestSessionRefreshToken('','include');}
let userObj=null;let checkInHit=null;try{let curRes=await rawAccountApiCall('/api/users/current',{method:'GET',token:newTok,credentials:'include',});if(isAuthExpiredResponse(curRes)){const refTok=await requestSessionRefreshToken(newTok,'include');if(refTok){newTok=refTok;curRes=await rawAccountApiCall('/api/users/current',{method:'GET',token:newTok,credentials:'include',});}
}
if(curRes.ok&&Number(curRes.json?.code)===200&&curRes.json?.data){userObj=curRes.json.data;if(userObj.accessToken)newTok=String(userObj.accessToken);}
}catch(_){}
if(newTok){writeTokenToSiteStorage(newTok,tokenSlot);authToken=normalizeBearer(newTok);}
if(userObj){try{const hRes=await rawAccountApiCall('/api/transactions/history',{method:'POST',body:{pageNum:1,pageSize:10},token:newTok,credentials:'include',});if(hRes.ok&&Number(hRes.json?.code)===200){checkInHit=parseCheckInFromHistoryRows(extractRowsFromPayload(hRes.json));}
}catch(_){}
applySnapshotToSavedAccount(acc,userObj,checkInHit);}
acc.lastUsedAt=Date.now();acc.lastErr='';await saveAccountVault();addDiagLog('info',`已切换账号至「${acc.note}」`);setStatus(`已切换到「${acc.note}」，正在刷新页面加载对应账号数据...`,'ok');showToast(`已切换到「${acc.note}」，正在刷新...`,'ok');setTimeout(()=>W.location.assign('/'),320);}catch(err){addDiagLog('error',`切换账号失败: ${acc.note}`,err?.message||String(err));setStatus(`切换失败：${err?.message||err}`,'err');
showToast(`切换失败：${err?.message||err}`,'err');state.accountSwitching=false;renderAll();}
}
function triggerMainAccountCheckIn(){try{W.sessionStorage.setItem(MAIN_CHECKIN_PENDING_KEY,JSON.stringify({fromUrl:W.location.href,ts:Date.now(),}));}catch(_){}
const path=String(W.location.pathname||'/').replace(/\/+$/,'')||'/';const onMainHome=path==='/'||/^\/(?:explore|discover|home)$/i.test(path);if(onMainHome){showToast('当前已在主界面，正在刷新以触发每日签到...','ok');W.location.reload();}else{showToast('正在前往主界面触发每日签到...','ok');W.location.assign('/');}
}
async function resumePendingMainCheckIn(){let task=null;try{const raw=W.sessionStorage.getItem(MAIN_CHECKIN_PENDING_KEY);task=raw?JSON.parse(raw):null;}catch(_){}
if(!task||Date.now()-Number(task.ts||0)>2*60*1000){try{W.sessionStorage.removeItem(MAIN_CHECKIN_PENDING_KEY);}catch(_){}
return;}
try{W.sessionStorage.removeItem(MAIN_CHECKIN_PENDING_KEY);}catch(_){}
await sleep(1800);const snap=await syncCurrentAccountSnapshot(true);const today=getCheckInDateKey();if(snap&& (snap.lastCheckInDate===today||snap.needCheckIn===false)){const rw=snap.lastCheckInReward>0?` (+${formatGemNumber(snap.lastCheckInReward)})`:'';showToast(`主账号今日签到已到账${rw}，余额已刷新`,'ok');}else{showToast('已打开主界面，签到弹窗出现后余额将自动结算','ok');}
}
function resumePendingAccountFormFill(){let task=null;try{const raw=W.sessionStorage.getItem(ACCOUNT_FORM_PENDING_KEY);task=raw?JSON.parse(raw):null;}catch(_){}
if(!task|| !task.email||Date.now()-Number(task.ts||0)>3*60*1000){try{W.sessionStorage.removeItem(ACCOUNT_FORM_PENDING_KEY);}catch(_){}
return;}
let tries=0;let clickedOpen=false;const setReactInput=(el,val)=> {const setter=Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype,'value')?.set;if(setter)setter.call(el,val);else el.value=val;el.dispatchEvent(new W.Event('input',{bubbles:true}));el.dispatchEvent(new W.Event('change',{bubbles:true}));};const timer=setInterval(()=> {tries++ ;if(tries>40){
clearInterval(timer);try{W.sessionStorage.removeItem(ACCOUNT_FORM_PENDING_KEY);}catch(_){}
return;}
const emailInput=document.querySelector('input[type="email"], input[name="email"]');if(emailInput&& !emailInput.closest('#cmh-host, #cmh-pv-portal')){setReactInput(emailInput,task.email);emailInput.focus();clearInterval(timer);try{W.sessionStorage.removeItem(ACCOUNT_FORM_PENDING_KEY);}catch(_){}
showToast(`已自动填入「${task.note}」的邮箱，请补全密码点击登录`,'ok');return;}
if(!clickedOpen&&tries>=2){const loginBtn=[...document.querySelectorAll('button, a, [role="button"]')].find((el)=> {if(el.closest('#cmh-host, #cmh-pv-portal'))return false;const r=el.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;return /^(登录|登入|login|sign in)$/i.test(String(el.textContent||'').trim());});if(loginBtn){clickedOpen=true;loginBtn.click();}
}
},450);}
function extractFullEmailForCurrentAccount(curInfo=state.currentAccountInfo){const isRealEmail=(val)=> {const s=String(val||'').trim();return Boolean(s&& !s.includes('*')&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));};const masked=String(curInfo?.maskedEmail||'').trim().toLowerCase();const matchesMask=(email)=> {if(!masked|| !masked.includes('*'))return true;
const lower=email.toLowerCase();const[mLocal,mDomain]=masked.split('@');const[eLocal,eDomain]=lower.split('@');if(!mDomain||eDomain!==mDomain)return false;const starIdx=mLocal.indexOf('*');const lastStarIdx=mLocal.lastIndexOf('*');const prefix=mLocal.slice(0,starIdx);const suffix=mLocal.slice(lastStarIdx+1);if(prefix&& !eLocal.startsWith(prefix))return false;
if(suffix&& !eLocal.endsWith(suffix))return false;return true;};if(isRealEmail(curInfo?.maskedEmail))return String(curInfo.maskedEmail).trim();scanStoredAuth();const payload=decodeJwtPayload(authToken)|| {};const jwtUser=payload.user&&typeof payload.user==='object'?payload.user:{};for(const cand of[payload.email,payload.userEmail,payload.user_email,jwtUser.email,payload.sub]){
if(isRealEmail(cand)&&matchesMask(String(cand).trim()))return String(cand).trim();}
const emailRe=/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;for(const st of[W.localStorage,W.sessionStorage]){if(!st)continue;try{for(let i=0;i<st.length;i++ ){const k=String(st.key(i)||'');if(!k||/^cmh_/i.test(k))continue;const raw=String(st.getItem(k)||'');if(!raw||raw.length>8000|| !raw.includes('@'))continue;const hits=raw.match(emailRe)|| [];for(const h of hits){
if(isRealEmail(h)&&matchesMask(h))return h;}
}
}catch(_){}
}
return'';}
async function openAccountEditorModal(existingAcc=null,prefillFromCurrent=false){const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.acc-edit-mask')?.remove();const isEdit=Boolean(existingAcc);const hasExistingPwd=isEdit?Boolean(await getAccountCred(existingAcc.id)):false;
const cur=prefillFromCurrent?(state.currentAccountInfo||await syncCurrentAccountSnapshot(true)):null;const initNote=isEdit
?existingAcc.note
:(cur?.username?cur.username.slice(0,18):'');const autoEmail=prefillFromCurrent?extractFullEmailForCurrentAccount(cur):'';const initEmail=isEdit?existingAcc.email:autoEmail;const maskedHint=cur?.maskedEmail||'';const canSavePwd=hasGmVaultSupport();const mask=document.createElement('div');mask.className='cmh-pvp-mask acc-edit-mask';mask.style.zIndex='2147483647';
mask.innerHTML=`
      <div class="cmh-pvp-dialog">
        <div class="cmh-pvp-head">
          <span>${isEdit?`编辑账号 · ${escHtml(existingAcc.note)}`:(prefillFromCurrent?'保存当前登录账号':'添加账号')}</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        ${prefillFromCurrent&&cur?`
          <div style="font-size:11px;color:#557CAB;background:rgba(235,243,252,0.88);padding:7px 10px;border-radius:10px;border:1px solid rgba(182,206,232,0.75);line-height:1.5;">
            已读取当前号：<b>${escHtml(cur.username||'已登录账号')}</b>${maskedHint?`（${escHtml(maskedHint)}）`:''} · 剩余口粮 <b>${escHtml(formatGemNumber(cur.totalGem))}</b><br>
            <span style="color:#6E829B;">${autoEmail
?'已自动抓取并填入当前账号邮箱，请核对备注后保存。'
:'Mufy 接口对邮箱做了星号隐藏，无法直接读出明文，请补全完整登录邮箱（保存一次即可记住）。'
}</span>
          </div>
        `:''}
        <div style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;flex-direction:column;gap:4px;">
            <label style="font-size:11.5px;font-weight:750;color:#3E3431;">账号备注（便于识别，如：大号、小号1）</label>
            <input type="text" class="cmh-pvp-input" id="acc-ed-note" maxlength="32" placeholder="输入自定义备注名..." value="${escHtml(initNote)}">
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            <label style="font-size:11.5px;font-weight:750;color:#3E3431;">登录邮箱（必填）</label>
            <input type="email" class="cmh-pvp-input" id="acc-ed-email" placeholder="${maskedHint&& !initEmail?`当前账号为 ${escHtml(maskedHint)}，请补全完整邮箱`:'example@qq.com'}" value="${escHtml(initEmail)}">
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            <label style="font-size:11.5px;font-weight:750;color:#3E3431;">登录密码（选填；保存后可一键直切与静默签到）</label>
            <div style="position:relative;display:flex;align-items:center;">
              <input type="password" class="cmh-pvp-input" id="acc-ed-pwd" autocomplete="new-password" style="width:100%;padding-right:36px;" placeholder="${hasExistingPwd?'已保存密码，留空保持不变':(canSavePwd?'留空则仅使用填表模式切换':'当前环境不支持安全存密，仅限填表')}" ${canSavePwd?'':'disabled'}>
              ${canSavePwd?`<button type="button" id="acc-ed-pwd-toggle" title="显示/隐藏刚输入的密码" aria-label="显示或隐藏密码" style="position:absolute;right:6px;width:26px;height:26px;border:0;border-radius:50%;background:transparent;color:#7A8CA2;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;">${ico('eye')}</button>`:''}
            </div>
            <div style="font-size:10px;color:#7D8DA0;line-height:1.45;">
              密码仅保存在本地，保证隐私安全，仅在登录和签到时定向发给 Mufy 官方接口，也不会明文回显。
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:4px;">
          <div>
            ${hasExistingPwd?`<button type="button" class="cmh-pvp-btn danger" id="acc-ed-clear-pwd" style="padding:5px 10px;font-size:11px;">清除密码</button>`:''}
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="cmh-pvp-btn" data-close>取消</button>
            <button type="button" class="cmh-pvp-btn primary" id="acc-ed-save">${isEdit?'保存修改':'保存账号'}</button>
          </div>
        </div>
      </div>
    `;
portal.appendChild(mask);const noteInp=mask.querySelector('#acc-ed-note');const emailInp=mask.querySelector('#acc-ed-email');const pwdInp=mask.querySelector('#acc-ed-pwd');const pwdToggleBtn=mask.querySelector('#acc-ed-pwd-toggle');const saveBtn=mask.querySelector('#acc-ed-save');setTimeout(()=> {if(prefillFromCurrent&& !initEmail)emailInp?.focus();else noteInp?.focus();},30);
const closeEditorMask=()=> {if(pwdInp){pwdInp.type='password';pwdInp.value='';}
mask.remove();};if(pwdToggleBtn&&pwdInp){pwdToggleBtn.onclick=()=> {const show=pwdInp.type==='password';pwdInp.type=show?'text':'password';pwdToggleBtn.innerHTML=show?ico('eyeOff'):ico('eye');pwdToggleBtn.style.color=show?'#557CAB':'#7A8CA2';pwdToggleBtn.title=show?'隐藏密码':'显示刚输入的密码';pwdInp.focus();};}
mask.addEventListener('click',(e)=> {if(e.target===mask)closeEditorMask();});mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=closeEditorMask;});mask.querySelector('#acc-ed-clear-pwd')?.addEventListener('click',async()=> {if(!W.confirm(`确认清除「${existingAcc.note}」已保存的密码吗？清除后将改为填表切换。`))return;try{await clearAccountCred(existingAcc.id);existingAcc.hasPwd=false;
await saveAccountVault();closeEditorMask();showPortalToast(`已清除「${existingAcc.note}」的密码`);renderAll();}catch(err){showPortalToast(`清除密码失败：${err?.message||err}`);}
});const commitSave=async()=> {if(saveBtn.disabled)return;const email=String(emailInp.value||'').trim();const note=String(noteInp.value||'').trim()||email.split('@')[0]||'未命名账号';const pwd=String(pwdInp.value||'');if(!email||email.includes('*')|| !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showPortalToast(email.includes('*')?'请补全完整登录邮箱（不能包含 * 号）':'请输入有效的登录邮箱');emailInp.focus();
return;}
const dup=state.savedAccounts.find((a)=>a.email.toLowerCase()===email.toLowerCase()&& (!isEdit||a.id!==existingAcc.id));if(dup){showPortalToast(`邮箱「${email}」已在列表中（备注：${dup.note}）`);emailInp.focus();return;}
if(pwd&&pwd.length<6){showPortalToast('密码长度至少 6 位（留空可不存密码）');pwdInp.focus();return;}
saveBtn.disabled=true;saveBtn.textContent='保存中...';try{if(isEdit){existingAcc.note=note;existingAcc.email=email;if(pwd){const ok=await setAccountCred(existingAcc.id,pwd);if(!ok){showPortalToast('密码写入本地存储失败');saveBtn.disabled=false;saveBtn.textContent='保存修改';return;}
existingAcc.hasPwd=true;existingAcc.lastErr='';}
await saveAccountVault();closeEditorMask();showPortalToast(`已更新账号「${note}」`);renderAll();}else{const newAcc={id:`acc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,6)}`,note,email,maskedEmail:cur?.maskedEmail||'',userId:cur?.userId||'',scope:cur?.scope||'',username:cur?.username||'',avatarUrl:cur?.avatarUrl||'',hasPwd:false,totalGem:cur?cur.totalGem:null,
freeGem:cur?cur.freeGem:null,paidGem:cur?cur.paidGem:null,rebateGem:cur?cur.rebateGem:null,basicVipDays:Number(cur?.basicVipDays||0)||0,middleVipDays:Number(cur?.middleVipDays||0)||0,advancedVipDays:Number(cur?.advancedVipDays||0)||0,vipLabel:cur?.vipLabel||'',lastCheckInDate:cur?.lastCheckInDate||'',lastCheckInReward:cur?.lastCheckInReward||0,
lastCheckInAt:cur?.lastCheckInAt||'',needCheckIn:cur?cur.needCheckIn:null,infoUpdatedAt:cur?Date.now():0,createdAt:Date.now(),lastUsedAt:cur?Date.now():0,lastErr:'',};if(pwd){const ok=await setAccountCred(newAcc.id,pwd);if(!ok){showPortalToast('密码写入本地存储失败');saveBtn.disabled=false;saveBtn.textContent='保存账号';return;}
newAcc.hasPwd=true;}
state.savedAccounts.push(newAcc);await saveAccountVault();closeEditorMask();showPortalToast(`已保存账号「${note}」${newAcc.hasPwd?'（支持一键直切与静默签到）':'（填表模式）'}`);renderAll();}
}catch(err){addDiagLog('error','保存账号异常',err?.message||String(err));showPortalToast(`保存失败：${err?.message||err}`);saveBtn.disabled=false;saveBtn.textContent=isEdit?'保存修改':'保存账号';}
};saveBtn.onclick=()=>void commitSave();[noteInp,emailInp,pwdInp].forEach((inp)=> {inp?.addEventListener('keydown',(e)=> {if(e.key==='Enter'){e.preventDefault();void commitSave();}
});});}
async function deleteSavedAccount(acc){if(!acc)return;if(!W.confirm(`确认删除已保存账号「${acc.note}」（${acc.email}）吗？\n\n仅从本脚本移除该记录及保存的密码，不会影响 Mufy 账号本身。`))return;await clearAccountCred(acc.id);state.savedAccounts=state.savedAccounts.filter((a)=>a.id!==acc.id);await saveAccountVault();showToast(`已移除账号「${acc.note}」`,'ok');renderAll();}
const costAlertRuntime={baselineReady:false,lastSeenKey:'',lastSeenTs:0,probeSeq:0,timers:[],recentFliedKeys:new Set(),};function getCostAlertPrefKey(){return storageKey('cost_alert_enabled_v1');}
function loadCostAlertPref(){try{const v=W.localStorage.getItem(getCostAlertPrefKey());state.costAlertEnabled=v===null?true:v!=='0';}catch(_){state.costAlertEnabled=true;}
}
function setCostAlertEnabled(enabled){state.costAlertEnabled=Boolean(enabled);try{W.localStorage.setItem(getCostAlertPrefKey(),state.costAlertEnabled?'1':'0');}catch(_){}
if(!state.costAlertEnabled)clearCostProbeTimers();}
function clearCostProbeTimers(){while(costAlertRuntime.timers.length){clearTimeout(costAlertRuntime.timers.pop());}
}
function resetCostAlertRuntime(){clearCostProbeTimers();costAlertRuntime.baselineReady=false;costAlertRuntime.lastSeenKey='';costAlertRuntime.lastSeenTs=0;costAlertRuntime.probeSeq++ ;costAlertRuntime.recentFliedKeys.clear();}
function isTrackedSpendingTx(row){if(!row||typeof row!=='object')return false;const amt=Number(row.amount);const tp=Number(row.type);return Number.isFinite(amt)&&amt<0&& (tp===1||tp===2);}
function makeSpendingTxKey(row){const t=String(row?.createdAt||row?.createdTime||row?.time||'').trim();const tp=Number(row?.type||0);const amt=Number(row?.amount||0);const desc=String(row?.description||row?.title||'').trim();return`${t}|${tp}|${amt}|${desc}`;}
function getTxLocalDateKey(row){const raw=String(row?.createdAt||row?.createdTime||row?.time||'').trim();const ts=parseDateTimestamp(raw);if(ts)return formatDateOnly(ts);return raw.slice(0,10);}
function roundBillNum(n){return Math.round((Number(n)||0)*100)/100;}
function seedCostAlertBaseline(rows){if(!Array.isArray(rows))return;if(costAlertRuntime.baselineReady)return;const latest=rows.find(isTrackedSpendingTx);if(latest){costAlertRuntime.lastSeenKey=makeSpendingTxKey(latest);costAlertRuntime.lastSeenTs=parseDateTimestamp(latest.createdAt||latest.createdTime||latest.time)||Date.now();}else{costAlertRuntime.lastSeenKey='';
costAlertRuntime.lastSeenTs=Date.now();}
costAlertRuntime.baselineReady=true;}
function formatCostFlyNum(val){const n=Math.abs(Number(val));if(!Number.isFinite(n)||n<=0)return'';return Number(n.toFixed(2)).toString();}
function showCostFlyNumber(spentAbs,currencyType=2){const valStr=formatCostFlyNum(spentAbs);if(!valStr)return;const portal=ensurePreviewPortal();const isFree=Number(currencyType)===1;const toneClass=isFree?'is-free':'is-paid';const rand=(min,max)=>min+Math.random()*(max-min);
const sparkSvg='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0.6 L9.5 6.5 L15.4 8 L9.5 9.5 L8 15.4 L6.5 9.5 L0.6 8 L6.5 6.5 Z"/></svg>';let x=W.innerWidth-52;let y=Math.round(W.innerHeight*0.45);let side='right';if(fab){const rc=fab.getBoundingClientRect();if(rc.width>0&&rc.height>0){y=Math.round(rc.top+rc.height*rand(0.12,0.52));if(rc.left<W.innerWidth/2){
side='left';x=Math.round(rc.right+rand(0,8));}else{side='right';x=Math.round(rc.left-rand(0,8));}
}
}
const openDir=side==='left'?1:-1;const starCount=Math.random()<0.55?5:4;const goldCount=Math.random()<0.56?2:1;const zones=[
{lx:[2,24],ty:[0,22]},{lx:[46,72],ty:[-2,18]},{lx:[76,98],ty:[10,34]},{lx:[72,96],ty:[64,92]},{lx:[26,54],ty:[74,96]},{lx:[0,20],ty:[52,82]},].sort(()=>Math.random()-0.5).slice(0,starCount);const tonePool=[];for(let i=0;i<goldCount;i++ )tonePool.push('gold');const accentTone=isFree?'blue':'pink';while(tonePool.length<starCount){const rPick=Math.random();
if(rPick<0.42)tonePool.push('mist');else if(rPick<0.80)tonePool.push(accentTone);else tonePool.push('pink');}
const starsHtml=zones.map((z,idx)=> {const starTone=tonePool[idx];const isHero=starTone==='gold';const isMist=starTone==='mist';const sz=isHero?rand(8.6,12.2):(isMist?rand(5.4,8.2):rand(6.4,9.8));const sMax=isHero?rand(0.84,1.0):(isMist?rand(0.45,0.76):rand(0.62,0.92));const sMin=Math.min(0.18,sMax*rand(0.10,0.22));const sRot0=rand(-14,6);
const sRot1=sRot0+rand(12,26)*(Math.random()<0.5?1:-1);
return`<span class="cmh-cost-star ${starTone}" style="left:${rand(z.lx[0],z.lx[1]).toFixed(1)}%;top:${rand(z.ty[0],z.ty[1]).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;--sdur:${rand(0.88,1.48).toFixed(2)}s;--sdel:${rand(0.05,0.95).toFixed(2)}s;--sdx:${rand(-3.2,3.2).toFixed(1)}px;--sdy:${rand(-5.2,-1.2).toFixed(1)}px;--smin:${sMin.toFixed(2)};--smax:${sMax.toFixed(2)};--srot0:${sRot0.toFixed(1)}deg;--srot1:${sRot1.toFixed(1)}deg;">${sparkSvg}</span>`;
}).join('');const roll=Math.random();const motion=roll<0.34?'sine':(roll<0.64?'arc':(roll<0.84?'feather':'mist'));const durMs=Math.round(rand(4250,4850));const rise=Math.round(rand(78,106));const el=document.createElement('div');el.className=`cmh-cost-fly ${toneClass}`;el.dataset.side=side;el.dataset.motion=motion;
el.innerHTML=`<div class="cmh-cost-sway"><div class="cmh-cost-core"><span class="cmh-cost-num">-${escHtml(valStr)}</span>${starsHtml}</div></div>`;el.style.setProperty('--anchor-x',side==='right'?'-100%':'0%');el.style.setProperty('--dur',`${(durMs/1000).toFixed(2)}s`);el.style.setProperty('--rise-y',`${-rise}px`);if(motion==='sine'){const startDir=Math.random()<0.5?1:-1;
el.style.setProperty('--sway-dur',`${rand(3.1,4.0).toFixed(2)}s`);el.style.setProperty('--amp-x',`${(startDir*rand(8.5,14.5)).toFixed(1)}px`);el.style.setProperty('--tilt',`${(startDir*rand(1.6,3.0)).toFixed(2)}deg`);}else if(motion==='arc'){const towardOpen=Math.random()<0.82;const arcDir=towardOpen?openDir:-openDir;const arcDist=towardOpen?rand(17,29):rand(8,14);
el.style.setProperty('--arc-x',`${(arcDir*arcDist).toFixed(1)}px`);el.style.setProperty('--arc-rot',`${(arcDir*rand(2.0,4.0)).toFixed(2)}deg`);}else if(motion==='feather'){const x1=openDir*rand(15,24);const x2=x1*rand(0.28,0.48);el.style.setProperty('--feath-x1',`${x1.toFixed(1)}px`);el.style.setProperty('--feath-x2',`${x2.toFixed(1)}px`);
el.style.setProperty('--feath-r1',`${(openDir*rand(2.0,3.5)).toFixed(2)}deg`);el.style.setProperty('--feath-r2',`${(-openDir*rand(0.6,1.4)).toFixed(2)}deg`);}else{const mistDir=Math.random()<0.72?openDir:-openDir;el.style.setProperty('--mist-x',`${(mistDir*rand(5.2,8.8)).toFixed(1)}px`);el.style.setProperty('--mist-r',`${(mistDir*rand(1.0,1.9)).toFixed(2)}deg`);}
el.style.top=`${Math.max(44,Math.min(W.innerHeight-76,y))}px`;el.style.left=side==='left'
?`${Math.max(6,Math.min(W.innerWidth-104,x))}px`
:`${Math.max(92,Math.min(W.innerWidth-6,x))}px`;portal.appendChild(el);setTimeout(()=>el.remove(),durMs+320);}
function onChatCompletionSettled(reqUrl=''){if(!uiReady|| !state.costAlertEnabled)return;if(state.silentRunning||state.chatGreetRunning||state.accountSwitching||state.accountCheckinRunning)return;clearCostProbeTimers();const mySeq=++costAlertRuntime.probeSeq;const delays=[1000,2800,5600,9500];const settledAt=Date.now();const runProbe=async(attemptIdx)=> {
if(mySeq!==costAlertRuntime.probeSeq|| !state.costAlertEnabled)return;if(state.silentRunning||state.chatGreetRunning||state.accountSwitching)return;try{const[histRes,curRes]=await Promise.all([
currentAccountApiCall('/api/transactions/history',{method:'POST',body:{pageNum:1,pageSize:8},}),currentAccountApiCall('/api/users/current',{method:'GET'}).catch(()=>null),]);if(mySeq!==costAlertRuntime.probeSeq)return;if(curRes?.ok&&Number(curRes.json?.code)===200&&curRes.json?.data?.userId){const u=curRes.json.data;
if(state.currentAccountInfo&&state.currentAccountInfo.userId===String(u.userId)){state.currentAccountInfo.totalGem=Number(u.totalGem??state.currentAccountInfo.totalGem);state.currentAccountInfo.freeGem=Number(u.freeGem??state.currentAccountInfo.freeGem);state.currentAccountInfo.paidGem=Number(u.paidGem??state.currentAccountInfo.paidGem);
state.currentAccountInfo.rebateGem=Number(u.rebateGem??state.currentAccountInfo.rebateGem);state.currentAccountInfo.updatedAt=Date.now();}
const matched=findMatchedSavedAccount();if(matched){applySnapshotToSavedAccount(matched,u,null);void saveAccountVault();}
if(panel&& !panel.hidden&& (state.view==='home'||state.view==='accounts')){renderMainList();}
}
if(!histRes.ok||Number(histRes.json?.code)!==200){if(attemptIdx===0){addDiagLog('warn','扣费核对未拿到流水',histRes.json?.reason||`HTTP ${histRes.status}`);}
return;}
const rows=extractRowsFromPayload(histRes.json);const nowMs=Date.now();if(!costAlertRuntime.baselineReady){const topSpend=rows.find(isTrackedSpendingTx);seedCostAlertBaseline(rows);if(topSpend){const topTs=parseDateTimestamp(topSpend.createdAt||topSpend.createdTime||topSpend.time);const topKey=makeSpendingTxKey(topSpend);
if(topTs&&Math.abs(nowMs-topTs)<=30*1000&& !costAlertRuntime.recentFliedKeys.has(topKey)){clearCostProbeTimers();costAlertRuntime.recentFliedKeys.add(topKey);showCostFlyNumber(Math.abs(Number(topSpend.amount)),Number(topSpend.type));}
}
return;}
const spentRows=rows.filter(isTrackedSpendingTx);const baselineIdx=costAlertRuntime.lastSeenKey
?spentRows.findIndex((r)=>makeSpendingTxKey(r)===costAlertRuntime.lastSeenKey)
:-1;const freshSpends=[];for(let i=0;i<spentRows.length;i++ ){const r=spentRows[i];const k=makeSpendingTxKey(r);if(k===costAlertRuntime.lastSeenKey)break;const ts=parseDateTimestamp(r.createdAt||r.createdTime||r.time);if(baselineIdx=== -1){if(ts&&costAlertRuntime.lastSeenTs&&ts<costAlertRuntime.lastSeenTs-2000)break;if(ts&&nowMs-ts>180*1000&&ts<settledAt-60*1000)break;}
if(costAlertRuntime.recentFliedKeys.has(k))continue;freshSpends.push({row:r,key:k,ts:ts||nowMs});if(freshSpends.length>=3)break;}
if(freshSpends.length){clearCostProbeTimers();costAlertRuntime.lastSeenKey=freshSpends[0].key;costAlertRuntime.lastSeenTs=freshSpends[0].ts;freshSpends.forEach((item,idx)=> {costAlertRuntime.recentFliedKeys.add(item.key);if(costAlertRuntime.recentFliedKeys.size>40){const firstKey=costAlertRuntime.recentFliedKeys.values().next().value;
costAlertRuntime.recentFliedKeys.delete(firstKey);}
const delayPop=idx*440;if(delayPop===0){showCostFlyNumber(Math.abs(Number(item.row.amount)),Number(item.row.type));}else{setTimeout(()=>showCostFlyNumber(Math.abs(Number(item.row.amount)),Number(item.row.type)),delayPop);}
});}
}catch(_){}
};delays.forEach((ms,idx)=> {const tid=setTimeout(()=> {void runProbe(idx);},ms);costAlertRuntime.timers.push(tid);});}
function parseBillingModelLabel(rawText){const original=String(rawText??'').trim();if(!original)return{name:'未知模型',tokenUsage:'',raw:''};let cleaned=original.replace(/^使用模型[:：\s]*/i,'').trim();let tokenUsage='';const tokMatch=cleaned.match(/[\s—–\-·|（(]*([\d,]+)\s*tokens?[）)]*\s*$/i);if(tokMatch){tokenUsage=`${tokMatch[1]} tokens`;
cleaned=cleaned.slice(0,tokMatch.index).trim();}
cleaned=cleaned.replace(/[\s—–\-·|]+$/g,'').replace(/\s{2,}/g,' ').trim();return{name:cleaned||original,tokenUsage,raw:original,};}
async function fetchTransactionBillSummary({token='',credentials='include',maxPages=10}={}){const todayKey=getTodayDateKey(0);const yesterdayKey=getTodayDateKey(-1);const makeBucket=(dateKey)=> ({date:dateKey,count:0,freeSpent:0,paidSpent:0,modelsMap:new Map(),});const todayB=makeBucket(todayKey);const yesterdayB=makeBucket(yesterdayKey);let pagesLoaded=0;
let reachedOlder=false;for(let page=1;page<=maxPages;page++ ){const res=credentials==='include'
?await currentAccountApiCall('/api/transactions/history',{method:'POST',body:{pageNum:page,pageSize:30},})
:await rawAccountApiCall('/api/transactions/history',{method:'POST',body:{pageNum:page,pageSize:30},token,credentials,});if(isAuthExpiredResponse(res)){const err=new Error(res.json?.reason||res.json?.message||`HTTP ${res.status}`);err.authBlocked=true;throw err;}
if(!res.ok|| (res.json?.code!=null&&Number(res.json.code)!==200)){throw new Error(res.json?.reason||res.json?.message||`HTTP ${res.status}`);}
pagesLoaded++ ;const rows=extractRowsFromPayload(res.json);if(!rows.length)break;if(page===1&&credentials==='include'){seedCostAlertBaseline(rows);}
for(const r of rows){const dKey=getTxLocalDateKey(r);if(dKey&&dKey<yesterdayKey){reachedOlder=true;continue;}
if(!isTrackedSpendingTx(r))continue;const target=dKey===todayKey?todayB:(dKey===yesterdayKey?yesterdayB:null);if(!target)continue;const absAmt=Math.abs(Number(r.amount));const tp=Number(r.type);const modelName=parseBillingModelLabel(r.description||r.title).name;target.count++ ;if(tp===1)target.freeSpent=roundBillNum(target.freeSpent+absAmt);
else if(tp===2)target.paidSpent=roundBillNum(target.paidSpent+absAmt);let m=target.modelsMap.get(modelName);if(!m){m={name:modelName,count:0,freeSpent:0,paidSpent:0};target.modelsMap.set(modelName,m);}
m.count++ ;if(tp===1)m.freeSpent=roundBillNum(m.freeSpent+absAmt);else if(tp===2)m.paidSpent=roundBillNum(m.paidSpent+absAmt);}
if(reachedOlder|| !payloadHasMore(res.json,rows,page,30))break;await sleep(75);}
const finalize=(b)=> ({date:b.date,count:b.count,freeSpent:roundBillNum(b.freeSpent),paidSpent:roundBillNum(b.paidSpent),totalSpent:roundBillNum(b.freeSpent+b.paidSpent),models:[...b.modelsMap.values()].sort((a,b2)=>
(b2.freeSpent+b2.paidSpent)-(a.freeSpent+a.paidSpent)||b2.count-a.count
),});return{today:finalize(todayB),yesterday:finalize(yesterdayB),pagesLoaded,fetchedAt:Date.now(),};}
async function loadAccountBillData(targetAcc=null){if(!state.currentAccountInfo){await syncCurrentAccountSnapshot(true).catch(()=>null);}
const curMatched=findMatchedSavedAccount();const isCurrent=!targetAcc|| (curMatched&&curMatched.id===targetAcc.id);if(isCurrent){const[bill,curSnap]=await Promise.all([
fetchTransactionBillSummary({credentials:'include',maxPages:10}),syncCurrentAccountSnapshot(true).catch(()=>state.currentAccountInfo),]);return{label:curMatched?.note||curSnap?.username||'当前账号',bill,balance:curSnap||curMatched||null,};}
const pwd=await getAccountCred(targetAcc.id);if(!pwd){throw new Error('该小号未保存密码，请先「编辑」补充密码，或切到该账号后再查流水');}
const loginRes=await rawAccountApiCall('/api/users/login',{method:'POST',body:{email:targetAcc.email,password:pwd},credentials:'omit',});if(loginRes.isCfBlock||loginRes.status===403){throw new Error('网站当前需要携带登录验证，请先一键切换到该账号后再查流水');}
if(!loginRes.ok|| (loginRes.json?.code!=null&&Number(loginRes.json.code)!==200)){throw new Error(loginRes.json?.reason||loginRes.json?.message||`登录失败 (HTTP ${loginRes.status})`);}
const tok=extractTokenFromAuthResponse(loginRes);if(!tok){throw new Error('该账号登录依赖会话 Cookie，为避免退出当前主号，请先切换至该账号再查流水');}
try{const[bill,curRes]=await Promise.all([
fetchTransactionBillSummary({token:tok,credentials:'omit',maxPages:10}),rawAccountApiCall('/api/users/current',{method:'GET',token:tok,credentials:'omit'}).catch(()=>null),]);if(curRes?.ok&&Number(curRes.json?.code)===200&&curRes.json?.data){applySnapshotToSavedAccount(targetAcc,curRes.json.data,null);await saveAccountVault();
if(uiReady&&state.view==='accounts')renderMainList();}
return{label:targetAcc.note,bill,balance:targetAcc,};}catch(err){if(err?.authBlocked){throw new Error('网站查流水需要当前登录会话，为避免顶掉主号，请切换至该账号后再查');}
throw err;}finally{try{await rawAccountApiCall('/api/users/logout',{method:'POST',token:tok,credentials:'omit'});}catch(_){}
}
}
async function maybeAutoPushYesterdayBill(){return;}
const MAX_SITE_MASKS_FREE=5;const MASK_GROUP_GENERAL='__general__';const MASK_GROUP_UNCLASSIFIED='__unclassified__';const DEFAULT_MASK_MEMORY_HEADER='### 历史回忆总结\n- 按时间顺序记录已发生的前序剧情，与【短期记忆】衔接，承接其中的因果、信息差与关系进度：';const LEGACY_MASK_MEMORY_HEADER='### 历史回忆总结\n- 按时间顺序记录已发生的前序剧情，与文末【短期记忆】衔接，承接其中的因果、信息差与关系进度：';function isRealRoleId(rid){const s=String(rid||'').trim();
return Boolean(s&&s!==MASK_GROUP_GENERAL&&s!==MASK_GROUP_UNCLASSIFIED&&s!=='__directives__');}
function getMaskGroupKey(m){const rid=String(m?.roleId||'').trim();if(isRealRoleId(rid))return rid;return MASK_GROUP_UNCLASSIFIED;}
function makeMaskUid(prefix='msk'){return`${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`;}
function estimateMaskTokens(text){const s=String(text??'');if(!s)return 0;const cjk=(s.match(/[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]/g)|| []).length;const other=Math.max(0,s.length-cjk);return Math.ceil(cjk*1.15+other*0.25);}
function getMemoryHeaderPreviewTitle(headerText){const lines=String(headerText??'').replace(/\r\n/g,'\n').split('\n').map((l)=>l.trim()).filter(Boolean);return lines[0]||'### 历史回忆总结';}
function splitLegacyCombinedMemoryField(rawMemText){const norm=String(rawMemText??'').replace(/\r\n/g,'\n').trim();if(!norm)return{header:DEFAULT_MASK_MEMORY_HEADER,body:''};for(const tpl of[DEFAULT_MASK_MEMORY_HEADER,LEGACY_MASK_MEMORY_HEADER]){if(norm===tpl)return{header:tpl,body:''};if(norm.startsWith(tpl)){return{header:tpl,body:norm.slice(tpl.length).trim()};}
}
const m=norm.match(/^(###\s*历史回忆总结(?:\n-[^\n]*[：:])?)(?:\n+([\s\S]*))?$/);if(m){return{header:String(m[1]||DEFAULT_MASK_MEMORY_HEADER).trim(),body:String(m[2]||'').trim(),};}
return{header:DEFAULT_MASK_MEMORY_HEADER,body:norm};}
function hasMeaningfulMaskMemory(maskOrText){if(maskOrText&&typeof maskOrText==='object'){const body=String(maskOrText.memoryText??'').replace(/\r\n/g,'\n').trim();if(!body)return false;const head=String(maskOrText.memoryHeader??DEFAULT_MASK_MEMORY_HEADER).replace(/\r\n/g,'\n').trim();
if(body===head||body===DEFAULT_MASK_MEMORY_HEADER||body===LEGACY_MASK_MEMORY_HEADER)return false;return true;}
const t=String(maskOrText??'').replace(/\r\n/g,'\n').trim();if(!t)return false;if(t===DEFAULT_MASK_MEMORY_HEADER||t===LEGACY_MASK_MEMORY_HEADER)return false;return true;}
function assembleMaskMemoryBlock(localMask){if(!hasMeaningfulMaskMemory(localMask))return'';const body=String(localMask?.memoryText??'').replace(/\r\n/g,'\n').trim();const head=String(localMask?.memoryHeader??DEFAULT_MASK_MEMORY_HEADER).replace(/\r\n/g,'\n').trim();if(!head)return body;if(body.startsWith(head))return body;return`${head}\n\n${body}`;}
function normalizeLocalMaskRecord(raw={}){const rawRid=String(raw.roleId||'').trim();const roleId=isRealRoleId(rawRid)?rawRid:'';const hasExplicitHeader=Object.prototype.hasOwnProperty.call(raw,'memoryHeader');let memoryHeader=hasExplicitHeader?String(raw.memoryHeader??''):DEFAULT_MASK_MEMORY_HEADER;let memoryText=String(raw.memoryText??'');
const memoryEndTag=String(raw.memoryEndTag??'').replace(/\r\n/g,'\n').trim();if(!hasExplicitHeader&&memoryText.trim()){const sp=splitLegacyCombinedMemoryField(memoryText);memoryHeader=sp.header;memoryText=sp.body;}else if(memoryText.trim()){const normBody=memoryText.replace(/\r\n/g,'\n').trim();const normHead=memoryHeader.replace(/\r\n/g,'\n').trim();
if(normBody===normHead||normBody===DEFAULT_MASK_MEMORY_HEADER||normBody===LEGACY_MASK_MEMORY_HEADER){memoryText='';}
}
return{id:String(raw.id||makeMaskUid('msk')),roleId,roleName:isRealRoleId(roleId)?String(raw.roleName||'').trim():'',sourceMaskId:String(raw.sourceMaskId||'').trim(),lastSyncedHash:String(raw.lastSyncedHash||'').trim(),remark:String(raw.remark??'').slice(0,2000),maskName:String(raw.maskName??''),gender:String(raw.gender??'').slice(0,10),
userDesc:String(raw.userDesc??raw.description??''),memoryHeader,memoryText,memoryEndTag,directiveId:String(raw.directiveId||'').trim(),sepMode:raw.sepMode==='dash'?'dash':'newline',favorite:String(raw.favorite??'').slice(0,200),command:String(raw.command??''),updatedAt:Number(raw.updatedAt||Date.now()),};}
function normalizeSiteMaskRow(row={}){const maskId=String(row?.maskId??row?.id??'').trim();const toStr=(v)=> {if(v==null)return'';if(typeof v==='string')return v;try{return JSON.stringify(v);}catch(_){return String(v);}
};return{maskId,remark:toStr(row?.remark),maskName:toStr(row?.maskName),gender:toStr(row?.gender),description:toStr(row?.description),favorite:toStr(row?.favorite),command:toStr(row?.command),createdAt:String(row?.createdAt||row?.createTime||''),};}
function assembleMaskPayload(localMask){const part1=String(localMask?.userDesc??'').trim();const part2=assembleMaskMemoryBlock(localMask);const endTag=String(localMask?.memoryEndTag??'').replace(/\r\n/g,'\n').trim();let bodyDesc=(part1&&part2)?`${part1}\n\n${part2}`:(part1||part2);if(endTag){if(!bodyDesc){bodyDesc=endTag;}else if(!bodyDesc.endsWith(endTag)){
bodyDesc=`${bodyDesc}\n${endTag}`;}
}
const dir=localMask?.directiveId
?state.maskDirectives.find((d)=>d.id===localMask.directiveId)
:null;const dirText=dir?String(dir.content||'').trim():'';const sep=localMask?.sepMode==='dash'?'\n\n----\n\n':'\n\n';const description=(bodyDesc&&dirText)
?`${bodyDesc}${sep}${dirText}`
:(bodyDesc||dirText);return{remark:String(localMask?.remark??'').trim()||String(localMask?.maskName??'').trim()||'未命名面具',maskName:String(localMask?.maskName??'').trim(),gender:String(localMask?.gender??'').trim().slice(0,10),description,favorite:String(localMask?.favorite??'').slice(0,200),command:String(localMask?.command??''),};}
function fnvHashString(str){let h=2166136261;for(let i=0;i<str.length;i++ ){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
return`${(h>>>0).toString(36)}_${str.length}`;}
function computeMaskPayloadHash(payload){const str=JSON.stringify([
String(payload?.remark??'').trim(),String(payload?.maskName??'').trim(),String(payload?.gender??'').trim(),String(payload?.description??'').replace(/\r\n/g,'\n').trim(),String(payload?.favorite??'').replace(/\r\n/g,'\n').trim(),String(payload?.command??'').replace(/\r\n/g,'\n').trim(),]);return fnvHashString(str);}
function computeMaskLooseHash(payload){const normBlock=(v)=>String(v??'')
.replace(/\r\n/g,'\n')
.split('\n')
.map((l)=>l.trimEnd())
.filter((l)=>l.trim()!=='')
.join('\n')
.trim();const maskName=String(payload?.maskName??'').trim();const remark=String(payload?.remark??'').trim();const effRemark=remark||maskName;const str=JSON.stringify([
effRemark,maskName,String(payload?.gender??'').trim(),normBlock(payload?.description),normBlock(payload?.favorite),normBlock(payload?.command),]);return fnvHashString(str);}
function getMaskDisplayTitle(m){return String(m?.remark||m?.maskName||'未命名面具').trim()||'未命名面具';}
function hasActiveVipForMasks(){const info=state.currentAccountInfo||findMatchedSavedAccount();if(!info)return false;return Number(info.basicVipDays||0)>0||Number(info.middleVipDays||0)>0||Number(info.advancedVipDays||0)>0;}
function getCurrentChatContextForMasks(){const roleId=getCurrentChattingRoleId();let sessionId='';try{const u=new URL(W.location.href);sessionId=realSessionId(u.searchParams.get('sessionId'));}catch(_){}
const role=roleId?state.roles.find((r)=>r.id===roleId):null;if(!sessionId&&role?.lastSessionId)sessionId=realSessionId(role.lastSessionId);const roleName=role?getRoleDisplayName(role):(roleId?`当前角色 (${roleId.slice(0,6)})`:'');return{roleId,sessionId,role,roleName};}
function buildMaskRoleOptions(includeStaging=true,extraRoleId='',extraRoleName=''){const chatCtx=getCurrentChatContextForMasks();const list=[];const seen=new Set();const pushOpt=(id,label,tag='')=> {if(seen.has(id))return;seen.add(id);list.push({id,label,tag});};if(chatCtx.roleId){pushOpt(chatCtx.roleId,chatCtx.roleName,'当前对话');}
if(includeStaging){pushOpt('','面具暂存处','预设·未分类');}
if(isRealRoleId(extraRoleId)&& !seen.has(extraRoleId)){const hit=state.roles.find((r)=>r.id===extraRoleId);pushOpt(extraRoleId,hit?getRoleDisplayName(hit):(extraRoleName||`角色 ${extraRoleId.slice(0,8)}`));}
for(const r of state.roles){if(!r|| !r.id||seen.has(r.id))continue;pushOpt(r.id,getRoleDisplayName(r));}
for(const m of state.maskLibrary){if(isRealRoleId(m.roleId)&& !seen.has(m.roleId)){pushOpt(m.roleId,m.roleName||`角色 ${m.roleId.slice(0,8)}`);}
}
return list;}
async function maskApiPost(path,payload){scanStoredAuth();const url=new URL(path,ORIGIN).href;const bodyStr=JSON.stringify(payload|| {});const doReq=(tok)=> {const headers={Accept:'application/json','Content-Type':'application/json'};if(tok)headers.Authorization=tok;return rawFetch(url,{method:'POST',credentials:'include',cache:'no-store',headers,body:bodyStr});};
let res=await doReq(authToken);if((res.status===401||res.status===403)&&authToken){const refreshed=await tryRefreshToken();if(refreshed)res=await doReq(authToken);else res=await doReq('');}
const rawText=await res.text();let json=null;try{json=rawText?JSON.parse(rawText):null;}catch(_){}
if(!res.ok|| (json&&Object.prototype.hasOwnProperty.call(json,'code')&&Number(json.code)!==200)){const detail=json?.reason||json?.message||json?.error||rawText.slice(0,180)||`HTTP ${res.status}`;const err=new Error(detail);err.status=res.status;err.body=json;throw err;}
return json;}
async function fetchAllSiteMasks(){const outMap=new Map();const pageSize=20;for(let page=1;page<=50;page++ ){const env=await maskApiPost('/api/masks/query',{page,pageSize,priorityMaskIds:[],});const rows=extractRowsFromPayload(env).map(normalizeSiteMaskRow).filter((r)=>r.maskId);if(!rows.length)break;const before=outMap.size;for(const r of rows){
if(!outMap.has(r.maskId))outMap.set(r.maskId,r);}
if(outMap.size===before)break;if(!payloadHasMore(env,rows,page,pageSize,outMap.size))break;await sleep(70);}
const list=[...outMap.values()];state.maskSiteCache=list;return list;}
async function createSiteMaskApi(payload){const env=await maskApiPost('/api/masks/create',{remark:String(payload.remark||''),maskName:String(payload.maskName||''),gender:String(payload.gender||''),description:String(payload.description||''),favorite:String(payload.favorite||''),command:String(payload.command||''),});const d=Array.isArray(env?.data)?env.data[0]:env?.data;
return d&&typeof d==='object'?normalizeSiteMaskRow(d):null;}
async function updateSiteMaskApi(maskId,payload){const numId=Number(maskId);const idVal=Number.isSafeInteger(numId)&&/^\d+$/.test(String(maskId))?numId:String(maskId);await maskApiPost('/api/masks/update',{maskId:idVal,remark:String(payload.remark||''),maskName:String(payload.maskName||''),gender:String(payload.gender||''),description:String(payload.description||''),
favorite:String(payload.favorite||''),command:String(payload.command||''),});}
async function deleteSiteMaskApi(maskId){const numId=Number(maskId);const idVal=Number.isSafeInteger(numId)&&/^\d+$/.test(String(maskId))?numId:String(maskId);await maskApiPost('/api/masks/delete',{maskId:idVal});}
async function bindCharacterMaskApi(characterId,maskId){const numId=Number(maskId);const idVal=Number.isSafeInteger(numId)&&/^\d+$/.test(String(maskId))?numId:String(maskId);await maskApiPost('/api/characters/mask',{characterId:String(characterId),maskId:idVal,});}
async function bindSessionMaskApi(sessionId,maskId){if(!sessionId|| !maskId)return;const numId=Number(maskId);const idVal=Number.isSafeInteger(numId)&&/^\d+$/.test(String(maskId))?numId:String(maskId);await maskApiPost('/api/sessions/mask',{sessionId:String(sessionId),maskId:idVal,});}
function trySplitSiteDescriptionWithDirectives(fullDesc){const raw=String(fullDesc||'').replace(/\r\n/g,'\n').trim();let bodyText=raw;let directiveId='';let sepMode='newline';if(raw&&state.maskDirectives.length){for(const d of state.maskDirectives){const dt=String(d.content||'').replace(/\r\n/g,'\n').trim();if(!dt||dt.length<8)continue;if(raw===dt){bodyText='';
directiveId=d.id;sepMode='newline';break;}
if(raw.endsWith(dt)){const prefix=raw.slice(0,raw.length-dt.length);if(/\n\s*----\s*\n\s*$/.test(prefix)){bodyText=prefix.replace(/\n\s*----\s*\n\s*$/,'').trim();directiveId=d.id;sepMode='dash';break;}
if(/\n\s*$/.test(prefix)){bodyText=prefix.trim();directiveId=d.id;sepMode='newline';break;}
}
}
}
let memoryEndTag='';const knownEndTags=new Set();for(const m of state.maskLibrary){const et=String(m?.memoryEndTag||'').replace(/\r\n/g,'\n').trim();if(et)knownEndTags.add(et);}
const sortedEndTags=[...knownEndTags].sort((a,b)=>b.length-a.length);for(const et of sortedEndTags){if(bodyText===et||bodyText.endsWith('\n'+et)){memoryEndTag=et;bodyText=bodyText.slice(0,bodyText.length-et.length).trim();break;}
}
if(!memoryEndTag&&bodyText){const closeTagMatch=bodyText.match(/(?:^|\n)(<\/([A-Za-z_][A-Za-z0-9_-]{1,36})>)\s*$/);if(closeTagMatch){const tagToken=closeTagMatch[1];const tagName=closeTagMatch[2];const beforeClose=bodyText.slice(0,bodyText.length-closeTagMatch[0].length);if(new RegExp(`<${tagName}\\b`,'i').test(beforeClose)){memoryEndTag=tagToken;bodyText=beforeClose.trim();}
}
}
let userDesc=bodyText;let memoryHeader=DEFAULT_MASK_MEMORY_HEADER;let memoryText='';const knownHeaders=new Set([DEFAULT_MASK_MEMORY_HEADER,LEGACY_MASK_MEMORY_HEADER]);for(const m of state.maskLibrary){const h=String(m?.memoryHeader||'').replace(/\r\n/g,'\n').trim();if(h&&h.length>=4)knownHeaders.add(h);}
const sortedHeaders=[...knownHeaders].sort((a,b)=>b.length-a.length);let matchedByHeader=false;for(const h of sortedHeaders){let idx=-1;if(bodyText.startsWith(h)){idx=0;}else{const pos=bodyText.indexOf('\n'+h);if(pos!== -1)idx=pos+1;}
if(idx!== -1){userDesc=bodyText.slice(0,idx).trim();memoryHeader=h;memoryText=bodyText.slice(idx+h.length).trim();matchedByHeader=true;break;}
}
if(!matchedByHeader){const memMatch=bodyText.match(/(?:^|\n)(###\s*历史回忆总结(?:\n-[^\n]*[：:])?|【(?:历史回忆总结|记忆区域|故事回忆|与\{\{char\}\}的经历)】)/);if(memMatch&&memMatch.index!=null){const offset=memMatch[0].startsWith('\n')?1:0;const splitAt=memMatch.index+offset;const foundHead=String(memMatch[1]||'').trim();userDesc=bodyText.slice(0,splitAt).trim();
memoryHeader=foundHead||DEFAULT_MASK_MEMORY_HEADER;memoryText=bodyText.slice(splitAt+foundHead.length).trim();}
}
return{userDesc,memoryHeader,memoryText,memoryEndTag,directiveId,sepMode};}
function findLocalMaskMatchingSiteMask(siteMask){if(!siteMask)return null;const mid=String(siteMask.maskId||'').trim();if(mid){const byId=state.maskLibrary.find((m)=>m.sourceMaskId===mid);if(byId)return byId;}
const sHash=computeMaskPayloadHash(siteMask);const byExact=state.maskLibrary.find((m)=>computeMaskPayloadHash(assembleMaskPayload(m))===sHash);if(byExact)return byExact;const sLoose=computeMaskLooseHash(siteMask);return state.maskLibrary.find((m)=>computeMaskLooseHash(assembleMaskPayload(m))===sLoose)||null;}
function findMatchedSiteMaskForLocal(localMask){if(!localMask|| !Array.isArray(state.maskSiteCache)|| !state.maskSiteCache.length)return null;const assembled=assembleMaskPayload(localMask);const localHash=computeMaskPayloadHash(assembled);const exactByHash=state.maskSiteCache.find((sm)=>computeMaskPayloadHash(sm)===localHash);if(exactByHash)return exactByHash;
const localLoose=computeMaskLooseHash(assembled);const looseHit=state.maskSiteCache.find((sm)=>computeMaskLooseHash(sm)===localLoose);if(looseHit)return looseHit;if(localMask.sourceMaskId){const byId=state.maskSiteCache.find((sm)=>sm.maskId===localMask.sourceMaskId);if(byId&& (!localMask.lastSyncedHash||computeMaskPayloadHash(byId)===localMask.lastSyncedHash)){return byId;}
}
return null;}
function backupSiteMaskIfMissing(siteMask){if(!siteMask|| !siteMask.maskId)return false;if(findLocalMaskMatchingSiteMask(siteMask))return false;const siteHash=computeMaskPayloadHash(siteMask);const split=trySplitSiteDescriptionWithDirectives(siteMask.description);state.maskLibrary.unshift(normalizeLocalMaskRecord({id:makeMaskUid('msk'),roleId:'',roleName:'',
sourceMaskId:siteMask.maskId,lastSyncedHash:siteHash,remark:siteMask.remark||siteMask.maskName||`平台面具 ${siteMask.maskId}`,maskName:siteMask.maskName||'',gender:siteMask.gender||'',userDesc:split.userDesc,memoryHeader:split.memoryHeader,memoryText:split.memoryText,memoryEndTag:split.memoryEndTag,directiveId:split.directiveId,sepMode:split.sepMode,favorite:siteMask.favorite||'',
command:siteMask.command||'',updatedAt:Date.now(),}));return true;}
async function syncUpdatedLocalMaskToSiteIfPresent(localMask,prevSyncedHash=''){if(!localMask|| !localMask.sourceMaskId)return{synced:false,reason:'not-linked'};scanStoredAuth();if(!authToken)return{synced:false,reason:'no-auth'};try{const siteMasks=await fetchAllSiteMasks();const slot=siteMasks.find((sm)=>sm.maskId===localMask.sourceMaskId);
if(!slot)return{synced:false,reason:'slot-missing'};const currentSlotHash=computeMaskPayloadHash(slot);if(prevSyncedHash&&currentSlotHash!==prevSyncedHash){return{synced:false,reason:'slot-changed'};}
const payload=assembleMaskPayload(localMask);const nextHash=computeMaskPayloadHash(payload);if(currentSlotHash===nextHash){localMask.lastSyncedHash=nextHash;await saveMaskDataNow();return{synced:true,unchanged:true};}
await updateSiteMaskApi(slot.maskId,payload);localMask.lastSyncedHash=nextHash;localMask.updatedAt=Date.now();Object.assign(slot,payload);await saveMaskDataNow();return{synced:true};}catch(err){return{synced:false,reason:'error',message:String(err?.message||err)};}
}
async function syncSiteMasksToLocal(silent=false){if(state.maskBusy)return;scanStoredAuth();if(!authToken){if(!silent)showToast('未检测到登录凭证，请先确认已登录','err');return;}
state.maskBusy=true;syncBackgroundRunningUI();if(state.view==='masks')renderControls();try{setStatus('正在从平台读取当前面具库...');const siteMasks=await fetchAllSiteMasks();let added=0;let updated=0;let linked=0;for(const sm of siteMasks){const sHash=computeMaskPayloadHash(sm);const sLoose=computeMaskLooseHash(sm);const matchedLocal=findLocalMaskMatchingSiteMask(sm);if(matchedLocal){
const localAssembled=assembleMaskPayload(matchedLocal);const localExact=computeMaskPayloadHash(localAssembled);const localLoose=computeMaskLooseHash(localAssembled);if(matchedLocal.sourceMaskId===sm.maskId&&localLoose!==sLoose&& (!matchedLocal.lastSyncedHash||matchedLocal.lastSyncedHash===localExact)){const split=trySplitSiteDescriptionWithDirectives(sm.description);
matchedLocal.remark=sm.remark||matchedLocal.remark||sm.maskName||'';matchedLocal.maskName=sm.maskName||'';matchedLocal.gender=sm.gender||'';matchedLocal.userDesc=split.userDesc;matchedLocal.memoryHeader=split.memoryHeader;matchedLocal.memoryText=split.memoryText;matchedLocal.memoryEndTag=split.memoryEndTag;matchedLocal.directiveId=split.directiveId;
matchedLocal.sepMode=split.sepMode;matchedLocal.favorite=sm.favorite||'';matchedLocal.command=sm.command||'';matchedLocal.lastSyncedHash=sHash;matchedLocal.updatedAt=Date.now();updated++ ;}else if(matchedLocal.sourceMaskId!==sm.maskId||matchedLocal.lastSyncedHash!==sHash){matchedLocal.sourceMaskId=sm.maskId;matchedLocal.lastSyncedHash=sHash;linked++ ;}
continue;}
if(backupSiteMaskIfMissing(sm))added++ ;}
if(added>0){state.maskExpandedGroups.clear();state.maskExpandedGroups.add(MASK_GROUP_UNCLASSIFIED);}
if(added>0||updated>0||linked>0)await saveMaskDataNow();if(!silent){let tip='';if(added>0){tip=`已存入面具库：平台共 ${siteMasks.length} 个，新收录 ${added} 个到「面具暂存处」${updated?`，更新 ${updated} 个`:''}`;}else if(updated>0){tip=`已同步更新 ${updated} 个面具（平台共 ${siteMasks.length} 个，无重复新增）`;}else{tip=`核对完成：平台共 ${siteMasks.length} 个面具，本地均已有备份（不会重复储存）`;}
setStatus(tip,'ok');showToast(tip,'ok');}
}catch(err){if(!silent){const tip=`存入面具库失败：${err?.message||err}`;setStatus(tip,'err');showToast(tip,'err');}
}finally{state.maskBusy=false;syncBackgroundRunningUI();if(state.view==='masks'||state.view==='home')renderAll();}
}
function openMaskRefreshPromptModal(maskTitle,roleName){const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.mask-refresh-mask')?.remove();const mask=document.createElement('div');mask.className='cmh-pvp-mask mask-refresh-mask';mask.style.zIndex='2147483647';
mask.innerHTML=`
      <div class="cmh-pvp-dialog" style="width:min(380px,100%);">
        <div class="cmh-pvp-head">
          <span>面具已应用并绑定</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        <div style="font-size:12px;color:#4C4340;line-height:1.6;">
          已将面具「<b>${escHtml(maskTitle)}</b>」应用并绑定到「<b>${escHtml(roleName||'当前角色')}</b>」。<br>
          Mufy 切换面具后需刷新页面生效，如输入框没有未发草稿，可直接点击立即刷新。
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:4px;">
          <button type="button" class="cmh-pvp-btn" data-close>稍后手动刷新</button>
          <button type="button" class="cmh-pvp-btn primary" id="msk-do-reload">立即刷新生效</button>
        </div>
      </div>
    `;
portal.appendChild(mask);mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>mask.remove();});mask.querySelector('#msk-do-reload').onclick=()=> {mask.remove();W.location.reload();};}
function openMaskSlotReplaceModal(localMask,siteMasks){return new Promise((resolve)=> {const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.mask-slot-mask')?.remove();const mask=document.createElement('div');mask.className='cmh-pvp-mask mask-slot-mask';mask.style.zIndex='2147483647';const rowsHtml=siteMasks.map((sm,idx)=> {
const title=String(sm.remark||sm.maskName||`面具 ${idx+1}`).trim();const descPreview=String(sm.description||'').replace(/\s+/g,' ').trim().slice(0,72)||'（无描述）';
return`
          <button type="button" class="cmh-mask-slot-opt" data-slot-idx="${idx}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;">
              <span style="font-weight:800;color:#3E3431;font-size:12px;">槽位 ${idx+1} · ${escHtml(title)}</span>
              <span style="font-size:10px;color:#557CAB;background:#EDF3FA;padding:1px 7px;border-radius:999px;flex:0 0 auto;">点击替换此槽</span>
            </div>
            <div style="font-size:10.5px;color:#766E6B;width:100%;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
              名称：${escHtml(sm.maskName||'未填')}${sm.gender?` · ${escHtml(sm.gender)}`:''} ｜ ${escHtml(descPreview)}
            </div>
          </button>
        `;
}).join('');
mask.innerHTML=`
        <div class="cmh-pvp-dialog" style="width:min(440px,100%);">
          <div class="cmh-pvp-head">
            <span>平台面具槽位已满（${siteMasks.length} 个）</span>
            <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
          </div>
          <div style="font-size:11px;color:#446488;background:rgba(237,243,250,0.88);padding:7px 10px;border-radius:10px;border:1px solid rgba(186,208,234,0.78);line-height:1.5;">
            「<b>${escHtml(getMaskDisplayTitle(localMask))}</b>」尚未在平台面具库中。请选择要替换掉的平台槽位：<br>
            <span style="color:#488261;font-weight:700;">※ 被替换的原平台面具会自动备份到「面具暂存处」，不会丢失。</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:1px;">
            ${rowsHtml}
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:2px;">
            <button type="button" class="cmh-pvp-btn" data-close>取消</button>
          </div>
        </div>
      `;
portal.appendChild(mask);let settled=false;const done=(val)=> {if(settled)return;settled=true;mask.remove();resolve(val);};mask.addEventListener('click',(e)=> {if(e.target===mask)done(null);});mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>done(null);});mask.querySelectorAll('[data-slot-idx]').forEach((btn)=> {btn.onclick=()=> {
const chosen=siteMasks[Number(btn.dataset.slotIdx)];done(chosen||null);};});});}
function openMaskDeleteConfirmModal(localMask,matchedSiteMask){const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.mask-del-mask')?.remove();const title=getMaskDisplayTitle(localMask);const mask=document.createElement('div');mask.className='cmh-pvp-mask mask-del-mask';mask.style.zIndex='2147483647';
mask.innerHTML=`
      <div class="cmh-pvp-dialog" style="width:min(410px,100%);">
        <div class="cmh-pvp-head">
          <span>删除面具 · ${escHtml(title)}</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        <div style="font-size:12px;color:#4C4340;line-height:1.6;">
          检测到面具「<b>${escHtml(title)}</b>」当前也存在于 <b>Mufy 平台面具槽位</b> 中，请选择删除方式：
        </div>
        <div style="font-size:11px;color:#A84355;background:rgba(255,235,238,0.88);padding:8px 10px;border-radius:10px;border:1px solid rgba(235,176,188,0.82);line-height:1.55;">
          <b>注意：</b>选择「同步删除平台面具」将会同时把该面具从 Mufy 网页端永久删除且<b>无法恢复</b>；如只想从脚本本地移除，请点「仅删本地」。
        </div>
        <div style="display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap;margin-top:4px;">
          <button type="button" class="cmh-pvp-btn" data-close>取消</button>
          <button type="button" class="cmh-pvp-btn" id="mdel-local-only">仅删本地</button>
          <button type="button" class="cmh-pvp-btn danger" id="mdel-both">同步删除平台面具</button>
        </div>
      </div>
    `;
portal.appendChild(mask);const removeLocalState=async()=> {pinListAnchor('data-mask-grp',getMaskGroupKey(localMask),false);state.maskLibrary=state.maskLibrary.filter((x)=>x.id!==localMask.id);for(const[rid,mid]of Object.entries(state.maskBindings)){if(mid===localMask.id)delete state.maskBindings[rid];}
await saveMaskDataNow();};mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>mask.remove();});mask.querySelector('#mdel-local-only').onclick=async()=> {mask.remove();await removeLocalState();showToast(`已从本地删除面具「${title}」（平台面具已保留）`,'ok');renderAll();};mask.querySelector('#mdel-both').onclick=async()=> {const btn=mask.querySelector('#mdel-both');
if(btn){btn.disabled=true;btn.textContent='删除中...';}
try{await deleteSiteMaskApi(matchedSiteMask.maskId);state.maskSiteCache=(state.maskSiteCache|| []).filter((sm)=>sm.maskId!==matchedSiteMask.maskId);state.maskLibrary.forEach((x)=> {if(x.sourceMaskId===matchedSiteMask.maskId){x.sourceMaskId='';x.lastSyncedHash='';}
});await removeLocalState();mask.remove();const tip=`已同步删除本地与平台面具「${title}」`;setStatus(tip,'ok');showToast(tip,'ok');renderAll();}catch(err){if(btn){btn.disabled=false;btn.textContent='同步删除平台面具';}
showPortalToast(`删除平台面具失败：${err?.message||err}`,3200,false);}
};}
async function applyLocalMaskToCharacter(localMask,options={}){if(!localMask||state.maskBusy)return false;scanStoredAuth();if(!authToken){if(!options.silent)showToast('未检测到登录凭证，请先确认已登录','err');return false;}
const chatCtx=getCurrentChatContextForMasks();const maskRealRoleId=isRealRoleId(localMask.roleId)?localMask.roleId:'';const optRoleId=isRealRoleId(options.roleId)?options.roleId:'';const targetRoleId=optRoleId||chatCtx.roleId||maskRealRoleId||'';const isTargetCurrentChat=Boolean(targetRoleId&&chatCtx.roleId&&targetRoleId===chatCtx.roleId);
const targetSessionId=isTargetCurrentChat?chatCtx.sessionId:'';const targetRole=targetRoleId?state.roles.find((r)=>r.id===targetRoleId):null;const targetRoleName=targetRole
?getRoleDisplayName(targetRole)
:(maskRealRoleId===targetRoleId&&localMask.roleName?localMask.roleName:(chatCtx.roleName||targetRoleId.slice(0,8)));const payload=assembleMaskPayload(localMask);const targetHash=computeMaskPayloadHash(payload);const targetLoose=computeMaskLooseHash(payload);const maskTitle=getMaskDisplayTitle(localMask);const isAuto=Boolean(options.isAuto);state.maskBusy=true;
syncBackgroundRunningUI();if(state.view==='masks')renderControls();try{if(!isAuto)setStatus(`正在核对平台面具库并应用「${maskTitle}」...`);const siteMasks=await fetchAllSiteMasks();let activeSiteMask=siteMasks.find((sm)=>computeMaskPayloadHash(sm)===targetHash||computeMaskLooseHash(sm)===targetLoose)||null;let actionLabel='直接切换';if(!activeSiteMask&&localMask.sourceMaskId){
const linkedSlot=siteMasks.find((sm)=>sm.maskId===localMask.sourceMaskId);if(linkedSlot&& (!localMask.lastSyncedHash||computeMaskPayloadHash(linkedSlot)===localMask.lastSyncedHash)){await updateSiteMaskApi(linkedSlot.maskId,payload);activeSiteMask={...linkedSlot,...payload};actionLabel='已同步更新并切换';}
}
if(!activeSiteMask){const canTryCreate=siteMasks.length<MAX_SITE_MASKS_FREE||hasActiveVipForMasks();let createdOk=false;if(canTryCreate){try{const created=await createSiteMaskApi(payload);const refreshed=await fetchAllSiteMasks();activeSiteMask=(created?.maskId&&refreshed.find((x)=>x.maskId===created.maskId))
||refreshed.find((x)=>computeMaskPayloadHash(x)===targetHash||computeMaskLooseHash(x)===targetLoose)
||created;if(activeSiteMask?.maskId){createdOk=true;actionLabel='已写入平台并切换';}
}catch(err){const msg=String(err?.message||err);if(!/上限|最多|limit|5|max|vip|会员|capacity|full/i.test(msg)){throw err;}
}
}
if(!createdOk){if(isAuto){showToast(`「${maskTitle}」不在平台库且槽位已满，请进人设面具手动选择替换`,'warn');return false;}
state.maskBusy=false;syncBackgroundRunningUI();const chosenSlot=await openMaskSlotReplaceModal(localMask,siteMasks);if(!chosenSlot){setStatus('已取消面具替换','info');return false;}
state.maskBusy=true;syncBackgroundRunningUI();setStatus(`正在备份「${chosenSlot.remark||chosenSlot.maskName||chosenSlot.maskId}」并写入「${maskTitle}」...`);backupSiteMaskIfMissing(chosenSlot);await updateSiteMaskApi(chosenSlot.maskId,payload);activeSiteMask={...chosenSlot,...payload};actionLabel='已替换槽位并切换';}
}
if(!activeSiteMask?.maskId){throw new Error('平台未返回有效的面具 ID');}
localMask.sourceMaskId=String(activeSiteMask.maskId);localMask.lastSyncedHash=targetHash;localMask.updatedAt=Date.now();let autoMovedTip='';if(targetRoleId){await bindCharacterMaskApi(targetRoleId,activeSiteMask.maskId);if(targetSessionId){try{await bindSessionMaskApi(targetSessionId,activeSiteMask.maskId);}catch(_){}
}
state.maskBindings[targetRoleId]=localMask.id;if(isTargetCurrentChat&&getMaskGroupKey(localMask)===MASK_GROUP_UNCLASSIFIED){localMask.roleId=targetRoleId;localMask.roleName=targetRoleName;state.maskExpandedGroups.clear();state.maskExpandedGroups.add(targetRoleId);autoMovedTip=`（已自动归入「${targetRoleName}」）`;}
}
await fetchAllSiteMasks().catch(()=> {});await saveMaskDataNow();const doneMsg=targetRoleId
?`${actionLabel}：已将「${maskTitle}」绑定至「${targetRoleName}」${autoMovedTip}`
:`${actionLabel}：「${maskTitle}」已同步到平台面具库`;setStatus(doneMsg,'ok');if(!isAuto)showToast(doneMsg,'ok');if(isTargetCurrentChat){if(isAuto){try{W.sessionStorage.setItem(`cmh_mask_autosw_${targetRoleId}`,targetHash);}catch(_){}
}
if(state.maskAutoRefreshAfterBind){if(!isAuto){showToast('更换完成，正在自动刷新页面使面具生效...','ok');setTimeout(()=>W.location.reload(),550);}
}else if(!isAuto){openMaskRefreshPromptModal(maskTitle,targetRoleName);}
}
return true;}catch(err){const tip=`应用面具失败：${err?.message||err}`;if(!isAuto){setStatus(tip,'err');showToast(tip,'err');}else{addDiagLog('warn',`自动切面具失败: ${maskTitle}`,err?.message||String(err));}
return false;}finally{state.maskBusy=false;syncBackgroundRunningUI();if(state.view==='masks')renderAll();}
}
let autoMaskSwitchTimer=0;function scheduleAutoMaskSwitchForCurrentChat(delayMs=900){clearTimeout(autoMaskSwitchTimer);if(!state.maskAutoSwitchOnEnter)return;autoMaskSwitchTimer=setTimeout(()=> {void tryAutoSwitchMaskOnEnter();},delayMs);}
async function tryAutoSwitchMaskOnEnter(){if(!state.maskAutoSwitchOnEnter||state.maskBusy)return;const ctx=getCurrentChatContextForMasks();if(!ctx.roleId)return;const boundMaskId=state.maskBindings[ctx.roleId];if(!boundMaskId)return;const localMask=state.maskLibrary.find((m)=>m.id===boundMaskId);if(!localMask)return;
const targetHash=computeMaskPayloadHash(assembleMaskPayload(localMask));const runKey=`${ctx.roleId}|${ctx.sessionId}|${localMask.id}|${targetHash}`;if(state.maskLastAutoKey===runKey)return;try{if(W.sessionStorage.getItem(`cmh_mask_autosw_${ctx.roleId}`)===targetHash){state.maskLastAutoKey=runKey;return;}
}catch(_){}
state.maskLastAutoKey=runKey;const ok=await applyLocalMaskToCharacter(localMask,{roleId:ctx.roleId,isAuto:true,silent:true});if(ok){showPortalToast(`已自动切换为绑定面具「${getMaskDisplayTitle(localMask)}」${state.maskAutoRefreshAfterBind?'':'（如需生效请刷新页面）'}`,3500,false);}
}
function exportMaskBackupJson(){const payload={schema:'cmh-mask-backup-v4',version:SCRIPT_VERSION,exportedAt:new Date().toISOString(),directives:state.maskDirectives,masks:state.maskLibrary,bindings:state.maskBindings,};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'});const dateStr=new Date().toISOString().slice(0,10);
downloadBlobFile(`角色卡小助手_人设面具备份_${dateStr}.json`,blob);acknowledgeBackupDot();const tip=`已导出 JSON 备份：${state.maskDirectives.length} 套通用指令、${state.maskLibrary.length} 个面具`;setStatus(tip,'ok');showToast(tip,'ok');}
function exportMasksWordDocx(mode='assembled'){if(!state.maskLibrary.length&& !state.maskDirectives.length){showToast('当前没有可导出的面具或通用指令','warn');return;}
const isAssembled=mode==='assembled';const bodyParas=[];const addDocTitle=(text)=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="0" w:after="70"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:b/><w:color w:val="1E3A8A"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addSubNote=(text)=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="20" w:after="140"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:color w:val="64748B"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addSectionHeading=(text,colorHex='1E3A8A',borderHex='BFDBFE')=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="240" w:after="80"/>`+
`<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="3" w:color="${borderHex}"/></w:pBdr></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:b/><w:color w:val="${colorHex}"/><w:sz w:val="25"/><w:szCs w:val="25"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addCardTitle=(text)=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="160" w:after="45"/>`+
`<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="2" w:color="DCE8F8"/></w:pBdr></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:b/><w:color w:val="1D4ED8"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`
);};const addFieldLabel=(label,inlineVal='')=> {bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="50" w:after="20"/><w:ind w:left="120"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:b/><w:color w:val="334155"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(label)}</w:t></w:r>`+
(inlineVal?`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/><w:color w:val="0F172A"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t xml:space="preserve">${xmlEsc(inlineVal)}</w:t></w:r>`:'')+
`</w:p>`
);};const addMultilineText=(text)=> {const clean=String(text??'').replace(/\r\n/g,'\n');const lines=clean.trim()?clean.split('\n'):['（空）'];for(const ln of lines){bodyParas.push(
`<w:p><w:pPr><w:spacing w:before="14" w:after="14"/><w:ind w:left="260"/></w:pPr>`+
`<w:r><w:rPr><w:rFonts w:ascii="Microsoft YaHei" w:hAnsi="Microsoft YaHei" w:eastAsia="Microsoft YaHei"/>`+
`<w:color w:val="${ln.trim()?'1E293B':'94A3B8'}"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr>`+
`<w:t xml:space="preserve">${xmlEsc(ln||' ')}</w:t></w:r></w:p>`
);}
};const nowStr=new Date().toLocaleString('zh-CN');const modeLabel=isAssembled?'拼接全局指令版':'仅设定版（通用指令库置顶）';addDocTitle(`人设面具完整文档（${modeLabel}）`);addSubNote(`导出时间：${nowStr}  ·  通用指令库 ${state.maskDirectives.length} 套  ·  面具 ${state.maskLibrary.length} 个`);if(!isAssembled&&state.maskDirectives.length){addSectionHeading(`通用指令库（共 ${state.maskDirectives.length} 套）`,'4338CA','C7D2FE');
state.maskDirectives.forEach((d,idx)=> {addCardTitle(`${idx+1}. ${d.name}`);addMultilineText(d.content);});}
const grpMap=new Map();for(const m of state.maskLibrary){const gKey=getMaskGroupKey(m);let gTitle='面具暂存处';if(isRealRoleId(gKey)){const hit=state.roles.find((r)=>r.id===gKey);gTitle=hit?getRoleDisplayName(hit):(m.roleName||`角色 ${gKey.slice(0,8)}`);}
if(!grpMap.has(gKey))grpMap.set(gKey,{key:gKey,title:gTitle,masks:[]});grpMap.get(gKey).masks.push(m);}
const sortedGroups=[...grpMap.values()].sort((a,b)=> {if(a.key===MASK_GROUP_UNCLASSIFIED)return-1;if(b.key===MASK_GROUP_UNCLASSIFIED)return 1;return a.title.localeCompare(b.title,'zh-CN');});for(const g of sortedGroups){addSectionHeading(`${g.title}（${g.masks.length} 个）`,'1E3A8A','BFDBFE');g.masks.forEach((m,idx)=> {const assembled=assembleMaskPayload(m);
const dirObj=m.directiveId?state.maskDirectives.find((d)=>d.id===m.directiveId):null;addCardTitle(`${idx+1}. ${getMaskDisplayTitle(m)}`);addFieldLabel('备注：',m.remark||'（空）');addFieldLabel('名称：',m.maskName||'（空）');addFieldLabel('性别：',m.gender||'（空）');if(isAssembled){addFieldLabel('我的描述（已拼接人设、记忆与全局指令）：');addMultilineText(assembled.description);}else{
addFieldLabel('我的描述 · Part 1 人设区域：');addMultilineText(m.userDesc);addFieldLabel('我的描述 · Part 2 记忆区域：');addMultilineText(assembleMaskMemoryBlock(m));if(m.memoryEndTag){addFieldLabel('结束标签（分界线）：',m.memoryEndTag);}
addFieldLabel('我的描述 · Part 3 搭配全局指令：',dirObj?`${dirObj.name}（${m.sepMode==='dash'?'---- 分割':'空行分隔'}）`:'不使用');}
addFieldLabel('我的喜好：');addMultilineText(m.favorite);addFieldLabel('指令：');addMultilineText(m.command);});}
const documentXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyParas.join('\n    ')}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>
  </w:body>
</w:document>`;
const zipFiles=[
{name:'[Content_Types].xml',
data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
},{name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,},{name:'word/document.xml',data:documentXml},{
name:'word/_rels/document.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`,},];const docxBlob=buildStoredZipBlob(zipFiles,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');const dateStr=new Date().toISOString().slice(0,10);
const suffix=isAssembled?'拼接指令版':'仅设定版';downloadBlobFile(`角色卡小助手_人设面具_${suffix}_${dateStr}.docx`,docxBlob);const tip=`已导出 Word（${modeLabel}）：共 ${state.maskLibrary.length} 个面具`;setStatus(tip,'ok');showToast(tip,'ok');}
function openMaskIoModal(){const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.mask-io-mask')?.remove();const mask=document.createElement('div');mask.className='cmh-pvp-mask mask-io-mask';mask.style.zIndex='2147483647';
mask.innerHTML=`
      <div class="cmh-pvp-dialog" style="width:min(420px,100%);">
        <div class="cmh-pvp-head">
          <span>面具导入 / 导出</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>

        <div class="cmh-mask-io-card">
          <div class="cmh-mask-io-title">1. 导出 JSON 备份（快速导入恢复）</div>
          <div class="cmh-mask-io-desc">完整备份通用指令库（${state.maskDirectives.length} 套）、全部分组面具（${state.maskLibrary.length} 个，含记忆区域与结束标签）与绑定关系，换设备可直接导入恢复。</div>
          <button type="button" class="cmh-pvp-btn primary" id="mio-exp-json" style="width:100%;">导出 JSON 备份</button>
        </div>

        <div class="cmh-mask-io-card">
          <div class="cmh-mask-io-title">2. 导出 Word 完整文档（.docx）</div>
          <div class="cmh-mask-io-desc">每份面具均完整导出「备注、名称、性别、我的描述（人设+记忆）、我的喜好、指令」，请选择导出方式：</div>
          <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:7px;">
            <button type="button" class="cmh-pvp-btn" id="mio-exp-word-assembled" style="font-size:11.5px;">拼接全局指令版</button>
            <button type="button" class="cmh-pvp-btn" id="mio-exp-word-split" style="font-size:11.5px;">仅设定版（指令置顶）</button>
          </div>
        </div>

        <div class="cmh-mask-io-card">
          <div class="cmh-mask-io-title">3. 导入 JSON 备份</div>
          <div class="cmh-mask-io-desc">支持合并导入（保留现有、自动去重）或覆盖恢复。</div>
          <button type="button" class="cmh-pvp-btn" id="mio-imp-json" style="width:100%;">选择 JSON 文件导入</button>
          <input type="file" id="mio-imp-file" accept=".json,application/json" style="display:none;">
        </div>
      </div>
    `;
portal.appendChild(mask);mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>mask.remove();});mask.querySelector('#mio-exp-json').onclick=()=> {mask.remove();exportMaskBackupJson();};mask.querySelector('#mio-exp-word-assembled').onclick=()=> {mask.remove();exportMasksWordDocx('assembled');
};mask.querySelector('#mio-exp-word-split').onclick=()=> {mask.remove();exportMasksWordDocx('split');};const fileInp=mask.querySelector('#mio-imp-file');mask.querySelector('#mio-imp-json').onclick=()=>fileInp?.click();fileInp?.addEventListener('change',()=> {const f=fileInp.files?.[0];if(f){mask.remove();void importMaskBackupJsonFile(f);}
fileInp.value='';});}
async function importMaskBackupJsonFile(file){if(!file)return;try{const text=await file.text();const parsed=JSON.parse(text);let inDirs=[];let inMasks=[];let inBinds={};if(Array.isArray(parsed)){inMasks=parsed.map((item)=>normalizeLocalMaskRecord({remark:item.remark||item.name||'',maskName:item.maskName||'',gender:item.gender||'',userDesc:item.userDesc??item.description??'',
...(Object.prototype.hasOwnProperty.call(item,'memoryHeader')?{memoryHeader:item.memoryHeader}:{}),memoryText:item.memoryText??'',memoryEndTag:item.memoryEndTag??'',favorite:typeof item.favorite==='string'?item.favorite:(item.favorite?JSON.stringify(item.favorite):''),command:typeof item.command==='string'?item.command:(item.command?JSON.stringify(item.command):''),
sourceMaskId:item.sourceMaskId||item.maskId||'',}));}else if(parsed&&typeof parsed==='object'){if(Array.isArray(parsed.directives)){inDirs=parsed.directives
.filter((d)=>d&&typeof d==='object'&& (d.name||d.content))
.map((d)=> ({id:String(d.id||makeMaskUid('dir')),name:String(d.name||'未命名指令').trim()||'未命名指令',content:String(d.content||''),updatedAt:Number(d.updatedAt||Date.now()),}));}
const rawMaskArr=Array.isArray(parsed.masks)?parsed.masks
:(Array.isArray(parsed.library)?parsed.library:(Array.isArray(parsed.items)?parsed.items:[]));inMasks=rawMaskArr.filter((m)=>m&&typeof m==='object').map((m)=>normalizeLocalMaskRecord({...m,userDesc:m.userDesc??m.description??'',...(Object.prototype.hasOwnProperty.call(m,'memoryHeader')?{memoryHeader:m.memoryHeader}:{}),memoryText:m.memoryText??'',
memoryEndTag:m.memoryEndTag??'',favorite:typeof m.favorite==='string'?m.favorite:(m.favorite?JSON.stringify(m.favorite):''),command:typeof m.command==='string'?m.command:(m.command?JSON.stringify(m.command):''),sourceMaskId:m.sourceMaskId||m.maskId||'',}));if(parsed.bindings&&typeof parsed.bindings==='object'&& !Array.isArray(parsed.bindings)){inBinds=parsed.bindings;}
}
if(!inDirs.length&& !inMasks.length){showToast('备份文件中未找到可识别的通用指令或面具数据','warn');return;}
const mergeMode=W.confirm(
`读取到 ${inDirs.length} 套通用指令、${inMasks.length} 个面具。\n\n`+
`点击「确定」：合并导入（保留现有，自动去重）\n`+
`点击「取消」：不合并，询问是否覆盖当前数据`
);if(mergeMode){const dirIdMap=new Map();let addedDirs=0;for(const d of inDirs){const dup=state.maskDirectives.find((x)=>x.id===d.id|| (x.name===d.name&&x.content===d.content));if(dup){dirIdMap.set(d.id,dup.id);}else{const newId=state.maskDirectives.some((x)=>x.id===d.id)?makeMaskUid('dir'):d.id;dirIdMap.set(d.id,newId);state.maskDirectives.push({...d,id:newId});addedDirs++ ;}
}
const maskIdMap=new Map();let addedMasks=0;for(const m of inMasks){if(m.directiveId&&dirIdMap.has(m.directiveId))m.directiveId=dirIdMap.get(m.directiveId);const mLoose=computeMaskLooseHash(assembleMaskPayload(m));const dup=state.maskLibrary.find((x)=>x.id===m.id||computeMaskLooseHash(assembleMaskPayload(x))===mLoose);if(dup){maskIdMap.set(m.id,dup.id);}else{
const newId=state.maskLibrary.some((x)=>x.id===m.id)?makeMaskUid('msk'):m.id;maskIdMap.set(m.id,newId);state.maskLibrary.push({...m,id:newId});addedMasks++ ;}
}
for(const[rid,mid]of Object.entries(inBinds)){if(isRealRoleId(rid)&&mid&& !state.maskBindings[rid]){state.maskBindings[rid]=maskIdMap.get(mid)||mid;}
}
maskDataLoaded=true;await saveMaskDataNow();const tip=`合并导入完成：新增 ${addedDirs} 套指令、${addedMasks} 个面具`;setStatus(tip,'ok');showToast(tip,'ok');}else{if(!W.confirm('是否改为「完全覆盖」当前账号的面具库与通用指令库？\n（注意：覆盖将清空现有本地面具）')){return;}
state.maskDirectives=inDirs;state.maskLibrary=inMasks;state.maskBindings=inBinds;maskDataLoaded=true;await saveMaskDataNow();const tip=`覆盖导入完成：共 ${inDirs.length} 套指令、${inMasks.length} 个面具`;setStatus(tip,'ok');showToast(tip,'ok');}
renderAll();}catch(err){setStatus(`导入面具备份失败：${err?.message||err}`,'err');showToast(`导入失败：${err?.message||err}`,'err');}
}
function openMaskAssembledPreviewModal(maskTitle='',assembledText=''){const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.mask-preview-mask')?.remove();const text=String(assembledText??'');const tok=estimateMaskTokens(text);const chars=text.length;const mask=document.createElement('div');mask.className='cmh-pvp-mask mask-preview-mask';
mask.style.zIndex='2147483647';
mask.innerHTML=`
      <div class="cmh-pvp-dialog cmh-preview-dialog">
        <div class="cmh-pvp-head">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;">拼装预览${maskTitle?` · ${escHtml(maskTitle)}`:''}</span>
          <div style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;">
            <span style="font-size:10.5px;color:#557CAB;font-weight:750;">约 ${tok} token · ${chars} 字</span>
            <button type="button" class="cmh-mf-act-btn" id="mprev-copy">复制全文</button>
            <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
          </div>
        </div>
        <div class="cmh-preview-scroll">
          <pre class="cmh-preview-pre">${escHtml(text||'（当前描述为空）')}</pre>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
          <button type="button" class="cmh-pvp-btn primary" data-close>关闭</button>
        </div>
      </div>
    `;
portal.appendChild(mask);mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>mask.remove();});mask.querySelector('#mprev-copy')?.addEventListener('click',()=> {if(!text.trim()){showPortalToast('当前拼装内容为空',1800,false);return;}
void copyToClipboard(text).then((ok)=>showPortalToast(ok?'已复制拼装全文':'复制失败',1800,false));});}
function openExpandedTextModal({title,initialValue='',placeholder='',maxLength=0,counterMode='token',tokenLimit=0,onApply}){const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.mask-expand-mask')?.remove();const mask=document.createElement('div');mask.className='cmh-pvp-mask mask-expand-mask';mask.style.zIndex='2147483647';
const initVal=String(initialValue??'');
mask.innerHTML=`
      <div class="cmh-pvp-dialog cmh-expand-dialog">
        <div class="cmh-pvp-head">
          <span>${escHtml(title||'放大编辑')}</span>
          <div style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;">
            <span id="mexp-counter" style="font-size:10.5px;color:#557CAB;font-weight:700;"></span>
            <button type="button" class="cmh-mf-act-btn" id="mexp-copy">复制</button>
            <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
          </div>
        </div>
        <textarea class="cmh-pvp-textarea cmh-expand-ta" id="mexp-ta" ${maxLength>0?`maxlength="${maxLength}"`:''} placeholder="${escHtml(placeholder)}">${escHtml(initVal)}</textarea>
        <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
          <button type="button" class="cmh-pvp-btn" data-close>取消</button>
          <button type="button" class="cmh-pvp-btn primary" id="mexp-apply">完成填回</button>
        </div>
      </div>
    `;
portal.appendChild(mask);const ta=mask.querySelector('#mexp-ta');const cntEl=mask.querySelector('#mexp-counter');const refreshCounter=()=> {if(maxLength>0&&ta.value.length>maxLength){ta.value=ta.value.slice(0,maxLength);}
if(counterMode==='char'&&maxLength>0){cntEl.textContent=`${ta.value.length} / ${maxLength} 字符`;cntEl.style.color=ta.value.length>=maxLength?'#C25567':'#677A8F';}else if(tokenLimit>0){const t=estimateMaskTokens(ta.value);cntEl.textContent=`约 ${t} / ${tokenLimit} token`;cntEl.style.color=t>tokenLimit?'#C25567':'#557CAB';}else{
cntEl.textContent=`约 ${estimateMaskTokens(ta.value)} token`;cntEl.style.color='#557CAB';}
};refreshCounter();ta.addEventListener('input',refreshCounter);setTimeout(()=> {ta.focus();try{ta.setSelectionRange(ta.value.length,ta.value.length);}catch(_){}
},30);const tryClose=()=> {if(ta.value!==initVal){if(!W.confirm('放大编辑框内的修改尚未填回，确定放弃吗？'))return;}
mask.remove();};mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=tryClose;});mask.querySelector('#mexp-copy').onclick=()=> {const val=String(ta.value||'');if(!val.trim()){showPortalToast('当前内容为空',1800,false);return;}
void copyToClipboard(val).then((ok)=>showPortalToast(ok?'已复制当前框内容':'复制失败',1800,false));};mask.querySelector('#mexp-apply').onclick=()=> {if(typeof onApply==='function')onApply(ta.value);mask.remove();};}
function openMaskDirectiveEditorModal(existingDir=null){const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.mask-dir-edit-mask')?.remove();const isEdit=Boolean(existingDir);const initName=String(existingDir?.name||'');const initContent=String(existingDir?.content||'');const mask=document.createElement('div');mask.className='cmh-pvp-mask mask-dir-edit-mask';
mask.style.zIndex='2147483647';
mask.innerHTML=`
      <div class="cmh-pvp-dialog">
        <div class="cmh-pvp-head">
          <span>${isEdit?'编辑通用指令':'新增通用指令（跨账号共享）'}</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        <div class="cmh-mask-form-scroll">
          <div class="cmh-mask-field">
            <label>指令套名（如：A套 · 3.1模型 / B套 · 4.0模型）</label>
            <input type="text" class="cmh-pvp-input" id="mdir-name" maxlength="40" placeholder="输入指令名称..." value="${escHtml(initName)}">
          </div>
          <div class="cmh-mask-field">
            <div class="cmh-mf-row-head">
              <label>指令正文</label>
              <div class="cmh-mf-row-acts">
                <span id="mdir-tok" style="font-size:10px;color:#557CAB;font-weight:700;">约 ${estimateMaskTokens(initContent)} token</span>
                <button type="button" class="cmh-mf-act-btn" id="mdir-copy">复制</button>
                <button type="button" class="cmh-mf-act-btn" id="mdir-expand">放大</button>
              </div>
            </div>
            <textarea class="cmh-pvp-textarea" id="mdir-content" rows="9" placeholder="粘贴你的固定通用指令...">${escHtml(initContent)}</textarea>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:2px;">
          <button type="button" class="cmh-pvp-btn" data-close>取消</button>
          <button type="button" class="cmh-pvp-btn primary" id="mdir-save">保存指令</button>
        </div>
      </div>
    `;
portal.appendChild(mask);const nameEl=mask.querySelector('#mdir-name');const contentEl=mask.querySelector('#mdir-content');const tokEl=mask.querySelector('#mdir-tok');const updateTok=()=> {tokEl.textContent=`约 ${estimateMaskTokens(contentEl.value)} token`;};contentEl.addEventListener('input',updateTok);setTimeout(()=>nameEl?.focus(),30);
mask.querySelector('#mdir-copy').onclick=()=> {if(!contentEl.value.trim()){showPortalToast('当前指令正文为空',1800,false);return;}
void copyToClipboard(contentEl.value).then((ok)=>showPortalToast(ok?'已复制指令正文':'复制失败',1800,false));};mask.querySelector('#mdir-expand').onclick=()=> {openExpandedTextModal({title:'放大编辑 · 通用指令正文',initialValue:contentEl.value,placeholder:'粘贴你的固定通用指令...',onApply:(val)=> {contentEl.value=val;updateTok();},});};const tryClose=()=> {
if(nameEl.value!==initName||contentEl.value!==initContent){if(!W.confirm('通用指令尚未保存，确定放弃修改并关闭吗？'))return;}
mask.remove();};mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=tryClose;});mask.querySelector('#mdir-save').onclick=async()=> {const name=String(nameEl.value||'').trim();const content=String(contentEl.value||'').trim();if(!name){showPortalToast('请填写指令套名',2400,false);nameEl.focus();return;}
if(!content){showPortalToast('请填写指令正文',2400,false);contentEl.focus();return;}
const linkedMasksBefore=isEdit
?state.maskLibrary
.filter((m)=>m.directiveId===existingDir.id&&m.sourceMaskId)
.map((m)=> ({mask:m,prevHash:m.lastSyncedHash||computeMaskPayloadHash(assembleMaskPayload(m))}))
:[];if(isEdit){existingDir.name=name;existingDir.content=content;existingDir.updatedAt=Date.now();}else{state.maskDirectives.push({id:makeMaskUid('dir'),name,content,updatedAt:Date.now(),});}
state.maskDirectivesOpen=true;maskDataLoaded=true;await saveMaskDataNow();mask.remove();let syncedCnt=0;if(linkedMasksBefore.length){for(const item of linkedMasksBefore){const r=await syncUpdatedLocalMaskToSiteIfPresent(item.mask,item.prevHash);if(r.synced&& !r.unchanged)syncedCnt++ ;}
}
const tip=isEdit
?`已更新指令「${name}」${syncedCnt?`（已自动同步更新 ${syncedCnt} 个网页面具）`:''}`
:`已新增指令「${name}」`;showToast(tip,'ok');renderAll();};}
function openMaskEditorModal(existingMask=null,defaultGroupKey='',defaultRoleName=''){const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.mask-edit-mask')?.remove();const isEdit=Boolean(existingMask);const chatCtx=getCurrentChatContextForMasks();let initRoleId='';if(isEdit){initRoleId=isRealRoleId(existingMask.roleId)?existingMask.roleId:'';
}else if(defaultGroupKey===MASK_GROUP_UNCLASSIFIED||defaultGroupKey===MASK_GROUP_GENERAL){initRoleId='';}else if(isRealRoleId(defaultGroupKey)){initRoleId=defaultGroupKey;}else{initRoleId=chatCtx.roleId||'';}
const allRoleOptions=buildMaskRoleOptions(true,initRoleId,isEdit?existingMask.roleName:defaultRoleName);const initOption=allRoleOptions.find((o)=>o.id===initRoleId)||allRoleOptions.find((o)=>o.id==='')||allRoleOptions[0];const initMemHeader=isEdit&&Object.prototype.hasOwnProperty.call(existingMask,'memoryHeader')
?String(existingMask.memoryHeader??'')
:DEFAULT_MASK_MEMORY_HEADER;const initMemBody=isEdit?String(existingMask.memoryText||''):'';const initMemEndTag=isEdit?String(existingMask.memoryEndTag||''):'';const mask=document.createElement('div');mask.className='cmh-pvp-mask mask-edit-mask';mask.style.zIndex='2147483647';const dirOptionsHtml=[
`<option value="">不使用</option>`,...state.maskDirectives.map((d)=>`<option value="${escHtml(d.id)}" ${existingMask?.directiveId===d.id?'selected':''}>${escHtml(d.name)}（约 ${estimateMaskTokens(d.content)} token）</option>`),].join('');const initFavLen=String(existingMask?.favorite||'').length;const initCmdTok=estimateMaskTokens(existingMask?.command||'');
mask.innerHTML=`
      <div class="cmh-pvp-dialog" style="width:min(550px,100%);">
        <div class="cmh-pvp-head">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;">${isEdit?`编辑面具 · ${escHtml(getMaskDisplayTitle(existingMask))}`:'新建面具'}</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        <div class="cmh-mask-form-scroll">
          <div class="cmh-mask-field">
            <label>归属角色</label>
            <div class="cmh-combo-wrap" id="me-role-combo">
              <input type="text" class="cmh-pvp-input cmh-combo-input" id="me-role-input" autocomplete="off" placeholder="默认当前对话，输入可搜索，下拉可选择..." value="${escHtml(initOption?(initOption.tag?`${initOption.label}（${initOption.tag}）`:initOption.label):'面具暂存处（预设·未分类）')}">
              <button type="button" class="cmh-combo-arrow" id="me-role-toggle" aria-label="展开列表">▾</button>
              <div class="cmh-combo-list" id="me-role-list" hidden></div>
            </div>
          </div>

          <div class="cmh-mask-field">
            <label>备注</label>
            <input type="text" class="cmh-pvp-input" id="me-remark" maxlength="2000" placeholder="请输入备注（最多2000个字符）" value="${escHtml(existingMask?.remark||'')}">
          </div>

          <div class="cmh-mask-grid-2">
            <div class="cmh-mask-field">
              <label>名称</label>
              <input type="text" class="cmh-pvp-input" id="me-name" placeholder="请输入面具名称" value="${escHtml(existingMask?.maskName||'')}">
              <div class="cmh-mask-err" id="me-name-err" hidden>名称不能为空</div>
            </div>
            <div class="cmh-mask-field">
              <label>性别</label>
              <input type="text" class="cmh-pvp-input" id="me-gender" maxlength="10" placeholder="请输入性别（最多10个字符）" value="${escHtml(existingMask?.gender||'')}">
              <div class="cmh-mask-err" id="me-gender-err" hidden>性别不能为空</div>
            </div>
          </div>

          <div class="cmh-mask-desc-box">
            <div class="cmh-mf-row-head" style="padding-bottom:4px;border-bottom:1px solid rgba(186,208,234,0.48);">
              <div style="display:inline-flex;align-items:center;gap:5px;min-width:0;">
                <label style="font-size:12px;font-weight:800;color:#3E3431;">我的描述</label>
                <span class="cmh-part-badge">三段式拼装</span>
              </div>
              <div class="cmh-mf-row-acts">
                <span id="me-assembled-tok" style="font-size:10px;color:#557CAB;font-weight:750;">拼装约 0 token</span>
                <button type="button" class="cmh-mf-act-btn" id="me-copy-desc-full" title="复制三段拼装后的完整描述">复制全文</button>
                <button type="button" class="cmh-mf-act-btn" id="me-preview-toggle">预览拼装</button>
              </div>
            </div>

            <div class="cmh-mask-field">
              <div class="cmh-mf-row-head">
                <label class="cmh-part-lbl"><span class="cmh-part-tag">Part 1</span><span>人设区域</span></label>
                <div class="cmh-mf-row-acts">
                  <span id="me-desc-tok" style="font-size:10px;color:#677A8F;">约 0 token</span>
                  <button type="button" class="cmh-mf-act-btn" id="me-copy-p1">复制</button>
                  <button type="button" class="cmh-mf-act-btn" id="me-expand-p1">放大</button>
                </div>
              </div>
              <textarea class="cmh-pvp-textarea" id="me-desc" rows="4" placeholder="请输入关于这个mask的描述（仅填写人设、补充设定、故事背景等）">${escHtml(existingMask?.userDesc||'')}</textarea>
            </div>

            <div class="cmh-mask-field">
              <div class="cmh-mf-row-head">
                <label class="cmh-part-lbl"><span class="cmh-part-tag is-mem">Part 2</span><span>记忆区域</span></label>
                <div class="cmh-mf-row-acts">
                  <span id="me-mem-tok" style="font-size:10px;color:#677A8F;">未填回忆(不写入)</span>
                  <button type="button" class="cmh-mf-act-btn" id="me-copy-p2">复制</button>
                  <button type="button" class="cmh-mf-act-btn" id="me-expand-p2">放大</button>
                </div>
              </div>

              <div class="cmh-mem-head-box is-locked" id="me-mem-head-box">
                <div class="cmh-mem-head-bar">
                  <span class="cmh-mem-head-title" id="me-mem-head-summary" title="锁定时仅缩略显示标题，实际写入平台会保留完整导语">${escHtml(getMemoryHeaderPreviewTitle(initMemHeader))}</span>
                  <div class="cmh-mf-row-acts">
                    <button type="button" class="cmh-mf-act-btn" id="me-mem-head-reset" ${initMemHeader.replace(/\r\n/g,'\n').trim()===DEFAULT_MASK_MEMORY_HEADER?'hidden':''}>恢复默认</button>
                    <button type="button" class="cmh-mf-act-btn" id="me-mem-head-unlock">解锁修改</button>
                  </div>
                </div>
                <textarea class="cmh-mem-head-ta" id="me-mem-head" rows="2" hidden placeholder="自定义回忆区域引导语（写入平台时附在回忆正文上方）">${escHtml(initMemHeader)}</textarea>
              </div>

              <textarea class="cmh-pvp-textarea" id="me-mem" rows="4" placeholder="在此记录前序剧情回忆，例如：\n* [回忆1]: ...（留空则写入平台时不拼接回忆区域）">${escHtml(initMemBody)}</textarea>

              <div class="cmh-mem-head-box is-locked" id="me-mem-end-box">
                <div class="cmh-mem-head-bar">
                  <span class="cmh-mem-head-title" id="me-mem-end-summary"></span>
                  <div class="cmh-mf-row-acts">
                    <button type="button" class="cmh-mf-act-btn" id="me-mem-end-clear" ${initMemEndTag?'':'hidden'}>清空</button>
                    <button type="button" class="cmh-mf-act-btn" id="me-mem-end-toggle">设置</button>
                  </div>
                </div>
                <input type="text" class="cmh-mem-end-inp" id="me-mem-end" hidden maxlength="80" placeholder="非必填，可以填分界线、结束标识等。" value="${escHtml(initMemEndTag)}">
              </div>
            </div>

            <div class="cmh-mask-field">
              <label class="cmh-part-lbl" style="line-height:1.45;flex-wrap:wrap;">
                <span class="cmh-part-tag is-dir">Part 3</span><span>选择全局指令</span><span style="color:#C25567;font-size:10px;font-weight:650;">（写入平台时自动拼接在「我的描述」下方）</span>
              </label>
              <div class="cmh-mask-dir-grid">
                <select class="cmh-pvp-select" id="me-dir-sel">${dirOptionsHtml}</select>
                <select class="cmh-pvp-select" id="me-sep-sel">
                  <option value="newline" ${(existingMask?.sepMode||'newline')==='newline'?'selected':''}>空行分隔</option>
                  <option value="dash" ${existingMask?.sepMode==='dash'?'selected':''}>---- 分割</option>
                </select>
              </div>
            </div>

          </div>

          <div class="cmh-mask-field">
            <div class="cmh-mf-row-head">
              <label>我的喜好</label>
              <div class="cmh-mf-row-acts">
                <span id="me-fav-cnt" style="font-size:10px;color:${initFavLen>=200?'#C25567':'#677A8F'};">${initFavLen} / 200 字符</span>
                <button type="button" class="cmh-mf-act-btn" id="me-copy-fav">复制</button>
                <button type="button" class="cmh-mf-act-btn" id="me-expand-fav">放大</button>
              </div>
            </div>
            <textarea class="cmh-pvp-textarea" id="me-fav" rows="2" maxlength="200" placeholder="请输入这个mask的喜好特征（最多200个字符）">${escHtml(existingMask?.favorite||'')}</textarea>
          </div>

          <div class="cmh-mask-field">
            <div class="cmh-mf-row-head">
              <label>指令</label>
              <div class="cmh-mf-row-acts">
                <span id="me-cmd-tok" style="font-size:10px;font-weight:700;color:${initCmdTok>1000?'#C25567':'#557CAB'};">约 ${initCmdTok} / 1000 token</span>
                <button type="button" class="cmh-mf-act-btn" id="me-copy-cmd">复制</button>
                <button type="button" class="cmh-mf-act-btn" id="me-expand-cmd">放大</button>
              </div>
            </div>
            <textarea class="cmh-pvp-textarea" id="me-cmd" rows="4" placeholder="请输入这个mask的指令（最多1000token）">${escHtml(existingMask?.command||'')}</textarea>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:2px;flex-wrap:wrap;">
          <div>
            ${isEdit?`<button type="button" class="cmh-pvp-btn" id="me-save-copy" style="font-size:11px;">另存为副本</button>`:''}
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="cmh-pvp-btn" data-close>取消</button>
            <button type="button" class="cmh-pvp-btn primary" id="me-save">${isEdit?'保存修改':'保存面具'}</button>
          </div>
        </div>
      </div>
    `;
portal.appendChild(mask);const roleComboEl=mask.querySelector('#me-role-combo');const roleInputEl=mask.querySelector('#me-role-input');const roleToggleBtn=mask.querySelector('#me-role-toggle');const roleListEl=mask.querySelector('#me-role-list');const remarkEl=mask.querySelector('#me-remark');const nameEl=mask.querySelector('#me-name');
const nameErrEl=mask.querySelector('#me-name-err');const genderEl=mask.querySelector('#me-gender');const genderErrEl=mask.querySelector('#me-gender-err');const descEl=mask.querySelector('#me-desc');const memHeadBoxEl=mask.querySelector('#me-mem-head-box');const memHeadSummaryEl=mask.querySelector('#me-mem-head-summary');const memHeadEl=mask.querySelector('#me-mem-head');
const memHeadUnlockBtn=mask.querySelector('#me-mem-head-unlock');const memHeadResetBtn=mask.querySelector('#me-mem-head-reset');const memEl=mask.querySelector('#me-mem');const memEndBoxEl=mask.querySelector('#me-mem-end-box');const memEndSummaryEl=mask.querySelector('#me-mem-end-summary');const memEndEl=mask.querySelector('#me-mem-end');
const memEndToggleBtn=mask.querySelector('#me-mem-end-toggle');const memEndClearBtn=mask.querySelector('#me-mem-end-clear');const dirSelEl=mask.querySelector('#me-dir-sel');const sepSelEl=mask.querySelector('#me-sep-sel');const favEl=mask.querySelector('#me-fav');const cmdEl=mask.querySelector('#me-cmd');const descTokEl=mask.querySelector('#me-desc-tok');
const memTokEl=mask.querySelector('#me-mem-tok');const assembledTokEl=mask.querySelector('#me-assembled-tok');const favCntEl=mask.querySelector('#me-fav-cnt');const cmdTokEl=mask.querySelector('#me-cmd-tok');let selectedRoleId=initRoleId;let selectedRoleLabel=initOption?(initOption.tag?`${initOption.label}（${initOption.tag}）`:initOption.label):'面具暂存处（预设·未分类）';
let selectedRoleCleanName=initOption&&isRealRoleId(initOption.id)?initOption.label:'';let comboOpen=false;let memHeadLocked=true;let memEndLocked=true;const getFormSnap=()=>JSON.stringify([
selectedRoleId,remarkEl.value,nameEl.value,genderEl.value,descEl.value,memHeadEl.value,memEl.value,memEndEl.value,dirSelEl.value,sepSelEl.value,favEl.value,cmdEl.value,]);const initialSnap=getFormSnap();const syncMemHeadLockUI=()=> {memHeadBoxEl.classList.toggle('is-locked',memHeadLocked);memHeadEl.hidden=memHeadLocked;memHeadUnlockBtn.textContent=memHeadLocked?'解锁修改':'锁定收起';
memHeadSummaryEl.textContent=memHeadLocked
?`导语（已锁定）：${getMemoryHeaderPreviewTitle(memHeadEl.value)}`
:'编辑回忆导语（写入平台保留完整内容）';memHeadResetBtn.hidden=memHeadEl.value.replace(/\r\n/g,'\n').trim()===DEFAULT_MASK_MEMORY_HEADER;};syncMemHeadLockUI();memHeadUnlockBtn.onclick=()=> {memHeadLocked=!memHeadLocked;syncMemHeadLockUI();if(!memHeadLocked)memHeadEl.focus();};memHeadResetBtn.onclick=()=> {memHeadEl.value=DEFAULT_MASK_MEMORY_HEADER;syncMemHeadLockUI();refreshCounters();};
const syncMemEndLockUI=()=> {const val=String(memEndEl.value||'').trim();memEndBoxEl.classList.toggle('is-locked',memEndLocked);memEndEl.hidden=memEndLocked;memEndClearBtn.hidden=!val;if(memEndLocked){memEndSummaryEl.textContent=val
?`底部结束标识：${val}`
:'底部结束标识：未设置';memEndToggleBtn.textContent='设置';}else{memEndSummaryEl.textContent='底部结束标签（自动写入回忆会插在此标签前）';memEndToggleBtn.textContent='确认';}
};syncMemEndLockUI();memEndToggleBtn.onclick=()=> {memEndLocked=!memEndLocked;syncMemEndLockUI();if(!memEndLocked)memEndEl.focus();};memEndEl.addEventListener('keydown',(e)=> {if(e.key==='Enter'){e.preventDefault();memEndLocked=true;syncMemEndLockUI();}
});memEndClearBtn.onclick=()=> {memEndEl.value='';memEndLocked=true;syncMemEndLockUI();refreshCounters();};const renderComboList=(filterText='')=> {const q=String(filterText||'').trim().toLocaleLowerCase('zh-CN');const matched=allRoleOptions.filter((o)=> !q||`${o.label} ${o.tag} ${o.id}`.toLocaleLowerCase('zh-CN').includes(q));if(!matched.length){
roleListEl.innerHTML=`<div class="cmh-combo-empty">无匹配角色</div>`;return;}
roleListEl.innerHTML=matched.map((o)=> {const isSel=o.id===selectedRoleId;
return`
          <button type="button" class="cmh-combo-item ${isSel?'is-selected':''}" data-cid="${escHtml(o.id)}" data-clabel="${escHtml(o.label)}" data-ctag="${escHtml(o.tag)}">
            <span class="cmh-combo-item-name">${escHtml(o.label)}</span>
            ${o.tag?`<span class="cmh-combo-item-tag">${escHtml(o.tag)}</span>`:''}
          </button>
        `;
}).join('');roleListEl.querySelectorAll('.cmh-combo-item').forEach((btn)=> {btn.onmousedown=(ev)=>ev.preventDefault();btn.onclick=()=> {selectedRoleId=btn.dataset.cid||'';const lbl=btn.dataset.clabel||'';const tag=btn.dataset.ctag||'';selectedRoleLabel=tag?`${lbl}（${tag}）`:lbl;selectedRoleCleanName=isRealRoleId(selectedRoleId)?lbl:'';roleInputEl.value=selectedRoleLabel;
closeCombo();};});};const openCombo=(showAll=false)=> {comboOpen=true;renderComboList(showAll?'':roleInputEl.value);roleListEl.hidden=false;};const closeCombo=()=> {comboOpen=false;roleListEl.hidden=true;roleInputEl.value=selectedRoleLabel;};roleInputEl.addEventListener('focus',()=> {roleInputEl.select();openCombo(true);});roleInputEl.addEventListener('input',()=> {
openCombo(false);});roleToggleBtn.addEventListener('mousedown',(e)=>e.preventDefault());roleToggleBtn.addEventListener('click',()=> {if(comboOpen)closeCombo();else{roleInputEl.focus();openCombo(true);}
});mask.addEventListener('pointerdown',(e)=> {if(comboOpen&& !roleComboEl.contains(e.target))closeCombo();});const getCurrentMemoryDraftObj=()=> ({memoryHeader:memHeadEl.value,memoryText:memEl.value,memoryEndTag:memEndEl.value,});const getAssembledDescText=()=>assembleMaskPayload({userDesc:descEl.value,memoryHeader:memHeadEl.value,memoryText:memEl.value,
memoryEndTag:memEndEl.value,directiveId:dirSelEl.value,sepMode:sepSelEl.value,}).description;const refreshCounters=()=> {if(favEl.value.length>200)favEl.value=favEl.value.slice(0,200);if(genderEl.value.length>10)genderEl.value=genderEl.value.slice(0,10);descTokEl.textContent=`约 ${estimateMaskTokens(descEl.value)} token`;
const memBlock=assembleMaskMemoryBlock(getCurrentMemoryDraftObj());if(memBlock){memTokEl.textContent=`约 ${estimateMaskTokens(memBlock)} token`;memTokEl.style.color='#488261';}else{memTokEl.textContent='未填回忆(不写入)';memTokEl.style.color='#8A96A6';}
const fullDesc=getAssembledDescText();assembledTokEl.textContent=`拼装约 ${estimateMaskTokens(fullDesc)} token`;const fLen=favEl.value.length;favCntEl.textContent=`${fLen} / 200 字符`;favCntEl.style.color=fLen>=200?'#C25567':'#677A8F';const cTok=estimateMaskTokens(cmdEl.value);cmdTokEl.textContent=`约 ${cTok} / 1000 token`;cmdTokEl.style.color=cTok>1000?'#C25567':'#557CAB';};
refreshCounters();nameEl.addEventListener('input',()=> {if(String(nameEl.value||'').trim())nameErrEl.hidden=true;});genderEl.addEventListener('input',()=> {if(genderEl.value.length>10)genderEl.value=genderEl.value.slice(0,10);if(String(genderEl.value||'').trim())genderErrEl.hidden=true;});memHeadEl.addEventListener('input',()=> {syncMemHeadLockUI();refreshCounters();});
memEndEl.addEventListener('input',()=> {syncMemEndLockUI();refreshCounters();});[descEl,memEl,favEl,cmdEl].forEach((el)=>el.addEventListener('input',refreshCounters));[dirSelEl,sepSelEl].forEach((el)=>el.addEventListener('change',refreshCounters));mask.querySelector('#me-preview-toggle').onclick=()=> {const titleHint=String(remarkEl.value||nameEl.value||'').trim();
openMaskAssembledPreviewModal(titleHint,getAssembledDescText());};const doCopyField=(text,label)=> {const val=String(text||'');if(!val.trim()){showPortalToast(`「${label}」暂无内容可复制`,1800,false);return;}
void copyToClipboard(val).then((ok)=>showPortalToast(ok?`已复制「${label}」`:'复制失败',1800,false));};mask.querySelector('#me-copy-desc-full').onclick=()=>doCopyField(getAssembledDescText(),'我的描述（拼装全文）');mask.querySelector('#me-copy-p1').onclick=()=>doCopyField(descEl.value,'Part 1 人设区域');
mask.querySelector('#me-copy-p2').onclick=()=>doCopyField(assembleMaskMemoryBlock(getCurrentMemoryDraftObj()),'Part 2 记忆区域');mask.querySelector('#me-copy-fav').onclick=()=>doCopyField(favEl.value,'我的喜好');mask.querySelector('#me-copy-cmd').onclick=()=>doCopyField(cmdEl.value,'指令');mask.querySelector('#me-expand-p1').onclick=()=> {openExpandedTextModal({
title:'放大编辑 · Part 1 人设区域',initialValue:descEl.value,placeholder:'请输入关于这个mask的描述（仅填写人设、补充设定、故事背景等）',onApply:(val)=> {descEl.value=val;refreshCounters();},});};mask.querySelector('#me-expand-p2').onclick=()=> {openExpandedTextModal({title:'放大编辑 · Part 2 记忆区域（正文）',initialValue:memEl.value,placeholder:'按时间顺序记录已发生的前序剧情回忆，例如：\n* [回忆1]: ...',
onApply:(val)=> {memEl.value=val;refreshCounters();},});};mask.querySelector('#me-expand-fav').onclick=()=> {openExpandedTextModal({title:'放大编辑 · 我的喜好',initialValue:favEl.value,placeholder:'请输入这个mask的喜好特征（最多200个字符）',maxLength:200,counterMode:'char',onApply:(val)=> {favEl.value=val.slice(0,200);refreshCounters();},});};mask.querySelector('#me-expand-cmd').onclick=()=> {
openExpandedTextModal({title:'放大编辑 · 指令',initialValue:cmdEl.value,placeholder:'请输入这个mask的指令（最多1000token）',tokenLimit:1000,onApply:(val)=> {cmdEl.value=val;refreshCounters();},});};const tryCloseEditor=()=> {if(getFormSnap()!==initialSnap){if(!W.confirm('当前内容尚未保存，确定放弃修改并关闭吗？'))return;}
mask.remove();};const collectAndSave=async(asCopy=false)=> {const remark=String(remarkEl.value||'').trim().slice(0,2000);const maskName=String(nameEl.value||'').trim();const gender=String(genderEl.value||'').trim().slice(0,10);const favText=String(favEl.value||'').slice(0,200);let hasErr=false;if(!maskName){nameErrEl.hidden=false;hasErr=true;}else{nameErrEl.hidden=true;}
if(!gender){genderErrEl.hidden=false;hasErr=true;}else{genderErrEl.hidden=true;}
if(hasErr){if(!maskName)nameEl.focus();else genderEl.focus();showPortalToast(!maskName?'名称不能为空':'性别不能为空',2200,false);return;}
const rid=isRealRoleId(selectedRoleId)?selectedRoleId:'';const hitRole=rid?state.roles.find((r)=>r.id===rid):null;const rname=rid
?(hitRole?getRoleDisplayName(hitRole):selectedRoleCleanName)
:'';const memHeaderClean=String(memHeadEl.value||'').replace(/\r\n/g,'\n').trim();const memBodyClean=String(memEl.value||'').replace(/\r\n/g,'\n').trim();const memEndTagClean=String(memEndEl.value||'').replace(/\r\n/g,'\n').trim();const prevSyncedHash=(isEdit&& !asCopy)
?(existingMask.lastSyncedHash||computeMaskPayloadHash(assembleMaskPayload(existingMask)))
:'';const fields={roleId:rid,roleName:rname,remark,maskName,gender,userDesc:String(descEl.value||''),memoryHeader:memHeaderClean,memoryText:memBodyClean,memoryEndTag:memEndTagClean,directiveId:String(dirSelEl.value||'').trim(),sepMode:sepSelEl.value==='dash'?'dash':'newline',favorite:favText,command:String(cmdEl.value||''),updatedAt:Date.now(),};if(isEdit&& !asCopy){
Object.assign(existingMask,fields);}else{const created=normalizeLocalMaskRecord({id:makeMaskUid('msk'),sourceMaskId:'',lastSyncedHash:'',...fields,});state.maskLibrary.unshift(created);}
const grpKey=rid||MASK_GROUP_UNCLASSIFIED;state.maskExpandedGroups.clear();state.maskExpandedGroups.add(grpKey);maskDataLoaded=true;await saveMaskDataNow();mask.remove();const dispTitle=fields.remark||fields.maskName;if(isEdit&& !asCopy&&existingMask.sourceMaskId){setStatus(`已保存「${dispTitle}」，正在自动同步网页面具...`);renderAll();
const syncRes=await syncUpdatedLocalMaskToSiteIfPresent(existingMask,prevSyncedHash);if(syncRes.synced){const tip=syncRes.unchanged
?`已保存「${dispTitle}」（网页面具内容已最新）`
:`已保存「${dispTitle}」并自动同步更新网页面具`;setStatus(tip,'ok');showToast(tip,'ok');}else if(syncRes.reason==='error'){const tip=`已保存「${dispTitle}」到本地（网页自动同步失败：${syncRes.message}）`;setStatus(tip,'warn');showToast(tip,'warn');}else{const tip=`已保存「${dispTitle}」到本地（当前不在平台槽位，点「应用并绑定」可写入）`;setStatus(tip,'ok');showToast(tip,'ok');}
renderAll();}else{showToast(isEdit&& !asCopy?`已保存「${dispTitle}」`:`已新建面具「${dispTitle}」`,'ok');renderAll();}
};mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=tryCloseEditor;});mask.querySelector('#me-save').onclick=()=>void collectAndSave(false);mask.querySelector('#me-save-copy')?.addEventListener('click',()=>void collectAndSave(true));}
function renderMasksView(){const q=String(state.maskSearchQuery||'').trim().toLocaleLowerCase('zh-CN');const chatCtx=getCurrentChatContextForMasks();const assignRoleOpts=buildMaskRoleOptions(false);const filteredDirs=state.maskDirectives.filter((d)=> !q||`${d.name} ${d.content}`.toLocaleLowerCase('zh-CN').includes(q));
const isDirsOpen=state.maskDirectivesOpen||Boolean(q&&filteredDirs.length);const dirBodyHtml=isDirsOpen
?(filteredDirs.length
?filteredDirs.map((d)=> {const snippet=String(d.content||'').replace(/\s+/g,' ').trim().slice(0,78)||'（空）';const usedCount=state.maskLibrary.filter((m)=>m.directiveId===d.id).length;
return`
              <div class="cmh-mask-dir-item" data-mask-card="dir:${escHtml(d.id)}">
                <div class="cmh-mask-dir-top">
                  <span class="cmh-mask-dir-name">${escHtml(d.name)}</span>
                  <div style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                    <span class="cmh-pill vis-public">约 ${estimateMaskTokens(d.content)} tok</span>
                    ${usedCount?`<span class="cmh-pill active">${usedCount} 面具在用</span>`:''}
                  </div>
                </div>
                <div class="cmh-mask-snippet">${escHtml(snippet)}</div>
                <div class="cmh-card-footer" style="margin-top:4px;padding-top:4px;">
                  <button type="button" class="cmh-jump-link secondary" data-mdir-edit="${escHtml(d.id)}">${ico('edit')}<span>编辑</span></button>
                  <button type="button" class="cmh-jump-link secondary" data-mdir-copy="${escHtml(d.id)}">复制</button>
                  <button type="button" class="cmh-jump-link fm-remove-btn" data-mdir-del="${escHtml(d.id)}" style="margin-left:auto;">删除</button>
                </div>
              </div>
            `;
}).join('')
:`<div class="cmh-tip-text" style="padding:6px 4px;text-align:center;">暂无内容，点击右上角「+ 新增指令」添加。</div>`)
:'';
const directivesSectionHtml=`
      <div class="cmh-mask-group is-dir-box ${isDirsOpen?'is-open':''}" data-mask-grp="__directives__">
        <div class="cmh-mask-grp-head" data-mask-grp-toggle="__directives__">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
            <span class="cmh-mask-chevron">${isDirsOpen?'▾':'▸'}</span>
            <span class="cmh-mask-grp-title">通用指令库</span>
            <span class="cmh-pill vis-link">跨账号共享 · ${state.maskDirectives.length} 套</span>
          </div>
          <button type="button" class="cmh-fw-btn fav-act" id="msk-add-dir" title="新增一套可复用的通用指令">${ico('plus')}<span>新增指令</span></button>
        </div>
        ${isDirsOpen?`<div class="cmh-mask-grp-body">${dirBodyHtml}</div>`:''}
      </div>
    `;
const groupMap=new Map();const ensureGroup=(key,roleId,roleName)=> {if(!groupMap.has(key)){groupMap.set(key,{key,roleId,roleName,isCurrentChat:Boolean(chatCtx.roleId&&key===chatCtx.roleId),isStaging:key===MASK_GROUP_UNCLASSIFIED,masks:[],});}
return groupMap.get(key);};if(!q){ensureGroup(MASK_GROUP_UNCLASSIFIED,'','面具暂存处');if(chatCtx.roleId){ensureGroup(chatCtx.roleId,chatCtx.roleId,chatCtx.roleName);}
}
for(const m of state.maskLibrary){const key=getMaskGroupKey(m);let rName='面具暂存处';if(isRealRoleId(key)){const roleHit=state.roles.find((r)=>r.id===key);rName=roleHit?getRoleDisplayName(roleHit):(m.roleName||`角色 ${key.slice(0,8)}`);}
const dirObj=m.directiveId?state.maskDirectives.find((d)=>d.id===m.directiveId):null;if(q){const hay=`${rName} ${m.roleId} ${m.remark} ${m.maskName} ${m.gender} ${m.userDesc} ${m.memoryText||''} ${m.favorite} ${m.command} ${dirObj?.name||''}`.toLocaleLowerCase('zh-CN');if(!q.split(/\s+/).filter(Boolean).every((t)=>hay.includes(t)))continue;}
ensureGroup(key,key===MASK_GROUP_UNCLASSIFIED?'':key,rName).masks.push(m);}
const groups=[...groupMap.values()];groups.sort((a,b)=> {if(a.isStaging!==b.isStaging)return a.isStaging?-1:1;if(a.isCurrentChat!==b.isCurrentChat)return a.isCurrentChat?-1:1;const aBound=isRealRoleId(a.roleId)&&state.maskBindings[a.roleId]?1:0;const bBound=isRealRoleId(b.roleId)&&state.maskBindings[b.roleId]?1:0;if(aBound!==bBound)return bBound-aBound;
if(b.masks.length!==a.masks.length)return b.masks.length-a.masks.length;return a.roleName.localeCompare(b.roleName,'zh-CN');});const groupsHtml=groups.length
?groups.map((g)=> {const isOpen=state.maskExpandedGroups.has(g.key)||Boolean(q);const boundMaskId=isRealRoleId(g.roleId)?state.maskBindings[g.roleId]:'';const sortedMasks=[...g.masks].sort((a,b)=> {const aActive=(isRealRoleId(g.roleId)&&boundMaskId===a.id)|| (chatCtx.roleId&&state.maskBindings[chatCtx.roleId]===a.id)?1:0;
const bActive=(isRealRoleId(g.roleId)&&boundMaskId===b.id)|| (chatCtx.roleId&&state.maskBindings[chatCtx.roleId]===b.id)?1:0;if(aActive!==bActive)return bActive-aActive;return Number(b.updatedAt||0)-Number(a.updatedAt||0);});const cardsHtml=isOpen
?(sortedMasks.length
?sortedMasks.map((m)=> {const title=getMaskDisplayTitle(m);const matchedSite=findMatchedSiteMaskForLocal(m);const inSiteNow=Boolean(matchedSite);const hasMem=hasMeaningfulMaskMemory(m);const isBoundForGroup=Boolean(isRealRoleId(g.roleId)&&boundMaskId===m.id);const isBoundForChat=Boolean(chatCtx.roleId&&state.maskBindings[chatCtx.roleId]===m.id);
const isActiveMask=isBoundForGroup||isBoundForChat;const descSnip=String(m.userDesc||'').replace(/\s+/g,' ').trim().slice(0,78);const dirSelOpts=[
`<option value="">不使用</option>`,...state.maskDirectives.map((d)=>`<option value="${escHtml(d.id)}" ${m.directiveId===d.id?'selected':''}>${escHtml(d.name)}</option>`),].join('');const applyBtnLabel=(chatCtx.roleId||isRealRoleId(m.roleId))
?'应用并绑定'
:'写入平台';const middleControlHtml=g.isStaging
?`
                      <div class="cmh-mask-dir-row">
                        <span class="cmh-mask-dir-lbl">归属角色</span>
                        <div class="cmh-combo-wrap is-inline" data-msk-assign-wrap="${escHtml(m.id)}">
                          <input type="text" class="cmh-input cmh-combo-inline-input" data-msk-assign-input="${escHtml(m.id)}" autocomplete="off" placeholder="选择或搜索角色归类...">
                          <button type="button" class="cmh-combo-arrow is-sm" data-msk-assign-toggle="${escHtml(m.id)}" aria-label="展开角色列表">▾</button>
                          <div class="cmh-combo-list is-sm" data-msk-assign-list="${escHtml(m.id)}" hidden></div>
                        </div>
                      </div>
                    `
:`
                      <div class="cmh-mask-dir-row">
                        <span class="cmh-mask-dir-lbl">通用指令</span>
                        <select class="cmh-select cmh-mask-inline-sel" data-msk-dir-sel="${escHtml(m.id)}" title="快速切换该面具搭配的通用指令">${dirSelOpts}</select>
                      </div>
                    `;
return`
                    <div class="cmh-mask-card ${isActiveMask?'is-bound':''}" data-mask-card="${escHtml(m.id)}">
                      <div class="cmh-mask-card-top">
                        <span class="cmh-mask-card-title" title="${escHtml(title)}">${escHtml(title)}</span>
                        <div style="display:inline-flex;align-items:center;gap:3px;flex:0 0 auto;flex-wrap:wrap;justify-content:flex-end;">
                          ${m.maskName&&m.maskName!==title?`<span class="cmh-pill unknown">名称:${escHtml(m.maskName)}</span>`:''}
                          ${m.gender?`<span class="cmh-pill vis-private">${escHtml(m.gender)}</span>`:''}
                          ${hasMem?`<span class="cmh-pill vis-link">含记忆</span>`:''}
                          ${isActiveMask?`<span class="cmh-pill active">使用中 · 已绑定</span>`:''}
                          ${inSiteNow?`<span class="cmh-pill vis-public">平台已有</span>`:''}
                        </div>
                      </div>
                      ${middleControlHtml}
                      <div class="cmh-mask-snippet"><b>我的描述：</b>${escHtml(descSnip||'（暂未填写人设描述）')}</div>
                      <div class="cmh-card-footer" style="margin-top:5px;padding-top:5px;">
                        <button type="button" class="cmh-jump-link" data-msk-apply="${escHtml(m.id)}" ${state.maskBusy?'disabled':''}>${ico('bolt')}<span>${applyBtnLabel}</span></button>
                        <button type="button" class="cmh-jump-link secondary" data-msk-edit="${escHtml(m.id)}">${ico('edit')}<span>编辑</span></button>
                        <button type="button" class="cmh-jump-link secondary" data-msk-clone="${escHtml(m.id)}" title="复制一份副本到「面具暂存处」（自动清空记忆区域，方便改给其他角色使用）">复制</button>
                        <button type="button" class="cmh-jump-link fm-remove-btn" data-msk-del="${escHtml(m.id)}" style="margin-left:auto;">删除</button>
                      </div>
                    </div>
                  `;
}).join('')
:`<div class="cmh-tip-text" style="padding:6px 4px;text-align:center;">${g.isStaging?'暂存处为空。点上方「存入面具库」扫入平台面具，或点任意面具卡上的「复制」克隆副本到这里。':'该角色下还没有面具，点右上角「+ 新建」为TA创建专属面具。'}</div>`)
:'';
return`
            <div class="cmh-mask-group ${g.isCurrentChat?'is-current-chat':''} ${isOpen?'is-open':''}" data-mask-grp="${escHtml(g.key)}">
              <div class="cmh-mask-grp-head" data-mask-grp-toggle="${escHtml(g.key)}">
                <div style="display:flex;align-items:center;gap:5px;min-width:0;flex:1;">
                  <span class="cmh-mask-chevron">${isOpen?'▾':'▸'}</span>
                  <span class="cmh-mask-grp-title" title="${escHtml(g.roleName)}">${escHtml(g.roleName)}</span>
                  ${g.isStaging?'<span class="cmh-pill vis-link">预设·未分类</span>':''}
                  ${g.isCurrentChat?'<span class="cmh-pill active">当前对话</span>':''}
                  ${boundMaskId?'<span class="cmh-pill vis-public">已绑</span>':''}
                </div>
                <div style="display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;">
                  <span class="cmh-fw-count">${g.masks.length} 个</span>
                  <button type="button" class="cmh-fw-btn" data-msk-new-for="${escHtml(g.key)}" data-msk-new-name="${escHtml(g.isStaging?'':g.roleName)}" title="在此分组新建面具">${ico('plus')}<span>新建</span></button>
                </div>
              </div>
              ${isOpen?`<div class="cmh-mask-grp-body">${cardsHtml}</div>`:''}
            </div>
          `;
}).join('')
:`<div class="cmh-empty">${q?'没有匹配的面具或角色。':'面具库为空。<br>可先点击上方「存入面具库」把平台现有面具备份进来，或点击「新建面具」。'}</div>`;listEl.innerHTML=directivesSectionHtml+groupsHtml;listEl.querySelector('#msk-add-dir')?.addEventListener('click',(e)=> {e.stopPropagation();openMaskDirectiveEditorModal(null);});listEl.querySelectorAll('[data-mask-grp-toggle]').forEach((head)=> {head.onclick=(e)=> {
if(e.target.closest('button'))return;const key=head.dataset.maskGrpToggle;pinListAnchor('data-mask-grp',key,false);if(key==='__directives__'){state.maskDirectivesOpen=!state.maskDirectivesOpen;}else{const wasOpen=state.maskExpandedGroups.has(key);state.maskExpandedGroups.clear();if(!wasOpen)state.maskExpandedGroups.add(key);}
renderMainList();};});listEl.querySelectorAll('[data-msk-new-for]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();openMaskEditorModal(null,btn.dataset.mskNewFor||'',btn.dataset.mskNewName||'');};});listEl.querySelectorAll('[data-msk-assign-wrap]').forEach((wrap)=> {const mid=wrap.dataset.mskAssignWrap;const inp=wrap.querySelector('[data-msk-assign-input]');
const tog=wrap.querySelector('[data-msk-assign-toggle]');const lst=wrap.querySelector('[data-msk-assign-list]');if(!inp|| !lst)return;let isOpen=false;const renderAssignList=(filterText='')=> {const fq=String(filterText||'').trim().toLocaleLowerCase('zh-CN');const matched=assignRoleOpts.filter((o)=> !fq||`${o.label} ${o.tag} ${o.id}`.toLocaleLowerCase('zh-CN').includes(fq));
if(!matched.length){lst.innerHTML=`<div class="cmh-combo-empty">无匹配角色</div>`;return;}
lst.innerHTML=matched.map((o)=>`
          <button type="button" class="cmh-combo-item" data-as-id="${escHtml(o.id)}" data-as-name="${escHtml(o.label)}">
            <span class="cmh-combo-item-name">${escHtml(o.label)}</span>
            ${o.tag?`<span class="cmh-combo-item-tag">${escHtml(o.tag)}</span>`:''}
          </button>
        `).join('');
lst.querySelectorAll('.cmh-combo-item').forEach((btn)=> {btn.onmousedown=(ev)=>ev.preventDefault();btn.onclick=async()=> {const targetId=btn.dataset.asId||'';const targetName=btn.dataset.asName||'';const m=state.maskLibrary.find((x)=>x.id===mid);if(!m|| !targetId)return;pinListAnchor('data-mask-grp',MASK_GROUP_UNCLASSIFIED,false);m.roleId=targetId;
m.roleName=isRealRoleId(targetId)?targetName:'';m.updatedAt=Date.now();await saveMaskDataNow();showToast(`已将「${getMaskDisplayTitle(m)}」归入「${targetName}」`,'ok');renderMainList();};});};const openBox=(showAll=false)=> {listEl.querySelectorAll('[data-msk-assign-list]').forEach((other)=> {if(other!==lst)other.hidden=true;});isOpen=true;renderAssignList(showAll?'':inp.value);
lst.hidden=false;};const closeBox=()=> {isOpen=false;lst.hidden=true;};inp.addEventListener('focus',()=>openBox(true));inp.addEventListener('input',()=>openBox(false));inp.addEventListener('blur',()=>setTimeout(closeBox,160));tog?.addEventListener('mousedown',(ev)=>ev.preventDefault());tog?.addEventListener('click',()=> {if(isOpen)closeBox();else{inp.focus();openBox(true);}
});});listEl.querySelectorAll('[data-mdir-edit]').forEach((btn)=> {btn.onclick=()=> {const d=state.maskDirectives.find((x)=>x.id===btn.dataset.mdirEdit);if(d)openMaskDirectiveEditorModal(d);};});listEl.querySelectorAll('[data-mdir-copy]').forEach((btn)=> {btn.onclick=()=> {const d=state.maskDirectives.find((x)=>x.id===btn.dataset.mdirCopy);
if(d)void copyToClipboard(d.content).then((ok)=>showToast(ok?`已复制「${d.name}」`:'复制失败',ok?'ok':'warn'));};});listEl.querySelectorAll('[data-mdir-del]').forEach((btn)=> {btn.onclick=async()=> {const d=state.maskDirectives.find((x)=>x.id===btn.dataset.mdirDel);if(!d)return;if(!W.confirm(`确认删除通用指令「${d.name}」吗？（已关联它的面具会改为不使用）`))return;
pinListAnchor('data-mask-grp','__directives__',false);state.maskDirectives=state.maskDirectives.filter((x)=>x.id!==d.id);state.maskLibrary.forEach((m)=> {if(m.directiveId===d.id)m.directiveId='';});await saveMaskDataNow();showToast(`已删除指令「${d.name}」`,'ok');renderMainList();};});listEl.querySelectorAll('[data-msk-dir-sel]').forEach((sel)=> {sel.onchange=async()=> {
const m=state.maskLibrary.find((x)=>x.id===sel.dataset.mskDirSel);if(!m)return;pinListAnchor('data-mask-card',m.id,false);const prevSyncedHash=m.lastSyncedHash||computeMaskPayloadHash(assembleMaskPayload(m));m.directiveId=sel.value||'';m.updatedAt=Date.now();await saveMaskDataNow();if(m.sourceMaskId){const syncRes=await syncUpdatedLocalMaskToSiteIfPresent(m,prevSyncedHash);
if(syncRes.synced&& !syncRes.unchanged){showToast('已切换通用指令并自动同步更新网页面具','ok');}else{showToast('已切换通用指令，点「应用并绑定」即可写入平台','ok');}
}else{showToast('已切换通用指令，点「应用并绑定」即可拼接写入平台','ok');}
renderMainList();};});listEl.querySelectorAll('[data-msk-apply]').forEach((btn)=> {btn.onclick=()=> {const m=state.maskLibrary.find((x)=>x.id===btn.dataset.mskApply);if(m)void applyLocalMaskToCharacter(m,{isAuto:false});};});listEl.querySelectorAll('[data-msk-edit]').forEach((btn)=> {btn.onclick=()=> {const m=state.maskLibrary.find((x)=>x.id===btn.dataset.mskEdit);
if(m)openMaskEditorModal(m);};});listEl.querySelectorAll('[data-msk-clone]').forEach((btn)=> {btn.onclick=async()=> {const m=state.maskLibrary.find((x)=>x.id===btn.dataset.mskClone);if(!m)return;const baseTitle=getMaskDisplayTitle(m).replace(/（副本）$/,'').trim();const cloned=normalizeLocalMaskRecord({id:makeMaskUid('msk'),roleId:'',roleName:'',sourceMaskId:'',lastSyncedHash:'',
remark:`${baseTitle}（副本）`.slice(0,2000),maskName:m.maskName||'',gender:m.gender||'',userDesc:m.userDesc||'',memoryHeader:m.memoryHeader||DEFAULT_MASK_MEMORY_HEADER,memoryText:'',memoryEndTag:m.memoryEndTag||'',directiveId:m.directiveId||'',sepMode:m.sepMode||'newline',favorite:m.favorite||'',command:m.command||'',updatedAt:Date.now(),});state.maskLibrary.unshift(cloned);
state.maskExpandedGroups.clear();state.maskExpandedGroups.add(MASK_GROUP_UNCLASSIFIED);maskDataLoaded=true;await saveMaskDataNow();showToast(`已复制「${getMaskDisplayTitle(cloned)}」到「面具暂存处」（已自动清空记忆区域）`,'ok');renderMainList();};});listEl.querySelectorAll('[data-msk-del]').forEach((btn)=> {btn.onclick=async()=> {const m=state.maskLibrary.find((x)=>x.id===btn.dataset.mskDel);
if(!m)return;const matchedSite=findMatchedSiteMaskForLocal(m);if(matchedSite){openMaskDeleteConfirmModal(m,matchedSite);return;}
if(!W.confirm(`确认从脚本本地删除面具「${getMaskDisplayTitle(m)}」吗？`))return;pinListAnchor('data-mask-grp',getMaskGroupKey(m),false);state.maskLibrary=state.maskLibrary.filter((x)=>x.id!==m.id);for(const[rid,mid]of Object.entries(state.maskBindings)){if(mid===m.id)delete state.maskBindings[rid];}
await saveMaskDataNow();showToast(`已删除面具「${getMaskDisplayTitle(m)}」`,'ok');renderMainList();};});}
const STYLE_CSS=`:host{--bg-glass:linear-gradient(180deg,rgba(217,229,241,0.86) 0%,rgba(235,241,248,0.84) 36%,rgba(249,246,242,0.90) 100%);--bg-card:rgba(255,255,255,0.88);--bg-card-hover:rgba(255,255,255,0.98);--border:rgba(203,216,232,0.55);--border-strong:rgba(146,178,214,0.78);--salt-blue:#84A9D6;--salt-blue-deep:#6E94C4;--salt-grad:linear-gradient(135deg,#95B7DF 0%,#7EA5D5 100%);--salt-soft-grad:linear-gradient(135deg,#A4C2E5 0%,#8BB0DC 100%);--caramel-grad:linear-gradient(135deg,#E7BA82 0%,#D9A366 100%);--rose-grad:linear-gradient(135deg,#E5929F 0%,#D47888 100%);--oreo-title:#3E3431;--oreo-main:#4C4340;--oreo-sub:#766E6B;--oreo-muted:#9C9694;--shadow-panel:0 22px 54px rgba(88,110,138,0.20),0 4px 16px rgba(62,52,49,0.06);--shadow-card:0 4px 14px rgba(112,134,160,0.07),0 1px 2px rgba(62,52,49,0.03);--shadow-pill:0 3px 10px rgba(126,165,213,0.30);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;color:var(--oreo-main);color-scheme:light}*{box-sizing:border-box}button,input,select{font-family:inherit}.cmh-svg{width:13px;height:13px;flex:0 0 13px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:inline-block;vertical-align:middle}#cmh-fab{position:fixed;z-index:2147483645;display:flex;align-items:center;justify-content:center;background:linear-gradient(155deg,rgba(224,234,245,0.56),rgba(249,246,242,0.50));backdrop-filter:blur(18px) saturate(165%);-webkit-backdrop-filter:blur(18px) saturate(165%);border:1px solid rgba(255,255,255,0.72);color:var(--oreo-title);font-weight:800;box-shadow:0 6px 18px rgba(96,122,152,0.16),inset 0 1px 0 rgba(255,255,255,0.78);cursor:pointer;user-select:none;touch-action:none;opacity:0.68;transition:width .18s ease,height .18s ease,border-radius .18s ease,opacity .18s ease,background .18s ease}#cmh-fab:hover{opacity:0.96;background:rgba(252,251,249,0.86);box-shadow:0 8px 22px rgba(96,122,152,0.24)}#cmh-fab.is-ball{width:38px;height:38px;border-radius:50%}#cmh-fab.is-bar{width:26px;height:74px;border-radius:13px}#cmh-fab.is-ball .cmh-star-emblem{width:20px;height:20px;flex:0 0 20px}#cmh-fab .cmh-fab-icon{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;pointer-events:none}#cmh-fab.is-left-bar .cmh-fab-icon{transform:translateX(5px)}#cmh-fab.is-right-bar .cmh-fab-icon{transform:translateX(-5px)}#cmh-fab .cmh-fab-dot{width:3.5px;height:3.5px;border-radius:50%;background:#7FA5D4;box-shadow:0 0 4px rgba(127,165,212,0.55)}#cmh-fab .cmh-fab-badge{position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:50%;background:#DF7B8A;border:1.5px solid #ffffff;box-shadow:0 0 6px rgba(223,123,138,0.7);display:none;pointer-events:none}#cmh-fab.has-update .cmh-fab-badge{display:block}#cmh-fab.is-left-bar .cmh-fab-badge{right:4px;top:8px}#cmh-fab.is-right-bar .cmh-fab-badge{left:4px;right:auto;top:8px}@keyframes cmh-run-pulse{0%,100%{transform:scale(1);opacity:0.92;box-shadow:0 0 0 0 rgba(90,152,224,0.55)}50%{transform:scale(1.16);opacity:1;box-shadow:0 0 0 5px rgba(90,152,224,0)}}#cmh-fab .cmh-fab-run-dot{position:absolute;left:6px;bottom:6px;width:8px;height:8px;border-radius:50%;background:#5896E2;border:1.5px solid #ffffff;display:none;pointer-events:none}#cmh-fab.is-bg-running .cmh-fab-run-dot{display:block;animation:cmh-run-pulse 1.8s ease-in-out infinite}#cmh-fab.is-left-bar .cmh-fab-run-dot{left:auto;right:5px;bottom:10px}#cmh-fab.is-right-bar .cmh-fab-run-dot{left:5px;right:auto;bottom:10px}#cmh-panel{position:fixed;right:18px;top:7vh;z-index:2147483646;width:min(456px,calc(100vw - 20px));height:min(640px,84vh);height:min(640px,84dvh);min-width:280px;min-height:280px;container-type:inline-size;container-name:cmhpanel;display:flex;flex-direction:column;overflow:hidden;border-radius:24px;background:var(--bg-glass);backdrop-filter:blur(28px) saturate(165%);-webkit-backdrop-filter:blur(28px) saturate(165%);border:1.5px solid rgba(255,255,255,0.88);box-shadow:var(--shadow-panel),inset 0 1px 0 rgba(255,255,255,0.95);color:var(--oreo-main)}#cmh-panel[hidden]{display:none !important}.cmh-header{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:12px 13px 9px;background:linear-gradient(180deg,rgba(255,255,255,0.46) 0%,rgba(255,255,255,0.10) 100%);border-bottom:1px solid rgba(255,255,255,0.60);cursor:move;user-select:none;touch-action:none;flex-shrink:0}.cmh-title-box{display:flex;align-items:center;gap:7px;min-width:0;flex:1}.cmh-logo{width:26px;height:26px;border-radius:50%;flex:0 0 26px;background:rgba(255,255,255,0.90);box-shadow:0 2px 8px rgba(96,118,145,0.14);display:inline-flex;align-items:center;justify-content:center}.cmh-back-btn{flex:0 0 auto;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:2px;border:1px solid rgba(255,255,255,0.92);background:rgba(255,255,255,0.86);color:var(--oreo-title);border-radius:999px;padding:4px 10px 4px 7px;font-size:11.5px;font-weight:700;line-height:1.2;cursor:pointer;box-shadow:0 2px 6px rgba(96,118,145,0.08);transition:all .15s}.cmh-back-btn:hover{background:#ffffff;color:#5C83B3}.cmh-title{font-size:14px;font-weight:800;color:var(--oreo-title);letter-spacing:0.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.cmh-head-actions{display:flex;align-items:center;gap:5px;flex:0 0 auto}.cmh-icon-btn{position:relative;white-space:nowrap;flex:0 0 auto;height:23px;display:inline-flex;align-items:center;justify-content:center;gap:3px;border:1px solid rgba(255,255,255,0.90);background:rgba(255,255,255,0.82);color:var(--oreo-main);border-radius:999px;padding:0 9px;font-size:11px;font-weight:650;line-height:1;cursor:pointer;box-shadow:0 2px 6px rgba(96,118,145,0.07);transition:all .15s ease}.cmh-icon-btn[hidden]{display:none !important}.cmh-icon-btn:hover{background:#ffffff;color:#5B82B2}.cmh-icon-btn.sq{width:23px;height:23px;flex:0 0 23px;padding:0;border-radius:50%}.cmh-icon-btn.sq .cmh-svg,.cmh-close .cmh-svg{width:12px;height:12px;flex:0 0 12px}.cmh-icon-btn.is-on{background:linear-gradient(135deg,#EAF2FA,#F4F8FD);border-color:rgba(154,186,222,0.90);color:#4870A3}.cmh-icon-btn.has-dot::after{content:'';position:absolute;top:-2px;right:-2px;width:7px;height:7px;border-radius:50%;background:#E0586E;border:1.5px solid #ffffff;box-shadow:0 0 0 2px rgba(224,88,110,0.22);pointer-events:none}.cmh-close{width:23px;height:23px;padding:0;flex:0 0 23px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(255,255,255,0.90);background:rgba(255,255,255,0.84);color:#D24D61;cursor:pointer;box-shadow:0 2px 6px rgba(96,118,145,0.07);transition:all .15s}.cmh-close:hover{background:#FDECEF;color:#B83549;border-color:#F4C4CC}.cmh-status-wrap{padding:6px 14px 6px;max-height:156px;opacity:1;overflow:hidden;background:rgba(255,255,255,0.34);border-bottom:1px solid rgba(255,255,255,0.55);flex-shrink:0;transition:opacity .56s cubic-bezier(0.16,1,0.3,1),max-height .5s cubic-bezier(0.16,1,0.3,1),padding-top .5s ease,padding-bottom .5s ease,border-color .5s ease}.cmh-status-wrap.is-hidden{opacity:0;max-height:0;padding-top:0;padding-bottom:0;border-bottom-color:transparent;pointer-events:none}.cmh-status-line{display:flex;align-items:flex-start;gap:5px;min-width:0;font-size:10.5px;font-weight:650;line-height:1.42;color:var(--oreo-sub)}.cmh-status-text{flex:1 1 auto;min-width:0;white-space:normal;word-break:break-word}.cmh-status-line.ok{color:#3B679B}.cmh-status-line.warn{color:#B47832}.cmh-status-line.err{color:#C25567}.cmh-status-astro{position:relative;width:20px;height:20px;flex:0 0 20px;margin-top:-2px;display:inline-flex;align-items:center;justify-content:center;color:#5E8EC7;filter:drop-shadow(0 0 2.5px rgba(132,174,226,0.34))}.cmh-status-astro[hidden]{display:none !important}.cmh-status-astro svg{width:20px;height:20px;display:block;overflow:visible}.cmh-status-astro-outer{transform-origin:14px 14px;animation:cmh-sc-spin-cw 14s linear infinite}.cmh-status-wrap.is-paused .cmh-status-astro-outer{animation-play-state:paused}.cmh-status-astro-num{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:currentColor}.cmh-status-line.warn .cmh-status-astro{color:#C98836;filter:drop-shadow(0 0 2.5px rgba(224,164,82,0.36))}.cmh-status-line.err .cmh-status-astro{color:#D25268;filter:drop-shadow(0 0 2.5px rgba(224,96,118,0.36))}.cmh-progress-track{position:relative;margin:7px 6px 4px 2px;height:3px;border-radius:999px;background:rgba(154,182,214,0.26);overflow:visible}.cmh-progress-track[hidden]{display:none !important}.cmh-progress-fill{position:relative;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,rgba(168,200,236,0.72) 0%,#8CB5E2 58%,#6B9BD2 100%);box-shadow:0 0 5px rgba(132,176,230,0.36);transition:width .22s ease}.cmh-progress-star{position:absolute;right:-6px;top:50%;width:13px;height:13px;transform:translateY(-50%) scale(0.85);display:inline-flex;align-items:center;justify-content:center;color:#6796CE;opacity:0;pointer-events:none;filter:drop-shadow(0 0 2.5px rgba(255,255,255,0.96)) drop-shadow(0 0 4.5px rgba(126,174,236,0.55));transition:opacity .22s ease,transform .22s ease}.cmh-progress-star .cmh-svg{width:13px;height:13px;flex:0 0 13px}.cmh-progress-track.has-pct .cmh-progress-star{opacity:1;transform:translateY(-50%) scale(1)}.cmh-progress-track.is-running .cmh-progress-star .cmh-svg{animation:cmh-prog-star-spin 3.8s linear infinite}.cmh-progress-track.is-done .cmh-progress-star{animation:cmh-prog-star-bloom 0.9s ease-out 1}.cmh-bg-hint{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px;max-height:44px;opacity:1;filter:blur(0);transform:translateY(0);font-size:9.5px;line-height:1.38;color:#6B85A3;overflow:hidden;transition:opacity 0.62s cubic-bezier(0.4,0,0.2,1),max-height 0.56s cubic-bezier(0.4,0,0.2,1),margin-top 0.56s ease,filter 0.62s ease,transform 0.62s ease}.cmh-bg-hint.is-collapsed{opacity:0;max-height:0;margin-top:0;filter:blur(2.5px);transform:translateY(-3px);pointer-events:none}.cmh-bg-hint-text{flex:1 1 auto;min-width:0;white-space:normal}.cmh-bg-hint-x{color:#D24D61;font-weight:800}.cmh-list.is-home{padding:0}.cmh-home-wrap{flex:1 0 auto;min-height:100%;padding:10px 11px 14px;display:flex;flex-direction:column;gap:8px}.cmh-home-main{margin:0;display:flex;flex-direction:column;gap:8px}.cmh-home-footer{margin-top:auto;padding-top:4px;flex-shrink:0;display:flex;flex-direction:column;gap:6px}.cmh-home-update-float-row{display:flex;justify-content:flex-end;align-items:center;gap:6px}.cmh-home-update-pill{display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.90);border:1px solid rgba(190,210,234,0.85);box-shadow:0 3px 10px rgba(96,120,148,0.14);color:#4A71A3;font-size:10.5px;font-weight:700;line-height:1.2;cursor:pointer;transition:all .16s ease;white-space:nowrap}.cmh-home-update-pill:hover:not(:disabled){background:#ffffff;color:#3D6599;transform:translateY(-1px);box-shadow:0 5px 14px rgba(96,120,148,0.20)}.cmh-home-update-pill:disabled{opacity:0.65;cursor:wait}.cmh-home-update-pill.is-update-new{background:linear-gradient(135deg,#FBF0DC,#FFF8EC);border-color:rgba(230,184,118,0.92);color:#A66B22}.cmh-home-update-pill .cmh-svg{width:11px;height:11px;flex:0 0 11px}.cmh-home-footer .cmh-author-credit{margin-top:0}.cmh-home-top-row{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(106px,1fr);gap:7px;align-items:stretch}.cmh-home-summary{padding:6px 7px 7px;border-radius:16px;background:rgba(255,255,255,0.84);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);display:flex;flex-direction:column;justify-content:center;gap:4px}.cmh-sum-head{display:flex;align-items:center;justify-content:flex-start}.cmh-sum-badge{display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border-radius:999px;background:#EAF2FA;border:1px solid rgba(190,212,236,0.78);color:#547CAB;font-size:9px;font-weight:800;line-height:1.35}.cmh-sum-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;text-align:center;align-items:center}.cmh-sum-num{font-size:14px;font-weight:800;color:var(--oreo-title);line-height:1.15}.cmh-sum-lbl{font-size:9px;color:var(--oreo-muted);margin-top:2px;white-space:nowrap}.cmh-home-acc-card{border-radius:16px;padding:7px 10px;background:linear-gradient(145deg,rgba(232,241,251,0.95),rgba(255,255,255,0.92));border:1px solid rgba(176,202,232,0.85);box-shadow:var(--shadow-card);display:flex;flex-direction:column;justify-content:center;gap:3px;text-align:left;cursor:pointer;transition:all .18s ease;min-width:0}.cmh-home-acc-card:hover{background:linear-gradient(145deg,rgba(222,235,250,0.98),#ffffff);transform:translateY(-1.5px);box-shadow:0 8px 20px rgba(105,130,160,0.16)}.cmh-home-acc-top{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:12.5px;font-weight:800;color:#4A71A3}.cmh-home-acc-sub{font-size:10px;color:var(--oreo-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cmh-acc-card{padding:11px 12px;border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:7px}.cmh-acc-card.is-current{background:linear-gradient(160deg,rgba(235,243,252,0.96),rgba(255,255,255,0.95));border-color:#96B7DF;box-shadow:0 4px 16px rgba(126,165,213,0.16)}.cmh-acc-head-row{display:flex;align-items:flex-start;gap:9px;min-width:0}.cmh-acc-head-right{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;margin-left:auto}.cmh-acc-avatar{width:38px;height:38px;border-radius:11px;flex:0 0 38px;object-fit:cover;background:#EDF3FA;border:1px solid rgba(196,214,236,0.78)}.cmh-acc-avatar-ph{width:38px;height:38px;border-radius:11px;flex:0 0 38px;background:linear-gradient(145deg,#E6EFF8,#F6F8FB);border:1px solid rgba(196,214,236,0.72);color:#6E94C4;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}.cmh-acc-gem-box{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:12px;background:rgba(244,247,252,0.92);border:1px solid rgba(214,226,240,0.75);font-size:10.5px;color:var(--oreo-sub)}.cmh-acc-gem-left{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}.cmh-acc-gem-total{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px}.cmh-acc-gem-sub{font-size:10px;color:#857E7B;line-height:1.4;word-break:break-word}.cmh-acc-vip-col{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:3px}.cmh-vip-pill{display:inline-flex;align-items:center;padding:1.5px 7px;border-radius:999px;font-size:9px;font-weight:700;line-height:1.4;white-space:nowrap}.cmh-vip-pill.bas{background:#EAF2FA;color:#4E76A8}.cmh-vip-pill.mid{background:#EFEFF9;color:#6B72A8}.cmh-vip-pill.adv{background:#FDF3E1;color:#A6732C}.cmh-vip-pill.none{background:#F0F1F4;color:#8F8B89;font-weight:600}.cmh-menu-list{display:flex;flex-direction:column;gap:7px}.cmh-home-mid-row{display:grid;grid-template-columns:92px minmax(0,1fr);gap:7px;align-items:stretch}.cmh-home-mask-row{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;align-items:stretch}.cmh-home-bot-row{display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:7px;align-items:stretch}.cmh-home-sync-tile.is-tool-on{background:linear-gradient(155deg,rgba(149,183,223,0.96),rgba(126,165,213,0.96));border-color:transparent;box-shadow:var(--shadow-pill)}.cmh-home-sync-tile.is-tool-on:hover{background:linear-gradient(155deg,rgba(139,176,220,0.98),rgba(116,158,208,0.98))}.cmh-home-sync-tile.is-tool-on .cmh-home-sync-ico{background:rgba(255,255,255,0.94);border-color:transparent;color:#557CAB}.cmh-home-sync-tile.is-tool-on .cmh-home-sync-lbl{color:#ffffff}.cmh-home-sync-tile.is-tool-on .cmh-home-sync-sub{color:rgba(255,255,255,0.94);font-weight:750}.cmh-home-sync-tile{border-radius:16px;padding:7px 5px;background:linear-gradient(155deg,rgba(232,241,251,0.96),rgba(255,255,255,0.94));border:1px solid rgba(176,202,232,0.88);box-shadow:var(--shadow-card);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-align:center;cursor:pointer;transition:all .18s ease;min-width:0}.cmh-home-sync-tile:hover:not(:disabled){background:linear-gradient(155deg,rgba(220,234,250,0.98),#ffffff);transform:translateY(-1.5px);box-shadow:0 8px 20px rgba(105,130,160,0.16)}.cmh-home-sync-tile:disabled{opacity:0.65;cursor:wait}.cmh-home-sync-tile.is-update-new{background:linear-gradient(155deg,rgba(253,243,225,0.98),rgba(255,252,245,0.96));border-color:rgba(230,184,118,0.92)}.cmh-home-sync-tile.is-update-new .cmh-home-sync-ico{border-color:rgba(232,190,130,0.85);color:#B47832}.cmh-home-sync-tile.is-update-new .cmh-home-sync-lbl{color:#A66B22}.cmh-home-sync-tile.is-update-new .cmh-home-sync-sub{color:#B9833C;font-weight:700}.cmh-home-sync-ico{width:26px;height:26px;border-radius:9px;background:rgba(255,255,255,0.92);border:1px solid rgba(192,214,238,0.85);color:#557CAB;display:flex;align-items:center;justify-content:center}.cmh-home-sync-ico .cmh-svg{width:14px;height:14px;flex:0 0 14px}.cmh-home-sync-lbl{font-size:11px;font-weight:800;color:#446B9C;line-height:1.2;white-space:nowrap}.cmh-home-sync-sub{font-size:8.5px;color:#788FA8;line-height:1.15;white-space:nowrap}.cmh-roles-hero-card{width:100%;text-align:left;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:9px 11px;border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);cursor:pointer;transition:all .18s ease;min-width:0}.cmh-roles-hero-card:hover{background:var(--bg-card-hover);transform:translateY(-1.5px);box-shadow:0 8px 22px rgba(105,130,160,0.13)}.cmh-roles-hero-top{display:flex;align-items:center;gap:7px;min-width:0;width:100%}.cmh-roles-hero-ico{width:28px;height:28px;border-radius:10px;flex:0 0 28px;background:linear-gradient(145deg,#E8F0F9,#F5F8FC);border:1px solid rgba(214,227,242,0.75);color:#6B93C4;display:flex;align-items:center;justify-content:center}.cmh-roles-hero-ico .cmh-svg{width:15px;height:15px;flex:0 0 15px}.cmh-roles-hero-title{flex:1;min-width:0;font-size:13px;font-weight:800;color:var(--oreo-title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cmh-roles-hero-desc{font-size:10px;color:var(--oreo-muted);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cmh-guide-float{position:absolute;left:10px;right:10px;top:48px;z-index:28;padding:10px 11px 8px;border-radius:17px;background:linear-gradient(165deg,rgba(252,253,255,0.97),rgba(246,250,255,0.96));backdrop-filter:blur(20px) saturate(155%);-webkit-backdrop-filter:blur(20px) saturate(155%);border:1.5px solid rgba(178,204,234,0.92);box-shadow:0 16px 38px rgba(72,94,122,0.24),inset 0 1px 0 rgba(255,255,255,0.95);display:flex;flex-direction:column;gap:6px;opacity:0;transform:translateY(-10px) scale(0.985);filter:blur(2.5px);will-change:opacity,transform,filter;transition:opacity 0.62s cubic-bezier(0.16,1,0.3,1),transform 0.62s cubic-bezier(0.16,1,0.3,1),filter 0.62s cubic-bezier(0.16,1,0.3,1)}.cmh-guide-float.show{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}.cmh-guide-float.hiding{opacity:0;transform:translateY(-8px) scale(0.985);filter:blur(3px);pointer-events:none;transition:opacity 0.72s cubic-bezier(0.4,0,0.2,1),transform 0.72s cubic-bezier(0.4,0,0.2,1),filter 0.72s cubic-bezier(0.4,0,0.2,1)}.cmh-gf-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;font-weight:800;color:#3E3431}.cmh-gf-status{font-size:10px;font-weight:650;color:#4A71A3;background:#EDF3FA;border:1px solid rgba(196,214,236,0.8);border-radius:8px;padding:4px 8px;line-height:1.4}.cmh-gf-status.warn{background:#FDF3E1;border-color:rgba(232,198,146,0.8);color:#9A6824}.cmh-gf-item{font-size:10px;color:#4C4340;line-height:1.45;background:rgba(244,247,252,0.84);border:1px solid rgba(214,226,240,0.72);border-radius:10px;padding:6px 8px;display:flex;flex-direction:column;gap:5px}.cmh-gf-btns{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.cmh-gf-btns .cmh-jump-link .cmh-svg{width:11px;height:11px;flex:0 0 11px}.cmh-gf-foot{display:flex;align-items:center;justify-content:flex-end;gap:5px;padding-top:1px;user-select:none}.cmh-gf-paused-tip{font-size:9.5px;font-weight:650;letter-spacing:0.03em;color:#6B89AE;opacity:0;max-width:0;overflow:hidden;white-space:nowrap;transform:translateX(4px);transition:opacity 0.32s ease,transform 0.32s ease,max-width 0.32s ease}.cmh-guide-float.is-paused .cmh-gf-paused-tip{opacity:0.92;max-width:64px;transform:translateX(0)}.cmh-gf-astrolabe{position:relative;width:32px;height:32px;flex:0 0 32px;display:inline-flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 3px rgba(132,174,226,0.36))}.cmh-gf-astrolabe svg{width:32px;height:32px;display:block;overflow:visible}.cmh-gf-astro-outer{transform-origin:18px 18px;animation:cmh-sc-spin-cw 18s linear infinite}.cmh-guide-float.is-paused .cmh-gf-astro-outer{animation-play-state:paused}.cmh-gf-astro-num{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:#4A71A3;transition:color 0.25s ease,transform 0.25s ease}.cmh-guide-float.is-paused .cmh-gf-astro-num{color:#6B89AE;transform:scale(0.95)}.cmh-bill-section-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:11px;font-weight:800;color:#3E3431;padding-bottom:4px;border-bottom:1px dashed rgba(196,212,232,0.72)}.cmh-bill-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:10.5px;color:#4C4340;line-height:1.52}.cmh-bill-model{flex:1 1 auto;min-width:0;display:inline-flex;align-items:baseline;gap:4px;color:#554D4A}.cmh-bill-model-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.cmh-bill-model-cnt{flex:0 0 auto;font-size:9.5px;color:#8A96A6;font-variant-numeric:tabular-nums}.cmh-bill-amts{flex:0 0 auto;display:grid;grid-template-columns:74px 70px;gap:6px;align-items:baseline;justify-items:end;font-variant-numeric:tabular-nums;white-space:nowrap}.cmh-bill-amts.is-single{grid-template-columns:82px}.cmh-bill-free{color:#4877B0;font-weight:800;text-align:right}.cmh-bill-paid{color:#C94D68;font-weight:800;text-align:right}.cmh-bill-empty{color:#C5CDD8;font-weight:600;text-align:right}.cmh-bill-sep{color:#B4BECB;font-weight:700}.cmh-bill-scroll{max-height:54vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding-right:1px}.cmh-bill-scroll::-webkit-scrollbar{width:3.5px}.cmh-bill-scroll::-webkit-scrollbar-thumb{background:rgba(164,188,216,0.65);border-radius:999px}.cmh-acc-alert-toggle{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:750;color:#5479A6;user-select:none}.cmh-acc-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:12px;background:rgba(255,255,255,0.72);border:1px solid rgba(255,255,255,0.92);font-size:11px;font-weight:700;color:#5479A6}.cmh-jump-link.fm-remove-btn{background:#FDECEF;border-color:rgba(236,178,188,0.82);color:#B94A5C}.cmh-jump-link.fm-remove-btn:hover{background:#F9D9DF;color:#9F3748}.cmh-menu-card{width:100%;text-align:left;display:flex;align-items:center;gap:12px;padding:13px 14px;border-radius:18px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);cursor:pointer;transition:all .18s ease}.cmh-menu-card:hover{background:var(--bg-card-hover);transform:translateY(-1.5px);box-shadow:0 8px 22px rgba(105,130,160,0.13)}.cmh-menu-icon{width:40px;height:40px;border-radius:14px;flex:0 0 40px;background:linear-gradient(145deg,#E8F0F9,#F5F8FC);border:1px solid rgba(214,227,242,0.75);color:#6B93C4;display:flex;align-items:center;justify-content:center}.cmh-menu-icon .cmh-svg{width:18px;height:18px;flex:0 0 18px}.cmh-menu-info{flex:1;min-width:0}.cmh-menu-title{font-size:13.5px;font-weight:800;color:var(--oreo-title);display:flex;align-items:center;gap:6px}.cmh-menu-desc{font-size:10.5px;color:var(--oreo-muted);margin-top:3px;line-height:1.45}.cmh-menu-right{display:flex;align-items:center;gap:5px;flex:0 0 auto}.cmh-menu-badge{font-size:10.5px;font-weight:700;color:#5F84B2;background:#EDF3FA;border-radius:999px;padding:2px 8px}.cmh-menu-arrow{font-size:16px;color:#B4C7DC;font-weight:700}.cmh-menu-grid-2{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}.cmh-menu-tile{width:100%;text-align:left;display:flex;flex-direction:column;gap:4px;padding:8px 10px;border-radius:15px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);cursor:pointer;transition:all .18s ease;min-width:0}.cmh-menu-tile:hover{background:var(--bg-card-hover);transform:translateY(-1.5px);box-shadow:0 8px 22px rgba(105,130,160,0.13)}.cmh-tile-top{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%}.cmh-tile-icon{width:28px;height:28px;border-radius:10px;flex:0 0 28px;background:linear-gradient(145deg,#E8F0F9,#F5F8FC);border:1px solid rgba(214,227,242,0.75);color:#6B93C4;display:flex;align-items:center;justify-content:center}.cmh-tile-icon .cmh-svg{width:14px;height:14px;flex:0 0 14px}.cmh-tile-title{font-size:12.5px;font-weight:800;color:var(--oreo-title);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cmh-tile-desc{font-size:10px;color:var(--oreo-muted);line-height:1.35;white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.cmh-tile-bottom{display:flex;align-items:flex-end;justify-content:space-between;gap:6px;width:100%;margin-top:auto}.cmh-tile-bottom .cmh-tile-desc{flex:1 1 auto;min-width:0}.cmh-mini-switch{position:relative;flex:0 0 28px;width:28px;height:16px;padding:0;border:1px solid rgba(255,255,255,0.85);border-radius:999px;background:rgba(196,204,214,0.72);box-shadow:inset 0 1px 2px rgba(72,86,104,0.14);cursor:pointer;transition:background .18s ease,box-shadow .18s ease}.cmh-mini-switch:hover{filter:brightness(0.98)}.cmh-mini-switch.is-on{background:var(--salt-grad);border-color:rgba(154,186,222,0.65);box-shadow:0 2px 6px rgba(126,165,213,0.32)}.cmh-mini-switch-knob{position:absolute;top:1.5px;left:1.5px;width:11px;height:11px;border-radius:50%;background:#ffffff;box-shadow:0 1px 3px rgba(62,52,49,0.22);transition:transform .18s ease}.cmh-mini-switch.is-on .cmh-mini-switch-knob{transform:translateX(12px)}.cmh-home-tool-row{width:100%;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:9px;padding:8px 11px;border-radius:15px;background:rgba(255,255,255,0.86);border:1px solid rgba(255,255,255,0.95);box-shadow:var(--shadow-card);cursor:pointer;transition:all .16s ease;min-width:0}.cmh-home-tool-row:hover{background:var(--bg-card-hover);transform:translateY(-1px);box-shadow:0 6px 18px rgba(105,130,160,0.12)}.cmh-fw-card{position:relative;border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);overflow:visible;transition:border-color .16s ease,box-shadow .16s ease}.cmh-fw-card.is-open{border-color:rgba(154,184,220,0.90);box-shadow:0 6px 18px rgba(105,130,160,0.13)}.cmh-fw-card.has-new{border-color:rgba(226,146,164,0.85);box-shadow:0 4px 16px rgba(212,120,136,0.14)}.cmh-fw-new-corner{position:absolute;top:-6px;left:-4px;z-index:3;padding:1px 6px;border-radius:999px;background:linear-gradient(135deg,#E56A7E,#D24D61);color:#ffffff;border:1.5px solid #ffffff;font-size:8.5px;font-weight:800;letter-spacing:0.05em;line-height:1.35;box-shadow:0 3px 8px rgba(210,77,97,0.34);pointer-events:none}.cmh-fw-head{padding:10px 12px 9px;display:flex;flex-direction:column;gap:7px}.cmh-fw-top{display:flex;align-items:flex-start;gap:9px;min-width:0}.cmh-fw-avatar{width:40px;height:40px;border-radius:11px;flex:0 0 40px;object-fit:cover;background:#EDF3FA;border:1px solid rgba(196,214,236,0.78)}.cmh-fw-avatar-ph{width:40px;height:40px;border-radius:11px;flex:0 0 40px;background:linear-gradient(145deg,#E6EFF8,#F6F8FB);border:1px solid rgba(196,214,236,0.72);color:#6E94C4;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}.cmh-fw-info{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px}.cmh-fw-right{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:5px}.cmh-fw-name-row{display:flex;align-items:center;gap:5px;min-width:0}.cmh-fw-name{font-size:13px;font-weight:800;color:var(--oreo-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.cmh-fw-pin-tag{flex:0 0 auto;padding:0.5px 5.5px;border-radius:999px;background:#FDF3E1;border:1px solid rgba(230,184,118,0.75);color:#A66B22;font-size:9px;font-weight:800;line-height:1.4}.cmh-fw-uid-row{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.cmh-fw-count{flex:0 0 auto;padding:2px 8px;border-radius:999px;background:#EAF2FA;color:#547CAB;font-size:10px;font-weight:750;line-height:1.35;white-space:nowrap}.cmh-fw-ops{padding-top:7px;border-top:1px dashed rgba(208,220,234,0.72);display:flex;align-items:center;gap:6px;flex-wrap:wrap}.cmh-fw-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:3px 9px;border-radius:999px;line-height:1.25;background:#FAF8F6;border:1px solid rgba(220,216,212,0.85);color:var(--oreo-sub);font-size:10px;font-weight:700;text-decoration:none;cursor:pointer;transition:all .14s ease;white-space:nowrap}.cmh-fw-btn .cmh-svg{width:11px;height:11px;flex:0 0 11px}.cmh-fw-btn:hover:not(:disabled){background:#EDF3FA;color:#4D76A8;border-color:rgba(176,202,232,0.88)}.cmh-fw-btn:disabled{opacity:0.48;cursor:not-allowed}.cmh-fw-btn.expand{background:#EDF3FA;border-color:rgba(182,206,234,0.85);color:#4D76A8}.cmh-fw-btn.expand.is-open{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:0 2px 8px rgba(126,165,213,0.30)}.cmh-fw-btn.is-pinned{background:#FDF3E1;border-color:rgba(230,184,118,0.85);color:#A66B22}.cmh-fw-btn.is-pinned:hover:not(:disabled){background:#F8E8CC;color:#8F5A1A;border-color:rgba(218,168,96,0.9)}.cmh-fw-btn.fav-act{padding:2.5px 8px;font-size:9.5px;background:linear-gradient(135deg,#EEF4FC,#E5EFFA);border-color:rgba(174,200,230,0.85);color:#4A72A5}.cmh-fw-btn.fav-act:hover:not(:disabled){background:var(--salt-soft-grad);color:#ffffff;border-color:transparent}.cmh-fw-works-wrap{padding:0 10px 10px}.cmh-fw-works-box{padding:8px;border-radius:14px;border:1.5px dashed rgba(154,184,220,0.82);background:rgba(244,248,253,0.45);display:flex;flex-direction:column;gap:7px}.cmh-fw-role{display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border-radius:13px;background:#ffffff;border:1px solid rgba(214,226,240,0.92);box-shadow:0 2px 7px rgba(105,130,160,0.06);transition:border-color .14s ease,background .14s ease,box-shadow .14s ease}.cmh-fw-role:hover{border-color:rgba(170,198,230,0.95);box-shadow:0 4px 12px rgba(105,130,160,0.10)}.cmh-fw-role.checked{background:rgba(238,245,252,0.98);border-color:#9BBBE0;box-shadow:0 0 0 1px rgba(132,169,214,0.32)}.cmh-fw-linkonly-box{margin-top:2px;border-radius:12px;border:1px dashed rgba(176,184,222,0.82);background:rgba(244,244,252,0.55);overflow:hidden}.cmh-fw-linkonly-toggle{width:100%;border:0;background:transparent;padding:6.5px 10px;display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10.5px;font-weight:750;color:#636AA6;cursor:pointer;transition:background .14s ease}.cmh-fw-linkonly-toggle:hover{background:rgba(234,236,250,0.65)}.cmh-fw-linkonly-list{padding:0 6px 6px;display:flex;flex-direction:column;gap:6px}.cmh-arch-item.main-sess.focus-highlight{border-color:#D47888;background:linear-gradient(135deg,#FFF7F8,#FDF9F3);box-shadow:0 0 0 2px rgba(212,120,136,0.18)}.cmh-home-note{padding:5px 9px;border-radius:11px;background:rgba(255,255,255,0.62);border:1px dashed rgba(176,198,222,0.75);font-size:9.5px;color:#677E99;line-height:1.38}.cmh-controls{padding:8px 13px 9px;display:flex;flex-direction:column;gap:7px;background:rgba(255,255,255,0.22);border-bottom:1px solid rgba(255,255,255,0.55);flex-shrink:0}.cmh-controls:empty{display:none}.cmh-btn-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.cmh-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid rgba(255,255,255,0.92);border-radius:999px;padding:6px 12px;font-size:11.5px;font-weight:650;line-height:1.25;background:rgba(255,255,255,0.88);color:var(--oreo-main);cursor:pointer;transition:all .15s ease;white-space:nowrap;box-shadow:0 2px 8px rgba(102,124,150,0.08)}.cmh-btn:hover:not(:disabled){background:#ffffff;color:#567EB0;transform:translateY(-0.5px);box-shadow:0 4px 12px rgba(102,124,150,0.13)}.cmh-btn:disabled{opacity:0.45;cursor:not-allowed}.cmh-btn.primary{background:var(--salt-grad);color:#ffffff;border-color:transparent;box-shadow:var(--shadow-pill)}.cmh-btn.primary:hover:not(:disabled){background:var(--salt-grad);color:#fff;border-color:transparent;filter:brightness(1.03)}.cmh-btn.sky{background:var(--salt-soft-grad);color:#ffffff;border-color:transparent;box-shadow:0 3px 10px rgba(139,176,220,0.28)}.cmh-btn.sky:hover:not(:disabled){background:var(--salt-soft-grad);color:#fff;border-color:transparent;filter:brightness(1.03)}.cmh-btn.warn{background:var(--caramel-grad);color:#fff;border-color:transparent;box-shadow:0 3px 10px rgba(217,163,102,0.28)}.cmh-btn.warn:hover:not(:disabled){background:var(--caramel-grad);color:#fff;border-color:transparent;filter:brightness(1.03)}.cmh-btn.danger{background:var(--rose-grad);color:#fff;border-color:transparent;box-shadow:0 3px 10px rgba(212,120,136,0.28)}.cmh-btn.danger:hover:not(:disabled){background:var(--rose-grad);color:#fff;border-color:transparent;filter:brightness(1.03)}.cmh-btn.flex1{flex:1;min-width:0}.cmh-btn.active-toggle{background:var(--salt-blue);border-color:transparent;color:#ffffff;box-shadow:var(--shadow-pill)}.cmh-cat-grid-6{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.cmh-cat-chip{border:1px solid rgba(255,255,255,0.94);border-radius:14px;background:rgba(255,255,255,0.86);padding:6px 4px;cursor:pointer;text-align:center;transition:all .16s ease;box-shadow:0 2px 8px rgba(102,124,150,0.06)}.cmh-cat-chip:hover{background:#ffffff;transform:translateY(-0.5px)}.cmh-cat-chip.active{background:var(--salt-grad);border-color:transparent;box-shadow:var(--shadow-pill)}.cmh-cat-num{display:block;font-size:13.5px;font-weight:800;color:var(--oreo-title);line-height:1.2}.cmh-cat-lbl{display:block;font-size:10px;color:var(--oreo-muted);margin-top:1px;white-space:nowrap}.cmh-cat-chip.active .cmh-cat-num{color:#ffffff}.cmh-cat-chip.active .cmh-cat-lbl{color:rgba(255,255,255,0.92);font-weight:700}.cmh-search-row{display:flex;gap:6px;align-items:center}.cmh-input{flex:1;min-width:0;padding:7px 12px;font-size:12px;line-height:1.35;border-radius:999px;border:1px solid rgba(255,255,255,0.95);background:rgba(255,255,255,0.88);color:var(--oreo-main);box-shadow:inset 0 1px 2px rgba(96,118,145,0.05),0 2px 8px rgba(102,124,150,0.06);outline:none;transition:border-color .15s,box-shadow .15s,background .15s}.cmh-input:focus{background:#ffffff;border-color:#9BBBE0;box-shadow:0 0 0 3px rgba(132,169,214,0.22)}.cmh-input::placeholder{color:#A6A19F}.cmh-select{padding:6px 10px;font-size:12px;font-weight:600;line-height:1.3;border-radius:12px;border:1px solid rgba(212,224,238,0.85);background:rgba(255,255,255,0.92);color:var(--oreo-title);outline:none}.cmh-org-nav{display:grid;grid-template-columns:repeat(20,1fr);gap:6px}.cmh-org-tab{grid-column:span 6;border:1px solid rgba(255,255,255,0.94);border-radius:999px;background:rgba(255,255,255,0.86);color:var(--oreo-sub);padding:6px 4px;font-size:11px;font-weight:700;line-height:1.2;cursor:pointer;transition:all .15s ease;display:inline-flex;align-items:center;justify-content:center;gap:3px;box-shadow:0 2px 7px rgba(102,124,150,0.06);white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}.cmh-org-tab.wide{grid-column:span 10}.cmh-org-tab.med{grid-column:span 7}.cmh-org-tab.sm{grid-column:span 6}.cmh-org-tab:hover{background:#ffffff;color:#567EB0}.cmh-org-tab.active{background:var(--salt-grad);color:#ffffff;border-color:transparent;box-shadow:var(--shadow-pill)}.cmh-sub-pills{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.cmh-sub-pill{display:inline-flex;align-items:center;justify-content:center;gap:3px;border:1px solid rgba(255,255,255,0.94);border-radius:999px;background:rgba(255,255,255,0.86);color:var(--oreo-sub);padding:5px 5px;font-size:10.5px;font-weight:700;line-height:1.2;cursor:pointer;text-align:center;transition:all .14s;white-space:nowrap;box-shadow:0 1px 5px rgba(102,124,150,0.06)}.cmh-sub-pill:hover{background:#ffffff;color:#567EB0}.cmh-sub-pill.active{background:var(--salt-blue);border-color:transparent;color:#ffffff;box-shadow:var(--shadow-pill)}.cmh-soft-box{padding:9px 10px;border-radius:15px;background:rgba(255,255,255,0.66);border:1px solid rgba(255,255,255,0.90);box-shadow:inset 0 1px 0 rgba(255,255,255,0.9);display:flex;flex-direction:column;gap:6px}.cmh-tip-text{font-size:10.5px;color:#677A8F;line-height:1.5}.cmh-inline-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.cmh-num-input{width:48px;padding:4px 5px;font-size:11px;text-align:center;border-radius:9px;border:1px solid var(--border);background:rgba(255,255,255,0.94);color:var(--oreo-main)}.cmh-chk-label{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:var(--oreo-sub);cursor:pointer;user-select:none}.cmh-list{flex:1 1 0;min-height:0;overflow-y:auto;overflow-anchor:none;overscroll-behavior:contain;padding:9px 13px 18px;display:flex;flex-direction:column;gap:9px;-webkit-overflow-scrolling:touch}.cmh-list > *{flex-shrink:0}.cmh-list::-webkit-scrollbar{width:4px}.cmh-list::-webkit-scrollbar-thumb{background:rgba(164,188,216,0.65);border-radius:999px}.cmh-mask-group{border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);overflow:hidden;transition:border-color .16s ease,box-shadow .16s ease}.cmh-mask-group.is-open{border-color:rgba(154,184,220,0.92);box-shadow:0 6px 18px rgba(105,130,160,0.13);overflow:visible}.cmh-mask-group.is-dir-box{background:linear-gradient(155deg,rgba(238,244,252,0.95),rgba(255,255,255,0.92));border-color:rgba(178,202,232,0.85)}.cmh-mask-group.is-current-chat{border-color:rgba(126,165,213,0.95);background:linear-gradient(160deg,rgba(235,243,252,0.96),rgba(255,255,255,0.95))}.cmh-mask-grp-head{padding:9px 11px;display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;user-select:none}.cmh-mask-grp-head:hover{background:rgba(244,248,253,0.72)}.cmh-mask-chevron{font-size:11px;color:#6E94C4;flex:0 0 auto}.cmh-mask-grp-title{font-size:12.5px;font-weight:800;color:var(--oreo-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.cmh-mask-grp-body{padding:0 9px 9px;display:flex;flex-direction:column;gap:7px}.cmh-mask-dir-item,.cmh-mask-card{padding:8px 10px;border-radius:13px;background:#ffffff;border:1px solid rgba(214,226,240,0.90);box-shadow:0 2px 7px rgba(105,130,160,0.05);display:flex;flex-direction:column;gap:4px}.cmh-mask-card.is-bound{border-color:#93B5DD;background:rgba(242,247,253,0.96)}.cmh-mask-dir-top,.cmh-mask-card-top{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0}.cmh-mask-dir-name,.cmh-mask-card-title{font-size:12.5px;font-weight:800;color:var(--oreo-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.cmh-mask-snippet{font-size:10.5px;color:var(--oreo-sub);line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmh-mask-dir-row{display:flex;align-items:center;gap:6px;margin-top:2px}.cmh-mask-dir-lbl{font-size:10px;font-weight:750;color:#5479A6;flex:0 0 auto;white-space:nowrap}.cmh-mask-inline-sel{flex:1 1 auto;min-width:0;padding:3.5px 8px;font-size:10.5px;border-radius:9px}.cmh-mask-switches{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.cmh-mask-sw-item{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:5.5px 8px;border-radius:11px;background:rgba(255,255,255,0.78);border:1px solid rgba(255,255,255,0.94);font-size:10px;font-weight:700;color:#5479A6;min-width:0}.cmh-mask-sw-item > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.cmh-combo-wrap{position:relative;flex:1 1 auto;min-width:0;display:flex;align-items:center}.cmh-combo-inline-input{width:100%;padding:4px 24px 4px 9px;font-size:10.5px;border-radius:9px;border:1px solid rgba(208,222,238,0.88);background:rgba(255,255,255,0.96)}.cmh-combo-arrow{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:22px;height:22px;border:0;background:transparent;color:#6E94C4;font-size:11px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}.cmh-combo-arrow.is-sm{width:20px;height:20px;font-size:10px}.cmh-combo-list{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:40;max-height:170px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:rgba(255,255,255,0.98);border:1px solid rgba(176,202,232,0.92);border-radius:11px;padding:4px;box-shadow:0 10px 26px rgba(72,94,122,0.20);display:flex;flex-direction:column;gap:2px}.cmh-combo-list[hidden]{display:none !important}.cmh-combo-item{width:100%;border:0;background:transparent;border-radius:8px;padding:5.5px 8px;text-align:left;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;color:var(--oreo-main);font-weight:600}.cmh-combo-item:hover{background:#EDF3FA;color:#3D6599}.cmh-combo-item.is-selected{background:#E3EEF9;color:#3B679B;font-weight:800}.cmh-combo-item-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.cmh-combo-item-tag{flex:0 0 auto;font-size:9px;font-weight:700;padding:1px 6px;border-radius:999px;background:#EDF3FA;color:#557CAB}.cmh-combo-empty{padding:8px;text-align:center;font-size:10.5px;color:#9C9694}.cmh-card{position:relative;display:flex;align-items:flex-start;gap:9px;padding:10px 12px;border-radius:16px;background:var(--bg-card);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);transition:all .16s ease}@keyframes cmh-new-badge-flash{0%{opacity:0;transform:scale(0.82)}12%{opacity:1;transform:scale(1)}28%{opacity:0.38}44%{opacity:1}60%{opacity:0.42}76%{opacity:1}88%{opacity:0.85}100%{opacity:0;transform:scale(0.88)}}.cmh-name-wrap{display:inline-flex;align-items:center;gap:4px;min-width:0;flex:1 1 auto}.cmh-new-badge{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;pointer-events:none;padding:0 4px;height:14px;border-radius:999px;background:#FDECEF;border:1px solid rgba(226,146,164,0.78);color:#C94D68;font-size:7.5px;font-weight:800;letter-spacing:0.04em;line-height:1;animation:cmh-new-badge-flash 6.2s ease-out forwards}.cmh-card:hover{background:var(--bg-card-hover);box-shadow:0 6px 18px rgba(105,130,160,0.12)}.cmh-card.checked{background:rgba(238,245,252,0.96);border-color:#9BBBE0;box-shadow:0 0 0 1px rgba(132,169,214,0.35)}.cmh-card.is-chatting-now{background:linear-gradient(160deg,rgba(235,243,252,0.96),rgba(255,255,255,0.95));border-color:#96B7DF;box-shadow:0 4px 16px rgba(126,165,213,0.16)}.cmh-chk{width:15px;height:15px;margin:3px 0 0;flex:0 0 auto;accent-color:#7FA5D4;cursor:pointer}.cmh-avatar{width:40px;height:40px;border-radius:11px;flex:0 0 40px;object-fit:cover;background:#EDF3FA;border:1px solid rgba(214,226,240,0.65)}.cmh-avatar-ph{width:40px;height:40px;border-radius:11px;flex:0 0 40px;background:linear-gradient(145deg,#E6EFF8,#F6F8FB);color:#6E94C4;font-weight:800;font-size:13.5px;display:flex;align-items:center;justify-content:center}.cmh-card-body{flex:1;min-width:0}.cmh-card-top{display:flex;align-items:center;justify-content:space-between;gap:6px}.cmh-name{font-size:13px;font-weight:750;color:var(--oreo-title);line-height:1.3;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmh-name:hover{color:#5C83B3;text-decoration:underline}.cmh-star{border:0;background:transparent;padding:0 2px;font-size:15.5px;line-height:1;cursor:pointer;color:#D5D0CE;flex:0 0 auto;transition:transform .14s ease,color .14s ease}.cmh-star:hover{transform:scale(1.1)}.cmh-star.fav{color:#E8AD56}.cmh-meta{margin-top:3px;font-size:10px;color:var(--oreo-muted);display:flex;flex-wrap:wrap;align-items:center;gap:4px}.cmh-uid-btn{border:1px solid rgba(208,222,238,0.8);background:#F2F6FB;color:#6588B4;border-radius:6px;padding:0 4.5px;font-size:9px;font-family:ui-monospace,SFMono-Regular,monospace;cursor:pointer;line-height:1.45}.cmh-uid-btn:hover{background:#E3EEF9;color:#4A71A3}.cmh-pill{display:inline-flex;align-items:center;padding:1px 5.5px;border-radius:999px;font-size:9px;font-weight:650;line-height:1.4}.cmh-pill.active{background:#EAF5EE;color:#488261}.cmh-pill.expired{background:#FDF3E1;color:#A6732C}.cmh-pill.deleted{background:#FDECEF;color:#B85265}.cmh-pill.unknown{background:#F2F3F5;color:#7C7876}.cmh-pill.vis-public{background:#EAF2FA;color:#5C83B3}.cmh-pill.vis-link{background:#EFEFF9;color:#6B72A8}.cmh-pill.vis-private{background:#F5EFF9;color:#8A68A8}.cmh-pill.chatted{background:#F0F4F9;color:#6E88A8}.cmh-pill.unchatted{background:#FCF2E8;color:#B5703E}.cmh-tags{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}.cmh-tag{border:1px solid rgba(214,226,240,0.55);background:#F3F7FC;color:#6783A8;border-radius:999px;padding:1px 5.5px;font-size:8.5px;font-weight:500;line-height:1.35;cursor:pointer;transition:background .14s,color .14s,border-color .14s}.cmh-tag:hover{background:#E1ECF8;color:#476D9E;border-color:rgba(164,192,226,0.8)}.cmh-card-footer{margin-top:6px;padding-top:5px;border-top:1px dashed rgba(208,220,234,0.68);display:flex;align-items:center;gap:5px;flex-wrap:wrap}.cmh-jump-link{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:2.5px 8.5px;border-radius:999px;line-height:1.25;background:#EDF3FA;border:1px solid rgba(196,214,236,0.7);color:#557CAB;font-size:9.5px;font-weight:700;text-decoration:none;cursor:pointer;transition:all .14s;white-space:nowrap}.cmh-jump-link .cmh-svg{width:11px;height:11px;flex:0 0 11px}.cmh-jump-link:hover{background:var(--salt-blue);color:#ffffff;border-color:transparent}.cmh-jump-link.secondary{background:#FAF8F6;color:var(--oreo-sub);border-color:rgba(220,216,212,0.85)}.cmh-jump-link.secondary:hover{background:#EDF3FA;color:#557CAB;border-color:rgba(182,204,230,0.8)}.cmh-author-box{flex-shrink:0;border:1px solid rgba(255,255,255,0.96);border-radius:16px;background:var(--bg-card);overflow:hidden;box-shadow:var(--shadow-card);transition:border-color .16s ease,box-shadow .16s ease}.cmh-author-box.is-open{border-color:rgba(154,184,220,0.90);box-shadow:0 6px 18px rgba(105,130,160,0.13)}.cmh-author-head{padding:10px 12px 9px;display:flex;flex-direction:column;gap:6px;cursor:pointer;transition:background .15s ease}.cmh-author-head:hover{background:rgba(244,248,253,0.72)}.cmh-author-top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}.cmh-author-name-txt{flex:1 1 auto;min-width:0;font-size:13px;font-weight:800;color:var(--oreo-title);line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmh-author-count{flex:0 0 auto;padding:1.5px 8px;border-radius:999px;background:#EAF2FA;color:#547CAB;font-size:10px;font-weight:750;line-height:1.35;white-space:nowrap}.cmh-author-sub{display:flex;align-items:center;flex-wrap:wrap;gap:5px;font-size:10px;color:var(--oreo-muted);line-height:1.3}.cmh-author-ops{margin-top:2px;padding-top:7px;border-top:1px dashed rgba(208,220,234,0.72);display:flex;align-items:center;gap:5px;flex-wrap:wrap}.cmh-author-toggle-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:3px 9px;border-radius:999px;line-height:1.25;background:#EDF3FA;border:1px solid rgba(182,206,234,0.85);color:#4D76A8;font-size:10px;font-weight:750;cursor:pointer;transition:all .14s ease;white-space:nowrap}.cmh-author-toggle-btn .cmh-svg{width:11px;height:11px;flex:0 0 11px}.cmh-author-toggle-btn:hover{background:#E1ECF8;color:#3D6599}.cmh-author-toggle-btn.is-open{background:var(--salt-grad);border-color:transparent;color:#ffffff;box-shadow:0 2px 8px rgba(126,165,213,0.30)}.cmh-author-ops .cmh-jump-link{padding:3px 8.5px;font-size:10px}.cmh-author-ops .cmh-jump-link.is-fav-act{background:linear-gradient(135deg,#EEF4FC,#E5EFFA);border-color:rgba(174,200,230,0.85);color:#4A72A5}.cmh-author-ops .cmh-jump-link.is-fav-act:hover:not(:disabled){background:var(--salt-soft-grad);color:#ffffff;border-color:transparent}.cmh-author-ops .cmh-jump-link:disabled{opacity:0.45;cursor:not-allowed}.cmh-roles-hidden-inv-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 11px;border-radius:13px;background:rgba(255,255,255,0.72);border:1px dashed rgba(186,204,226,0.85);font-size:10.5px;color:#677A8F;line-height:1.4}.cmh-author-body{padding:8px;display:flex;flex-direction:column;gap:7px;background:rgba(242,246,251,0.56);border-top:1px solid rgba(214,226,240,0.65)}.cmh-org-card{padding:11px 12px;border-radius:16px;background:rgba(255,255,255,0.86);border:1px solid rgba(255,255,255,0.96);box-shadow:var(--shadow-card);display:flex;flex-direction:column;gap:8px}.cmh-org-label{font-size:11.5px;font-weight:750;color:var(--oreo-title)}.cmh-org-label-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}.cmh-btn-new-folder{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:3.5px 9px;border-radius:999px;background:#FDECEF;border:1px solid rgba(188,76,96,0.50);color:#9E3245;font-size:10.5px;font-weight:750;line-height:1.2;cursor:pointer;transition:all .15s ease;white-space:nowrap;box-shadow:0 2px 6px rgba(158,50,69,0.10)}.cmh-btn-new-folder .cmh-svg{width:11px;height:11px;flex:0 0 11px;stroke-width:2.4}.cmh-btn-new-folder:hover:not(:disabled){background:#A8384C;color:#ffffff;border-color:transparent;box-shadow:0 3px 10px rgba(168,56,76,0.28)}.cmh-btn-new-folder:disabled{opacity:0.45;cursor:not-allowed}.cmh-jump-link.checkin-btn{background:linear-gradient(135deg,#FBF0DC,#FFF7E8);border-color:rgba(224,174,102,0.85);color:#A66B22}.cmh-jump-link.checkin-btn:hover:not(:disabled){background:var(--caramel-grad);color:#ffffff;border-color:transparent}.cmh-fm-row{border:1px solid rgba(222,232,242,0.8);border-radius:13px;background:rgba(255,255,255,0.90);overflow:hidden}.cmh-fm-head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;background:rgba(240,245,251,0.78)}.cmh-fm-title-btn{flex:1;min-width:0;border:0;background:transparent;padding:0;text-align:left;cursor:pointer;display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:750;color:var(--oreo-title)}.cmh-fm-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmh-fm-cards{padding:6px 8px;display:flex;flex-direction:column;gap:4px;border-top:1px dashed rgba(212,224,238,0.75);max-height:180px;overflow-y:auto}.cmh-fm-card-item{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 7px;border-radius:9px;background:#F7F9FC;font-size:11px}.cmh-fm-mark{background:#D7E6F7;color:#3D5E86;border-radius:3px;padding:0 2px}.cmh-author-credit{margin-top:auto;text-align:center;font-size:9px;line-height:1.45;color:var(--oreo-muted);padding:6px 10px;border-radius:11px;background:rgba(255,255,255,0.66);border:1px solid rgba(255,255,255,0.88)}.cmh-author-credit b{color:var(--oreo-title)}.cmh-credit-mail{border:0;background:transparent;padding:0;margin:0;color:#557CAB;font-size:10px;font-weight:700;cursor:pointer;text-decoration:underline;text-underline-offset:2px}.cmh-credit-mail:hover{color:#3D6291}.cmh-update-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;background:linear-gradient(135deg,rgba(253,244,226,0.92),rgba(232,241,251,0.94));border-bottom:1px solid rgba(255,255,255,0.75);font-size:11px;font-weight:700;color:var(--oreo-title);flex-shrink:0}.cmh-update-banner[hidden]{display:none !important}.cmh-update-actions{display:flex;align-items:center;gap:5px;flex:0 0 auto}.cmh-ver-btn{font-size:9.5px;font-weight:700;color:#5C83B3;background:rgba(255,255,255,0.88);border:1px solid rgba(204,220,238,0.8);padding:2px 7px;border-radius:999px;cursor:pointer;white-space:nowrap;flex:0 0 auto;line-height:1.2;transition:all .15s}.cmh-ver-btn:hover{background:var(--salt-blue);color:#ffffff;border-color:transparent}.cmh-ver-btn.has-new{background:var(--caramel-grad);color:#ffffff;border-color:transparent}.cmh-home-update-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;border-radius:14px;background:rgba(255,255,255,0.78);border:1px solid rgba(255,255,255,0.94);box-shadow:var(--shadow-card);font-size:11px;color:var(--oreo-sub)}.cmh-arch-list{margin-top:7px;padding-top:6px;border-top:1px dashed rgba(208,220,234,0.72);display:flex;flex-direction:column;gap:5px}.cmh-arch-item{display:flex;flex-direction:column;gap:5px;padding:7px 9px;border-radius:12px;background:#F4F7FB;border:1px solid rgba(214,226,240,0.75);font-size:11px}.cmh-arch-item.main-sess{background:#FAF8F5;border-style:dashed}.cmh-arch-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0}.cmh-arch-name{font-weight:700;color:var(--oreo-title);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}.cmh-arch-time{font-size:9.5px;color:var(--oreo-muted);white-space:nowrap;flex:0 0 auto}.cmh-arch-ops{display:flex;align-items:center;gap:5px;flex-wrap:wrap}.cmh-jump-link.danger-soft{background:#FDF2F4;color:#B85265;border-color:rgba(235,190,198,0.85)}.cmh-jump-link.danger-soft:hover{background:#D47888;color:#ffffff;border-color:transparent}.cmh-load-more-bar{display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 6px}.cmh-empty{text-align:center;padding:28px 14px;color:var(--oreo-muted);font-size:11.5px;line-height:1.7}.cmh-log-box{max-height:52vh;overflow-y:auto;padding:8px;border-radius:13px;background:rgba(255,255,255,0.90);border:1px solid var(--border);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;line-height:1.5;display:flex;flex-direction:column;gap:5px}.cmh-log-entry{padding:5px 7px;border-radius:8px;background:#F2F6FB;word-break:break-all;color:var(--oreo-main)}.cmh-log-entry.warn{background:#FDF3E1;color:#9A6824}.cmh-log-entry.error,.cmh-log-entry.err{background:#FDECEF;color:#B3485C}@keyframes cmh-toast-sheen{0%{transform:translateX(-140%) skewX(-20deg);opacity:0}35%{opacity:0.55}100%{transform:translateX(260%) skewX(-20deg);opacity:0}}@keyframes cmh-toast-ring-drain{from{stroke-dashoffset:0}to{stroke-dashoffset:31.42}}#cmh-toast{position:absolute;left:50%;bottom:14px;z-index:25;max-width:calc(100% - 26px);width:max-content;padding:6px 13px 6px 10px;border-radius:999px;overflow:hidden;background:linear-gradient(135deg,rgba(226,237,250,0.72),rgba(250,248,245,0.76));color:#36567D;border:1px solid rgba(255,255,255,0.80);backdrop-filter:blur(20px) saturate(155%);-webkit-backdrop-filter:blur(20px) saturate(155%);font-size:10.5px;font-weight:700;line-height:1.38;text-align:center;box-shadow:0 6px 20px rgba(72,94,122,0.16),inset 0 1px 0 rgba(255,255,255,0.78);opacity:0;pointer-events:none;transform:translateX(-50%) translateY(10px) scale(0.97);will-change:opacity,transform;transition:opacity 0.74s cubic-bezier(0.4,0,0.2,1),transform 0.74s cubic-bezier(0.4,0,0.2,1)}#cmh-toast::after{content:'';position:absolute;inset:0;width:42%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.68),transparent);transform:translateX(-140%) skewX(-20deg);pointer-events:none;opacity:0}#cmh-toast.show{opacity:1;transform:translateX(-50%) translateY(0) scale(1);transition:opacity 0.62s cubic-bezier(0.16,1,0.3,1),transform 0.62s cubic-bezier(0.16,1,0.3,1)}#cmh-toast.show.sheen::after{animation:cmh-toast-sheen 1.15s ease-out 1}.cmh-toast-inner{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;filter:blur(2.5px);opacity:0.35;transition:filter 0.68s cubic-bezier(0.4,0,0.2,1),opacity 0.68s cubic-bezier(0.4,0,0.2,1)}#cmh-toast.show .cmh-toast-inner{filter:blur(0);opacity:1;transition:filter 0.56s cubic-bezier(0.16,1,0.3,1),opacity 0.56s cubic-bezier(0.16,1,0.3,1)}.cmh-toast-text{word-break:break-word}.cmh-toast-ring{width:13px;height:13px;flex:0 0 13px;color:#6491C8;display:block;overflow:visible;filter:drop-shadow(0 0 2.5px rgba(126,174,234,0.45))}#cmh-toast.show .cmh-toast-ring-arc{animation:cmh-toast-ring-drain var(--cmh-toast-dur,3000ms) linear forwards}#cmh-toast.err .cmh-toast-ring{color:#D25268;filter:drop-shadow(0 0 2.5px rgba(224,96,118,0.45))}#cmh-toast.warn .cmh-toast-ring{color:#C98836;filter:drop-shadow(0 0 2.5px rgba(224,164,82,0.45))}#cmh-toast.err{background:linear-gradient(135deg,rgba(253,228,232,0.78),rgba(255,240,242,0.80));border-color:rgba(232,134,148,0.68);color:#B42E42;box-shadow:0 6px 20px rgba(182,68,86,0.18),inset 0 1px 0 rgba(255,255,255,0.74)}#cmh-toast.warn{background:linear-gradient(135deg,rgba(254,242,222,0.78),rgba(255,249,238,0.82));border-color:rgba(232,188,126,0.72);color:#9A6320;box-shadow:0 6px 20px rgba(176,120,44,0.16),inset 0 1px 0 rgba(255,255,255,0.76)}.cmh-modal-mask{position:absolute;inset:0;z-index:30;background:rgba(62,52,49,0.22);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:13px}.cmh-modal{width:100%;max-height:86%;display:flex;flex-direction:column;gap:9px;padding:14px;border-radius:20px;background:linear-gradient(175deg,rgba(232,240,249,0.96),rgba(250,248,245,0.98));border:1.5px solid rgba(255,255,255,0.95);box-shadow:0 18px 44px rgba(72,92,118,0.24)}.cmh-modal-head{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:800;color:var(--oreo-title);font-size:13.5px}.cmh-modal-list{overflow-y:auto;display:flex;flex-direction:column;gap:6px;max-height:48vh}.cmh-folder-row{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,0.92);border:1px solid rgba(226,234,244,0.85);font-size:11.5px;cursor:pointer}.cmh-modal.preview-modal{width:100%;height:94%;max-height:94%;padding:12px;gap:7px}.cmh-pv-title-row{display:flex;align-items:center;gap:6px;min-width:0}.cmh-pv-subbar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:10.5px;color:#677A8F;background:rgba(255,255,255,0.76);border:1px solid rgba(255,255,255,0.94);border-radius:11px;padding:5px 8px}.cmh-pv-warnbar{padding:6px 9px;border-radius:10px;font-size:10.5px;line-height:1.45;background:rgba(253,242,224,0.92);border:1px solid rgba(232,188,126,0.72);color:#8F5B1F;font-weight:650}.cmh-pv-warnbar.danger{background:rgba(253,236,239,0.94);border-color:rgba(226,152,165,0.78);color:#A84054}.cmh-pv-scroll{flex:1 1 0;min-height:0;overflow-y:auto;padding:12px 11px 16px;border-radius:15px;background:#FAF8F4;border:1px solid rgba(214,222,232,0.78);display:flex;flex-direction:column;gap:11px;-webkit-overflow-scrolling:touch;user-select:text}.cmh-pv-scroll::-webkit-scrollbar{width:4px}.cmh-pv-scroll::-webkit-scrollbar-thumb{background:rgba(164,188,216,0.7);border-radius:999px}.cmh-pv-msg{display:flex;flex-direction:column;max-width:86%}.cmh-pv-msg.user{align-self:flex-end;align-items:flex-end}.cmh-pv-msg.assistant{align-self:flex-start;align-items:flex-start}.cmh-pv-msg.system{align-self:center;align-items:center;max-width:94%}.cmh-pv-meta{font-size:10px;color:#928A86;margin-bottom:3px;padding:0 4px;display:flex;align-items:center;gap:6px}.cmh-pv-msg.user .cmh-pv-meta{flex-direction:row-reverse}.cmh-pv-speaker{font-size:11px;font-weight:800;color:#5479A8}.cmh-pv-msg.user .cmh-pv-speaker{color:#5E83B0}.cmh-pv-bubble{padding:10px 13px;border-radius:15px;font-size:13px;line-height:1.80;letter-spacing:0.015em;color:#3D3532;white-space:pre-wrap;word-break:break-word;box-shadow:0 2px 6px rgba(84,72,64,0.06)}.cmh-pv-msg.assistant .cmh-pv-bubble{background:#FFFFFF;border:1px solid rgba(220,226,236,0.85);border-top-left-radius:5px}.cmh-pv-msg.user .cmh-pv-bubble{background:linear-gradient(135deg,#E8F2FC,#DCEAF9);border:1px solid rgba(178,204,234,0.85);border-top-right-radius:5px;color:#2F3C4D}.cmh-pv-msg.system .cmh-pv-bubble{background:rgba(240,243,247,0.9);border:1px dashed rgba(190,204,220,0.85);color:#766E6B;font-size:11.5px;text-align:center}#cmh-scroll-dock{position:fixed;z-index:2147483644;right:22px;bottom:92px;display:flex;flex-direction:column;align-items:center;gap:5px;padding:6px 5px;border-radius:22px;background:linear-gradient(160deg,rgba(224,234,245,0.78),rgba(249,246,242,0.84));backdrop-filter:blur(22px) saturate(165%);-webkit-backdrop-filter:blur(22px) saturate(165%);border:1.5px solid rgba(255,255,255,0.90);box-shadow:0 10px 26px rgba(96,122,152,0.22),inset 0 1px 0 rgba(255,255,255,0.95);user-select:none;touch-action:none;opacity:0.86;transition:opacity .18s ease,box-shadow .18s ease}#cmh-scroll-dock:hover{opacity:1;box-shadow:0 12px 30px rgba(96,122,152,0.30),inset 0 1px 0 rgba(255,255,255,0.98)}#cmh-scroll-dock[hidden]{display:none !important}.cmh-sd-drag{width:24px;height:12px;cursor:move;display:flex;align-items:center;justify-content:center;gap:3px}.cmh-sd-drag span{width:3.5px;height:3.5px;border-radius:50%;background:rgba(126,165,213,0.80)}.cmh-sd-btn{width:38px;padding:5px 2px;border-radius:14px;border:1px solid rgba(255,255,255,0.88);background:rgba(255,255,255,0.74);color:var(--oreo-title);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:9px;font-weight:750;line-height:1.1;cursor:pointer;box-shadow:0 2px 6px rgba(102,124,150,0.08);transition:all .14s ease}.cmh-sd-btn .cmh-svg{width:13px;height:13px;flex:0 0 13px;color:#5E85B5}.cmh-sd-btn:hover{background:#ffffff;color:#4C74A6;transform:translateY(-0.5px)}.cmh-sd-btn.climbing{background:var(--rose-grad);color:#ffffff;border-color:transparent;box-shadow:0 3px 10px rgba(212,120,136,0.32)}.cmh-sd-btn.climbing .cmh-svg{color:#ffffff}.cmh-sd-close{width:24px;height:20px;padding:0;border-radius:999px;border:1px solid rgba(255,255,255,0.82);background:rgba(255,255,255,0.56);color:var(--oreo-muted);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:all .14s}.cmh-sd-close .cmh-svg{width:10px;height:10px;flex:0 0 10px}.cmh-sd-close:hover{background:#FDECEF;color:#C25567;border-color:#F4C4CC}#cmh-round-bubble{position:fixed;top:14px;left:50%;z-index:2147483644;transform:translateX(-50%) translateY(-10px) scale(0.97);max-width:calc(100vw - 24px);display:inline-flex;flex-direction:column;align-items:center;text-align:center;padding:6px 15px 6px 12px;border-radius:999px;background:linear-gradient(135deg,rgba(226,237,250,0.72),rgba(250,248,245,0.76));backdrop-filter:blur(20px) saturate(155%);-webkit-backdrop-filter:blur(20px) saturate(155%);border:1px solid rgba(255,255,255,0.80);box-shadow:0 6px 20px rgba(72,94,122,0.16),inset 0 1px 0 rgba(255,255,255,0.78);color:#3E3431;font-size:11px;font-weight:700;line-height:1.35;opacity:0;pointer-events:none;will-change:opacity,transform;transition:opacity 0.88s cubic-bezier(0.4,0,0.2,1),transform 0.88s cubic-bezier(0.4,0,0.2,1)}#cmh-round-bubble.show{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0) scale(1);transition:opacity 0.74s cubic-bezier(0.16,1,0.3,1),transform 0.74s cubic-bezier(0.16,1,0.3,1)}.cmh-rb-inner{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;filter:blur(3px);opacity:0.32;transition:filter 0.84s cubic-bezier(0.4,0,0.2,1),opacity 0.84s cubic-bezier(0.4,0,0.2,1)}#cmh-round-bubble.show .cmh-rb-inner{filter:blur(0);opacity:1;transition:filter 0.74s cubic-bezier(0.16,1,0.3,1),opacity 0.74s cubic-bezier(0.16,1,0.3,1)}#cmh-round-bubble.is-warn{align-items:center;text-align:center;padding:6px 15px 6px 12px;border-radius:999px;background:linear-gradient(135deg,rgba(253,228,232,0.78),rgba(255,240,242,0.80));border-color:rgba(232,134,148,0.68);color:#B42E42;box-shadow:0 8px 22px rgba(182,68,86,0.20),inset 0 1px 0 rgba(255,255,255,0.74)}#cmh-round-bubble.is-warn.is-expanded{padding:8px 18px 8px;border-radius:22px}.cmh-rb-main{display:inline-flex;align-items:center;justify-content:center;gap:5px;font-size:11.5px;font-weight:750;letter-spacing:0.03em;line-height:1.3;white-space:nowrap}.cmh-rb-subrow{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:1px}.cmh-rb-sub{font-size:9.5px;font-weight:500;letter-spacing:0.025em;color:rgba(154,54,72,0.88);line-height:1.35}.cmh-rb-go{flex:0 0 auto;border:0;border-radius:999px;padding:1.5px 8px;font-size:9.5px;font-weight:700;letter-spacing:0.02em;line-height:1.3;background:linear-gradient(135deg,rgba(226,118,136,0.92),rgba(206,92,112,0.94));color:#ffffff;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(207,95,114,0.24);transition:filter .16s ease,transform .16s ease}.cmh-rb-go:hover{filter:brightness(1.06);transform:translateY(-0.5px)}.cmh-rb-mute{flex:0 0 auto;border:1px solid rgba(218,132,148,0.44);border-radius:999px;padding:1px 6.5px;font-size:9px;font-weight:600;line-height:1.35;background:rgba(255,255,255,0.48);color:rgba(154,58,76,0.78);cursor:pointer;white-space:nowrap;transition:all .16s ease}.cmh-rb-mute:hover{background:rgba(255,255,255,0.82);color:#9F3246;border-color:rgba(208,108,126,0.65)}.cmh-pv-mark{background:#FCE598;color:#3E3431;border-radius:3px;padding:0 2px}.cmh-pv-selbar{position:absolute;z-index:40;display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;background:linear-gradient(135deg,rgba(72,60,56,0.94),rgba(92,126,168,0.94));color:#ffffff;border:1px solid rgba(255,255,255,0.45);box-shadow:0 8px 22px rgba(48,62,82,0.28);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-size:11px;font-weight:700;white-space:nowrap;transform:translateX(-50%)}.cmh-pv-selbar[hidden]{display:none !important}.cmh-pv-selbar button{border:0;background:transparent;color:#ffffff;font-size:11px;font-weight:750;cursor:pointer;display:inline-flex;align-items:center;gap:4px;padding:1px 2px}.cmh-pv-selbar button:hover{opacity:0.88}.cmh-pv-greeting-tag{background:#E7F0FA;color:#4A74A8;border-radius:999px;padding:0 6px;font-size:9.5px;font-weight:750}.cmh-pv-hidden-item{padding:8px 10px;border-radius:12px;background:rgba(255,255,255,0.92);border:1px solid rgba(214,226,240,0.85);display:flex;flex-direction:column;gap:5px;font-size:11px}.cmh-pv-hidden-snippet{color:var(--oreo-sub);font-size:11px;line-height:1.45;white-space:pre-wrap;word-break:break-word;max-height:70px;overflow:hidden;background:#F6F8FB;border-radius:8px;padding:5px 7px}.cmh-pv-pager{display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap;padding-top:2px}.cmh-pv-page-btn{border:1px solid rgba(206,220,236,0.85);background:rgba(255,255,255,0.9);color:#4C4340;border-radius:999px;padding:3px 10px;font-size:11px;font-weight:700;cursor:pointer}.cmh-pv-page-btn:hover:not(:disabled){background:#EDF3FA;color:#4E76A8}.cmh-cap-banner{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;border-radius:14px;background:linear-gradient(135deg,rgba(253,236,239,0.94),rgba(253,244,225,0.94));border:1px solid rgba(226,162,170,0.72);font-size:11px;color:#8F3E4E;line-height:1.45;box-shadow:var(--shadow-card)}.cmh-resize{position:absolute;right:0;bottom:0;width:30px;height:30px;cursor:se-resize;z-index:15;touch-action:none;display:flex;align-items:flex-end;justify-content:flex-end;padding:6px}.cmh-resize::after{content:'';width:11px;height:11px;border-radius:0 0 4px 0;border-right:2.5px solid rgba(132,169,214,0.78);border-bottom:2.5px solid rgba(132,169,214,0.78);display:block}@container cmhpanel (max-width:410px){.cmh-header{padding:9px 10px 7px;gap:4px}.cmh-title-box{gap:4px}.cmh-title{font-size:12px;letter-spacing:0}.cmh-ver-btn{padding:1.5px 5px;font-size:9px}.cmh-head-actions{gap:3px}.cmh-icon-btn{height:21px;padding:0 5.5px;font-size:9.5px}.cmh-icon-btn.sq,.cmh-close{width:21px;height:21px;flex:0 0 21px}.cmh-home-wrap{padding:8px 9px 10px;gap:6px}.cmh-home-main{gap:6px}.cmh-menu-list{gap:6px}.cmh-menu-grid-2{gap:6px}.cmh-menu-tile{padding:7px 9px;gap:3px}.cmh-home-tool-row{padding:7px 10px}.cmh-home-footer{padding-top:2px;gap:4px}.cmh-author-credit{padding:5px 8px}.cmh-home-mid-row{grid-template-columns:74px minmax(0,1fr);gap:6px}.cmh-home-bot-row{grid-template-columns:minmax(0,1fr) 86px;gap:6px}.cmh-roles-hero-title{font-size:12px}.cmh-org-tab{font-size:10px;padding:5.5px 3px}}@media (max-width:640px){#cmh-panel{left:10px;right:auto;top:5vh;width:calc(100vw - 20px);height:min(560px,84vh);height:min(560px,84dvh);border-radius:22px}.cmh-header{padding:9px 10px 7px;gap:4px}.cmh-title{font-size:12px}.cmh-ver-btn{padding:1.5px 5px;font-size:9px}.cmh-head-actions{gap:3px}.cmh-icon-btn{height:22px;padding:0 6px;font-size:9.5px}.cmh-icon-btn.sq,.cmh-close{width:22px;height:22px;flex:0 0 22px}.cmh-input{font-size:12px;padding:6px 10px}.cmh-select{font-size:12px;padding:5px 8px}.cmh-btn{font-size:11px;padding:5px 9px}#cmh-fab.is-ball{width:36px;height:36px}#cmh-toast{font-size:10px;padding:5px 11px 5px 9px;max-width:calc(100% - 22px)}}@keyframes cmh-sc-spin-cw{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes cmh-sc-spin-ccw{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}@keyframes cmh-sc-core-pulse{0%,100%{transform:scale(0.95);opacity:0.92}50%{transform:scale(1.06);opacity:1}}@keyframes cmh-sc-twinkle{0%,100%{transform:scale(0.55);opacity:0.18}48%{transform:scale(1.16);opacity:1}72%{transform:scale(0.86);opacity:0.64}}@keyframes cmh-star-breathe-white{0%,100%{filter:drop-shadow(0 0 2.5px rgba(255,255,255,0.92)) drop-shadow(0 0 4.5px rgba(126,174,234,0.42))}50%{filter:drop-shadow(0 0 4.5px rgba(255,255,255,1)) drop-shadow(0 0 8px rgba(132,184,244,0.74))}}@keyframes cmh-star-breathe-red{0%,100%{filter:drop-shadow(0 0 2.5px rgba(255,230,235,0.92)) drop-shadow(0 0 5px rgba(224,86,110,0.58))}50%{filter:drop-shadow(0 0 4.5px rgba(255,240,242,1)) drop-shadow(0 0 10px rgba(232,74,102,0.92))}}@keyframes cmh-warn-bubble-glow{0%,100%{box-shadow:0 8px 22px rgba(196,68,90,0.22),0 0 10px rgba(236,106,128,0.24),inset 0 1px 0 rgba(255,255,255,0.72)}50%{box-shadow:0 8px 24px rgba(196,68,90,0.30),0 0 18px rgba(236,94,118,0.48),inset 0 1px 0 rgba(255,255,255,0.86)}}@keyframes cmh-prog-star-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes cmh-prog-star-bloom{0%{transform:translateY(-50%) scale(1)}45%{transform:translateY(-50%) scale(1.38) rotate(45deg)}100%{transform:translateY(-50%) scale(1) rotate(90deg)}}@keyframes cmh-diamond-relay-side{0%,100%{transform:rotate(45deg) scale(1);background:rgba(255,255,255,0.94);border-color:#6E97C9}38%{transform:rotate(225deg) scale(1.22);background:#ffffff;border-color:#4E82C2}72%{transform:rotate(225deg) scale(1);background:rgba(255,255,255,0.94);border-color:#6E97C9}}@keyframes cmh-diamond-relay-mid{0%,100%{transform:rotate(45deg) scale(1);background:#7CA5D6;border-color:#ffffff}38%{transform:rotate(225deg) scale(1.24);background:#5389CB;border-color:#ffffff}72%{transform:rotate(225deg) scale(1);background:#7CA5D6;border-color:#ffffff}}@keyframes cmh-pop-star-right{0%{opacity:0;transform:translate(0,4px) scale(0.35) rotate(0deg)}22%{opacity:1;transform:translate(12px,-8px) scale(1.16) rotate(45deg)}72%{opacity:0.92;transform:translate(20px,-22px) scale(0.95) rotate(110deg)}100%{opacity:0;transform:translate(25px,-32px) scale(0.45) rotate(150deg)}}@keyframes cmh-pop-star-left{0%{opacity:0;transform:translate(0,4px) scale(0.35) rotate(0deg)}22%{opacity:1;transform:translate(-12px,-8px) scale(1.16) rotate(-45deg)}72%{opacity:0.92;transform:translate(-20px,-22px) scale(0.95) rotate(-110deg)}100%{opacity:0;transform:translate(-25px,-32px) scale(0.45) rotate(-150deg)}}@keyframes cmh-pop-star-up{0%{opacity:0;transform:translate(0,2px) scale(0.35) rotate(0deg)}24%{opacity:1;transform:translate(0,-14px) scale(1.18) rotate(45deg)}72%{opacity:0.92;transform:translate(2px,-28px) scale(0.95) rotate(110deg)}100%{opacity:0;transform:translate(4px,-38px) scale(0.45) rotate(150deg)}}.cmh-star-emblem{width:24px;height:24px;flex:0 0 24px;color:#6B97CC;overflow:visible;filter:drop-shadow(0 0 3px rgba(255,255,255,0.92)) drop-shadow(0 0 5px rgba(126,174,234,0.48));animation:cmh-star-breathe-white 3.6s ease-in-out infinite}.cmh-star-emblem .cmh-sc-outer{transform-origin:14px 14px;animation:cmh-sc-spin-cw 20s linear infinite}.cmh-star-emblem .cmh-sc-inner{transform-origin:14px 14px;animation:cmh-sc-spin-ccw 15s linear infinite}.cmh-star-emblem .cmh-sc-core{transform-origin:14px 14px;animation:cmh-sc-core-pulse 3.4s ease-in-out infinite}.cmh-star-emblem .cmh-sc-spark1{transform-origin:22.8px 6px;animation:cmh-sc-twinkle 3.0s ease-in-out infinite}.cmh-star-emblem .cmh-sc-spark2{transform-origin:5.2px 21.8px;animation:cmh-sc-twinkle 3.0s ease-in-out 1.5s infinite}#cmh-fab.is-ball:hover .cmh-star-emblem{color:#5586C4;filter:drop-shadow(0 0 4.5px rgba(255,255,255,1)) drop-shadow(0 0 8px rgba(124,178,242,0.78))}#cmh-fab.is-bg-running .cmh-fab-run-dot{display:none}#cmh-fab.is-ball.is-bg-running .cmh-star-emblem .cmh-sc-outer{animation-duration:7.5s}#cmh-fab.is-ball.is-bg-running .cmh-star-emblem .cmh-sc-inner{animation-duration:5.5s}#cmh-fab.is-ball.is-bg-running .cmh-star-emblem .cmh-sc-core{animation:cmh-sc-spin-cw 2.8s linear infinite}.cmh-fab-thread{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:4px 0}.cmh-fab-thread::before{content:'';position:absolute;top:0;bottom:0;left:50%;width:1px;transform:translateX(-50%);background:linear-gradient(180deg,transparent 0%,rgba(126,165,213,0.56) 50%,transparent 100%)}.cmh-fab-diamond{position:relative;z-index:1;width:3.8px;height:3.8px;transform:rotate(45deg);border:1px solid #6E97C9;background:rgba(255,255,255,0.90)}.cmh-fab-diamond.is-mid{width:5px;height:5px;background:#7CA5D6;border-color:#ffffff}#cmh-fab.is-bg-running .cmh-fab-diamond.is-top{animation:cmh-diamond-relay-side 1.95s ease-in-out 0s infinite}#cmh-fab.is-bg-running .cmh-fab-diamond.is-mid{animation:cmh-diamond-relay-mid 1.95s ease-in-out 0.34s infinite}#cmh-fab.is-bg-running .cmh-fab-diamond.is-bot{animation:cmh-diamond-relay-side 1.95s ease-in-out 0.68s infinite}.cmh-fab-burst{position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:3}.cmh-fab-pop-star{position:absolute;top:50%;left:50%;width:15px;height:15px;margin:-7.5px 0 0 -7.5px;display:inline-flex;align-items:center;justify-content:center;color:#6B9AD2;filter:drop-shadow(0 0 3px rgba(255,255,255,1)) drop-shadow(0 0 6px rgba(132,184,246,0.72));opacity:0}.cmh-fab-pop-star .cmh-svg{width:100%;height:100%;flex:0 0 100%}.cmh-fab-pop-star.is-sub1{width:9px;height:9px;margin:-13px 0 0 -3px}.cmh-fab-pop-star.is-sub2{width:8px;height:8px;margin:3px 0 0 -5px}#cmh-fab.is-left-bar .cmh-fab-pop-star{left:78%;animation:cmh-pop-star-right 1.55s cubic-bezier(0.22,0.68,0.36,1) forwards}#cmh-fab.is-right-bar .cmh-fab-pop-star{left:22%;animation:cmh-pop-star-left 1.55s cubic-bezier(0.22,0.68,0.36,1) forwards}#cmh-fab.is-ball .cmh-fab-pop-star{top:26%;animation:cmh-pop-star-up 1.55s cubic-bezier(0.22,0.68,0.36,1) forwards}#cmh-fab .cmh-fab-pop-star.is-sub1{animation-delay:0.14s;animation-duration:1.45s}#cmh-fab .cmh-fab-pop-star.is-sub2{animation-delay:0.28s;animation-duration:1.38s}.cmh-title-star{display:inline-flex;align-items:center;justify-content:center;flex:0 0 18px;width:18px;height:18px}.cmh-title-star .cmh-star-emblem{width:18px;height:18px;flex:0 0 18px}.cmh-lume-divider{display:flex;align-items:center;justify-content:center;gap:6px;padding:1px 6px;pointer-events:none;user-select:none}.cmh-lume-divider::before{content:'';flex:1;height:1px;background:linear-gradient(90deg,transparent 0%,rgba(132,169,214,0.46) 100%)}.cmh-lume-divider::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(132,169,214,0.46) 0%,transparent 100%)}.cmh-lume-moon{display:inline-flex;align-items:center;justify-content:center;width:11px;height:11px;flex:0 0 11px;color:#7EA5D5}.cmh-lume-moon .cmh-svg{width:11px;height:11px;flex:0 0 11px}.cmh-lume-dot{width:3px;height:3px;border-radius:50%;flex:0 0 3px;background:rgba(132,169,214,0.65)}.cmh-rb-star{position:relative;display:inline-flex;align-items:center;justify-content:center;width:19px;height:19px;flex:0 0 19px;margin-right:1px}.cmh-rb-star::before{content:'';position:absolute;inset:-4px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,0.82) 0%,rgba(154,198,248,0.24) 48%,transparent 74%);pointer-events:none}.cmh-rb-star .cmh-star-emblem{position:relative;z-index:1;width:19px;height:19px;flex:0 0 19px;color:#6290C8}#cmh-round-bubble.is-warn{animation:cmh-warn-bubble-glow 2.8s ease-in-out infinite}#cmh-round-bubble.is-warn .cmh-rb-star::before{background:radial-gradient(circle,rgba(255,232,236,0.82) 0%,rgba(232,88,112,0.36) 50%,transparent 76%)}#cmh-round-bubble.is-warn .cmh-rb-star .cmh-star-emblem{color:#D13D56;animation:cmh-star-breathe-red 2.6s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.cmh-star-emblem,.cmh-star-emblem .cmh-sc-outer,.cmh-star-emblem .cmh-sc-inner,.cmh-star-emblem .cmh-sc-core,.cmh-star-emblem .cmh-sc-spark1,.cmh-star-emblem .cmh-sc-spark2,.cmh-progress-track.is-running .cmh-progress-star .cmh-svg,.cmh-progress-track.is-done .cmh-progress-star,#cmh-fab.is-bg-running .cmh-fab-diamond,.cmh-fab-pop-star,#cmh-round-bubble.is-warn,#cmh-toast.show::after,.cmh-gf-astro-outer,.cmh-status-astro-outer,#cmh-toast.show .cmh-toast-ring-arc{animation:none !important}}`;
let host,shadow,fab,scrollDock,roundBubbleEl,panel,headerTitleBoxEl,updateBannerEl,listEl,controlsEl,statusWrapEl,statusEl,progressFillEl,bgHintEl,toastEl;let toastTimer=0;let statusFadeTimer=0;
const TOAST_RING_SVG=`<svg class="cmh-toast-ring" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.4"/><circle class="cmh-toast-ring-arc" cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="31.42" stroke-dashoffset="0" transform="rotate(-90 7 7)"/></svg>`;
function showToast(msg,tone='ok'){if(!toastEl)return;clearTimeout(toastTimer);const stay=3000;const toneCls=tone==='err'?'err':tone==='warn'?'warn':'';toastEl.className=toneCls;toastEl.style.setProperty('--cmh-toast-dur',`${stay}ms`);toastEl.innerHTML=`<span class="cmh-toast-inner">${TOAST_RING_SVG}<span class="cmh-toast-text">${escHtml(String(msg||''))}</span></span>`;
void toastEl.offsetWidth;requestAnimationFrame(()=> {if(toastEl)toastEl.className=`show sheen ${toneCls}`.trim();});toastTimer=setTimeout(()=> {toastEl?.classList.remove('show','sheen');},stay);}
function hasActiveBackgroundTask(){return Boolean(
state.scanning||
state.pageBusy||
state.recheckingUnchatted||
state.silentRunning||
state.recheckingInvalid||
state.quickArchiveBusy||
state.orgBusy||
state.folderMgrLoading||
state.orphanScanning||
state.chatScanning||
state.chatRecentSyncing||
state.chatGreetRunning||
state.archiveScanning||
state.statsBatchScanning||
state.roleStatsLoadingIds.size>0||
state.archiveLoadingIds.size>0||
state.archiveExportJob||
state.exportBusy||
state.accountSwitching||
state.accountCheckinRunning||
state.accountRefreshingId||
state.followListLoading||
state.followBatchRefreshing||
state.followGreetRunning||
state.followRefreshingIds.size>0||
state.ledgerBusy||
state.maskBusy||
state.cloudNamesSyncing
);}
let wasBgRunning=false;let lastFabBurstAt=0;let bgHintRaf=0;let bgHintRemainingMs=0;let bgHintPaused=false;let bgHintLastTick=0;let bgHintShownForRun=false;let progressBarShownInRun=false;let progressFinishing=false;let progressFinishTimer=0;function stopBgHintCountdown(collapse=true){if(bgHintRaf){cancelAnimationFrame(bgHintRaf);bgHintRaf=0;}
bgHintPaused=false;if(bgHintEl){bgHintEl.classList.remove('is-paused');if(collapse)bgHintEl.classList.add('is-collapsed');}
}
function startBgHintCountdown(totalMs=3000){if(!bgHintEl)return;stopBgHintCountdown(false);bgHintRemainingMs=totalMs;bgHintLastTick=performance.now();bgHintEl.classList.remove('is-collapsed');const tick=(now)=> {if(!bgHintEl|| !hasActiveBackgroundTask()){stopBgHintCountdown(true);return;}
if(!bgHintPaused){const dt=Math.min(250,Math.max(0,now-bgHintLastTick));bgHintRemainingMs=Math.max(0,bgHintRemainingMs-dt);if(bgHintRemainingMs<=0){stopBgHintCountdown(true);return;}
}
bgHintLastTick=now;bgHintRaf=requestAnimationFrame(tick);};bgHintRaf=requestAnimationFrame(tick);}
function triggerFabDoneSparkle(){if(!fab)return;const now=Date.now();if(now-lastFabBurstAt<1200)return;lastFabBurstAt=now;fab.querySelector('.cmh-fab-burst')?.remove();const burst=document.createElement('span');burst.className='cmh-fab-burst';burst.setAttribute('aria-hidden','true');
burst.innerHTML=`<span class="cmh-fab-pop-star">${ico('miniStar')}</span><span class="cmh-fab-pop-star is-sub1">${ico('miniStar')}</span><span class="cmh-fab-pop-star is-sub2">${ico('miniStar')}</span>`;fab.appendChild(burst);setTimeout(()=> {burst.remove();},1800);}
const STATUS_FADE_MS=3000;const PROGRESS_FINISH_HOLD_MS=280;function cancelProgressFinishHold(){clearTimeout(progressFinishTimer);progressFinishTimer=0;progressFinishing=false;}
function resetProgressBarVisual(){state.progressPct=0;if(progressFillEl){progressFillEl.style.width='0%';const track=progressFillEl.parentElement;if(track){track.hidden=true;track.classList.remove('has-pct','is-running','is-done');}
}
}
function syncBackgroundRunningUI(){const running=hasActiveBackgroundTask();const justStarted=!wasBgRunning&&running;const justFinished=wasBgRunning&& !running;wasBgRunning=running;if(fab){fab.classList.toggle('is-bg-running',running);fab.title=running
?'角色卡小助手ᗜ×ᗜ（任务后台运行中，点击展开查看）'
:'角色卡小助手ᗜ×ᗜ（点击展开，可拖动吸附边缘）';if(justFinished)triggerFabDoneSparkle();}
if(running){cancelProgressFinishHold();stopStatusBarCountdown(true);if(state.progressPct>0)progressBarShownInRun=true;}
const track=progressFillEl?.parentElement;if(track&& !progressFinishing){const showTrack=running&&state.progressPct>0;track.hidden=!showTrack;track.classList.toggle('has-pct',showTrack);track.classList.toggle('is-running',showTrack);if(!showTrack){track.classList.remove('is-done');}
}
if(bgHintEl){if(running&& (justStarted|| !bgHintShownForRun)){bgHintShownForRun=true;startBgHintCountdown(3000);}else if(!running){bgHintShownForRun=false;stopBgHintCountdown(true);}
}
if(justFinished){const hadBar=progressBarShownInRun;progressBarShownInRun=false;if(hadBar&&statusWrapEl&& !statusWrapEl.classList.contains('is-hidden')){cancelProgressFinishHold();progressFinishing=true;stopStatusBarCountdown(true);state.progressPct=100;if(progressFillEl){progressFillEl.style.width='100%';if(track){track.hidden=false;track.classList.add('has-pct');
track.classList.remove('is-running','is-done');void track.offsetWidth;track.classList.add('is-done');}
}
progressFinishTimer=setTimeout(()=> {progressFinishTimer=0;progressFinishing=false;if(hasActiveBackgroundTask())return;resetProgressBarVisual();if(statusWrapEl&& !statusWrapEl.classList.contains('is-hidden')){scheduleStatusBarAutoFade(STATUS_FADE_MS);}
},PROGRESS_FINISH_HOLD_MS);}else{resetProgressBarVisual();if(statusWrapEl&& !statusWrapEl.classList.contains('is-hidden')){scheduleStatusBarAutoFade(STATUS_FADE_MS);}
}
}
}
let statusFadeRaf=0;let statusFadeRemainingMs=0;let statusFadePaused=false;let statusFadeLastTick=0;let statusAstroEl=null;let statusTextEl=null;function stopStatusBarCountdown(hideAstro=true){clearTimeout(statusFadeTimer);statusFadeTimer=0;if(statusFadeRaf){cancelAnimationFrame(statusFadeRaf);statusFadeRaf=0;}
statusFadePaused=false;statusWrapEl?.classList.remove('is-paused');if(hideAstro&&statusAstroEl)statusAstroEl.hidden=true;}
function scheduleStatusBarAutoFade(delayMs=STATUS_FADE_MS){if(progressFinishing)return;stopStatusBarCountdown(true);if(!statusWrapEl)return;if(delayMs<=0||hasActiveBackgroundTask())return;const track=progressFillEl?.parentElement;if(track)track.hidden=true;const totalMs=Math.max(1000,Number(delayMs)||STATUS_FADE_MS);const RING_CIRC=51.52;
const ringEl=statusAstroEl?.querySelector('.cmh-status-astro-ring');const numEl=statusAstroEl?.querySelector('.cmh-status-astro-num');statusFadeRemainingMs=totalMs;statusFadeLastTick=performance.now();let lastShownSec=Math.ceil(totalMs/1000);if(statusAstroEl)statusAstroEl.hidden=false;if(ringEl)ringEl.style.strokeDashoffset='0';if(numEl)numEl.textContent=String(lastShownSec);
statusFadeTimer=1;const tick=(now)=> {if(!statusWrapEl||statusWrapEl.classList.contains('is-hidden')||hasActiveBackgroundTask()||progressFinishing){stopStatusBarCountdown(true);return;}
if(!statusFadePaused){const dt=Math.min(250,Math.max(0,now-statusFadeLastTick));statusFadeRemainingMs=Math.max(0,statusFadeRemainingMs-dt);const ratio=statusFadeRemainingMs/totalMs;if(ringEl)ringEl.style.strokeDashoffset=(RING_CIRC*(1-ratio)).toFixed(2);const sec=Math.max(1,Math.ceil(statusFadeRemainingMs/1000));if(numEl&&sec!==lastShownSec){lastShownSec=sec;
numEl.textContent=String(sec);}
if(statusFadeRemainingMs<=0){stopStatusBarCountdown(false);if(!hasActiveBackgroundTask()&&statusWrapEl){statusWrapEl.classList.add('is-hidden');resetProgressBarVisual();}
return;}
}
statusFadeLastTick=now;statusFadeRaf=requestAnimationFrame(tick);};statusFadeRaf=requestAnimationFrame(tick);}
function revealStatusBar(autoFadeMs=0){syncBackgroundRunningUI();if(!statusWrapEl)return;statusWrapEl.classList.remove('is-hidden');if(!progressFinishing){scheduleStatusBarAutoFade(autoFadeMs);}
}
function setStatus(text,tone='info',silentSync=false){state.statusText=text;state.statusTone=tone;if(statusEl){statusEl.className=`cmh-status-line ${tone}`;if(statusTextEl){statusTextEl.textContent=String(text||'');}else{statusEl.textContent=String(text||'');}
}
syncBackgroundRunningUI();if(!silentSync&&statusWrapEl){if(hasActiveBackgroundTask()){revealStatusBar(0);}else{revealStatusBar(STATUS_FADE_MS);}
}
}
function setProgress(phaseText,pct,silentSync=false){state.phaseText=phaseText;const clampedPct=Math.max(0,Math.min(100,Number(pct)||0));const running=hasActiveBackgroundTask();if(running){state.progressPct=clampedPct;if(clampedPct>0)progressBarShownInRun=true;}else if(!progressFinishing){state.progressPct=clampedPct;}
if(progressFillEl&& !progressFinishing){progressFillEl.style.width=`${state.progressPct}%`;const track=progressFillEl.parentElement;if(track){const showTrack=running&&state.progressPct>0;track.hidden=!showTrack;track.classList.toggle('has-pct',showTrack);if(running&&state.progressPct>=100){track.classList.remove('is-done');void track.offsetWidth;track.classList.add('is-done');
}else{track.classList.remove('is-done');}
}
}
syncBackgroundRunningUI();if(!silentSync&&statusWrapEl){if(!running&&state.progressPct>=100){revealStatusBar(STATUS_FADE_MS);}else if(running){revealStatusBar(0);}
}
}
let nameSyncGuideTimer=0;let nameSyncGuideRaf=0;function dismissNameSyncGuidePopover(immediate=false){clearTimeout(nameSyncGuideTimer);nameSyncGuideTimer=0;if(nameSyncGuideRaf){cancelAnimationFrame(nameSyncGuideRaf);nameSyncGuideRaf=0;}
const el=panel?.querySelector('.cmh-guide-float');if(!el)return;if(immediate){el.remove();return;}
el.classList.remove('show');el.classList.add('hiding');setTimeout(()=>el.remove(),760);}
function showNameSyncGuidePopover(initialStatus='正在同步共享原名库...'){if(!panel)return null;dismissNameSyncGuidePopover(true);const TOTAL_MS=10000;const RING_R=10.6;const RING_CIRC=+(2*Math.PI*RING_R).toFixed(2);const card=document.createElement('div');card.className='cmh-guide-float';
card.innerHTML=`
      <div class="cmh-gf-head">
        <span style="display:inline-flex;align-items:center;gap:5px;color:#446B9C;">${ico('cloudSync')}<span>找回原名 · 同步与共享说明</span></span>
        <button type="button" class="cmh-close" data-gf-close style="width:22px;height:22px;flex:0 0 22px;" title="关闭">${ico('close')}</button>
      </div>
      <div class="cmh-gf-status" data-gf-status>${escHtml(initialStatus)}</div>
      <div style="font-size:10px;color:#5D6E82;line-height:1.52;display:flex;flex-direction:column;gap:2px;">
        <div style="font-weight:750;color:#3E3431;">关于共享投稿：</div>
        <div>1. 自愿参与，欢迎共创资料库，但<b style="color:#C25567;">不确定的原名请勿投稿</b>，在备注界面可取消勾选「共享投稿」仅本地自用；</div>
        <div>2. <b style="color:#C25567;">最新通过审核的资料约有 3～5 分钟同步延迟</b>，已收录的投稿换设备/切账号只需点击一键同步即可读取。</div>
      </div>
      <div class="cmh-gf-item">
        <div><b>已下架角色：</b>推荐在「当前对话 / 存档整理 · 已下架」预览对话辨认后，点击「改备注」（自选是否共享）。</div>
        <div class="cmh-gf-btns">
          <button type="button" class="cmh-jump-link" data-gf-jump="chat-removed"><span>当前对话·已下架</span>${ico('arrowRight')}</button>
          <button type="button" class="cmh-jump-link" data-gf-jump="arch-removed"><span>存档·已下架</span>${ico('arrowRight')}</button>
        </div>
      </div>
      <div class="cmh-gf-item">
        <div><b>默认名作者（mufyer）：</b>前往「收藏整理 · 按作者整理 → 扫描作者列表」，辨认后点击「改备注」（自选是否共享）。</div>
        <div class="cmh-gf-btns">
          <button type="button" class="cmh-jump-link" data-gf-jump="org-authors"><span>收藏·按作者</span>${ico('arrowRight')}</button>
        </div>
      </div>
      <div class="cmh-gf-foot">
        <span class="cmh-gf-paused-tip">已暂停</span>
        <div class="cmh-gf-astrolabe" title="10 秒后自动渐隐（鼠标悬停暂停）">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <g class="cmh-gf-astro-outer">
              <circle cx="18" cy="18" r="15.2" fill="none" stroke="#8EB3DE" stroke-width="0.85" stroke-dasharray="2.1 2.5" opacity="0.78"/>
              <path d="M18,1.1 L19.05,2.75 L18,4.4 L16.95,2.75 Z" fill="#ffffff" stroke="#6B96CA" stroke-width="0.65"/>
              <path d="M18,31.6 L19.05,33.25 L18,34.9 L16.95,33.25 Z" fill="#ffffff" stroke="#6B96CA" stroke-width="0.65"/>
              <circle cx="33.2" cy="18" r="1.0" fill="#7CA6D8" opacity="0.85"/>
              <circle cx="2.8" cy="18" r="1.0" fill="#7CA6D8" opacity="0.85"/>
            </g>
            <circle cx="18" cy="18" r="${RING_R}" fill="rgba(255,255,255,0.68)" stroke="rgba(164,192,224,0.34)" stroke-width="1.35"/>
            <circle class="cmh-gf-astro-ring" cx="18" cy="18" r="${RING_R}" fill="none" stroke="#6390C6" stroke-width="1.65" stroke-linecap="round" stroke-dasharray="${RING_CIRC}" stroke-dashoffset="0" transform="rotate(-90 18 18)"/>
          </svg>
          <span class="cmh-gf-astro-num">10</span>
        </div>
      </div>
    `;
panel.appendChild(card);void card.offsetWidth;requestAnimationFrame(()=> {requestAnimationFrame(()=> {if(card.isConnected)card.classList.add('show');});});const ringEl=card.querySelector('.cmh-gf-astro-ring');const numEl=card.querySelector('.cmh-gf-astro-num');let remainingMs=TOTAL_MS;let isPaused=false;let lastTick=performance.now();let lastShownSec=10;
const tickCountdown=(now)=> {if(!card.isConnected){nameSyncGuideRaf=0;return;}
if(!isPaused){const dt=Math.min(250,Math.max(0,now-lastTick));remainingMs=Math.max(0,remainingMs-dt);const ratio=remainingMs/TOTAL_MS;if(ringEl){ringEl.style.strokeDashoffset=(RING_CIRC*(1-ratio)).toFixed(2);}
const sec=Math.ceil(remainingMs/1000);if(numEl&&sec!==lastShownSec){lastShownSec=sec;numEl.textContent=String(sec);}
if(remainingMs<=0){nameSyncGuideRaf=0;dismissNameSyncGuidePopover(false);return;}
}
lastTick=now;nameSyncGuideRaf=requestAnimationFrame(tickCountdown);};nameSyncGuideRaf=requestAnimationFrame(tickCountdown);let touchLocked=false;const setGuidePaused=(flag)=> {isPaused=Boolean(flag);if(!isPaused)lastTick=performance.now();card.classList.toggle('is-paused',isPaused);};const onOutsideTouch=(ev)=> {if(!card.isConnected){
panel?.removeEventListener('pointerdown',onOutsideTouch,true);return;}
if(touchLocked&& !card.contains(ev.target)){touchLocked=false;setGuidePaused(false);}
};panel?.addEventListener('pointerdown',onOutsideTouch,true);card.addEventListener('mouseenter',()=> {if(!touchLocked)setGuidePaused(true);});card.addEventListener('mouseleave',()=> {if(!touchLocked)setGuidePaused(false);});card.addEventListener('pointerdown',(ev)=> {if(ev.pointerType!=='touch'||ev.target.closest('button, a'))return;touchLocked=!touchLocked;
setGuidePaused(touchLocked);});card.querySelector('[data-gf-close]')?.addEventListener('click',()=> {panel?.removeEventListener('pointerdown',onOutsideTouch,true);dismissNameSyncGuidePopover(false);});card.querySelector('[data-gf-jump="chat-removed"]')?.addEventListener('click',()=> {dismissNameSyncGuidePopover(true);state.chatScopeFilter='removed';
state.chatStatusFilter='all';navigateTo('chat');});card.querySelector('[data-gf-jump="arch-removed"]')?.addEventListener('click',()=> {dismissNameSyncGuidePopover(true);state.archiveFilterMode='removed';navigateTo('archives');});card.querySelector('[data-gf-jump="org-authors"]')?.addEventListener('click',()=> {dismissNameSyncGuidePopover(true);state.orgSubTab='pick';
navigateTo('organize');});return{setStatusText:(msg,isWarn=false)=> {const stEl=card.querySelector('[data-gf-status]');if(!stEl|| !card.isConnected)return;stEl.textContent=String(msg||'');stEl.classList.toggle('warn',Boolean(isWarn));},};}
function openBillGuidePopover(targetAcc=null,options={}){if(!panel)return;dismissNameSyncGuidePopover(true);const{yesterdayFirst=false,preloaded=null}=options;const TOTAL_MS=10000;const RING_R=10.6;const RING_CIRC=+(2*Math.PI*RING_R).toFixed(2);const curMatched=findMatchedSavedAccount();
const initLabel=targetAcc?.note||curMatched?.note||state.currentAccountInfo?.username||'当前账号';const formatCurrencyCellsHtml=(freeVal,paidVal,showFreeCol,showPaidCol,zeroText='0')=> {if(showFreeCol&&showPaidCol){const freeCell=freeVal>0
?`<span class="cmh-bill-free">-${escHtml(formatGemNumber(freeVal))} 猫粮</span>`
:`<span class="cmh-bill-empty">—</span>`;const paidCell=paidVal>0
?`<span class="cmh-bill-paid">-${escHtml(formatGemNumber(paidVal))} 罐头</span>`
:`<span class="cmh-bill-empty">—</span>`;return freeCell+paidCell;}
if(showFreeCol){return freeVal>0
?`<span class="cmh-bill-free">-${escHtml(formatGemNumber(freeVal))} 猫粮</span>`
:`<span class="cmh-bill-empty">${escHtml(zeroText)}</span>`;}
if(showPaidCol){return paidVal>0
?`<span class="cmh-bill-paid">-${escHtml(formatGemNumber(paidVal))} 罐头</span>`
:`<span class="cmh-bill-empty">${escHtml(zeroText)}</span>`;}
return`<span class="cmh-bill-empty">${escHtml(zeroText)}</span>`;};const renderSectionCard=(bucket,titlePrefix)=> {const showFreeCol=bucket.freeSpent>0||bucket.models.some((m)=>m.freeSpent>0);const showPaidCol=bucket.paidSpent>0||bucket.models.some((m)=>m.paidSpent>0);const singleCls=(showFreeCol&&showPaidCol)?'':' is-single';const rowsHtml=bucket.models.length
?bucket.models.map((m)=>`
            <div class="cmh-bill-row">
              <span class="cmh-bill-model" title="${escHtml(m.name)}">
                <span class="cmh-bill-model-name">${escHtml(m.name)}</span>
                <span class="cmh-bill-model-cnt">×${m.count}</span>
              </span>
              <span class="cmh-bill-amts${singleCls}">${formatCurrencyCellsHtml(m.freeSpent,m.paidSpent,showFreeCol,showPaidCol)}</span>
            </div>
          `).join('')
:`<div style="font-size:10.5px;color:#9C9694;padding:2px 0;">暂无消耗记录</div>`;
return`
        <div class="cmh-gf-item" style="gap:5px;padding:7px 9px;">
          <div class="cmh-bill-section-head">
            <span>${escHtml(titlePrefix)}（${escHtml(bucket.date)} · ${bucket.count} 笔）</span>
            <span class="cmh-bill-amts${singleCls}">${formatCurrencyCellsHtml(bucket.freeSpent,bucket.paidSpent,showFreeCol,showPaidCol,'0')}</span>
          </div>
          ${rowsHtml}
        </div>
      `;
};const card=document.createElement('div');card.className='cmh-guide-float';
card.innerHTML=`
      <div class="cmh-gf-head">
        <span style="display:inline-flex;align-items:center;gap:5px;color:#446B9C;">${ico('log')}<span data-bill-title>口粮消耗账单 · ${escHtml(initLabel)}</span></span>
        <button type="button" class="cmh-close" data-gf-close style="width:22px;height:22px;flex:0 0 22px;" title="关闭">${ico('close')}</button>
      </div>
      <div class="cmh-gf-status" data-bill-status>账单计算中…</div>
      <div style="font-size:10px;color:#5D6E82;line-height:1.48;">
        自动统计消耗（按 00:00 刷新），<b style="color:#C25567;">点击卡片文字或鼠标悬停可暂停倒计时</b>。
      </div>
      <div class="cmh-bill-scroll" data-bill-body>
        <div class="cmh-gf-item" style="text-align:center;color:#7A8A9D;padding:14px 8px;">正在读取今日与昨日流水，请稍候...</div>
      </div>
      <div class="cmh-gf-foot">
        <span class="cmh-gf-paused-tip">已暂停</span>
        <div class="cmh-gf-astrolabe" title="10 秒后自动渐隐（悬停或轻触暂停）">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <g class="cmh-gf-astro-outer">
              <circle cx="18" cy="18" r="15.2" fill="none" stroke="#8EB3DE" stroke-width="0.85" stroke-dasharray="2.1 2.5" opacity="0.78"/>
              <path d="M18,1.1 L19.05,2.75 L18,4.4 L16.95,2.75 Z" fill="#ffffff" stroke="#6B96CA" stroke-width="0.65"/>
              <path d="M18,31.6 L19.05,33.25 L18,34.9 L16.95,33.25 Z" fill="#ffffff" stroke="#6B96CA" stroke-width="0.65"/>
              <circle cx="33.2" cy="18" r="1.0" fill="#7CA6D8" opacity="0.85"/>
              <circle cx="2.8" cy="18" r="1.0" fill="#7CA6D8" opacity="0.85"/>
            </g>
            <circle cx="18" cy="18" r="${RING_R}" fill="rgba(255,255,255,0.68)" stroke="rgba(164,192,224,0.34)" stroke-width="1.35"/>
            <circle class="cmh-gf-astro-ring" cx="18" cy="18" r="${RING_R}" fill="none" stroke="#6390C6" stroke-width="1.65" stroke-linecap="round" stroke-dasharray="${RING_CIRC}" stroke-dashoffset="0" transform="rotate(-90 18 18)"/>
          </svg>
          <span class="cmh-gf-astro-num">10</span>
        </div>
      </div>
    `;
panel.appendChild(card);void card.offsetWidth;requestAnimationFrame(()=> {requestAnimationFrame(()=> {if(card.isConnected)card.classList.add('show');});});const ringEl=card.querySelector('.cmh-gf-astro-ring');const numEl=card.querySelector('.cmh-gf-astro-num');const titleEl=card.querySelector('[data-bill-title]');const statusBarEl=card.querySelector('[data-bill-status]');
const bodyEl=card.querySelector('[data-bill-body]');let remainingMs=TOTAL_MS;let isPaused=false;let touchLocked=false;let loading=false;let lastTick=performance.now();let lastShownSec=10;const resetCountdown=()=> {remainingMs=TOTAL_MS;lastTick=performance.now();lastShownSec=10;if(ringEl)ringEl.style.strokeDashoffset='0';if(numEl)numEl.textContent='10';};
const setPaused=(flag)=> {isPaused=Boolean(flag);if(!isPaused)lastTick=performance.now();card.classList.toggle('is-paused',isPaused);};const onOutsideTouch=(ev)=> {if(!card.isConnected){panel?.removeEventListener('pointerdown',onOutsideTouch,true);return;}
if(touchLocked&& !card.contains(ev.target)){touchLocked=false;setPaused(false);}
};panel.addEventListener('pointerdown',onOutsideTouch,true);const tickCountdown=(now)=> {if(!card.isConnected){nameSyncGuideRaf=0;panel?.removeEventListener('pointerdown',onOutsideTouch,true);return;}
if(!isPaused&& !loading){const dt=Math.min(250,Math.max(0,now-lastTick));remainingMs=Math.max(0,remainingMs-dt);const ratio=remainingMs/TOTAL_MS;if(ringEl)ringEl.style.strokeDashoffset=(RING_CIRC*(1-ratio)).toFixed(2);const sec=Math.max(1,Math.ceil(remainingMs/1000));if(numEl&&sec!==lastShownSec){lastShownSec=sec;numEl.textContent=String(sec);}
if(remainingMs<=0){nameSyncGuideRaf=0;panel?.removeEventListener('pointerdown',onOutsideTouch,true);dismissNameSyncGuidePopover(false);return;}
}
lastTick=now;nameSyncGuideRaf=requestAnimationFrame(tickCountdown);};nameSyncGuideRaf=requestAnimationFrame(tickCountdown);card.addEventListener('mouseenter',()=> {if(!touchLocked)setPaused(true);});card.addEventListener('mouseleave',()=> {if(!touchLocked)setPaused(false);});card.addEventListener('pointerdown',(ev)=> {
if(ev.pointerType!=='touch'||ev.target.closest('button, a'))return;touchLocked=!touchLocked;setPaused(touchLocked);});card.querySelector('[data-gf-close]')?.addEventListener('click',()=> {panel?.removeEventListener('pointerdown',onOutsideTouch,true);dismissNameSyncGuidePopover(false);});const applyBillData=(data)=> {if(!card.isConnected)return;const{label,bill,balance}=data;
if(titleEl)titleEl.textContent=`口粮消耗账单 · ${label}`;if(statusBarEl){statusBarEl.classList.remove('warn');const remParts=[];if(balance?.freeGem!=null)remParts.push(`猫粮 ${formatGemCompact(balance.freeGem)}`);if(balance?.paidGem!=null)remParts.push(`罐头 ${formatGemCompact(balance.paidGem)}`);const remStr=remParts.length
?`当前剩余：${remParts.join(' · ')}`
:(balance?.totalGem!=null?`当前剩余：${formatGemCompact(balance.totalGem)}`:'');statusBarEl.hidden=!remStr;statusBarEl.textContent=remStr;}
if(bodyEl){const todayHtml=renderSectionCard(bill.today,'今日消耗');const yesterdayHtml=renderSectionCard(bill.yesterday,'昨日消耗总计');bodyEl.innerHTML=yesterdayFirst?`${yesterdayHtml}${todayHtml}`:`${todayHtml}${yesterdayHtml}`;}
resetCountdown();};const fetchAndRender=async(usePreloaded=false)=> {if(usePreloaded&&preloaded){applyBillData(preloaded);return;}
loading=true;if(statusBarEl){statusBarEl.hidden=false;statusBarEl.classList.remove('warn');statusBarEl.textContent='账单计算中…';}
try{const data=await loadAccountBillData(targetAcc);applyBillData(data);}catch(err){if(!card.isConnected)return;const reason=String(err?.message||err);if(statusBarEl){statusBarEl.hidden=false;statusBarEl.classList.add('warn');statusBarEl.textContent=`读取流水失败：${reason}`;}
if(bodyEl){
bodyEl.innerHTML=`
            <div class="cmh-gf-item" style="gap:6px;padding:9px 10px;color:#8F5B1F;">
              <div>${escHtml(reason)}</div>
              <div class="cmh-gf-btns"><button type="button" class="cmh-jump-link" data-bill-refresh><span>重试拉取</span>${ico('arrowRight')}</button></div>
            </div>
          `;
bodyEl.querySelector('[data-bill-refresh]')?.addEventListener('click',()=>void fetchAndRender(false));}
resetCountdown();}finally{loading=false;lastTick=performance.now();}
};void fetchAndRender(Boolean(preloaded));}
function navigateTo(viewName){dismissNameSyncGuidePopover(true);if(state.view==='follow'&&viewName!=='follow'){clearManualFollowLookups();}
state.view=viewName;if(viewName==='accounts'){void syncCurrentAccountSnapshot(true);}
if(viewName==='follow'){void enterFollowViewAutoRun();}
if(viewName==='masks'){const ctx=getCurrentChatContextForMasks();if(ctx.roleId&& !state.maskExpandedGroups.size){state.maskExpandedGroups.add(ctx.roleId);}
if(!state.maskSiteCache.length&&authToken&& !state.maskBusy){void fetchAllSiteMasks().then(()=> {if(state.view==='masks')renderMainList();}).catch(()=> {});}
}
if(viewName==='page'&& !state.pageRoles.length&& !isAuthorProfilePage()&& !/^\/chat(?:\/|$)/i.test(W.location.pathname)&& !state.pageBusy){void requestFiberScanAsync(400).then((rows)=> {if(rows.length&& !state.pageRoles.length){replaceCapturedPageRows(rows);}
});}
if(viewName==='organize'&& !state.orgFolders.length){void refreshOrgFolders(true).then(()=>renderAll());}
if(viewName==='chat'){void syncRecentChatsTwoDays(false);}
if(viewName==='archives'){const hasAnyCachedArchive=[...state.archiveMap.values()].some((v)=>Array.isArray(v)&&v.length>0);if(!hasAnyCachedArchive&&state.roles.length&&state.archiveFilterMode==='has'){state.archiveFilterMode='all';}
}
renderAll();}
function openExportModal(){const old=panel.querySelector('.cmh-modal-mask');if(old)old.remove();const allN=state.roles.length;const validN=state.roles.filter((r)=> !isRoleInvalid(r)).length;const missingShareN=state.roles.filter((r)=> !isRoleInvalid(r)&& !r.shareCode&& !state.shareCodeCache.has(r.id)).length;const mask=document.createElement('div');
mask.className='cmh-modal-mask';
mask.innerHTML=`
      <div class="cmh-modal">
        <div class="cmh-modal-head">
          <span style="display:inline-flex;align-items:center;gap:5px;">${ico('export')}<span>选择导出方式</span></span>
          <button type="button" class="cmh-close" data-close aria-label="关闭">${ico('close')}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;overflow-y:auto;min-height:0;flex:1 1 auto;padding-right:2px;">
          <div style="padding:9px 10px;border-radius:11px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;flex-shrink:0;">
            <div style="font-size:12px;font-weight:750;color:#3E3431;">1. 极简角色清单（Word .docx · 无链接）</div>
            <div style="font-size:11px;color:#96908E;line-height:1.5;">纯文字清爽盘点各作者名下角色（支持「收藏夹 → 作者 → 角色」或「作者 → 角色」），删除/下架卡片统一列在文末「已失效」。</div>
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn primary flex1" data-exp="word-simple-folders">${ico('folder')}<span>按收藏夹导出</span></button>
              <button type="button" class="cmh-btn sky flex1" data-exp="word-simple-all" ${!allN?'disabled':''}>${ico('book')}<span>按全部导出 (${allN})</span></button>
            </div>
          </div>

          <div style="padding:9px 10px;border-radius:11px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;flex-shrink:0;">
            <div style="font-size:12px;font-weight:750;color:#3E3431;">2. 全部角色卡明细（Excel）</div>
            <div style="font-size:11px;color:#96908E;line-height:1.5;">导出全部 12 项完整信息（角色名、作者/UID、状态、可见性、标签、角色与会话链接等）。</div>
            <button type="button" class="cmh-btn" style="border-color:#B5CCE6;color:#4A71A3;" data-exp="all" ${!allN?'disabled':''}>${ico('download')}<span>导出全部角色卡（${allN} 张）</span></button>
          </div>

          <div style="padding:9px 10px;border-radius:11px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;flex-shrink:0;">
            <div style="font-size:12px;font-weight:750;color:#3E3431;">3. 按收藏夹分类导出（Excel）</div>
            <div style="font-size:11px;color:#96908E;line-height:1.5;">优先按当前收藏夹分组（收藏夹名 → 作者 → 角色名与链接），不在任何收藏夹中的归为「未收藏」。</div>
            <button type="button" class="cmh-btn" style="border-color:#B5CCE6;color:#4A71A3;" data-exp="folders">${ico('folder')}<span>按收藏夹分类导出</span></button>
          </div>

          <div style="padding:9px 10px;border-radius:11px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;flex-shrink:0;">
            <div style="font-size:12px;font-weight:750;color:#3E3431;">4. 分享链接目录（Word .docx）</div>
            <div style="font-size:11px;color:#96908E;line-height:1.5;">按「作者名（UID）→ 角色名：分享链接」分组排版，失效/已删除角色在文末单独列出。${missingShareN?`<br><span style="color:#6C94C4;">提示：有 ${missingShareN} 张有效卡待查询分享码，导出时会自动补全并缓存。</span>`:''}</div>
            <button type="button" class="cmh-btn" style="border-color:#8FB3DF;color:#5C83B3;" data-exp="word" ${!allN?'disabled':''}>${ico('link')}<span>导出带链接 Word 目录（${validN} 有效 / ${allN-validN} 失效）</span></button>
          </div>

          <div id="exp-progress-box" style="display:none;padding:8px 10px;border-radius:10px;background:#F1F6FC;border:1px solid #C2D6EC;font-size:11px;color:#557CAB;line-height:1.5;flex-shrink:0;">
            <div id="exp-progress-text">正在准备导出...</div>
            <button type="button" class="cmh-btn" id="exp-skip-sc" style="display:none;margin-top:6px;padding:3px 8px;font-size:11px;">跳过剩余分享码查询，立即生成 Word</button>
          </div>
        </div>
      </div>
    `;
panel.appendChild(mask);const disableAllBtns=(flag)=> {mask.querySelectorAll('[data-exp]').forEach((b)=> {b.disabled=flag;});};const progressBox=mask.querySelector('#exp-progress-box');const progressText=mask.querySelector('#exp-progress-text');const skipBtn=mask.querySelector('#exp-skip-sc');
mask.addEventListener('click',(e)=> {if(e.target===mask&& !state.exportBusy)mask.remove();});mask.querySelector('[data-close]').onclick=()=> {if(!state.exportBusy)mask.remove();};mask.querySelector('[data-exp="word-simple-folders"]').onclick=async()=> {disableAllBtns(true);progressBox.style.display='block';progressText.textContent='正在读取收藏夹并整理极简清单...';
await exportMinimalWordDocx('folders',(msg)=> {progressText.textContent=msg;});mask.remove();};mask.querySelector('[data-exp="word-simple-all"]').onclick=async()=> {disableAllBtns(true);progressBox.style.display='block';progressText.textContent='正在生成极简 Word 清单...';await exportMinimalWordDocx('all',(msg)=> {progressText.textContent=msg;});mask.remove();};
mask.querySelector('[data-exp="all"]').onclick=()=> {mask.remove();exportRolesExcel();};mask.querySelector('[data-exp="folders"]').onclick=async()=> {disableAllBtns(true);progressBox.style.display='block';progressText.textContent='正在读取收藏夹与其中的角色...';await exportByFoldersExcel((msg)=> {progressText.textContent=msg;});mask.remove();};
mask.querySelector('[data-exp="word"]').onclick=async()=> {disableAllBtns(true);progressBox.style.display='block';let skipFlag=false;if(missingShareN>0){skipBtn.style.display='inline-block';skipBtn.onclick=()=> {skipFlag=true;skipBtn.disabled=true;skipBtn.textContent='正在生成 Word...';};}
await exportCleanWordDocx({fetchMissingShareCodes:true,onStep:(msg)=> {progressText.textContent=msg;},isSkipRequested:()=>skipFlag,});mask.remove();};}
function openGuideModal(){const old=panel.querySelector('.cmh-modal-mask');if(old)old.remove();const guides={home:{title:'主页说明',items:[
['找回原名','一键同步共享资料库，自动还原库中已收录的默认名作者（mufyer）与已下架角色名称。'],['人设面具','本地无限保存按角色分类的面具，拆分「我的描述」与跨账号共享的「通用指令库」，支持拼装应用与导入导出。'],['侧边悬浮条','拖动至屏幕左右边缘自动贴边，可悬置在页面任意位置，点击可展开或收起面板；任务运行期间点「×」收起仍会在后台继续执行（请勿刷新网页），悬浮条会有动画提示。'],['账号管理','支持保存多个账号备注、一键切换、一键签到并查看剩余口粮与会员状态，可打开扣费即时提醒。'],['角色总览×一键SayHi','查看本账号可打开的角色状态、找回角色、一键打招呼，支持按作者分组查看。'],['当前页收藏','查看当前网页刷新的角色，支持只看未收藏、按作者分组、批量一键收藏与按作者快捷建夹/归夹。'],
['收藏整理','支持按作者整理、按角色或标签整理、排查不在收藏夹的角色与管理收藏夹。'],['当前对话','检测各角色当前正在进行的主对话，排查支持预览导出、无记录排查与聊天页轮数提醒气泡。'],['存档整理','管理角色的历史存档，提供载入、改名、删除、快捷预览、阅读模式编辑、双版本导出与跨档轮数参考。','※ 该界面的载入、更改备注或删除会同步修改本账号数据，请谨慎操作。'],['快捷追更','快速查看关注作者列表，并支持输入 UID 查询关注作者作品；置顶作者自动查上新，支持一键收藏/归夹与快捷打招呼。'],['翻页小工具','开启常驻半透明悬浮翻页条，支持「连翻」自动上滑加载长对话、「回顶」与「回底」。'],
['使用说明 / 导出角色 / 日志','顶栏提供使用说明、导出角色与一键调尺寸（也可拖动右下角自由缩放）；运行日志与更新记录位于主页底部「检查更新」右侧。'],['云端更新','推荐篡改猴、Stay等支持链接安装的插件，后台每 30 分钟自动检测新版，有新版时会弹出更新提示，也可手动点击检查更新。'],],},roles:{title:'角色总览×一键SayHi · 说明',items:[
['扫描与增量更新','「扫描全部角色」刷新全号状态、可见性与标签；「增量更新」只扫新增角色，速度更快。'],['分类筛选与归档','支持全部、公开、仅链接、聊过未藏、收藏未聊、已失效 6 类切换；「全部」支持一键归入「有效卡」，已失效支持复查恢复或归入「链接已失效」。'],['收藏未聊 · 一键打招呼','可先「复查未聊」排除已有存档的角色，支持自定义招呼语与随机间隔，后台用 MUMU-1.5 静默发送。'],['搜索与按作者分组','支持搜角色名、作者、UID 或空格组合 #标签；开启「按作者」时自动隐藏失效卡，支持按作者收藏与筛选 mufyer。'],],},page:{title:'当前页收藏 · 说明',items:[
['自动捕获当前页','浏览发现页、搜索页或作者主页时自动读取；未显示可点「扫描当前页角色」或下方「刷新当前网页以重新捕获」。'],['核对收藏状态','逐张核对真实收藏状态；在作者主页建议先核对再筛选未收藏。'],['筛选与按作者归夹','「只看未收藏」与「按作者查看」可同时开启；点每组「按作者收藏」可仅收藏、新建夹或归入已有夹，顶栏全选仅作用于已展开分组。'],],},organize:{title:'收藏整理 · 说明',items:[
['按作者整理','点「扫描作者列表」按 UID 分组，勾选作品后选夹或一键以作者名新建并归入（默认名作者支持改备注与投稿）。'],['按角色/标签整理','搜角色名、作者或空格组合 #标签，也可粘贴角色链接/ID 查询，勾选后归入收藏夹。'],['未在收藏夹','一键排查已收藏但未归入任何收藏夹的角色，勾选后批量归夹。'],['管理收藏夹','支持新增、搜索夹名或角色、筛选空夹、单张移出，以及多选/全选一键批量删除收藏夹（均不取消角色收藏）。'],],},follow:{title:'快捷追更 · 说明',items:[
['关注同步与自动查上新','进入自动同步关注作者；有置顶则自动刷置顶作者，无置顶且关注少于 5 人时自动全刷。上新作者左上角标红 NEW，展开后新卡置顶并闪烁。'],['按 UID 查作者与关注','在搜索栏粘贴作者 UID 或主页链接点「查UID」临时拉取作品；未关注作者可直接点「关注」，清空搜索或离开页面自动清理临时卡片。'],['仅链接折叠与一键收藏','展开作品后，当前账号可打开的仅链接角色默认折叠在虚线框底部；点作者「一键收藏」自动排除已藏并支持直接收藏或归夹。'],['快捷打招呼','可单点角色右下角「Hi」立刻静默发送，或跨作者多选后点顶部「一键静默打招呼」。'],],},chat:{title:'当前对话 · 说明',items:[
['主对话检测与导出','检测各角色当前主对话轮数（不含历史存档），支持快捷预览与导出原版/纯净版；正在聊天的角色自动置顶，超 450 轮会高亮提醒。'],['对话轮数提醒气泡','默认开启（可在主页「当前对话」卡片右下角开关）：进聊天页顶部轻量显示轮数，超 450 轮变红并提供「去导出」入口。'],['无记录排查与排序','切「无记录」可找出实际为空的会话并勾选补发打招呼；支持按最近聊过、最久未聊与轮数最多排序。'],],},archives:{title:'存档整理 · 说明',items:[
['扫描或单卡查看','点「扫描全部存档」统计全号存档，也可搜索单个角色点「查看存档」读取。'],['估算轮数与初识','默认按存档数降序；点顶部「估算轮数」或单卡「统计轮数」可查看累计对话轮数与初识日期。'],['载入 / 预览 / 改名 / 删除','点「载入」设为当前对话并打开；点「预览」进入小说阅读模式（支持隐藏/折叠片段、改名与删除），已下架角色支持改备注。','※ 该界面的载入、更改备注或删除会同步修改本账号数据，请谨慎操作。'],['双版本导出','分页拉取完整存档内容，支持导出原版或纯净阅读版 .txt，途中可随时停止并保存已读。'],],},accounts:{title:'账号管理 · 说明',items:[
['保存与编辑账号','支持保存多个账号并设备注，点右上角「编辑」可修改备注、邮箱或密码；密码仅存于本地，仅在登录和签到时发往官方接口。'],['即时扣费提醒','顶部开关默认开启（按账号记忆）：每条回复结算后在侧边栏旁飘出扣费数值（免费猫粮海盐蓝、付费罐头柔玫瑰粉）。'],['账单速览与口粮统计','「账单速览」查看今日/昨日消耗（00:00 刷新）；「口粮统计」按日期、角色、模型与存档反查流水明细。'],['签到与切号隔离','进入自动刷新当前号状态，按凌晨 04:00 周期判定签到状态；一键切号会自动隔离各号本地数据。'],],},masks:{title:'人设面具 · 说明',items:[
['面具暂存处（预设·未分类）与克隆副本','「面具暂存处」固定在通用指令库下方，统一收纳扫入、预设与克隆的面具；点卡片「复制」会克隆副本到暂存处并自动清空记忆区域，归入具体角色后即可搭配通用指令。'],['三段式描述、缩略导语与结束标签','编辑面具拆分人设、记忆、全局指令三段；记忆导语锁定时缩略显示标题（写入平台保留完整两行，可解锁修改），底部可按需锁定结束标签（如 </CHAR_INFO>），留空不影响使用。'],['应用并绑定与同步删平台','点「应用并绑定」同步平台并设为使用中面具（自动置顶）；带「平台已有」标签的面具删除时，可选择仅删本地或同步删除平台槽位。'],
['账号隔离与导入/导出','通用指令库跨账号共享，面具库与角色绑定按账号独立隔离（切号不会丢失，切回原样出现）；右上角「导入/导出」支持 JSON 恢复与 Word 导出。'],],},ledger:{title:'口粮统计 · 说明',items:[
['查询与刷新流水','选日期点「查询」读取官方流水（平台最多开放最近 10 页）并自动匹配角色与存档；聊完点「刷新流水」即可更新。'],['点表一键筛选','点击「角色消耗」表任意角色行即可只看该角色明细，再点或点「清除筛选」恢复；多选可展开「角色筛选」。'],['自动匹配与待归属','保持勾选「含自动匹配」可自动归类；无法唯一判定的扣费暂放「待归属」，可在底部点「候选」或「归属」手动确认。'],['高级设置与补查','模型默认自动对应；补查历史角色可在「高级设置与补查」搜选角色名补查，点「导出」保存 JSON 备份。'],],},};const g=guides[state.view]||guides.home;const st=computeLocalStorageUsage();updateGuideBackupDot(false);
const hasTempCache=(st.greetingCount>0||st.followCardCount>0);
const storageCardHtml=`
      <div style="padding:9px 10px;border-radius:11px;background:${st.shouldShowDot?'rgba(255,244,246,0.95)':'linear-gradient(145deg,rgba(236,243,251,0.92),rgba(255,255,255,0.94))'};border:1px solid ${st.shouldShowDot?'rgba(232,168,180,0.9)':'rgba(186,208,234,0.85)'};font-size:11.5px;line-height:1.5;display:flex;flex-direction:column;gap:5px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <span style="font-weight:800;color:${st.shouldShowDot?'#B6465A':'#446B9C'};">本地存储占用：约 ${escHtml(formatBytesCompact(st.totalBytes))}</span>
          <span style="font-size:10px;color:#677A8F;font-weight:700;">脚本库 ${st.gmOk?'✓':'×'} · 本地库 ${st.idbOk?'✓':'×'}</span>
        </div>
        <div style="font-size:10.5px;color:#5D6E82;">
          当前账号：面具 ${st.maskCount} 个（${escHtml(formatBytesCompact(st.masksBytes))}）· 通用指令 ${st.dirCount} 套 · 角色缓存 ${st.roleCount} 张 · 临时快照 ${escHtml(formatBytesCompact(st.tempCacheBytes))}
        </div>
        <div style="font-size:10px;color:#7A8B9E;">
          已启用双保险存储，清浏览器缓存或升级重装均保留；切号按账号独立隔离不丢失。
        </div>
        ${st.reasons.length?`<div style="font-size:10.5px;color:#C25567;font-weight:700;">※ ${escHtml(st.reasons.join('；'))}</div>`:''}
        <div style="display:flex;align-items:center;justify-content:flex-end;gap:6px;flex-wrap:wrap;margin-top:1px;">
          ${st.shouldShowDot?`<button type="button" class="cmh-jump-link secondary" id="guide-ack-dot" style="font-size:10.5px;">暂不提醒</button>`:''}
          ${hasTempCache?`<button type="button" class="cmh-jump-link secondary" id="guide-clear-temp" style="font-size:10.5px;" title="仅清理开场白原文与快捷追更作品快照，不动面具、指令、账号与备注">清理临时缓存</button>`:''}
          <button type="button" class="cmh-jump-link" id="guide-backup-masks" style="font-size:10.5px;">${ico('download')}<span>备份面具 JSON</span></button>
        </div>
      </div>
    `;
const mask=document.createElement('div');mask.className='cmh-modal-mask';
mask.innerHTML=`
      <div class="cmh-modal" style="max-height:86%;">
        <div class="cmh-modal-head">
          <span>${escHtml(g.title)}</span>
          <button type="button" class="cmh-close" data-close>${ico('close')}</button>
        </div>
        <div class="cmh-modal-list" style="max-height:60vh;gap:7px;">
          ${storageCardHtml}
          ${g.items.map(([action,result,warnNote])=>`
            <div style="padding:8px 10px;border-radius:10px;background:#fff;border:1px solid var(--border);font-size:12px;line-height:1.55;">
              <div style="font-weight:800;color:#5C83B3;margin-bottom:2px;">${escHtml(action)}</div>
              <div style="color:#524946;">${escHtml(result)}</div>
              ${warnNote?`<div style="margin-top:3px;font-size:11px;color:#C25567;font-weight:650;">${escHtml(warnNote)}</div>`:''}
            </div>
          `).join('')}
        </div>
        <div class="cmh-btn-row" style="justify-content:flex-end;">
          <button type="button" class="cmh-btn primary" data-close>我知道了</button>
        </div>
      </div>
    `;
panel.appendChild(mask);mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>mask.remove();});mask.querySelector('#guide-backup-masks')?.addEventListener('click',()=> {exportMaskBackupJson();mask.remove();});mask.querySelector('#guide-clear-temp')?.addEventListener('click',async()=> {
const cleaned=await clearTemporaryCachesFromGuide();if(cleaned){mask.remove();openGuideModal();}
});mask.querySelector('#guide-ack-dot')?.addEventListener('click',()=> {acknowledgeBackupDot(st);showToast('已关闭本次备份红点提醒（空间显著增长时会再次提醒）','ok');mask.remove();});}
function openLogModal(){const old=panel.querySelector('.cmh-modal-mask');if(old)old.remove();let tab='all';const mask=document.createElement('div');mask.className='cmh-modal-mask';panel.appendChild(mask);const renderLogBody=()=> {const shownLogs=diagLogs.slice().reverse();const bodyHtml=tab==='changelog'
?(SCRIPT_CHANGELOG.length
?`<div class="cmh-log-box" style="font-family:inherit;">
                ${SCRIPT_CHANGELOG.slice(0,5).map((item)=>`
                  <div class="cmh-log-entry" style="padding:8px 9px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                      <b style="font-size:12px;color:#3E3431;">v${escHtml(item.version)}</b>
                      <span style="font-size:10px;color:#96908E;">${escHtml(item.date||'')}</span>
                    </div>
                    ${(item.added|| []).length?`<div style="font-size:11px;color:#4C4340;margin-top:3px;"><b>新增：</b>${item.added.map((t)=>`<div style="padding-left:8px;">· ${escHtml(t)}</div>`).join('')}</div>`:''}
                    ${(item.fixed|| []).length?`<div style="font-size:11px;color:#4C4340;margin-top:3px;"><b>修复：</b>${item.fixed.map((t)=>`<div style="padding-left:8px;">· ${escHtml(t)}</div>`).join('')}</div>`:''}
                  </div>
                `).join('')}
              </div>`
:`<div class="cmh-log-box" style="font-family:inherit;"><div class="cmh-empty" style="padding:26px 12px;">暂无更新记录</div></div>`)
:`<div class="cmh-log-box">
            ${shownLogs.length?shownLogs.map((x)=> {const ts=new Date(x.t).toLocaleTimeString('zh-CN',{hour12:false});return`<div class="cmh-log-entry ${escHtml(x.level)}"><b>[${ts}]</b> ${escHtml(x.msg)}${x.detail?`<div style="opacity:.82;margin-top:2px;">↳ ${escHtml(x.detail)}</div>`:''}</div>`;
}).join(''):'<div class="cmh-empty" style="padding:20px;">暂无运行记录</div>'}
          </div>`;
mask.innerHTML=`
        <div class="cmh-modal" style="max-height:86%;">
          <div class="cmh-modal-head">
            <span style="display:inline-flex;align-items:center;gap:5px;">${ico('log')} 日志</span>
            <button type="button" class="cmh-close" data-close>${ico('close')}</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
            <button type="button" class="cmh-sub-pill ${tab==='all'?'active':''}" data-log-tab="all">运行记录 (${diagLogs.length})</button>
            <button type="button" class="cmh-sub-pill ${tab==='changelog'?'active':''}" data-log-tab="changelog">更新内容</button>
          </div>
          ${tab!=='changelog'?`
            <div class="cmh-tip-text" style="background:rgba(255,255,255,0.72);padding:6px 9px;border-radius:10px;border:1px solid var(--border);">
              当前版本 v${escHtml(SCRIPT_VERSION)} · 页面同步：${pageBridgeStatus==='active'?'正常':'兼容模式'}（已隐藏登录凭证）。
            </div>
          `:''}
          ${bodyHtml}
          ${tab!=='changelog'?`
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn primary flex1" id="log-copy">复制日志</button>
              <button type="button" class="cmh-btn" id="log-download">导出</button>
              <button type="button" class="cmh-btn" id="log-clear">清空</button>
            </div>
          `:''}
        </div>
      `;
mask.querySelector('[data-close]').onclick=()=>mask.remove();mask.querySelectorAll('[data-log-tab]').forEach((b)=> {b.onclick=()=> {tab=b.dataset.logTab;renderLogBody();};});mask.querySelector('#log-clear')?.addEventListener('click',()=> {diagLogs=[];saveDiagLogs();renderLogBody();showToast('已清空日志','ok');});mask.querySelector('#log-copy')?.addEventListener('click',async()=> {
const text=buildDiagReportText(false);const ok=await copyToClipboard(text);showToast(ok?'已复制日志':'复制失败，请点击「导出」保存',ok?'ok':'err');});mask.querySelector('#log-download')?.addEventListener('click',()=> {const text=buildDiagReportText(false);const blob=new Blob([text],{type:'text/plain;charset=utf-8'});const dateStr=new Date().toISOString().slice(0,10);
downloadBlobFile(`角色卡小助手_日志_${dateStr}.txt`,blob);showToast('已导出日志','ok');});};mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});renderLogBody();}
const PV_PORTAL_CSS=`#cmh-pv-portal{position:fixed !important;inset:0 !important;z-index:2147483647 !important;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;color:#4C4340;color-scheme:light}#cmh-pv-portal *{box-sizing:border-box}#cmh-pv-portal button,#cmh-pv-portal input{font-family:inherit}#cmh-pv-portal .cmh-svg{width:12px;height:12px;flex:0 0 12px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:inline-block;vertical-align:middle}#cmh-pv-portal .cmh-pvp-mask{position:fixed;inset:0;pointer-events:auto;overflow:hidden;overscroll-behavior:none;background:rgba(62,52,49,0.30);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);display:flex;align-items:center;justify-content:center;padding:12px}#cmh-pv-portal .cmh-pvp-dialog{width:min(560px,100%);max-width:100%;min-width:0;overflow:hidden;max-height:90vh;max-height:90dvh;display:flex;flex-direction:column;gap:8px;padding:13px;border-radius:20px;background:linear-gradient(175deg,rgba(232,240,249,0.98),rgba(250,248,245,0.99));border:1.5px solid rgba(255,255,255,0.96);box-shadow:0 20px 52px rgba(72,92,118,0.28);color:#4C4340}#cmh-pv-portal .cmh-pvp-dialog.is-reader{width:min(640px,100%);height:min(860px,92vh);max-height:92vh}#cmh-pv-portal .cmh-pvp-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:800;color:#3E3431;font-size:14px}#cmh-pv-portal .cmh-pvp-close{width:28px;height:28px;padding:0;flex:0 0 28px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(255,255,255,0.92);background:rgba(255,255,255,0.88);color:#D24D61;cursor:pointer;transition:all .15s ease}#cmh-pv-portal .cmh-pvp-close:hover{background:#FDECEF;color:#B83549;border-color:#F4C4CC}#cmh-pv-portal .cmh-pvp-subbar{display:flex;flex-direction:column;gap:6px;font-size:10.5px;color:#677A8F;background:rgba(255,255,255,0.78);border:1px solid rgba(255,255,255,0.95);border-radius:12px;padding:7px 9px}#cmh-pv-portal .cmh-pvp-grp-row{display:flex;align-items:center;gap:5px;flex-wrap:wrap}#cmh-pv-portal .cmh-pvp-grp-lbl{font-size:9.5px;font-weight:750;color:#6B86A6;background:rgba(232,241,250,0.85);border:1px solid rgba(196,214,236,0.65);border-radius:7px;padding:2px 6px;flex:0 0 auto;white-space:nowrap}#cmh-pv-portal .cmh-pvp-pill{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:3px 9px;border-radius:999px;line-height:1.25;background:#EDF3FA;border:1px solid rgba(196,214,236,0.75);color:#557CAB;font-size:10.5px;font-weight:700;cursor:pointer;white-space:nowrap;transition:all .14s}#cmh-pv-portal .cmh-pvp-pill:hover:not(:disabled){background:#84A9D6;color:#ffffff;border-color:transparent}#cmh-pv-portal .cmh-pvp-pill.secondary{background:#FAF8F6;color:#766E6B;border-color:rgba(220,216,212,0.85)}#cmh-pv-portal .cmh-pvp-pill.secondary:hover:not(:disabled){background:#EDF3FA;color:#557CAB}#cmh-pv-portal .cmh-pvp-pill.active{background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#ffffff;border-color:transparent}#cmh-pv-portal .cmh-pvp-pill.danger{background:#FDF2F4;color:#B85265;border-color:rgba(235,190,198,0.85)}#cmh-pv-portal .cmh-pvp-pill.danger:hover:not(:disabled){background:#D47888;color:#ffffff;border-color:transparent}#cmh-pv-portal .cmh-pvp-pill:disabled{opacity:0.45;cursor:not-allowed}#cmh-pv-portal .cmh-pvp-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid rgba(255,255,255,0.94);border-radius:999px;padding:6px 12px;font-size:11.5px;font-weight:700;background:rgba(255,255,255,0.90);color:#4C4340;cursor:pointer;white-space:nowrap;box-shadow:0 2px 7px rgba(102,124,150,0.08)}#cmh-pv-portal .cmh-pvp-btn.primary{background:linear-gradient(135deg,#95B7DF,#7EA5D5);color:#ffffff;border-color:transparent}#cmh-pv-portal .cmh-pvp-btn.danger{background:linear-gradient(135deg,#E5929F,#D47888);color:#ffffff;border-color:transparent}#cmh-pv-portal .cmh-pvp-btn:disabled{opacity:0.45;cursor:not-allowed}#cmh-pv-portal .cmh-pvp-search{display:flex;align-items:center;gap:6px}#cmh-pv-portal .cmh-pvp-input{flex:1;min-width:0;padding:6px 12px;font-size:12px;border-radius:999px;border:1px solid rgba(212,224,238,0.9);background:rgba(255,255,255,0.92);color:#4C4340;outline:none}#cmh-pv-portal .cmh-pvp-tap-hint{padding:5px 10px;border-radius:10px;background:rgba(232,242,252,0.92);border:1px dashed rgba(132,169,214,0.85);font-size:11px;color:#456D9E;font-weight:650;line-height:1.45}#cmh-pv-portal .cmh-pvp-scroll{flex:1 1 0;min-height:0;overflow-y:auto;padding:12px 11px 18px;border-radius:15px;background:#FAF8F4;border:1px solid rgba(214,222,232,0.82);display:flex;flex-direction:column;gap:11px;-webkit-overflow-scrolling:touch;user-select:text;-webkit-user-select:text}#cmh-pv-portal .cmh-pvp-scroll.tap-mode{user-select:none;-webkit-user-select:none}#cmh-pv-portal .cmh-pvp-msg{display:flex;flex-direction:column;max-width:92%}#cmh-pv-portal .cmh-pvp-msg.user{align-self:flex-end;align-items:flex-end}#cmh-pv-portal .cmh-pvp-msg.assistant{align-self:flex-start;align-items:flex-start}#cmh-pv-portal .cmh-pvp-bwrap{display:flex;align-items:flex-end;gap:5px;max-width:100%}#cmh-pv-portal .cmh-pvp-msg.user .cmh-pvp-bwrap{flex-direction:row-reverse}#cmh-pv-portal .cmh-pvp-bhide{width:24px;height:24px;padding:0;flex:0 0 24px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid rgba(206,218,232,0.85);background:rgba(255,255,255,0.78);color:#8A98A8;cursor:pointer;user-select:none;-webkit-user-select:none;opacity:0.78;transition:all .15s ease}#cmh-pv-portal .cmh-pvp-bhide:hover{opacity:1;background:#FDECEF;border-color:#E7B3BD;color:#B85265}#cmh-pv-portal .cmh-pvp-bhide.is-restore{background:#EDF3FA;border-color:#B4CCE8;color:#4E76A8;opacity:0.95}#cmh-pv-portal .cmh-pvp-bhide.is-restore:hover{background:#84A9D6;border-color:transparent;color:#ffffff}#cmh-pv-portal .cmh-pvp-fold.just-folded{border-color:#7EA5D5 !important;box-shadow:0 0 0 3px rgba(126,165,213,0.30);transition:box-shadow .4s ease,border-color .4s ease}#cmh-pv-portal .cmh-pvp-foot-note{font-size:10px;color:#8693A3;text-align:center;line-height:1.45;padding:0 4px}#cmh-pv-portal .cmh-pvp-msg.system{align-self:center;align-items:center;max-width:94%}#cmh-pv-portal .cmh-pvp-meta{font-size:10.5px;color:#928A86;margin-bottom:3px;padding:0 4px;display:flex;align-items:center;gap:6px}#cmh-pv-portal .cmh-pvp-msg.user .cmh-pvp-meta{flex-direction:row-reverse}#cmh-pv-portal .cmh-pvp-speaker{font-size:11.5px;font-weight:800;color:#5479A8}#cmh-pv-portal .cmh-pvp-greeting-tag{background:#E7F0FA;color:#4A74A8;border-radius:999px;padding:0 6px;font-size:9.5px;font-weight:750}#cmh-pv-portal .cmh-pvp-bubble{flex:0 1 auto;min-width:0;padding:10px 13px;border-radius:15px;font-size:13.5px;line-height:1.82;letter-spacing:0.015em;color:#3D3532;white-space:pre-wrap;word-break:break-word;box-shadow:0 2px 6px rgba(84,72,64,0.06);user-select:text;-webkit-user-select:text}#cmh-pv-portal .cmh-pvp-msg.assistant .cmh-pvp-bubble{background:#FFFFFF;border:1px solid rgba(220,226,236,0.88);border-top-left-radius:5px}#cmh-pv-portal .cmh-pvp-msg.user .cmh-pvp-bubble{background:linear-gradient(135deg,#E8F2FC,#DCEAF9);border:1px solid rgba(178,204,234,0.88);border-top-right-radius:5px;color:#2F3C4D}#cmh-pv-portal .cmh-pvp-msg.system .cmh-pvp-bubble{background:rgba(240,243,247,0.92);border:1px dashed rgba(190,204,220,0.85);color:#766E6B;font-size:11.5px;text-align:center}#cmh-pv-portal .cmh-pvp-para{display:block;padding:4px 8px;margin:4px 0;border-radius:9px;border:1px dashed rgba(132,169,214,0.58);background:rgba(240,246,253,0.45);cursor:pointer;transition:all .15s ease;user-select:none;-webkit-user-select:none}#cmh-pv-portal .cmh-pvp-para:hover{background:rgba(228,240,252,0.72);border-color:rgba(112,156,210,0.85)}#cmh-pv-portal .cmh-pvp-para.is-selected{background:rgba(214,232,252,0.88);border:1.5px solid #6B97CC;color:#2B4566;box-shadow:0 0 0 2px rgba(126,165,213,0.22)}#cmh-pv-portal .cmh-pvp-mark{background:#FCE598;color:#3E3431;border-radius:3px;padding:0 2px}#cmh-pv-portal .cmh-pvp-fold{margin:4px 0;border-radius:10px;background:#F4F7FB;border:1px solid rgba(196,214,236,0.85);overflow:hidden}#cmh-pv-portal .cmh-pvp-fold + .cmh-pvp-fold{margin-top:4px}#cmh-pv-portal .cmh-pvp-fold-sum{padding:5px 10px;font-size:12px;font-weight:750;line-height:1.4;color:#4A71A3;cursor:pointer;list-style:none;display:flex;align-items:center;gap:6px;user-select:none;-webkit-user-select:none}#cmh-pv-portal .cmh-pvp-fold-sum::-webkit-details-marker{display:none}#cmh-pv-portal .cmh-pvp-fold-sum::before{content:'▸';font-size:11px;color:#6B93C4;transition:transform .15s ease;display:inline-block;flex:0 0 auto}#cmh-pv-portal .cmh-pvp-fold[open] > .cmh-pvp-fold-sum::before{transform:rotate(90deg)}#cmh-pv-portal .cmh-pvp-fold[open] > .cmh-pvp-fold-sum{border-bottom:1px dashed rgba(196,214,236,0.8);background:rgba(235,242,250,0.72)}#cmh-pv-portal .cmh-pvp-fold-body{padding:8px 11px;font-size:12.5px;line-height:1.72;color:#524946;white-space:pre-wrap;word-break:break-word;user-select:text;-webkit-user-select:text}#cmh-pv-portal .cmh-pvp-actionbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 11px;border-radius:13px;background:linear-gradient(135deg,rgba(72,60,56,0.94),rgba(92,126,168,0.94));color:#ffffff;font-size:11.5px;font-weight:700;box-shadow:0 6px 18px rgba(48,62,82,0.22)}#cmh-pv-portal .cmh-pvp-actionbar[hidden]{display:none !important}#cmh-pv-portal .cmh-pvp-pager{display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap}#cmh-pv-portal .cmh-pvp-page-btn{border:1px solid rgba(206,220,236,0.85);background:rgba(255,255,255,0.92);color:#4C4340;border-radius:999px;padding:4px 11px;font-size:11px;font-weight:700;cursor:pointer}#cmh-pv-portal .cmh-pvp-empty{text-align:center;padding:28px 14px;color:#9C9694;font-size:12px;line-height:1.7}#cmh-pv-portal .cmh-pvp-hidden-list{overflow-y:auto;max-height:52vh;display:flex;flex-direction:column;gap:7px}#cmh-pv-portal .cmh-pvp-hidden-item{padding:8px 10px;border-radius:12px;background:rgba(255,255,255,0.94);border:1px solid rgba(214,226,240,0.85);display:flex;flex-direction:column;gap:5px;font-size:11px}#cmh-pv-portal .cmh-pvp-hidden-snippet{color:#766E6B;font-size:11px;line-height:1.45;white-space:pre-wrap;word-break:break-word;max-height:70px;overflow:hidden;background:#F6F8FB;border-radius:8px;padding:5px 7px}@keyframes cmh-pvp-toast-sheen{0%{transform:translateX(-140%) skewX(-20deg);opacity:0}35%{opacity:0.55}100%{transform:translateX(260%) skewX(-20deg);opacity:0}}@keyframes cmh-pvp-ring-drain{from{stroke-dashoffset:0}to{stroke-dashoffset:31.42}}#cmh-pv-portal .cmh-pvp-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%) translateY(10px) scale(0.97);max-width:calc(100vw - 30px);text-align:center;line-height:1.38;z-index:2147483647;padding:6px 13px 6px 10px;border-radius:999px;overflow:hidden;background:linear-gradient(135deg,rgba(226,237,250,0.72),rgba(250,248,245,0.76));color:#36567D;border:1px solid rgba(255,255,255,0.80);backdrop-filter:blur(20px) saturate(155%);-webkit-backdrop-filter:blur(20px) saturate(155%);font-size:11px;font-weight:700;pointer-events:none;box-shadow:0 6px 20px rgba(72,94,122,0.16),inset 0 1px 0 rgba(255,255,255,0.78);opacity:0;will-change:opacity,transform;transition:opacity 0.74s cubic-bezier(0.4,0,0.2,1),transform 0.74s cubic-bezier(0.4,0,0.2,1)}#cmh-pv-portal .cmh-pvp-toast::after{content:'';position:absolute;inset:0;width:42%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.68),transparent);transform:translateX(-140%) skewX(-20deg);pointer-events:none;opacity:0}#cmh-pv-portal .cmh-pvp-toast.show{opacity:1;transform:translateX(-50%) translateY(0) scale(1);transition:opacity 0.62s cubic-bezier(0.16,1,0.3,1),transform 0.62s cubic-bezier(0.16,1,0.3,1)}#cmh-pv-portal .cmh-pvp-toast.show.sheen::after{animation:cmh-pvp-toast-sheen 1.15s ease-out 1}#cmh-pv-portal .cmh-pvp-toast-inner{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;filter:blur(2.5px);opacity:0.35;transition:filter 0.72s cubic-bezier(0.4,0,0.2,1),opacity 0.72s cubic-bezier(0.4,0,0.2,1)}#cmh-pv-portal .cmh-pvp-toast.show .cmh-pvp-toast-inner{filter:blur(0);opacity:1;transition:filter 0.60s cubic-bezier(0.16,1,0.3,1),opacity 0.60s cubic-bezier(0.16,1,0.3,1)}#cmh-pv-portal .cmh-pvp-toast-ring{width:13px;height:13px;flex:0 0 13px;color:#6491C8;display:block;overflow:visible;filter:drop-shadow(0 0 2.5px rgba(126,174,234,0.48))}#cmh-pv-portal .cmh-pvp-toast.show .cmh-pvp-toast-ring-arc{animation:cmh-pvp-ring-drain var(--cmh-pvp-dur,3000ms) linear forwards}@media (max-width:640px){#cmh-pv-portal .cmh-pvp-toast{font-size:10px;padding:5px 12px 5px 9px;bottom:16px;max-width:calc(100vw - 32px)}#cmh-pv-portal .cmh-pvp-toast-ring{width:12px;height:12px;flex:0 0 12px}}@keyframes cmh-cost-rise{0%{transform:translate3d(var(--anchor-x,0%),10px,0)}100%{transform:translate3d(var(--anchor-x,0%),var(--rise-y,-92px),0)}}@keyframes cmh-cost-fade{0%{opacity:0;filter:blur(2.4px)}14%{opacity:1;filter:blur(0px)}74%{opacity:0.96;filter:blur(0px)}100%{opacity:0;filter:blur(3.2px)}}@keyframes cmh-cost-sway-sine{0%{transform:translate3d(0,0,0) rotate(0deg);animation-timing-function:cubic-bezier(0.39,0.575,0.565,1)}25%{transform:translate3d(var(--amp-x,11px),0,0) rotate(var(--tilt,2.2deg));animation-timing-function:cubic-bezier(0.445,0.05,0.55,0.95)}75%{transform:translate3d(calc(var(--amp-x,11px) * -1),0,0) rotate(calc(var(--tilt,2.2deg) * -1));animation-timing-function:cubic-bezier(0.47,0,0.745,0.715)}100%{transform:translate3d(0,0,0) rotate(0deg)}}@keyframes cmh-cost-sway-arc{0%{transform:translate3d(0,0,0) rotate(0deg)}100%{transform:translate3d(var(--arc-x,22px),0,0) rotate(var(--arc-rot,2.8deg))}}@keyframes cmh-cost-sway-feather{0%{transform:translate3d(0,0,0) rotate(0deg);animation-timing-function:cubic-bezier(0.39,0.575,0.565,1)}58%{transform:translate3d(var(--feath-x1,18px),0,0) rotate(var(--feath-r1,2.6deg));animation-timing-function:cubic-bezier(0.445,0.05,0.55,0.95)}100%{transform:translate3d(var(--feath-x2,7px),0,0) rotate(var(--feath-r2,-1deg))}}@keyframes cmh-cost-sway-mist{0%{transform:translate3d(0,0,0) rotate(0deg);animation-timing-function:cubic-bezier(0.445,0.05,0.55,0.95)}52%{transform:translate3d(var(--mist-x,6.5px),0,0) rotate(var(--mist-r,1.4deg));animation-timing-function:cubic-bezier(0.445,0.05,0.55,0.95)}100%{transform:translate3d(calc(var(--mist-x,6.5px) * -0.35),0,0) rotate(calc(var(--mist-r,1.4deg) * -0.5))}}@keyframes cmh-cost-scale{0%{transform:scale3d(0.80,0.80,1);animation-timing-function:cubic-bezier(0.22,1,0.36,1)}22%{transform:scale3d(1.03,1.03,1);animation-timing-function:cubic-bezier(0.445,0.05,0.55,0.95)}100%{transform:scale3d(0.91,0.91,1)}}@keyframes cmh-cost-star-breathe{0%{opacity:var(--smin,0.14);transform:translate3d(0,0,0) scale3d(0.68,0.68,1) rotate(var(--srot0,-8deg))}100%{opacity:var(--smax,0.96);transform:translate3d(var(--sdx,2px),var(--sdy,-3.5px),0) scale3d(1.14,1.14,1) rotate(var(--srot1,12deg))}}#cmh-pv-portal .cmh-cost-fly{position:fixed;z-index:2147483647;pointer-events:none;user-select:none;display:inline-block;background:transparent;border:0;white-space:nowrap;will-change:transform,opacity,filter;animation:cmh-cost-rise var(--dur,4.55s) cubic-bezier(0.20,0.56,0.34,1) forwards,cmh-cost-fade var(--dur,4.55s) linear forwards}#cmh-pv-portal .cmh-cost-sway{display:inline-block;will-change:transform}#cmh-pv-portal .cmh-cost-fly[data-motion="sine"] .cmh-cost-sway{animation:cmh-cost-sway-sine var(--sway-dur,3.55s) infinite}#cmh-pv-portal .cmh-cost-fly[data-motion="arc"] .cmh-cost-sway{animation:cmh-cost-sway-arc var(--dur,4.55s) cubic-bezier(0.40,0.02,0.72,0.96) forwards}#cmh-pv-portal .cmh-cost-fly[data-motion="feather"] .cmh-cost-sway{animation:cmh-cost-sway-feather var(--dur,4.55s) forwards}#cmh-pv-portal .cmh-cost-fly[data-motion="mist"] .cmh-cost-sway{animation:cmh-cost-sway-mist var(--dur,4.55s) forwards}#cmh-pv-portal .cmh-cost-core{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:15px 21px;will-change:transform;animation:cmh-cost-scale var(--dur,4.55s) forwards}#cmh-pv-portal .cmh-cost-num{font-family:"SF Pro Rounded","PingFang SC","Microsoft YaHei",system-ui,sans-serif;font-size:13px;font-weight:800;line-height:1;letter-spacing:0.02em;font-variant-numeric:tabular-nums;color:#FFFFFF !important;-webkit-text-fill-color:#FFFFFF !important;-webkit-text-stroke:0 !important}#cmh-pv-portal .cmh-cost-fly.is-free .cmh-cost-num{text-shadow:0 0 1.8px rgba(90,152,228,0.95),0 0 4.2px rgba(114,174,244,0.90),0 0 8.5px rgba(138,192,252,0.78),0 0 14px rgba(164,208,255,0.48)}#cmh-pv-portal .cmh-cost-fly.is-paid .cmh-cost-num{text-shadow:0 0 1.8px rgba(242,108,148,0.95),0 0 4.2px rgba(252,130,168,0.90),0 0 8.5px rgba(255,156,188,0.78),0 0 14px rgba(255,182,208,0.48)}#cmh-pv-portal .cmh-cost-star{position:absolute;display:inline-flex;pointer-events:none;will-change:transform,opacity;animation:cmh-cost-star-breathe var(--sdur,1.15s) cubic-bezier(0.37,0,0.63,1) var(--sdel,0.15s) infinite alternate both}#cmh-pv-portal .cmh-cost-star.gold{filter:drop-shadow(0 0 1.8px rgba(255,252,232,0.98)) drop-shadow(0 0 5.4px rgba(248,204,108,0.92))}#cmh-pv-portal .cmh-cost-star.gold path{fill:#FFF9DF;stroke:#F5C766;stroke-width:0.42}#cmh-pv-portal .cmh-cost-star.blue{filter:drop-shadow(0 0 1.8px rgba(255,255,255,0.96)) drop-shadow(0 0 4.8px rgba(114,174,244,0.88))}#cmh-pv-portal .cmh-cost-star.blue path{fill:#F6FBFF;stroke:#84B8F0;stroke-width:0.40}#cmh-pv-portal .cmh-cost-star.pink{filter:drop-shadow(0 0 1.8px rgba(255,255,255,0.96)) drop-shadow(0 0 4.8px rgba(252,130,168,0.88))}#cmh-pv-portal .cmh-cost-star.pink path{fill:#FFF6FA;stroke:#F794B2;stroke-width:0.40}#cmh-pv-portal .cmh-cost-star.mist{filter:drop-shadow(0 0 2px rgba(255,255,255,0.96)) drop-shadow(0 0 5px rgba(226,236,250,0.78))}#cmh-pv-portal .cmh-cost-star.mist path{fill:#FFFFFF;stroke:#E6EEF8;stroke-width:0.36}#cmh-pv-portal .cmh-mask-form-scroll{display:flex;flex-direction:column;gap:8px;width:100%;max-width:100%;min-width:0;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;max-height:68vh;max-height:68dvh;padding-right:2px}#cmh-pv-portal .cmh-mask-grid-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;width:100%;max-width:100%;min-width:0}#cmh-pv-portal .cmh-mask-dir-grid{display:grid;grid-template-columns:minmax(0,1fr) 98px;gap:6px;width:100%;max-width:100%;min-width:0}#cmh-pv-portal .cmh-mask-field{display:flex;flex-direction:column;gap:4px;width:100%;max-width:100%;min-width:0}#cmh-pv-portal .cmh-mask-field .cmh-pvp-input{flex:0 0 auto;width:100%;max-width:100%;min-width:0}#cmh-pv-portal .cmh-mask-field label{font-size:11px;font-weight:750;color:#3E3431}#cmh-pv-portal .cmh-pvp-textarea{width:100%;max-width:100%;min-width:0;padding:7px 10px;font-size:12px;line-height:1.5;border-radius:12px;border:1px solid rgba(196,214,236,0.88);background:rgba(255,255,255,0.94);color:#3E3431;resize:vertical;outline:none;font-family:inherit}#cmh-pv-portal .cmh-pvp-textarea:focus,#cmh-pv-portal .cmh-pvp-select:focus{border-color:#84A9D6;box-shadow:0 0 0 3px rgba(132,169,214,0.20)}#cmh-pv-portal .cmh-pvp-select{width:100%;max-width:100%;min-width:0;padding:6px 9px;font-size:12px;font-weight:600;border-radius:11px;border:1px solid rgba(196,214,236,0.88);background:rgba(255,255,255,0.95);color:#3E3431;outline:none;font-family:inherit}#cmh-pv-portal .cmh-mask-slot-opt{width:100%;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,0.92);border:1px solid rgba(196,214,236,0.85);display:flex;flex-direction:column;gap:3px;cursor:pointer;transition:all .14s ease;font-family:inherit}#cmh-pv-portal .cmh-mask-slot-opt:hover{background:#EDF3FA;border-color:#84A9D6}#cmh-pv-portal .cmh-mask-err{font-size:10.5px;color:#D24D61;font-weight:700;line-height:1.3;margin-top:1px}#cmh-pv-portal .cmh-mask-err[hidden]{display:none !important}#cmh-pv-portal .cmh-combo-wrap{position:relative;width:100%;display:flex;align-items:center}#cmh-pv-portal .cmh-combo-input{width:100%;padding-right:30px}#cmh-pv-portal .cmh-combo-arrow{position:absolute;right:5px;top:50%;transform:translateY(-50%);width:24px;height:24px;border:0;background:transparent;color:#6E94C4;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}#cmh-pv-portal .cmh-combo-list{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:60;max-height:200px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:#ffffff;border:1px solid rgba(176,202,232,0.94);border-radius:12px;padding:4px;box-shadow:0 12px 28px rgba(72,94,122,0.22);display:flex;flex-direction:column;gap:2px}#cmh-pv-portal .cmh-combo-list[hidden]{display:none !important}#cmh-pv-portal .cmh-combo-item{width:100%;border:0;background:transparent;border-radius:8px;padding:6.5px 9px;text-align:left;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;color:#3E3431;font-weight:600}#cmh-pv-portal .cmh-combo-item:hover{background:#EDF3FA;color:#3D6599}#cmh-pv-portal .cmh-combo-item.is-selected{background:#E3EEF9;color:#3B679B;font-weight:800}#cmh-pv-portal .cmh-combo-item-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}#cmh-pv-portal .cmh-combo-item-tag{flex:0 0 auto;font-size:9.5px;font-weight:700;padding:1px 6px;border-radius:999px;background:#EDF3FA;color:#557CAB}#cmh-pv-portal .cmh-combo-empty{padding:10px;text-align:center;font-size:11px;color:#9C9694}#cmh-pv-portal .cmh-mask-io-card{padding:10px 11px;border-radius:13px;background:rgba(255,255,255,0.86);border:1px solid rgba(203,216,232,0.72);display:flex;flex-direction:column;gap:6px}#cmh-pv-portal .cmh-mask-io-title{font-size:12px;font-weight:800;color:#3E3431}#cmh-pv-portal .cmh-mask-io-desc{font-size:10.5px;color:#677A8F;line-height:1.48}#cmh-pv-portal .cmh-mask-desc-box{width:100%;max-width:100%;min-width:0;padding:9px 10px;border-radius:14px;background:linear-gradient(160deg,rgba(238,244,252,0.78),rgba(255,255,255,0.88));border:1px solid rgba(186,208,234,0.80);display:flex;flex-direction:column;gap:8px}#cmh-pv-portal .cmh-mf-row-head{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;width:100%;min-width:0}#cmh-pv-portal .cmh-mf-row-acts{display:inline-flex;align-items:center;gap:4px;flex:0 1 auto;flex-wrap:wrap;max-width:100%}#cmh-pv-portal .cmh-mf-act-btn{height:20px;padding:0 7px;border-radius:999px;cursor:pointer;border:1px solid rgba(186,208,234,0.88);background:rgba(255,255,255,0.94);color:#557CAB;font-size:10px;font-weight:700;line-height:1;display:inline-flex;align-items:center;justify-content:center;transition:all .14s ease}#cmh-pv-portal .cmh-mf-act-btn:hover{background:#EAF2FA;border-color:#84A9D6;color:#3D6599}#cmh-pv-portal .cmh-part-lbl{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:750;color:#3E3431}#cmh-pv-portal .cmh-part-badge{font-size:9.5px;font-weight:700;color:#557CAB;background:rgba(255,255,255,0.86);border:1px solid rgba(186,208,234,0.78);padding:1px 6px;border-radius:999px}#cmh-pv-portal .cmh-part-tag{font-size:9.5px;font-weight:800;color:#4A71A3;background:#E4EFFB;border:1px solid rgba(168,196,228,0.82);padding:1px 6px;border-radius:999px;line-height:1.3}#cmh-pv-portal .cmh-part-tag.is-mem{color:#427A5A;background:#E7F5ED;border-color:rgba(164,212,184,0.85)}#cmh-pv-portal .cmh-part-tag.is-dir{color:#6B5B9A;background:#EFEBF8;border-color:rgba(196,184,228,0.85)}#cmh-pv-portal .cmh-expand-dialog{width:min(740px,96vw) !important;height:min(82vh,680px);height:min(82dvh,680px);display:flex;flex-direction:column}#cmh-pv-portal .cmh-expand-ta{flex:1 1 auto;min-height:0;height:100%;resize:none;font-size:13px;line-height:1.65;padding:10px 12px}#cmh-pv-portal .cmh-preview-dialog{width:min(680px,96vw) !important;max-height:86vh;max-height:86dvh;display:flex;flex-direction:column}#cmh-pv-portal .cmh-preview-scroll{flex:1 1 auto;min-height:160px;max-height:68vh;max-height:68dvh;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.96);border:1px solid rgba(196,214,236,0.85)}#cmh-pv-portal .cmh-preview-pre{margin:0;font-family:inherit;font-size:12px;line-height:1.65;color:#3E3431;white-space:pre-wrap;word-break:break-word;user-select:text;-webkit-user-select:text}#cmh-pv-portal .cmh-mem-head-box{width:100%;max-width:100%;min-width:0;border-radius:8px;padding:3px 7px;background:rgba(255,255,255,0.94);border:1px solid rgba(164,212,184,0.88);display:flex;flex-direction:column;gap:3px;transition:background .16s ease,border-color .16s ease}#cmh-pv-portal .cmh-mem-head-box.is-locked{padding:2px 7px;background:rgba(241,244,248,0.88);border-color:rgba(203,214,228,0.78)}#cmh-pv-portal .cmh-mem-head-bar{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:nowrap;width:100%;min-width:0;min-height:18px;font-size:10px;line-height:1.2;color:#7C8B9E;font-weight:700}#cmh-pv-portal .cmh-mem-head-box .cmh-mf-act-btn{height:17px;min-height:17px;padding:0 6px;font-size:9.5px;line-height:1;margin:0}#cmh-pv-portal .cmh-mem-head-title{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cmh-pv-portal .cmh-mem-head-ta{width:100%;max-width:100%;min-width:0;border:0;border-top:1px dashed rgba(186,208,234,0.65);outline:none;resize:none;background:transparent;font-family:inherit;font-size:11px;line-height:1.45;color:#3E3431;padding:3px 0 1px}#cmh-pv-portal .cmh-mem-head-ta[hidden],#cmh-pv-portal .cmh-mem-end-inp[hidden]{display:none !important}#cmh-pv-portal .cmh-mem-end-inp{width:100%;max-width:100%;min-width:0;border:0;border-top:1px dashed rgba(186,208,234,0.65);outline:none;background:transparent;font-family:inherit;font-size:11px;line-height:1.35;color:#3E3431;padding:3px 0 1px}@media (max-width:640px){#cmh-pv-portal .cmh-cost-num{font-size:12px}#cmh-pv-portal .cmh-cost-core{padding:13px 18px}#cmh-pv-portal .cmh-pvp-mask{padding:8px}#cmh-pv-portal .cmh-pvp-dialog{padding:11px;border-radius:18px;max-height:92dvh}#cmh-pv-portal .cmh-mask-form-scroll{max-height:70dvh;padding-right:0}#cmh-pv-portal .cmh-mask-desc-box{padding:8px}#cmh-pv-portal .cmh-mask-dir-grid{grid-template-columns:minmax(0,1fr) 88px}}@media (prefers-reduced-motion:reduce){#cmh-pv-portal .cmh-pvp-toast.show::after,#cmh-pv-portal .cmh-pvp-toast.show .cmh-pvp-toast-ring-arc,#cmh-pv-portal .cmh-cost-sway,#cmh-pv-portal .cmh-cost-core,#cmh-pv-portal .cmh-cost-star{animation:none !important}}`;
function ensurePreviewPortal(){if(!document.getElementById('cmh-pv-portal-style')){const st=document.createElement('style');st.id='cmh-pv-portal-style';st.textContent=PV_PORTAL_CSS;(document.head||document.documentElement).appendChild(st);}
const rootParent=document.documentElement||document.body;let portal=document.getElementById('cmh-pv-portal');if(!portal){portal=document.createElement('div');portal.id='cmh-pv-portal';portal.style.zIndex='2147483647';['keydown','keyup','keypress'].forEach((evName)=> {portal.addEventListener(evName,(e)=> {e.stopPropagation();},false);});rootParent.appendChild(portal);}else{
const hostEl=document.getElementById('cmh-host');const wrongParent=portal.parentNode!==rootParent;const hostAfterPortal=Boolean(hostEl&& (portal.compareDocumentPosition(hostEl)&Node.DOCUMENT_POSITION_FOLLOWING));if(wrongParent||hostAfterPortal){rootParent.appendChild(portal);}
if(portal.style.zIndex!=='2147483647')portal.style.zIndex='2147483647';}
return portal;}
let portalToastTimer=0;let portalToastRemoveTimer=0;function showPortalToast(msg,durationMs=3000,mirrorPanelToast=true){if(mirrorPanelToast)showToast(msg,'ok');clearTimeout(portalToastTimer);clearTimeout(portalToastRemoveTimer);const portal=ensurePreviewPortal();portal.querySelectorAll('.cmh-pvp-toast').forEach((n)=>n.remove());
const stay=Math.max(1600,Number(durationMs)||3000);const t=document.createElement('div');t.className='cmh-pvp-toast';t.style.setProperty('--cmh-pvp-dur',`${stay}ms`);
const ringSvg=`<svg class="cmh-pvp-toast-ring" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.4"/><circle class="cmh-pvp-toast-ring-arc" cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="31.42" stroke-dashoffset="0" transform="rotate(-90 7 7)"/></svg>`;
t.innerHTML=`<span class="cmh-pvp-toast-inner">${ringSvg}<span>${escHtml(String(msg||''))}</span></span>`;portal.appendChild(t);void t.offsetWidth;requestAnimationFrame(()=> {requestAnimationFrame(()=> {if(t.isConnected)t.classList.add('show','sheen');});});portalToastTimer=setTimeout(()=> {t.classList.remove('show','sheen');
portalToastRemoveTimer=setTimeout(()=> {t.remove();},820);},stay);}
function openArchiveExportChoiceModal(role,archive=null,archiveIdx=0){if(!role|| !role.id)return;if(state.archiveExportJob){showPortalToast('当前已有导出任务正在进行，请稍候或先停止');return;}
const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.exp-choice-mask')?.remove();const label=archive?getArchiveDisplayTitle(archive,archiveIdx):'当前主对话';const scopeKey=getPreviewScopeKey(role,archive);const hiddenN=getPreviewHiddenList(scopeKey).filter((x)=> (x.mode||'hide')!=='fold').length;const mask=document.createElement('div');
mask.className='cmh-pvp-mask exp-choice-mask';mask.style.zIndex='2147483647';
mask.innerHTML=`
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
            <div style="font-size:11px;color:#766E6B;line-height:1.5;">去除标签和特殊符号${hiddenN?`，剔除 <b style="color:#B85265;">${hiddenN}</b> 处隐藏`:''}。</div>
            <button type="button" class="cmh-pvp-btn primary" id="exp-mode-clean">${ico('download')}<span>导出纯净阅读版</span></button>
          </div>
        </div>
      </div>
    `;
portal.appendChild(mask);mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});mask.querySelector('[data-close]').onclick=()=>mask.remove();mask.querySelector('#exp-mode-orig').onclick=()=> {mask.remove();portal.querySelector('.cmh-pvp-mask.reader-mask')?.remove();void exportSessionOrArchiveTxt(role,archive,archiveIdx,'original');};
mask.querySelector('#exp-mode-clean').onclick=()=> {mask.remove();portal.querySelector('.cmh-pvp-mask.reader-mask')?.remove();void exportSessionOrArchiveTxt(role,archive,archiveIdx,'clean');};}
async function openArchivePreviewModal(role,archive=null,archiveIdx=0){if(!role|| !role.id)return;scanStoredAuth();if(!authToken){showToast('未检测到登录凭证，请先确认已登录','err');return;}
const portal=ensurePreviewPortal();portal.querySelectorAll('.cmh-pvp-mask.reader-mask').forEach((m)=>m.remove());const DISPLAY_PAGE_SIZE=10;const scopeKey=getPreviewScopeKey(role,archive);let label=archive?getArchiveDisplayTitle(archive,archiveIdx):'当前主对话';const roleName=getRoleDisplayName(role);const mask=document.createElement('div');
mask.className='cmh-pvp-mask reader-mask';
mask.innerHTML=`
      <div class="cmh-pvp-dialog is-reader">
        <div class="cmh-pvp-head">
          <div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:2px;">
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span id="pv-title-text" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(roleName)} · ${escHtml(label)}">${escHtml(roleName)} · ${escHtml(label)}</span>
              ${archive?`<button type="button" class="cmh-pvp-pill secondary" id="pv-rename-btn" style="padding:2px 7px;font-size:10px;flex:0 0 auto;">${ico('edit')}<span>改名</span></button>`:''}
            </div>
            <span style="font-size:10.5px;font-weight:600;color:#6C88A8;">当前为阅读模式 · 支持划选或开启「点选模式」折叠/隐藏，导出可选原版或清理后纯净版</span>
          </div>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>

        <div class="cmh-pvp-subbar">
          <span id="pv-meta-text">正在读取对话内容...</span>
          <div class="cmh-pvp-grp-row">
            <span class="cmh-pvp-grp-lbl">选择工具</span>
            <button type="button" class="cmh-pvp-pill active" id="pv-hide-tags-btn" title="隐藏标签壳、**、- **、*斜体*、\`\`\`符号行与注释">隐藏标签 ✓</button>
            <button type="button" class="cmh-pvp-pill secondary" id="pv-tap-hide-btn" title="开启后轻点段落即可高亮多选，再选择折叠或隐藏">点选模式</button>
            <button type="button" class="cmh-pvp-pill secondary" id="pv-hidden-mgr" title="查看或恢复已隐藏、已折叠的内容">隐藏/折叠 (0)</button>
          </div>
          <div class="cmh-pvp-grp-row">
            <span class="cmh-pvp-grp-lbl">存档操作</span>
            ${archive?`<button type="button" class="cmh-pvp-pill secondary" id="pv-load-archive" title="调用官方载入接口设为当前对话并打开">${ico('link')}<span>载入打开</span></button>`:''}
            <button type="button" class="cmh-pvp-pill secondary" id="pv-open-tab" disabled title="在新标签页放大阅读当前页">${ico('resize')}<span>新页放大</span></button>
            <button type="button" class="cmh-pvp-pill secondary" id="pv-export-all" ${state.archiveExportJob?'disabled':''} title="选择导出原版或纯净阅读版 .txt">${ico('download')}<span>导出</span></button>
            ${archive?`<button type="button" class="cmh-pvp-pill danger" id="pv-delete-btn" title="删除该条历史存档">${ico('trash')}<span>删除</span></button>`:''}
          </div>
        </div>

        <div id="pv-tap-hint" class="cmh-pvp-tap-hint" style="display:none;">
          点选模式已开启：轻点段落高亮选中（同条消息支持连续多选），再点底部「折叠」或「隐藏」；再点「点选模式 ✓」退出。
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
            <button type="button" class="cmh-pvp-btn primary" id="pv-sel-fold-btn" style="padding:4px 10px;font-size:11px;" title="保留首行作标题，后续行连续折叠收起">${ico('folder')}<span>折叠</span></button>
            <button type="button" class="cmh-pvp-btn danger" id="pv-sel-hide-btn" style="padding:4px 10px;font-size:11px;" title="彻底隐藏选中片段">${ico('eyeOff')}<span>隐藏</span></button>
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
portal.appendChild(mask);let closed=false;let selTimer=0;let tapHideMode=false;let pendingSel=null;let renderedParas=[];let tapSelectedIdxs=new Set();let tapSelectedMsgKey='';const titleTextEl=mask.querySelector('#pv-title-text');const bodyEl=mask.querySelector('#pv-body');const metaEl=mask.querySelector('#pv-meta-text');const tapHintEl=mask.querySelector('#pv-tap-hint');
const pageIndEl=mask.querySelector('#pv-page-indicator');const btnFirst=mask.querySelector('#pv-first');const btnPrev=mask.querySelector('#pv-prev');const btnNext=mask.querySelector('#pv-next');const btnLast=mask.querySelector('#pv-last');const btnOpenTab=mask.querySelector('#pv-open-tab');const btnExportAll=mask.querySelector('#pv-export-all');
const btnHideTags=mask.querySelector('#pv-hide-tags-btn');const btnTapHide=mask.querySelector('#pv-tap-hide-btn');const btnHiddenMgr=mask.querySelector('#pv-hidden-mgr');const selBarEl=mask.querySelector('#pv-sel-bar');const selInfoEl=mask.querySelector('#pv-sel-info');const selFoldBtn=mask.querySelector('#pv-sel-fold-btn');
const selHideBtn=mask.querySelector('#pv-sel-hide-btn');const selCancelBtn=mask.querySelector('#pv-sel-cancel-btn');const searchInput=mask.querySelector('#pv-search-input');const searchHitEl=mask.querySelector('#pv-search-hit');const clearTapSelectionUI=()=> {tapSelectedIdxs.clear();tapSelectedMsgKey='';
bodyEl.querySelectorAll('.cmh-pvp-para.is-selected').forEach((n)=>n.classList.remove('is-selected'));};const hideSelBar=()=> {pendingSel=null;clearTapSelectionUI();selBarEl.hidden=true;};const findBubbleFromNode=(node)=> {let cur=node&&node.nodeType===3?node.parentElement:node;while(cur&&cur!==bodyEl&&cur!==mask){
if(cur.classList&&cur.classList.contains('cmh-pvp-bubble'))return cur;cur=cur.parentElement;}
return null;};const checkSelectionForHideBar=()=> {if(closed||tapHideMode)return;let sel=null;try{sel=W.getSelection();}catch(_){}
if(!sel||sel.isCollapsed||sel.rangeCount===0){return;}
const b1=findBubbleFromNode(sel.anchorNode);const b2=findBubbleFromNode(sel.focusNode);if(!b1||b1!==b2)return;const selectedText=String(sel.toString()||'').replace(/\r\n/g,'\n').trim();if(selectedText.length<1)return;const msgKey=b1.dataset.msgKey||'';const msgLabel=b1.dataset.msgLabel||'';if(!msgKey)return;pendingSel={msgKey,msgLabel,text:selectedText};
selInfoEl.textContent=`已选中 ${msgLabel} · ${selectedText.length} 字`;selBarEl.hidden=false;};const onDocSelectionChange=()=> {if(closed||tapHideMode)return;clearTimeout(selTimer);selTimer=setTimeout(()=> {let sel=null;try{sel=W.getSelection();}catch(_){}
if(!sel||sel.isCollapsed|| !String(sel.toString()||'').trim()){return;}
checkSelectionForHideBar();},100);};document.addEventListener('selectionchange',onDocSelectionChange);bodyEl.addEventListener('mouseup',()=>setTimeout(checkSelectionForHideBar,30));bodyEl.addEventListener('touchend',()=>setTimeout(checkSelectionForHideBar,160));const closeModal=()=> {closed=true;clearTimeout(selTimer);
document.removeEventListener('selectionchange',onDocSelectionChange);mask.remove();};mask.querySelector('[data-close]').onclick=closeModal;mask.addEventListener('click',(e)=> {if(e.target===mask)closeModal();});const updateHiddenMgrBtn=()=> {const n=getPreviewHiddenList(scopeKey).length;btnHiddenMgr.textContent=`隐藏/折叠 (${n})`;btnHiddenMgr.classList.toggle('secondary',n===0);};
updateHiddenMgrBtn();const captureBubbleAnchor=(msgKey)=> {try{const el=[...bodyEl.querySelectorAll('.cmh-pvp-bubble')].find((b)=>b.dataset.msgKey===msgKey);if(!el)return'keep';return{anchorMsgKey:msgKey,anchorOffset:el.getBoundingClientRect().top-bodyEl.getBoundingClientRect().top};}catch(_){return'keep';}
};const commitPendingSelectionHide=()=> {if(tapHideMode&&tapSelectedIdxs.size>0){const items=[...tapSelectedIdxs].sort((a,b)=>a-b).map((i)=>renderedParas[i]).filter(Boolean);if(!items.length)return;const{msgKey,msgLabel}=items[0];const anchorOpt=captureBubbleAnchor(msgKey);let addedN=0;for(const item of items){
if(addPreviewHiddenSnippet(scopeKey,item.msgKey,item.msgLabel,item.text))addedN++ ;}
hideSelBar();if(addedN>0){updateHiddenMgrBtn();renderCurrentMessages(anchorOpt);showPortalToast(`已隐藏 ${msgLabel} 中的 ${addedN} 段内容`);checkPreviewCacheWarning();}else{showPortalToast('所选段落已在隐藏列表中');}
return;}
if(!pendingSel)return;const{msgKey,msgLabel,text}=pendingSel;const anchorOpt=captureBubbleAnchor(msgKey);const added=addPreviewHiddenSnippet(scopeKey,msgKey,msgLabel,text);try{W.getSelection()?.removeAllRanges?.();}catch(_){}
hideSelBar();if(added){updateHiddenMgrBtn();renderCurrentMessages(anchorOpt);showPortalToast(`已隐藏 ${msgLabel} 中的选中片段（已缓存）`);checkPreviewCacheWarning();}else{showPortalToast('该片段已在隐藏列表中');}
};const commitPendingSelectionFold=()=> {if(tapHideMode&&tapSelectedIdxs.size>0){const items=[...tapSelectedIdxs].sort((a,b)=>a-b).map((i)=>renderedParas[i]).filter(Boolean);if(!items.length)return;const first=items[0];const last=items[items.length-1];if(items.some((it)=>it.segIdx!==first.segIdx)){showPortalToast('所选段落间包含已折叠区块，请在同一区域内连续点选');return;}
const continuousText=first.segText.slice(first.segStart,last.segEnd).trim();const res=addPreviewFoldSnippet(scopeKey,first.msgKey,first.msgLabel,continuousText);if(!res.ok){if(res.reason==='single-line'){showPortalToast('请至少点选 2 段内容（首段作标题，其余连续折叠）');}else if(res.reason==='dup'){showPortalToast('该范围已设置折叠');}
return;}
hideSelBar();updateHiddenMgrBtn();renderCurrentMessages({foldId:res.id,anchorMsgKey:first.msgKey});showPortalToast(`已连续折叠 ${first.msgLabel} 中的选中内容（保留首行标题）`);checkPreviewCacheWarning();return;}
if(!pendingSel)return;const{msgKey,msgLabel,text}=pendingSel;const res=addPreviewFoldSnippet(scopeKey,msgKey,msgLabel,text);if(!res.ok){if(res.reason==='single-line'){showPortalToast('请至少选中两行内容（第一行作标题，其余行将折叠）');}else if(res.reason==='dup'){showPortalToast('该片段已设置折叠');}
return;}
try{W.getSelection()?.removeAllRanges?.();}catch(_){}
hideSelBar();updateHiddenMgrBtn();renderCurrentMessages({foldId:res.id,anchorMsgKey:msgKey});showPortalToast(`已折叠 ${msgLabel} 中的选中内容（保留首行标题）`);checkPreviewCacheWarning();};selFoldBtn.addEventListener('pointerdown',(e)=> {e.preventDefault();});selFoldBtn.addEventListener('mousedown',(e)=> {e.preventDefault();});selFoldBtn.onclick=commitPendingSelectionFold;
selHideBtn.addEventListener('pointerdown',(e)=> {e.preventDefault();});selHideBtn.addEventListener('mousedown',(e)=> {e.preventDefault();});selHideBtn.onclick=commitPendingSelectionHide;selCancelBtn.onclick=()=> {try{W.getSelection()?.removeAllRanges?.();}catch(_){}
hideSelBar();};btnTapHide.onclick=()=> {tapHideMode=!tapHideMode;btnTapHide.textContent=tapHideMode?'点选模式 ✓':'点选模式';btnTapHide.classList.toggle('active',tapHideMode);btnTapHide.classList.toggle('secondary',!tapHideMode);tapHintEl.style.display=tapHideMode?'block':'none';bodyEl.classList.toggle('tap-mode',tapHideMode);try{W.getSelection()?.removeAllRanges?.();}catch(_){}
hideSelBar();renderCurrentMessages('keep');};const checkPreviewCacheWarning=()=> {if(previewCacheWarnedOnce)return;const stats=getPreviewCacheStats();if(!stats.isNearLimit)return;previewCacheWarnedOnce=true;showPortalToast(`缓存已达 ${stats.totalEntries} 条（约 ${stats.kb} KB），如需导出纯净版请尽快保存，或前往「隐藏/折叠」手动清理旧缓存`);};const openHiddenManagerSubModal=()=> {
portal.querySelector('.cmh-pvp-mask.hidden-mgr-mask')?.remove();const subMask=document.createElement('div');subMask.className='cmh-pvp-mask hidden-mgr-mask';subMask.style.zIndex='2147483647';portal.appendChild(subMask);const initList=getPreviewHiddenList(scopeKey);const initHideN=initList.filter((x)=> (x.mode||'hide')!=='fold').length;
const initFoldN=initList.filter((x)=>x.mode==='fold').length;let activeTab=(initHideN===0&&initFoldN>0)?'fold':'hide';const renderSub=()=> {const allList=getPreviewHiddenList(scopeKey);const hideList=allList.filter((x)=> (x.mode||'hide')!=='fold');const foldList=allList.filter((x)=>x.mode==='fold');const shownList=activeTab==='fold'?foldList:hideList;
const cacheStats=getPreviewCacheStats();const isFoldTab=activeTab==='fold';
subMask.innerHTML=`
          <div class="cmh-pvp-dialog">
            <div class="cmh-pvp-head">
              <span>隐藏与折叠管理 (${allList.length})</span>
              <button type="button" class="cmh-pvp-close" data-sub-close>${ico('close')}</button>
            </div>

            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
              <button type="button" class="cmh-pvp-pill ${!isFoldTab?'active':'secondary'}" data-hm-tab="hide" style="padding:6px 8px;font-size:11.5px;">已隐藏 (${hideList.length})</button>
              <button type="button" class="cmh-pvp-pill ${isFoldTab?'active':'secondary'}" data-hm-tab="fold" style="padding:6px 8px;font-size:11.5px;">已折叠 (${foldList.length})</button>
            </div>

            ${cacheStats.isNearLimit?`
              <div style="padding:7px 10px;border-radius:11px;background:#FDF3E1;border:1px solid #E6C184;font-size:11px;color:#8F5B1F;line-height:1.5;display:flex;flex-direction:column;gap:5px;">
                <div><b>缓存提醒：</b>当前全账号共缓存 <b>${cacheStats.totalEntries}</b> 条（约 ${cacheStats.kb} KB），未自动清理。如需导出剔除隐藏与标签的纯净版请尽快保存，再按需手动清理旧缓存。</div>
              </div>
            `:''}

            <div style="font-size:10.5px;color:#677A8F;background:rgba(255,255,255,0.72);padding:6px 9px;border-radius:10px;border:1px solid rgba(203,216,232,0.55);line-height:1.5;">
              记录仅保存在本地浏览器（全账号共 ${cacheStats.totalEntries} 条 / 约 ${cacheStats.kb} KB），清除浏览器缓存、重装脚本或更换设备后记录会丢失；如需保留剔除隐藏与标签的纯净版，请及时导出保存。
            </div>

            <div class="cmh-pvp-hidden-list">
              ${shownList.length?shownList.slice().reverse().map((item)=> {
const isFold=item.mode==='fold';const charLen=Number(item.textLen||item.text?.length||0);const snippetDisp=isFold
?`标题：${item.title||item.preview||''}`
:`${item.wholeMsg?'【整条气泡】':''}${String(item.preview||item.text||'').slice(0,140)}`;
return`
                  <div class="cmh-pvp-hidden-item">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                      <span style="font-weight:750;color:${isFold?'#4A71A3':'#B85265'};">
                        ${escHtml(item.msgLabel||item.msgKey)} · 约 ${charLen} 字
                      </span>
                      <button type="button" class="cmh-pvp-pill secondary" data-restore-id="${escHtml(item.id)}">${isFold?'取消折叠':'恢复显示'}</button>
                    </div>
                    <div class="cmh-pvp-hidden-snippet">${escHtml(snippetDisp)}${snippetDisp.length>=140?'…':''}</div>
                  </div>
                `;
}).join(''):`<div class="cmh-pvp-empty" style="padding:20px 10px;">当前对话还没有${isFoldTab?'已折叠':'已隐藏'}的内容。<br>${isFoldTab?'在阅读模式中划选多行文字或开启「点选模式」多选段落后点「折叠」即可折叠。':'在阅读模式中划选文字或开启「点选模式」点选段落后点「隐藏」。'}</div>`}
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                ${shownList.length?`<button type="button" class="cmh-pvp-btn danger" id="hm-clear-tab" style="padding:5px 10px;font-size:11px;">${isFoldTab?'清空本页折叠':'恢复本页隐藏'}</button>`:''}
                ${cacheStats.totalEntries>allList.length||cacheStats.isNearLimit?`<button type="button" class="cmh-pvp-btn" id="hm-clear-global" style="padding:5px 10px;font-size:11px;color:#B85265;" title="清空所有角色和存档的隐藏与折叠缓存">清理全部缓存 (${cacheStats.totalEntries})</button>`:''}
              </div>
              <button type="button" class="cmh-pvp-btn primary" data-sub-close>完成</button>
            </div>
          </div>
        `;
subMask.querySelectorAll('[data-sub-close]').forEach((b)=> {b.onclick=()=>subMask.remove();});subMask.querySelectorAll('[data-hm-tab]').forEach((b)=> {b.onclick=()=> {activeTab=b.dataset.hmTab;renderSub();};});subMask.querySelectorAll('[data-restore-id]').forEach((b)=> {b.onclick=()=> {removePreviewHiddenSnippet(scopeKey,b.dataset.restoreId);updateHiddenMgrBtn();
renderCurrentMessages('keep');renderSub();showPortalToast(isFoldTab?'已取消该段折叠':'已恢复该片段显示');};});subMask.querySelector('#hm-clear-tab')?.addEventListener('click',()=> {const msg=isFoldTab?'确认取消当前对话全部已折叠的内容吗？':'确认恢复当前对话全部已隐藏的内容吗？';if(!W.confirm(msg))return;clearPreviewHiddenForScopeByMode(scopeKey,activeTab);updateHiddenMgrBtn();renderCurrentMessages('keep');renderSub();
showPortalToast(isFoldTab?'已清空当前对话折叠':'已恢复当前对话隐藏内容');});subMask.querySelector('#hm-clear-global')?.addEventListener('click',()=> {if(!W.confirm(`确认清理全账号全部 ${cacheStats.totalEntries} 条隐藏与折叠缓存吗？\n\n清理后所有对话将恢复原始显示，如需保存纯净版请先取消并导出。`))return;clearAllPreviewCache();updateHiddenMgrBtn();renderCurrentMessages('keep');renderSub();showPortalToast('已清理全部隐藏与折叠缓存');});};
subMask.addEventListener('click',(e)=> {if(e.target===subMask)subMask.remove();});renderSub();};btnHiddenMgr.onclick=openHiddenManagerSubModal;mask.querySelector('#pv-rename-btn')?.addEventListener('click',async()=> {if(!archive)return;const aid=getArchiveRecordId(archive);if(aid==null){showPortalToast('未识别到该存档的 archiveId，请先刷新存档列表');return;}
const currentRemark=String(archive.remark||archive.name||'').trim();const input=W.prompt('请输入新的存档名称（备注）：',currentRemark);if(input===null)return;const nextRemark=input.trim();if(nextRemark===currentRemark)return;try{await renameArchiveApi(aid,nextRemark);archive.remark=nextRemark;if('name'in archive)archive.name=nextRemark;label=getArchiveDisplayTitle(archive,archiveIdx);
titleTextEl.textContent=`${roleName} · ${label}`;titleTextEl.title=`${roleName} · ${label}`;await saveCacheNow();showPortalToast(nextRemark?`已重命名为「${nextRemark}」`:'已恢复默认时间名称');if(state.view==='archives')renderMainList();}catch(err){showPortalToast(`重命名失败：${err?.message||err}`);}
});mask.querySelector('#pv-delete-btn')?.addEventListener('click',async()=> {if(!archive)return;const aid=getArchiveRecordId(archive);if(aid==null){showPortalToast('未识别到该存档的 archiveId，请先刷新存档列表');return;}
const timeStr=formatDateTimeShort(archive?.createdAt||archive?.updatedAt||'');if(!W.confirm(
`确认删除角色「${roleName}」的存档「${label}」（${timeStr}）吗？\n\n· 仅删除这一条历史存档，不会影响角色收藏或其他存档\n· 删除后无法恢复`
))return;if(!W.confirm(`再次确认：永久删除存档「${label}」？`))return;try{await deleteArchiveApi(aid);const archList=state.archiveMap.get(role.id);if(Array.isArray(archList)){const realIdx=archList.indexOf(archive);if(realIdx>=0)archList.splice(realIdx,1);}
await saveCacheNow();closeModal();showToast(`已删除存档「${label}」`,'ok');renderAll();}catch(err){showPortalToast(`删除失败：${err?.message||err}`);}
});mask.querySelector('#pv-load-archive')?.addEventListener('click',()=> {void loadArchiveAndOpen(role,archiveIdx);});btnExportAll.onclick=()=> {openArchiveExportChoiceModal(role,archive,archiveIdx);};let fetcher=null;let apiPageSize=80;let totalCount=0;let hasKnownTotal=false;let totalDisplayPages=1;let hasMoreUnknown=false;let apiOrder='asc';let curDisplayPage=1;
let curMessages=[];let greetingTextClean='';let searchKw='';let hideTags=true;let loadingPage=false;const rawApiCache=new Map();const parseRowsToMsgs=(rows)=> {return(rows|| []).map((r)=> {const timeStr=String(r.createdTime||r.updatedTime||r.createdAt||'');return{dialogsId:getDialogRowUniqueId(r),role:normalizeDialogSpeakerRole(r),time:timeStr,ts:parseDateTimestamp(timeStr),
text:plainDialogTextFast(r)||'（空消息）',};});};const detectOrder=(msgs,defaultDesc=false)=> {if(!msgs||msgs.length<2)return defaultDesc?'desc':'asc';let firstTs=0;let lastTs=0;for(let i=0;i<msgs.length;i++ ){if(msgs[i].ts>0){firstTs=msgs[i].ts;break;}}
for(let i=msgs.length-1;i>=0;i-- ){if(msgs[i].ts>0){lastTs=msgs[i].ts;break;}}
if(firstTs>0&&lastTs>0)return firstTs>lastTs?'desc':'asc';return defaultDesc?'desc':'asc';};const highlightHtml=(text,kw)=> {const safe=escHtml(text);const q=String(kw||'').trim();if(!q)return{html:safe,hits:0};const escReg=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');let hits=0;const html=safe.replace(new RegExp(escReg,'gi'),(m)=> {hits++ ;
return`<mark class="cmh-pvp-mark">${m}</mark>`;});return{html,hits};};const getVisibleDisplayMessages=()=> {const list=[];if(curDisplayPage===1&&greetingTextClean&& !isGreetingDuplicatedWithFirst(greetingTextClean,curMessages[0])){list.push({isGreeting:true,num:0,msgKey:'greeting',role:'assistant',time:'',ts:0,text:greetingTextClean,});}
for(const m of curMessages){list.push({...m,msgKey:buildDialogMsgKey(m,m.num)});}
return list;};const formatMessageForReading=(m)=> {const baseText=formatPreviewDisplayText(m.text,hideTags,false);const hid=applyPreviewHiddenToMessage(scopeKey,m.msgKey,baseText);if(hid.text)return{text:hid.text,isPlaceholder:false,isHiddenAll:false,rawBase:baseText};
if(hid.hiddenApplied>0)return{text:'（该条消息内容已手动隐藏，点击气泡旁恢复按钮或顶部「隐藏/折叠」可恢复）',isPlaceholder:true,isHiddenAll:true,rawBase:baseText};return{text:'（该条消息仅包含已隐藏的标签内容，关闭「隐藏标签」可查看原文）',isPlaceholder:true,isHiddenAll:false,rawBase:baseText};};const updatePagerButtons=()=> {const busy=loadingPage;const canGoNext=curDisplayPage<totalDisplayPages|| (apiOrder==='asc'&&hasMoreUnknown);
const canGoPrev=curDisplayPage>1;pageIndEl.textContent=hasKnownTotal
?`第 ${curDisplayPage} / ${totalDisplayPages} 页`
:`第 ${curDisplayPage} 页${hasMoreUnknown?'（可翻下页）':` / 共 ${totalDisplayPages} 页`}`;pageIndEl.disabled=busy|| (!hasKnownTotal&&totalDisplayPages<=1);btnFirst.disabled=busy||curDisplayPage<=1;btnPrev.disabled=busy|| !canGoPrev;btnNext.disabled=busy|| !canGoNext;btnLast.disabled=busy|| !hasKnownTotal||curDisplayPage>=totalDisplayPages;
btnOpenTab.disabled=busy|| (!curMessages.length&& !greetingTextClean);};const renderCurrentMessages=(scrollPos='top')=> {if(closed)return;const prevScrollTop=bodyEl.scrollTop;hideSelBar();renderedParas=[];const displayMsgs=getVisibleDisplayMessages();if(!displayMsgs.length){bodyEl.innerHTML='<div class="cmh-pvp-empty">本页暂无消息记录。</div>';searchHitEl.textContent='';
updatePagerButtons();return;}
let totalHits=0;const html=displayMsgs.map((m)=> {const cls=m.role==='user'?'user':m.role==='system'?'system':'assistant';const who=m.role==='user'?'我':m.role==='system'?'系统':roleName;const tPart=m.time?formatDateTimeShort(m.time):'';const msgLabel=m.isGreeting?'开场白':`#${m.num}`;const formatted=formatMessageForReading(m);let bubbleInner='';if(formatted.isPlaceholder){
const{html:msgHtml,hits}=highlightHtml(formatted.text,searchKw);totalHits+=hits;bubbleInner=msgHtml;}else{const segments=buildFoldedSegmentsForMessage(scopeKey,m.msgKey,formatted.text);bubbleInner=segments.map((seg,segIdx)=> {if(seg.type==='fold'){const tRes=highlightHtml(seg.title,searchKw);const bRes=highlightHtml(seg.body,searchKw);totalHits+=tRes.hits+bRes.hits;
const autoOpen=Boolean(searchKw.trim()&&bRes.hits>0);return`<details class="cmh-pvp-fold" data-fold-id="${escHtml(seg.id||'')}"${autoOpen?' open':''}><summary class="cmh-pvp-fold-sum">${tRes.html}</summary><div class="cmh-pvp-fold-body">${bRes.html}</div></details>`;}
if(tapHideMode){const out=[];const re=/[^\n]+/g;let match;while((match=re.exec(seg.text))!==null){const rawLine=match[0];const trimmed=rawLine.trim();if(!trimmed)continue;const leadWs=rawLine.indexOf(trimmed);const segStart=match.index+leadWs;const segEnd=segStart+trimmed.length;const pIdx=renderedParas.length;
renderedParas.push({msgKey:m.msgKey,msgLabel,segIdx,segText:seg.text,segStart,segEnd,text:trimmed});const{html:pHtml,hits}=highlightHtml(trimmed,searchKw);totalHits+=hits;out.push(`<div class="cmh-pvp-para" data-para-idx="${pIdx}" title="轻点选中或取消选中">${pHtml}</div>`);}
return out.join('');}
const{html:segHtml,hits}=highlightHtml(seg.text,searchKw);totalHits+=hits;return segHtml;}).join('');}
const hideToggleHtml=cls!=='system'
?`<button type="button" class="cmh-pvp-bhide${formatted.isHiddenAll?' is-restore':''}" data-whole-toggle="${escHtml(m.msgKey)}" data-whole-label="${escHtml(msgLabel)}" data-whole-hidden="${formatted.isHiddenAll?'1':'0'}" title="${formatted.isHiddenAll?'恢复整条气泡显示':'一键隐藏整条气泡'}">${formatted.isHiddenAll?ico('eye'):ico('eyeOff')}</button>`
:'';
return`
          <div class="cmh-pvp-msg ${cls}">
            <div class="cmh-pvp-meta">
              <span class="cmh-pvp-speaker">${escHtml(who)}</span>
              ${m.isGreeting?`<span class="cmh-pvp-greeting-tag">开场白</span>`:`<span>#${m.num}</span>`}
              ${tPart?`<span>${escHtml(tPart)}</span>`:''}
            </div>
            <div class="cmh-pvp-bwrap">
              <div class="cmh-pvp-bubble" data-msg-key="${escHtml(m.msgKey)}" data-msg-label="${escHtml(msgLabel)}">${bubbleInner}</div>
              ${hideToggleHtml}
            </div>
          </div>
        `;
}).join('');bodyEl.innerHTML=html;searchHitEl.textContent=searchKw.trim()?`命中 ${totalHits} 处`:'';updatePagerButtons();const msgLookup=new Map(displayMsgs.map((x)=> [x.msgKey,x]));bodyEl.querySelectorAll('[data-whole-toggle]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();const mKey=btn.dataset.wholeToggle||'';const mLabel=btn.dataset.wholeLabel||'';
const isHiddenNow=btn.dataset.wholeHidden==='1';const anchorOpt=captureBubbleAnchor(mKey);if(isHiddenNow){if(restorePreviewMessageHiddenAll(scopeKey,mKey)){updateHiddenMgrBtn();renderCurrentMessages(anchorOpt);showPortalToast(`已恢复 ${mLabel} 的完整显示`);}
}else{const rawObj=msgLookup.get(mKey);const rawPreview=rawObj?formatPreviewDisplayText(rawObj.text,hideTags,false):'';if(addPreviewWholeMessageHide(scopeKey,mKey,mLabel,rawPreview)){updateHiddenMgrBtn();renderCurrentMessages(anchorOpt);showPortalToast(`已隐藏整条 ${mLabel}（点击气泡旁眼睛或「隐藏/折叠」可恢复）`);checkPreviewCacheWarning();}
}
};});if(tapHideMode){const syncTapSelBar=()=> {bodyEl.querySelectorAll('[data-para-idx]').forEach((node)=> {node.classList.toggle('is-selected',tapSelectedIdxs.has(Number(node.dataset.paraIdx)));});if(!tapSelectedIdxs.size){selBarEl.hidden=true;return;}
const items=[...tapSelectedIdxs].sort((a,b)=>a-b).map((i)=>renderedParas[i]).filter(Boolean);if(!items.length){selBarEl.hidden=true;return;}
const totalChars=items.reduce((s,x)=>s+x.text.length,0);selInfoEl.textContent=`已选 ${items[0].msgLabel} · ${items.length} 段（${totalChars} 字）`;selBarEl.hidden=false;};bodyEl.querySelectorAll('[data-para-idx]').forEach((el)=> {el.onclick=()=> {const pIdx=Number(el.dataset.paraIdx);const info=renderedParas[pIdx];if(!info)return;
if(tapSelectedMsgKey&&tapSelectedMsgKey!==info.msgKey){tapSelectedIdxs.clear();}
if(tapSelectedIdxs.has(pIdx)){tapSelectedIdxs.delete(pIdx);if(!tapSelectedIdxs.size)tapSelectedMsgKey='';}else{tapSelectedMsgKey=info.msgKey;tapSelectedIdxs.add(pIdx);}
syncTapSelBar();};});}
if(scrollPos&&typeof scrollPos==='object'){if(scrollPos.foldId){const fEl=[...bodyEl.querySelectorAll('.cmh-pvp-fold')].find((el)=>el.dataset.foldId===scrollPos.foldId);if(fEl){fEl.scrollIntoView({behavior:'smooth',block:'center'});fEl.classList.add('just-folded');setTimeout(()=>fEl.classList.remove('just-folded'),1600);return;}
}
if(scrollPos.anchorMsgKey){const bEl=[...bodyEl.querySelectorAll('.cmh-pvp-bubble')].find((b)=>b.dataset.msgKey===scrollPos.anchorMsgKey);if(bEl){if(Number.isFinite(scrollPos.anchorOffset)){const curOff=bEl.getBoundingClientRect().top-bodyEl.getBoundingClientRect().top;const targetTop=Math.max(0,bodyEl.scrollTop+(curOff-scrollPos.anchorOffset));bodyEl.scrollTop=targetTop;
}else{bEl.scrollIntoView({behavior:'smooth',block:'center'});}
return;}
}
bodyEl.scrollTop=prevScrollTop;}else if(searchKw.trim()&&totalHits>0){const firstMark=bodyEl.querySelector('.cmh-pvp-mark');if(firstMark)firstMark.scrollIntoView({behavior:'smooth',block:'center'});}else if(scrollPos==='bottom'){bodyEl.scrollTop=bodyEl.scrollHeight;}else if(scrollPos==='top'){bodyEl.scrollTop=0;}else if(scrollPos==='keep'){bodyEl.scrollTop=prevScrollTop;}
};const ensureRawApiPage=async(apiPage)=> {if(rawApiCache.has(apiPage))return{msgs:rawApiCache.get(apiPage),res:null};const res=await fetcher(apiPage,apiPageSize);const msgs=parseRowsToMsgs(res.rows);rawApiCache.set(apiPage,msgs);if(res.hasTotal&&res.total>totalCount){hasKnownTotal=true;totalCount=res.total;totalDisplayPages=Math.max(1,Math.ceil(totalCount/DISPLAY_PAGE_SIZE));
hasMoreUnknown=false;}
return{msgs,res};};const loadDisplayPage=async(targetDisplayPage,scrollPos='top')=> {if(loadingPage|| !fetcher||closed)return;let dp=Number(targetDisplayPage)||1;if(hasKnownTotal)dp=Math.max(1,Math.min(totalDisplayPages,dp));else dp=Math.max(1,dp);const startIdx=(dp-1)*DISPLAY_PAGE_SIZE;const endIdx=hasKnownTotal?Math.min(totalCount,dp*DISPLAY_PAGE_SIZE):dp*DISPLAY_PAGE_SIZE;
const neededApiPages=new Set();for(let k=startIdx;k<endIdx;k++ ){if(apiOrder==='desc'&&hasKnownTotal){const descPos=(totalCount-1)-k;if(descPos<0)continue;neededApiPages.add(Math.floor(descPos/apiPageSize)+1);}else{neededApiPages.add(Math.floor(k/apiPageSize)+1);}
}
const needNetwork=[...neededApiPages].some((ap)=> !rawApiCache.has(ap));loadingPage=true;updatePagerButtons();if(needNetwork){bodyEl.innerHTML=`<div class="cmh-pvp-empty">正在读取第 ${dp}${hasKnownTotal?` / ${totalDisplayPages}`:''} 页...</div>`;}
try{let lastRes=null;for(const ap of[...neededApiPages].sort((a,b)=>a-b)){const fetched=await ensureRawApiPage(ap);if(closed)return;if(fetched.res)lastRes=fetched.res;}
const sliceMsgs=[];const finalEnd=hasKnownTotal?Math.min(totalCount,dp*DISPLAY_PAGE_SIZE):dp*DISPLAY_PAGE_SIZE;for(let k=startIdx;k<finalEnd;k++ ){let item=null;if(apiOrder==='desc'&&hasKnownTotal){const descPos=(totalCount-1)-k;if(descPos<0)continue;const ap=Math.floor(descPos/apiPageSize)+1;const off=descPos%apiPageSize;item=(rawApiCache.get(ap)|| [])[off]||null;}else{
const ap=Math.floor(k/apiPageSize)+1;const off=k%apiPageSize;item=(rawApiCache.get(ap)|| [])[off]||null;}
if(item){sliceMsgs.push({...item,num:k+1});}
}
if(!sliceMsgs.length){hasMoreUnknown=false;totalDisplayPages=Math.max(1,Math.min(totalDisplayPages,dp-1));showPortalToast('已经到最后一页了');loadingPage=false;renderCurrentMessages('keep');return;}
if(!hasKnownTotal){totalDisplayPages=Math.max(totalDisplayPages,dp);if(sliceMsgs.length<DISPLAY_PAGE_SIZE||lastRes?.explicitHasNext===false){hasMoreUnknown=false;}else{hasMoreUnknown=true;}
}
curDisplayPage=dp;curMessages=sliceMsgs;if(hasKnownTotal&&totalCount>0){metaEl.innerHTML=`${greetingTextClean?'含开场白 · ':''}共 <b>${totalCount}</b> 条（约 <b>${Math.floor(totalCount/2)}</b> 轮）· 每页 ${DISPLAY_PAGE_SIZE} 条`;}
renderCurrentMessages(scrollPos);}catch(err){if(!closed){bodyEl.innerHTML=`<div class="cmh-pvp-empty" style="color:#C25567;">读取第 ${dp} 页失败：${escHtml(err?.message||err)}</div>`;}
}finally{loadingPage=false;if(!closed)updatePagerButtons();}
};btnHideTags.onclick=()=> {hideTags=!hideTags;btnHideTags.textContent=hideTags?'隐藏标签 ✓':'显示原标签';btnHideTags.classList.toggle('active',hideTags);btnHideTags.classList.toggle('secondary',!hideTags);renderCurrentMessages('keep');};pageIndEl.onclick=()=> {if(loadingPage||totalDisplayPages<=1)return;
const input=W.prompt(`请输入要跳转的页码（1 ~ ${totalDisplayPages}）：`,String(curDisplayPage));if(input===null)return;const target=Math.floor(Number(input));if(!Number.isFinite(target)||target<1||target>totalDisplayPages){showPortalToast(`请输入 1 ~ ${totalDisplayPages} 之间的页码`);return;}
void loadDisplayPage(target,'top');};btnOpenTab.onclick=()=> {const initMsgs=getVisibleDisplayMessages();if(!initMsgs.length)return;const tabWin=W.open('','_blank');if(!tabWin){showPortalToast('新标签页被浏览器拦截，请允许弹窗后重试');return;}
const shellHtml=`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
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
.toast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:60;padding:8px 16px;border-radius:999px;background:linear-gradient(135deg,rgba(232,242,253,0.96),rgba(252,250,247,0.97));color:#36567D;border:1px solid rgba(170,200,232,0.88);box-shadow:0 8px 22px rgba(72,100,136,0.22);font-size:12.5px;font-weight:700;pointer-events:none;opacity:0;transition:opacity .2s;}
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
        <button type="button" class="pill ${hideTags?'act':'sec'}" id="tb-hide-tags">${hideTags?'隐藏标签 ✓':'显示原标签'}</button>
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
tabWin.document.open();tabWin.document.write(shellHtml);tabWin.document.close();const tDoc=tabWin.document;const tList=tDoc.getElementById('tb-list');const tMeta=tDoc.getElementById('tb-meta');const tHideBtn=tDoc.getElementById('tb-hide-tags');const tTapBtn=tDoc.getElementById('tb-tap-hide');const tTapHint=tDoc.getElementById('tb-tap-hint');
const tMgrBtn=tDoc.getElementById('tb-mgr');const tExportBtn=tDoc.getElementById('tb-export');const tSearch=tDoc.getElementById('tb-search');const tHit=tDoc.getElementById('tb-hit');const tSelBar=tDoc.getElementById('tb-selbar');const tSelInfo=tDoc.getElementById('tb-sel-info');const tSelFold=tDoc.getElementById('tb-sel-fold');const tSelHide=tDoc.getElementById('tb-sel-hide');
const tSelCancel=tDoc.getElementById('tb-sel-cancel');const tFirst=tDoc.getElementById('tb-first');const tPrev=tDoc.getElementById('tb-prev');const tPage=tDoc.getElementById('tb-page');const tNext=tDoc.getElementById('tb-next');const tLast=tDoc.getElementById('tb-last');const tToast=tDoc.getElementById('tb-toast');let tHideTags=hideTags;let tTapMode=false;
let tSearchKw=searchKw;let tPageNum=curDisplayPage;let tMessages=curMessages.slice();let tLoading=false;let tPendingSel=null;let tRenderedParas=[];let tToastTimer=0;let tSelTimer=0;const showTabToast=(msg)=> {if(!tToast||tabWin.closed)return;tToast.textContent=String(msg||'');tToast.classList.add('show');clearTimeout(tToastTimer);
tToastTimer=setTimeout(()=> {if(!tabWin.closed)tToast.classList.remove('show');},2600);};const syncBackToOpener=()=> {if(!closed){updateHiddenMgrBtn();renderCurrentMessages('keep');}
};const hideTabSelBar=()=> {tPendingSel=null;if(tSelBar)tSelBar.hidden=true;};const updateTabMgrBtn=()=> {const n=getPreviewHiddenList(scopeKey).length;tMgrBtn.textContent=`隐藏/折叠 (${n})`;tMgrBtn.className=n?'pill':'pill sec';};const formatTabMsg=(m)=> {const baseText=formatPreviewDisplayText(m.text,tHideTags,false);
const hid=applyPreviewHiddenToMessage(scopeKey,m.msgKey,baseText);if(hid.text)return{text:hid.text,isPlaceholder:false,isHiddenAll:false,rawBase:baseText};if(hid.hiddenApplied>0)return{text:'（该条消息内容已手动隐藏，点击气泡旁恢复按钮或顶部「隐藏/折叠」可恢复）',isPlaceholder:true,isHiddenAll:true,rawBase:baseText};
return{text:'（该条消息仅包含已隐藏的标签内容，关闭「隐藏标签」可查看原文）',isPlaceholder:true,isHiddenAll:false,rawBase:baseText};};const getTabVisibleMsgs=()=> {const list=[];if(tPageNum===1&&greetingTextClean){if(!tMessages.length|| !isGreetingDuplicatedWithFirst(greetingTextClean,tMessages[0])){list.push({isGreeting:true,msgKey:'greeting',dialogsId:'',num:0,role:'assistant',time:'',ts:0,
text:greetingTextClean,});}
}
for(const m of tMessages){list.push({...m,msgKey:m.msgKey||buildDialogMsgKey(m,m.num)});}
return list;};const updateTabPager=()=> {if(tabWin.closed)return;const canNext=tPageNum<totalDisplayPages|| (apiOrder==='asc'&&hasMoreUnknown);const canPrev=tPageNum>1;tPage.textContent=hasKnownTotal
?`第 ${tPageNum} / ${totalDisplayPages} 页`
:`第 ${tPageNum} 页${hasMoreUnknown?'（可翻下页）':` / 共 ${totalDisplayPages} 页`}`;tPage.disabled=tLoading|| (!hasKnownTotal&&totalDisplayPages<=1);tFirst.disabled=tLoading||tPageNum<=1;tPrev.disabled=tLoading|| !canPrev;tNext.disabled=tLoading|| !canNext;tLast.disabled=tLoading|| !hasKnownTotal||tPageNum>=totalDisplayPages;tMeta.textContent=hasKnownTotal
?`当前为阅读模式 · 支持划选隐藏/折叠或「点段隐藏」，导出可选原版或清理后纯净版 · 第 ${tPageNum} / ${totalDisplayPages} 页（共 ${totalCount} 条）`
:`当前为阅读模式 · 支持划选隐藏/折叠或「点段隐藏」，导出可选原版或清理后纯净版 · 第 ${tPageNum} 页`;};const highlightTabHtml=(text,kw)=> {const res=highlightHtml(text,kw);return{html:res.html.replace(/class="cmh-pvp-mark"/g,'class="mark"'),hits:res.hits};};const renderTabMessages=(scrollPos='top')=> {if(tabWin.closed)return;const prevY=tabWin.scrollY;hideTabSelBar();tRenderedParas=[];updateTabMgrBtn();
const displayMsgs=getTabVisibleMsgs();if(!displayMsgs.length){tList.innerHTML='<div class="empty">本页暂无消息记录。</div>';tHit.textContent='';updateTabPager();return;}
let totalHits=0;tList.innerHTML=displayMsgs.map((m)=> {const cls=m.role==='user'?'user':m.role==='system'?'system':'assistant';const who=m.role==='user'?'我':m.role==='system'?'系统':roleName;const tPart=m.time?formatDateTimeShort(m.time):'';const msgLabel=m.isGreeting?'开场白':`#${m.num}`;const formatted=formatTabMsg(m);let inner='';if(formatted.isPlaceholder){
const r=highlightTabHtml(formatted.text,tSearchKw);totalHits+=r.hits;inner=r.html;}else{const segs=buildFoldedSegmentsForMessage(scopeKey,m.msgKey,formatted.text);inner=segs.map((seg)=> {if(seg.type==='fold'){const tr=highlightTabHtml(seg.title,tSearchKw);const br=highlightTabHtml(seg.body,tSearchKw);totalHits+=tr.hits+br.hits;
const autoOpen=Boolean(tSearchKw.trim()&&br.hits>0);return`<details class="fld" data-fold-id="${escHtml(seg.id||'')}"${autoOpen?' open':''}><summary class="fld-s">${tr.html}</summary><div class="fld-b">${br.html}</div></details>`;}
if(tTapMode){const paras=seg.text.split(/\n+/).map((p)=>p.trim()).filter(Boolean);return paras.map((paraText)=> {const pIdx=tRenderedParas.length;tRenderedParas.push({msgKey:m.msgKey,msgLabel,text:paraText});const pr=highlightTabHtml(paraText,tSearchKw);totalHits+=pr.hits;return`<div class="para" data-t-para="${pIdx}" title="轻点隐藏此段">${pr.html}</div>`;}).join('');}
const sr=highlightTabHtml(seg.text,tSearchKw);totalHits+=sr.hits;return sr.html;}).join('');}
const hideBtnHtml=cls!=='system'
?`<button type="button" class="bhide${formatted.isHiddenAll?' rst':''}" data-t-whole="${escHtml(m.msgKey)}" data-t-label="${escHtml(msgLabel)}" data-t-hidden="${formatted.isHiddenAll?'1':'0'}" title="${formatted.isHiddenAll?'恢复整条气泡显示':'一键隐藏整条气泡'}">${formatted.isHiddenAll?ico('eye'):ico('eyeOff')}</button>`
:'';return`<div class="m ${cls}"><div class="meta"><span class="who">${escHtml(who)}</span>${m.isGreeting?'<span class="gtag">开场白</span>':`<span>#${m.num}</span>`}${tPart?`<span>${escHtml(tPart)}</span>`:''}</div><div class="bwrap"><div class="b" data-msg-key="${escHtml(m.msgKey)}" data-msg-label="${escHtml(msgLabel)}">${inner}</div>${hideBtnHtml}</div></div>`;}).join('');
tHit.textContent=tSearchKw.trim()?`命中 ${totalHits} 处`:'';updateTabPager();const captureTabBubbleAnchor=(msgKey)=> {try{const b=[...tList.querySelectorAll('.b')].find((el)=>el.dataset.msgKey===msgKey);if(!b)return'keep';return{anchorMsgKey:msgKey,anchorTop:b.getBoundingClientRect().top};}catch(_){return'keep';}
};const tMsgMap=new Map(displayMsgs.map((x)=> [x.msgKey,x]));tList.querySelectorAll('[data-t-whole]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();const mKey=btn.dataset.tWhole||'';const mLabel=btn.dataset.tLabel||'';const isHiddenNow=btn.dataset.tHidden==='1';const anchorOpt=captureTabBubbleAnchor(mKey);if(isHiddenNow){
if(restorePreviewMessageHiddenAll(scopeKey,mKey)){renderTabMessages(anchorOpt);syncBackToOpener();showTabToast(`已恢复 ${mLabel} 的完整显示`);}
}else{const rawObj=tMsgMap.get(mKey);const rawPreview=rawObj?formatPreviewDisplayText(rawObj.text,tHideTags,false):'';if(addPreviewWholeMessageHide(scopeKey,mKey,mLabel,rawPreview)){renderTabMessages(anchorOpt);syncBackToOpener();showTabToast(`已隐藏整条 ${mLabel}（点击气泡旁眼睛可恢复）`);checkPreviewCacheWarning();}
}
};});if(tTapMode){tList.querySelectorAll('[data-t-para]').forEach((el)=> {el.onclick=()=> {const info=tRenderedParas[Number(el.dataset.tPara)];if(!info)return;const anchorOpt=captureTabBubbleAnchor(info.msgKey);if(addPreviewHiddenSnippet(scopeKey,info.msgKey,info.msgLabel,info.text)){renderTabMessages(anchorOpt);syncBackToOpener();showTabToast(`已隐藏 ${info.msgLabel} 中该段`);
checkPreviewCacheWarning();}
};});}
if(scrollPos&&typeof scrollPos==='object'){if(scrollPos.foldId){const fEl=[...tList.querySelectorAll('.fld')].find((el)=>el.dataset.foldId===scrollPos.foldId);if(fEl){fEl.scrollIntoView({behavior:'smooth',block:'center'});fEl.classList.add('just-folded');setTimeout(()=> {if(!tabWin.closed)fEl.classList.remove('just-folded');},1600);return;}
}
if(scrollPos.anchorMsgKey){const bEl=[...tList.querySelectorAll('.b')].find((el)=>el.dataset.msgKey===scrollPos.anchorMsgKey);if(bEl){if(Number.isFinite(scrollPos.anchorTop)){const curTop=bEl.getBoundingClientRect().top;tabWin.scrollTo({top:Math.max(0,tabWin.scrollY+(curTop-scrollPos.anchorTop))});}else{bEl.scrollIntoView({behavior:'smooth',block:'center'});}
return;}
}
tabWin.scrollTo({top:prevY});}else if(tSearchKw.trim()&&totalHits>0){tList.querySelector('.mark')?.scrollIntoView({behavior:'smooth',block:'center'});}else if(scrollPos==='top'){tabWin.scrollTo({top:0});}else if(scrollPos==='bottom'){tabWin.scrollTo({top:tDoc.documentElement.scrollHeight});}else if(scrollPos==='keep'){tabWin.scrollTo({top:prevY});}
};const loadTabDisplayPage=async(targetPage,scrollPos='top')=> {if(tLoading|| !fetcher||tabWin.closed)return;let dp=Number(targetPage)||1;if(hasKnownTotal)dp=Math.max(1,Math.min(totalDisplayPages,dp));else dp=Math.max(1,dp);const startIdx=(dp-1)*DISPLAY_PAGE_SIZE;const endIdx=hasKnownTotal?Math.min(totalCount,dp*DISPLAY_PAGE_SIZE):dp*DISPLAY_PAGE_SIZE;
const neededApiPages=new Set();for(let k=startIdx;k<endIdx;k++ ){if(apiOrder==='desc'&&hasKnownTotal){const descPos=(totalCount-1)-k;if(descPos>=0)neededApiPages.add(Math.floor(descPos/apiPageSize)+1);}else{neededApiPages.add(Math.floor(k/apiPageSize)+1);}
}
const needNet=[...neededApiPages].some((ap)=> !rawApiCache.has(ap));tLoading=true;updateTabPager();if(needNet)tList.innerHTML=`<div class="empty">正在读取第 ${dp}${hasKnownTotal?` / ${totalDisplayPages}`:''} 页...</div>`;try{let lastRes=null;for(const ap of[...neededApiPages].sort((a,b)=>a-b)){const fetched=await ensureRawApiPage(ap);if(tabWin.closed)return;
if(fetched.res)lastRes=fetched.res;}
const sliceMsgs=[];const finalEnd=hasKnownTotal?Math.min(totalCount,dp*DISPLAY_PAGE_SIZE):dp*DISPLAY_PAGE_SIZE;for(let k=startIdx;k<finalEnd;k++ ){let item=null;if(apiOrder==='desc'&&hasKnownTotal){const descPos=(totalCount-1)-k;if(descPos<0)continue;item=(rawApiCache.get(Math.floor(descPos/apiPageSize)+1)|| [])[descPos%apiPageSize]||null;}else{
item=(rawApiCache.get(Math.floor(k/apiPageSize)+1)|| [])[k%apiPageSize]||null;}
if(item)sliceMsgs.push({...item,num:k+1});}
if(!sliceMsgs.length){hasMoreUnknown=false;totalDisplayPages=Math.max(1,Math.min(totalDisplayPages,dp-1));showTabToast('已经到最后一页了');tLoading=false;renderTabMessages('keep');return;}
if(!hasKnownTotal){totalDisplayPages=Math.max(totalDisplayPages,dp);hasMoreUnknown=!(sliceMsgs.length<DISPLAY_PAGE_SIZE||lastRes?.explicitHasNext===false);}
tPageNum=dp;tMessages=sliceMsgs;renderTabMessages(scrollPos);}catch(err){if(!tabWin.closed)tList.innerHTML=`<div class="empty" style="color:#C25567;">读取失败：${escHtml(err?.message||err)}</div>`;}finally{tLoading=false;if(!tabWin.closed)updateTabPager();}
};const findTabBubble=(node)=> {let cur=node&&node.nodeType===3?node.parentElement:node;while(cur&&cur!==tList&&cur!==tDoc.body){if(cur.classList&&cur.classList.contains('b'))return cur;cur=cur.parentElement;}
return null;};const getTabSelection=()=> {try{return tabWin.getSelection?.()||tDoc.getSelection?.()||null;}catch(_){return null;}
};const checkTabSelection=()=> {if(tabWin.closed||tTapMode)return;const sel=getTabSelection();if(!sel||sel.isCollapsed||sel.rangeCount===0)return;const b1=findTabBubble(sel.anchorNode);const b2=findTabBubble(sel.focusNode);if(!b1||b1!==b2)return;const selectedText=String(sel.toString()||'').replace(/\r\n/g,'\n').trim();if(!selectedText)return;
const msgKey=b1.dataset.msgKey||'';const msgLabel=b1.dataset.msgLabel||'';if(!msgKey)return;tPendingSel={msgKey,msgLabel,text:selectedText};tSelInfo.textContent=`已选中 ${msgLabel} · ${selectedText.length} 字`;tSelBar.hidden=false;};tDoc.addEventListener('selectionchange',()=> {if(tabWin.closed||tTapMode)return;clearTimeout(tSelTimer);tSelTimer=setTimeout(()=> {
const sel=getTabSelection();if(!sel||sel.isCollapsed|| !String(sel.toString()||'').trim())return;checkTabSelection();},100);});tList.addEventListener('mouseup',()=>setTimeout(checkTabSelection,30));tList.addEventListener('touchend',()=>setTimeout(checkTabSelection,160));tSelFold.addEventListener('pointerdown',(e)=> {e.preventDefault();e.stopPropagation();});
tSelFold.addEventListener('mousedown',(e)=> {e.preventDefault();e.stopPropagation();});tSelFold.onclick=()=> {if(!tPendingSel)return;const{msgKey,msgLabel,text}=tPendingSel;const res=addPreviewFoldSnippet(scopeKey,msgKey,msgLabel,text);if(!res.ok){showTabToast(res.reason==='single-line'?'请至少选中两行内容（第一行作标题，其余行将折叠）':'该片段已设置折叠');return;}
try{tabWin.getSelection()?.removeAllRanges?.();}catch(_){}
hideTabSelBar();renderTabMessages({foldId:res.id,anchorMsgKey:msgKey});syncBackToOpener();showTabToast(`已折叠 ${msgLabel} 中的选中内容`);checkPreviewCacheWarning();};tSelHide.addEventListener('pointerdown',(e)=> {e.preventDefault();e.stopPropagation();});tSelHide.addEventListener('mousedown',(e)=> {e.preventDefault();e.stopPropagation();});tSelHide.onclick=()=> {
if(!tPendingSel)return;const{msgKey,msgLabel,text}=tPendingSel;let anchorOpt='keep';try{const b=[...tList.querySelectorAll('.b')].find((el)=>el.dataset.msgKey===msgKey);if(b)anchorOpt={anchorMsgKey:msgKey,anchorTop:b.getBoundingClientRect().top};}catch(_){}
const ok=addPreviewHiddenSnippet(scopeKey,msgKey,msgLabel,text);try{tabWin.getSelection()?.removeAllRanges?.();}catch(_){}
hideTabSelBar();if(ok){renderTabMessages(anchorOpt);syncBackToOpener();showTabToast(`已隐藏 ${msgLabel} 中的选中片段`);checkPreviewCacheWarning();}else{showTabToast('该片段已在隐藏列表中');}
};tSelCancel.onclick=()=> {try{tabWin.getSelection()?.removeAllRanges?.();}catch(_){}
hideTabSelBar();};tHideBtn.onclick=()=> {tHideTags=!tHideTags;tHideBtn.textContent=tHideTags?'隐藏标签 ✓':'显示原标签';tHideBtn.className=tHideTags?'pill act':'pill sec';renderTabMessages('keep');};tTapBtn.onclick=()=> {tTapMode=!tTapMode;tTapBtn.textContent=tTapMode?'点段隐藏 ✓':'点段隐藏';tTapBtn.className=tTapMode?'pill act':'pill sec';tTapHint.style.display=tTapMode?'block':'none';
tList.classList.toggle('tap-mode',tTapMode);if(tTapMode){try{tabWin.getSelection()?.removeAllRanges?.();}catch(_){}
hideTabSelBar();}
renderTabMessages('keep');};tMgrBtn.onclick=()=> {tDoc.querySelector('.mask.hm-mask')?.remove();const hmMask=tDoc.createElement('div');hmMask.className='mask hm-mask';tDoc.body.appendChild(hmMask);const initList=getPreviewHiddenList(scopeKey);const initHideN=initList.filter((x)=> (x.mode||'hide')!=='fold').length;const initFoldN=initList.filter((x)=>x.mode==='fold').length;
let activeTab=(initHideN===0&&initFoldN>0)?'fold':'hide';const renderHm=()=> {const allList=getPreviewHiddenList(scopeKey);const hideList=allList.filter((x)=> (x.mode||'hide')!=='fold');const foldList=allList.filter((x)=>x.mode==='fold');const shownList=activeTab==='fold'?foldList:hideList;const cacheStats=getPreviewCacheStats();const isFoldTab=activeTab==='fold';
hmMask.innerHTML=`
            <div class="dlg">
              <div class="dlg-hd">
                <span>隐藏与折叠管理 (${allList.length})</span>
                <button type="button" class="pill sec" data-hm-close>关闭</button>
              </div>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
                <button type="button" class="pill ${!isFoldTab?'act':'sec'}" data-hm-tab="hide">已隐藏 (${hideList.length})</button>
                <button type="button" class="pill ${isFoldTab?'act':'sec'}" data-hm-tab="fold">已折叠 (${foldList.length})</button>
              </div>
              <div style="font-size:11px;color:#677A8F;background:rgba(255,255,255,0.75);padding:7px 10px;border-radius:10px;border:1px solid #D6E2F0;line-height:1.5;">
                修改与主页面实时同步（全账号共 ${cacheStats.totalEntries} 条 / 约 ${cacheStats.kb} KB）；如需保留纯净版请及时导出。
              </div>
              <div class="hm-list">
                ${shownList.length?shownList.slice().reverse().map((item)=> {
const isFold=item.mode==='fold';const charLen=Number(item.textLen||item.text?.length||0);const snip=isFold?`标题：${item.title||item.preview||''}`:`${item.wholeMsg?'【整条气泡】':''}${String(item.preview||item.text||'').slice(0,140)}`;
return`<div class="hm-item"><div style="display:flex;align-items:center;justify-content:space-between;gap:6px;"><span style="font-weight:750;color:${isFold?'#4A71A3':'#B85265'};">${escHtml(item.msgLabel||item.msgKey)} · 约 ${charLen} 字</span><button type="button" class="pill sec" data-hm-restore="${escHtml(item.id)}">${isFold?'取消折叠':'恢复显示'}</button></div><div class="hm-snip">${escHtml(snip)}${snip.length>=140?'…':''}</div></div>`;
}).join(''):`<div class="empty" style="padding:20px 10px;">当前对话还没有${isFoldTab?'已折叠':'已隐藏'}的内容。</div>`}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <div>${shownList.length?`<button type="button" class="pill dng" id="hm-t-clear">${isFoldTab?'清空本页折叠':'恢复本页隐藏'}</button>`:''}</div>
                <button type="button" class="pill act" data-hm-close>完成</button>
              </div>
            </div>`;
hmMask.querySelectorAll('[data-hm-close]').forEach((b)=> {b.onclick=()=>hmMask.remove();});hmMask.querySelectorAll('[data-hm-tab]').forEach((b)=> {b.onclick=()=> {activeTab=b.dataset.hmTab;renderHm();};});hmMask.querySelectorAll('[data-hm-restore]').forEach((b)=> {b.onclick=()=> {removePreviewHiddenSnippet(scopeKey,b.dataset.hmRestore);renderTabMessages('keep');
syncBackToOpener();renderHm();showTabToast(isFoldTab?'已取消该段折叠':'已恢复该片段显示');};});hmMask.querySelector('#hm-t-clear')?.addEventListener('click',()=> {if(!tabWin.confirm(isFoldTab?'确认清空当前对话全部已折叠的内容吗？':'确认恢复当前对话全部已隐藏的内容吗？'))return;clearPreviewHiddenForScopeByMode(scopeKey,activeTab);renderTabMessages('keep');syncBackToOpener();renderHm();
showTabToast(isFoldTab?'已清空当前对话折叠':'已恢复当前对话隐藏内容');});};hmMask.addEventListener('click',(e)=> {if(e.target===hmMask)hmMask.remove();});renderHm();};tExportBtn.onclick=()=> {if(state.archiveExportJob){showTabToast('当前已有导出任务正在进行');return;}
tDoc.querySelector('.mask.exp-mask')?.remove();const eMask=tDoc.createElement('div');eMask.className='mask exp-mask';const hidN=getPreviewHiddenList(scopeKey).filter((x)=> (x.mode||'hide')!=='fold').length;
eMask.innerHTML=`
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
                <div style="font-size:11.5px;color:#766E6B;">去除标签和特殊符号${hidN?`，剔除 <b style="color:#B85265;">${hidN}</b> 处隐藏`:''}。</div>
                <button type="button" class="pill act" id="tb-exp-clean">导出纯净阅读版</button>
              </div>
            </div>
          </div>`;
tDoc.body.appendChild(eMask);eMask.addEventListener('click',(e)=> {if(e.target===eMask)eMask.remove();});eMask.querySelector('[data-e-close]').onclick=()=>eMask.remove();eMask.querySelector('#tb-exp-orig').onclick=()=> {eMask.remove();showTabToast('已开始导出原版，请稍候...');void exportSessionOrArchiveTxt(role,archive,archiveIdx,'original');};
eMask.querySelector('#tb-exp-clean').onclick=()=> {eMask.remove();showTabToast('已开始导出纯净阅读版，请稍候...');void exportSessionOrArchiveTxt(role,archive,archiveIdx,'clean');};};let tComp=false;tSearch.addEventListener('compositionstart',()=> {tComp=true;});tSearch.addEventListener('compositionend',()=> {tComp=false;tSearchKw=tSearch.value||'';renderTabMessages('keep');});
tSearch.addEventListener('input',()=> {if(tComp)return;tSearchKw=tSearch.value||'';renderTabMessages('keep');});tFirst.onclick=()=>void loadTabDisplayPage(1,'top');tPrev.onclick=()=>void loadTabDisplayPage(tPageNum-1,'top');tNext.onclick=()=>void loadTabDisplayPage(tPageNum+1,'top');tLast.onclick=()=>void loadTabDisplayPage(totalDisplayPages,'bottom');tPage.onclick=()=> {
if(tLoading||totalDisplayPages<=1)return;const input=tabWin.prompt(`请输入要跳转的页码（1 ~ ${totalDisplayPages}）：`,String(tPageNum));if(input===null)return;const target=Math.floor(Number(input));if(!Number.isFinite(target)||target<1||target>totalDisplayPages){showTabToast(`请输入 1 ~ ${totalDisplayPages} 之间的页码`);return;}
void loadTabDisplayPage(target,'top');};renderTabMessages('top');};btnFirst.onclick=()=>void loadDisplayPage(1,'top');btnPrev.onclick=()=>void loadDisplayPage(curDisplayPage-1,'top');btnNext.onclick=()=>void loadDisplayPage(curDisplayPage+1,'top');btnLast.onclick=()=>void loadDisplayPage(totalDisplayPages,'bottom');let pvComp=false;
searchInput.addEventListener('compositionstart',()=> {pvComp=true;});searchInput.addEventListener('compositionend',()=> {pvComp=false;searchKw=searchInput.value||'';renderCurrentMessages('keep');});searchInput.addEventListener('input',()=> {if(pvComp)return;searchKw=searchInput.value||'';renderCurrentMessages('keep');});loadingPage=true;
const greetingPromise=fetchRoleGreeting(role).then((rawG)=> {if(rawG)greetingTextClean=cleanDialogFragment(rawG);}).catch(()=> {});try{let firstRes=null;let usedOfficial=false;if(archive){const aid=getArchiveRecordId(archive);if(aid!=null){try{apiPageSize=80;const r=await requestArchiveExportDialogPage(aid,1,apiPageSize);if(r&&r.rows&&r.rows.length>0){firstRes=r;
usedOfficial=true;fetcher=(p,sz)=>requestArchiveExportDialogPage(aid,p,sz);}
}catch(_){}
}
if(!firstRes&& !closed){const resolved=await resolveBestArchiveSessionId(role,archive,state.archiveMap.get(role.id));if(resolved.sessionId){apiPageSize=50;const r=await requestDialogPage(role.id,resolved.sessionId,1,apiPageSize);if(r&&r.rows&&r.rows.length>0){firstRes=r;fetcher=(p,sz)=>requestDialogPage(role.id,resolved.sessionId,p,sz);}
}
}
}else{const tryLoadMainSid=async(sidToTry)=> {if(!sidToTry||closed)return false;for(const sz of[50,16]){if(closed)return false;try{const r=await requestDialogPage(role.id,sidToTry,1,sz);if(r&&r.rows&&r.rows.length>0){apiPageSize=sz;firstRes=r;fetcher=(p,pageSz)=>requestDialogPage(role.id,sidToTry,p,pageSz);return true;}
}catch(_){}
}
return false;};const cachedSid=realSessionId(role.lastSessionId)||realSessionId(state.chatMetaMap.get(role.id)?.sessionId);let okMain=await tryLoadMainSid(cachedSid);if(!okMain&& !closed){metaEl.textContent='正在同步最新会话...';const freshSid=await refreshLatestSessionIdForRole(role,5);if(freshSid&&freshSid!==cachedSid){okMain=await tryLoadMainSid(freshSid);}
}
}
await greetingPromise;if(closed)return;if(!firstRes|| !firstRes.rows.length){if(greetingTextClean){metaEl.textContent='暂无后续聊天记录（已显示角色开场白）';curDisplayPage=1;curMessages=[];loadingPage=false;renderCurrentMessages('top');return;}
metaEl.textContent='暂无可阅读的对话记录';bodyEl.innerHTML='<div class="cmh-pvp-empty">没有读取到任何聊天消息（可能是空会话或已被平台清理）。</div>';loadingPage=false;updatePagerButtons();return;}
const rawMsgs=parseRowsToMsgs(firstRes.rows);apiOrder=detectOrder(rawMsgs,!usedOfficial);hasKnownTotal=Boolean(firstRes.hasTotal);totalCount=firstRes.hasTotal?Math.max(firstRes.total,rawMsgs.length):rawMsgs.length;if(archive&&firstRes.hasTotal&&totalCount>0){archive.__resolvedTotal=totalCount;scheduleSaveCache();}else if(!archive&&firstRes.hasTotal&&totalCount>0){
const prevSt=state.roleStatsMap.get(role.id);if(prevSt&& !prevSt.error&&totalCount>(prevSt.mainTotal||0)){prevSt.mainTotal=totalCount;scheduleSaveCache();}
}
if(firstRes.hasTotal&&firstRes.total>rawMsgs.length&&rawMsgs.length>0&&rawMsgs.length<apiPageSize){apiPageSize=rawMsgs.length;}
rawApiCache.set(1,rawMsgs);totalDisplayPages=Math.max(1,Math.ceil(totalCount/DISPLAY_PAGE_SIZE));hasMoreUnknown=!hasKnownTotal&& (
firstRes.explicitHasNext===true||
(firstRes.explicitHasNext!==false&&rawMsgs.length>=Math.min(apiPageSize,16))
);const roundsEst=Math.floor(totalCount/2);metaEl.innerHTML=hasKnownTotal
?`${greetingTextClean?'含开场白 · ':''}共 <b>${totalCount}</b> 条（约 <b>${roundsEst}</b> 轮）· 每页 ${DISPLAY_PAGE_SIZE} 条`
:`${greetingTextClean?'含开场白 · ':''}当前已缓存 ${rawMsgs.length} 条 · 每页 ${DISPLAY_PAGE_SIZE} 条`;loadingPage=false;const initialPage=(!archive&&hasKnownTotal&&apiOrder==='desc')?totalDisplayPages:1;await loadDisplayPage(initialPage,initialPage===totalDisplayPages&& !archive&&apiOrder==='desc'?'bottom':'top');}catch(err){loadingPage=false;if(!closed){metaEl.textContent='阅读模式加载失败';
bodyEl.innerHTML=`<div class="cmh-pvp-empty" style="color:#C25567;">读取失败：${escHtml(err?.message||err)}</div>`;updatePagerButtons();}
}
}
async function openQuickAddToFolderModal(role){if(!role|| !role.id)return;const old=panel.querySelector('.cmh-modal-mask');if(old)old.remove();const mask=document.createElement('div');mask.className='cmh-modal-mask';
mask.innerHTML=`
      <div class="cmh-modal">
        <div class="cmh-modal-head">
          <span>加入指定收藏夹 · ${escHtml(role.name)}</span>
          <button type="button" class="cmh-close" data-close>✕</button>
        </div>
        <div style="font-size:11px;color:#96908E;">正在读取收藏夹列表...</div>
      </div>
    `;panel.appendChild(mask);
mask.querySelector('[data-close]').onclick=()=>mask.remove();mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});try{const folders=await requestFavoriteFolders();state.orgFolders=folders;const modal=mask.querySelector('.cmh-modal');let searchKw='';let selectedFid='';
modal.innerHTML=`
        <div class="cmh-modal-head">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">加入收藏夹 · ${escHtml(getRoleDisplayName(role))}</span>
          <button type="button" class="cmh-close" data-close>✕</button>
        </div>
        <div class="cmh-org-label-row">
          <div class="cmh-tip-text">选择要加入的收藏夹，不影响原有收藏。</div>
          <button type="button" class="cmh-btn-new-folder" id="qa-new-folder" title="新建收藏夹并自动选中">${ico('plus')}<span>新建收藏夹</span></button>
        </div>
        <input type="text" class="cmh-input" id="qa-folder-search" autocomplete="off" placeholder="搜索收藏夹名称...">
        <select class="cmh-select" id="qa-folder-select" style="width:100%;"></select>
        <div class="cmh-btn-row" style="justify-content:flex-end;">
          <button type="button" class="cmh-btn" data-close>取消</button>
          <button type="button" class="cmh-btn primary" id="qa-submit" disabled>确认加入</button>
        </div>
      `;
modal.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>mask.remove();});const sInput=modal.querySelector('#qa-folder-search');const selEl=modal.querySelector('#qa-folder-select');const submitEl=modal.querySelector('#qa-submit');const updateSelectOptions=()=> {const kw=searchKw.trim().toLocaleLowerCase('zh-CN');
const list=state.orgFolders.filter((f)=> !kw||String(f.name||'').toLocaleLowerCase('zh-CN').includes(kw));
selEl.innerHTML=`
          <option value="" ${!selectedFid?'selected':''}>-- 请选择要加入的收藏夹 --</option>
          ${list.map((f)=>`<option value="${escHtml(f.id)}" ${String(selectedFid)===String(f.id)?'selected':''}>${escHtml(f.name||'未命名')}（${f.characterCnt||0} 张）</option>`).join('')}
        `;submitEl.disabled=!selectedFid;};updateSelectOptions();
modal.querySelector('#qa-new-folder')?.addEventListener('click',async()=> {const newFid=await promptAndCreateFolderQuick('新建收藏夹');if(newFid){selectedFid=newFid;searchKw='';sInput.value='';updateSelectOptions();}
});let qaComposing=false;sInput.addEventListener('compositionstart',()=> {qaComposing=true;});sInput.addEventListener('compositionend',()=> {qaComposing=false;searchKw=sInput.value||'';updateSelectOptions();});sInput.addEventListener('input',()=> {if(qaComposing)return;searchKw=sInput.value||'';updateSelectOptions();});
selEl.onchange=(e)=> {selectedFid=e.target.value;submitEl.disabled=!selectedFid;};submitEl.onclick=async()=> {if(!selectedFid)return;const fid=selectedFid;const found=state.orgFolders.find((x)=>String(x.id)===String(fid));const fname=found?found.name:`收藏夹 ${fid}`;const btn=modal.querySelector('#qa-submit');btn.disabled=true;btn.textContent='处理中...';try{
if(!(role.favoriteKnown&&role.isFav)){await requestFollowCharacter(role.id,true);role.isFav=true;role.favoriteKnown=true;}
const res=await addCharsToFolderBatch(fid,[role.id]);await saveCacheNow();mask.remove();const msg=res.skipped
?`「${role.name}」已在「${fname}」中`
:`已将「${role.name}」加入「${fname}」`;setStatus(msg,'ok');showToast(msg,'ok');renderAll();}catch(err){showToast(`加入失败：${err?.message||err}`,'err');btn.disabled=false;btn.textContent='确认加入';}
};}catch(err){mask.remove();showToast(`读取收藏夹失败：${err?.message||err}`,'err');}
}
function renderUpdateUI(){if(!uiReady)return;if(fab)fab.classList.toggle('has-update',Boolean(state.updateAvailable));if(updateBannerEl){if(state.updateAvailable&& !state.updateDismissed){updateBannerEl.hidden=false;
updateBannerEl.innerHTML=`
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🎉 发现新版本 <b>v${escHtml(state.latestVersion)}</b>（当前 v${escHtml(SCRIPT_VERSION)}）</span>
          <div class="cmh-update-actions">
            <button type="button" class="cmh-btn primary" id="cmh-banner-update" style="padding:3px 9px;font-size:11px;">⬆️ 立即更新</button>
            <button type="button" class="cmh-btn" id="cmh-banner-later" style="padding:3px 7px;font-size:11px;">稍后</button>
          </div>
        `;
updateBannerEl.querySelector('#cmh-banner-update').onclick=openScriptUpdateInstall;updateBannerEl.querySelector('#cmh-banner-later').onclick=()=> {state.updateDismissed=true;renderUpdateUI();};}else{updateBannerEl.hidden=true;}
}
if(state.view==='home'){renderHeader();renderHomeView();}
}
async function openPageAuthorFolderModal(authorKey,authorLabel,cards,options={}){const source=options.source||'page';const isRolesSource=source==='roles';const isFollowSource=source==='follow';const scopeLabel=isRolesSource?'当前筛选':(isFollowSource?'公开作品中':'当前页');const rawTargets=Array.isArray(cards)?cards.filter((c)=>c&&c.id):[];
const targets=(isRolesSource||isFollowSource)?rawTargets.filter((c)=> !isRoleRemovedOrDeleted(c)):rawTargets;if(!targets.length){showToast((isRolesSource||isFollowSource)?'该作者下没有可收藏或归夹的有效角色卡':'该作者在当前页暂无可操作的角色卡','warn');return;}
const old=panel.querySelector('.cmh-modal-mask');if(old)old.remove();const firstWithAid=targets.find((c)=>c.authorId);const aid=options.authorId||firstWithAid?.authorId||'';const dispAuthor=getAuthorDisplayName(aid,authorLabel)||String(authorLabel||'').trim()||'作者';const cleanAuthor=getAuthorCleanName(aid,authorLabel)||String(authorLabel||'').trim()||'新建收藏夹';
const unfavTargets=targets.filter((r)=> !(r.favoriteKnown&&r.isFav));const unfavN=unfavTargets.length;const showOnlyFavOption=!isRolesSource||unfavN>0;const mask=document.createElement('div');mask.className='cmh-modal-mask';
mask.innerHTML=`
      <div class="cmh-modal">
        <div class="cmh-modal-head">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">按作者收藏 · ${escHtml(dispAuthor)}</span>
          <button type="button" class="cmh-close" data-close>${ico('close')}</button>
        </div>
        <div style="font-size:11px;color:#96908E;">正在读取收藏夹列表...</div>
      </div>
    `;
panel.appendChild(mask);mask.querySelector('[data-close]').onclick=()=>mask.remove();mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});try{const folders=await requestFavoriteFolders();state.orgFolders=folders;const modal=mask.querySelector('.cmh-modal');let searchKw='';let selectedFid='';
const sameNameFolder=state.orgFolders.find((f)=>String(f.name||'').trim()===cleanAuthor);if(sameNameFolder)selectedFid=String(sameNameFolder.id);let stepNo=1;
modal.innerHTML=`
        <div class="cmh-modal-head">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">按作者收藏 · ${escHtml(dispAuthor)} (${targets.length}张)</span>
          <button type="button" class="cmh-close" data-close>${ico('close')}</button>
        </div>
        <div class="cmh-modal-list" style="max-height:68vh;gap:8px;padding-right:2px;">
          <div class="cmh-tip-text" style="background:rgba(255,255,255,0.72);padding:6px 9px;border-radius:10px;border:1px solid var(--border);">
            ${scopeLabel}该作者共 <b>${targets.length}</b> 张卡${unfavN?`（其中 <b>${unfavN}</b> 张未收藏，归夹时会自动先收藏）`:'（均已收藏，可直接归入收藏夹）'}。
          </div>

          ${showOnlyFavOption?`
            <div style="padding:9px 10px;border-radius:12px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;">
              <div style="font-size:11.5px;font-weight:800;color:#3E3431;">方式 ${stepNo++}：仅收藏该作者未藏角色（不加夹）</div>
              <div style="font-size:10.5px;color:#766E6B;line-height:1.45;">
                ${unfavN?`只收藏${scopeLabel}该作者未收藏的 ${unfavN} 张角色，不加入任何收藏夹。`:`${scopeLabel}该作者的角色均已收藏，无需重复收藏。`}
              </div>
              <button type="button" class="cmh-btn sky" id="paf-only-fav" ${!unfavN||state.pageBusy||state.orgBusy?'disabled':''}>
                ${ico('star')}<span>${unfavN?`仅收藏未藏角色 (${unfavN} 张)`:'已全部收藏'}</span>
              </button>
            </div>
          `:''}

          <div style="padding:9px 10px;border-radius:12px;background:#fff;border:1px solid #B9D0EA;display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:11.5px;font-weight:800;color:#446D9E;">方式 ${stepNo++}：以作者名一键新建并归入</div>
            <div style="font-size:10.5px;color:#766E6B;line-height:1.45;">
              ${sameNameFolder?`检测到已有同名收藏夹「${escHtml(cleanAuthor)}」，点击将直接归入该收藏夹。`:`默认以「${escHtml(cleanAuthor)}」新建收藏夹并自动归入这 ${targets.length} 张卡（弹窗内可改名）。`}
            </div>
            <button type="button" class="cmh-btn-new-folder" id="paf-new-by-author" style="padding:6px 12px;font-size:11.5px;justify-content:center;">
              ${ico('plus')}<span>${sameNameFolder?`直接归入「${escHtml(cleanAuthor)}」`:`以「${escHtml(cleanAuthor.slice(0,14))}${cleanAuthor.length>14?'…':''}」新建并归入`}</span>
            </button>
          </div>

          <div style="padding:9px 10px;border-radius:12px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:11.5px;font-weight:750;color:#3E3431;">方式 ${stepNo++}：加入已有收藏夹</div>
            <input type="text" class="cmh-input" id="paf-folder-search" autocomplete="off" placeholder="搜索已有收藏夹名称...">
            <select class="cmh-select" id="paf-folder-select" style="width:100%;"></select>
            <div class="cmh-btn-row" style="justify-content:flex-end;">
              <button type="button" class="cmh-btn" data-close>取消</button>
              <button type="button" class="cmh-btn primary" id="paf-submit" ${selectedFid?'':'disabled'}>${unfavN?'确认收藏并加入':'确认加入收藏夹'}</button>
            </div>
          </div>
        </div>
      `;
modal.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>mask.remove();});const sInput=modal.querySelector('#paf-folder-search');const selEl=modal.querySelector('#paf-folder-select');const submitEl=modal.querySelector('#paf-submit');const updateSelectOptions=()=> {const kw=searchKw.trim().toLocaleLowerCase('zh-CN');
const list=state.orgFolders.filter((f)=> !kw||String(f.name||'').toLocaleLowerCase('zh-CN').includes(kw));
selEl.innerHTML=`
          <option value="" ${!selectedFid?'selected':''}>-- 请选择已有收藏夹 --</option>
          ${list.map((f)=>`<option value="${escHtml(f.id)}" ${String(selectedFid)===String(f.id)?'selected':''}>${escHtml(f.name||'未命名')}（${f.characterCnt||0} 张）</option>`).join('')}
        `;submitEl.disabled=!selectedFid;};updateSelectOptions();let pafComp=false;
sInput.addEventListener('compositionstart',()=> {pafComp=true;});sInput.addEventListener('compositionend',()=> {pafComp=false;searchKw=sInput.value||'';updateSelectOptions();});sInput.addEventListener('input',()=> {if(pafComp)return;searchKw=sInput.value||'';updateSelectOptions();});selEl.onchange=(e)=> {selectedFid=e.target.value;submitEl.disabled=!selectedFid;};
modal.querySelector('#paf-only-fav')?.addEventListener('click',async()=> {mask.remove();if(!isRolesSource&& !isFollowSource){void batchFavoritePageAuthorGroup(authorKey,dispAuthor);return;}
if(state.orgBusy|| !unfavTargets.length)return;
if(!W.confirm(`确认收藏作者「${dispAuthor}」${scopeLabel}未收藏的 ${unfavTargets.length} 个角色吗？
（仅收藏，不加入收藏夹）`))return;state.orgBusy=true;renderAll();let ok=0;let fail=0;try{for(let i=0;i<unfavTargets.length;i++ ){const c=unfavTargets[i];setStatus(`正在收藏「${dispAuthor}」(${i+1}/${unfavTargets.length})：${getRoleDisplayName(c)}`);
setProgress(`收藏作者作品 (${i+1}/${unfavTargets.length})`,Math.round(((i+1)/unfavTargets.length)*100));try{await requestFollowCharacter(c.id,true);syncRoleFavoriteEverywhere(c.id,true);ok++ ;}catch(err){fail++ ;if(classifyDetailError(err)==='ratelimit'){setStatus('请求较快，等待 6 秒后继续...','warn');await sleep(6000);}
}
if(i<unfavTargets.length-1)await jitterSleep(700,1100);}
await saveCacheNow();const tip=`作者「${dispAuthor}」收藏完成（未加入收藏夹）：成功 ${ok} 张${fail?`，失败 ${fail} 张`:''}`;setStatus(tip,fail?'warn':'ok');showToast(tip,fail?'warn':'ok');}finally{state.orgBusy=false;renderAll();}
});modal.querySelector('#paf-new-by-author').onclick=async()=> {mask.remove();await promptCreateFolderAndAddCards({defaultName:cleanAuthor,cards:targets,ensureFollow:true,promptTitle:`以作者名新建收藏夹并一键归入${scopeLabel}「${dispAuthor}」的 ${targets.length} 张卡（已存在同名夹将直接归入，可修改名称）：`,});};submitEl.onclick=async()=> {if(!selectedFid)return;const fid=selectedFid;
const found=state.orgFolders.find((x)=>String(x.id)===String(fid));const fname=found?found.name:`收藏夹 ${fid}`;submitEl.disabled=true;submitEl.textContent='处理中...';try{let followOk=0;const readyIds=[];for(let i=0;i<targets.length;i++ ){const c=targets[i];if(c.favoriteKnown&&c.isFav){readyIds.push(c.id);continue;}
setStatus(`正在收藏 (${i+1}/${targets.length})：${getRoleDisplayName(c)}`);try{await requestFollowCharacter(c.id,true);syncRoleFavoriteEverywhere(c.id,true);followOk++ ;readyIds.push(c.id);}catch(err){if(classifyDetailError(err)==='ratelimit')await sleep(6000);}
if(i<targets.length-1)await jitterSleep(600,1000);}
const res=await addCharsToFolderBatch(fid,readyIds);await refreshOrgFolders(true);await saveCacheNow();mask.remove();const tip=`已归入「${fname}」：新增 ${res.added} 张${res.skipped?`，夹内已有跳过 ${res.skipped} 张`:''}${followOk?`，新收藏 ${followOk} 张`:''}`;setStatus(tip,res.failed?'warn':'ok');showToast(tip,res.failed?'warn':'ok');renderAll();}catch(err){
showToast(`归夹失败：${err?.message||err}`,'err');submitEl.disabled=false;submitEl.textContent=unfavN?'确认收藏并加入':'确认加入收藏夹';}
};}catch(err){mask.remove();showToast(`读取收藏夹失败：${err?.message||err}`,'err');}
}
const CHAT_ROUND_BUBBLE_KEY='cmh_chat_round_bubble_v1';let roundBubbleTimer=0;let roundBubbleCheckTimer=0;let lastChatBubbleKey='';let roundBubbleReqSeq=0;function loadChatRoundBubblePref(){try{const v=W.localStorage.getItem(CHAT_ROUND_BUBBLE_KEY);state.chatRoundBubbleEnabled=v!=='0';}catch(_){state.chatRoundBubbleEnabled=true;}
}
function setChatRoundBubbleEnabled(flag){state.chatRoundBubbleEnabled=Boolean(flag);try{W.localStorage.setItem(CHAT_ROUND_BUBBLE_KEY,state.chatRoundBubbleEnabled?'1':'0');}catch(_){}
if(!state.chatRoundBubbleEnabled){hideChatRoundBubble();}else{lastChatBubbleKey='';void checkAndShowChatRoundBubble(true);}
if(state.view==='home')renderHomeView();showToast(state.chatRoundBubbleEnabled?'已开启对话轮数提醒':'已关闭对话轮数提醒','ok');}
function hideChatRoundBubble(){clearTimeout(roundBubbleTimer);roundBubbleTimer=0;if(roundBubbleEl){roundBubbleEl.classList.remove('show');}
}
function readRoundBubbleStore(name){try{const raw=W.localStorage.getItem(storageKey(name));const parsed=raw?JSON.parse(raw):null;return parsed&&typeof parsed==='object'&& !Array.isArray(parsed)?parsed:{};}catch(_){return{};}
}
function writeRoundBubbleStore(name,obj){try{W.localStorage.setItem(storageKey(name),JSON.stringify(obj));}catch(_){}
}
function showChatRoundBubble(rounds,roleId,sessionId=''){if(!roundBubbleEl|| !state.chatRoundBubbleEnabled)return;if(!/^\/chat(?:\/|$)/i.test(W.location.pathname))return;clearTimeout(roundBubbleTimer);roundBubbleTimer=0;const isWarn=rounds>450;const sessionKey=`${String(roleId||'unknown')}|${String(sessionId||'default')}`;let showExportTip=false;if(isWarn){
const mutedMap=readRoundBubbleStore('rb_warn_muted_v1');if(!mutedMap[sessionKey]){const today=getTodayDateKey();const dailyMap=readRoundBubbleStore('rb_warn_daily_v1');if(dailyMap[sessionKey]!==today){showExportTip=true;const pruned={};for(const[k,v]of Object.entries(dailyMap)){if(v===today)pruned[k]=v;}
pruned[sessionKey]=today;writeRoundBubbleStore('rb_warn_daily_v1',pruned);}
}
}
roundBubbleEl.classList.remove('show');roundBubbleEl.classList.toggle('is-warn',isWarn);roundBubbleEl.classList.toggle('is-expanded',showExportTip);roundBubbleEl.innerHTML=showExportTip
?`
        <div class="cmh-rb-inner">
          <div class="cmh-rb-main"><span class="cmh-rb-star" aria-hidden="true">${ico('starBadge')}</span><span>已对话 ${rounds} 轮</span></div>
          <div class="cmh-rb-subrow">
            <span class="cmh-rb-sub">如有存档/开启新对话需求，建议导出备份</span>
            <button type="button" class="cmh-rb-go" id="cmh-rb-export">去导出</button>
            <button type="button" class="cmh-rb-mute" id="cmh-rb-mute" title="当前会话不再弹出导出提示，开启新对话或载入其他存档后自动恢复">不再提醒</button>
          </div>
        </div>
      `
:`
        <div class="cmh-rb-inner">
          <div class="cmh-rb-main"><span class="cmh-rb-star" aria-hidden="true">${ico('starBadge')}</span><span>已对话 ${rounds} 轮</span></div>
        </div>
      `;roundBubbleEl.querySelector('#cmh-rb-export')?.addEventListener('click',()=> {hideChatRoundBubble();if(panel){panel.hidden=false;state.chatScopeFilter='all';
state.chatStatusFilter='all';state.chatSearchQuery='';navigateTo('chat');if(listEl)listEl.scrollTop=0;}
});roundBubbleEl.querySelector('#cmh-rb-mute')?.addEventListener('click',()=> {const mutedMap=readRoundBubbleStore('rb_warn_muted_v1');mutedMap[sessionKey]=Date.now();const entries=Object.entries(mutedMap).sort((a,b)=>Number(b[1]||0)-Number(a[1]||0)).slice(0,200);writeRoundBubbleStore('rb_warn_muted_v1',Object.fromEntries(entries));hideChatRoundBubble();
showPortalToast('本会话不再提醒导出（仅显示轮数，开启新对话/载入存档后恢复）',3000,false);});const stayMs=showExportTip?8600:5200;const armTimer=(ms=stayMs)=> {clearTimeout(roundBubbleTimer);roundBubbleTimer=setTimeout(()=>hideChatRoundBubble(),ms);};roundBubbleEl.onmouseenter=()=>clearTimeout(roundBubbleTimer);roundBubbleEl.onmouseleave=()=>armTimer(showExportTip?4200:2800);
void roundBubbleEl.offsetWidth;requestAnimationFrame(()=> {requestAnimationFrame(()=> {if(roundBubbleEl)roundBubbleEl.classList.add('show');});});armTimer(stayMs);}
async function checkAndShowChatRoundBubble(force=false){if(!uiReady|| !roundBubbleEl)return;const onChatPage=/^\/chat(?:\/|$)/i.test(W.location.pathname);if(!onChatPage){lastChatBubbleKey='';hideChatRoundBubble();return;}
if(!state.chatRoundBubbleEnabled){hideChatRoundBubble();return;}
let roleId=getCurrentChattingRoleId();let urlSid='';try{const u=new URL(W.location.href);urlSid=realSessionId(u.searchParams.get('sessionId'));}catch(_){}
if(!roleId)return;const visitKey=`${roleId}|${urlSid||'auto'}`;if(!force&&visitKey===lastChatBubbleKey)return;lastChatBubbleKey=visitKey;const mySeq=++roundBubbleReqSeq;scanStoredAuth();if(!authToken)return;try{const knownRole=state.roles.find((r)=>r.id===roleId);let sid=urlSid||realSessionId(knownRole?.lastSessionId);if(!sid){
sid=await refreshLatestSessionIdForRole(knownRole|| {id:roleId},3);}
if(mySeq!==roundBubbleReqSeq|| !/^\/chat(?:\/|$)/i.test(W.location.pathname))return;let total=0;let lastChatAt=0;let lastChatRaw='';if(sid){const page=await requestDialogPage(roleId,sid,1,1);if(mySeq!==roundBubbleReqSeq|| !/^\/chat(?:\/|$)/i.test(W.location.pathname))return;const first=page.rows[0]||null;
lastChatRaw=first?String(first.createdTime||first.updatedTime||first.createdAt||first.updatedAt||''):'';lastChatAt=parseDateTimestamp(lastChatRaw);total=page.total>0?page.total:page.rows.length;}
state.chatMetaMap.set(roleId,{total,lastChatAt,lastChatRaw,checkedAt:Date.now(),sessionId:sid||'',error:'',});if(knownRole&&sid){knownRole.lastSessionId=sid;if(total>0)knownRole.hasChatHistory=true;}
scheduleSaveCache();if(state.view==='chat'&& !panel?.hidden)renderMainList();const rounds=Math.floor(total/2);showChatRoundBubble(rounds,roleId,sid||'');}catch(_){}
}
function scheduleChatRoundBubbleCheck(delayMs=750){clearTimeout(roundBubbleCheckTimer);roundBubbleCheckTimer=setTimeout(()=> {roundBubbleCheckTimer=0;void checkAndShowChatRoundBubble(false);},delayMs);}
function renderHeader(){if(!headerTitleBoxEl)return;const viewTitles={home:'角色卡小助手ᗜ×ᗜ',roles:'角色总览×一键SayHi',page:'当前页收藏',organize:'收藏整理',chat:'当前对话',archives:'存档整理',follow:'快捷追更',accounts:'账号管理',masks:'人设面具',ledger:'口粮统计',};const isHome=state.view==='home';const expBtn=panel?.querySelector('#cmh-btn-export');if(expBtn)expBtn.hidden=!isHome;
const maskIoBtn=panel?.querySelector('#cmh-btn-mask-io');if(maskIoBtn)maskIoBtn.hidden=state.view!=='masks';updateGuideBackupDot(false);if(isHome){
headerTitleBoxEl.innerHTML=`
        <span class="cmh-title-star" aria-hidden="true">${ico('starBadge')}</span>
        <span class="cmh-title">角色卡小助手ᗜ×ᗜ</span>
        <button type="button" class="cmh-ver-btn ${state.updateAvailable?'has-new':''}" id="cmh-ver-check" title="点击检查更新">
          ${state.updateAvailable?`v${escHtml(SCRIPT_VERSION)} 有新版`:`v${escHtml(SCRIPT_VERSION)}`}
        </button>
      `;
headerTitleBoxEl.querySelector('#cmh-ver-check').onclick=()=> {if(state.updateAvailable)openScriptUpdateInstall();else void checkForScriptUpdate(true);};const homeTitleEl=headerTitleBoxEl.querySelector('.cmh-title');if(homeTitleEl){let sigTapCount=0;let sigTapTimer=0;homeTitleEl.addEventListener('click',()=> {sigTapCount++ ;clearTimeout(sigTapTimer);if(sigTapCount>=5){
sigTapCount=0;showToast(`原创签名核验通过：${getOrigAuthorFingerprint()} · v${SCRIPT_VERSION}`,'ok');return;}
sigTapTimer=setTimeout(()=> {sigTapCount=0;},1800);});}
}else{
headerTitleBoxEl.innerHTML=`
        <button type="button" class="cmh-back-btn" id="cmh-btn-back">${ico('back')}<span>${state.view==='ledger'?'账号管理':'主页'}</span></button>
        <span class="cmh-title">${escHtml(viewTitles[state.view]||'角色卡小助手ᗜ×ᗜ')}</span>
      `;headerTitleBoxEl.querySelector('#cmh-btn-back').onclick=()=>navigateTo(state.view==='ledger'?'accounts':'home');}
}
function renderStats(){if(state.view!=='roles'|| !controlsEl)return;const roles=state.roles;const counts={all:roles.length,public:roles.filter((r)=> !isRoleInvalid(r)&&r.visibility==='公开').length,unfav:roles.filter((r)=> !r.isFav&&r.hasChatHistory&& !isRoleRemovedOrDeleted(r)).length,'fav-unchatted':roles.filter((r)=>r.isFav&& !isRoleInvalid(r)&& !r.hasChatHistory).length,
'link-only':roles.filter((r)=> !isRoleInvalid(r)&&r.visibility==='仅链接').length,invalid:roles.filter(isRoleInvalid).length,};controlsEl.querySelectorAll('[data-cat]').forEach((chip)=> {const key=chip.dataset.cat;const numEl=chip.querySelector('.cmh-cat-num');if(numEl&&key in counts)numEl.textContent=String(counts[key]);chip.classList.toggle('active',state.category===key);});
const activeN=roles.filter((r)=>r.linkStatus==='active').length;const expiredN=roles.filter((r)=>r.linkStatus==='expired').length;const deletedN=roles.filter((r)=>r.linkStatus==='deleted').length;const qaActiveBtn=controlsEl.querySelector('#btn-quick-active');if(qaActiveBtn)qaActiveBtn.innerHTML=`${ico('check')}<span>一键收藏到「有效卡」(${activeN} 张)</span>`;
const qaInvalidBtn=controlsEl.querySelector('#btn-quick-invalid');if(qaInvalidBtn)qaInvalidBtn.innerHTML=`${ico('ban')}<span>失效卡加入收藏夹 (${expiredN})</span>`;const subAll=controlsEl.querySelector('[data-inv-sub="all"]');if(subAll)subAll.textContent=`全部失效 (${counts.invalid})`;const subExp=controlsEl.querySelector('[data-inv-sub="expired"]');
if(subExp)subExp.innerHTML=`${ico('link')}<span>分享失效 (${expiredN})</span>`;const subDel=controlsEl.querySelector('[data-inv-sub="deleted"]');if(subDel)subDel.innerHTML=`${ico('trash')}<span>已删/下架 (${deletedN})</span>`;}
function renderControls(){if(!controlsEl)return;if(state.view==='home'||state.view==='ledger'){controlsEl.innerHTML='';return;}
if(state.view==='masks'){
controlsEl.innerHTML=`
        <div class="cmh-btn-row">
          <button type="button" class="cmh-btn sky flex1" id="msk-sync-btn" ${state.maskBusy?'disabled':''}>${ico('refresh')}<span>${state.maskBusy?'处理中...':'存入面具库'}</span></button>
          <button type="button" class="cmh-btn primary flex1" id="msk-new-btn" ${state.maskBusy?'disabled':''}>${ico('plus')}<span>新建面具</span></button>
        </div>
        <div class="cmh-mask-switches">
          <div class="cmh-mask-sw-item" title="关闭时更换后弹窗点一下再刷新；开启后更换完成自动刷新当前聊天页">
            <span>更换后自动刷新</span>
            <button type="button" class="cmh-mini-switch ${state.maskAutoRefreshAfterBind?'is-on':''}" id="msk-sw-refresh" role="switch" aria-checked="${state.maskAutoRefreshAfterBind?'true':'false'}">
              <span class="cmh-mini-switch-knob"></span>
            </button>
          </div>
          <div class="cmh-mask-sw-item" title="开启后进入已绑定面具的角色聊天页时，自动尝试切换为该角色的绑定面具（槽位满时绝不偷偷覆盖）">
            <span>自动切换到绑定面具</span>
            <button type="button" class="cmh-mini-switch ${state.maskAutoSwitchOnEnter?'is-on':''}" id="msk-sw-auto" role="switch" aria-checked="${state.maskAutoSwitchOnEnter?'true':'false'}">
              <span class="cmh-mini-switch-knob"></span>
            </button>
          </div>
        </div>
        <div class="cmh-search-row">
          <input type="text" class="cmh-input" id="msk-search-input" autocomplete="off" placeholder="搜角色名、面具备注、名称或设定关键词..." value="${escHtml(state.maskSearchQuery)}">
        </div>
      `;
controlsEl.querySelector('#msk-sync-btn').onclick=()=>void syncSiteMasksToLocal(false);controlsEl.querySelector('#msk-new-btn').onclick=()=>openMaskEditorModal(null);const swRefresh=controlsEl.querySelector('#msk-sw-refresh');swRefresh.onclick=()=> {state.maskAutoRefreshAfterBind=!state.maskAutoRefreshAfterBind;
swRefresh.classList.toggle('is-on',state.maskAutoRefreshAfterBind);swRefresh.setAttribute('aria-checked',state.maskAutoRefreshAfterBind?'true':'false');scheduleSaveCache();showToast(state.maskAutoRefreshAfterBind?'已开启：更换面具后自动刷新页面':'已关闭：更换后弹窗确认再刷新','ok');};const swAuto=controlsEl.querySelector('#msk-sw-auto');swAuto.onclick=()=> {
state.maskAutoSwitchOnEnter=!state.maskAutoSwitchOnEnter;swAuto.classList.toggle('is-on',state.maskAutoSwitchOnEnter);swAuto.setAttribute('aria-checked',state.maskAutoSwitchOnEnter?'true':'false');scheduleSaveCache();if(state.maskAutoSwitchOnEnter){state.maskLastAutoKey='';showToast('已开启：进入角色页自动切换到绑定面具','ok');scheduleAutoMaskSwitchForCurrentChat(400);}else{
showToast('已关闭自动切换到绑定面具','ok');}
};const searchInp=controlsEl.querySelector('#msk-search-input');let mskComp=false;searchInp.addEventListener('compositionstart',()=> {mskComp=true;});searchInp.addEventListener('compositionend',()=> {mskComp=false;state.maskSearchQuery=searchInp.value||'';renderMainList();});
searchInp.addEventListener('input',()=> {if(mskComp)return;state.maskSearchQuery=searchInp.value||'';renderMainList();});return;}
if(state.view==='accounts'){const pwdCount=state.savedAccounts.filter((a)=>a.hasPwd).length;const busy=state.accountSwitching||state.accountCheckinRunning;
controlsEl.innerHTML=`
        <div class="cmh-btn-row">
          ${state.accountCheckinRunning?`
            <button type="button" class="cmh-btn danger flex1" id="acc-checkin-stop">停止签到</button>
          `:`
            <button type="button" class="cmh-btn primary flex1" id="acc-checkin-all" ${state.accountSwitching|| (!pwdCount&& !state.currentAccountInfo)?'disabled':''}>
              ${ico('bolt')}<span>静默一键签到${pwdCount?` (${pwdCount})`:''}</span>
            </button>
          `}
          <button type="button" class="cmh-btn sky" id="acc-add-btn" ${busy?'disabled':''}>${ico('plus')}<span>添加账号</span></button>
        </div>
        <div class="cmh-acc-toolbar" title="开启后每条对话回复结算时在侧边栏旁飘出扣费数值（免费猫粮海盐蓝 / 付费罐头柔玫瑰粉）">
          <span>即时扣费提醒</span>
          <button type="button" class="cmh-mini-switch ${state.costAlertEnabled?'is-on':''}" id="acc-cost-toggle" role="switch" aria-checked="${state.costAlertEnabled?'true':'false'}" aria-label="开关即时扣费提醒">
            <span class="cmh-mini-switch-knob"></span>
          </button>
        </div>
      `;
controlsEl.querySelector('#acc-checkin-all')?.addEventListener('click',()=>void runSilentBatchCheckIn());controlsEl.querySelector('#acc-checkin-stop')?.addEventListener('click',()=> {state.accountCheckinStopRequested=true;setStatus('正在停止批量签到...','warn');});controlsEl.querySelector('#acc-add-btn')?.addEventListener('click',()=>void openAccountEditorModal(null,false));
controlsEl.querySelector('#acc-cost-toggle')?.addEventListener('click',()=> {setCostAlertEnabled(!state.costAlertEnabled);renderControls();showToast(state.costAlertEnabled?'已开启即时扣费提醒':'已关闭即时扣费提醒','ok');});return;}
if(state.view==='roles'){const pendingN=state.roles.filter((r)=> !r.detailScanned||r.linkStatus==='unknown').length;const activeN=state.roles.filter((r)=>r.linkStatus==='active').length;const invalidN=state.roles.filter(isRoleInvalid).length;const filteredNow=getFilteredRoles();const unchattedSelN=state.category==='fav-unchatted'
?filteredNow.filter((r)=>state.selectedRoleIds.has(r.id)).length
:0;
controlsEl.innerHTML=`
        <div class="cmh-btn-row">
          ${state.scanning?`
            <button type="button" class="cmh-btn warn flex1" id="btn-pause">${state.paused?'▶ 继续扫描':'⏸ 暂停扫描'}</button>
            <button type="button" class="cmh-btn danger" id="btn-stop">停止</button>
          `:`
            <button type="button" class="cmh-btn primary flex1" id="btn-scan-full">${ico('scan')}<span>扫描全部角色</span></button>
            <button type="button" class="cmh-btn sky" id="btn-scan-update" ${state.roles.length?'':'disabled'} title="快速同步新聊过或新收藏的角色并置顶显示，保留本地历史记录">${ico('refresh')}<span>同步新卡</span></button>
            ${pendingN?`<button type="button" class="cmh-btn warn" id="btn-scan-pending">补扫(${pendingN})</button>`:''}
          `}
        </div>
        <div class="cmh-cat-grid-6">
          <button type="button" class="cmh-cat-chip ${state.category==='all'?'active':''}" data-cat="all"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">全部</span></button>
          <button type="button" class="cmh-cat-chip ${state.category==='public'?'active':''}" data-cat="public"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">公开卡片</span></button>
          <button type="button" class="cmh-cat-chip ${state.category==='link-only'?'active':''}" data-cat="link-only"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">仅链接</span></button>
          <button type="button" class="cmh-cat-chip ${state.category==='unfav'?'active':''}" data-cat="unfav"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">聊过未收藏</span></button>
          <button type="button" class="cmh-cat-chip ${state.category==='fav-unchatted'?'active':''}" data-cat="fav-unchatted"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">收藏未聊</span></button>
          <button type="button" class="cmh-cat-chip ${state.category==='invalid'?'active':''}" data-cat="invalid"><span class="cmh-cat-num">0</span><span class="cmh-cat-lbl">已经失效</span></button>
        </div>
        ${state.category==='all'?`
          <div class="cmh-btn-row">
            <button type="button" class="cmh-btn sky flex1" id="btn-quick-active" ${state.quickArchiveBusy||state.scanning|| !activeN?'disabled':''}>
              ${ico('check')}<span>一键收藏到「有效卡」(${activeN} 张)</span>
            </button>
          </div>
        `:''}
        ${state.category==='invalid'?(()=> {
const expiredN=state.roles.filter((r)=>r.linkStatus==='expired').length;const deletedN=state.roles.filter((r)=>r.linkStatus==='deleted').length;
return`
            <div class="cmh-soft-box">
              <div class="cmh-sub-pills">
                <button type="button" class="cmh-sub-pill ${state.invalidSubFilter==='all'?'active':''}" data-inv-sub="all">全部失效 (${invalidN})</button>
                <button type="button" class="cmh-sub-pill ${state.invalidSubFilter==='expired'?'active':''}" data-inv-sub="expired">${ico('link')}<span>分享失效 (${expiredN})</span></button>
                <button type="button" class="cmh-sub-pill ${state.invalidSubFilter==='deleted'?'active':''}" data-inv-sub="deleted">${ico('trash')}<span>已删/下架 (${deletedN})</span></button>
              </div>
              <div class="cmh-tip-text">
                ${state.invalidSubFilter==='deleted'
?'<b>已删除/下架</b>：角色已被移除但仍保留历史记录，不会自动取消收藏。'
:state.invalidSubFilter==='expired'
?'<b>分享已失效</b>：角色可能仍在平台，仅分享链接暂时不可访问，可随时点击复查或归入收藏夹。'
:'<b>全部失效</b>：汇总分享失效与已删/下架角色；切至「分享失效」可复查恢复或批量加夹。'}
              </div>
              ${state.invalidSubFilter==='expired'?`
                <div class="cmh-btn-row">
                  <button type="button" class="cmh-btn primary flex1" id="btn-recheck-invalid" ${state.recheckingInvalid||state.scanning|| !expiredN?'disabled':''}>
                    ${state.recheckingInvalid?'⏳ 正在复查...':`${ico('refresh')}<span>复查是否恢复</span>`}
                  </button>
                  <button type="button" class="cmh-btn warn flex1" id="btn-quick-invalid" ${state.quickArchiveBusy||state.scanning|| !expiredN?'disabled':''} title="将分享已失效的角色加入「链接已失效」收藏夹（已删除的角色无法写入收藏夹）">
                    ${ico('ban')}<span>失效卡加入收藏夹 (${expiredN})</span>
                  </button>
                </div>
              `:''}
            </div>
          `;
})():''}
        ${state.category==='fav-unchatted'?`
          <div class="cmh-soft-box">
            <div class="cmh-tip-text">仅显示当前有效角色，固定使用 <b>${MUMU_MODEL.name}</b> 模型在后台发送。</div>
            <div class="cmh-btn-row">
              ${state.recheckingUnchatted?`
                <button type="button" class="cmh-btn danger flex1" id="roles-recheck-stop">⏹ 停止复查</button>
              `:`
                <button type="button" class="cmh-btn primary flex1" id="roles-recheck" ${state.silentRunning||state.scanning?'disabled':''}>🔄 复查未聊</button>
              `}
              <button type="button" class="cmh-btn" id="roles-unchatted-all">
                ${filteredNow.length&&unchattedSelN===filteredNow.length?'☐ 取消全选':`☑ 全选 (${filteredNow.length})`}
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
              ${state.silentRunning?`
                <button type="button" class="cmh-btn danger flex1" id="roles-greet-stop">⏹ 停止静默打招呼</button>
              `:`
                <button type="button" class="cmh-btn sky flex1" id="roles-greet-run" ${!unchattedSelN||state.scanning||state.recheckingUnchatted?'disabled':''}>
                  💬 一键静默打招呼 (${unchattedSelN} 张)
                </button>
              `}
            </div>
          </div>
        `:''}
        <div class="cmh-search-row">
          <input type="search" class="cmh-input" id="cmh-search" placeholder="搜索角色名/作者/标签，多标签空格隔开" value="${escHtml(state.searchQuery)}">
          ${state.category!=='invalid'?`
            ${state.rolesGroupByAuthor?`
              <button type="button" class="cmh-btn ${String(state.searchQuery||'').trim().toLowerCase()==='mufyer'?'active-toggle':''}" id="roles-quick-mufyer" style="padding:6px 8px;font-size:11px;flex:0 0 auto;" title="一键筛选全部 mufyer 作者（含已备注原名的）">mufyer</button>
            `:''}
            <button type="button" class="cmh-btn ${state.rolesGroupByAuthor?'active-toggle':''}" id="roles-group-author" style="padding:6px 10px;font-size:11px;flex:0 0 auto;" title="切换按作者（UID）分组查看">
              ${ico('user')}<span>${state.rolesGroupByAuthor?'按作者查看 ✓':'按作者查看'}</span>
            </button>
          `:''}
        </div>
      `;
renderStats();controlsEl.querySelector('#btn-scan-full')?.addEventListener('click',()=>startRoleScan('full'));controlsEl.querySelector('#btn-scan-update')?.addEventListener('click',()=>startRoleScan('update'));controlsEl.querySelector('#btn-scan-pending')?.addEventListener('click',()=>startRoleScan('pending'));
controlsEl.querySelector('#btn-quick-active')?.addEventListener('click',()=>quickArchiveByStatus('active'));controlsEl.querySelector('#btn-quick-invalid')?.addEventListener('click',()=>quickArchiveByStatus('invalid'));controlsEl.querySelector('#btn-recheck-invalid')?.addEventListener('click',recheckInvalidCards);controlsEl.querySelectorAll('[data-inv-sub]').forEach((btn)=> {
btn.onclick=()=> {state.invalidSubFilter=btn.dataset.invSub;renderControls();renderMainList();};});controlsEl.querySelector('#btn-pause')?.addEventListener('click',()=> {state.paused=!state.paused;if(!state.paused)resumePausedWaiters();renderControls();});controlsEl.querySelector('#btn-stop')?.addEventListener('click',()=> {state.stopRequested=true;state.paused=false;
resumePausedWaiters();setStatus('正在停止扫描...','warn');});controlsEl.querySelectorAll('[data-cat]').forEach((chip)=> {chip.onclick=()=> {state.category=chip.dataset.cat;if(state.category==='all')state.rolesAllRenderLimit=200;renderControls();renderMainList();};});controlsEl.querySelector('#roles-recheck')?.addEventListener('click',recheckFavUnchatted);
controlsEl.querySelector('#roles-recheck-stop')?.addEventListener('click',()=> {state.recheckStopRequested=true;setStatus('正在停止复查...','warn');});controlsEl.querySelector('#roles-greet-msg')?.addEventListener('input',(e)=> {state.silentMessage=e.target.value;});controlsEl.querySelector('#roles-delay-min')?.addEventListener('change',(e)=> {
state.silentDelayMin=Math.max(0.5,Number(e.target.value)||1.2);});controlsEl.querySelector('#roles-delay-max')?.addEventListener('change',(e)=> {state.silentDelayMax=Math.max(state.silentDelayMin,Number(e.target.value)||2.5);});controlsEl.querySelector('#roles-unchatted-all')?.addEventListener('click',()=> {const curVisible=getFilteredRoles();
const allChecked=curVisible.length>0&&curVisible.every((r)=>state.selectedRoleIds.has(r.id));if(allChecked)curVisible.forEach((r)=>state.selectedRoleIds.delete(r.id));else curVisible.forEach((r)=>state.selectedRoleIds.add(r.id));renderControls();renderMainList();});controlsEl.querySelector('#roles-greet-run')?.addEventListener('click',runSilentGreetBatch);
controlsEl.querySelector('#roles-greet-stop')?.addEventListener('click',()=> {state.silentStopRequested=true;setStatus('正在停止静默打招呼...','warn');});controlsEl.querySelector('#roles-group-author')?.addEventListener('click',()=> {state.rolesGroupByAuthor=!state.rolesGroupByAuthor;renderControls();renderMainList();});const rolesSearchInput=controlsEl.querySelector('#cmh-search');
const rolesMufyerBtn=controlsEl.querySelector('#roles-quick-mufyer');const syncRolesMufyerBtn=()=> {if(rolesMufyerBtn){rolesMufyerBtn.classList.toggle('active-toggle',String(state.searchQuery||'').trim().toLowerCase()==='mufyer');}
};rolesMufyerBtn?.addEventListener('click',()=> {const isActive=String(state.searchQuery||'').trim().toLowerCase()==='mufyer';state.searchQuery=isActive?'':'mufyer';if(rolesSearchInput)rolesSearchInput.value=state.searchQuery;syncRolesMufyerBtn();renderMainList();if(!isActive&& !getFilteredRoles().length){showToast('当前分类下没有 mufyer 默认名作者','ok');}
});let rolesComposing=false;rolesSearchInput.addEventListener('compositionstart',()=> {rolesComposing=true;});rolesSearchInput.addEventListener('compositionend',()=> {rolesComposing=false;state.searchQuery=rolesSearchInput.value||'';syncRolesMufyerBtn();renderMainList();});
rolesSearchInput.addEventListener('input',()=> {if(rolesComposing)return;state.searchQuery=rolesSearchInput.value||'';syncRolesMufyerBtn();renderMainList();});return;}
if(state.view==='page'){const visiblePageItems=getVisiblePageRoles();const selectAllTargets=getPageSelectAllTargets(visiblePageItems);const unfavSelected=visiblePageItems.filter((r)=>state.selectedPageIds.has(r.id)&& !(r.favoriteKnown&&r.isFav)).length;const allTargetSelected=selectAllTargets.length>0&&selectAllTargets.every((r)=>state.selectedPageIds.has(r.id));
const selAllLabel=state.pageGroupByAuthor
?(!selectAllTargets.length?'请先展开分组':(allTargetSelected?`取消全选 (${selectAllTargets.length})`:`全选已展开 (${selectAllTargets.length})`))
:(allTargetSelected?'取消全选':`全选 (${selectAllTargets.length})`);
controlsEl.innerHTML=`
        <div class="cmh-tip-text" style="background:rgba(255,255,255,0.72);padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.92);">
          新增收藏默认不加入收藏夹（已收藏自动跳过）；点击「按作者」可按作者分组收藏或一键归夹。
        </div>
        <div class="cmh-btn-row">
          <button type="button" class="cmh-btn primary flex1" id="btn-page-scan" ${state.pageBusy?'disabled':''}>${ico('radar')}<span>扫描当前页角色</span></button>
          <button type="button" class="cmh-btn flex1" id="btn-page-verify" ${state.pageBusy|| !state.pageRoles.length?'disabled':''}>${ico('scan')}<span>核对收藏状态</span></button>
        </div>
        <div class="cmh-btn-row">
          <button type="button" class="cmh-btn flex1 ${state.pageOnlyUnfav?'active-toggle':''}" id="btn-page-only-unfav" ${!state.pageRoles.length?'disabled':''}>
            ${ico('eye')}<span>${state.pageOnlyUnfav?'只看未藏 ✓':'只看未收藏'}</span>
          </button>
          <button type="button" class="cmh-btn flex1 ${state.pageGroupByAuthor?'active-toggle':''}" id="btn-page-by-author" ${!state.pageRoles.length?'disabled':''}>
            ${ico('user')}<span>${state.pageGroupByAuthor?'按作者查看 ✓':'按作者查看'}</span>
          </button>
          <button type="button" class="cmh-btn flex1" id="btn-page-sel-all" ${!selectAllTargets.length?'disabled':''} title="${state.pageGroupByAuthor?'仅勾选或取消当前已展开作者分组内的角色卡':'勾选或取消当前列表全部角色卡'}">
            ${ico('check')}<span>${escHtml(selAllLabel)}</span>
          </button>
        </div>
        <div class="cmh-btn-row">
          <button type="button" class="cmh-btn sky flex1" id="btn-page-fav" ${state.pageBusy|| !unfavSelected?'disabled':''}>${ico('star')}<span>一键收藏 (${unfavSelected})</span></button>
        </div>
        <div class="cmh-search-row">
          <input type="search" class="cmh-input" id="cmh-page-search" placeholder="搜索角色名/作者/标签，多标签空格隔开" value="${escHtml(state.pageSearchQuery)}">
        </div>
      `;
controlsEl.querySelector('#btn-page-scan').onclick=scanCurrentPageActive;controlsEl.querySelector('#btn-page-verify').onclick=verifyCurrentPageFavStatus;controlsEl.querySelector('#btn-page-only-unfav').onclick=()=> {state.pageOnlyUnfav=!state.pageOnlyUnfav;renderControls();renderMainList();};controlsEl.querySelector('#btn-page-by-author').onclick=()=> {
state.pageGroupByAuthor=!state.pageGroupByAuthor;renderControls();renderMainList();};controlsEl.querySelector('#btn-page-sel-all').onclick=()=> {const cur=getPageSelectAllTargets();if(!cur.length)return;if(cur.every((r)=>state.selectedPageIds.has(r.id))){cur.forEach((r)=>state.selectedPageIds.delete(r.id));}else{cur.forEach((r)=>state.selectedPageIds.add(r.id));}
renderControls();renderMainList();};controlsEl.querySelector('#btn-page-fav').onclick=batchFavoritePageRoles;const pageSearchInput=controlsEl.querySelector('#cmh-page-search');let pageComposing=false;const syncPageSearch=()=> {state.pageSearchQuery=pageSearchInput.value||'';const vis=getVisiblePageRoles();const targets=getPageSelectAllTargets(vis);
const unfavSel=vis.filter((r)=>state.selectedPageIds.has(r.id)&& !(r.favoriteKnown&&r.isFav)).length;const allSel=targets.length>0&&targets.every((r)=>state.selectedPageIds.has(r.id));const nextSelLabel=state.pageGroupByAuthor
?(!targets.length?'请先展开分组':(allSel?`取消全选 (${targets.length})`:`全选已展开 (${targets.length})`))
:(allSel?'取消全选':`全选 (${targets.length})`);const selAllBtn=controlsEl.querySelector('#btn-page-sel-all');if(selAllBtn){selAllBtn.innerHTML=`${ico('check')}<span>${escHtml(nextSelLabel)}</span>`;selAllBtn.disabled=!targets.length;}
const favBtn=controlsEl.querySelector('#btn-page-fav');if(favBtn){favBtn.innerHTML=`${ico('star')}<span>一键收藏 (${unfavSel})</span>`;favBtn.disabled=state.pageBusy|| !unfavSel;}
renderMainList();};pageSearchInput.addEventListener('compositionstart',()=> {pageComposing=true;});pageSearchInput.addEventListener('compositionend',()=> {pageComposing=false;syncPageSearch();});pageSearchInput.addEventListener('input',()=> {if(pageComposing)return;syncPageSearch();});return;}
if(state.view==='follow'){const pinnedTargets=state.followAuthors.filter((a)=> !a.isManualLookup&&state.followPinnedIds.has(a.userId));const followedOnly=state.followAuthors.filter((a)=> !a.isManualLookup);const expandedCards=getFollowExpandedVisibleCards();const selectedN=state.followSelectedCardIds.size;
const allExpandedSelected=expandedCards.length>0&&expandedCards.every((c)=>state.followSelectedCardIds.has(c.id));const busy=state.followBatchRefreshing||state.followGreetRunning;const hasPinned=pinnedTargets.length>0;const primaryRefreshLabel=hasPinned?'更新置顶作者':'更新全部作者';
controlsEl.innerHTML=`
        <div class="cmh-soft-box" style="gap:6px;">
          <div class="cmh-inline-row" style="flex-wrap:nowrap;">
            <input type="text" class="cmh-input" id="fw-msg-input" style="padding:5px 10px;font-size:11.5px;" value="${escHtml(state.silentMessage)}" placeholder="打招呼内容（默认 hi）">
            <span style="font-size:10px;color:#766E6B;white-space:nowrap;">间隔(秒)</span>
            <input type="number" class="cmh-num-input" id="fw-delay-min" min="0.5" max="30" step="0.1" value="${escHtml(state.silentDelayMin)}">
            <span style="font-size:10px;color:#9C9694;">~</span>
            <input type="number" class="cmh-num-input" id="fw-delay-max" min="0.5" max="60" step="0.1" value="${escHtml(state.silentDelayMax)}">
          </div>
          <div class="cmh-btn-row">
            ${state.followBatchRefreshing
?`<button type="button" class="cmh-btn danger flex1" id="fw-stop-refresh">${ico('stopSq')}<span>停止更新</span></button>`
:`<button type="button" class="cmh-btn primary flex1" id="fw-refresh-primary" style="padding:6px 9px;font-size:11px;" ${busy|| !followedOnly.length?'disabled':''}>${ico('refresh')}<span>${escHtml(primaryRefreshLabel)}</span></button>`
}
            ${!state.followBatchRefreshing&&hasPinned
?`<button type="button" class="cmh-btn flex1" id="fw-refresh-all" style="padding:6px 9px;font-size:11px;" ${busy|| !followedOnly.length?'disabled':''} title="刷新全部 ${followedOnly.length} 位关注作者作品">${ico('refresh')}<span>更新全部作者</span></button>`
:''
}
            <button type="button" class="cmh-btn" id="fw-toggle-sel-all" style="padding:6px 9px;font-size:11px;" ${!expandedCards.length?'disabled':''} title="勾选或取消当前已展开作者下的全部作品">
              ${ico('check')}<span>${expandedCards.length?(allExpandedSelected?'取消全选':`全选展开 (${expandedCards.length})`):'展开后可全选'}</span>
            </button>
          </div>
          ${state.followGreetRunning
?`<button type="button" class="cmh-btn danger" id="fw-stop-greet" style="width:100%;">${ico('stopSq')}<span>停止静默打招呼</span></button>`
:`<button type="button" class="cmh-btn sky" id="fw-batch-greet" style="width:100%;" ${busy|| !selectedN?'disabled':''}>${ico('send')}<span>一键静默打招呼 (${selectedN})</span></button>`
}
        </div>
        <div class="cmh-search-row">
          <input type="search" class="cmh-input" id="fw-search-input" autocomplete="off" placeholder="搜作者/UID/角色/标签，或粘贴UID点查UID..." value="${escHtml(state.followSearchQuery)}">
          <button type="button" class="cmh-btn primary" id="fw-lookup-uid" style="padding:6px 9px;font-size:11px;" ${state.followListLoading?'disabled':''} title="按输入的作者 UID 或主页链接直接拉取作品">查UID</button>
          <button type="button" class="cmh-btn" id="fw-sync-list" style="padding:6px 9px;font-size:11px;" ${state.followListLoading?'disabled':''} title="从官方同步最新关注作者名单（当前 ${followedOnly.length} 位，不刷作品）">${ico('refresh')}<span>同步关注列表</span></button>
        </div>
      `;
controlsEl.querySelector('#fw-msg-input')?.addEventListener('input',(e)=> {state.silentMessage=e.target.value;});controlsEl.querySelector('#fw-delay-min')?.addEventListener('change',(e)=> {const v=Math.max(0.5,Number(e.target.value)||1.2);state.silentDelayMin=v;if(state.silentDelayMax<v)state.silentDelayMax=v;});
controlsEl.querySelector('#fw-delay-max')?.addEventListener('change',(e)=> {state.silentDelayMax=Math.max(state.silentDelayMin,Number(e.target.value)||2.5);});controlsEl.querySelector('#fw-stop-refresh')?.addEventListener('click',()=> {state.followBatchStopRequested=true;setStatus('正在停止上新检测...','warn');});
controlsEl.querySelector('#fw-refresh-primary')?.addEventListener('click',()=> {if(pinnedTargets.length>0)void batchRefreshFollowAuthors(pinnedTargets,'置顶作者上新');else void batchRefreshFollowAuthors(followedOnly,'全部关注作者上新');});controlsEl.querySelector('#fw-refresh-all')?.addEventListener('click',()=> {
if(followedOnly.length>25&& !W.confirm(`当前共有 ${followedOnly.length} 位关注作者，全部刷新需要一点时间（可随时停止），确认继续吗？`))return;void batchRefreshFollowAuthors(followedOnly,'全部关注作者上新');});controlsEl.querySelector('#fw-toggle-sel-all')?.addEventListener('click',()=> {if(allExpandedSelected){expandedCards.forEach((c)=>state.followSelectedCardIds.delete(c.id));}else{
expandedCards.forEach((c)=>state.followSelectedCardIds.add(c.id));}
renderAll();});controlsEl.querySelector('#fw-batch-greet')?.addEventListener('click',()=>void runFollowBatchGreet());controlsEl.querySelector('#fw-stop-greet')?.addEventListener('click',()=> {state.followGreetStopRequested=true;setStatus('正在停止静默打招呼...','warn');});controlsEl.querySelector('#fw-lookup-uid')?.addEventListener('click',()=>void lookupFollowAuthorByUid());
controlsEl.querySelector('#fw-sync-list')?.addEventListener('click',()=>void syncFollowedAuthorsList(false));const fwSearch=controlsEl.querySelector('#fw-search-input');let fwComp=false;const syncFwSearch=()=> {const val=fwSearch.value||'';state.followSearchQuery=val;if(!val.trim())clearManualFollowLookups();renderMainList();};
fwSearch.addEventListener('compositionstart',()=> {fwComp=true;});fwSearch.addEventListener('compositionend',()=> {fwComp=false;syncFwSearch();});fwSearch.addEventListener('input',()=> {if(fwComp)return;syncFwSearch();});fwSearch.addEventListener('keydown',(e)=> {if(e.key==='Enter'&&extractAuthorUidFromInput(fwSearch.value)){e.preventDefault();
void lookupFollowAuthorByUid(fwSearch.value);}
});return;}
if(state.view==='organize'){if(state.orgSubTab==='uid')state.orgSubTab='pick';const orphanBadge=state.orphanScannedOnce?` (${state.orphanRoles.length})`:'';
controlsEl.innerHTML=`
        <div class="cmh-org-nav">
          <button type="button" class="cmh-org-tab wide ${state.orgSubTab==='pick'?'active':''}" data-org-sub="pick">按作者整理</button>
          <button type="button" class="cmh-org-tab wide ${state.orgSubTab==='single'?'active':''}" data-org-sub="single">按角色/标签整理</button>
          <button type="button" class="cmh-org-tab wide ${state.orgSubTab==='orphan'?'active':''}" data-org-sub="orphan">未在收藏夹${orphanBadge}</button>
          <button type="button" class="cmh-org-tab wide ${state.orgSubTab==='folders'?'active':''}" data-org-sub="folders">管理收藏夹</button>
        </div>
      `;
controlsEl.querySelectorAll('[data-org-sub]').forEach((btn)=> {btn.onclick=()=> {state.orgSubTab=btn.dataset.orgSub;renderControls();renderMainList();if(state.orgSubTab==='folders'&& !state.folderMgrLoadedOnce&& !state.folderMgrLoading){void loadFolderManagerData();}
};});return;}
if(state.view==='chat'){if(state.chatScopeFilter==='public')state.chatScopeFilter='all';if(state.chatStatusFilter==='has-msg')state.chatStatusFilter='all';const scopeRoles=getChatOrganizerRoles(false);const checkedCount=scopeRoles.filter((r)=> {const m=state.chatMetaMap.get(r.id);return m&& !m.error;}).length;const attentionCount=scopeRoles.filter((r)=> {
const m=state.chatMetaMap.get(r.id);return m&& !m.error&&Math.floor(m.total/2)>450;}).length;const noMsgCount=scopeRoles.filter((r)=> {const m=state.chatMetaMap.get(r.id);return!isRoleInvalid(r)&& !isRoleRemovedOrDeleted(r)&&m&& !m.error&&m.total===0;}).length;const uncheckedCount=Math.max(0,scopeRoles.length-checkedCount);const shownNow=getChatOrganizerRoles(true);
const greetableNow=shownNow.filter((r)=> !isRoleInvalid(r));const selGreetN=greetableNow.filter((r)=>state.chatSelectedIds.has(r.id)).length;const showGreetBox=state.chatStatusFilter==='no-msg';const job=state.archiveExportJob;const scanCtx=getChatScanContext();
controlsEl.innerHTML=`
        ${!state.roles.length?`
          <div class="cmh-soft-box" style="background:rgba(253,243,225,0.88);border-color:rgba(232,190,130,0.65);">
            <div class="cmh-tip-text" style="color:#8F5F22;font-weight:700;">
              提示：使用「当前对话」前，请先在「角色总览×一键SayHi」扫描全部角色，否则此处无数据可检测。
            </div>
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn warn flex1" id="chat-go-roles">${ico('scan')}<span>前往「角色总览」扫描全部角色</span></button>
            </div>
          </div>
        `:`
          <div class="cmh-tip-text" style="background:rgba(255,255,255,0.68);padding:6px 9px;border-radius:10px;border:1px solid rgba(255,255,255,0.9);display:flex;flex-direction:column;gap:5px;">
            <div>
              检测各角色当前正在进行的主对话轮数，可直接预览与导出；此页面时间代表最后一次聊天时间。
              <button type="button" class="cmh-jump-link danger-soft" id="chat-450-tip-btn" style="margin-left:3px;padding:1px 7px;font-size:9.5px;vertical-align:baseline;" title="点击展开或收起超过 450 轮的风险说明">⚠ &gt;450轮说明 ${state.chatAttentionTipOpen?'▾':'▸'}</button>
            </div>
            ${state.chatAttentionTipOpen?`
              <div style="padding:6px 8px;border-radius:8px;background:rgba(253,236,239,0.92);border:1px solid rgba(226,152,165,0.72);color:#A83B4E;font-size:10.5px;font-weight:650;line-height:1.5;">
                对话超过 450 轮将标记提醒：直接按官方入口保存存档再载入，疑似会导致早期对话丢失；若有开新档/保存对话的需求，建议先从本页导出保存到本地再开启新对话。
              </div>
            `:''}
          </div>
        `}

        ${job?`
          <div class="cmh-soft-box">
            <div class="cmh-tip-text" style="color:#3E3431;">
              正在导出 <b>${escHtml(job.roleName)} · ${escHtml(job.label)}</b><br>
              第 ${job.pages} 页 · 已读 <b>${job.fetched}</b>${job.total?` / ${job.total}`:''} 条 · 约 <b>${(job.chars/10000).toFixed(1)} 万字</b>
            </div>
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn warn flex1" id="chat-exp-stop-save" ${job.fetched?'':'disabled'}>停止并保存已读</button>
              <button type="button" class="cmh-btn danger" id="chat-exp-cancel">取消</button>
            </div>
          </div>
        `:''}

        <div class="cmh-sub-pills">
          <button type="button" class="cmh-sub-pill ${state.chatScopeFilter==='all'?'active':''}" data-chat-scope="all">全部</button>
          <button type="button" class="cmh-sub-pill ${state.chatScopeFilter==='link-only'?'active':''}" data-chat-scope="link-only">仅链接</button>
          <button type="button" class="cmh-sub-pill ${state.chatScopeFilter==='removed'?'active':''}" data-chat-scope="removed">已下架</button>
        </div>

        <div class="cmh-btn-row">
          ${state.chatScanning?`
            <button type="button" class="cmh-btn danger flex1" id="chat-scan-stop">停止检测</button>
          `:`
            <button type="button" class="cmh-btn sky" id="chat-sync-recent" ${state.chatRecentSyncing||state.chatGreetRunning?'disabled':''} title="仅同步今天与昨天聊过的最新对话，无需全量扫描">
              ${ico('refresh')}<span>${state.chatRecentSyncing?'同步中...':'同步近2日'}</span>
            </button>
            <button type="button" class="cmh-btn primary flex1" id="chat-scan-unchecked" ${state.chatGreetRunning||state.chatRecentSyncing|| !scanCtx.primaryTargets.length?'disabled':''}>
              ${ico('clock')}<span>${escHtml(scanCtx.primaryLabel)}</span>
            </button>
            <button type="button" class="cmh-btn" id="chat-scan-all" style="${scanCtx.showFullRetestBtn?'':'display:none;'}" ${state.chatGreetRunning||state.chatRecentSyncing|| !scanCtx.shown.length?'disabled':''}>重新检测 (${scanCtx.shown.length})</button>
          `}
        </div>

        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">
          <button type="button" class="cmh-sub-pill ${state.chatStatusFilter==='all'?'active':''}" data-chat-st="all">全部 (${scopeRoles.length})</button>
          <button type="button" class="cmh-sub-pill ${state.chatStatusFilter==='attention'?'active':''}" data-chat-st="attention">需要关注 (${attentionCount})</button>
          <button type="button" class="cmh-sub-pill ${state.chatStatusFilter==='no-msg'?'active':''}" data-chat-st="no-msg">无记录 (${noMsgCount})</button>
          <button type="button" class="cmh-sub-pill ${state.chatStatusFilter==='unchecked'?'active':''}" data-chat-st="unchecked">未检测 (${uncheckedCount})</button>
        </div>

        ${showGreetBox?`
          <div class="cmh-soft-box">
            <div class="cmh-tip-text">此处仅显示当前有效且实际 0 条消息的角色（已排除链接失效与已下架），可直接补发打招呼（${MUMU_MODEL.name}）。</div>
            <div class="cmh-inline-row">
              <input type="text" class="cmh-input" id="chat-greet-msg" placeholder="默认发送 hi" value="${escHtml(state.silentMessage)}" style="flex:1;min-width:100px;">
              <button type="button" class="cmh-btn" id="chat-sel-all" style="padding:5px 9px;font-size:11px;">
                ${greetableNow.length&&selGreetN===greetableNow.length?'取消全选':`全选 (${greetableNow.length})`}
              </button>
            </div>
            <div class="cmh-btn-row">
              ${state.chatGreetRunning?`
                <button type="button" class="cmh-btn danger flex1" id="chat-greet-stop">停止发送</button>
              `:`
                <button type="button" class="cmh-btn sky flex1" id="chat-greet-run" ${!selGreetN||state.chatScanning?'disabled':''}>
                  ${ico('chat')}<span>补发静默打招呼 (${selGreetN} 张)</span>
                </button>
              `}
            </div>
          </div>
        `:''}

        <div class="cmh-search-row">
          <input type="search" class="cmh-input" id="chat-search-input" placeholder="搜角色/作者/UID，多标签空格隔开..." value="${escHtml(state.chatSearchQuery)}">
          <select class="cmh-select" id="chat-sort-select" style="flex:0 0 auto;">
            <option value="recent" ${state.chatSortMode==='recent'?'selected':''}>最近聊过</option>
            <option value="oldest" ${state.chatSortMode==='oldest'?'selected':''}>最久未聊</option>
            <option value="msgs-desc" ${state.chatSortMode==='msgs-desc'?'selected':''}>轮数最多</option>
            <option value="default" ${state.chatSortMode==='default'?'selected':''}>默认顺序</option>
          </select>
        </div>
      `;
controlsEl.querySelector('#chat-go-roles')?.addEventListener('click',()=>navigateTo('roles'));controlsEl.querySelector('#chat-450-tip-btn')?.addEventListener('click',()=> {state.chatAttentionTipOpen=!state.chatAttentionTipOpen;renderControls();});controlsEl.querySelector('#chat-exp-stop-save')?.addEventListener('click',()=> {
if(state.archiveExportJob)state.archiveExportJob.stopAndSave=true;});controlsEl.querySelector('#chat-exp-cancel')?.addEventListener('click',()=> {if(state.archiveExportJob)state.archiveExportJob.cancel=true;});controlsEl.querySelectorAll('[data-chat-scope]').forEach((b)=> {b.onclick=()=> {state.chatScopeFilter=b.dataset.chatScope;renderAll();};});
controlsEl.querySelectorAll('[data-chat-st]').forEach((b)=> {b.onclick=()=> {state.chatStatusFilter=b.dataset.chatSt;state.chatAttentionTipOpen=state.chatStatusFilter==='attention';renderAll();};});const refreshChatScanButtons=()=> {const cur=getChatScanContext();const btnPrimary=controlsEl.querySelector('#chat-scan-unchecked');if(btnPrimary){
btnPrimary.disabled=state.chatGreetRunning|| !cur.primaryTargets.length;btnPrimary.innerHTML=`${ico('clock')}<span>${escHtml(cur.primaryLabel)}</span>`;}
const btnAll=controlsEl.querySelector('#chat-scan-all');if(btnAll){btnAll.style.display=cur.showFullRetestBtn?'':'none';btnAll.disabled=state.chatGreetRunning|| !cur.shown.length;btnAll.textContent=`重新检测 (${cur.shown.length})`;}
};controlsEl.querySelector('#chat-sync-recent')?.addEventListener('click',()=> {void syncRecentChatsTwoDays(true);});controlsEl.querySelector('#chat-scan-unchecked')?.addEventListener('click',()=> {const cur=getChatScanContext();void scanChatOrganizerMeta(cur.onlyUncheckedDefault,cur.primaryTargets,cur.labelName);});
controlsEl.querySelector('#chat-scan-all')?.addEventListener('click',()=> {const cur=getChatScanContext();void scanChatOrganizerMeta(false,cur.shown,cur.labelName);});controlsEl.querySelector('#chat-scan-stop')?.addEventListener('click',()=> {state.chatStopRequested=true;setStatus('正在停止聊天记录检测...','warn');});
controlsEl.querySelector('#chat-greet-msg')?.addEventListener('input',(e)=> {state.silentMessage=e.target.value;});controlsEl.querySelector('#chat-sel-all')?.addEventListener('click',()=> {const cur=getChatOrganizerRoles(true).filter((r)=> !isRoleInvalid(r));const allSel=cur.length>0&&cur.every((r)=>state.chatSelectedIds.has(r.id));
if(allSel)cur.forEach((r)=>state.chatSelectedIds.delete(r.id));else cur.forEach((r)=>state.chatSelectedIds.add(r.id));renderControls();renderMainList();});controlsEl.querySelector('#chat-greet-run')?.addEventListener('click',runChatOrganizerSilentGreet);controlsEl.querySelector('#chat-greet-stop')?.addEventListener('click',()=> {state.chatGreetStopRequested=true;
setStatus('正在停止补发...','warn');});controlsEl.querySelector('#chat-sort-select').onchange=(e)=> {state.chatSortMode=e.target.value;renderMainList();};const cInput=controlsEl.querySelector('#chat-search-input');let cComp=false;cInput.addEventListener('compositionstart',()=> {cComp=true;});
cInput.addEventListener('compositionend',()=> {cComp=false;state.chatSearchQuery=cInput.value||'';refreshChatScanButtons();renderMainList();});cInput.addEventListener('input',()=> {if(cComp)return;state.chatSearchQuery=cInput.value||'';refreshChatScanButtons();renderMainList();});return;}
if(state.view==='archives'){const checkedRoles=state.roles.filter((r)=>Array.isArray(state.archiveMap.get(r.id)));const hasArchRoles=checkedRoles.filter((r)=>state.archiveMap.get(r.id).length>0);const totalArchCount=hasArchRoles.reduce((sum,r)=>sum+state.archiveMap.get(r.id).length,0);const pendingRolesN=Math.max(0,state.roles.length-checkedRoles.length);
const removedN=state.roles.filter(isRoleRemovedOrDeleted).length;const getCurrentArchScopeInfo=()=> {const hasSearch=Boolean(String(state.archiveSearchQuery||'').trim());const scopedRoles=getArchiveViewRoles();const scopeName=hasSearch
?'筛选'
:state.archiveFilterMode==='unchecked'
?'待确认'
:state.archiveFilterMode==='has'
?'有存档'
:state.archiveFilterMode==='removed'
?'已下架'
:'全部';const pendingInScope=scopedRoles.filter((r)=> !Array.isArray(state.archiveMap.get(r.id)));const checkedInScope=scopedRoles.length-pendingInScope.length;const hasArchInScope=scopedRoles.filter((r)=> {const a=state.archiveMap.get(r.id);return Array.isArray(a)&&a.length>0;});const hasArchRemainInScope=hasArchInScope.filter((r)=> {const st=state.roleStatsMap.get(r.id);
return!st||Boolean(st.error);});const chattedInScope=scopedRoles.filter((r)=> {const a=state.archiveMap.get(r.id);return Boolean(r.hasChatHistory||r.lastSessionId|| (Array.isArray(a)&&a.length>0));});const statsRemainInScope=chattedInScope.filter((r)=> {const st=state.roleStatsMap.get(r.id);return!st||Boolean(st.error);});let scanLabel='扫描存档';let scanTargets=null;
let scanOnlyUnchecked=false;let scanDisabled=false;if(!state.roles.length){scanLabel='扫描存档';scanDisabled=true;}else if(!scopedRoles.length){scanLabel=`当前${scopeName}无角色`;scanDisabled=true;}else if(state.archiveFilterMode==='unchecked'){scanLabel=`扫描待确认 (${scopedRoles.length})`;scanTargets=scopedRoles;scanOnlyUnchecked=false;}else if(state.archiveFilterMode==='has'){
scanLabel=`更新存档 (${scopedRoles.length})`;scanTargets=scopedRoles;scanOnlyUnchecked=false;}else if(pendingInScope.length>0&&checkedInScope>0){scanLabel=`续扫存档 (${pendingInScope.length})`;scanTargets=pendingInScope;scanOnlyUnchecked=true;}else if(pendingInScope.length>0){scanLabel=`扫描存档 (${pendingInScope.length})`;scanTargets=pendingInScope;scanOnlyUnchecked=false;}else{
scanLabel=`更新存档 (${scopedRoles.length})`;scanTargets=scopedRoles;scanOnlyUnchecked=false;}
const statsDisabled=!state.roles.length|| !chattedInScope.length;return{scopeName,scopedRoles,hasArchInScope,hasArchRemainInScope,chattedInScope,statsRemainInScope,scanLabel,scanTargets,scanOnlyUnchecked,scanDisabled,statsDisabled,};};const info=getCurrentArchScopeInfo();const job=state.archiveExportJob;
const busyAny=Boolean(job||state.archiveScanning||state.statsBatchScanning);
controlsEl.innerHTML=`
        ${!state.roles.length?`
          <div class="cmh-soft-box" style="background:rgba(253,243,225,0.88);border-color:rgba(232,190,130,0.65);">
            <div class="cmh-tip-text" style="color:#8F5F22;font-weight:700;">
              提示：使用存档整理前，请先在「角色总览×一键SayHi」扫描全部角色，否则此处无数据可检测。
            </div>
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn warn flex1" id="arch-go-roles">${ico('scan')}<span>前往「角色总览」扫描全部角色</span></button>
            </div>
          </div>
        `:`
          <div class="cmh-tip-text" style="background:rgba(255,255,255,0.68);padding:6px 9px;border-radius:10px;border:1px solid rgba(255,255,255,0.9);display:flex;flex-direction:column;gap:3px;">
            <div>
              检测与管理角色历史存档，支持载入、预览、改名、删除与双版本导出；左侧按钮仅轻量扫存档列表，轮数估算可按需选范围执行（<b>仅供参考</b>）。${totalArchCount?` <span style="display:inline-block;padding:0 6px;border-radius:999px;background:#EAF2FA;color:#4E76A8;font-size:9.5px;font-weight:750;">已扫 ${hasArchRoles.length} 卡 / ${totalArchCount} 档</span>`:''}
            </div>
            <div style="font-size:10px;color:#C25567;font-weight:650;">※ 该界面操作的更改备注或删除会同步修改本账号数据，请谨慎操作。</div>
          </div>
        `}

        ${job?`
          <div class="cmh-soft-box">
            <div class="cmh-tip-text" style="color:#3E3431;">
              正在导出 <b>${escHtml(job.roleName)} · ${escHtml(job.label)}</b><br>
              第 ${job.pages} 页 · 已读 <b>${job.fetched}</b>${job.total?` / ${job.total}`:''} 条 · 约 <b>${(job.chars/10000).toFixed(1)} 万字</b>
            </div>
            <div class="cmh-btn-row">
              <button type="button" class="cmh-btn warn flex1" id="arch-exp-stop-save" ${job.fetched?'':'disabled'}>停止并保存已读</button>
              <button type="button" class="cmh-btn danger" id="arch-exp-cancel">取消</button>
            </div>
          </div>
        `:''}

        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">
          <button type="button" class="cmh-sub-pill ${state.archiveFilterMode==='all'?'active':''}" data-arch-mode="all">全部 (${state.roles.length})</button>
          <button type="button" class="cmh-sub-pill ${state.archiveFilterMode==='has'?'active':''}" data-arch-mode="has">有存档 (${hasArchRoles.length})</button>
          <button type="button" class="cmh-sub-pill ${state.archiveFilterMode==='removed'?'active':''}" data-arch-mode="removed">已下架 (${removedN})</button>
          <button type="button" class="cmh-sub-pill ${state.archiveFilterMode==='unchecked'?'active':''}" data-arch-mode="unchecked">待确认 (${pendingRolesN})</button>
        </div>

        <div class="cmh-btn-row">
          ${state.archiveScanning?`
            <button type="button" class="cmh-btn danger flex1" id="arch-scan-stop">停止扫描存档</button>
          `:`
            <button type="button" class="cmh-btn primary flex1" id="arch-scan-all" ${busyAny||info.scanDisabled?'disabled':''} title="仅轻量检测历史存档数量与名称，速度快">
              ${ico('archive')}<span id="arch-scan-all-lbl">${escHtml(info.scanLabel)}</span>
            </button>
          `}

          ${state.statsBatchScanning?`
            <button type="button" class="cmh-btn danger" id="arch-stats-stop">停止估算</button>
          `:`
            <button type="button" class="cmh-btn" id="arch-stats-batch" ${busyAny||info.statsDisabled?'disabled':''} title="可选辅助：按需选择范围估算跨存档轮数与初识日期（仅供参考）">
              ${ico('clock')}<span>估算轮数</span>
            </button>
          `}
        </div>

        <div class="cmh-search-row">
          <input type="search" class="cmh-input" id="arch-search-input" placeholder="搜角色名、作者、UID 或存档备注..." value="${escHtml(state.archiveSearchQuery)}">
          <select class="cmh-select" id="arch-sort-select" style="flex:0 0 auto;">
            <option value="archives-desc" ${state.archiveSortMode==='archives-desc'?'selected':''}>存档最多</option>
            <option value="rounds-desc" ${state.archiveSortMode==='rounds-desc'?'selected':''}>轮数最多</option>
            <option value="first-met-asc" ${state.archiveSortMode==='first-met-asc'?'selected':''}>相识最久</option>
            <option value="name" ${state.archiveSortMode==='name'?'selected':''}>按名称</option>
          </select>
        </div>
      `;
const refreshArchiveScopeButtons=()=> {const cur=getCurrentArchScopeInfo();const busy=Boolean(state.archiveExportJob||state.archiveScanning||state.statsBatchScanning);const scanBtn=controlsEl.querySelector('#arch-scan-all');const scanLbl=controlsEl.querySelector('#arch-scan-all-lbl');if(scanBtn&&scanLbl){scanLbl.textContent=cur.scanLabel;
scanBtn.disabled=busy||cur.scanDisabled;}
const statsBtn=controlsEl.querySelector('#arch-stats-batch');if(statsBtn){statsBtn.disabled=busy||cur.statsDisabled;}
};const openArchiveStatsChoiceModal=()=> {const cur=getCurrentArchScopeInfo();if(!cur.chattedInScope.length)return;const old=panel.querySelector('.cmh-modal-mask');if(old)old.remove();const hasArchN=cur.hasArchInScope.length;const hasArchRemN=cur.hasArchRemainInScope.length;const remainAllN=cur.statsRemainInScope.length;const chattedAllN=cur.chattedInScope.length;
const hasArchBtnText=!hasArchN
?'当前范围暂无已扫出的存档（请先扫存档）'
:(hasArchRemN>0&&hasArchRemN<hasArchN)
?`续算有存档未测项 (${hasArchRemN} 张)`
:hasArchRemN>0
?`估算有存档角色 (${hasArchRemN} 张)`
:`重新估算有存档角色 (${hasArchN} 张)`;const mask=document.createElement('div');mask.className='cmh-modal-mask';
mask.innerHTML=`
          <div class="cmh-modal">
            <div class="cmh-modal-head">
              <span style="display:inline-flex;align-items:center;gap:5px;">${ico('clock')}<span>选择估算轮数范围（当前：${escHtml(cur.scopeName)}）</span></span>
              <button type="button" class="cmh-close" data-close>${ico('close')}</button>
            </div>
            <div class="cmh-tip-text">
              估算跨档轮数与初识日期需读取各会话首尾页（<b>仅供参考</b>），耗时随角色数量增加，建议按需选择范围：
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;">
              <div style="padding:9px 10px;border-radius:12px;background:#fff;border:1px solid #B9D0EA;display:flex;flex-direction:column;gap:6px;">
                <div style="font-size:12px;font-weight:800;color:#446D9E;">1. 仅算有存档的角色（推荐 · 速度快）</div>
                <div style="font-size:10.5px;color:#766E6B;line-height:1.45;">跳过无历史存档的卡片，专注统计当前范围内已发现存档的 ${hasArchN} 张角色。</div>
                <div class="cmh-btn-row">
                  <button type="button" class="cmh-btn primary flex1" id="ast-has-arch" ${!hasArchN?'disabled':''}>${ico('clock')}<span>${escHtml(hasArchBtnText)}</span></button>
                  ${(hasArchRemN>0&&hasArchRemN<hasArchN)?`<button type="button" class="cmh-btn" id="ast-has-arch-all">重算 (${hasArchN})</button>`:''}
                </div>
              </div>

              <div style="padding:9px 10px;border-radius:12px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;">
                <div style="font-size:12px;font-weight:750;color:#3E3431;">2. 补算当前范围未算过的角色</div>
                <div style="font-size:10.5px;color:#766E6B;line-height:1.45;">仅计算当前「${escHtml(cur.scopeName)}」内还没统计过的已聊角色（剩余 ${remainAllN} 张）。</div>
                <button type="button" class="cmh-btn sky" id="ast-remain" ${!remainAllN?'disabled':''}>${remainAllN?`补算未测项 (${remainAllN} 张)`:'当前范围已全部算过'}</button>
              </div>

              <div style="padding:9px 10px;border-radius:12px;background:#fff;border:1px solid var(--border);display:flex;flex-direction:column;gap:6px;">
                <div style="font-size:12px;font-weight:750;color:#3E3431;">3. 重算当前筛选全部</div>
                <div style="font-size:10.5px;color:#766E6B;line-height:1.45;">重新统计当前「${escHtml(cur.scopeName)}」内全部 ${chattedAllN} 张已聊角色，数量多时耗时较长。</div>
                <button type="button" class="cmh-btn" id="ast-all">重算当前全部 (${chattedAllN} 张)</button>
              </div>
            </div>

            <div style="font-size:10px;color:#7A8A9D;line-height:1.45;text-align:center;">
              小提示：只想看某一张卡时，直接点卡片底部的「统计轮数」，1～2 秒即可出结果。
            </div>
          </div>
        `;
panel.appendChild(mask);mask.addEventListener('click',(e)=> {if(e.target===mask)mask.remove();});mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=()=>mask.remove();});mask.querySelector('#ast-has-arch')?.addEventListener('click',()=> {mask.remove();if(hasArchRemN>0){void scanAllRolesStatsBatch(true,cur.hasArchRemainInScope,`${cur.scopeName}·有存档`);}else{
void scanAllRolesStatsBatch(false,cur.hasArchInScope,`${cur.scopeName}·有存档`);}
});mask.querySelector('#ast-has-arch-all')?.addEventListener('click',()=> {mask.remove();void scanAllRolesStatsBatch(false,cur.hasArchInScope,`${cur.scopeName}·有存档`);});mask.querySelector('#ast-remain')?.addEventListener('click',()=> {mask.remove();void scanAllRolesStatsBatch(true,cur.statsRemainInScope,cur.scopeName);});
mask.querySelector('#ast-all')?.addEventListener('click',()=> {mask.remove();void scanAllRolesStatsBatch(false,cur.chattedInScope,cur.scopeName);});};controlsEl.querySelector('#arch-go-roles')?.addEventListener('click',()=>navigateTo('roles'));controlsEl.querySelector('#arch-scan-all')?.addEventListener('click',()=> {const cur=getCurrentArchScopeInfo();
void scanAllRoleArchives(cur.scanOnlyUnchecked,cur.scanTargets,cur.scopeName);});controlsEl.querySelector('#arch-scan-stop')?.addEventListener('click',()=> {state.archiveStopRequested=true;setStatus('正在停止存档扫描...','warn');});controlsEl.querySelector('#arch-stats-batch')?.addEventListener('click',()=> {openArchiveStatsChoiceModal();});
controlsEl.querySelector('#arch-stats-stop')?.addEventListener('click',()=> {state.statsBatchStopRequested=true;setStatus('正在停止轮数与初识计算...','warn');});controlsEl.querySelector('#arch-exp-stop-save')?.addEventListener('click',()=> {if(state.archiveExportJob)state.archiveExportJob.stopAndSave=true;});controlsEl.querySelector('#arch-exp-cancel')?.addEventListener('click',()=> {
if(state.archiveExportJob)state.archiveExportJob.cancel=true;});controlsEl.querySelectorAll('[data-arch-mode]').forEach((b)=> {b.onclick=()=> {state.archiveFilterMode=b.dataset.archMode;renderAll();};});controlsEl.querySelector('#arch-sort-select').onchange=(e)=> {state.archiveSortMode=e.target.value;renderMainList();};
const aInput=controlsEl.querySelector('#arch-search-input');let aComp=false;aInput.addEventListener('compositionstart',()=> {aComp=true;});aInput.addEventListener('compositionend',()=> {aComp=false;state.archiveSearchQuery=aInput.value||'';refreshArchiveScopeButtons();renderMainList();});aInput.addEventListener('input',()=> {if(aComp)return;
state.archiveSearchQuery=aInput.value||'';refreshArchiveScopeButtons();renderMainList();});}
}
function renderHomeView(){const total=state.roles.length;const linkOnlyN=state.roles.filter((r)=> !isRoleInvalid(r)&&r.visibility==='仅链接').length;const invalidN=state.roles.filter(isRoleInvalid).length;const followCnt=state.followAuthors.filter((a)=> !a.isManualLookup).length;const curAcc=findMatchedSavedAccount();const accSubText=curAcc
?`${curAcc.note}${curAcc.totalGem!=null?` · ${formatGemCompact(curAcc.totalGem)}`:''}`
:(state.savedAccounts.length?`已存 ${state.savedAccounts.length} 个 · 切号/签到`:'切号与静默签到');
listEl.innerHTML=`
      <div class="cmh-home-wrap">
        <div class="cmh-home-main">
          <div class="cmh-home-top-row">
            <div class="cmh-home-summary">
              <div class="cmh-sum-head"><span class="cmh-sum-badge">数据总览</span></div>
              <div class="cmh-sum-grid">
                <div><div class="cmh-sum-num">${total}</div><div class="cmh-sum-lbl">角色卡数量</div></div>
                <div><div class="cmh-sum-num" style="color:#6B72A8;">${linkOnlyN}</div><div class="cmh-sum-lbl">仅链接数量</div></div>
                <div><div class="cmh-sum-num" style="color:${invalidN?'#C25567':'#3E3431'};">${invalidN}</div><div class="cmh-sum-lbl">已失效数量</div></div>
              </div>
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
              <button type="button" class="cmh-home-sync-tile" id="cmh-home-sync-names" ${state.cloudNamesSyncing?'disabled':''} title="一键同步共享原名库，自动还原默认名作者（mufyer）与已下架角色原名">
                <div class="cmh-home-sync-ico">${ico('cloudSync')}</div>
                <div class="cmh-home-sync-lbl">${state.cloudNamesSyncing?'同步中...':'找回原名'}</div>
                <div class="cmh-home-sync-sub">作者·角色</div>
              </button>
              <button type="button" class="cmh-roles-hero-card" data-go="roles">
                <div class="cmh-roles-hero-top">
                  <div class="cmh-roles-hero-ico">${ico('scan')}</div>
                  <div class="cmh-roles-hero-title">角色总览×一键SayHi</div>
                  <div class="cmh-menu-right">
                    <span class="cmh-menu-arrow">›</span>
                  </div>
                </div>
                <div class="cmh-roles-hero-desc">角色状态、找回角色、收藏未聊与一键打招呼</div>
              </button>
            </div>

            <div class="cmh-home-mask-row">
              <button type="button" class="cmh-roles-hero-card" data-go="masks" title="按角色管理无限人设面具，三段式设定与记忆、通用指令拼装与导入导出">
                <div class="cmh-roles-hero-top">
                  <div class="cmh-roles-hero-ico">${ico('mask')}</div>
                  <div class="cmh-roles-hero-title">人设面具</div>
                  <div class="cmh-menu-right">
                    <span class="cmh-menu-badge">${state.maskLibrary.length?`${state.maskLibrary.length} 个`:'面具库'}</span>
                    <span class="cmh-menu-arrow">›</span>
                  </div>
                </div>
                <div class="cmh-roles-hero-desc">按角色分组管理、三段式设定与记忆、通用指令拼装</div>
              </button>
            </div>

            <div class="cmh-menu-grid-2">
              <button type="button" class="cmh-menu-tile" data-go="page">
                <div class="cmh-tile-top">
                  <div class="cmh-tile-icon">${ico('radar')}</div>
                  <span class="cmh-menu-badge">${state.pageRoles.length}</span>
                </div>
                <div class="cmh-tile-title">当前页收藏</div>
                <div class="cmh-tile-desc">网页角色收藏、只看未藏与按作者归夹</div>
              </button>

              <button type="button" class="cmh-menu-tile" data-go="organize">
                <div class="cmh-tile-top">
                  <div class="cmh-tile-icon">${ico('folder')}</div>
                  <span class="cmh-menu-badge">${state.orgFolders.length||'整理'}</span>
                </div>
                <div class="cmh-tile-title">收藏整理</div>
                <div class="cmh-tile-desc">按作者/角色/标签整理与收藏夹管理</div>
              </button>

              <div class="cmh-menu-tile" role="button" tabindex="0" data-go="chat">
                <div class="cmh-tile-top">
                  <div class="cmh-tile-icon">${ico('clock')}</div>
                </div>
                <div class="cmh-tile-title">当前对话</div>
                <div class="cmh-tile-bottom">
                  <div class="cmh-tile-desc">排查无记录对话，查看当前进行中对话轮数、导出</div>
                  <button type="button" class="cmh-mini-switch ${state.chatRoundBubbleEnabled?'is-on':''}" id="cmh-home-round-switch" aria-pressed="${state.chatRoundBubbleEnabled?'true':'false'}" title="${state.chatRoundBubbleEnabled?'对话轮数提醒：已开启（点击关闭）':'对话轮数提醒：已关闭（点击开启）'}">
                    <span class="cmh-mini-switch-knob"></span>
                  </button>
                </div>
              </div>

              <button type="button" class="cmh-menu-tile" data-go="archives">
                <div class="cmh-tile-top">
                  <div class="cmh-tile-icon">${ico('archive')}</div>
                </div>
                <div class="cmh-tile-title">存档整理</div>
                <div class="cmh-tile-desc">整理角色存档，快捷预览、更名、删除、导出</div>
              </button>
            </div>

            <div class="cmh-home-bot-row">
              <button type="button" class="cmh-roles-hero-card" data-go="follow">
                <div class="cmh-roles-hero-top">
                  <div class="cmh-roles-hero-ico">${ico('spark')}</div>
                  <div class="cmh-roles-hero-title">快捷追更</div>
                  <div class="cmh-menu-right">
                    <span class="cmh-menu-badge">${followCnt||'追更'}</span>
                    <span class="cmh-menu-arrow">›</span>
                  </div>
                </div>
                <div class="cmh-roles-hero-desc">关注作者上新、UID查卡与一键SayHi</div>
              </button>
              <button type="button" class="cmh-home-sync-tile ${state.scrollDockVisible?'is-tool-on':''}" id="cmh-home-toggle-scroll-dock" title="悬浮常驻连翻、一键回顶与回底">
                <div class="cmh-home-sync-ico">${ico('scrollTool')}</div>
                <div class="cmh-home-sync-lbl">翻页小工具</div>
                <div class="cmh-home-sync-sub">${state.scrollDockVisible?'已开启 ✓':'点击开启'}</div>
              </button>
            </div>
          </div>
        </div>

        <div class="cmh-home-footer">
          <div class="cmh-lume-divider" aria-hidden="true"><span class="cmh-lume-dot"></span><span class="cmh-lume-moon">${ico('miniMoon')}</span><span class="cmh-lume-dot"></span></div>
          <div class="cmh-home-update-float-row">
            <button type="button" class="cmh-home-update-pill ${state.updateAvailable?'is-update-new':''}" id="cmh-home-update-tile" ${state.updateChecking?'disabled':''} title="${state.updateAvailable?`发现新版本 v${escHtml(state.latestVersion)}，点击立即更新`:'检查云端脚本更新'}">
              ${ico('refresh')}<span>${state.updateChecking?'检查中...':(state.updateAvailable?'立即更新':'检查更新')}</span>
            </button>
            <button type="button" class="cmh-home-update-pill" id="cmh-home-log-btn" title="查看运行记录与版本更新内容">
              ${ico('log')}<span>日志</span>
            </button>
          </div>
          <div class="cmh-author-credit">
            <div>角色卡小助手ᗜ×ᗜ · 作者 <b>Choyi</b> · 反馈 <button type="button" class="cmh-credit-mail" id="cmh-copy-feedback-mail" style="font-size:8.5px;" title="点击复制反馈邮箱">choyi62ll@gmail.com</button></div>
            <div><b>禁止二传二改，仅限交流学习使用</b></div>
          </div>
        </div>
      </div>
    `;
listEl.querySelectorAll('[data-go]').forEach((btn)=> {btn.onclick=(e)=> {if(e.target.closest('#cmh-home-round-switch'))return;navigateTo(btn.dataset.go);};if(btn.tagName!=='BUTTON'){btn.addEventListener('keydown',(e)=> {if(e.target.closest('#cmh-home-round-switch'))return;if(e.key==='Enter'||e.key===' '){e.preventDefault();navigateTo(btn.dataset.go);}
});}
});listEl.querySelector('#cmh-home-round-switch')?.addEventListener('click',(e)=> {e.stopPropagation();setChatRoundBubbleEnabled(!state.chatRoundBubbleEnabled);});listEl.querySelector('#cmh-home-toggle-scroll-dock')?.addEventListener('click',()=> {setScrollDockVisible(!state.scrollDockVisible);});
listEl.querySelector('#cmh-home-sync-names')?.addEventListener('click',async()=> {const pop=showNameSyncGuidePopover('正在核对并同步共享原名库...');const res=await loadCloudKnownNames('light');if(pop&&res&&res.message){pop.setStatusText(res.message,!res.ok);}
});listEl.querySelector('#cmh-home-update-tile')?.addEventListener('click',()=> {if(state.updateAvailable)openScriptUpdateInstall();else void checkForScriptUpdate(true);});listEl.querySelector('#cmh-home-log-btn')?.addEventListener('click',openLogModal);listEl.querySelector('#cmh-copy-feedback-mail')?.addEventListener('click',()=> {
void copyToClipboard('choyi62ll@gmail.com').then((ok)=> {showToast(ok?'已复制问题反馈邮箱：choyi62ll@gmail.com':'反馈邮箱：choyi62ll@gmail.com','ok');});});}
function renderFolderMgrListOnly(){if(state.view!=='organize'||state.orgSubTab!=='folders'|| !listEl)return;const statusBox=listEl.querySelector('#fm-status');const listBox=listEl.querySelector('#fm-list');const refreshBtn=listEl.querySelector('#fm-refresh-btn');if(!listBox)return;const fmScrollSnap=captureListViewportAnchor(getListScrollScopeKey());
const q=String(state.folderMgrQuery||'').trim().toLocaleLowerCase('zh-CN');const folders=state.orgFolders|| [];const pendingN=folders.filter((f)=> !state.folderMgrMembers.has(String(f.id))).length;const hl=(text)=> {const s=String(text||'');if(!q)return escHtml(s);const idx=s.toLocaleLowerCase('zh-CN').indexOf(q);if(idx<0)return escHtml(s);
return`${escHtml(s.slice(0,idx))}<mark class="cmh-fm-mark">${escHtml(s.slice(idx,idx+q.length))}</mark>${escHtml(s.slice(idx+q.length))}`;};const rows=[];for(const f of folders){const fid=String(f.id);const members=state.folderMgrMembers.get(fid);const allCards=Array.isArray(members)?members:[];
const count=Array.isArray(members)?members.length:(typeof f.characterCnt==='number'?f.characterCnt:null);if(state.folderMgrOnlyEmpty&&count!==0)continue;const nameHit=!q||String(f.name||'').toLocaleLowerCase('zh-CN').includes(q);const cardHits=q?allCards.filter((c)=>`${getRoleRemark(c.id)} ${c.name}`.toLocaleLowerCase('zh-CN').includes(q)||c.id===q):[];
if(!nameHit&& !cardHits.length)continue;rows.push({f,fid,members,allCards,count,nameHit,cardHits});}
const validFolderIds=new Set(folders.map((f)=>String(f.id)));for(const id of[...state.folderMgrSelectedIds]){if(!validFolderIds.has(id))state.folderMgrSelectedIds.delete(id);}
const selCount=state.folderMgrSelectedIds.size;const allShownSelected=rows.length>0&&rows.every((r)=>state.folderMgrSelectedIds.has(r.fid));const selAllBtn=listEl.querySelector('#fm-sel-all');const selNoneBtn=listEl.querySelector('#fm-sel-none');const batchDelBtn=listEl.querySelector('#fm-batch-del');if(selAllBtn){selAllBtn.disabled=state.orgBusy|| !rows.length;
selAllBtn.textContent=allShownSelected?'☑ 已全选当前':`☑ 全选当前 (${rows.length})`;}
if(selNoneBtn){selNoneBtn.disabled=state.orgBusy|| !selCount;}
if(batchDelBtn){batchDelBtn.disabled=state.orgBusy||state.folderMgrLoading|| !selCount;batchDelBtn.innerHTML=`${ico('trash')}<span>批量删除 (${selCount})</span>`;}
if(refreshBtn){refreshBtn.disabled=state.folderMgrLoading||state.orgBusy;refreshBtn.textContent=state.folderMgrLoading?'读取中...':'🔄 刷新全部';}
if(statusBox){statusBox.textContent=`共 ${folders.length} 个收藏夹${pendingN&&state.folderMgrLoading?`（正在读取收藏夹内角色，剩余 ${pendingN} 个）`:''}${q||state.folderMgrOnlyEmpty?` · 当前匹配 ${rows.length} 个`:''}${selCount?` · 已勾选 ${selCount} 个`:''}`;}
if(!rows.length){listBox.innerHTML=`<div class="cmh-empty" style="padding:18px;">${folders.length?'没有符合条件的收藏夹':(state.folderMgrLoading?'正在读取收藏夹...':'暂无收藏夹，可在上方直接新建')}</div>`;return;}
listBox.innerHTML=rows.map(({f,fid,members,allCards,count,nameHit,cardHits})=> {const isOpen=state.folderMgrExpanded.has(fid)||Boolean(q&&cardHits.length>0);const isChecked=state.folderMgrSelectedIds.has(fid);const shown=(q&& !nameHit)?cardHits:allCards;const countBadge=count===null?'读取中':`${count} 张`;
return`
        <div class="cmh-fm-row" data-fm-row="${escHtml(fid)}">
          <div class="cmh-fm-head">
            <input type="checkbox" class="cmh-chk" style="margin:0;" data-fm-chk="${escHtml(fid)}" ${isChecked?'checked':''} ${state.orgBusy?'disabled':''}>
            <button type="button" class="cmh-fm-title-btn" data-fm-toggle="${escHtml(fid)}">
              <span>${isOpen?'▾':'▸'}</span>
              <span class="cmh-fm-name" title="${escHtml(f.name||'未命名')}">${hl(f.name||'未命名收藏夹')}</span>
              <span class="cmh-pill ${count===0?'unchatted':'vis-public'}" style="flex:0 0 auto;">${countBadge}</span>
            </button>
            <button type="button" class="cmh-btn danger" style="padding:3px 8px;font-size:11px;" data-fm-del="${escHtml(fid)}" ${state.orgBusy?'disabled':''}>🗑 删除</button>
          </div>
          ${isOpen?`
            <div class="cmh-fm-cards">
              ${members&&members.error
?`<div style="font-size:11px;color:#C25567;padding:4px;">读取失败：${escHtml(members.error)}</div>`
:!Array.isArray(members)
?`<div style="font-size:11px;color:#96908E;padding:4px;">正在读取收藏夹内角色...</div>`
:shown.length
?shown.map((c)=>`
                        <div class="cmh-fm-card-item">
                          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;" title="${escHtml(getRoleTitleTooltip(c))}">${hl(getRoleDisplayName(c))}</span>
                          <div style="display:flex;align-items:center;gap:4px;flex:0 0 auto;">
                            <a class="cmh-jump-link" href="${escHtml(getRoleUrl(c))}" target="_blank" rel="noopener">查看</a>
                            <button type="button" class="cmh-jump-link fm-remove-btn" data-fm-remove-fid="${escHtml(fid)}" data-fm-remove-cid="${escHtml(c.id)}" title="仅从该收藏夹移出，不会取消角色收藏">移出</button>
                          </div>
                        </div>
                      `).join('')
:`<div style="font-size:11px;color:#96908E;padding:4px;">空收藏夹</div>`
}
            </div>
          `:''}
        </div>
      `;}).join('');applyListViewportAnchor(fmScrollSnap);}
function renderOrganizeView(){if(state.orgSubTab==='pick'){const selectedGroup=state.orgAuthorGroups.find((g)=>g.key===state.orgSelectedAuthorKey)||null;const pickedCount=selectedGroup
?selectedGroup.chars.filter((c)=>state.orgPickSelectedCardIds.has(c.id)).length
:0;
listEl.innerHTML=`
        <div class="cmh-org-card">
          <div class="cmh-tip-text">按作者 <b>UID</b> 筛选分组；已收藏或失效的角色不会被取消收藏。</div>
          <div class="cmh-btn-row">
            <button type="button" class="cmh-btn primary flex1" id="org-scan-authors" ${state.orgBusy?'disabled':''}>
              ${state.orgBusy?'处理中...':`${ico('refresh')}<span>扫描作者列表</span>`}
            </button>
            <button type="button" class="cmh-btn" id="org-sync-cloud-names" ${state.orgBusy||state.cloudNamesSyncing?'disabled':''} title="轻量同步云端共享原名库（已有备注/原名则跳过，不重复请求）">${ico('cloudSync')}<span>${state.cloudNamesSyncing?'同步中...':'同步原名'}</span></button>
            <button type="button" class="cmh-btn" id="org-refresh-folders" ${state.orgBusy?'disabled':''}>刷新</button>
          </div>
        </div>

        <div class="cmh-org-card">
          <div class="cmh-org-label">① 筛选并选择作者（共 ${state.orgAuthorGroups.length} 位）</div>
          <div class="cmh-search-row">
            <input type="text" class="cmh-input" id="org-author-search" autocomplete="off" placeholder="输入作者名或 UID 快速筛选..." value="${escHtml(state.orgAuthorSearch)}">
            <button type="button" class="cmh-btn ${String(state.orgAuthorSearch||'').trim().toLowerCase()==='mufyer'?'active-toggle':''}" id="org-quick-mufyer" style="padding:5px 10px;font-size:11px;flex:0 0 auto;" title="一键填入 mufyer 快速筛选默认名作者">mufyer</button>
          </div>
          <select class="cmh-select" id="org-author-select" style="width:100%;"></select>

          ${selectedGroup?`
            <div class="cmh-soft-box" style="padding:7px 9px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                <span style="font-size:12px;font-weight:700;color:#3E3431;">${escHtml(getAuthorDisplayName(selectedGroup.authorId,selectedGroup.authorName))}</span>
                <div style="display:flex;gap:4px;align-items:center;">
                  ${shouldShowAuthorRemarkBtn(selectedGroup.authorId,selectedGroup.authorName)?`<button type="button" class="cmh-uid-btn" id="org-edit-author-remark" title="给该作者设置全局备注，可选共享原名至资料库">${ico('edit')}<span>改备注</span></button>`:''}
                  ${selectedGroup.authorId?`<button type="button" class="cmh-uid-btn" id="org-copy-uid" title="点击复制完整 UID 并跳转快捷追更查询：${escHtml(selectedGroup.authorId)}">UID:${escHtml(selectedGroup.authorId.slice(0,8))}</button>`:''}
                </div>
              </div>
              <div class="cmh-btn-row">
                <button type="button" class="cmh-btn" id="org-pick-all" style="padding:3px 8px;font-size:11px;">☑ 全选</button>
                <button type="button" class="cmh-btn" id="org-pick-none" style="padding:3px 8px;font-size:11px;">☐ 全不选</button>
                <span style="font-size:11px;color:#766E6B;margin-left:auto;">已选 ${pickedCount}/${selectedGroup.chars.length} 张</span>
              </div>
              <div style="max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;background:rgba(255,255,255,0.75);padding:6px;border-radius:8px;border:1px solid var(--border);">
                ${selectedGroup.chars.map((c)=>`
                  <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
                    <input type="checkbox" class="cmh-chk" style="margin:0;" data-org-card="${escHtml(c.id)}" ${state.orgPickSelectedCardIds.has(c.id)?'checked':''}>
                    <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(getRoleTitleTooltip(c))}">${escHtml(getRoleDisplayName(c))}</span>
                    <a class="cmh-jump-link" href="${escHtml(getRoleUrl(c))}" target="_blank" rel="noopener">查看</a>
                  </label>
                `).join('')}
              </div>
            </div>
          `:''}
        </div>

        <div class="cmh-org-card">
          <div class="cmh-org-label-row">
            <div class="cmh-org-label">② 选择加入的收藏夹</div>
            <button type="button" class="cmh-btn-new-folder" id="org-pick-new-folder" ${state.orgBusy?'disabled':''} title="${selectedGroup&&pickedCount?`以当前作者名新建收藏夹并将已选 ${pickedCount} 张一键归入`:'新建收藏夹并自动选中'}">${ico('plus')}<span>${selectedGroup&&pickedCount?`以作者名新建并归入 (${pickedCount})`:(selectedGroup?'以作者名新建':'新建收藏夹')}</span></button>
          </div>
          <input type="text" class="cmh-input" id="org-folder-search" autocomplete="off" placeholder="搜索已有收藏夹名称..." value="${escHtml(state.orgPickFolderSearch)}">
          <select class="cmh-select" id="org-folder-select" style="width:100%;"></select>
          <button type="button" class="cmh-btn sky" id="org-do-pick" ${state.orgBusy|| !pickedCount|| !state.orgPickTargetFolderId?'disabled':''}>
            📂 加入所选收藏夹（${pickedCount} 张）
          </button>
        </div>
      `;
const authorSelectEl=listEl.querySelector('#org-author-select');const folderSelectEl=listEl.querySelector('#org-folder-select');const updateAuthorOptions=()=> {const q=String(state.orgAuthorSearch||'').trim().toLocaleLowerCase('zh-CN');const filteredGroups=state.orgAuthorGroups.filter((g)=> {const disp=getAuthorDisplayName(g.authorId,g.authorName);
return!q||`${disp} ${g.authorName} ${g.authorId}`.toLocaleLowerCase('zh-CN').includes(q);});
authorSelectEl.innerHTML=`
          <option value="">${state.orgAuthorGroups.length?`-- 请选择作者（匹配 ${filteredGroups.length} 位）--`:'（请先点击上方扫描作者列表）'}</option>
          ${filteredGroups.map((g)=> {const disp=getAuthorDisplayName(g.authorId,g.authorName);const uidTag=g.authorId?`UID:${g.authorId.slice(0,8)}`:'无UID';
return`<option value="${escHtml(g.key)}" ${g.key===state.orgSelectedAuthorKey?'selected':''}>${escHtml(disp)} [${uidTag}]（${g.chars.length} 张）</option>`;
}).join('')}
        `;};const updateFolderOptions=()=> {const fq=String(state.orgPickFolderSearch||'').trim().toLocaleLowerCase('zh-CN');const filteredFolders=state.orgFolders.filter((f)=>
!fq||String(f.name||'').toLocaleLowerCase('zh-CN').includes(fq)
);
folderSelectEl.innerHTML=`
          <option value="" ${!state.orgPickTargetFolderId?'selected':''}>-- 请选择要加入的收藏夹 --</option>
          ${filteredFolders.map((f)=>`
            <option value="${escHtml(f.id)}" ${String(state.orgPickTargetFolderId)===String(f.id)?'selected':''}>${escHtml(f.name||'未命名')}（${f.characterCnt||0} 张）</option>
          `).join('')}
        `;};
updateAuthorOptions();updateFolderOptions();listEl.querySelector('#org-scan-authors').onclick=scanAuthorsForOrganize;listEl.querySelector('#org-sync-cloud-names')?.addEventListener('click',()=>void loadCloudKnownNames('light'));listEl.querySelector('#org-refresh-folders').onclick=async()=> {await refreshOrgFolders(false);updateFolderOptions();};
listEl.querySelector('#org-pick-new-folder')?.addEventListener('click',async()=> {let defName='新建收藏夹';if(selectedGroup){const cleanName=getAuthorCleanName(selectedGroup.authorId,selectedGroup.authorName);const hasRemarkOrKnown=Boolean(
getAuthorRemark(selectedGroup.authorId)||
(selectedGroup.authorId&&state.cloudKnownNames?.authors?.[selectedGroup.authorId])
);defName=cleanName
?((!hasRemarkOrKnown&&selectedGroup.isDupName&&selectedGroup.authorId)?`${cleanName}_${selectedGroup.authorId.slice(0,6)}`:cleanName)
:(selectedGroup.authorId?`作者_${selectedGroup.authorId.slice(0,6)}`:'新建收藏夹');}
const selectedCards=selectedGroup
?selectedGroup.chars.filter((c)=>state.orgPickSelectedCardIds.has(c.id))
:[];const newFid=await promptCreateFolderAndAddCards({defaultName:defName,cards:selectedCards,promptTitle:selectedCards.length
?`以作者名新建收藏夹并一键归入已选的 ${selectedCards.length} 张角色卡（若已存在同名夹则直接归入，可修改名称）：`
:'',ensureFollow:false,onDone:({folderId})=> {state.orgPickTargetFolderId=folderId;state.orgPickFolderSearch='';},});if(newFid&& !selectedCards.length){state.orgPickTargetFolderId=newFid;state.orgPickFolderSearch='';renderMainList();}
});const authorSearchEl=listEl.querySelector('#org-author-search');const mufyerBtnEl=listEl.querySelector('#org-quick-mufyer');const syncMufyerBtnState=()=> {if(mufyerBtnEl){mufyerBtnEl.classList.toggle('active-toggle',String(state.orgAuthorSearch||'').trim().toLowerCase()==='mufyer');}
};let aComp=false;authorSearchEl.addEventListener('compositionstart',()=> {aComp=true;});authorSearchEl.addEventListener('compositionend',()=> {aComp=false;state.orgAuthorSearch=authorSearchEl.value||'';syncMufyerBtnState();updateAuthorOptions();});
authorSearchEl.addEventListener('input',()=> {if(aComp)return;state.orgAuthorSearch=authorSearchEl.value||'';syncMufyerBtnState();updateAuthorOptions();});mufyerBtnEl?.addEventListener('click',()=> {if(!state.orgAuthorGroups.length){showToast('请先点击上方「扫描作者列表」','warn');return;}
const isActive=String(state.orgAuthorSearch||'').trim().toLowerCase()==='mufyer';state.orgAuthorSearch=isActive?'':'mufyer';authorSearchEl.value=state.orgAuthorSearch;syncMufyerBtnState();updateAuthorOptions();if(!isActive){const firstMufyer=state.orgAuthorGroups.find((g)=> {const disp=getAuthorDisplayName(g.authorId,g.authorName);
return`${disp} ${g.authorName} ${g.authorId}`.toLocaleLowerCase('zh-CN').includes('mufyer');});if(firstMufyer){state.orgSelectedAuthorKey=firstMufyer.key;state.orgPickSelectedCardIds=new Set((firstMufyer.chars|| []).map((c)=>c.id));renderMainList();}else{showToast('当前作者列表中没有 mufyer 默认名作者','ok');}
}
});authorSelectEl.onchange=(e)=> {state.orgSelectedAuthorKey=e.target.value;const g=state.orgAuthorGroups.find((x)=>x.key===state.orgSelectedAuthorKey);state.orgPickSelectedCardIds=new Set((g?.chars|| []).map((c)=>c.id));renderMainList();};listEl.querySelector('#org-edit-author-remark')?.addEventListener('click',()=> {
if(selectedGroup?.authorId)editAuthorRemark(selectedGroup.authorId,selectedGroup.authorName);});listEl.querySelector('#org-copy-uid')?.addEventListener('click',()=> {if(selectedGroup?.authorId)jumpToAuthorUidLookup(selectedGroup.authorId);});listEl.querySelector('#org-pick-all')?.addEventListener('click',()=> {if(!selectedGroup)return;
selectedGroup.chars.forEach((c)=>state.orgPickSelectedCardIds.add(c.id));renderMainList();});listEl.querySelector('#org-pick-none')?.addEventListener('click',()=> {state.orgPickSelectedCardIds.clear();renderMainList();});listEl.querySelectorAll('[data-org-card]').forEach((cb)=> {cb.onchange=()=> {const cid=cb.dataset.orgCard;if(cb.checked)state.orgPickSelectedCardIds.add(cid);
else state.orgPickSelectedCardIds.delete(cid);renderMainList();};});const folderSearchEl=listEl.querySelector('#org-folder-search');let fComp=false;folderSearchEl.addEventListener('compositionstart',()=> {fComp=true;});folderSearchEl.addEventListener('compositionend',()=> {fComp=false;state.orgPickFolderSearch=folderSearchEl.value||'';updateFolderOptions();});
folderSearchEl.addEventListener('input',()=> {if(fComp)return;state.orgPickFolderSearch=folderSearchEl.value||'';updateFolderOptions();});folderSelectEl.onchange=(e)=> {state.orgPickTargetFolderId=e.target.value;const btn=listEl.querySelector('#org-do-pick');if(btn)btn.disabled=state.orgBusy|| !pickedCount|| !state.orgPickTargetFolderId;};
listEl.querySelector('#org-do-pick').onclick=executePickAuthorAddToFolder;return;}
if(state.orgSubTab==='single'){
listEl.innerHTML=`
        <div class="cmh-org-card">
          <div class="cmh-org-label">① 搜索角色或标签（多标签空格隔开，或粘贴链接/ID 查询）</div>
          <div class="cmh-search-row">
            <input type="text" class="cmh-input" id="single-search-input" autocomplete="off" placeholder="多标签用空格隔开筛选（如 #校园 #纯爱），也可搜角色/作者或粘贴链接/ID" value="${escHtml(state.orgSingleQuery)}">
            <button type="button" class="cmh-btn primary" id="single-lookup-btn" ${state.orgBusy?'disabled':''}>查询</button>
          </div>
          <div class="cmh-inline-row">
            <span style="font-size:11px;color:#766E6B;" id="single-stats-line"></span>
            <button type="button" class="cmh-btn" id="single-sel-all" style="padding:3px 8px;font-size:11px;margin-left:auto;">☑ 全选</button>
            <button type="button" class="cmh-btn" id="single-sel-none" style="padding:3px 8px;font-size:11px;">☐ 清空</button>
          </div>
          <div id="single-results-box" style="max-height:200px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;background:rgba(246,249,252,0.85);padding:6px;border-radius:10px;border:1px solid var(--border);"></div>
        </div>

        <div class="cmh-org-card">
          <div class="cmh-org-label-row">
            <div class="cmh-org-label">② 选择加入的收藏夹</div>
            <button type="button" class="cmh-btn-new-folder" id="single-new-folder" ${state.orgBusy?'disabled':''} title="新建收藏夹并自动选中">${ico('plus')}<span>新建收藏夹</span></button>
          </div>
          <div class="cmh-search-row">
            <input type="text" class="cmh-input" id="single-folder-search" autocomplete="off" placeholder="搜索已有收藏夹名称..." value="${escHtml(state.orgSingleFolderSearch)}">
            <button type="button" class="cmh-btn" id="single-refresh-folders" ${state.orgBusy?'disabled':''}>刷新</button>
          </div>
          <select class="cmh-select" id="single-folder-select" style="width:100%;"></select>
          <button type="button" class="cmh-btn sky" id="single-do-btn" disabled></button>
        </div>
      `;
const resBox=listEl.querySelector('#single-results-box');const statsLine=listEl.querySelector('#single-stats-line');const folderSel=listEl.querySelector('#single-folder-select');const doBtn=listEl.querySelector('#single-do-btn');const updateSingleResults=()=> {const matches=getSingleSearchMatches();
const selCount=matches.filter((c)=>state.orgSingleSelectedIds.has(c.id)).length;statsLine.innerHTML=`匹配 ${matches.length} 张 · 已选 <b>${selCount}</b> 张`;doBtn.textContent=`📂 将选中的 ${selCount} 张加入指定收藏夹`;doBtn.disabled=state.orgBusy|| !selCount|| !state.orgSingleTargetFolderId;resBox.innerHTML=matches.length?matches.slice(0,80).map((c)=> {const tags=(c.tags|| []).slice(0,8);
const more=(c.tags|| []).length>8?`<span class="cmh-pill unknown">+${c.tags.length-8}</span>`:'';
return`
            <div style="flex-shrink:0;display:flex;flex-direction:column;gap:5px;font-size:12px;padding:7px 8px;border-radius:10px;background:#fff;border:1px solid rgba(218,230,242,0.8);">
              <div style="display:flex;align-items:center;gap:7px;">
                <input type="checkbox" class="cmh-chk" style="margin:0;" data-single-card="${escHtml(c.id)}" ${state.orgSingleSelectedIds.has(c.id)?'checked':''}>
                <div style="flex:1;min-width:0;cursor:pointer;" data-single-toggle="${escHtml(c.id)}">
                  <div style="font-weight:700;color:#3E3431;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(getRoleTitleTooltip(c))}">${escHtml(getRoleDisplayName(c))}</div>
                  <div style="font-size:10px;color:#96908E;display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:2px;">
                    <span>✍️ ${escHtml(getAuthorDisplayName(c.authorId,c.authorName))}</span>
                    ${c.authorId?`<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(c.authorId)}" title="点击复制完整 UID 并跳转快捷追更查询：${escHtml(c.authorId)}">UID:${escHtml(c.authorId.slice(0,6))}</button>`:''}
                  </div>
                </div>
                ${c.isFav?'<span class="cmh-pill active">已藏</span>':'<span class="cmh-pill unchatted">未藏</span>'}
                <a class="cmh-jump-link" href="${escHtml(getRoleUrl(c))}" target="_blank" rel="noopener">查看</a>
              </div>
              ${tags.length?`
                <div class="cmh-tags" style="margin-top:0;padding-left:24px;">
                  ${tags.map((t)=>`<button type="button" class="cmh-tag" data-single-tag="${escHtml(t)}" title="按标签搜索">#${escHtml(t)}</button>`).join('')}${more}
                </div>
              `:''}
            </div>
          `;
}).join(''):'<div class="cmh-empty" style="padding:16px;">未找到匹配的角色卡，可换个关键词或粘贴角色链接点击「查询」。</div>';resBox.querySelectorAll('[data-single-card]').forEach((cb)=> {cb.onchange=()=> {const cid=cb.dataset.singleCard;if(cb.checked)state.orgSingleSelectedIds.add(cid);else state.orgSingleSelectedIds.delete(cid);updateSingleResults();};});
resBox.querySelectorAll('[data-single-toggle]').forEach((div)=> {div.onclick=(e)=> {if(e.target.closest('[data-jump-uid]'))return;const cid=div.dataset.singleToggle;if(state.orgSingleSelectedIds.has(cid))state.orgSingleSelectedIds.delete(cid);else state.orgSingleSelectedIds.add(cid);updateSingleResults();};});resBox.querySelectorAll('[data-jump-uid]').forEach((uidBtn)=> {
uidBtn.onclick=(e)=> {e.stopPropagation();openAuthorUidModal(uidBtn.dataset.jumpUid);};});resBox.querySelectorAll('[data-single-tag]').forEach((tb)=> {tb.onclick=(e)=> {e.stopPropagation();state.orgSingleQuery=toggleTagTokenInQuery(state.orgSingleQuery,tb.dataset.singleTag);const inp=listEl.querySelector('#single-search-input');if(inp)inp.value=state.orgSingleQuery;
updateSingleResults();};});};const updateSingleFolders=()=> {const fq=String(state.orgSingleFolderSearch||'').trim().toLocaleLowerCase('zh-CN');const filteredFolders=state.orgFolders.filter((f)=> !fq||String(f.name||'').toLocaleLowerCase('zh-CN').includes(fq));
folderSel.innerHTML=`
          <option value="" ${!state.orgSingleTargetFolderId?'selected':''}>-- 请选择要加入的收藏夹 --</option>
          ${filteredFolders.map((f)=>`
            <option value="${escHtml(f.id)}" ${String(state.orgSingleTargetFolderId)===String(f.id)?'selected':''}>${escHtml(f.name||'未命名')}（${f.characterCnt||0} 张）</option>
          `).join('')}
        `;};
updateSingleFolders();updateSingleResults();const sInput=listEl.querySelector('#single-search-input');let sComp=false;sInput.addEventListener('compositionstart',()=> {sComp=true;});sInput.addEventListener('compositionend',()=> {sComp=false;state.orgSingleQuery=sInput.value||'';updateSingleResults();});
sInput.addEventListener('input',()=> {if(sComp)return;state.orgSingleQuery=sInput.value||'';updateSingleResults();});sInput.addEventListener('keydown',(e)=> {if(e.key==='Enter')void lookupSingleCardByIdOrUrl();});listEl.querySelector('#single-lookup-btn').onclick=()=>void lookupSingleCardByIdOrUrl();listEl.querySelector('#single-sel-all').onclick=()=> {
getSingleSearchMatches().slice(0,80).forEach((c)=>state.orgSingleSelectedIds.add(c.id));updateSingleResults();};listEl.querySelector('#single-sel-none').onclick=()=> {state.orgSingleSelectedIds.clear();updateSingleResults();};const sfInput=listEl.querySelector('#single-folder-search');let sfComp=false;sfInput.addEventListener('compositionstart',()=> {sfComp=true;});
sfInput.addEventListener('compositionend',()=> {sfComp=false;state.orgSingleFolderSearch=sfInput.value||'';updateSingleFolders();});sfInput.addEventListener('input',()=> {if(sfComp)return;state.orgSingleFolderSearch=sfInput.value||'';updateSingleFolders();});listEl.querySelector('#single-refresh-folders').onclick=async()=> {await refreshOrgFolders(false);updateSingleFolders();
};listEl.querySelector('#single-new-folder')?.addEventListener('click',async()=> {const newFid=await promptAndCreateFolderQuick('新建收藏夹');if(newFid){state.orgSingleTargetFolderId=newFid;state.orgSingleFolderSearch='';const fsInp=listEl.querySelector('#single-folder-search');if(fsInp)fsInp.value='';updateSingleFolders();updateSingleResults();}
});folderSel.onchange=(e)=> {state.orgSingleTargetFolderId=e.target.value;updateSingleResults();};doBtn.onclick=executeSingleCardsAddToFolder;return;}
if(state.orgSubTab==='orphan'){
listEl.innerHTML=`
        <div class="cmh-org-card">
          <div class="cmh-tip-text">核对全部收藏夹，找出不在任何收藏夹中的已收藏角色（自动排除已删/下架，保留分享失效角色），支持批量加入收藏夹。</div>
          <div class="cmh-btn-row">
            <button type="button" class="cmh-btn primary flex1" id="orphan-scan-btn" ${state.orphanScanning||state.orgBusy?'disabled':''}>
              ${state.orphanScanning?'正在核对收藏夹...':`${ico('scan')}<span>开始扫描</span>`}
            </button>
          </div>
        </div>

        ${state.orphanScannedOnce?`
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
            <div class="cmh-org-label-row">
              <div class="cmh-org-label">② 选择加入的收藏夹</div>
              <button type="button" class="cmh-btn-new-folder" id="orphan-new-folder" ${state.orgBusy?'disabled':''} title="新建收藏夹并自动选中">${ico('plus')}<span>新建收藏夹</span></button>
            </div>
            <div class="cmh-search-row">
              <input type="text" class="cmh-input" id="orphan-folder-search" autocomplete="off" placeholder="搜索已有收藏夹名称..." value="${escHtml(state.orphanFolderSearch)}">
              <button type="button" class="cmh-btn" id="orphan-refresh-folders" ${state.orgBusy?'disabled':''}>刷新</button>
            </div>
            <select class="cmh-select" id="orphan-folder-select" style="width:100%;"></select>
            <button type="button" class="cmh-btn sky" id="orphan-do-btn" disabled></button>
          </div>
        `:`<div class="cmh-empty">点击上方「开始扫描」即可核对不在收藏夹的角色。</div>`}
      `;
listEl.querySelector('#orphan-scan-btn').onclick=scanOrphanRoles;if(state.orphanScannedOnce){const listBox=listEl.querySelector('#orphan-list-box');const statsLine=listEl.querySelector('#orphan-stats-line');const folderSel=listEl.querySelector('#orphan-folder-select');const doBtn=listEl.querySelector('#orphan-do-btn');
const getFilteredOrphans=()=>state.orphanRoles.filter((r)=> !isRoleRemovedOrDeleted(r)&&matchesSearch(r,state.orphanQuery));const updateOrphanList=()=> {const items=getFilteredOrphans();const selCount=items.filter((c)=>state.orphanSelectedIds.has(c.id)).length;statsLine.innerHTML=`共 ${state.orphanRoles.length} 张 · 当前显示 ${items.length} 张 · 已勾选 <b>${selCount}</b> 张`;
doBtn.textContent=`📂 将选中的 ${selCount} 张加入指定收藏夹`;doBtn.disabled=state.orgBusy||state.orphanScanning|| !selCount|| !state.orphanTargetFolderId;listBox.innerHTML=items.length?items.slice(0,120).map((c)=> {const tags=(c.tags|| []).slice(0,6);
return`
              <div style="flex-shrink:0;display:flex;flex-direction:column;gap:4px;font-size:12px;padding:7px 8px;border-radius:9px;background:#fff;border:1px solid rgba(218,230,242,0.8);">
                <div style="display:flex;align-items:center;gap:7px;">
                  <input type="checkbox" class="cmh-chk" style="margin:0;" data-orphan-chk="${escHtml(c.id)}" ${state.orphanSelectedIds.has(c.id)?'checked':''}>
                  <div style="flex:1;min-width:0;cursor:pointer;" data-orphan-toggle="${escHtml(c.id)}">
                    <div style="font-weight:700;color:#3E3431;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escHtml(getRoleTitleTooltip(c))}">${escHtml(getRoleDisplayName(c))}</div>
                    <div style="font-size:10px;color:#96908E;display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:2px;">
                      <span>✍️ ${escHtml(getAuthorDisplayName(c.authorId,c.authorName))}</span>
                      ${c.authorId?`<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(c.authorId)}" title="点击复制完整 UID 并跳转快捷追更查询：${escHtml(c.authorId)}">UID:${escHtml(c.authorId.slice(0,6))}</button>`:''}
                      ${isRoleLinkExpired(c)?'<span class="cmh-pill expired">分享失效</span>':''}
                    </div>
                  </div>
                  <a class="cmh-jump-link" href="${escHtml(getRoleUrl(c))}" target="_blank" rel="noopener">查看</a>
                </div>
                ${tags.length?`
                  <div class="cmh-tags" style="margin-top:0;padding-left:24px;">
                    ${tags.map((t)=>`<button type="button" class="cmh-tag" data-orphan-tag="${escHtml(t)}" title="点击添加/取消该标签筛选">#${escHtml(t)}</button>`).join('')}
                  </div>
                `:''}
              </div>
            `;
}).join(''):'<div class="cmh-empty" style="padding:16px;">没有符合条件的角色卡</div>';listBox.querySelectorAll('[data-orphan-chk]').forEach((cb)=> {cb.onchange=()=> {const cid=cb.dataset.orphanChk;if(cb.checked)state.orphanSelectedIds.add(cid);else state.orphanSelectedIds.delete(cid);updateOrphanList();};});listBox.querySelectorAll('[data-orphan-toggle]').forEach((div)=> {
div.onclick=(e)=> {if(e.target.closest('[data-jump-uid]'))return;const cid=div.dataset.orphanToggle;if(state.orphanSelectedIds.has(cid))state.orphanSelectedIds.delete(cid);else state.orphanSelectedIds.add(cid);updateOrphanList();};});listBox.querySelectorAll('[data-jump-uid]').forEach((uidBtn)=> {uidBtn.onclick=(e)=> {e.stopPropagation();
openAuthorUidModal(uidBtn.dataset.jumpUid);};});listBox.querySelectorAll('[data-orphan-tag]').forEach((tb)=> {tb.onclick=(e)=> {e.stopPropagation();state.orphanQuery=toggleTagTokenInQuery(state.orphanQuery,tb.dataset.orphanTag);const inp=listEl.querySelector('#orphan-search-input');if(inp)inp.value=state.orphanQuery;updateOrphanList();};});};const updateOrphanFolders=()=> {
const fq=String(state.orphanFolderSearch||'').trim().toLocaleLowerCase('zh-CN');const filteredFolders=state.orgFolders.filter((f)=> !fq||String(f.name||'').toLocaleLowerCase('zh-CN').includes(fq));
folderSel.innerHTML=`
            <option value="" ${!state.orphanTargetFolderId?'selected':''}>-- 请选择要加入的收藏夹 --</option>
            ${filteredFolders.map((f)=>`
              <option value="${escHtml(f.id)}" ${String(state.orphanTargetFolderId)===String(f.id)?'selected':''}>${escHtml(f.name||'未命名')}（${f.characterCnt||0} 张）</option>
            `).join('')}
          `;};
updateOrphanFolders();updateOrphanList();const oSearch=listEl.querySelector('#orphan-search-input');let oComp=false;oSearch.addEventListener('compositionstart',()=> {oComp=true;});oSearch.addEventListener('compositionend',()=> {oComp=false;state.orphanQuery=oSearch.value||'';updateOrphanList();});
oSearch.addEventListener('input',()=> {if(oComp)return;state.orphanQuery=oSearch.value||'';updateOrphanList();});listEl.querySelector('#orphan-sel-all').onclick=()=> {getFilteredOrphans().slice(0,120).forEach((c)=>state.orphanSelectedIds.add(c.id));updateOrphanList();};listEl.querySelector('#orphan-sel-none').onclick=()=> {state.orphanSelectedIds.clear();updateOrphanList();};
const ofSearch=listEl.querySelector('#orphan-folder-search');let ofComp=false;ofSearch.addEventListener('compositionstart',()=> {ofComp=true;});ofSearch.addEventListener('compositionend',()=> {ofComp=false;state.orphanFolderSearch=ofSearch.value||'';updateOrphanFolders();});
ofSearch.addEventListener('input',()=> {if(ofComp)return;state.orphanFolderSearch=ofSearch.value||'';updateOrphanFolders();});listEl.querySelector('#orphan-refresh-folders').onclick=async()=> {await refreshOrgFolders(false);updateOrphanFolders();};listEl.querySelector('#orphan-new-folder')?.addEventListener('click',async()=> {
const newFid=await promptAndCreateFolderQuick('新建收藏夹');if(newFid){state.orphanTargetFolderId=newFid;state.orphanFolderSearch='';const fsInp=listEl.querySelector('#orphan-folder-search');if(fsInp)fsInp.value='';updateOrphanFolders();updateOrphanList();}
});folderSel.onchange=(e)=> {state.orphanTargetFolderId=e.target.value;updateOrphanList();};doBtn.onclick=executeOrphanAddToFolder;}
return;}
listEl.innerHTML=`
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
          <button type="button" class="cmh-btn ${state.folderMgrOnlyEmpty?'active-toggle':''}" id="fm-only-empty">只看空收藏夹</button>
          <button type="button" class="cmh-btn" id="fm-refresh-btn">🔄 刷新全部</button>
        </div>
        <div class="cmh-btn-row">
          <button type="button" class="cmh-btn" id="fm-sel-all" style="padding:4px 9px;font-size:11px;">☑ 全选当前</button>
          <button type="button" class="cmh-btn" id="fm-sel-none" style="padding:4px 9px;font-size:11px;">☐ 取消全选</button>
          <button type="button" class="cmh-btn danger" id="fm-batch-del" style="padding:4px 10px;font-size:11px;margin-left:auto;" disabled>${ico('trash')}<span>批量删除 (0)</span></button>
        </div>
        <div id="fm-status" style="font-size:11px;color:#766E6B;"></div>
        <div id="fm-list" style="display:flex;flex-direction:column;gap:6px;"></div>
      </div>
    `;
const newNameInput=listEl.querySelector('#fm-new-name');newNameInput.addEventListener('input',()=> {state.folderMgrNewName=newNameInput.value||'';});newNameInput.addEventListener('keydown',(e)=> {if(e.key==='Enter')void createFolderFromManager();});listEl.querySelector('#fm-create-btn').onclick=()=>void createFolderFromManager();
const fmSearch=listEl.querySelector('#fm-search-input');let fmComp=false;fmSearch.addEventListener('compositionstart',()=> {fmComp=true;});fmSearch.addEventListener('compositionend',()=> {fmComp=false;state.folderMgrQuery=fmSearch.value||'';renderFolderMgrListOnly();});
fmSearch.addEventListener('input',()=> {if(fmComp)return;state.folderMgrQuery=fmSearch.value||'';renderFolderMgrListOnly();});const onlyEmptyBtn=listEl.querySelector('#fm-only-empty');onlyEmptyBtn.onclick=()=> {state.folderMgrOnlyEmpty=!state.folderMgrOnlyEmpty;onlyEmptyBtn.classList.toggle('active-toggle',state.folderMgrOnlyEmpty);renderFolderMgrListOnly();};
listEl.querySelector('#fm-refresh-btn').onclick=()=>void loadFolderManagerData();listEl.querySelector('#fm-sel-all').onclick=()=> {listEl.querySelectorAll('#fm-list [data-fm-chk]').forEach((cb)=> {if(cb.dataset.fmChk)state.folderMgrSelectedIds.add(cb.dataset.fmChk);});renderFolderMgrListOnly();};listEl.querySelector('#fm-sel-none').onclick=()=> {
state.folderMgrSelectedIds.clear();renderFolderMgrListOnly();};listEl.querySelector('#fm-batch-del').onclick=()=>void batchDeleteSelectedFolders();const fmListBox=listEl.querySelector('#fm-list');fmListBox.addEventListener('change',(e)=> {const cb=e.target.closest('[data-fm-chk]');if(!cb)return;const fid=cb.dataset.fmChk;if(cb.checked)state.folderMgrSelectedIds.add(fid);
else state.folderMgrSelectedIds.delete(fid);renderFolderMgrListOnly();});fmListBox.addEventListener('click',(e)=> {const toggleBtn=e.target.closest('[data-fm-toggle]');if(toggleBtn){const fid=toggleBtn.dataset.fmToggle;pinListAnchor('data-fm-row',fid,false);const wasOpen=state.folderMgrExpanded.has(fid);state.folderMgrExpanded.clear();
if(!wasOpen)state.folderMgrExpanded.add(fid);renderFolderMgrListOnly();return;}
const rmBtn=e.target.closest('[data-fm-remove-cid]');if(rmBtn){const fid=rmBtn.dataset.fmRemoveFid;const cid=rmBtn.dataset.fmRemoveCid;const folder=state.orgFolders.find((x)=>String(x.id)===fid);const members=state.folderMgrMembers.get(fid);const charItem=Array.isArray(members)?members.find((x)=>String(x.id)===cid):null;
if(folder&&charItem)void removeCharFromFolderInManager(folder,charItem);return;}
const delBtn=e.target.closest('[data-fm-del]');if(delBtn){const fid=delBtn.dataset.fmDel;const folder=state.orgFolders.find((x)=>String(x.id)===fid);if(folder)void deleteFolderFromManager(folder);}
});renderFolderMgrListOnly();}
function getAuthorProfileUrl(authorId){const uid=String(authorId||'').trim();return uid?`${ORIGIN}/profile?id=${encodeURIComponent(uid)}`:'';}
function getUnifiedCardStateBadgeHtml(r,isPageItem=false){const isRemoved=isRoleRemovedOrDeleted(r);const isExpired=!isRemoved&&isRoleLinkExpired(r);if(isRemoved){return'<span class="cmh-pill deleted">已下架</span>';}
if(isExpired){return'<span class="cmh-pill expired">分享失效</span>';}
if(r.visibility==='公开'){return'<span class="cmh-pill vis-public">公开</span>';}
if(r.visibility==='仅链接'){return'<span class="cmh-pill vis-link">仅链接</span>';}
if(!isPageItem&&r.linkStatus==='active'){return'<span class="cmh-pill active">公开</span>';}
return'<span class="cmh-pill unknown">待确认</span>';}
function getCardChatOrFavBadgeHtml(r,isPageItem=false){if(isPageItem){return`<span class="cmh-pill ${r.favoriteKnown?(r.isFav?'active':'unchatted'):'unknown'}">${r.favoriteKnown?(r.isFav?'已收藏':'未收藏'):'状态待核对'}</span>`;}
return`<span class="cmh-pill ${r.hasChatHistory?'chatted':'unchatted'}">${r.hasChatHistory?'已聊':'未聊'}</span>`;}
function renderAuthorGroupCardHtml({group,isOpen,toggleAttr,actionAttr,actionNameAttr,disabled=false,bodyHtml='',}){const uid=String(group.authorId||'').trim();const isUnattributed=Boolean(group.isUnattributed);const dispAuthor=isUnattributed?group.authorName:getAuthorDisplayName(uid,group.authorName);const profileUrl=(!isUnattributed&&uid)?getAuthorProfileUrl(uid):'';
const hasLocalRemark=Boolean(!isUnattributed&&uid&&getAuthorRemark(uid));const isMufyerPending=Boolean(!isUnattributed&&uid&&isGenericAuthorName(group.authorName)&& !hasLocalRemark&& !state.cloudKnownNames?.authors?.[uid]);const count=Array.isArray(group.rows)?group.rows.length:0;
return`
      <div class="cmh-author-box ${isOpen?'is-open':''}">
        <div class="cmh-author-head" ${toggleAttr}="${escHtml(group.key)}">
          <div class="cmh-author-top">
            <span class="cmh-author-name-txt" title="${escHtml(dispAuthor)}">${escHtml(dispAuthor)}</span>
            <span class="cmh-author-count">${count} 张</span>
          </div>
          ${(uid||hasLocalRemark||isMufyerPending)?`
            <div class="cmh-author-sub">
              ${uid?`<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(uid)}" data-author-raw="${escHtml(group.authorName||'')}" title="点击打开 UID 操作菜单：${escHtml(uid)}">UID:${escHtml(uid.slice(0,6))}</button>`:''}
              ${hasLocalRemark?`<span class="cmh-pill vis-private">已备注</span>`:''}
              ${isMufyerPending?`<span class="cmh-pill expired">默认名</span>`:''}
            </div>
          `:''}
          <div class="cmh-author-ops">
            <button type="button" class="cmh-author-toggle-btn ${isOpen?'is-open':''}" data-author-expand-btn="1">
              ${ico('spark')}<span>${isOpen?'收起作品':'展开作品'}</span>
            </button>
            ${(!isUnattributed&&shouldShowAuthorRemarkBtn(uid,group.authorName))?`
              <button type="button" class="cmh-jump-link secondary" data-group-author-remark="${escHtml(uid)}" data-group-author-raw="${escHtml(group.authorName||'')}" title="设置「${escHtml(dispAuthor)}」备注或投稿共创原名">${ico('edit')}<span>备注</span></button>
            `:''}
            ${!isUnattributed?`
              <button type="button" class="cmh-jump-link is-fav-act"
                ${actionAttr}="${escHtml(group.key)}"
                ${actionNameAttr?`${actionNameAttr}="${escHtml(group.authorName||'')}"`:''}
                ${disabled?'disabled':''} title="按作者收藏或一键归入收藏夹">
                ${ico('star')}<span>按作者收藏</span>
              </button>
            `:''}
            ${profileUrl?`
              <a class="cmh-jump-link secondary" href="${escHtml(profileUrl)}" target="_blank" rel="noopener" style="margin-left:auto;" title="打开「${escHtml(dispAuthor)}」的 Mufy 主页">${ico('link')}<span>去主页</span></a>
            `:''}
          </div>
        </div>
        ${isOpen?`<div class="cmh-author-body">${bodyHtml}</div>`:''}
      </div>
    `;
}
function openAuthorUidModal(authorId,rawAuthorName=''){const uid=String(authorId||'').trim();if(!uid)return;const portal=ensurePreviewPortal();portal.querySelector('.cmh-pvp-mask.uid-action-mask')?.remove();const dispName=getAuthorDisplayName(uid,rawAuthorName);const profileUrl=getAuthorProfileUrl(uid);const mask=document.createElement('div');
mask.className='cmh-pvp-mask uid-action-mask';mask.style.zIndex='2147483647';
mask.innerHTML=`
      <div class="cmh-pvp-dialog">
        <div class="cmh-pvp-head">
          <span>作者 UID 操作</span>
          <button type="button" class="cmh-pvp-close" data-close>${ico('close')}</button>
        </div>
        <div style="font-size:11px;color:#5D6E82;background:rgba(255,255,255,0.82);padding:8px 10px;border-radius:11px;border:1px solid rgba(203,216,232,0.65);line-height:1.55;">
          <div>作者：<b>${escHtml(dispName)}</b></div>
          <div style="margin-top:2px;">UID：<code>${escHtml(uid)}</code></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:7px;">
          <button type="button" class="cmh-pvp-btn" id="uid-act-copy" style="justify-content:center;padding:8px 12px;">复制 UID</button>
          ${profileUrl?`<a class="cmh-pvp-btn" href="${escHtml(profileUrl)}" target="_blank" rel="noopener" style="justify-content:center;padding:8px 12px;text-decoration:none;">打开作者主页</a>`:''}
          <button type="button" class="cmh-pvp-btn primary" id="uid-act-lookup" style="justify-content:center;padding:8px 12px;">查该作者全部作品</button>
        </div>
      </div>
    `;
portal.appendChild(mask);const closeMask=()=>mask.remove();mask.addEventListener('click',(e)=> {if(e.target===mask)closeMask();});mask.querySelectorAll('[data-close]').forEach((b)=> {b.onclick=closeMask;});mask.querySelector('#uid-act-copy')?.addEventListener('click',()=> {void copyToClipboard(uid).then((ok)=> {showToast(ok?`已复制作者 UID：${uid}`:uid,ok?'ok':'warn');closeMask();
});});mask.querySelector('#uid-act-lookup')?.addEventListener('click',()=> {closeMask();if(panel)panel.hidden=false;jumpToAuthorUidLookup(uid,false);});}
function renderCardHtml(r,opts={}){const{showCheck=false,checked=false,isPageItem=false,hideAuthorMeta=false}=opts;const displayName=getRoleDisplayName(r);const remark=getRoleRemark(r.id);const isRemoved=isRoleRemovedOrDeleted(r);const avatarHtml=r.avatarUrl
?`<img class="cmh-avatar" src="${escHtml(r.avatarUrl)}" loading="lazy" alt="">`
:`<div class="cmh-avatar-ph">${escHtml((displayName||'?').slice(0,1))}</div>`;const tags=(r.tags|| []).slice(0,8);const moreTags=(r.tags|| []).length>8?`<span class="cmh-pill unknown">+${r.tags.length-8}</span>`:'';const stateBadge=getUnifiedCardStateBadgeHtml(r,isPageItem);const chatOrFavBadge=getCardChatOrFavBadgeHtml(r,isPageItem);
const showMetaRow=!hideAuthorMeta||Boolean(remark);const isNewBadge=!isPageItem&& (state.newRoleBadges.get(r.id)||0)>Date.now();
return`
      <div class="cmh-card ${checked?'checked':''}" data-card-id="${escHtml(r.id)}">
        ${showCheck?`<input type="checkbox" class="cmh-chk" data-chk-id="${escHtml(r.id)}" ${checked?'checked':''}>`:''}
        ${avatarHtml}
        <div class="cmh-card-body">
          <div class="cmh-card-top">
            <div class="cmh-name-wrap">
              <a class="cmh-name" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener" title="${escHtml(getRoleTitleTooltip(r))}">${escHtml(displayName)}</a>
              ${isNewBadge?'<span class="cmh-new-badge">NEW</span>':''}
            </div>
            <div style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
              ${stateBadge}
              ${chatOrFavBadge}
              <button type="button" class="cmh-star ${r.isFav?'fav':''}" data-toggle-fav="${escHtml(r.id)}" title="${r.isFav?'取消收藏':'收藏（优先跳转分享页，不加入收藏夹）'}">${r.isFav?'★':'☆'}</button>
            </div>
          </div>
          ${showMetaRow?`
            <div class="cmh-meta">
              ${!hideAuthorMeta?`
                <span>✍️ ${escHtml(getAuthorDisplayName(r.authorId,r.authorName))}</span>
                ${r.authorId?`<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(r.authorId)}" title="点击打开 UID 操作菜单：${escHtml(r.authorId)}">UID:${escHtml(r.authorId.slice(0,6))}</button>`:''}
              `:''}
              ${remark?`<span class="cmh-pill vis-private" title="平台原名：${escHtml(r.name)}">已备注</span>`:''}
            </div>
          `:''}
          ${r.detailError&&r.linkStatus==='unknown'?`<div style="margin-top:3px;font-size:10px;color:#b45309;">原因：${escHtml(r.detailError)}</div>`:''}
          ${tags.length?`
            <div class="cmh-tags">
              ${tags.map((t)=>`<button type="button" class="cmh-tag" data-click-tag="${escHtml(t)}" title="点击搜索标签 #${escHtml(t)}">#${escHtml(t)}</button>`).join('')}${moreTags}
            </div>
          `:''}
          <div class="cmh-card-footer">
            <a class="cmh-jump-link" href="${escHtml(isPageItem?getRoleUrl(r):getSessionUrl(r))}" target="_blank" rel="noopener">${ico('link')}<span>${isPageItem?'查看角色':'打开对话'}</span></a>
            ${(!isPageItem&& (isRemoved||remark))?`<button type="button" class="cmh-jump-link secondary" data-edit-remark="${escHtml(r.id)}" title="为已下架/已删除角色设置自定义备注，全页面同步显示">${ico('edit')}<span>改备注</span></button>`:''}
            <button type="button" class="cmh-jump-link secondary" data-quick-folder="${escHtml(r.id)}" style="margin-left:auto;">${ico('folder')}<span>加入指定收藏夹</span></button>
          </div>
        </div>
      </div>
    `;
}
function getVisiblePageRoles(){return state.pageRoles.filter((r)=> {if(state.pageOnlyUnfav&&r.favoriteKnown&&r.isFav)return false;return matchesSearch(r,state.pageSearchQuery);});}
function getPageAuthorGroups(items=getVisiblePageRoles()){const groups=new Map();for(const r of items){const key=pageAuthorKey(r);if(!groups.has(key)){groups.set(key,{key,authorId:r.authorId||'',authorName:r.authorName|| (r.authorId?'未命名作者':'未知作者'),rows:[],});}
const g=groups.get(key);if(r.authorName&& (g.authorName==='未命名作者'||g.authorName==='未知作者')){g.authorName=r.authorName;}
g.rows.push(r);}
const sorted=[...groups.values()].sort((a,b)=>b.rows.length-a.rows.length);const autoOpenAll=sorted.length<=3;for(const g of sorted){g.isOpen=autoOpenAll?!state.pageClosedAuthors.has(g.key):state.pageOpenAuthors.has(g.key);}
return{sorted,autoOpenAll};}
function getPageSelectAllTargets(items=getVisiblePageRoles()){if(!state.pageGroupByAuthor)return items;const{sorted}=getPageAuthorGroups(items);const out=[];for(const g of sorted){if(g.isOpen)out.push(...g.rows);}
return out;}
function renderAccountsView(){const today=getCheckInDateKey();const curInfo=state.currentAccountInfo;const matchedCur=findMatchedSavedAccount(curInfo);const busy=state.accountSwitching||state.accountCheckinRunning;const isCheckedInToday=(obj)=> {if(!obj)return false;if(obj.lastCheckInDate===today)return true;const syncedAt=Number(obj.infoUpdatedAt||obj.updatedAt||0);
if(obj.needCheckIn===false&&syncedAt>0&&getCheckInDateKey(syncedAt)===today)return true;return false;};const renderCheckInBadge=(obj)=> {if(!obj)return'<span class="cmh-pill expired">未签到</span>';if(isCheckedInToday(obj)){const parts=[];if(obj.lastCheckInReward>0)parts.push(`+${formatGemNumber(obj.lastCheckInReward)}`);if(obj.lastCheckInAt)parts.push(obj.lastCheckInAt);
const titleAttr=parts.length?` title="今日已签：${escHtml(parts.join(' · '))}"`:'';return`<span class="cmh-pill active"${titleAttr}>今日已签</span>`;}
return`<span class="cmh-pill expired" title="本周期尚未签到（每日凌晨 04:00 刷新）">未签到</span>`;};const renderAccountAvatarHtml=(obj,fallbackLabel)=> {const av=String(obj?.avatarUrl||'').trim();const ch=String(fallbackLabel||obj?.note||obj?.username||'?').trim().slice(0,1)||'?';if(av){
return`<img class="cmh-acc-avatar" src="${escHtml(av)}" loading="lazy" alt="" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';"><div class="cmh-acc-avatar-ph" style="display:none;">${escHtml(ch)}</div>`;}
return`<div class="cmh-acc-avatar-ph">${escHtml(ch)}</div>`;};const renderGemDetailsHtml=(obj)=> {if(!obj||obj.totalGem==null){return'<div class="cmh-acc-gem-box"><span>剩余口粮：暂未读取（签到或刷新后显示）</span></div>';}
const details=[];if(obj.freeGem!=null)details.push(`猫粮 ${formatGemNumber(obj.freeGem)}`);if(obj.paidGem!=null)details.push(`罐头 ${formatGemNumber(obj.paidGem)}`);const rebateTitle=(obj.rebateGem!=null&&Number(obj.rebateGem)>0)
?` title="另含鱼干 ${escHtml(formatGemNumber(obj.rebateGem))}"`
:'';const vipBadges=getAccountVipBadges(obj);const vipHtml=vipBadges.length
?`<div class="cmh-acc-vip-col">${vipBadges.map((b)=>`<span class="cmh-vip-pill ${b.level}">${escHtml(b.text)}</span>`).join('')}</div>`
:'';
return`
        <div class="cmh-acc-gem-box"${rebateTitle}>
          <div class="cmh-acc-gem-left">
            <div class="cmh-acc-gem-total">
              <b style="color:#3E3431;font-size:11.5px;">剩余口粮 ${escHtml(formatGemNumber(obj.totalGem))}</b>
            </div>
            ${details.length?`<div class="cmh-acc-gem-sub">${escHtml(details.join(' · '))}</div>`:''}
          </div>
          ${vipHtml}
        </div>
      `;
};const curCheckedIn=isCheckedInToday(curInfo);
const curBannerHtml=curInfo&& !matchedCur?`
      <div class="cmh-acc-card is-current">
        <div class="cmh-acc-head-row">
          ${renderAccountAvatarHtml(curInfo,curInfo.username||'我')}
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(curInfo.username||'当前登录账号')}</span>
              <span class="cmh-pill vis-public">当前登录</span>
              ${renderCheckInBadge(curInfo)}
            </div>
            ${curInfo.maskedEmail?`
              <div style="font-size:10px;color:#766E6B;margin-top:3px;word-break:break-all;">
                ${escHtml(curInfo.maskedEmail)}
              </div>
            `:''}
          </div>
          <div class="cmh-acc-head-right">
            <span class="cmh-pill unknown">未保存</span>
          </div>
        </div>
        ${renderGemDetailsHtml(curInfo)}
        <div class="cmh-card-footer" style="margin-top:0;padding-top:6px;">
          <button type="button" class="cmh-jump-link" id="acc-cur-save" ${busy?'disabled':''}>${ico('plus')}<span>保存此账号</span></button>
          ${!curCheckedIn?`<button type="button" class="cmh-jump-link checkin-btn" id="acc-cur-checkin" ${busy?'disabled':''} title="前往 Mufy 主界面触发今日签到并刷新余额">${ico('bolt')}<span>签到</span></button>`:''}
          <button type="button" class="cmh-jump-link secondary" id="acc-cur-refresh" ${busy?'disabled':''}>${ico('refresh')}<span>刷新</span></button>
          <button type="button" class="cmh-jump-link secondary" id="acc-cur-bill" ${busy?'disabled':''}>${ico('log')}<span>账单速览</span></button>
          <button type="button" class="cmh-jump-link" id="acc-cur-ledger" ${busy?'disabled':''}>${ico('scan')}<span>口粮统计</span></button>
        </div>
      </div>
    `:'';
const cardsHtml=state.savedAccounts.map((acc)=> {const isCur=matchedCur?.id===acc.id;const isRefreshing=state.accountRefreshingId===acc.id;const checkedIn=isCheckedInToday(acc);
return`
        <div class="cmh-acc-card ${isCur?'is-current':''}">
          <div class="cmh-acc-head-row">
            ${renderAccountAvatarHtml(acc,acc.note)}
            <div style="min-width:0;flex:1;">
              <div style="font-size:13px;font-weight:800;color:#3E3431;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(acc.note)}</span>
                ${isCur?'<span class="cmh-pill vis-public">当前登录</span>':''}
                ${renderCheckInBadge(acc)}
              </div>
              <div style="font-size:10px;color:#766E6B;margin-top:3px;word-break:break-all;">
                ${escHtml(acc.email)}${acc.username&&acc.username!==acc.note?` · ${escHtml(acc.username)}`:''}
              </div>
              ${acc.lastErr?`<div style="font-size:10px;color:#B85265;margin-top:2px;">上次提示：${escHtml(acc.lastErr)}</div>`:''}
            </div>
            <div class="cmh-acc-head-right">
              <span class="cmh-pill ${acc.hasPwd?'chatted':'unknown'}">${acc.hasPwd?'已存密码':'仅填表'}</span>
              <button type="button" class="cmh-jump-link secondary" data-acc-edit="${escHtml(acc.id)}" ${busy?'disabled':''}>${ico('edit')}<span>编辑</span></button>
            </div>
          </div>
          ${renderGemDetailsHtml(acc)}
          <div class="cmh-card-footer" style="margin-top:0;padding-top:6px;">
            ${!isCur?`<button type="button" class="cmh-jump-link" data-acc-switch="${escHtml(acc.id)}" ${busy?'disabled':''}>${ico('switchAcc')}<span>${acc.hasPwd?'一键切换':'填表切换'}</span></button>`:''}
            ${isCur&& !checkedIn?`<button type="button" class="cmh-jump-link checkin-btn" data-acc-main-checkin="1" ${busy?'disabled':''} title="前往 Mufy 主界面触发今日签到并刷新余额">${ico('bolt')}<span>签到</span></button>`:''}
            <button type="button" class="cmh-jump-link ${!isCur&& !checkedIn?'checkin-btn':'secondary'}" data-acc-refresh="${escHtml(acc.id)}" ${busy||isRefreshing?'disabled':''}>${!isCur&& !checkedIn?ico('bolt'):ico('refresh')}<span>${isRefreshing?(!isCur&& !checkedIn?'签到中...':'刷新中...'):(!isCur&& !checkedIn?'签到':'刷新')}</span></button>
            <button type="button" class="cmh-jump-link secondary" data-acc-bill="${escHtml(acc.id)}" ${busy?'disabled':''}>${ico('log')}<span>账单速览</span></button>
            ${isCur?`<button type="button" class="cmh-jump-link" data-acc-ledger="1" ${busy?'disabled':''}>${ico('scan')}<span>口粮统计</span></button>`:''}
            <button type="button" class="cmh-jump-link danger-soft" data-acc-del="${escHtml(acc.id)}" ${busy?'disabled':''} style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
          </div>
        </div>
      `;
}).join('');
const vaultTipHtml=`
      <div class="cmh-tip-text" style="margin-top:auto;padding:7px 10px;border-radius:12px;background:rgba(255,255,255,0.72);border:1px solid rgba(196,214,236,0.72);font-size:10.5px;color:#557CAB;line-height:1.5;">
        提示：账号列表与面具已启用本地双保险存储；升级脚本时请直接覆盖更新（勿先删旧脚本），即可完整保留已存密码。
      </div>
    `;
listEl.innerHTML=`
      ${curBannerHtml}
      ${cardsHtml|| (!curBannerHtml?`<div class="cmh-empty">还没有保存任何账号。<br>如果已登录 Mufy，稍候片刻会自动显示当前账号卡片；也可直接点上方「添加账号」录入。</div>`:`<div class="cmh-empty" style="padding:18px 12px;">还没有保存账号，点击上方「保存此账号」或「添加账号」开始管理多账号。</div>`)}
      ${vaultTipHtml}
    `;
listEl.querySelector('#acc-cur-save')?.addEventListener('click',()=>void openAccountEditorModal(null,true));listEl.querySelector('#acc-cur-refresh')?.addEventListener('click',()=>void syncCurrentAccountSnapshot(false));listEl.querySelector('#acc-cur-checkin')?.addEventListener('click',triggerMainAccountCheckIn);
listEl.querySelector('#acc-cur-bill')?.addEventListener('click',()=>openBillGuidePopover(null,{yesterdayFirst:false}));listEl.querySelector('#acc-cur-ledger')?.addEventListener('click',()=>void openCostLedgerView());listEl.querySelectorAll('[data-acc-main-checkin]').forEach((btn)=> {btn.onclick=triggerMainAccountCheckIn;});
listEl.querySelectorAll('[data-acc-ledger]').forEach((btn)=> {btn.onclick=()=>void openCostLedgerView();});listEl.querySelectorAll('[data-acc-bill]').forEach((btn)=> {btn.onclick=()=> {const acc=state.savedAccounts.find((a)=>a.id===btn.dataset.accBill);if(acc)openBillGuidePopover(acc,{yesterdayFirst:false});};});listEl.querySelectorAll('[data-acc-switch]').forEach((btn)=> {
btn.onclick=()=> {const acc=state.savedAccounts.find((a)=>a.id===btn.dataset.accSwitch);if(acc)void switchToAccount(acc);};});listEl.querySelectorAll('[data-acc-refresh]').forEach((btn)=> {btn.onclick=()=> {const acc=state.savedAccounts.find((a)=>a.id===btn.dataset.accRefresh);if(acc)void refreshSingleSavedAccount(acc);};});
listEl.querySelectorAll('[data-acc-edit]').forEach((btn)=> {btn.onclick=()=> {const acc=state.savedAccounts.find((a)=>a.id===btn.dataset.accEdit);if(acc)void openAccountEditorModal(acc,false);};});listEl.querySelectorAll('[data-acc-del]').forEach((btn)=> {btn.onclick=()=> {const acc=state.savedAccounts.find((a)=>a.id===btn.dataset.accDel);if(acc)void deleteSavedAccount(acc);};
});}
function renderChatView(){if(!state.roles.length){listEl.innerHTML=`<div class="cmh-empty">暂无角色数据，请先在「角色总览」扫描全部角色。</div>`;return;}
const items=getChatOrganizerRoles(true);if(!items.length){const tip=state.chatStatusFilter==='no-msg'||state.chatStatusFilter==='has-msg'
?'当前筛选下没有已检测角色，请先点击上方按钮检测聊天记录。'
:'当前条件下没有匹配的角色。';listEl.innerHTML=`<div class="cmh-empty">${tip}</div>`;return;}
const showCheck=state.chatStatusFilter==='no-msg';const jobBusy=Boolean(state.archiveExportJob);const activeChatId=getCurrentChattingRoleId();const html=items.map((r)=> {const isChattingNow=Boolean(activeChatId&&r.id===activeChatId);const m=state.chatMetaMap.get(r.id);const canGreet=!isRoleInvalid(r);const checked=showCheck&&canGreet&&state.chatSelectedIds.has(r.id);
const visCls=r.visibility==='公开'?'vis-public':r.visibility==='仅链接'?'vis-link':'vis-private';const displayName=getRoleDisplayName(r);const remark=getRoleRemark(r.id);const isRemoved=isRoleRemovedOrDeleted(r);const isExpired=isRoleLinkExpired(r);const avatarHtml=r.avatarUrl
?`<img class="cmh-avatar" src="${escHtml(r.avatarUrl)}" loading="lazy" alt="">`
:`<div class="cmh-avatar-ph">${escHtml((displayName||'?').slice(0,1))}</div>`;let chatBadge='<span class="cmh-pill unknown">未检测</span>';let timeText='';if(m){if(m.error){chatBadge='<span class="cmh-pill deleted">检测失败</span>';}else if(m.total===0){chatBadge='<span class="cmh-pill unchatted">0 轮 · 无记录</span>';}else{const rds=Math.floor(m.total/2);if(rds>450){
chatBadge=`<button type="button" class="cmh-pill expired" style="border:1px solid rgba(224,186,120,0.65);cursor:pointer;" data-chat-exp="${escHtml(r.id)}" title="超过 450 轮（当前约 ${rds} 轮）：通过角色对话页面存档后再载入疑似会导致早期对话丢失，点击可直接导出到本地备份。">${rds} 轮</button>`;}else{const lbl=rds>0?`${rds} 轮`:`不足1轮 (${m.total}条)`;
chatBadge=`<span class="cmh-pill active" title="一来一回计 1 轮 · 当前会话共 ${m.total} 条消息">${lbl}</span>`;}
if(m.lastChatAt){timeText=`<span class="cmh-pill chatted" title="${escHtml(formatDateTimeShort(m.lastChatAt))}">${escHtml(formatRelativeTime(m.lastChatAt))} · ${escHtml(formatDateTimeShort(m.lastChatAt).slice(0,10))}</span>`;}
}
}
const isNewBadge=(state.newRoleBadges.get(r.id)||0)>Date.now();const chatStateBadge=getUnifiedCardStateBadgeHtml(r,false);
return`
        <div class="cmh-card ${checked?'checked':''} ${isChattingNow?'is-chatting-now':''}" data-card-id="${escHtml(r.id)}">
          ${showCheck&&canGreet?`<input type="checkbox" class="cmh-chk" data-chat-chk="${escHtml(r.id)}" ${checked?'checked':''}>`:''}
          ${avatarHtml}
          <div class="cmh-card-body">
            <div class="cmh-card-top">
              <div class="cmh-name-wrap">
                <a class="cmh-name" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener" title="${escHtml(getRoleTitleTooltip(r))}">${escHtml(displayName)}</a>
                ${isNewBadge?'<span class="cmh-new-badge">NEW</span>':''}
              </div>
              <div style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                ${chatStateBadge}
                ${chatBadge}
                <button type="button" class="cmh-star ${r.isFav?'fav':''}" data-toggle-fav="${escHtml(r.id)}" title="${r.isFav?'取消收藏':'收藏（优先跳转分享页，不加入收藏夹）'}">${r.isFav?'★':'☆'}</button>
              </div>
            </div>
            <div class="cmh-meta">
              <span>✍️ ${escHtml(getAuthorDisplayName(r.authorId,r.authorName))}</span>
              ${r.authorId?`<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(r.authorId)}" title="点击打开 UID 操作菜单：${escHtml(r.authorId)}">UID:${escHtml(r.authorId.slice(0,6))}</button>`:''}
              ${isChattingNow?`<span class="cmh-pill vis-public">当前对话</span>`:''}
              ${remark?`<span class="cmh-pill vis-private" title="平台原名：${escHtml(r.name)}">已备注</span>`:''}
              ${timeText}
            </div>
            <div class="cmh-card-footer">
              <a class="cmh-jump-link" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener">${ico('link')}<span>打开对话</span></a>
              <button type="button" class="cmh-jump-link secondary" data-chat-pv="${escHtml(r.id)}" title="打开阅读模式预览当前主对话内容">${ico('eye')}<span>预览</span></button>
              <button type="button" class="cmh-jump-link secondary" data-chat-exp="${escHtml(r.id)}" ${jobBusy?'disabled':''} title="导出当前主对话（可选原版或纯净阅读版）">${ico('download')}<span>导出</span></button>
              ${(isRemoved||remark)?`<button type="button" class="cmh-jump-link secondary" data-edit-remark="${escHtml(r.id)}" title="为已下架/已删除角色设置自定义备注，全页面同步显示">${ico('edit')}<span>改备注</span></button>`:''}
              <button type="button" class="cmh-jump-link secondary" data-chat-recheck="${escHtml(r.id)}" style="margin-left:auto;">${ico('refresh')}<span>单独重测</span></button>
            </div>
          </div>
        </div>
      `;
}).join('');listEl.innerHTML=html;listEl.querySelectorAll('[data-chat-chk]').forEach((cb)=> {cb.onchange=()=> {const id=cb.dataset.chatChk;if(cb.checked)state.chatSelectedIds.add(id);else state.chatSelectedIds.delete(id);cb.closest('.cmh-card')?.classList.toggle('checked',cb.checked);renderControls();};});listEl.querySelectorAll('[data-toggle-fav]').forEach((btn)=> {
btn.onclick=()=> {const role=state.roles.find((r)=>r.id===btn.dataset.toggleFav);if(role)void handleToggleRoleFavorite(role,btn);};});listEl.querySelectorAll('[data-jump-uid]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();openAuthorUidModal(btn.dataset.jumpUid);};});listEl.querySelectorAll('[data-edit-remark]').forEach((btn)=> {btn.onclick=(e)=> {
e.stopPropagation();const role=state.roles.find((r)=>r.id===btn.dataset.editRemark);if(role)void editRoleRemark(role);};});listEl.querySelectorAll('[data-chat-pv]').forEach((btn)=> {btn.onclick=()=> {const role=state.roles.find((r)=>r.id===btn.dataset.chatPv);if(role)void openArchivePreviewModal(role,null,-1);};});listEl.querySelectorAll('[data-chat-exp]').forEach((btn)=> {
btn.onclick=()=> {const role=state.roles.find((r)=>r.id===btn.dataset.chatExp);if(role)openArchiveExportChoiceModal(role,null,-1);};});listEl.querySelectorAll('[data-chat-recheck]').forEach((btn)=> {btn.onclick=async()=> {const role=state.roles.find((r)=>r.id===btn.dataset.chatRecheck);if(!role)return;btn.disabled=true;try{const m=await inspectSingleRoleChatMeta(role,true);
scheduleSaveCache();showToast(`「${getRoleDisplayName(role)}」检测结果：约 ${Math.floor(m.total/2)} 轮（共 ${m.total} 条消息）${m.lastChatAt?` · ${formatRelativeTime(m.lastChatAt)}`:''}`,'ok');renderAll();}catch(err){showToast(`重测失败：${err?.message||err}`,'err');btn.disabled=false;}
};});}
function renderArchivesView(){if(!state.roles.length&& !state.archiveScanning){listEl.innerHTML=`<div class="cmh-empty">还没有角色列表。<br>请先在「角色总览」扫描全部角色，再来此处轻量扫描历史存档；需要时可按需点「估算轮数」。</div>`;return;}
const items=getArchiveViewRoles();if(!items.length){const msg=state.archiveFilterMode==='has'
?'还没有发现带存档的角色。<br>点上方「扫描全部存档」，或切到「全部角色」搜某个角色单独查看。'
:state.archiveFilterMode==='removed'
?'当前没有已下架/已删除角色。'
:state.archiveFilterMode==='unchecked'
?'当前没有待确认的角色，已全部完成扫描。'
:'没有匹配的角色或存档备注。';listEl.innerHTML=`<div class="cmh-empty">${msg}</div>`;return;}
const jobBusy=Boolean(state.archiveExportJob);const activeChatId=(state.archiveFilterMode==='all'||state.archiveFilterMode==='has')
?getCurrentChattingRoleId()
:'';listEl.innerHTML=items.map((r)=> {const id=r.id;const isChattingNow=Boolean(activeChatId&&id===activeChatId);const cached=state.archiveMap.get(id);const isList=Array.isArray(cached);const isLoading=state.archiveLoadingIds.has(id);const isExpanded=state.archiveExpandedIds.has(id);const stats=state.roleStatsMap.get(id);const statsBusy=state.roleStatsLoadingIds.has(id);
const displayName=getRoleDisplayName(r);const remark=getRoleRemark(id);const isRemoved=isRoleRemovedOrDeleted(r);const isExpired=isRoleLinkExpired(r);const avatarHtml=r.avatarUrl
?`<img class="cmh-avatar" src="${escHtml(r.avatarUrl)}" loading="lazy" alt="">`
:`<div class="cmh-avatar-ph">${escHtml((displayName||'?').slice(0,1))}</div>`;let badge='<span class="cmh-pill unknown">未查询</span>';if(isLoading)badge='<span class="cmh-pill chatted">读取中...</span>';else if(cached?.error)badge='<span class="cmh-pill deleted">读取失败</span>';else if(isList)badge=cached.length>0
?`<span class="cmh-pill active">${cached.length} 个存档</span>`
:'<span class="cmh-pill unknown">0 个存档</span>';let statsBanner='';if(statsBusy){statsBanner=`<div style="margin-top:5px;padding:5px 8px;border-radius:10px;background:#EEF4FB;font-size:10.5px;color:#557CAB;">正在跨存档统计总对话轮数与初识日期...</div>`;}else if(stats&& !stats.error){const firstPart=stats.firstMetTs
?`初次见面 <b>${escHtml(formatDateOnly(stats.firstMetTs))}</b> · 距今<b>${calcDaysSince(stats.firstMetTs)}</b>天`
:'初次见面 暂未获取到时间';
statsBanner=`
          <div style="margin-top:5px;padding:6px 9px;border-radius:11px;background:linear-gradient(135deg,#F0F6FC,#FAF7F2);border:1px solid rgba(206,220,236,0.75);font-size:10.5px;color:#4C4340;line-height:1.55;">
            <div>${firstPart}</div>
            <div>对话<b>${stats.totalRounds}</b>轮<span style="color:#96908E;">（仅参考）</span></div>
          </div>
        `;
}
let expandedHtml='';if(isExpanded){if(isLoading){expandedHtml=`<div class="cmh-arch-list"><div style="font-size:11px;color:#96908E;padding:4px 2px;">正在读取该角色的存档列表...</div></div>`;}else if(cached?.error){expandedHtml=`<div class="cmh-arch-list"><div style="font-size:11px;color:#C25567;padding:4px 2px;">读取失败：${escHtml(cached.error)}</div></div>`;}else if(isList){
const mainSid=realSessionId(r.lastSessionId)||realSessionId(state.chatMetaMap.get(id)?.sessionId);const mainMsgs=getRoleMainSessionTotal(r);const mainHint=mainMsgs>0?`进行中 · 约${Math.floor(mainMsgs/2)}轮`:'进行中的对话';
const mainRow=mainSid?`
            <div class="cmh-arch-item main-sess">
              <div class="cmh-arch-top">
                <div class="cmh-arch-name">当前主对话</div>
                <div class="cmh-arch-time">${mainHint}</div>
              </div>
              <div class="cmh-arch-ops">
                <a class="cmh-jump-link" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener">${ico('link')}<span>跳转</span></a>
                <button type="button" class="cmh-jump-link secondary" data-arch-pv-main="${escHtml(id)}" title="预览当前主对话内容">${ico('eye')}<span>预览</span></button>
                <button type="button" class="cmh-jump-link secondary" data-arch-exp-main="${escHtml(id)}" ${jobBusy?'disabled':''}>${ico('download')}<span>导出</span></button>
              </div>
            </div>
          `:'';
const archRows=cached.length
?cached.map((a,idx)=> {const tCnt=Number(a.__resolvedTotal||0);const rds=Math.floor(tCnt/2);const roundsHint=tCnt>=1000
?` · <span style="color:#B85265;font-weight:700;">${rds}轮</span>`
:tCnt>0
?` · 约${rds}轮`
:'';
return`
                  <div class="cmh-arch-item">
                    <div class="cmh-arch-top">
                      <div class="cmh-arch-name" title="${escHtml(getArchiveDisplayTitle(a,idx))}">${escHtml(getArchiveDisplayTitle(a,idx))}</div>
                      <div class="cmh-arch-time">${escHtml(formatDateTimeShort(a?.createdAt||a?.updatedAt||''))}${roundsHint}</div>
                    </div>
                    <div class="cmh-arch-ops">
                      <button type="button" class="cmh-jump-link" data-arch-load-role="${escHtml(id)}" data-arch-load-idx="${idx}" ${jobBusy?'disabled':''} title="调用官方接口载入该存档为当前对话并直接打开">${ico('link')}<span>载入</span></button>
                      <button type="button" class="cmh-jump-link secondary" data-arch-pv-role="${escHtml(id)}" data-arch-pv-idx="${idx}" title="打开阅读模式查看该存档，不导入、不覆盖当前对话">${ico('eye')}<span>预览</span></button>
                      <button type="button" class="cmh-jump-link secondary" data-arch-exp-role="${escHtml(id)}" data-arch-exp-idx="${idx}" ${jobBusy?'disabled':''}>${ico('download')}<span>导出</span></button>
                      <button type="button" class="cmh-jump-link secondary" data-arch-rename-role="${escHtml(id)}" data-arch-rename-idx="${idx}" ${jobBusy?'disabled':''}>${ico('edit')}<span>改名</span></button>
                      <button type="button" class="cmh-jump-link danger-soft" data-arch-del-role="${escHtml(id)}" data-arch-del-idx="${idx}" ${jobBusy?'disabled':''} style="margin-left:auto;">${ico('trash')}<span>删除</span></button>
                    </div>
                  </div>
                `;
}).join('')
:`<div style="font-size:11px;color:#96908E;padding:4px 2px;">该角色暂无历史存档（如需查看或导出正在进行的主对话，请前往「当前对话」）</div>`;expandedHtml=`<div class="cmh-arch-list">${mainRow}${archRows}</div>`;}
}
return`
        <div class="cmh-card ${isChattingNow?'is-chatting-now':''}" data-arch-card-id="${escHtml(id)}">
          ${avatarHtml}
          <div class="cmh-card-body">
            <div class="cmh-card-top">
              <div style="display:flex;align-items:center;gap:5px;min-width:0;flex:1;">
                <a class="cmh-name" href="${escHtml(getSessionUrl(r))}" target="_blank" rel="noopener" title="${escHtml(getRoleTitleTooltip(r))}">${escHtml(displayName)}</a>
                ${isChattingNow?'<span class="cmh-pill active" style="background:var(--salt-grad);color:#fff;flex:0 0 auto;">当前在聊</span>':''}
              </div>
              <div style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                ${getUnifiedCardStateBadgeHtml(r,false)}
                ${badge}
              </div>
            </div>
            <div class="cmh-meta">
              <span>✍️ ${escHtml(getAuthorDisplayName(r.authorId,r.authorName))}</span>
              ${r.authorId?`<button type="button" class="cmh-uid-btn" data-jump-uid="${escHtml(r.authorId)}" title="点击打开 UID 操作菜单：${escHtml(r.authorId)}">UID:${escHtml(r.authorId.slice(0,6))}</button>`:''}
              ${remark?`<span class="cmh-pill vis-private" title="平台原名：${escHtml(r.name)}">已备注</span>`:''}
            </div>
            ${statsBanner}
            <div class="cmh-card-footer">
              <button type="button" class="cmh-jump-link" data-arch-toggle="${escHtml(id)}" ${isLoading?'disabled':''}>${ico('archive')}<span>${isExpanded?'收起存档':'查看存档'}</span></button>
              <button type="button" class="cmh-jump-link secondary" data-arch-stats="${escHtml(id)}" ${statsBusy||jobBusy||state.statsBatchScanning?'disabled':''}>${ico('clock')}<span>${stats?'重算轮数':'统计轮数'}</span></button>
              ${(isRemoved||remark)?`<button type="button" class="cmh-jump-link secondary" data-edit-remark="${escHtml(id)}" title="为已下架/已删除角色设置自定义备注，全页面同步显示">${ico('edit')}<span>改备注</span></button>`:''}
              <button type="button" class="cmh-jump-link secondary" data-arch-refresh="${escHtml(id)}" ${isLoading?'disabled':''} style="margin-left:auto;">${ico('refresh')}<span>刷新</span></button>
            </div>
            ${expandedHtml}
          </div>
        </div>
      `;
}).join('');listEl.querySelectorAll('[data-jump-uid]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();openAuthorUidModal(btn.dataset.jumpUid);};});listEl.querySelectorAll('[data-edit-remark]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();const role=state.roles.find((x)=>x.id===btn.dataset.editRemark);if(role)void editRoleRemark(role);};});
listEl.querySelectorAll('[data-arch-toggle]').forEach((btn)=> {btn.onclick=()=> {const role=state.roles.find((x)=>x.id===btn.dataset.archToggle);if(role)void loadArchivesForSingleRole(role,false);};});listEl.querySelectorAll('[data-arch-stats]').forEach((btn)=> {btn.onclick=()=> {const role=state.roles.find((x)=>x.id===btn.dataset.archStats);
if(role)void computeRoleCrossArchiveStats(role);};});listEl.querySelectorAll('[data-arch-refresh]').forEach((btn)=> {btn.onclick=()=> {const role=state.roles.find((x)=>x.id===btn.dataset.archRefresh);if(role)void loadArchivesForSingleRole(role,true);};});listEl.querySelectorAll('[data-arch-load-role]').forEach((btn)=> {btn.onclick=()=> {
const role=state.roles.find((x)=>x.id===btn.dataset.archLoadRole);const idx=Number(btn.dataset.archLoadIdx);if(role)void loadArchiveAndOpen(role,idx);};});listEl.querySelectorAll('[data-arch-pv-main]').forEach((btn)=> {btn.onclick=()=> {const role=state.roles.find((x)=>x.id===btn.dataset.archPvMain);if(role)void openArchivePreviewModal(role,null,-1);};});
listEl.querySelectorAll('[data-arch-exp-main]').forEach((btn)=> {btn.onclick=()=> {const role=state.roles.find((x)=>x.id===btn.dataset.archExpMain);if(role)openArchiveExportChoiceModal(role,null,-1);};});listEl.querySelectorAll('[data-arch-pv-role]').forEach((btn)=> {btn.onclick=()=> {const role=state.roles.find((x)=>x.id===btn.dataset.archPvRole);
const idx=Number(btn.dataset.archPvIdx);const archList=state.archiveMap.get(btn.dataset.archPvRole);if(role&&Array.isArray(archList)&&archList[idx]){void openArchivePreviewModal(role,archList[idx],idx);}
};});listEl.querySelectorAll('[data-arch-exp-role]').forEach((btn)=> {btn.onclick=()=> {const role=state.roles.find((x)=>x.id===btn.dataset.archExpRole);const idx=Number(btn.dataset.archExpIdx);const archList=state.archiveMap.get(btn.dataset.archExpRole);if(role&&Array.isArray(archList)&&archList[idx]){openArchiveExportChoiceModal(role,archList[idx],idx);}
};});listEl.querySelectorAll('[data-arch-rename-role]').forEach((btn)=> {btn.onclick=()=> {const role=state.roles.find((x)=>x.id===btn.dataset.archRenameRole);const idx=Number(btn.dataset.archRenameIdx);if(role)void renameArchiveFromView(role,idx);};});listEl.querySelectorAll('[data-arch-del-role]').forEach((btn)=> {btn.onclick=()=> {
const role=state.roles.find((x)=>x.id===btn.dataset.archDelRole);const idx=Number(btn.dataset.archDelIdx);if(role)void deleteArchiveFromView(role,idx);};});}
function renderFollowView(){if(state.followListLoading&& !state.followAuthors.length){listEl.innerHTML=`<div class="cmh-empty">正在读取关注作者列表，请稍候...</div>`;return;}
const authors=getSortedFollowAuthorsForView();if(!authors.length){const hasSearch=Boolean(String(state.followSearchQuery||'').trim());listEl.innerHTML=hasSearch
?`<div class="cmh-empty">未找到匹配的关注作者或角色。<br>如果是未关注的作者 UID，请直接点击上方「查UID」拉取作品。</div>`
:`<div class="cmh-empty">暂无关注作者记录。<br>点击上方刷新按钮同步 Mufy 关注列表，或直接输入作者 UID 点击「查UID」。</div>`;return;}
const nowMs=Date.now();const renderFollowRoleCardHtml=(c,uid)=> {const checked=state.followSelectedCardIds.has(c.id);const cName=getRoleDisplayName(c);const isNewFlash=(state.newRoleBadges.get(c.id)||0)>nowMs;const visCls=c.visibility==='仅链接'?'vis-link':(c.visibility==='私密'?'vis-private':'vis-public');const visTxt=c.visibility&&c.visibility!=='未知'?c.visibility:'公开';
const chatBadge=c.hasChatHistory
?'<span class="cmh-pill chatted">已聊</span>'
:'<span class="cmh-pill unchatted">未聊</span>';const roleAvatarHtml=c.avatarUrl
?`<img class="cmh-avatar" src="${escHtml(c.avatarUrl)}" loading="lazy" alt="">`
:`<div class="cmh-avatar-ph">${escHtml((cName||'?').slice(0,1))}</div>`;const tags=(c.tags|| []).slice(0,6);const moreTags=(c.tags|| []).length>6?`<span class="cmh-pill unknown">+${c.tags.length-6}</span>`:'';
return`
        <div class="cmh-fw-role ${checked?'checked':''}" data-fw-role="${escHtml(c.id)}">
          <input type="checkbox" class="cmh-chk" data-fw-chk="${escHtml(c.id)}" ${checked?'checked':''}>
          ${roleAvatarHtml}
          <div class="cmh-card-body">
            <div class="cmh-card-top">
              <div class="cmh-name-wrap">
                <a class="cmh-name" href="${escHtml(getSessionUrl(c))}" target="_blank" rel="noopener" title="${escHtml(getRoleTitleTooltip(c))}">${escHtml(cName)}</a>
                ${isNewFlash?'<span class="cmh-new-badge">NEW</span>':''}
              </div>
              <div style="display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;">
                <span class="cmh-pill ${visCls}">${escHtml(visTxt)}</span>
                ${chatBadge}
                <button type="button" class="cmh-star ${c.isFav?'fav':''}" data-fw-star="${escHtml(c.id)}" data-fw-star-au="${escHtml(uid)}" title="${c.isFav?'点击取消收藏':'点击静默收藏（不加夹）'}">${c.isFav?'★':'☆'}</button>
              </div>
            </div>
            ${tags.length?`
              <div class="cmh-tags">
                ${tags.map((t)=>`<button type="button" class="cmh-tag" data-fw-tag="${escHtml(t)}" title="点击按标签筛选">#${escHtml(t)}</button>`).join('')}${moreTags}
              </div>
            `:''}
            <div class="cmh-card-footer" style="justify-content:space-between;">
              <a class="cmh-jump-link" href="${escHtml(getSessionUrl(c))}" target="_blank" rel="noopener">${ico('link')}<span>查看角色</span></a>
              <button type="button" class="cmh-jump-link secondary" data-fw-hi="${escHtml(c.id)}" data-fw-hi-au="${escHtml(uid)}" ${state.followGreetRunning?'disabled':''} title="使用 MUMU-1.5 静默发送当前招呼语">${ico('send')}<span>Hi</span></button>
            </div>
          </div>
        </div>
      `;
};const cardsHtml=authors.map((a)=> {const uid=a.userId;const dispName=getAuthorDisplayName(uid,a.username);const isPinned=state.followPinnedIds.has(uid);const isOpen=state.followExpandedIds.has(uid);const isRefreshing=state.followRefreshingIds.has(uid);const unreadNewIds=state.followNewIdsMap.get(uid)|| [];const hasNew=unreadNewIds.length>0;
const worksLoaded=state.followCardsMap.has(uid);const works=state.followCardsMap.get(uid)|| [];const linkOnlyWorks=getFollowAuthorLinkOnlyCards(uid);const isLinkOnlyOpen=state.followLinkOnlyExpandedIds.has(uid);const profileUrl=getAuthorProfileUrl(uid);const avatarHtml=a.avatarUrl
?`<img class="cmh-fw-avatar" src="${escHtml(a.avatarUrl)}" loading="lazy" alt="">`
:`<div class="cmh-fw-avatar-ph">${escHtml((dispName||'?').slice(0,1))}</div>`;const countText=isRefreshing
?'刷新中...'
:(worksLoaded?`${works.length} 公开`:'点展开读取');let worksHtml='';if(isOpen){let innerParts=[];if(isRefreshing&& !works.length){innerParts.push('<div class="cmh-empty" style="padding:12px 8px;">正在拉取该作者公开作品...</div>');}else if(!works.length&& !linkOnlyWorks.length){innerParts.push('<div class="cmh-empty" style="padding:12px 8px;">该作者暂无公开角色卡。</div>');}else{if(works.length){
const newOrderSet=state.followSessionNewOrderMap.get(uid)||new Set();const unreadSet=new Set(unreadNewIds);const sortedWorks=[...works].sort((x,y)=> {const nx=(newOrderSet.has(x.id)||unreadSet.has(x.id))?1:0;const ny=(newOrderSet.has(y.id)||unreadSet.has(y.id))?1:0;return ny-nx;});innerParts.push(sortedWorks.map((c)=>renderFollowRoleCardHtml(c,uid)).join(''));}else{
innerParts.push('<div class="cmh-empty" style="padding:8px;">该作者暂无公开角色卡</div>');}
if(linkOnlyWorks.length){
innerParts.push(`
              <div class="cmh-fw-linkonly-box">
                <button type="button" class="cmh-fw-linkonly-toggle" data-fw-toggle-linkonly="${escHtml(uid)}">
                  <span>${isLinkOnlyOpen?'▾':'▸'} 仅链接角色 (${linkOnlyWorks.length} 张)</span>
                  <span style="font-size:9.5px;color:#8D93BD;font-weight:600;">${isLinkOnlyOpen?'收起':'展开查看'}</span>
                </button>
                ${isLinkOnlyOpen?`<div class="cmh-fw-linkonly-list">${linkOnlyWorks.map((lc)=>renderFollowRoleCardHtml(lc,uid)).join('')}</div>`:''}
              </div>
            `);
}
}
worksHtml=`<div class="cmh-fw-works-wrap"><div class="cmh-fw-works-box">${innerParts.join('')}</div></div>`;}
return`
        <div class="cmh-fw-card ${isOpen?'is-open':''} ${hasNew?'has-new':''}" data-fw-au="${escHtml(uid)}">
          ${hasNew?`<span class="cmh-fw-new-corner">NEW${unreadNewIds.length>1?` +${unreadNewIds.length}`:''}</span>`:''}
          <div class="cmh-fw-head">
            <div class="cmh-fw-top">
              ${avatarHtml}
              <div class="cmh-fw-info">
                <div class="cmh-fw-name-row">
                  <span class="cmh-fw-name" title="${escHtml(dispName)}">${escHtml(dispName)}</span>
                  ${(!a.isManualLookup&&isPinned)?'<span class="cmh-fw-pin-tag">置顶</span>':''}
                  ${a.isManualLookup?`<span class="cmh-pill vis-link">查询</span><button type="button" class="cmh-uid-btn" data-fw-close-manual="${escHtml(uid)}" title="关闭临时查询结果" style="padding:0 5px;">× 关闭</button>`:''}
                </div>
                <div class="cmh-fw-uid-row">
                  <button type="button" class="cmh-uid-btn" data-fw-copy-uid="${escHtml(uid)}" title="点击复制完整 UID：${escHtml(uid)}">UID: ${escHtml(uid.slice(0,8))}</button>
                  ${shouldShowAuthorRemarkBtn(uid,a.username)?`<button type="button" class="cmh-uid-btn" data-fw-remark="${escHtml(uid)}" title="设置该作者全局备注或投稿原名">${ico('edit')}<span>改备注</span></button>`:''}
                </div>
              </div>
              <div class="cmh-fw-right">
                <span class="cmh-fw-count">${escHtml(countText)}</span>
                <button type="button" class="cmh-fw-btn fav-act" data-fw-fav="${escHtml(uid)}" ${isRefreshing||state.orgBusy?'disabled':''}>${ico('star')}<span>一键收藏</span></button>
              </div>
            </div>
            <div class="cmh-fw-ops">
              <button type="button" class="cmh-fw-btn expand ${isOpen?'is-open':''}" data-fw-expand="${escHtml(uid)}">${ico('spark')}<span>${isOpen?'收起作品':'展开作品'}</span></button>
              ${a.isManualLookup
?`<button type="button" class="cmh-fw-btn fav-act" data-fw-follow="${escHtml(uid)}" title="关注该作者并加入关注列表">${ico('plus')}<span>关注</span></button>`
:`<button type="button" class="cmh-fw-btn ${isPinned?'is-pinned':''}" data-fw-pin="${escHtml(uid)}">${ico('pin')}<span>${isPinned?'已置顶':'置顶'}</span></button>`
}
              <button type="button" class="cmh-fw-btn" data-fw-refresh="${escHtml(uid)}" ${isRefreshing||state.followBatchRefreshing?'disabled':''}>${ico('refresh')}<span>${isRefreshing?'刷新中':'刷新'}</span></button>
              ${profileUrl?`<a class="cmh-fw-btn" href="${escHtml(profileUrl)}" target="_blank" rel="noopener" style="margin-left:auto;">${ico('link')}<span>主页</span></a>`:''}
            </div>
          </div>
          ${worksHtml}
        </div>
      `;
}).join('');listEl.innerHTML=cardsHtml;const authorById=new Map(authors.map((a)=> [a.userId,a]));listEl.querySelectorAll('[data-fw-expand]').forEach((btn)=> {btn.onclick=()=>toggleFollowAuthorExpand(btn.dataset.fwExpand);});listEl.querySelectorAll('[data-fw-toggle-linkonly]').forEach((btn)=> {btn.onclick=()=> {const uid=btn.dataset.fwToggleLinkonly;
pinListAnchor('data-fw-au',uid,false);if(state.followLinkOnlyExpandedIds.has(uid))state.followLinkOnlyExpandedIds.delete(uid);else state.followLinkOnlyExpandedIds.add(uid);renderAll();};});listEl.querySelectorAll('[data-fw-pin]').forEach((btn)=> {btn.onclick=()=>toggleFollowAuthorPin(btn.dataset.fwPin);});listEl.querySelectorAll('[data-fw-follow]').forEach((btn)=> {
btn.onclick=()=> {const a=authorById.get(btn.dataset.fwFollow);if(a)void followAuthorFromFollowView(a,btn);};});listEl.querySelectorAll('[data-fw-close-manual]').forEach((btn)=> {btn.onclick=()=> {const uid=btn.dataset.fwCloseManual;clearManualFollowLookups(uid);if(extractAuthorUidFromInput(state.followSearchQuery)===uid||state.followSearchQuery.trim()===uid){
state.followSearchQuery='';}
renderAll();};});listEl.querySelectorAll('[data-fw-refresh]').forEach((btn)=> {btn.onclick=()=> {const a=authorById.get(btn.dataset.fwRefresh);if(a){pinListAnchor('data-fw-au',a.userId,true);void refreshFollowAuthorCards(a,{silent:false});}
};});listEl.querySelectorAll('[data-fw-fav]').forEach((btn)=> {btn.onclick=()=> {const a=authorById.get(btn.dataset.fwFav);if(a)void openFollowAuthorFavModal(a);};});listEl.querySelectorAll('[data-fw-copy-uid]').forEach((btn)=> {btn.onclick=()=> {const uid=btn.dataset.fwCopyUid;void copyToClipboard(uid).then((ok)=>showToast(ok?`已复制作者 UID：${uid}`:uid,ok?'ok':'warn'));};});
listEl.querySelectorAll('[data-fw-remark]').forEach((btn)=> {btn.onclick=()=> {const a=authorById.get(btn.dataset.fwRemark);if(a)editAuthorRemark(a.userId,a.username);};});listEl.querySelectorAll('[data-fw-chk]').forEach((cb)=> {cb.onchange=()=> {const cid=cb.dataset.fwChk;if(cb.checked)state.followSelectedCardIds.add(cid);else state.followSelectedCardIds.delete(cid);
cb.closest('.cmh-fw-role')?.classList.toggle('checked',cb.checked);renderControls();};});listEl.querySelectorAll('[data-fw-tag]').forEach((btn)=> {btn.onclick=()=> {state.followSearchQuery=toggleTagTokenInQuery(state.followSearchQuery,btn.dataset.fwTag);renderAll();};});listEl.querySelectorAll('[data-fw-star]').forEach((btn)=> {btn.onclick=async()=> {
const cid=btn.dataset.fwStar;const auId=btn.dataset.fwStarAu;const card=findFollowRoleCard(auId,cid);if(!card)return;const nextFav=!card.isFav;btn.disabled=true;try{await requestFollowCharacter(cid,nextFav);syncRoleFavoriteEverywhere(cid,nextFav);await saveCacheNow();showToast(nextFav?`已收藏「${getRoleDisplayName(card)}」`:`已取消收藏「${getRoleDisplayName(card)}」`,'ok');renderAll();
}catch(err){showToast(`${nextFav?'收藏':'取消收藏'}失败：${err?.message||err}`,'err');btn.disabled=false;}
};});listEl.querySelectorAll('[data-fw-hi]').forEach((btn)=> {btn.onclick=()=> {const cid=btn.dataset.fwHi;const auId=btn.dataset.fwHiAu;const card=findFollowRoleCard(auId,cid);if(card)void sendSingleFollowCardGreet(card,btn);};});}
const LIST_ANCHOR_ATTRS=[
'data-fw-au','data-arch-card-id','data-fm-row','data-mask-grp','data-mask-card','data-roles-author-toggle','data-page-author-toggle','data-card-id',];let lastListScrollScopeKey='';let explicitListAnchor=null;let recentAsyncAnchor=null;let anchorGuardRaf=0;let listUserInteracting=false;function getListScrollScopeKey(){switch(state.view){case'roles':
return`roles|${state.category}|${state.invalidSubFilter}|${state.rolesGroupByAuthor?1:0}|${String(state.searchQuery||'').trim()}`;case'page':
return`page|${state.pageOnlyUnfav?1:0}|${state.pageGroupByAuthor?1:0}|${String(state.pageSearchQuery||'').trim()}`;case'organize':
return`organize|${state.orgSubTab}`;case'chat':
return`chat|${state.chatScopeFilter}|${state.chatStatusFilter}|${state.chatSortMode}|${String(state.chatSearchQuery||'').trim()}`;case'archives':
return`archives|${state.archiveFilterMode}|${state.archiveSortMode}|${String(state.archiveSearchQuery||'').trim()}`;case'follow':
return`follow|${String(state.followSearchQuery||'').trim()}`;case'masks':
return`masks|${String(state.maskSearchQuery||'').trim()}`;default:
return String(state.view||'home');}
}
function findListAnchorElement(container,attr,val){if(!container|| !attr||val==null)return null;const targetVal=String(val);const nodes=container.querySelectorAll(`[${attr}]`);for(let i=0;i<nodes.length;i++ ){if(nodes[i].getAttribute(attr)===targetVal){return nodes[i].closest('.cmh-author-box, .cmh-fw-card, .cmh-fm-row, .cmh-mask-group, .cmh-mask-card, .cmh-card')||nodes[i];}
}
return null;}
function pinListAnchor(attr,val,trackAsync=false){if(!listEl|| !attr||val==null)return;const scopeKey=getListScrollScopeKey();const box=findListAnchorElement(listEl,attr,val);const listRect=listEl.getBoundingClientRect();const offsetTop=box?(box.getBoundingClientRect().top-listRect.top):8;explicitListAnchor={scopeKey,attr,val:String(val),offsetTop,ts:Date.now()};
if(trackAsync){recentAsyncAnchor={scopeKey,attr,val:String(val),expiresAt:Date.now()+8000};}else if(recentAsyncAnchor&&recentAsyncAnchor.attr===attr&&recentAsyncAnchor.val!==String(val)){recentAsyncAnchor=null;}
}
function captureListViewportAnchor(scopeKey){if(!listEl)return null;const listRect=listEl.getBoundingClientRect();const fallbackScrollTop=listEl.scrollTop;if(explicitListAnchor&&explicitListAnchor.scopeKey===scopeKey&& (Date.now()-explicitListAnchor.ts)<2500){const picked={attr:explicitListAnchor.attr,val:explicitListAnchor.val,offsetTop:explicitListAnchor.offsetTop,
fallbackScrollTop,isExplicit:true,};explicitListAnchor=null;return picked;}
explicitListAnchor=null;if(recentAsyncAnchor&&recentAsyncAnchor.scopeKey===scopeKey&&Date.now()<recentAsyncAnchor.expiresAt){const box=findListAnchorElement(listEl,recentAsyncAnchor.attr,recentAsyncAnchor.val);if(box){const br=box.getBoundingClientRect();if(br.bottom>listRect.top+4&&br.top<listRect.bottom-4){return{attr:recentAsyncAnchor.attr,val:recentAsyncAnchor.val,
offsetTop:br.top-listRect.top,fallbackScrollTop,isExplicit:true,};}
}
}
const sel=LIST_ANCHOR_ATTRS.map((a)=>`[${a}]`).join(',');const candidates=listEl.querySelectorAll(sel);for(let i=0;i<candidates.length;i++ ){const el=candidates[i];const box=el.closest('.cmh-author-box, .cmh-fw-card, .cmh-fm-row, .cmh-mask-group, .cmh-mask-card, .cmh-card')||el;const br=box.getBoundingClientRect();if(br.height<=0)continue;if(br.bottom>listRect.top+4){
for(const a of LIST_ANCHOR_ATTRS){const v=el.getAttribute(a);if(v!=null&&v!==''){return{attr:a,val:v,offsetTop:br.top-listRect.top,fallbackScrollTop,isExplicit:false,};}
}
}
}
return{attr:'',val:'',offsetTop:0,fallbackScrollTop,isExplicit:false};}
function applyListViewportAnchor(snap){if(!listEl|| !snap)return;if(anchorGuardRaf){cancelAnimationFrame(anchorGuardRaf);anchorGuardRaf=0;}
const doApply=()=> {if(!listEl)return;if(snap.attr&&snap.val){const box=findListAnchorElement(listEl,snap.attr,snap.val);if(box){const listRect=listEl.getBoundingClientRect();const curDelta=box.getBoundingClientRect().top-listRect.top;const maxVisibleOffset=Math.max(8,listEl.clientHeight-84);const desiredOffset=snap.isExplicit
?Math.max(6,Math.min(maxVisibleOffset,snap.offsetTop))
:snap.offsetTop;const nextTop=Math.max(0,listEl.scrollTop+(curDelta-desiredOffset));listEl.scrollTop=nextTop;return;}
}
if(Number.isFinite(snap.fallbackScrollTop)){listEl.scrollTop=Math.max(0,snap.fallbackScrollTop);}
};listUserInteracting=false;doApply();anchorGuardRaf=requestAnimationFrame(()=> {anchorGuardRaf=0;if(!listUserInteracting)doApply();});}
function renderMainList(){if(!listEl)return;const scopeKey=getListScrollScopeKey();const isSameScope=scopeKey===lastListScrollScopeKey;const scrollSnap=isSameScope?captureListViewportAnchor(scopeKey):null;lastListScrollScopeKey=scopeKey;if(!isSameScope){explicitListAnchor=null;recentAsyncAnchor=null;}
renderMainListInner();if(isSameScope&&scrollSnap){applyListViewportAnchor(scrollSnap);}else if(!isSameScope){if(anchorGuardRaf){cancelAnimationFrame(anchorGuardRaf);anchorGuardRaf=0;}
listEl.scrollTop=0;}
}
function renderMainListInner(){if(state.view==='ledger'){attachCostLedgerHost();return;}
listEl.classList.toggle('is-home',state.view==='home');if(state.view==='home'){renderHomeView();return;}
if(state.view==='accounts'){renderAccountsView();return;}
if(state.view==='masks'){renderMasksView();return;}
if(state.view==='follow'){renderFollowView();return;}
if(state.view==='organize'){renderOrganizeView();return;}
if(state.view==='chat'){renderChatView();return;}
if(state.view==='archives'){renderArchivesView();return;}
if(state.view==='page'){const items=getVisiblePageRoles();if(!items.length){listEl.innerHTML=state.pageRoles.length&&state.pageOnlyUnfav
?`<div class="cmh-empty">当前页捕获的 ${state.pageRoles.length} 张角色卡均已收藏。<br>关闭「只看未收藏」可查看全部。</div>`
:`<div class="cmh-empty">当前页面尚未捕获到角色卡。<br>在发现页、搜索页或作者主页浏览/滚动时会自动捕获，<br>也可点击上方「扫描当前页角色」主动获取。<div style="margin-top:12px;"><button type="button" class="cmh-btn" id="btn-page-reload-capture">${ico('refresh')}<span>刷新当前网页以重新捕获</span></button></div></div>`;listEl.querySelector('#btn-page-reload-capture')?.addEventListener('click',()=> {
addDiagLog('info','用户手动触发刷新网页重新捕获',W.location.href);W.location.reload();});return;}
if(state.pageGroupByAuthor){const{sorted,autoOpenAll}=getPageAuthorGroups(items);listEl.innerHTML=sorted.map((g)=> {const isOpen=g.isOpen;const bodyHtml=isOpen
?g.rows.map((r)=>renderCardHtml(r,{showCheck:true,checked:state.selectedPageIds.has(r.id),isPageItem:true,hideAuthorMeta:true,})).join('')
:'';return renderAuthorGroupCardHtml({group:g,isOpen,toggleAttr:'data-page-author-toggle',actionAttr:'data-page-author-action',actionNameAttr:'data-page-author-name',disabled:state.pageBusy||state.orgBusy,bodyHtml,});}).join('');listEl.querySelectorAll('[data-page-author-toggle]').forEach((bar)=> {bar.onclick=(e)=> {
if(e.target.closest('a, [data-page-author-action], [data-group-author-remark], [data-jump-uid]'))return;const k=bar.dataset.pageAuthorToggle;pinListAnchor('data-page-author-toggle',k,false);if(autoOpenAll){if(state.pageClosedAuthors.has(k))state.pageClosedAuthors.delete(k);else state.pageClosedAuthors.add(k);}else{const wasOpen=state.pageOpenAuthors.has(k);
state.pageOpenAuthors.clear();if(!wasOpen)state.pageOpenAuthors.add(k);}
renderControls();renderMainList();};});listEl.querySelectorAll('[data-group-author-remark]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();editAuthorRemark(btn.dataset.groupAuthorRemark,btn.dataset.groupAuthorRaw||'');};});listEl.querySelectorAll('[data-page-author-action]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();
const gKey=btn.dataset.pageAuthorAction;const gName=btn.dataset.pageAuthorName;const gObj=sorted.find((x)=>x.key===gKey);if(gObj)void openPageAuthorFolderModal(gKey,gName,gObj.rows);};});bindListEvents(true);return;}
listEl.innerHTML=items.map((r)=>renderCardHtml(r,{showCheck:true,checked:state.selectedPageIds.has(r.id),isPageItem:true,})).join('');bindListEvents(true);return;}
const filtered=getFilteredRoles();if(!filtered.length){listEl.innerHTML=state.roles.length
?`<div class="cmh-empty">当前筛选条件下没有匹配的角色卡。</div>`
:`<div class="cmh-empty">还没有扫描数据。<br>点击上方「🔍 扫描全部角色」开始检测链接状态与加载标签。</div>`;return;}
const showCheck=state.view==='roles'&&state.category==='fav-unchatted';if(state.view==='roles'&&state.rolesGroupByAuthor&&state.category!=='invalid'){let hiddenInvalidCount=0;const groups=new Map();const unattributedRows=[];for(const r of filtered){if(isRoleInvalid(r)||isRoleRemovedOrDeleted(r)){hiddenInvalidCount++ ;continue;}
const key=pageAuthorKey(r);if(key==='unknown'){unattributedRows.push(r);continue;}
if(!groups.has(key)){groups.set(key,{key,authorId:r.authorId||'',authorName:r.authorName|| (r.authorId?'未命名作者':'未知作者'),isUnattributed:false,rows:[],});}
const g=groups.get(key);if(r.authorName&& (g.authorName==='未命名作者'||g.authorName==='未知作者')){g.authorName=r.authorName;}
g.rows.push(r);}
const sorted=[...groups.values()].sort((a,b)=> {if(b.rows.length!==a.rows.length)return b.rows.length-a.rows.length;return getAuthorDisplayName(a.authorId,a.authorName).localeCompare(getAuthorDisplayName(b.authorId,b.authorName),'zh-CN');});if(unattributedRows.length){sorted.push({key:'__unknown_valid__',authorId:'',authorName:'未识别作者',isUnattributed:true,rows:unattributedRows,
});}
const hiddenNoticeHtml=hiddenInvalidCount>0?`
        <div class="cmh-roles-hidden-inv-bar">
          <span>已隐藏 <b>${hiddenInvalidCount}</b> 张失效卡，请至「已经失效」查看</span>
          <button type="button" class="cmh-jump-link" id="roles-go-invalid"><span>已经失效</span>${ico('arrowRight')}</button>
        </div>
      `:'';const groupsHtml=sorted.length
?sorted.map((g)=> {const isOpen=state.rolesOpenAuthors.has(g.key);const bodyHtml=isOpen
?g.rows.map((r)=>renderCardHtml(r,{showCheck,checked:state.selectedRoleIds.has(r.id),isPageItem:false,hideAuthorMeta:true,})).join('')
:'';return renderAuthorGroupCardHtml({group:g,isOpen,toggleAttr:'data-roles-author-toggle',actionAttr:'data-roles-author-action',actionNameAttr:'data-roles-author-name',disabled:state.orgBusy||state.scanning,bodyHtml,});}).join('')
:`<div class="cmh-empty">当前筛选条件下没有可按作者分组的有效角色卡。</div>`;listEl.innerHTML=hiddenNoticeHtml+groupsHtml;listEl.querySelector('#roles-go-invalid')?.addEventListener('click',()=> {state.category='invalid';renderControls();renderMainList();});listEl.querySelectorAll('[data-roles-author-toggle]').forEach((bar)=> {bar.onclick=(e)=> {
if(e.target.closest('a, [data-jump-uid], [data-roles-author-action], [data-group-author-remark]'))return;const k=bar.dataset.rolesAuthorToggle;pinListAnchor('data-roles-author-toggle',k,false);const wasOpen=state.rolesOpenAuthors.has(k);state.rolesOpenAuthors.clear();if(!wasOpen)state.rolesOpenAuthors.add(k);renderMainList();};});
listEl.querySelectorAll('[data-group-author-remark]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();editAuthorRemark(btn.dataset.groupAuthorRemark,btn.dataset.groupAuthorRaw||'');};});listEl.querySelectorAll('[data-roles-author-action]').forEach((btn)=> {btn.onclick=(e)=> {e.stopPropagation();const gKey=btn.dataset.rolesAuthorAction;
const gName=btn.dataset.rolesAuthorName;const gObj=sorted.find((x)=>x.key===gKey);if(gObj)void openPageAuthorFolderModal(gKey,gName,gObj.rows,{source:'roles'});};});bindListEvents(false);return;}
const isAllCat=state.category==='all';const limit=isAllCat?Math.max(200,Number(state.rolesAllRenderLimit)||200):filtered.length;const sliced=filtered.slice(0,limit);const remain=filtered.length-sliced.length;listEl.innerHTML=sliced.map((r)=>renderCardHtml(r,{showCheck,checked:state.selectedRoleIds.has(r.id),isPageItem:false,})).join('')+(remain>0
?`<div class="cmh-load-more-bar">
          <button type="button" class="cmh-btn" id="btn-roles-load-more">加载更多（剩余 ${remain} 条）</button>
          <button type="button" class="cmh-btn" id="btn-roles-load-all">显示全部 (${filtered.length})</button>
        </div>`
:'');listEl.querySelector('#btn-roles-load-more')?.addEventListener('click',()=> {state.rolesAllRenderLimit=limit+200;renderMainList();});listEl.querySelector('#btn-roles-load-all')?.addEventListener('click',()=> {state.rolesAllRenderLimit=filtered.length;renderMainList();});bindListEvents(false);}
function bindListEvents(isPageTab){listEl.querySelectorAll('[data-chk-id]').forEach((cb)=> {cb.onchange=()=> {const id=cb.dataset.chkId;const set=isPageTab?state.selectedPageIds:state.selectedRoleIds;if(cb.checked)set.add(id);else set.delete(id);cb.closest('.cmh-card')?.classList.toggle('checked',cb.checked);renderControls();};});
listEl.querySelectorAll('[data-toggle-fav]').forEach((btn)=> {btn.onclick=()=> {const id=btn.dataset.toggleFav;const list=isPageTab?state.pageRoles:state.roles;const role=list.find((r)=>r.id===id);if(role)void handleToggleRoleFavorite(role,btn);};});listEl.querySelectorAll('[data-jump-uid]').forEach((uidBtn)=> {uidBtn.onclick=(e)=> {e.stopPropagation();
openAuthorUidModal(uidBtn.dataset.jumpUid,uidBtn.dataset.authorRaw||'');};});listEl.querySelectorAll('[data-click-tag]').forEach((tagBtn)=> {tagBtn.onclick=()=> {const tag=tagBtn.dataset.clickTag;if(state.view==='page'){state.pageSearchQuery=toggleTagTokenInQuery(state.pageSearchQuery,tag);}else{state.searchQuery=toggleTagTokenInQuery(state.searchQuery,tag);}
renderControls();renderMainList();};});listEl.querySelectorAll('[data-edit-remark]').forEach((rBtn)=> {rBtn.onclick=(e)=> {e.stopPropagation();const id=rBtn.dataset.editRemark;const list=isPageTab?state.pageRoles:state.roles;const role=list.find((r)=>r.id===id);if(role)void editRoleRemark(role);};});listEl.querySelectorAll('[data-quick-folder]').forEach((fBtn)=> {
fBtn.onclick=(e)=> {e.stopPropagation();const id=fBtn.dataset.quickFolder;const list=isPageTab?state.pageRoles:state.roles;const role=list.find((r)=>r.id===id);if(role)void openQuickAddToFolderModal(role);};});}
function renderAll(){if(!uiReady)return;renderHeader();renderControls();renderMainList();setStatus(state.statusText,state.statusTone,true);setProgress(state.phaseText,state.progressPct,true);if(statusWrapEl&& !statusWrapEl.classList.contains('is-hidden')){if(hasActiveBackgroundTask()||progressFinishing){stopStatusBarCountdown(true);}else if(!statusFadeTimer){
scheduleStatusBarAutoFade(STATUS_FADE_MS);}
}
}
function bindDraggable(el,handle,onClickIfNotMoved){let dragging=false,moved=false;let sx=0,sy=0,initL=0,initT=0;handle.addEventListener('pointerdown',(e)=> {if(e.target.closest('button')&&handle!==el)return;dragging=true;moved=false;sx=e.clientX;sy=e.clientY;const rect=el.getBoundingClientRect();initL=rect.left;initT=rect.top;
try{handle.setPointerCapture(e.pointerId);}catch(_){}
});handle.addEventListener('pointermove',(e)=> {if(!dragging)return;const dx=e.clientX-sx;const dy=e.clientY-sy;if(!moved&&Math.abs(dx)<8&&Math.abs(dy)<8)return;moved=true;const maxL=Math.max(0,W.innerWidth-el.offsetWidth);const maxT=Math.max(0,W.innerHeight-Math.min(el.offsetHeight,60));const nl=Math.max(0,Math.min(maxL,initL+dx));const nt=Math.max(0,Math.min(maxT,initT+dy));
el.style.left=nl+'px';el.style.top=nt+'px';el.style.right='auto';el.style.bottom='auto';});const end=(e)=> {if(!dragging)return;dragging=false;try{handle.releasePointerCapture(e.pointerId);}catch(_){}
if(moved&&el===panel)savePanelRect(el);if(!moved&&typeof onClickIfNotMoved==='function')onClickIfNotMoved();};handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);}
const PANEL_RECT_KEY='cmh_panel_rect_v1';let panelSizePresetIdx=0;function savePanelRect(panelEl){try{const r=panelEl.getBoundingClientRect();if(r.width<200||r.height<200)return;W.localStorage.setItem(PANEL_RECT_KEY,JSON.stringify({w:Math.round(r.width),h:Math.round(r.height),l:Math.round(r.left),t:Math.round(r.top),}));}catch(_){}
}
function restorePanelRect(panelEl){try{const saved=JSON.parse(W.localStorage.getItem(PANEL_RECT_KEY)||'null');if(!saved|| !saved.w|| !saved.h)return;const maxW=Math.max(280,W.innerWidth-12);const maxH=Math.max(280,W.innerHeight-24);const w=Math.max(280,Math.min(maxW,Number(saved.w)));const h=Math.max(280,Math.min(maxH,Number(saved.h)));
const l=Math.max(6,Math.min(W.innerWidth-w-6,Number(saved.l)||10));const t=Math.max(8,Math.min(W.innerHeight-Math.min(h,80)-8,Number(saved.t)||40));panelEl.style.width=`${w}px`;panelEl.style.height=`${h}px`;panelEl.style.left=`${l}px`;panelEl.style.top=`${t}px`;panelEl.style.right='auto';panelEl.style.bottom='auto';}catch(_){}
}
function cyclePanelSizePreset(panelEl){panelSizePresetIdx=(panelSizePresetIdx+1)%3;const isMobile=W.innerWidth<=640;let w,h,l,t,label;if(panelSizePresetIdx===1){w=isMobile?Math.max(290,W.innerWidth-28):376;panelEl.style.width=`${w}px`;let minCompactH=576;if(state.view==='home'){const headerH=panelEl.querySelector('.cmh-header')?.offsetHeight||40;
const bannerEl=panelEl.querySelector('#cmh-update-banner');const bannerH=(bannerEl&& !bannerEl.hidden)?bannerEl.offsetHeight:0;const statusElWrap=panelEl.querySelector('#cmh-status-wrap');const statusH=(statusElWrap&& !statusElWrap.classList.contains('is-hidden'))?statusElWrap.offsetHeight:0;const homeWrapEl=listEl?.querySelector('.cmh-home-wrap');if(homeWrapEl){
const prevMinH=homeWrapEl.style.minHeight;homeWrapEl.style.minHeight='auto';const contentH=Math.ceil(homeWrapEl.scrollHeight);homeWrapEl.style.minHeight=prevMinH;minCompactH=Math.max(minCompactH,headerH+bannerH+statusH+contentH+6);}
}
h=Math.min(Math.max(minCompactH,Math.round(W.innerHeight*0.64)),W.innerHeight-24);l=Math.round((W.innerWidth-w)/2);t=Math.max(12,Math.round(W.innerHeight-h-16));label='已切换为紧凑小窗（可拖右下角自由调节）';}else if(panelSizePresetIdx===2){w=isMobile?W.innerWidth-12:Math.min(620,W.innerWidth-28);h=Math.round(W.innerHeight*0.88);l=Math.round((W.innerWidth-w)/2);
t=Math.max(8,Math.round(W.innerHeight*0.05));label='已切换为展开视图';}else{w=isMobile?W.innerWidth-20:Math.min(460,W.innerWidth-24);h=Math.min(740,Math.round(W.innerHeight*0.76));l=isMobile?10:Math.max(16,W.innerWidth-w-24);t=Math.max(12,Math.round(W.innerHeight*0.08));label='已恢复标准尺寸';}
panelEl.style.width=`${w}px`;panelEl.style.height=`${h}px`;panelEl.style.left=`${l}px`;panelEl.style.top=`${t}px`;panelEl.style.right='auto';panelEl.style.bottom='auto';savePanelRect(panelEl);showToast(label,'ok');}
function bindResize(panelEl,gripEl){let resizing=false,sx=0,sy=0,iw=0,ih=0,il=0,it=0;const startResize=(cx,cy)=> {resizing=true;sx=cx;sy=cy;const r=panelEl.getBoundingClientRect();iw=r.width;ih=r.height;il=r.left;it=r.top;panelEl.style.left=`${il}px`;panelEl.style.top=`${it}px`;panelEl.style.right='auto';panelEl.style.bottom='auto';};const moveResize=(cx,cy)=> {
if(!resizing)return;const maxW=Math.max(280,W.innerWidth-il-6);const maxH=Math.max(280,W.innerHeight-it-8);const nw=Math.max(280,Math.min(maxW,iw+(cx-sx)));const nh=Math.max(280,Math.min(maxH,ih+(cy-sy)));panelEl.style.width=`${nw}px`;panelEl.style.height=`${nh}px`;};const endResize=()=> {if(!resizing)return;resizing=false;savePanelRect(panelEl);};
gripEl.addEventListener('pointerdown',(e)=> {e.preventDefault();e.stopPropagation();startResize(e.clientX,e.clientY);try{gripEl.setPointerCapture(e.pointerId);}catch(_){}
});gripEl.addEventListener('pointermove',(e)=> {if(!resizing)return;e.preventDefault();moveResize(e.clientX,e.clientY);});gripEl.addEventListener('pointerup',(e)=> {try{gripEl.releasePointerCapture(e.pointerId);}catch(_){}
endResize();});gripEl.addEventListener('pointercancel',endResize);gripEl.addEventListener('touchstart',(e)=> {if(resizing|| !e.touches?.[0])return;e.preventDefault();startResize(e.touches[0].clientX,e.touches[0].clientY);},{passive:false});gripEl.addEventListener('touchmove',(e)=> {if(!resizing|| !e.touches?.[0])return;e.preventDefault();
moveResize(e.touches[0].clientX,e.touches[0].clientY);},{passive:false});gripEl.addEventListener('touchend',endResize);}
const SCROLL_DOCK_VIS_KEY='cmh_scroll_dock_vis_v1';const SCROLL_DOCK_POS_KEY='cmh_scroll_dock_pos_v1';let scrollClimbToken=0;function findActiveScrollContainer(){const vw=W.innerWidth||1000;const vh=W.innerHeight||800;const centerX=vw/2;let bestEl=null;let bestScore=-1;try{const nodes=document.querySelectorAll('main, section, article, div');
const limit=Math.min(nodes.length,1200);for(let i=0;i<limit;i++ ){const el=nodes[i];if(!el||el.id==='cmh-host')continue;if(el.scrollHeight<=el.clientHeight+28)continue;const rect=el.getBoundingClientRect();if(rect.width<180||rect.height<140)continue;if(rect.bottom<=0||rect.top>=vh||rect.right<=0||rect.left>=vw)continue;const st=W.getComputedStyle(el);const oy=st.overflowY;
if(oy!=='auto'&&oy!=='scroll'&&oy!=='overlay')continue;const area=rect.width*rect.height;const elCenterX=rect.left+rect.width/2;const centerBonus=Math.abs(elCenterX-centerX)<vw*0.25?1.6:0.7;const scrollBonus=Math.min(2.5,Math.log10(Math.max(10,el.scrollHeight-el.clientHeight)));const score=area*centerBonus*scrollBonus;if(score>bestScore){bestScore=score;bestEl=el;}
}
}catch(_){}
if(bestEl)return bestEl;return document.scrollingElement||document.documentElement||document.body;}
function isColumnReverseContainer(el){try{if(!el||el===document.documentElement||el===document.body)return false;return W.getComputedStyle(el).flexDirection==='column-reverse';}catch(_){return false;}
}
function scrollPageToEdge(direction='top',smooth=true){const el=findActiveScrollContainer();const behavior=smooth?'smooth':'auto';if(!el||el===document.documentElement||el===document.body||el===document.scrollingElement){const maxH=Math.max(document.documentElement.scrollHeight,document.body?.scrollHeight||0);W.scrollTo({top:direction==='top'?0:maxH,behavior});return el;}
const rev=isColumnReverseContainer(el);const maxOffset=Math.max(0,el.scrollHeight-el.clientHeight);let targetTop=0;if(direction==='top'){targetTop=rev?-maxOffset:0;}else{targetTop=rev?0:maxOffset;}
try{el.scrollTo({top:targetTop,behavior});}catch(_){el.scrollTop=targetTop;}
return el;}
function updateScrollDockBtnState(){if(!scrollDock)return;const climbBtn=scrollDock.querySelector('#cmh-sd-climb');if(climbBtn){climbBtn.classList.toggle('climbing',state.scrollAutoClimbing);climbBtn.innerHTML=state.scrollAutoClimbing
?`${ico('stopSq')}<span>停止</span>`
:`${ico('doubleUp')}<span>连翻</span>`;climbBtn.title=state.scrollAutoClimbing
?'点击停止连续上翻加载'
:'连续自动上翻至最顶，自动触发网页加载更早的历史对话';}
}
function stopAutoClimbUp(){scrollClimbToken++ ;if(state.scrollAutoClimbing){state.scrollAutoClimbing=false;updateScrollDockBtnState();}
}
async function toggleAutoClimbUp(){if(state.scrollAutoClimbing){stopAutoClimbUp();showToast('已停止连续上翻','ok');return;}
const myToken=++scrollClimbToken;state.scrollAutoClimbing=true;updateScrollDockBtnState();showToast('开始连续上翻加载历史对话（再点一次可随时停止）','ok');let stableRounds=0;let prevHeight=-1;let steps=0;try{while(myToken===scrollClimbToken&&state.scrollAutoClimbing&&steps<260){steps++ ;const el=scrollPageToEdge('top',false);
const h=el?el.scrollHeight:Math.max(document.documentElement.scrollHeight,document.body?.scrollHeight||0);if(prevHeight>0&&Math.abs(h-prevHeight)<8){stableRounds++ ;if(el&&stableRounds===2){try{const rev=isColumnReverseContainer(el);el.scrollTop=rev?-(el.scrollHeight-el.clientHeight-12):12;await sleep(120);scrollPageToEdge('top',false);}catch(_){}
}
if(stableRounds>=4)break;}else{stableRounds=0;}
prevHeight=h;await sleep(520);}
if(myToken===scrollClimbToken&&state.scrollAutoClimbing){showToast('已翻到当前对话最顶部','ok');}
}finally{if(myToken===scrollClimbToken){state.scrollAutoClimbing=false;updateScrollDockBtnState();}
}
}
function setScrollDockVisible(visible,persist=true){state.scrollDockVisible=Boolean(visible);if(!state.scrollDockVisible)stopAutoClimbUp();if(scrollDock)scrollDock.hidden=!state.scrollDockVisible;if(persist){try{W.localStorage.setItem(SCROLL_DOCK_VIS_KEY,state.scrollDockVisible?'1':'0');}catch(_){}
showToast(state.scrollDockVisible?'已开启常驻翻页小工具（可拖动摆放）':'已收起翻页小工具','ok');}
if(state.view==='home')renderHomeView();}
function mountUI(){if(document.getElementById('cmh-host'))return;host=document.createElement('div');host.id='cmh-host';host.dataset.eeSign=getOrigBuildTag();host.style.cssText='all:initial;position:fixed;z-index:2147483640;top:0;left:0;width:0;height:0;';const existingPortal=document.getElementById('cmh-pv-portal');
if(existingPortal&&existingPortal.parentNode===document.documentElement){document.documentElement.insertBefore(host,existingPortal);}else{document.documentElement.appendChild(host);}
shadow=host.attachShadow({mode:'open'});const styleEl=document.createElement('style');styleEl.textContent=STYLE_CSS;shadow.appendChild(styleEl);fab=document.createElement('div');fab.id='cmh-fab';fab.title='角色卡小助手ᗜ×ᗜ（可拖动，靠边自动吸附）';
fab.innerHTML=`<span class="cmh-fab-icon"><span class="cmh-fab-thread"><span class="cmh-fab-diamond is-top"></span><span class="cmh-fab-diamond is-mid"></span><span class="cmh-fab-diamond is-bot"></span></span></span>`;shadow.appendChild(fab);scrollDock=document.createElement('div');scrollDock.id='cmh-scroll-dock';scrollDock.hidden=true;
scrollDock.innerHTML=`
      <div class="cmh-sd-drag" id="cmh-sd-drag" title="按住拖动翻页小工具"><span></span><span></span><span></span></div>
      <button type="button" class="cmh-sd-btn" id="cmh-sd-climb" title="连续自动上翻至最顶，自动触发网页加载更早的历史对话">${ico('doubleUp')}<span>连翻</span></button>
      <button type="button" class="cmh-sd-btn" id="cmh-sd-top" title="一键回到当前已加载内容顶部">${ico('toTop')}<span>回顶</span></button>
      <button type="button" class="cmh-sd-btn" id="cmh-sd-bottom" title="一键回到底部最新对话">${ico('toBottom')}<span>回底</span></button>
      <button type="button" class="cmh-sd-close" id="cmh-sd-close" title="收起翻页小工具（可在主页重新开启）">${ico('close')}</button>
    `;
shadow.appendChild(scrollDock);(()=> {try{const vis=W.localStorage.getItem(SCROLL_DOCK_VIS_KEY)==='1';state.scrollDockVisible=vis;scrollDock.hidden=!vis;}catch(_){}
try{const pos=JSON.parse(W.localStorage.getItem(SCROLL_DOCK_POS_KEY)||'null');if(pos&&Number.isFinite(pos.left)&&Number.isFinite(pos.top)){scrollDock.style.left=`${Math.max(6,Math.min(W.innerWidth-54,pos.left))}px`;scrollDock.style.top=`${Math.max(12,Math.min(W.innerHeight-190,pos.top))}px`;scrollDock.style.right='auto';scrollDock.style.bottom='auto';}
}catch(_){}
const dragHandle=scrollDock.querySelector('#cmh-sd-drag');let sdDrag=false,sdSx=0,sdSy=0,sdInitL=0,sdInitT=0;dragHandle.addEventListener('pointerdown',(e)=> {e.preventDefault();sdDrag=true;sdSx=e.clientX;sdSy=e.clientY;const r=scrollDock.getBoundingClientRect();sdInitL=r.left;sdInitT=r.top;try{dragHandle.setPointerCapture(e.pointerId);}catch(_){}
});dragHandle.addEventListener('pointermove',(e)=> {if(!sdDrag)return;const nl=Math.max(4,Math.min(W.innerWidth-scrollDock.offsetWidth-4,sdInitL+(e.clientX-sdSx)));const nt=Math.max(8,Math.min(W.innerHeight-scrollDock.offsetHeight-8,sdInitT+(e.clientY-sdSy)));scrollDock.style.left=`${nl}px`;scrollDock.style.top=`${nt}px`;scrollDock.style.right='auto';
scrollDock.style.bottom='auto';});const finishSdDrag=()=> {if(!sdDrag)return;sdDrag=false;try{const r=scrollDock.getBoundingClientRect();W.localStorage.setItem(SCROLL_DOCK_POS_KEY,JSON.stringify({left:Math.round(r.left),top:Math.round(r.top)}));}catch(_){}
};dragHandle.addEventListener('pointerup',finishSdDrag);dragHandle.addEventListener('pointercancel',finishSdDrag);scrollDock.querySelector('#cmh-sd-climb').onclick=()=>void toggleAutoClimbUp();scrollDock.querySelector('#cmh-sd-top').onclick=()=> {stopAutoClimbUp();scrollPageToEdge('top',true);};scrollDock.querySelector('#cmh-sd-bottom').onclick=()=> {stopAutoClimbUp();
scrollPageToEdge('bottom',true);};scrollDock.querySelector('#cmh-sd-close').onclick=()=>setScrollDockVisible(false);})();panel=document.createElement('div');panel.id='cmh-panel';panel.hidden=true;
panel.innerHTML=`
      <div class="cmh-header" id="cmh-drag-bar">
        <div class="cmh-title-box" id="cmh-header-title"></div>
        <div class="cmh-head-actions">
          <button type="button" class="cmh-icon-btn" id="cmh-btn-mask-io" hidden title="导出（JSON / Word 完整文档）或导入面具备份">导入/导出</button>
          <button type="button" class="cmh-icon-btn" id="cmh-btn-guide" title="查看当前页面使用说明">使用说明</button>
          <button type="button" class="cmh-icon-btn" id="cmh-btn-export" title="导出角色卡清单（Excel / Word 目录）">导出角色</button>
          <button type="button" class="cmh-icon-btn sq" id="cmh-btn-size" title="切换窗口大小（也可拖动右下角自由缩放）">${ico('resize')}</button>
          <button type="button" class="cmh-close" id="cmh-btn-close" aria-label="关闭">${ico('close')}</button>
        </div>
      </div>

      <div class="cmh-status-wrap is-hidden" id="cmh-status-wrap">
        <div class="cmh-status-line" id="cmh-status">
          <span class="cmh-status-astro" id="cmh-status-astro" hidden title="3 秒后自动收起（悬停可暂停）" aria-hidden="true">
            <svg viewBox="0 0 28 28">
              <g class="cmh-status-astro-outer">
                <circle cx="14" cy="14" r="11.8" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="1.8 2.1" opacity="0.68"/>
                <path d="M14,0.8 L14.85,2.1 L14,3.4 L13.15,2.1 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/>
                <path d="M14,24.6 L14.85,25.9 L14,27.2 L13.15,25.9 Z" fill="#ffffff" stroke="currentColor" stroke-width="0.55"/>
                <circle cx="25.8" cy="14" r="0.85" fill="currentColor" opacity="0.75"/>
                <circle cx="2.2" cy="14" r="0.85" fill="currentColor" opacity="0.75"/>
              </g>
              <circle cx="14" cy="14" r="8.2" fill="rgba(255,255,255,0.68)" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.25"/>
              <circle class="cmh-status-astro-ring" cx="14" cy="14" r="8.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="51.52" stroke-dashoffset="0" transform="rotate(-90 14 14)"/>
            </svg>
            <span class="cmh-status-astro-num">3</span>
          </span>
          <span class="cmh-status-text" id="cmh-status-text">准备就绪</span>
        </div>
        <div class="cmh-progress-track" hidden><div class="cmh-progress-fill" id="cmh-progress"><span class="cmh-progress-star" aria-hidden="true">${ico('miniStar')}</span></div></div>
        <div class="cmh-bg-hint is-collapsed" id="cmh-bg-hint">
          <span class="cmh-bg-hint-text">支持后台运行：点右上角 <span class="cmh-bg-hint-x">×</span> 收起或返回其他页面不影响任务（请勿刷新网页）</span>
        </div>
      </div>

      <div class="cmh-update-banner" id="cmh-update-banner" hidden></div>

      <div class="cmh-controls" id="cmh-controls"></div>
      <div class="cmh-list" id="cmh-list"></div>
      <div id="cmh-toast"></div>
      <div class="cmh-resize" id="cmh-resize"></div>
    `;
roundBubbleEl=document.createElement('div');roundBubbleEl.id='cmh-round-bubble';shadow.appendChild(roundBubbleEl);shadow.appendChild(panel);headerTitleBoxEl=panel.querySelector('#cmh-header-title');updateBannerEl=panel.querySelector('#cmh-update-banner');controlsEl=panel.querySelector('#cmh-controls');listEl=panel.querySelector('#cmh-list');if(listEl){
const markUserScroll=()=> {listUserInteracting=true;};listEl.addEventListener('touchstart',markUserScroll,{passive:true});listEl.addEventListener('wheel',markUserScroll,{passive:true});listEl.addEventListener('pointerdown',markUserScroll,{passive:true});}
statusWrapEl=panel.querySelector('#cmh-status-wrap');statusEl=panel.querySelector('#cmh-status');statusAstroEl=panel.querySelector('#cmh-status-astro');statusTextEl=panel.querySelector('#cmh-status-text');if(statusWrapEl){statusWrapEl.addEventListener('pointerenter',(e)=> {if(e.pointerType!=='mouse')return;if(statusFadeRaf){statusFadePaused=true;
statusWrapEl.classList.add('is-paused');}
});statusWrapEl.addEventListener('pointerleave',(e)=> {if(e.pointerType!=='mouse')return;if(statusFadePaused){statusFadePaused=false;statusFadeLastTick=performance.now();statusWrapEl.classList.remove('is-paused');}
});}
progressFillEl=panel.querySelector('#cmh-progress');bgHintEl=panel.querySelector('#cmh-bg-hint');if(bgHintEl){bgHintEl.addEventListener('pointerenter',(e)=> {if(e.pointerType!=='mouse')return;if(!bgHintEl.classList.contains('is-collapsed')){bgHintPaused=true;bgHintEl.classList.add('is-paused');}
});bgHintEl.addEventListener('pointerleave',(e)=> {if(e.pointerType!=='mouse')return;if(bgHintPaused){bgHintPaused=false;bgHintLastTick=performance.now();bgHintEl.classList.remove('is-paused');}
});}
toastEl=panel.querySelector('#cmh-toast');['keydown','keyup','keypress'].forEach((evName)=> {panel.addEventListener(evName,(e)=> {e.stopPropagation();},false);});const FAB_POS_KEY='cmh_fab_dock_pos_v1';const setFabVisual=(mode,side)=> {fab.classList.remove('is-ball','is-bar','is-left-bar','is-right-bar');if(mode==='bar'){
fab.classList.add('is-bar',side==='left'?'is-left-bar':'is-right-bar');fab.style.borderRadius=side==='left'?'0 13px 13px 0':'13px 0 0 13px';
fab.innerHTML=`<span class="cmh-fab-icon"><span class="cmh-fab-thread"><span class="cmh-fab-diamond is-top"></span><span class="cmh-fab-diamond is-mid"></span><span class="cmh-fab-diamond is-bot"></span></span></span><span class="cmh-fab-badge"></span><span class="cmh-fab-run-dot"></span>`;}else{fab.classList.add('is-ball');fab.style.borderRadius='50%';
fab.innerHTML=`<span class="cmh-fab-icon">${ico('starBadge')}</span><span class="cmh-fab-badge"></span><span class="cmh-fab-run-dot"></span>`;}
};const saveFabPos=()=> {try{const r=fab.getBoundingClientRect();const isBar=fab.classList.contains('is-bar');const side=r.left+r.width/2<W.innerWidth/2?'left':'right';W.localStorage.setItem(FAB_POS_KEY,JSON.stringify({mode:isBar?'bar':'ball',side,top:Math.round(r.top),left:Math.round(r.left),}));}catch(_){}
};const snapFabToEdge=(side,topPx,persist=true)=> {setFabVisual('bar',side);const clampedTop=Math.max(12,Math.min(W.innerHeight-90,Number(topPx)||Math.round(W.innerHeight*0.42)));fab.style.top=`${clampedTop}px`;fab.style.bottom='auto';if(side==='left'){fab.style.left='-11px';fab.style.right='auto';}else{fab.style.left='auto';fab.style.right='-11px';}
if(persist)saveFabPos();};const restoreFabPos=()=> {let saved=null;try{saved=JSON.parse(W.localStorage.getItem(FAB_POS_KEY)||'null');}catch(_){}
if(!saved||saved.mode!=='ball'){snapFabToEdge(saved?.side==='left'?'left':'right',saved?.top??Math.round(W.innerHeight*0.42),false);}else{setFabVisual('ball','right');fab.style.left=`${Math.max(6,Math.min(W.innerWidth-52,Number(saved.left)||W.innerWidth-60))}px`;fab.style.top=`${Math.max(12,Math.min(W.innerHeight-58,Number(saved.top)||Math.round(W.innerHeight*0.42)))}px`;
fab.style.right='auto';fab.style.bottom='auto';}
};restoreFabPos();(()=> {let dragging=false,moved=false,sx=0,sy=0,initL=0,initT=0;fab.addEventListener('pointerdown',(e)=> {e.preventDefault();dragging=true;moved=false;sx=e.clientX;sy=e.clientY;const r=fab.getBoundingClientRect();initL=r.left;initT=r.top;try{fab.setPointerCapture(e.pointerId);}catch(_){}
});fab.addEventListener('pointermove',(e)=> {if(!dragging)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.abs(dx)<8&&Math.abs(dy)<8)return;if(!moved)setFabVisual('ball','right');moved=true;const nl=Math.max(0,Math.min(W.innerWidth-38,initL+dx));const nt=Math.max(8,Math.min(W.innerHeight-46,initT+dy));fab.style.left=`${nl}px`;fab.style.top=`${nt}px`;
fab.style.right='auto';fab.style.bottom='auto';});const finish=(e)=> {if(!dragging)return;dragging=false;try{fab.releasePointerCapture(e.pointerId);}catch(_){}
if(!moved){panel.hidden=!panel.hidden;if(!panel.hidden){const r=fab.getBoundingClientRect();const onLeft=r.left+r.width/2<W.innerWidth/2;if(W.innerWidth>640){panel.style.left=onLeft?'26px':'auto';panel.style.right=onLeft?'auto':'26px';}
scanStoredAuth();if(state.view==='accounts'){void syncCurrentAccountSnapshot(true);}
renderAll();void checkForScriptUpdate(false);}
return;}
const r=fab.getBoundingClientRect();if(r.left<46)snapFabToEdge('left',r.top,true);else if(W.innerWidth-r.right<46)snapFabToEdge('right',r.top,true);else{setFabVisual('ball','right');saveFabPos();}
};fab.addEventListener('pointerup',finish);fab.addEventListener('pointercancel',finish);W.addEventListener('resize',()=> {const r=fab.getBoundingClientRect();if(fab.classList.contains('is-bar')){snapFabToEdge(r.left+r.width/2<W.innerWidth/2?'left':'right',r.top,false);}
});})();bindDraggable(panel,panel.querySelector('#cmh-drag-bar'));bindResize(panel,panel.querySelector('#cmh-resize'));restorePanelRect(panel);panel.querySelector('#cmh-btn-close').onclick=()=> {panel.hidden=true;if(hasActiveBackgroundTask()){syncBackgroundRunningUI();showPortalToast('任务正在后台继续运行（请勿刷新页面），点侧边条可随时查看',3000,false);}
};panel.querySelector('#cmh-btn-guide').onclick=openGuideModal;panel.querySelector('#cmh-btn-export').onclick=openExportModal;panel.querySelector('#cmh-btn-mask-io').onclick=openMaskIoModal;panel.querySelector('#cmh-btn-size').onclick=()=>cyclePanelSizePreset(panel);updateLogBtnBadge();let lastHref=W.location.href;setInterval(()=> {syncBackgroundRunningUI();
if(W.location.href!==lastHref){lastHref=W.location.href;if(syncPageCaptureScope()&& (state.view==='page'||state.view==='home'))renderAll();else if(state.view==='archives'||state.view==='chat'||state.view==='masks')renderMainList();scheduleChatRoundBubbleCheck(700);scheduleAutoMaskSwitchForCurrentChat(900);}
},800);let pageClickSyncTimer=0;document.addEventListener('click',(ev)=> {try{const target=ev?.target;if(!target||target.closest?.('#cmh-host, #cmh-pv-portal'))return;if(isAuthorProfilePage()||/^\/chat(?:\/|$)/i.test(W.location.pathname))return;const interactive=target.closest?.('button, [role="tab"], [role="option"], [role="menuitem"]');if(!interactive)return;
const txt=String(interactive.textContent||'').trim();if(!txt||txt.length>24)return;if(getMainScrollTop()>260)return;const clickTs=Date.now();lastFilterClickAt=clickTs;clearTimeout(pageClickSyncTimer);pageClickSyncTimer=setTimeout(async()=> {if(state.pageBusy||isAuthorProfilePage()||/^\/chat(?:\/|$)/i.test(W.location.pathname))return;if(lastNetworkPageUpdateAt>=clickTs)return;
if(getMainScrollTop()>260)return;const fiberRows=await requestFiberScanAsync(420);if(!fiberRows.length||lastNetworkPageUpdateAt>=clickTs)return;const nextHead=fiberRows.slice(0,4).map((x)=>x.id).join(',');const curHead=state.pageRoles.slice(0,4).map((x)=>x.id).join(',');if(nextHead&&nextHead!==curHead){replaceCapturedPageRows(fiberRows);}
},680);}catch(_){}
},true);uiReady=true;pageCaptureScopeKey=getPageScopeKey();if(pendingPageCaptures.length){pendingPageCaptures.splice(0).forEach((item)=>onCapturedPageRows(item.rows,item.scope,item.meta|| {}));}
loadChatRoundBubblePref();loadCostAlertPref();scanStoredAuth();void Promise.all([loadAccountVault(),loadCachedDataForAccount()]).then(()=> {renderAll();void resumePendingShareFavorite();resumePendingAccountFormFill();void syncCurrentAccountSnapshot(true);void resumePendingMainCheckIn();scheduleChatRoundBubbleCheck(900);});renderAll();
setTimeout(()=> {void checkForScriptUpdate(false);},3000);setTimeout(()=> {void loadCloudKnownNames('auto');},1500);}
function createCostLedgerEngine(){const asStr=(v)=> (v==null?'':String(v));const toCents=(n)=>Math.round(Number(n)*100);const toStamp=(v)=> {if(v==null||v==='')return NaN;if(typeof v==='number')return v<1e12?v*1000:v;const s=String(v).trim();if(/^\d{10,13}$/.test(s)){const n=Number(s);return n<1e12?n*1000:n;}
return Date.parse(s.includes('T')?s:s.replace(/-/g,'/'));};const normalizeModelKey=(v)=> {const parsed=parseBillingModelLabel(v);return parsed.name.toLowerCase().replace(/[\s_\-·()（）]+/g,'');};function buildModelCatalog(tree){const topList=Array.isArray(tree)?tree:(Array.isArray(tree?.data)?tree.data:[]);const aliases=new Map();const displayNames=new Map();
const primaryKeys=new Set();const templateClaims=new Map();const registerTop=(node)=> {if(!node||typeof node!=='object')return;const rawId=node.modelId?? (['perPrice','paidGemPerPrice','freeGemPerPrice','promptPrice','freeGemPromptPrice'].some((k)=>k in node)?node.id:null);if(rawId==null)return;const id=asStr(rawId);
const label=asStr(node.displayName||node.modelName||node.name).trim();if(!aliases.has(id))aliases.set(id,new Set());if(label){if(!displayNames.has(id))displayNames.set(id,label);const key=normalizeModelKey(label);if(key){aliases.get(id).add(key);primaryKeys.add(key);}
}
const templates=Array.isArray(node.templates)?node.templates:[];for(const tpl of templates){const tName=asStr(tpl?.displayName||tpl?.name).trim();const tKey=normalizeModelKey(tName);if(!tKey)continue;if(!templateClaims.has(tKey))templateClaims.set(tKey,new Set());templateClaims.get(tKey).add(id);}
};topList.forEach(registerTop);for(const[tKey,idSet]of templateClaims.entries()){if(primaryKeys.has(tKey)||idSet.size!==1)continue;const onlyId=[...idSet][0];if(!aliases.has(onlyId))aliases.set(onlyId,new Set());aliases.get(onlyId).add(tKey);}
const list=[...displayNames.entries()].map(([id,name])=> ({id,name}));return{aliases,displayNames,list};}
function normalizeTxRows(rows){const dupCounts=new Map();const seenIds=new Set();const out=[];for(const r of rows|| []){const curType=Number(r.type);const amountNum=Number(r.amount);if(![1,2].includes(curType)|| !Number.isFinite(amountNum)||amountNum>=0)continue;const rawTime=asStr(r.createdAt||r.createdTime||r.time);const rawModel=asStr(r.description||r.title||'未知模型');
const parsedModel=parseBillingModelLabel(rawModel);const sig=JSON.stringify([rawTime,curType,amountNum,rawModel]);const ord=(dupCounts.get(sig)||0)+1;dupCounts.set(sig,ord);const tid=asStr(r.transactionId??r.transaction_id??r.id);if(tid&&seenIds.has(tid))continue;if(tid)seenIds.add(tid);out.push({id:tid?'id:'+tid:'sig:'+sig+'#'+ord,time:toStamp(rawTime),rawTime,
currency:curType,cost:toCents(-amountNum),model:parsedModel.name,tokenUsage:parsedModel.tokenUsage,characterId:asStr(r.characterId),sessionId:asStr(r.sessionId),archiveId:asStr(r.archiveId),dialogId:asStr(r.dialogsId||r.dialogId),transactionId:tid,});}
return out;}
function trimPreview(content){const text=typeof content==='string'
?content
:(Array.isArray(content)?content.map((x)=> (typeof x==='string'?x:(x?.text||''))).join('\n'):'');return text
.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'')
.replace(/<[^>]*>/g,'')
.trim()
.slice(0,800);}
function bucketMatchesRange(bucket,range){if(!bucket.archiveId)return true;const start=Number.isFinite(bucket.created)?bucket.created:bucket.updated;const end=Number.isFinite(bucket.updated)?bucket.updated:bucket.created;if(!Number.isFinite(start)|| !Number.isFinite(end))return false;return Math.min(start,end)<range.to&&Math.max(start,end)>=range.from;}
function normalizeMessage(r,cid,bucketId){const id=asStr(r.dialogsId||r.dialogId||r.id);if(!id)return null;return{id:cid+':'+id,dialogId:id,characterId:asStr(r.characterId)||cid,sessionId:asStr(r.sessionId),role:asStr(r.role),created:toStamp(r.createdTime||r.createdAt),updated:toStamp(r.updatedTime||r.updatedAt),modelId:asStr(r.modelId),
modelTemplateId:asStr(r.modelTemplateId),preview:trimPreview(r.content),buckets:[bucketId],};}
function mergeMessageLists(list){const map=new Map();for(const m of list|| []){if(!m)continue;const prev=map.get(m.id);map.set(m.id,prev?{...prev,...m,buckets:[...new Set([...prev.buckets,...m.buckets])]}:m);}
return[...map.values()];}
function parseDateRange(startStr,endStr){if(!/^\d{4}-\d{2}-\d{2}$/.test(startStr)|| !/^\d{4}-\d{2}-\d{2}$/.test(endStr)){throw Error('请选择完整的开始与结束日期');}
const[y,m,d]=startStr.split('-').map(Number);const[y2,m2,d2]=endStr.split('-').map(Number);const from=+new Date(y,m-1,d);const to=+new Date(y2,m2-1,d2+1);if(!Number.isFinite(from)|| !Number.isFinite(to)||from>=to){throw Error('开始日期不能晚于结束日期');}
return{from,to};}
function countVerifiedRounds(messages){const groups=new Map();for(const m of messages){if(!m.sessionId|| !Number.isFinite(m.created))continue;const key=m.characterId+':'+m.sessionId;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m);}
const out=[];for(const rows of groups.values()){rows.sort((a,b)=>a.created-b.created|| (a.role==='user'?-1:1));let lastUser=null;const used=new Set();for(const m of rows){if(m.role==='user')lastUser=m;else if(m.role==='assistant'&&lastUser&& !used.has(lastUser.id)){used.add(lastUser.id);out.push({id:lastUser.id,time:m.created,characterId:m.characterId,sessionId:m.sessionId,
buckets:m.buckets.filter((b)=>lastUser.buckets.includes(b)),dialogId:m.dialogId,});}
}
}
return out;}
function findCandidateMessages(tx,messages,aliases,windowMs=300000){const txKey=normalizeModelKey(tx.model);const rows=[];for(const m of messages){if(m.role!=='assistant')continue;const diffs=[m.created,m.updated].filter(Number.isFinite).map((t)=>Math.abs(t-tx.time));if(!diffs.length)continue;const diff=Math.min(...diffs);if(diff>windowMs)continue;
const names=aliases.get(asStr(m.modelId));const sameModel=Boolean(names?.has(txKey));if(names?.size&& !sameModel)continue;const users=messages
.filter((u)=>u.role==='user'&&u.characterId===m.characterId&&u.sessionId===m.sessionId&&u.created<=m.created&&u.buckets.some((b)=>m.buckets.includes(b)))
.sort((a,b)=>b.created-a.created);rows.push({message:m,user:users[0]||null,diff,modelMatched:sameModel});}
return rows.sort((a,b)=>Number(b.modelMatched)-Number(a.modelMatched)||a.diff-b.diff);}
function matchTransactions(txs,messages,ops,manualMap,aliases,toleranceMs=120000){const assistants=messages.filter((m)=>m.role==='assistant');const byDialog=new Map(messages.map((m)=> [m.dialogId,m]));const indexByModel=new Map();for(const m of assistants){const names=aliases.get(m.modelId);if(!names)continue;for(const key of names){
if(!indexByModel.has(key))indexByModel.set(key,[]);indexByModel.get(key).push(m);}
}
const timeIndex=new Map();for(const[key,list]of indexByModel){list.sort((a,b)=>a.created-b.created);const pts=[];for(const m of list){if(Number.isFinite(m.created))pts.push({time:m.created,m});if(Number.isFinite(m.updated)&&m.updated!==m.created)pts.push({time:m.updated,m});}
pts.sort((a,b)=>a.time-b.time);timeIndex.set(key,pts);}
const lowerBound=(arr,target,field)=> {let l=0,h=arr.length;while(l<h){const mid=(l+h)>>>1;if(arr[mid][field]<target)l=mid+1;else h=mid;}
return l;};const isCompatibleModel=(tx,mid)=>Boolean(aliases.get(asStr(mid))?.has(normalizeModelKey(tx.model)));const sessionGroupKey=(x)=>x.characterId+'|'+x.sessionId;const wrapAssign=(tx,target,method,reason,extra={})=> ({...tx,assignment:{characterId:target.characterId,sessionId:target.sessionId||'',buckets:target.buckets|| [],method,reason,...extra,},});
return txs.map((tx)=> {const manualTarget=manualMap.get(tx.id);if(manualTarget)return wrapAssign(tx,manualTarget,'manual','用户手动确认归属');if(tx.dialogId&&byDialog.has(tx.dialogId))return wrapAssign(tx,byDialog.get(tx.dialogId),'official','流水与消息编号一致');
if(tx.characterId)return wrapAssign(tx,{characterId:tx.characterId,sessionId:tx.sessionId,buckets:tx.archiveId?['archive:'+tx.archiveId]:[]},'official','流水包含角色编号');if(!Number.isFinite(tx.time))return{...tx,assignment:null,reason:'流水时间无法识别'};const liveHits=ops.filter((o)=>
o.characterId&&o.sessionId&& !o.partial&&
(!o.httpStatus|| (o.httpStatus>=200&&o.httpStatus<300))&&
Number.isFinite(o.end)&&
tx.time>=o.start-2000&&tx.time<=o.end+15000&&
isCompatibleModel(tx,o.modelId)
);if(liveHits.length===1){const o=liveHits[0];const m=o.assistantDialogId?byDialog.get(o.assistantDialogId):null;return wrapAssign(tx,{...o,buckets:m?.buckets|| []},'live','实时发送记录匹配',{opId:o.id,isRepeat:!!o.isRepeat});}
if(liveHits.length>1)return{...tx,assignment:null,reason:'同时段存在多个重叠发送操作'};const mKey=normalizeModelKey(tx.model);const list=indexByModel.get(mKey)|| [];const pts=timeIndex.get(mKey)|| [];const near=[...new Set(pts.slice(lowerBound(pts,tx.time-toleranceMs,'time'),lowerBound(pts,tx.time+toleranceMs+1,'time')).map((v)=>v.m))];const bySession=new Map();for(const m of near){
if(!m.sessionId)continue;const k=sessionGroupKey(m);if(!bySession.has(k))bySession.set(k,[]);bySession.get(k).push(m);}
if(bySession.size===1){const same=[...bySession.values()][0];const first=same[0];const sharedBuckets=first.buckets.filter((b)=>same.every((m)=>m.buckets.includes(b)));return wrapAssign(tx,{...first,buckets:sharedBuckets},'time','时间窗口与模型唯一匹配');}
if(bySession.size>1)return{...tx,assignment:null,reason:'时间窗口内有多个角色或会话'};const pos=lowerBound(list,tx.time,'created');const left=list[pos-1],right=list[pos];const before=left&&tx.time-left.created<=1800000?left:null;const after=right&&right.created>tx.time&&right.created-tx.time<=1800000?right:null;
if(before&&after&&before.sessionId&&sessionGroupKey(before)===sessionGroupKey(after)){return wrapAssign(tx,{...before,buckets:[]},'interval','同一会话同模型前后消息区间匹配');}
return{...tx,assignment:null,reason:list.length?'未找到唯一会话':'模型待对应或无同期聊天记录'};});}
function filterLedgerRows(rows,{currency='all',characters=[],buckets=[],includeInferred=true}){const bucketSet=new Set(buckets);return rows.filter((t)=> {if(currency!=='all'&&t.currency!==Number(currency))return false;if(characters.length&& !characters.includes(t.assignment?.characterId)&& !(characters.includes('unassigned')&& !t.assignment))return false;
if(!includeInferred&&t.assignment&& !['official','manual'].includes(t.assignment.method))return false;if(bucketSet.size&& !t.assignment?.buckets.some((b)=>bucketSet.has(b))&& !bucketSet.has('session:'+t.assignment?.sessionId))return false;return true;});}
function sumLedgerTotals(rows){return rows.reduce((acc,t)=> {acc[t.currency===1?'free':'paid']+=t.cost;acc.count++ ;if(!t.assignment)acc.unassigned+=t.cost;else if(['official','manual'].includes(t.assignment.method))acc.confirmed+=t.cost;else acc.inferred+=t.cost;return acc;},{free:0,paid:0,count:0,unassigned:0,confirmed:0,inferred:0});}
return{toStamp,normalizeModelKey,buildModelCatalog,normalizeTxRows,bucketMatchesRange,normalizeMessage,mergeMessageLists,parseDateRange,countVerifiedRounds,findCandidateMessages,matchTransactions,filterLedgerRows,sumLedgerTotals,};}
const ledgerEngine=createCostLedgerEngine();const costLedger={db:null,uid:'',data:null,host:null,root:null,busy:false,stop:false,progress:'',pct:0,warnings:[],assigned:[],rounds:[],ops:[],viewPage:0,showZeroRoles:false,showAllModels:false,recentRolePool:[],allRolePool:[],pickedExtraRoleId:'',};function createEmptyLedgerData(){
return{ledger:[],roles:[],messages:[],buckets:[],modelTree:null,manualModels:{},overrides:[],lastScan:null};}
function openCostLedgerDB(){if(costLedger.db)return costLedger.db;costLedger.db=new Promise((resolve,reject)=> {const req=W.indexedDB.open('cmh_cost_ledger_v1',1);req.onupgradeneeded=()=> {const d=req.result;if(!d.objectStoreNames.contains('accounts'))d.createObjectStore('accounts',{keyPath:'uid'});if(!d.objectStoreNames.contains('operations')){
const s=d.createObjectStore('operations',{keyPath:'id'});s.createIndex('account','account');}
};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return costLedger.db;}
async function costLedgerDB(store,method,value,index){const d=await openCostLedgerDB();return new Promise((resolve,reject)=> {const tx=d.transaction(store,method==='get'||method==='getAll'?'readonly':'readwrite');const s=index?tx.objectStore(store).index(index):tx.objectStore(store);let result;const q=s[method](value);q.onsuccess=()=> {result=q.result;};
tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('本地存储已中断'));});}
async function saveCostLedgerData(){if(!costLedger.uid|| !costLedger.data)return;try{await costLedgerDB('accounts','put',{uid:costLedger.uid,data:costLedger.data});}
catch{pushLedgerWarning('本地缓存保存失败，请导出 JSON 备份。');}
}
function pushLedgerWarning(msg){if(msg&& !costLedger.warnings.includes(msg))costLedger.warnings.push(msg);paintCostLedgerStatus();}
function updateLedgerProgress(msg,pct=null,tone='info',emitTop=true){costLedger.progress=String(msg||'');if(pct!=null&&Number.isFinite(Number(pct))){costLedger.pct=Math.max(0,Math.min(100,Math.round(Number(pct))));}
if(emitTop&&uiReady){if(pct!=null)setProgress('口粮统计',costLedger.pct);setStatus(costLedger.progress,tone);}
paintCostLedgerStatus();}
function assertLedgerActive(){if(costLedger.stop)throw Error('已停止，保留已读取的结果');if(state.currentAccountInfo?.userId&&String(state.currentAccountInfo.userId)!==costLedger.uid){throw Error('账号已切换，本次查询已停止');}
}
async function ledgerApiCall(path,body){assertLedgerActive();const r=await currentAccountApiCall(path,{method:body?'POST':'GET',body:body||null});assertLedgerActive();if(!r.ok|| (r.json?.code!=null&&Number(r.json.code)!==200)){throw Error('接口读取失败 '+r.status+' '+String(r.json?.reason||r.json?.message||''));}
return r.json;}
function ledgerHasMore(env,rows,page,size){const d=env?.data;for(const o of[d,env]){if(!o||Array.isArray(o))continue;if(typeof o.hasNext==='boolean')return o.hasNext;if(typeof o.hasMore==='boolean')return o.hasMore;if(Number.isFinite(Number(o.total))&&o.total!=null)return page*size<Number(o.total);}
return rows.length>=size;}
async function ensureLedgerAccount(){const r=await currentAccountApiCall('/api/users/current',{method:'GET'});const id=r.json?.data?.userId;if(!r.ok|| !id)throw Error('请先登录 Mufy，再打开口粮统计');const uid=String(id);if(uid!==costLedger.uid|| !costLedger.data){costLedger.root?.querySelectorAll('#candidateModal,#manual').forEach((e)=> {e.hidden=true;});
costLedger.root?.querySelectorAll('[data-role],[data-bucket]').forEach((e)=> {e.checked=false;});costLedger.uid=uid;costLedger.data=createEmptyLedgerData();costLedger.showZeroRoles=false;costLedger.showAllModels=false;costLedger.recentRolePool=[];costLedger.allRolePool=[];costLedger.pickedExtraRoleId='';try{const old=await costLedgerDB('accounts','get',uid);
if(old?.data)costLedger.data={...createEmptyLedgerData(),...old.data};costLedger.ops=await costLedgerDB('operations','getAll',uid,'account');}catch{pushLedgerWarning('本地数据库不可用，当前结果仅在本页保留。');}
}
return uid;}
function mergeByKey(oldList,newItems,key='id'){const map=new Map((oldList|| []).map((x)=> [x[key],x]));for(const x of newItems|| [])map.set(x[key],{...map.get(x[key]),...x});return[...map.values()];}
function ledgerDateStr(offsetDays=0){const d=new Date();d.setDate(d.getDate()+offsetDays);return[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function readLedgerRange(){return ledgerEngine.parseDateRange(
costLedger.root.querySelector('#start').value,costLedger.root.querySelector('#end').value
);}
function resolveLedgerRoleName(roleId,fallbackName=''){const id=String(roleId||'').trim();if(!id)return'未知角色';const cachedRole=state.roles.find((r)=>r.id===id);const ledgerRole=(costLedger.data?.roles|| []).find((r)=>r.id===id);const rawName=fallbackName||ledgerRole?.name||cachedRole?.name||'';const display=getRoleDisplayName(cachedRole|| {id,name:rawName});
if(display&&display!=='未命名角色')return display;return rawName||id;}
function getLedgerNameMap(){const map=new Map();for(const r of state.roles){if(r?.id)map.set(r.id,resolveLedgerRoleName(r.id,r.name));}
for(const r of costLedger.data?.roles|| []){if(r?.id)map.set(r.id,resolveLedgerRoleName(r.id,r.name));}
return map;}
function getLedgerModelCatalog(){const catalog=ledgerEngine.buildModelCatalog(costLedger.data?.modelTree);for(const[label,id]of Object.entries(costLedger.data?.manualModels|| {})){if(!id)continue;if(!catalog.aliases.has(id))catalog.aliases.set(id,new Set());const k=ledgerEngine.normalizeModelKey(label);if(k)catalog.aliases.get(id).add(k);}
return catalog;}
async function scanLedgerTransactions(range,willReverse=true){const raw=[],signatures=new Set();let complete=false,firstSignature='',ordering=true,lastTime=Infinity;let requestedSize=100,effectiveSize=100,pagesRead=0,first=null;costLedger.data.ledgerCoverage=null;for(const size of[100,50,30]){requestedSize=size;
try{first=await ledgerApiCall('/api/transactions/history',{pageNum:1,pageSize:size});break;}
catch(e){if(!/page.?size|page size|每页|分页大小/i.test(e.message)||size===30)throw e;}
}
const warnCap=()=>pushLedgerWarning('平台流水最多允许读取 10 页，更早记录无法拉取（已保留全部可读流水并继续反查）。');try{for(let page=1;page<=10;page++ ){assertLedgerActive();const pct=willReverse?(5+Math.round((page/10)*23)):(8+Math.round((page/10)*84));updateLedgerProgress(`正在读取扣费流水第 ${page}/10 页（已读 ${raw.length} 条）...`,pct);let env;
try{env=page===1?first:await ledgerApiCall('/api/transactions/history',{pageNum:page,pageSize:requestedSize});}
catch(e){if(/page number cannot exceed|页数.*超过/i.test(e.message)){warnCap();break;}throw e;}
const rows=extractRowsFromPayload(env),sig=JSON.stringify(rows);if(page===1){firstSignature=sig;const reported=Number(env?.data?.pageSize);effectiveSize=Number.isInteger(reported)&&reported>0?reported:(rows.length>0&&rows.length<requestedSize&&env?.data?.hasNext?rows.length:requestedSize);}
if(!rows.length){if(ledgerHasMore(env,rows,page,effectiveSize))pushLedgerWarning('流水返回空页，结果可能不完整。');else complete=true;break;}
if(signatures.has(sig)){pushLedgerWarning('流水分页重复，已停止读取。');break;}
signatures.add(sig);raw.push(...rows);pagesRead=page;let allOlder=true;for(const r of rows){const ts=ledgerEngine.toStamp(r.createdAt||r.createdTime||r.time);if(!Number.isFinite(ts)){ordering=false;allOlder=false;continue;}
if(ts>lastTime)ordering=false;lastTime=ts;if(ts>=range.from)allOlder=false;}
if(ordering&&allOlder){complete=true;break;}
const more=ledgerHasMore(env,rows,page,effectiveSize);if(page===10){const total=Number(env?.data?.total);const knownEnd=env?.data?.total!=null&&Number.isFinite(total)&&total<=raw.length;if(!more&&knownEnd)complete=true;else warnCap();break;}
if(!more){complete=true;break;}
await sleep(120);}
}finally{const normalized=ledgerEngine.normalizeTxRows(raw).filter((t)=> !Number.isFinite(t.time)|| (t.time>=range.from&&t.time<range.to));costLedger.data.ledger=mergeByKey(costLedger.data.ledger,normalized);const times=raw.map((r)=>ledgerEngine.toStamp(r.createdAt||r.createdTime||r.time)).filter(Number.isFinite);costLedger.data.ledgerCoverage={
rows:raw.length,pages:pagesRead,requestedSize,effectiveSize,oldest:times.length?Math.min(...times):null,newest:times.length?Math.max(...times):null,};}
if(raw.length){try{const head=await ledgerApiCall('/api/transactions/history',{pageNum:1,pageSize:requestedSize});if(JSON.stringify(extractRowsFromPayload(head))!==firstSignature){complete=false;pushLedgerWarning('查询期间产生新流水，建议聊天结束后点「刷新流水」复核。');}
}catch(e){complete=false;pushLedgerWarning('未能复核流水首页：'+e.message);}
}
return complete;}
async function scanRecentLedgerRoles(range){const map=new Map((costLedger.data.roles|| []).map((r)=> [r.id,r]));const candidates=new Map(),seen=new Set();let complete=true,lastTime=Infinity,ordered=true,later=0;for(let page=1;page<=100;page++ ){assertLedgerActive();updateLedgerProgress(`筛选近期聊天角色 · 第 ${page} 页`,Math.min(40,29+page*2));
const env=await ledgerApiCall(`/api/characters/query_session?pageNum=${page}&pageSize=20&isFollowed=false`);const rows=extractRowsFromPayload(env);if(!rows.length){if(ledgerHasMore(env,rows,page,20)){complete=false;pushLedgerWarning('最近聊天列表出现空页，候选角色可能不完整。');}
break;}
const sig=rows.map((r)=>r.characterId||r.id).join('|');if(seen.has(sig)){complete=false;pushLedgerWarning('最近聊天列表分页重复，已停止读取。');break;}
seen.add(sig);let ordinary=0,allOlder=true;for(const raw of rows){const r=normalizeRoleItem(raw);if(!r)continue;const time=ledgerEngine.toStamp(raw.lastInteracted);const role={id:String(r.id),name:r.name,lastSessionId:r.lastSessionId||'',lastInteracted:time};map.set(role.id,{...map.get(role.id),...role});if(!Number.isFinite(time)){allOlder=false;continue;}
if(time>=range.from&&time<range.to)candidates.set(role.id,role);else if(time>=range.to)later++ ;if(raw.isTop===true||raw.isTop===1||raw.isTop==='true')continue;ordinary++ ;if(time>lastTime)ordered=false;lastTime=time;if(time>=range.from)allOlder=false;}
if(ordered&&ordinary>0&&allOlder)break;if(!ledgerHasMore(env,rows,page,20))break;if(page===100){complete=false;pushLedgerWarning('最近聊天列表达到读取上限。');}
await sleep(100);}
costLedger.data.roles=[...map.values()];if(later)pushLedgerWarning(`${later} 个角色在结束日期后仍聊过，未自动反查；如需查历史可在设置里按角色名补查。`);return{complete,roles:[...candidates.values()]};}
async function scanBucketDialogs(role,bucket,buildPath,range,basePct=null){const collected=[],seen=new Set();let complete=true,lastTime=Infinity,ordered=true;const roleLabel=resolveLedgerRoleName(role.id,role.name);try{for(let page=1;page<=1000;page++ ){assertLedgerActive();
updateLedgerProgress(`反查 ${roleLabel} · ${bucket.name} · 第 ${page} 页`,basePct!=null?Math.min(98,basePct):null);const env=await ledgerApiCall(buildPath(page));const rows=extractRowsFromPayload(env);if(!rows.length){if(ledgerHasMore(env,rows,page,80)){complete=false;pushLedgerWarning(`${roleLabel} 消息出现空页，轮数可能不完整。`);}
break;}
const ids=rows.map((r)=>r.dialogsId||r.dialogId||r.id||'').join('|');if(seen.has(ids)){complete=false;break;}
seen.add(ids);let allOlder=true;for(const r of rows){const m=ledgerEngine.normalizeMessage(r,role.id,bucket.id);if(!m){complete=false;continue;}
if(!Number.isFinite(m.created)){ordered=false;allOlder=false;}else{if(m.created>lastTime)ordered=false;lastTime=m.created;}
const eff=Math.max(m.created||0,m.updated||0);if(eff>=range.from-1800000)allOlder=false;if(!Number.isFinite(eff)|| (eff>=range.from-1800000&&m.created<range.to+1800000))collected.push(m);}
if(!ledgerHasMore(env,rows,page,80))break;if(ordered&&allOlder)break;if(page===1000){complete=false;pushLedgerWarning(`${roleLabel} 消息达到分页保护上限。`);}
await sleep(100);}
}finally{costLedger.data.messages=ledgerEngine.mergeMessageLists([...(costLedger.data.messages|| []),...collected]);}
return complete;}
async function scanLedgerReverse(range,manualIds=[]){const selection=manualIds.length
?{complete:true,roles:manualIds.map((id)=> {const fromLedger=(costLedger.data.roles|| []).find((r)=>r.id===id);const fromGlobal=state.roles.find((r)=>r.id===id);return fromLedger|| {id,name:fromGlobal?.name||id,lastSessionId:fromGlobal?.lastSessionId||''};}),}
:await scanRecentLedgerRoles(range);let complete=selection.complete;const targets=selection.roles;costLedger.data.lastCandidates=targets.map((r)=>r.id);updateLedgerProgress(`准备反查 ${targets.length} 个近期角色...`,40);if(!targets.length){pushLedgerWarning('该日期范围内没有近期聊天角色，未扫描角色详情。待归属流水已保留，可在设置里按角色补查。');return complete;}
try{costLedger.data.modelTree=await ledgerApiCall('/api/models/tree');}
catch{pushLedgerWarning('模型列表读取失败，可在设置里手动对应模型。');}
const buckets=new Map((costLedger.data.buckets|| []).map((b)=> [b.id,b]));for(let i=0;i<targets.length;i++ ){assertLedgerActive();const role=targets[i];const roleLabel=resolveLedgerRoleName(role.id,role.name);const rolePct=40+Math.round(((i+0.5)/Math.max(1,targets.length))*57);updateLedgerProgress(`反查近期角色 (${i+1}/${targets.length}) · ${roleLabel}`,rolePct);let archives=[];
try{archives=extractRowsFromPayload(await ledgerApiCall('/api/sessions/query_archives?characterId='+encodeURIComponent(role.id)));}
catch{complete=false;pushLedgerWarning(`${roleLabel} 存档列表读取失败，已保留其他结果。`);}
const tasks=[];if(realSessionId(role.lastSessionId)){const b={id:'current:'+role.id+':'+role.lastSessionId,name:'当前会话',characterId:role.id,sessionId:role.lastSessionId};buckets.set(b.id,b);tasks.push({b,buildPath:(p)=>`/api/dialogs/query?sessionId=${encodeURIComponent(role.lastSessionId)}&characterId=${encodeURIComponent(role.id)}&pageNum=${p}&pageSize=80`});}
for(const a of archives){const aid=a.archiveId??a.id;if(aid==null){complete=false;continue;}
const b={id:'archive:'+String(aid),archiveId:String(aid),characterId:role.id,sessionId:String(a.sourceSessionId||a.sessionId||''),name:String(a.remark||'存档 '+String(aid)),created:ledgerEngine.toStamp(a.createdAt),updated:ledgerEngine.toStamp(a.updatedAt),};buckets.set(b.id,b);if(!ledgerEngine.bucketMatchesRange(b,range))continue;
tasks.push({b,buildPath:(p)=>`/api/sessions/export/query_dialogs?archiveId=${encodeURIComponent(String(aid))}&pageNum=${p}&pageSize=80`});}
costLedger.data.messageCoverage||= {};for(const{b,buildPath}of tasks){const revision=b.archiveId?String(b.updated||b.created||''):String(role.lastInteracted||'');const cached=costLedger.data.messageCoverage[b.id];if(revision&&cached?.previewVersion===1&&cached?.revision===revision&&cached.from<=range.from&&cached.to>=range.to){
updateLedgerProgress(`复用已读记录 (${i+1}/${targets.length}) · ${roleLabel}`,rolePct);continue;}
try{if(await scanBucketDialogs(role,b,buildPath,range,rolePct)){costLedger.data.messageCoverage[b.id]={from:range.from,to:range.to,revision,previewVersion:1};}else complete=false;}catch{assertLedgerActive();complete=false;pushLedgerWarning(`${roleLabel} · ${b.name} 读取失败。`);}
}
costLedger.data.buckets=[...buckets.values()];if(i%5===0){await saveCostLedgerData();recomputeCostLedger(false);}
await sleep(120);}
return complete;}
async function runCostLedgerQuery(reverse,manualIds=[]){if(costLedger.busy)return;let range;try{range=readLedgerRange();}catch(e){showToast(e.message,'warn');return;}
costLedger.busy=true;state.ledgerBusy=true;costLedger.stop=false;costLedger.warnings=[];updateLedgerProgress(reverse?'正在启动口粮反查...':'正在刷新扣费流水...',3);let ledgerComplete=false,reverseComplete=false;let finalMsg='',finalTone='ok';try{const uid=await ensureLedgerAccount();costLedger.ops=await costLedgerDB('operations','getAll',uid,'account').catch(()=> []);
if(!costLedger.data.modelTree){try{costLedger.data.modelTree=await ledgerApiCall('/api/models/tree');}catch{}
}
ledgerComplete=await scanLedgerTransactions(range,reverse);await saveCostLedgerData();recomputeCostLedger(true);if(reverse)reverseComplete=await scanLedgerReverse(range,manualIds);const check=await currentAccountApiCall('/api/users/current',{method:'GET'});if(String(check.json?.data?.userId||'')!==uid)throw Error('查询期间账号变化，请重新核对');
const oldestStr=costLedger.data?.ledgerCoverage?.oldest
?`（流水最早至 ${new Date(costLedger.data.ledgerCoverage.oldest).toLocaleDateString('zh-CN')}）`
:'';finalMsg=ledgerComplete?`口粮统计查询完成${oldestStr}`:`查询完成（受平台 10 页上限影响，流水可能不完整）${oldestStr}`;finalTone=ledgerComplete?'ok':'warn';}catch(e){finalMsg=String(e?.message||e||'查询未完整结束');finalTone='warn';pushLedgerWarning('本次查询未完整结束，当前展示已读取及缓存的数据。');}finally{if(costLedger.data){costLedger.data.lastScan={from:range.from,to:range.to,ledgerComplete,reverseComplete,
at:Date.now(),warnings:[...costLedger.warnings],coverage:costLedger.data.ledgerCoverage,};await saveCostLedgerData();}
costLedger.busy=false;state.ledgerBusy=false;recomputeCostLedger(true);updateLedgerProgress(finalMsg||'查询完成',100,finalTone,true);}
}
function getEligibleLedgerBuckets(){let r;try{r=readLedgerRange();}catch{return[];}
return(costLedger.data?.buckets|| []).filter((b)=>ledgerEngine.bucketMatchesRange(b,r));}
function getScopedLedgerMessages(){const valid=new Set(getEligibleLedgerBuckets().map((b)=>b.id));return(costLedger.data?.messages|| [])
.map((m)=> ({...m,buckets:(m.buckets|| []).filter((b)=>valid.has(b))}))
.filter((m)=>m.buckets.length);}
function getSelectedLedgerRoles(){return[...(costLedger.root?.querySelectorAll('[data-role]:checked')|| [])].map((e)=>e.value);}
function getLedgerFilterOpts(){const allB=costLedger.root.querySelectorAll('[data-bucket]');const checkedB=[...costLedger.root.querySelectorAll('[data-bucket]:checked')];return{currency:costLedger.root.querySelector('#currency').value,characters:getSelectedLedgerRoles(),buckets:allB.length&&checkedB.length===allB.length?[]:checkedB.map((e)=>e.value),
includeInferred:costLedger.root.querySelector('#inferred').checked,};}
function formatLedgerMoney(centsVal){return(centsVal/100).toLocaleString('zh-CN',{minimumFractionDigits:0,maximumFractionDigits:2});}
function recomputeCostLedger(rebuildFilters=true){if(!costLedger.root|| !costLedger.data)return;let range;try{range=readLedgerRange();}catch{return;}
const txs=(costLedger.data.ledger|| [])
.filter((t)=>t.time>=range.from&&t.time<range.to)
.map((t)=> {const p=parseBillingModelLabel(t.model);return(p.name!==t.model|| (p.tokenUsage&& !t.tokenUsage))
?{...t,model:p.name,tokenUsage:t.tokenUsage||p.tokenUsage}
:t;});const catalog=getLedgerModelCatalog();const scopedMsgs=getScopedLedgerMessages();const windowMs=Number(costLedger.root.querySelector('#window').value)*1000;costLedger.assigned=ledgerEngine.matchTransactions(txs,scopedMsgs,costLedger.ops,new Map(costLedger.data.overrides|| []),catalog.aliases,windowMs);
costLedger.rounds=ledgerEngine.countVerifiedRounds(scopedMsgs).filter((r)=>r.time>=range.from&&r.time<range.to);if(rebuildFilters)buildCostLedgerFilters();renderCostLedgerTables();}
function getLedgerBucketItems(){const chars=getSelectedLedgerRoles();if(!chars.length||chars.every((id)=>id==='unassigned'))return[];const names=getLedgerNameMap();const rows=ledgerEngine.filterLedgerRows(costLedger.assigned,{...getLedgerFilterOpts(),buckets:[]});const map=new Map(
getEligibleLedgerBuckets()
.filter((b)=>chars.includes(b.characterId))
.map((b)=> [b.id,{...b,label:(chars.length>1?(names.get(b.characterId)||b.characterId)+' · ':'')+b.name+(b.archiveId?' #'+b.archiveId:''),}])
);for(const t of rows){const a=t.assignment;if(a?.sessionId&& !a.buckets.length){const id='session:'+a.sessionId;map.set(id,{id,characterId:a.characterId,sessionId:a.sessionId,label:(names.get(a.characterId)||a.characterId)+' · 未定存档'});}
}
return[...map.values()];}
function syncCostLedgerFilterButtons(){const root=costLedger.root;if(!root)return;const roleBoxes=[...root.querySelectorAll('[data-role]')];const roleChecked=roleBoxes.filter((e)=>e.checked);const rolesAllBtn=root.querySelector('#rolesAll');if(rolesAllBtn){const allChecked=roleBoxes.length>0&&roleChecked.length===roleBoxes.length;rolesAllBtn.disabled=roleBoxes.length===0;
rolesAllBtn.textContent=allChecked?'取消全选':'全选';rolesAllBtn.classList.toggle('is-on',allChecked);}
const unassignedBox=roleBoxes.find((e)=>e.value==='unassigned');const unassignedBtn=root.querySelector('#rolesUnassigned');if(unassignedBtn){unassignedBtn.hidden=!unassignedBox;const onlyUnassigned=Boolean(unassignedBox&&roleChecked.length===1&&roleChecked[0].value==='unassigned');unassignedBtn.classList.toggle('is-on',onlyUnassigned);}
const zeroBtn=root.querySelector('#rolesToggleZero');if(zeroBtn){zeroBtn.classList.toggle('is-on',Boolean(costLedger.showZeroRoles));}
const bucketBoxes=[...root.querySelectorAll('[data-bucket]')];const bucketChecked=bucketBoxes.filter((e)=>e.checked);const rolesClearBtn=root.querySelector('#rolesClear');if(rolesClearBtn){rolesClearBtn.disabled=roleChecked.length===0&&bucketChecked.length===0;}
const selectAllBtn=root.querySelector('#selectAll');if(selectAllBtn){const allBucketsChecked=bucketBoxes.length>0&&bucketChecked.length===bucketBoxes.length;selectAllBtn.disabled=bucketBoxes.length===0;selectAllBtn.textContent=allBucketsChecked?'取消全选':'全选';selectAllBtn.classList.toggle('is-on',allBucketsChecked);}
const selectNoneBtn=root.querySelector('#selectNone');if(selectNoneBtn){selectNoneBtn.disabled=bucketChecked.length===0;}
}
function buildCostLedgerBuckets(){const root=costLedger.root;const selected=new Set([...root.querySelectorAll('[data-bucket]:checked')].map((e)=>e.value));const list=getLedgerBucketItems();const wrapEl=root.querySelector('#bucketControlsWrap');if(wrapEl)wrapEl.hidden=!list.length;root.querySelector('#buckets').innerHTML=list.length
?list.map((b)=>`<label class="chip"><input type="checkbox" data-bucket value="${escHtml(b.id)}" ${selected.has(b.id)?'checked':''}><span>${escHtml(b.label)}</span></label>`).join('')
:'';root.querySelectorAll('[data-bucket]').forEach((e)=> {e.onchange=()=> {costLedger.viewPage=0;renderCostLedgerTables();};});syncCostLedgerFilterButtons();}
function buildCostLedgerFilters(){const root=costLedger.root;const names=getLedgerNameMap();const selected=new Set(getSelectedLedgerRoles());const currency=root.querySelector('#currency').value;const includeInferred=root.querySelector('#inferred').checked;
const rows=costLedger.assigned.filter((t)=> (currency==='all'||t.currency===Number(currency))&& (includeInferred|| !t.assignment|| ['official','manual'].includes(t.assignment.method)));const spendMap=new Map();const countMap=new Map();let unassignedCount=0;for(const t of rows){const cid=t.assignment?.characterId;if(!cid){unassignedCount++ ;continue;}
spendMap.set(cid,(spendMap.get(cid)||0)+t.cost);countMap.set(cid,(countMap.get(cid)||0)+1);}
const activeIds=[...new Set([...spendMap.keys(),...[...selected].filter((id)=>id!=='unassigned')])]
.sort((a,b)=> (spendMap.get(b)||0)-(spendMap.get(a)||0)|| (countMap.get(b)||0)-(countMap.get(a)||0));const zeroIds=[...new Set(costLedger.data.lastCandidates|| [])]
.filter((id)=>id&& !spendMap.has(id)&& !selected.has(id));const chipItems=[];if(unassignedCount>0||selected.has('unassigned')){chipItems.push({id:'unassigned',name:'待归属',cnt:unassignedCount,isUnassigned:true});}
for(const id of activeIds){chipItems.push({id,name:names.get(id)||resolveLedgerRoleName(id),cnt:countMap.get(id)||0});}
if(costLedger.showZeroRoles){for(const id of zeroIds){chipItems.push({id,name:names.get(id)||resolveLedgerRoleName(id),cnt:0,isZero:true});}
}
root.querySelector('#roles').innerHTML=chipItems.length
?chipItems.map((item)=>`<label class="chip ${item.isZero?'is-zero':''}"><input type="checkbox" data-role value="${escHtml(item.id)}" ${selected.has(item.id)?'checked':''}><span>${escHtml(item.name)}</span>${item.cnt>0?`<em class="chip-cnt">${item.cnt}</em>`:''}</label>`).join('')
:'<div class="lj-empty-tip">当前日期范围暂无有消耗的角色</div>';const zeroBtn=root.querySelector('#rolesToggleZero');if(zeroBtn){zeroBtn.hidden=!zeroIds.length;zeroBtn.textContent=costLedger.showZeroRoles?'收起无消耗':`显示无消耗 (${zeroIds.length})`;}
root.querySelectorAll('[data-role]').forEach((e)=> {e.onchange=()=> {root.querySelector('#buckets').innerHTML='';costLedger.viewPage=0;buildCostLedgerBuckets();renderCostLedgerTables();};});buildLedgerRolePools();buildCostLedgerBuckets();const catalog=getLedgerModelCatalog();const cleanLabels=[...new Set(rows.map((t)=>t.model).filter(Boolean))];
const allKnownModelIds=[...new Set([
...catalog.displayNames.keys(),...(costLedger.data.messages|| []).map((m)=>m.modelId).filter(Boolean),])];const isAutoMatched=(label)=> {const manualId=costLedger.data.manualModels?.[label];if(manualId)return true;const k=ledgerEngine.normalizeModelKey(label);for(const aliasSet of catalog.aliases.values()){if(aliasSet.has(k))return true;}
return false;};const unmatchedLabels=cleanLabels.filter((lb)=> !isAutoMatched(lb));const matchedLabels=cleanLabels.filter((lb)=>isAutoMatched(lb));const visibleLabels=costLedger.showAllModels?[...unmatchedLabels,...matchedLabels]:unmatchedLabels;const optionHtml=(curVal)=> {const opts=allKnownModelIds.map((id)=> {const disp=catalog.displayNames.get(id)||`模型 #${id}`;
return`<option value="${escHtml(id)}" ${curVal===id?'selected':''}>${escHtml(disp)}</option>`;}).join('');return`<option value="">自动匹配</option>${opts}`;};const summaryBarHtml=!cleanLabels.length
?'<div class="lj-empty-tip">查询后自动识别模型对应关系</div>'
:(unmatchedLabels.length===0
?`<div class="lj-model-bar ok"><span>✓ 模型已全部自动对应（共 ${cleanLabels.length} 个）</span><button type="button" class="mini-btn" id="toggleAllModels">${costLedger.showAllModels?'收起列表':'手动调整'}</button></div>`
:`<div class="lj-model-bar warn"><span>有 ${unmatchedLabels.length} 个模型待手动对应</span>${matchedLabels.length?`<button type="button" class="mini-btn" id="toggleAllModels">${costLedger.showAllModels?'仅看未对应':`查看全部 (${cleanLabels.length})`}</button>`:''}</div>`);const rowsHtml=visibleLabels.map((label)=> {const matched=isAutoMatched(label);
const curVal=costLedger.data.manualModels?.[label]||'';
return`<label class="lj-model-row">
        <span class="lj-model-name" title="${escHtml(label)}">${!matched?'<em class="badge warn" style="margin-right:4px;">待对应</em>':''}${escHtml(label)}</span>
        <select data-model="${escHtml(label)}">${optionHtml(curVal)}</select>
      </label>`;}).join('');root.querySelector('#models').innerHTML=summaryBarHtml+rowsHtml;
root.querySelector('#toggleAllModels')?.addEventListener('click',()=> {costLedger.showAllModels=!costLedger.showAllModels;buildCostLedgerFilters();});root.querySelectorAll('[data-model]').forEach((e)=> {e.onchange=()=> {if(e.value)costLedger.data.manualModels[e.dataset.model]=e.value;else delete costLedger.data.manualModels[e.dataset.model];void saveCostLedgerData();
recomputeCostLedger(true);};});}
function countFilteredRounds(chars,buckets){const roles=Array.isArray(chars)?chars:[];const chosen=new Set(buckets);return costLedger.rounds.filter((r)=>
(!roles.length||roles.includes(r.characterId))&&
(!chosen.size||r.buckets.some((b)=>chosen.has(b))||chosen.has('session:'+r.sessionId))
).length;}
function toggleSingleRoleFilter(roleId){const root=costLedger.root;if(!root)return;const current=getSelectedLedgerRoles();const shouldClear=current.length===1&&current[0]===roleId;const allBoxes=root.querySelectorAll('[data-role]');let found=false;allBoxes.forEach((box)=> {const match=!shouldClear&&box.value===roleId;box.checked=match;if(match)found=true;});
if(!shouldClear&& !found){costLedger.showZeroRoles=true;buildCostLedgerFilters();root.querySelectorAll('[data-role]').forEach((box)=> {box.checked=box.value===roleId;});}
root.querySelector('#buckets').innerHTML='';costLedger.viewPage=0;buildCostLedgerBuckets();renderCostLedgerTables();}
function renderCostLedgerTables(){if(!costLedger.root|| !costLedger.data)return;const root=costLedger.root;const opts=getLedgerFilterOpts();const names=getLedgerNameMap();const rows=ledgerEngine.filterLedgerRows(costLedger.assigned,opts);const all=ledgerEngine.filterLedgerRows(costLedger.assigned,{currency:opts.currency,includeInferred:opts.includeInferred});
const s=ledgerEngine.sumLedgerTotals(rows);const g=ledgerEngine.sumLedgerTotals(all);const roleCnt=new Set(all.map((t)=>t.assignment?.characterId).filter(Boolean)).size;const unassignedCnt=all.filter((t)=> !t.assignment).length;const covOldest=costLedger.data?.ledgerCoverage?.oldest
?` · 流水最早 ${new Date(costLedger.data.ledgerCoverage.oldest).toLocaleDateString('zh-CN')}`
:'';const hasFilter=opts.characters.length>0||opts.buckets.length>0;root.querySelector('#roleLabel').textContent=opts.characters.length
?`角色筛选 · 已选 ${opts.characters.length} 个`
:`角色筛选 · 全部 (${roleCnt} 个有消耗)`;
root.querySelector('#global').innerHTML=`
      <div class="lj-sum-row">
        <span class="lj-sum-tag">总计</span>
        <span class="lj-amt-free">猫粮 ${escHtml(formatLedgerMoney(g.free))}</span>
        <span class="lj-dot">·</span>
        <span class="lj-amt-paid">罐头 ${escHtml(formatLedgerMoney(g.paid))}</span>
      </div>
      <div class="lj-sum-sub">${roleCnt} 个角色 · 待归属 ${unassignedCnt} 笔${escHtml(covOldest)}</div>
    `;
const selNamesPreview=opts.characters.length===1
?(opts.characters[0]==='unassigned'?'待归属':(names.get(opts.characters[0])||opts.characters[0]))
:(opts.characters.length>1?`已选 ${opts.characters.length} 个角色`:'当前筛选');
root.querySelector('#summary').innerHTML=`
      <div class="lj-sum-row" style="justify-content:space-between;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="lj-sum-tag is-sel">${escHtml(selNamesPreview)}</span>
          <span class="lj-amt-free">猫粮 ${escHtml(formatLedgerMoney(s.free))}</span>
          <span class="lj-dot">·</span>
          <span class="lj-amt-paid">罐头 ${escHtml(formatLedgerMoney(s.paid))}</span>
        </div>
        ${hasFilter?'<button type="button" class="mini-btn" id="clearActiveFilter">清除筛选</button>':''}
      </div>
      <div class="lj-sum-sub">${rows.length} 笔流水 · 可核实 ${countFilteredRounds(opts.characters,opts.buckets)} 轮</div>
    `;
root.querySelector('#clearActiveFilter')?.addEventListener('click',()=> {root.querySelectorAll('[data-role],[data-bucket]').forEach((e)=> {e.checked=false;});root.querySelector('#buckets').innerHTML='';costLedger.viewPage=0;buildCostLedgerBuckets();renderCostLedgerTables();});
const cellNum=(val,cls)=>`<td class="num ${val>0?cls:'zero'}">${escHtml(formatLedgerMoney(val))}</td>`;const groupBy=(list,keyFn)=> {const map=new Map();for(const t of list){const k=keyFn(t);if(!map.has(k))map.set(k,[]);map.get(k).push(t);}
return[...map.entries()];};const roleGroups=groupBy(all,(t)=>t.assignment?.characterId||'unassigned')
.map(([id,list])=> ({id,list,totals:ledgerEngine.sumLedgerTotals(list)}))
.sort((a,b)=> {if(a.id==='unassigned'&&b.id!=='unassigned')return 1;if(b.id==='unassigned'&&a.id!=='unassigned')return-1;return(b.totals.free+b.totals.paid)-(a.totals.free+a.totals.paid);});const selectedRoleSet=new Set(opts.characters);root.querySelector('#roleTotals').innerHTML=roleGroups.map(({id,totals})=> {const isSel=selectedRoleSet.has(id);const label=id==='unassigned'
?'<span class="badge warn">待归属</span>'
:`<span class="role-link">${escHtml(names.get(id)||resolveLedgerRoleName(id))}</span>`;
return`<tr class="role-row ${isSel?'is-active':''}" data-toggle-role="${escHtml(id)}" title="点击筛选该角色流水，再次点击取消">
        <td>${label}</td>
        ${cellNum(totals.free,'lj-amt-free')}
        ${cellNum(totals.paid,'lj-amt-paid')}
        <td class="num">${id==='unassigned'?'—':countFilteredRounds([id],opts.buckets)}</td>
      </tr>`;
}).join('')||'<tr><td colspan="4" class="empty-td">暂无记录，点上方「查询」开始统计</td></tr>';root.querySelectorAll('[data-toggle-role]').forEach((tr)=> {tr.onclick=()=>toggleSingleRoleFilter(tr.dataset.toggleRole);});const modelGroups=groupBy(rows,(t)=>t.model)
.map(([name,list])=> ({name,list,totals:ledgerEngine.sumLedgerTotals(list)}))
.sort((a,b)=> (b.totals.free+b.totals.paid)-(a.totals.free+a.totals.paid));root.querySelector('#modelTotals').innerHTML=modelGroups
.map(({name,list,totals})=>`<tr><td>${escHtml(name)}</td><td class="num">${list.length}</td>${cellNum(totals.free,'lj-amt-free')}${cellNum(totals.paid,'lj-amt-paid')}</tr>`)
.join('')||'<tr><td colspan="4" class="empty-td">暂无记录</td></tr>';root.querySelector('#archiveTotals').innerHTML=getLedgerBucketItems()
.map((b)=> {const t=ledgerEngine.sumLedgerTotals(ledgerEngine.filterLedgerRows(rows,{buckets:[b.id]}));return`<tr><td>${escHtml(b.label)}</td>${cellNum(t.free,'lj-amt-free')}${cellNum(t.paid,'lj-amt-paid')}<td class="num">${countFilteredRounds([b.characterId],[b.id])}</td></tr>`;})
.join('')||'<tr><td colspan="4" class="empty-td">点击上方「角色消耗」任意角色行，或勾选角色后即可查看并筛选各存档明细</td></tr>';const methodLabels={official:'已关联',manual:'已确认',live:'实时匹配',time:'时间匹配',interval:'区间匹配'};const methodCls=(m)=> (m==='official'||m==='manual')?'ok':(m?'est':'warn');const sorted=[...rows].sort((a,b)=>b.time-a.time);const pages=Math.max(1,Math.ceil(rows.length/50));
costLedger.viewPage=Math.min(costLedger.viewPage,pages-1);root.querySelector('#page').textContent=`${costLedger.viewPage+1} / ${pages}`;root.querySelector('#prev').disabled=costLedger.viewPage<=0;root.querySelector('#next').disabled=costLedger.viewPage>=pages-1;
root.querySelector('#ledgerRows').innerHTML=sorted.slice(costLedger.viewPage*50,costLedger.viewPage*50+50).map((t)=> {const a=t.assignment;const amtCls=t.currency===1?'lj-amt-free':'lj-amt-paid';const tokSuffix=t.tokenUsage?` · ${t.tokenUsage}`:'';
return`<tr>
        <td>${escHtml(t.rawTime)}<br><small>${escHtml(t.model+tokSuffix)}</small></td>
        <td class="num ${amtCls}" style="white-space:nowrap;">${t.currency===1?'猫粮':'罐头'} ${escHtml(formatLedgerMoney(t.cost))}</td>
        <td>${a?escHtml(names.get(a.characterId)||resolveLedgerRoleName(a.characterId)):'<span class="muted">待归属</span>'}</td>
        <td>
          <span class="badge ${methodCls(a?.method)}">${a?methodLabels[a.method]:'待归属'}</span>
          <div class="actions">
            <button type="button" class="mini-btn" data-candidate="${escHtml(t.id)}">候选</button>
            <button type="button" class="mini-btn" data-assign="${escHtml(t.id)}">归属</button>
          </div>
        </td>
      </tr>`;
}).join('')||'<tr><td colspan="4" class="empty-td">暂无流水记录</td></tr>';root.querySelectorAll('[data-candidate]').forEach((e)=> {e.onclick=()=>openLedgerCandidateModal(e.dataset.candidate);});root.querySelectorAll('[data-assign]').forEach((e)=> {e.onclick=()=>openLedgerManualModal(e.dataset.assign);});syncCostLedgerFilterButtons();paintCostLedgerStatus();}
function saveLedgerOverride(txId,target){const m=new Map(costLedger.data.overrides|| []);m.set(txId,target);costLedger.data.overrides=[...m];void saveCostLedgerData();recomputeCostLedger(true);}
function openLedgerCandidateModal(txId,windowMs=300000){const t=costLedger.assigned.find((x)=>x.id===txId);if(!t)return;const root=costLedger.root,box=root.querySelector('#candidateModal');box.hidden=false;const names=getLedgerNameMap();const buckets=new Map(getEligibleLedgerBuckets().map((b)=> [b.id,b]));
const list=ledgerEngine.findCandidateMessages(t,getScopedLedgerMessages(),getLedgerModelCatalog().aliases,windowMs);
box.innerHTML=`<article>
      <div class="modal-head"><h3>候选消息</h3><button type="button" class="pill-btn" id="candidateClose">关闭</button></div>
      <div class="notice compact">${escHtml(t.rawTime)} · ${escHtml(t.model)} · <span class="${t.currency===1?'lj-amt-free':'lj-amt-paid'}">${t.currency===1?'猫粮':'罐头'} ${escHtml(formatLedgerMoney(t.cost))}</span></div>
      <div class="modal-bar"><label>时间范围 <select id="candidateWindow"><option value="120000">前后2分钟</option><option value="300000">前后5分钟</option><option value="1800000">前后30分钟</option></select></label><span class="meta">${list.length} 条候选</span></div>
      <div id="candidateList">${list.slice(0,30).map((c,i)=> {
const m=c.message;
return`<div class="candidate">
          <div class="cand-head"><strong>${escHtml(names.get(m.characterId)||resolveLedgerRoleName(m.characterId))}</strong><span class="badge ${c.modelMatched?'ok':'warn'}">${c.modelMatched?'同模型':'模型待核对'}</span></div>
          <div class="meta">${escHtml(new Date(m.created).toLocaleString('zh-CN'))} · 相差 ${Math.round(c.diff/1000)} 秒</div>
          <label class="cand-bucket">存档 <select data-candidate-bucket="${i}"><option value="">${m.buckets.length>1?'全部关联存档':'关联存档'}</option>${m.buckets.map((bid)=>`<option value="${escHtml(bid)}">${escHtml(buckets.get(bid)?.name||bid)}${buckets.get(bid)?.archiveId?' #'+escHtml(buckets.get(bid).archiveId):''}</option>`).join('')}</select></label>
          <h4>你</h4><pre>${escHtml(c.user?.preview||'未读取到提问')}</pre>
          <h4>角色</h4><pre>${escHtml(m.preview||'未读取正文，请重新查询')}</pre>
          <div class="cand-foot"><button type="button" class="pill-btn primary" data-confirm-candidate="${i}">确认归属此条</button></div>
        </div>`;
}).join('')||'<div class="lj-empty-tip" style="padding:18px 0;text-align:center;">该时间窗口内未找到对应消息，可调宽时间范围或改用手动归属</div>'}</div>
      ${list.length>30?'<small>仅展示前 30 条候选</small>':''}
    </article>`;box.querySelector('#candidateWindow').value=String(windowMs);box.querySelector('#candidateWindow').onchange=(e)=>openLedgerCandidateModal(txId,Number(e.target.value));
box.querySelector('#candidateClose').onclick=()=> {box.hidden=true;};box.onclick=(e)=> {if(e.target===box)box.hidden=true;};box.querySelectorAll('[data-confirm-candidate]').forEach((e)=> {e.onclick=()=> {const i=Number(e.dataset.confirmCandidate);const m=list[i].message;const b=box.querySelector(`[data-candidate-bucket="${i}"]`).value;
saveLedgerOverride(txId,{characterId:m.characterId,sessionId:m.sessionId,buckets:b?[b]:m.buckets,dialogId:m.dialogId});box.hidden=true;};});}
function buildLedgerRolePools(){const names=getLedgerNameMap();const toEntry=(r)=> {const disp=names.get(r.id)||resolveLedgerRoleName(r.id,r.name);const rawName=String(r.name||'');return{id:String(r.id),name:disp,rawName,searchKey:`${disp} ${rawName} ${r.id}`.toLocaleLowerCase('zh-CN'),};};const recentMap=new Map();for(const r of costLedger.data?.roles|| []){
if(!r?.id||recentMap.has(r.id))continue;recentMap.set(r.id,toEntry(r));}
const allMap=new Map(recentMap);for(const r of state.roles|| []){if(!r?.id||allMap.has(r.id))continue;allMap.set(r.id,toEntry(r));}
costLedger.recentRolePool=[...recentMap.values()];costLedger.allRolePool=[...allMap.values()];}
function attachLedgerRolePicker({wrapEl,inputEl,listEl,clearBtn=null,shadowRoot=null,outsideEl=null,batchSize=15,openOnFocus=true,getDefaultItems,getSearchItems,getSelectedId=()=>'',defaultBannerText='',emptyDefaultText='暂无角色记录',emptySearchText='未找到匹配角色',onPick=()=> {},onInputChange=()=> {},onEnter=null,}){
if(!wrapEl|| !inputEl|| !listEl)return{open(){},close(){},syncClear(){}};let currentMatches=[];let renderedCount=0;let isSearchDirty=false;let interactingScrollbar=false;const syncClear=()=> {if(clearBtn)clearBtn.hidden=!String(inputEl.value||'').length;};const makeItemHtml=(item,selectedId)=> {const isSel=Boolean(selectedId&&item.id===selectedId);
return`<button type="button" class="lj-sug-item${isSel?' is-selected':''}" data-pick-id="${escHtml(item.id)}" data-pick-name="${escHtml(item.name)}">
        <span class="lj-sug-name">${escHtml(item.name)}</span>
        <span class="lj-sug-id">${escHtml(item.id.slice(0,8))}</span>
      </button>`;};const makeFooterHtml=()=> {const total=currentMatches.length;
if(renderedCount<total){return`<button type="button" class="lj-sug-more is-action" data-load-more>继续下拉或点此加载下一组 15 个（已显示 ${renderedCount} / ${total}）</button>`;}
if(total>batchSize){return`<div class="lj-sug-more">已显示全部 ${total} 个角色</div>`;}
return'';};const appendNextBatch=()=> {if(renderedCount>=currentMatches.length)return;const selectedId=getSelectedId()||'';const slice=currentMatches.slice(renderedCount,renderedCount+batchSize);renderedCount+=slice.length;const oldMore=listEl.querySelector('.lj-sug-more');if(oldMore)oldMore.remove();listEl.insertAdjacentHTML(
'beforeend',slice.map((item)=>makeItemHtml(item,selectedId)).join('')+makeFooterHtml()
);};const renderList=(forceDefault=false)=> {const rawQ=forceDefault?'':String(inputEl.value||'').trim();const q=(isSearchDirty&&rawQ)?rawQ.toLocaleLowerCase('zh-CN'):'';const source=q?(getSearchItems()|| []):(getDefaultItems()|| []);currentMatches=q?source.filter((item)=>item.searchKey.includes(q)):source;renderedCount=0;listEl.scrollTop=0;if(!currentMatches.length){
listEl.innerHTML=`<div class="lj-sug-more">${escHtml(q?emptySearchText:emptyDefaultText)}</div>`;listEl.hidden=false;return;}
const banner=(!q&&defaultBannerText)
?`<div class="lj-sug-head">${escHtml(defaultBannerText.replace('{n}',String(currentMatches.length)))}</div>`
:(q?`<div class="lj-sug-head">全部角色搜索结果（共 ${currentMatches.length} 个）</div>`:'');listEl.innerHTML=banner;appendNextBatch();listEl.hidden=false;};const close=()=> {listEl.hidden=true;listEl.innerHTML='';currentMatches=[];renderedCount=0;isSearchDirty=false;};listEl.addEventListener('scroll',()=> {if(listEl.hidden||renderedCount>=currentMatches.length)return;
if(listEl.scrollTop+listEl.clientHeight>=listEl.scrollHeight-28){appendNextBatch();}
});listEl.addEventListener('mousedown',(ev)=> {const pickBtn=ev.target.closest?.('[data-pick-id]');if(pickBtn){ev.preventDefault();const id=pickBtn.dataset.pickId||'';const name=pickBtn.dataset.pickName||'';inputEl.value=name;isSearchDirty=false;syncClear();close();onPick(id,name);return;}
const moreBtn=ev.target.closest?.('[data-load-more]');if(moreBtn){ev.preventDefault();appendNextBatch();return;}
interactingScrollbar=true;const release=()=> {interactingScrollbar=false;};W.addEventListener('mouseup',release,{once:true});W.addEventListener('pointerup',release,{once:true});});if(openOnFocus){inputEl.addEventListener('focus',()=> {renderList(!isSearchDirty);});}
inputEl.addEventListener('click',()=> {if(listEl.hidden)renderList(!isSearchDirty);});inputEl.addEventListener('input',()=> {isSearchDirty=true;syncClear();onInputChange(inputEl.value);renderList(false);});inputEl.addEventListener('blur',()=> {setTimeout(()=> {if(interactingScrollbar)return;const active=shadowRoot?.activeElement;if(active&&wrapEl.contains(active))return;
close();},130);});inputEl.addEventListener('keydown',(e)=> {if(e.key==='Escape'){if(!listEl.hidden){e.stopPropagation();close();}
}else if(e.key==='Enter'&&onEnter){e.preventDefault();close();onEnter();}
});if(clearBtn){clearBtn.addEventListener('mousedown',(ev)=> {ev.preventDefault();inputEl.value='';isSearchDirty=false;syncClear();onInputChange('');inputEl.focus({preventScroll:true});renderList(true);});}
if(outsideEl){outsideEl.addEventListener('pointerdown',(ev)=> {if(listEl.hidden)return;const path=typeof ev.composedPath==='function'?ev.composedPath():[];if(path.includes(wrapEl)||wrapEl.contains(ev.target))return;close();});}
syncClear();return{open:()=>renderList(true),close,syncClear};}
function openLedgerManualModal(txId){const row=costLedger.assigned.find((t)=>t.id===txId);if(!row)return;buildLedgerRolePools();const box=costLedger.root.querySelector('#manual');const prevFocus=costLedger.root.activeElement;costLedger.root.querySelector('#candidateModal').hidden=true;
const close=()=> {box.hidden=true;if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true});};const names=getLedgerNameMap();
box.innerHTML=`<article role="dialog" aria-modal="true" aria-labelledby="manualTitle">
      <div class="modal-head"><h3 id="manualTitle">修改归属</h3><button type="button" class="pill-btn" id="manualClose">关闭</button></div>
      <div class="notice compact">${escHtml(row.rawTime)} · ${escHtml(row.model)} · <span class="${row.currency===1?'lj-amt-free':'lj-amt-paid'}">${row.currency===1?'猫粮':'罐头'} ${escHtml(formatLedgerMoney(row.cost))}</span></div>
      <div class="manual-fields">
        <div class="manual-field">
          <span class="manual-lbl">角色</span>
          <div class="lj-extra-wrap" id="manualRoleWrap">
            <div class="lj-pick-box">
              <input id="manualRoleInput" type="text" autocomplete="off" placeholder="点选近期扫出的角色，或输入关键词搜索全部角色...">
              <button type="button" class="lj-pick-clear" id="manualRoleClear" title="清空当前输入" hidden>×</button>
            </div>
            <div id="manualRoleSuggest" class="lj-suggest" hidden></div>
          </div>
        </div>
        <label>存档 <select id="manualBucket"><option value="">存档未定</option></select></label>
      </div>
      <div id="manualError" role="status"></div>
      <div class="modal-foot"><button type="button" class="pill-btn danger-soft" id="manualReset">清除归属</button><button type="button" class="pill-btn primary" id="manualSave">确认保存</button></div>
    </article>`;
const articleEl=box.querySelector('article');const roleWrap=box.querySelector('#manualRoleWrap');const roleInp=box.querySelector('#manualRoleInput');const roleClear=box.querySelector('#manualRoleClear');const roleSuggest=box.querySelector('#manualRoleSuggest');const bucketSel=box.querySelector('#manualBucket');let selectedRoleId='';const refreshBucketsForRole=(roleId)=> {
box.querySelector('#manualError').textContent='';bucketSel.innerHTML='<option value="">存档未定</option>'+(roleId
?getEligibleLedgerBuckets()
.filter((b)=>b.characterId===roleId)
.map((b)=>`<option value="${escHtml(b.id)}">${escHtml(b.name)}${b.archiveId?' #'+escHtml(b.archiveId):''}</option>`).join('')
:'');};const picker=attachLedgerRolePicker({wrapEl:roleWrap,inputEl:roleInp,listEl:roleSuggest,clearBtn:roleClear,shadowRoot:costLedger.root,outsideEl:articleEl,batchSize:15,openOnFocus:false,getDefaultItems:()=>costLedger.recentRolePool|| [],getSearchItems:()=>costLedger.allRolePool|| [],getSelectedId:()=>selectedRoleId,defaultBannerText:'近期聊天扫出的角色（共 {n} 个 · 输入关键词可搜全部角色）',
emptyDefaultText:'近期聊天暂无扫出的角色，请输入关键词搜索全部角色',emptySearchText:'未在全部角色中找到匹配项',onPick:(id)=> {selectedRoleId=id;refreshBucketsForRole(id);},onInputChange:()=> {selectedRoleId='';refreshBucketsForRole('');},});const prior=new Map(costLedger.data.overrides|| []).get(txId)||row.assignment;if(prior?.characterId){selectedRoleId=String(prior.characterId);
roleInp.value=names.get(selectedRoleId)||resolveLedgerRoleName(selectedRoleId);picker.syncClear();refreshBucketsForRole(selectedRoleId);if(prior.buckets?.length===1&& [...bucketSel.options].some((o)=>o.value===prior.buckets[0])){bucketSel.value=prior.buckets[0];}
}
box.querySelector('#manualSave').onclick=()=> {let targetId=selectedRoleId;if(!targetId&&String(roleInp.value||'').trim()){const qLow=String(roleInp.value).trim().toLocaleLowerCase('zh-CN');const exact=(costLedger.allRolePool|| []).filter((item)=>item.name.toLocaleLowerCase('zh-CN')===qLow||item.rawName.toLocaleLowerCase('zh-CN')===qLow||item.id===roleInp.value.trim());
if(exact.length===1)targetId=exact[0].id;}
if(!targetId){box.querySelector('#manualError').textContent='请从下拉列表选择角色';roleInp.focus();picker.open();return;}
const b=(costLedger.data.buckets|| []).find((x)=>x.id===bucketSel.value);saveLedgerOverride(txId,{characterId:targetId,sessionId:b?.sessionId||'',buckets:b?[b.id]:[]});close();};box.querySelector('#manualReset').onclick=()=> {costLedger.data.overrides=(costLedger.data.overrides|| []).filter(([key])=>key!==txId);void saveCostLedgerData();recomputeCostLedger(true);close();};
box.querySelector('#manualClose').onclick=close;box.onclick=(e)=> {if(e.target===box)close();};box.onkeydown=(e)=> {if(e.key==='Escape'){e.stopPropagation();close();}};box.hidden=false;roleInp.focus({preventScroll:true});}
function paintCostLedgerStatus(){if(!costLedger.root)return;const root=costLedger.root;let range;try{range=readLedgerRange();}catch{}
const last=costLedger.data?.lastScan;const warnings=[...costLedger.warnings];if(!costLedger.busy){if(range&& (!last||range.from<last.from||range.to>last.to))warnings.push('所选日期尚未查询，点上方「查询」开始统计');if(last&& !last.ledgerComplete)warnings.push('受平台 10 页限制，流水可能不完整');}
const warnEl=root.querySelector('#warnings');if(warnEl){const uniq=[...new Set(warnings.map((s)=>s.split(/[。；]/)[0].slice(0,56)))].slice(0,2);warnEl.textContent=uniq.join(' · ');warnEl.hidden=!uniq.length;}
root.querySelectorAll('[data-run]').forEach((e)=> {e.disabled=costLedger.busy;});const stopBtn=root.querySelector('#stop');if(stopBtn)stopBtn.disabled=!costLedger.busy;root.querySelectorAll('#start,#end').forEach((e)=> {e.disabled=costLedger.busy;});}
function resolveExtraRoleInputToId(rawInput){const q=String(rawInput||'').trim();if(!q)return'';const allRoles=[...(costLedger.data?.roles|| []),...state.roles].filter((r)=>r?.id);const byId=allRoles.find((r)=>r.id===q);if(byId)return byId.id;const qLow=q.toLocaleLowerCase('zh-CN');const exact=allRoles.find((r)=> {
const disp=resolveLedgerRoleName(r.id,r.name).toLocaleLowerCase('zh-CN');return disp===qLow||String(r.name||'').toLocaleLowerCase('zh-CN')===qLow;});if(exact)return exact.id;const fuzzy=allRoles.find((r)=>resolveLedgerRoleName(r.id,r.name).toLocaleLowerCase('zh-CN').includes(qLow));if(fuzzy)return fuzzy.id;if(/^[0-9a-f-]{12,}$/i.test(q))return q;return'';}
function attachCostLedgerHost(){if(costLedger.host&&listEl){if(costLedger.host.parentNode!==listEl)listEl.replaceChildren(costLedger.host);costLedger.host.hidden=false;}
}
async function openCostLedgerView(){if(!panel|| !listEl)return;state.view='ledger';panel.hidden=false;renderHeader();renderControls();listEl.classList.remove('is-home');if(costLedger.host){attachCostLedgerHost();if(!costLedger.busy){try{await ensureLedgerAccount();recomputeCostLedger(true);}
catch(e){showToast(e.message,'warn');}
}
return;}
const hostEl=document.createElement('div');costLedger.host=hostEl;hostEl.id='cmh-cost-ledger';hostEl.style.cssText='display:block;width:100%;min-width:0';const root=hostEl.attachShadow({mode:'open'});costLedger.root=root;
root.innerHTML=`<style>
      :host([hidden]),[hidden]{display:none!important}
      *{box-sizing:border-box}
      button,input,select{font-family:inherit}
      section{width:100%;display:flex;flex-direction:column;gap:9px;color:#4C4340;font:12px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",system-ui,sans-serif}
      .lj-card{padding:10px 11px;border-radius:16px;background:rgba(255,255,255,0.88);border:1px solid rgba(255,255,255,0.96);box-shadow:0 4px 14px rgba(112,134,160,0.07),0 1px 2px rgba(62,52,49,0.03);display:flex;flex-direction:column;gap:8px}
      .lj-dates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
      .lj-date-lbl{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:#677A8F;min-width:0}
      .lj-date-lbl span{flex:0 0 auto}
      input[type=date],input[type=text],#extraRole,select{flex:1;min-width:0;padding:5.5px 9px;font-size:11.5px;font-weight:600;color:#3E3431;background:rgba(244,247,252,0.92);border:1px solid rgba(203,216,232,0.78);border-radius:11px;outline:none;transition:border-color .15s,background .15s}
      input:focus,select:focus{background:#ffffff;border-color:#84A9D6;box-shadow:0 0 0 2.5px rgba(132,169,214,0.20)}
      input:disabled,select:disabled{opacity:0.55;cursor:not-allowed}
      .lj-btn-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
      .pill-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:5.5px 12px;border-radius:999px;border:1px solid rgba(208,220,236,0.88);background:rgba(255,255,255,0.92);color:#4C4340;font-size:11.5px;font-weight:700;line-height:1.25;cursor:pointer;white-space:nowrap;box-shadow:0 2px 7px rgba(102,124,150,0.08);transition:all .15s ease}
      .pill-btn:hover:not(:disabled){background:#ffffff;color:#4E76A8;transform:translateY(-0.5px)}
      .pill-btn:disabled{opacity:0.45;cursor:not-allowed}
      .pill-btn.primary{background:linear-gradient(135deg,#95B7DF 0%,#7EA5D5 100%);color:#ffffff;border-color:transparent;box-shadow:0 3px 10px rgba(126,165,213,0.32)}
      .pill-btn.primary:hover:not(:disabled){filter:brightness(1.03);color:#ffffff}
      .pill-btn.sky{background:linear-gradient(135deg,#EAF2FA,#E2EEF9);color:#4A71A3;border-color:rgba(176,202,232,0.85)}
      .pill-btn.sky:hover:not(:disabled){background:#DCEAF8;color:#3B6396}
      .pill-btn.danger:not(:disabled){background:linear-gradient(135deg,#E5929F 0%,#D47888 100%);color:#ffffff;border-color:transparent;box-shadow:0 3px 10px rgba(212,120,136,0.28)}
      .pill-btn.danger-soft{background:#FDF2F4;color:#B85265;border-color:rgba(235,190,198,0.85)}
      .pill-btn.danger-soft:hover:not(:disabled){background:#D47888;color:#ffffff;border-color:transparent}
      .pill-btn.sm{padding:3.5px 9px;font-size:10.5px}
      .pill-btn.flex1{flex:1;min-width:0}
      .pill-btn.push-right{margin-left:auto}
      .pill-btn.is-on{background:linear-gradient(135deg,#95B7DF 0%,#7EA5D5 100%);color:#ffffff;border-color:transparent;box-shadow:0 2px 8px rgba(126,165,213,0.30)}
      .pill-btn.is-on:hover:not(:disabled){filter:brightness(1.03);color:#ffffff}
      .lj-extra-wrap{display:flex;flex-direction:column;gap:5px}
      .lj-pick-box{position:relative;display:flex;align-items:center;flex:1;min-width:0}
      .lj-pick-box input{width:100%;padding-right:26px}
      .lj-pick-clear{position:absolute;right:6px;width:18px;height:18px;padding:0;border:0;border-radius:50%;background:rgba(216,226,238,0.75);color:#5A6E86;font-size:12px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background .12s}
      .lj-pick-clear:hover{background:#C9D9EC;color:#3E3431}
      .lj-suggest{border-radius:12px;background:rgba(255,255,255,0.97);border:1px solid rgba(188,208,232,0.86);box-shadow:0 6px 18px rgba(84,108,136,0.14);max-height:184px;overflow-y:auto;padding:4px;display:flex;flex-direction:column;gap:2px}
      .lj-suggest::-webkit-scrollbar{width:4px}
      .lj-suggest::-webkit-scrollbar-thumb{background:rgba(164,188,216,0.72);border-radius:999px}
      .lj-sug-head{padding:3.5px 8px 4px;font-size:10px;font-weight:700;color:#6E88A8;border-bottom:1px dashed rgba(212,224,238,0.8);margin-bottom:2px}
      .lj-sug-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5.5px 8px;border:0;border-radius:9px;background:transparent;color:#3E3431;font-size:11.5px;text-align:left;cursor:pointer;transition:background .12s}
      .lj-sug-item:hover{background:#EAF2FA;color:#3B6396}
      .lj-sug-item.is-selected{background:#E2EEF9;color:#365F94}
      .lj-sug-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:650}
      .lj-sug-id{flex:0 0 auto;font-size:9.5px;color:#8A96A6;font-family:ui-monospace,SFMono-Regular,monospace}
      .lj-sug-more{width:100%;border:0;background:transparent;padding:5px 8px;border-radius:8px;font-size:10px;color:#7B8FA6;text-align:center}
      .lj-sug-more.is-action{cursor:pointer;color:#4E76A8;font-weight:700;background:rgba(234,242,250,0.65)}
      .lj-sug-more.is-action:hover{background:#E1ECF8}
      .manual-field{display:flex;flex-direction:column;gap:4px}
      .manual-lbl{font-size:11px;font-weight:750;color:#3E3431}
      #warnings{padding:6px 10px;border-radius:12px;background:rgba(253,243,225,0.92);border:1px solid rgba(232,194,136,0.78);color:#9A6320;font-size:10.5px;font-weight:650;line-height:1.45}
      .notice{padding:8px 11px;border-radius:14px;background:rgba(255,255,255,0.88);border:1px solid rgba(255,255,255,0.96);box-shadow:0 3px 12px rgba(112,134,160,0.07);display:flex;flex-direction:column;gap:3px}
      .notice.compact{font-size:11px;color:#554D4A;padding:7px 10px;background:rgba(244,247,252,0.92);border:1px solid rgba(208,220,236,0.78);box-shadow:none}
      .lj-sum-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:12px;font-weight:800;font-variant-numeric:tabular-nums}
      .lj-sum-tag{padding:1px 7px;border-radius:999px;background:#EAF2FA;color:#4E76A8;font-size:10px;font-weight:800}
      .lj-sum-tag.is-sel{background:#EFEFF9;color:#6B72A8}
      .lj-sum-sub{font-size:10.5px;color:#7D7774;font-variant-numeric:tabular-nums}
      .lj-dot{color:#B8C3D1}
      .lj-amt-free{color:#4877B0;font-weight:800}
      .lj-amt-paid{color:#C94D68;font-weight:800}
      .lj-filter-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
      .lj-filter-row select{flex:0 0 auto;min-width:108px;border-radius:999px;padding:5px 11px;background:rgba(255,255,255,0.90)}
      .lj-chk-pill{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,0.88);border:1px solid rgba(208,220,236,0.85);font-size:11px;font-weight:700;color:#4C4340;cursor:pointer;user-select:none}
      .lj-chk-pill input{accent-color:#7EA5D5;margin:0}
      details.lj-fold{border-radius:15px;background:rgba(255,255,255,0.86);border:1px solid rgba(255,255,255,0.96);box-shadow:0 3px 12px rgba(112,134,160,0.07);overflow:hidden}
      details.lj-fold > summary{list-style:none;cursor:pointer;padding:8px 11px;font-size:12px;font-weight:800;color:#3E3431;display:flex;align-items:center;justify-content:space-between;user-select:none;background:rgba(242,246,252,0.58)}
      details.lj-fold > summary::-webkit-details-marker{display:none}
      details.lj-fold > summary::after{content:'▸';color:#7D98B8;font-size:11px;transition:transform .16s ease}
      details.lj-fold[open] > summary::after{transform:rotate(90deg)}
      details.lj-fold[open] > summary{border-bottom:1px dashed rgba(208,220,234,0.72)}
      .lj-fold-body{padding:8px 10px;display:flex;flex-direction:column;gap:7px}
      #roles,#buckets{display:flex;flex-wrap:wrap;gap:5px;max-height:156px;overflow-y:auto}
      #roles::-webkit-scrollbar,#buckets::-webkit-scrollbar{width:3.5px}
      #roles::-webkit-scrollbar-thumb,#buckets::-webkit-scrollbar-thumb{background:rgba(164,188,216,0.65);border-radius:999px}
      .chip{display:inline-flex;align-items:center;gap:4px;padding:3.5px 8.5px;border-radius:999px;border:1px solid rgba(212,224,238,0.85);background:#F7FAFD;color:#4C4340;font-size:11px;font-weight:600;cursor:pointer;user-select:none;transition:all .14s}
      .chip.is-zero{opacity:0.72;background:#FAF8F6}
      .chip input{accent-color:#7EA5D5;margin:0}
      .chip-cnt{font-style:normal;font-size:9.5px;color:#7B93B2;background:rgba(234,242,250,0.9);padding:0 5px;border-radius:999px;font-variant-numeric:tabular-nums}
      .chip:has(input:checked){background:#EAF2FA;border-color:#8BB0DC;color:#3B6396;font-weight:700}
      .lj-section-card{border-radius:16px;background:rgba(255,255,255,0.88);border:1px solid rgba(255,255,255,0.96);box-shadow:0 4px 14px rgba(112,134,160,0.07);overflow:hidden}
      .lj-sec-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;background:rgba(242,246,252,0.62);border-bottom:1px dashed rgba(208,220,234,0.72)}
      .lj-sec-head h3{margin:0;font-size:12.5px;font-weight:800;color:#3E3431}
      .lj-sec-hint{font-size:10px;color:#7E93AD;font-weight:600}
      .lj-pager{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;color:#677A8F;font-variant-numeric:tabular-nums}
      .table{overflow-x:auto}
      table{border-collapse:collapse;width:100%;font-size:11.5px}
      th{padding:6px 8px;text-align:left;font-size:10.5px;font-weight:750;color:#677A8F;background:rgba(244,247,252,0.72);border-bottom:1px solid rgba(216,226,240,0.78);white-space:nowrap}
      td{padding:6.5px 8px;text-align:left;border-bottom:1px dashed rgba(216,226,240,0.68);vertical-align:top;word-break:break-word;color:#3E3431}
      tr:last-child td{border-bottom:0}
      tr.role-row{cursor:pointer;transition:background .14s ease}
      tr.role-row:hover td{background:rgba(234,242,250,0.58)}
      tr.role-row.is-active td{background:rgba(222,236,252,0.88)}
      tr.role-row.is-active .role-link{color:#3B6396;font-weight:800}
      td.num,th.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
      td.zero{color:#A8A29E;font-weight:500}
      td.empty-td{text-align:center;color:#9C9694;padding:16px 8px;font-size:11px}
      #ledgerRows td:first-child{min-width:104px;font-size:10.5px;line-height:1.4}
      small,.meta,.muted{color:#8A8481;font-size:10px}
      .badge{display:inline-flex;align-items:center;padding:1px 6px;border-radius:999px;font-size:9.5px;font-weight:700;white-space:nowrap;background:#EDF3FA;color:#557CAB}
      .badge.ok{background:#EAF5EE;color:#488261}
      .badge.est{background:#EAF2FA;color:#4E76A8}
      .badge.warn{background:#FDF3E1;color:#A6732C}
      .actions{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
      .mini-btn{padding:2px 7.5px;border-radius:999px;border:1px solid rgba(196,214,236,0.8);background:#F4F8FD;color:#557CAB;font-size:9.5px;font-weight:700;cursor:pointer;white-space:nowrap;transition:all .14s}
      .mini-btn:hover{background:#84A9D6;color:#ffffff;border-color:transparent}
      #models{display:flex;flex-direction:column;gap:6px;padding-top:4px;border-top:1px dashed rgba(208,220,234,0.72)}
      .lj-model-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;border-radius:11px;font-size:11px;font-weight:700}
      .lj-model-bar.ok{background:#EAF5EE;color:#488261}
      .lj-model-bar.warn{background:#FDF3E1;color:#A6732C}
      .lj-model-row{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:#4C4340}
      .lj-model-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .lj-model-row select{flex:0 0 52%;padding:4px 8px;font-size:11px}
      .lj-empty-tip{font-size:10.5px;color:#9C9694;padding:2px 0}
      #manual,#candidateModal{position:fixed;inset:0;background:rgba(62,52,49,0.24);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px;z-index:40}
      #manual article,#candidateModal article{width:100%;max-height:90%;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:13px;border-radius:20px;background:linear-gradient(175deg,rgba(232,240,249,0.97),rgba(250,248,245,0.99));border:1.5px solid rgba(255,255,255,0.96);box-shadow:0 18px 44px rgba(72,92,118,0.26);color:#4C4340;font-size:11.5px}
      .modal-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .modal-head h3{margin:0;font-size:13.5px;font-weight:800;color:#3E3431}
      .modal-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
      .modal-foot{display:flex;align-items:center;justify-content:flex-end;gap:6px;margin-top:4px}
      .manual-fields{display:flex;flex-direction:column;gap:8px}
      .manual-fields label{display:flex;flex-direction:column;gap:4px;font-size:11px;font-weight:750;color:#3E3431}
      #manualError{color:#C25567;font-size:11px;font-weight:700}
      .candidate{padding:9px 10px;border-radius:13px;background:rgba(255,255,255,0.90);border:1px solid rgba(212,224,238,0.85);display:flex;flex-direction:column;gap:5px;margin-bottom:7px}
      .cand-head{display:flex;align-items:center;justify-content:space-between;gap:6px}
      .cand-bucket{display:flex;align-items:center;gap:6px;font-size:10.5px;font-weight:700;color:#554D4A}
      .candidate h4{margin:3px 0 0;font-size:10.5px;font-weight:800;color:#5479A8}
      .cand-foot{display:flex;justify-content:flex-end;margin-top:2px}
      pre{white-space:pre-wrap;overflow-wrap:anywhere;font:11.5px/1.55 inherit;background:#F6F8FC;border:1px solid rgba(214,226,240,0.72);border-radius:10px;padding:7px 9px;margin:0;color:#3D3532;max-height:140px;overflow:auto}
      @media(max-width:420px){.lj-dates{grid-template-columns:1fr}}
    </style>
    <section>
      <div class="lj-card">
        <div class="lj-dates">
          <label class="lj-date-lbl"><span>开始</span><input id="start" type="date" value="${ledgerDateStr(-6)}"></label>
          <label class="lj-date-lbl"><span>结束</span><input id="end" type="date" value="${ledgerDateStr()}"></label>
        </div>
        <div class="lj-btn-row">
          <button type="button" class="pill-btn primary flex1" id="query" data-run>查询</button>
          <button type="button" class="pill-btn sky" id="refresh" data-run>刷新流水</button>
          <button type="button" class="pill-btn danger" id="stop" disabled>停止</button>
          <button type="button" class="pill-btn" id="export">导出</button>
        </div>
      </div>
      <div id="warnings" hidden></div>
      <div id="global" class="notice"></div>
      <div class="lj-filter-row">
        <select id="currency" aria-label="币种"><option value="all">全部币种</option><option value="1">猫粮</option><option value="2">罐头</option></select>
        <label class="lj-chk-pill" title="包含系统按时间与模型自动匹配到角色的扣费；取消勾选仅保留官方直连或你手动确认的记录"><input type="checkbox" id="inferred" checked><span>含自动匹配</span></label>
      </div>
      <div class="lj-section-card">
        <div class="lj-sec-head"><h3>角色消耗</h3><span class="lj-sec-hint">点任意角色筛选</span></div>
        <div class="table"><table><thead><tr><th>角色</th><th class="num">猫粮</th><th class="num">罐头</th><th class="num">可核实轮数</th></tr></thead><tbody id="roleTotals"></tbody></table></div>
      </div>
      <div id="summary" class="notice"></div>
      <details class="lj-fold" id="roleFold">
        <summary id="roleLabel">角色筛选 · 全部</summary>
        <div class="lj-fold-body">
          <div class="lj-btn-row">
            <button type="button" class="pill-btn sm" id="rolesAll">全选</button>
            <button type="button" class="pill-btn sm" id="rolesUnassigned">仅待归属</button>
            <button type="button" class="pill-btn sm" id="rolesToggleZero" hidden>显示无消耗</button>
            <button type="button" class="pill-btn sm push-right" id="rolesClear">重置</button>
          </div>
          <div id="roles"></div>
        </div>
      </details>
      <details class="lj-fold">
        <summary>存档筛选与明细</summary>
        <div class="lj-fold-body" id="bucketControlsWrap" hidden>
          <div class="lj-btn-row">
            <button type="button" class="pill-btn sm" id="selectAll">全选</button>
            <button type="button" class="pill-btn sm push-right" id="selectNone">重置</button>
          </div>
          <div id="buckets"></div>
        </div>
        <div class="table"><table><thead><tr><th>存档</th><th class="num">猫粮</th><th class="num">罐头</th><th class="num">可核实轮数</th></tr></thead><tbody id="archiveTotals"></tbody></table></div>
      </details>
      <details class="lj-fold">
        <summary>模型消耗</summary>
        <div class="table"><table><thead><tr><th>模型</th><th class="num">笔数</th><th class="num">猫粮</th><th class="num">罐头</th></tr></thead><tbody id="modelTotals"></tbody></table></div>
      </details>
      <details class="lj-fold">
        <summary>高级设置与补查</summary>
        <div class="lj-fold-body">
          <label class="lj-date-lbl"><span>匹配范围</span><select id="window"><option value="30">前后30秒</option><option value="120" selected>前后2分钟</option><option value="300">前后5分钟</option></select></label>
          <div class="lj-extra-wrap" id="extraRoleWrap">
            <div class="lj-btn-row">
              <div class="lj-pick-box">
                <input id="extraRole" type="text" autocomplete="off" placeholder="点选近期扫出的角色，或输入关键词搜索全部角色...">
                <button type="button" class="lj-pick-clear" id="extraRoleClear" title="清空当前输入" hidden>×</button>
              </div>
              <button type="button" class="pill-btn sky sm" id="extraQuery" data-run>补查</button>
            </div>
            <div id="extraSuggest" class="lj-suggest" hidden></div>
          </div>
          <div id="models"></div>
        </div>
      </details>
      <div class="lj-section-card">
        <div class="lj-sec-head">
          <h3>扣费流水</h3>
          <div class="lj-pager"><button type="button" class="pill-btn sm" id="prev">上一页</button><span id="page">1 / 1</span><button type="button" class="pill-btn sm" id="next">下一页</button></div>
        </div>
        <div class="table"><table><thead><tr><th>时间 / 模型</th><th class="num">扣费</th><th>角色</th><th>归属</th></tr></thead><tbody id="ledgerRows"></tbody></table></div>
      </div>
    </section>
    <div id="manual" hidden></div>
    <div id="candidateModal" hidden></div>`;
attachCostLedgerHost();root.querySelector('#query').onclick=()=>void runCostLedgerQuery(true);root.querySelector('#refresh').onclick=()=>void runCostLedgerQuery(false);root.querySelector('#stop').onclick=()=> {costLedger.stop=true;updateLedgerProgress('正在停止口粮反查...',null,'warn',true);};const extraWrap=root.querySelector('#extraRoleWrap');
const extraInp=root.querySelector('#extraRole');const extraClear=root.querySelector('#extraRoleClear');const extraSuggest=root.querySelector('#extraSuggest');const extraPicker=attachLedgerRolePicker({wrapEl:extraWrap,inputEl:extraInp,listEl:extraSuggest,clearBtn:extraClear,shadowRoot:root,outsideEl:root,batchSize:15,openOnFocus:true,
getDefaultItems:()=>costLedger.recentRolePool|| [],getSearchItems:()=>costLedger.allRolePool|| [],getSelectedId:()=>costLedger.pickedExtraRoleId||'',defaultBannerText:'近期聊天扫出的角色（共 {n} 个 · 输入关键词可搜全部角色）',emptyDefaultText:'近期聊天暂无扫出的角色，输入关键词可搜全部角色或粘贴 ID',emptySearchText:'未找到匹配角色，也可直接粘贴角色 ID',onPick:(id)=> {costLedger.pickedExtraRoleId=id;},
onInputChange:()=> {costLedger.pickedExtraRoleId='';},onEnter:()=> {root.querySelector('#extraQuery')?.click();},});root.querySelector('#extraQuery').onclick=()=> {extraPicker.close();const resolvedId=costLedger.pickedExtraRoleId||resolveExtraRoleInputToId(extraInp.value);if(!resolvedId){showToast('未找到匹配角色，请从下拉列表选择或输入完整角色 ID','warn');return;}
void runCostLedgerQuery(true,[resolvedId]);};const applyRoleSelectionChange=()=> {root.querySelector('#buckets').innerHTML='';buildCostLedgerBuckets();costLedger.viewPage=0;renderCostLedgerTables();};root.querySelector('#rolesAll').onclick=()=> {const boxes=[...root.querySelectorAll('[data-role]')];if(!boxes.length)return;const allChecked=boxes.every((e)=>e.checked);
boxes.forEach((e)=> {e.checked=!allChecked;});applyRoleSelectionChange();};root.querySelector('#rolesUnassigned').onclick=()=> {const boxes=[...root.querySelectorAll('[data-role]')];const checked=boxes.filter((e)=>e.checked);const onlyUnassigned=checked.length===1&&checked[0].value==='unassigned';boxes.forEach((e)=> {e.checked=!onlyUnassigned&&e.value==='unassigned';});
applyRoleSelectionChange();};root.querySelector('#rolesClear').onclick=()=> {root.querySelectorAll('[data-role],[data-bucket]').forEach((e)=> {e.checked=false;});applyRoleSelectionChange();};root.querySelector('#rolesToggleZero').onclick=()=> {costLedger.showZeroRoles=!costLedger.showZeroRoles;buildCostLedgerFilters();};
root.querySelector('#currency').onchange=()=> {costLedger.viewPage=0;buildCostLedgerFilters();renderCostLedgerTables();};root.querySelector('#inferred').onchange=()=> {costLedger.viewPage=0;buildCostLedgerFilters();renderCostLedgerTables();};for(const id of['start','end','window']){root.querySelector('#'+id).onchange=()=> {root.querySelector('#candidateModal').hidden=true;
costLedger.viewPage=0;recomputeCostLedger(true);};}
root.querySelector('#selectAll').onclick=()=> {const boxes=[...root.querySelectorAll('[data-bucket]')];if(!boxes.length)return;const allChecked=boxes.every((e)=>e.checked);boxes.forEach((e)=> {e.checked=!allChecked;});costLedger.viewPage=0;renderCostLedgerTables();};root.querySelector('#selectNone').onclick=()=> {
root.querySelectorAll('[data-bucket]').forEach((e)=> {e.checked=false;});costLedger.viewPage=0;renderCostLedgerTables();};root.querySelector('#prev').onclick=()=> {costLedger.viewPage=Math.max(0,costLedger.viewPage-1);renderCostLedgerTables();};root.querySelector('#next').onclick=()=> {costLedger.viewPage++ ;renderCostLedgerTables();};
root.querySelector('#export').onclick=()=> {if(!costLedger.data)return;const opts=getLedgerFilterOpts();const rows=ledgerEngine.filterLedgerRows(costLedger.assigned,opts);const names=getLedgerNameMap();const payload={version:SCRIPT_VERSION,exportedAt:new Date().toISOString(),range:readLedgerRange(),filters:opts,lastScan:costLedger.data.lastScan,warnings:costLedger.warnings,
totals:ledgerEngine.sumLedgerTotals(rows),amountUnit:'分（除以100为代币数）',rows,roles:(costLedger.data.roles|| []).map((r)=> ({id:r.id,name:names.get(r.id)||r.name})),buckets:getEligibleLedgerBuckets(),};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});downloadBlobFile('Mufy_口粮统计_'+ledgerDateStr()+'.json',blob);showToast('已导出当前口粮统计 JSON 文件','ok');};try{
await ensureLedgerAccount();costLedger.warnings=costLedger.data.lastScan?.warnings|| [];recomputeCostLedger(true);}catch(e){showToast(e.message,'warn');}
}
function installCostLedgerOpHook(){if(W.__cmhLedgerOpsHookedV1)return;W.__cmhLedgerOpsHookedV1=true;const persistOp=(op)=> {if(!op?.account)return;void costLedgerDB('operations','put',op).then(()=> {if(costLedger.uid===op.account)costLedger.ops=mergeByKey(costLedger.ops,[op]);}).catch(()=> {});};const startOp=(url,body)=> {try{const u=new URL(String(url),ORIGIN);
if(u.origin!==ORIGIN|| !/^\/api\/(?:v1\/)?chat\/(?:completions|continue)$/.test(u.pathname))return null;const payload=typeof body==='string'?JSON.parse(body):body;if(!payload||typeof payload!=='object')return null;let uid=String(state.currentAccountInfo?.userId||'');if(!uid){const p=decodeJwtPayload(authToken);uid=String(p?.userId||p?.user_id||p?.sub||'');}
if(!uid)return null;const page=new URL(W.location.href);const cid=String(payload.characterId||page.searchParams.get('roleId')||page.searchParams.get('characterId')||'');const op={id:uid+':'+(W.crypto?.randomUUID?.()||Date.now()+'-'+Math.random()),account:uid,characterId:cid,sessionId:realSessionId(payload.sessionId)||'',modelId:String(payload.modelId??''),start:Date.now(),
end:null,isRepeat:u.pathname.endsWith('/continue')||payload.userInput==='',partial:false,};persistOp(op);return op;}catch{return null;}
};const parseSseMeta=(op,text)=> {try{const v=JSON.parse(text);if(['sessionId','assistantDialogId','userDialogId'].includes(v.type)&&typeof v.content==='string'){op[v.type]=v.content;persistOp(op);}
}catch{}
};const finishOp=(op)=> {if(op){op.end=Date.now();persistOp(op);}};const watchStream=async(response,op)=> {let reader,timer;try{op.httpStatus=response.status;if(!/text\/event-stream/i.test(response.headers.get('content-type')||'')){finishOp(op);return;}
reader=response.clone().body.getReader();const decoder=new TextDecoder();let pending='',size=0;timer=setTimeout(()=> {op.partial=true;void reader.cancel().catch(()=> {});},180000);while(true){const{done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>2*1024*1024){op.partial=true;void reader.cancel().catch(()=> {});break;}
pending+=decoder.decode(value,{stream:true}).replace(/\r\n/g,'\n');let cut;while((cut=pending.indexOf('\n\n'))>=0){const block=pending.slice(0,cut);pending=pending.slice(cut+2);const data=block.split('\n').filter((x)=>x.startsWith('data:')).map((x)=>x.slice(5).trimStart()).join('\n');if(data)parseSseMeta(op,data);}
if(pending.length>128*1024){op.partial=true;void reader.cancel().catch(()=> {});break;}
}
}catch{op.partial=true;}
finally{clearTimeout(timer);try{reader?.releaseLock();}catch{}finishOp(op);}
};const prevFetch=W.fetch;W.fetch=function(input,init){let op=null;try{op=startOp(typeof input==='string'?input:input?.url,init?.body);}catch{}
let result;try{result=Reflect.apply(prevFetch,this,[input,init]);}catch(e){finishOp(op);throw e;}
if(op)void result.then((r)=>watchStream(r,op),()=>finishOp(op)).catch(()=> {});return result;};const X=W.XMLHttpRequest,origOpen=X.prototype.open,origSend=X.prototype.send,meta=new WeakMap();X.prototype.open=function(method,url,...rest){const r=Reflect.apply(origOpen,this,[method,url,...rest]);meta.set(this,{method,url});return r;};X.prototype.send=function(body){
const m=meta.get(this),op=m?startOp(m.url,body):null;if(op){this.addEventListener('loadend',()=> {try{op.httpStatus=this.status;if(!this.responseType||this.responseType==='text'){const s=this.responseText||'';if(s.length<=2*1024*1024){for(const frame of s.replace(/\r\n/g,'\n').split('\n\n')){
const data=frame.split('\n').filter((x)=>x.startsWith('data:')).map((x)=>x.slice(5).trimStart()).join('\n');if(data)parseSseMeta(op,data);}
}else op.partial=true;}
}catch{op.partial=true;}
finishOp(op);},{once:true});}
try{return Reflect.apply(origSend,this,[body]);}catch(e){finishOp(op);throw e;}
};}
W.addEventListener('storage',(e)=> {if(costLedger.busy&&e.key&&/token|authorization/i.test(e.key)){costLedger.stop=true;pushLedgerWarning('登录信息变化，已停止反查，避免混入其他账号记录。');}
});try{installCostLedgerOpHook();}catch{}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',mountUI,{once:true});}else{mountUI();}
})();
