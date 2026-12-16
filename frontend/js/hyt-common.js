/**
 * 文件名：hyt-common.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：全站公共脚本，负责接口请求封装、登录态、提示、公共工具
 */

'use strict';

const HYT = {
  // 接口地址跟随当前站点端口（3000、8119 等均可直接使用）；
  // 通过 file:// 直接双击打开页面时回退到本地 8119 端口后端。
  baseUrl: (location.protocol === 'http:' || location.protocol === 'https:')
    ? location.origin + '/api'
    : 'http://localhost:8119/api',
  // 阶段 3 前端联调开关：后端（阶段 4）就绪后改为 false，即走真实接口
  useMock: false,
  tokenKey: 'hyt_token',
  userKey: 'hyt_user',
  demoKey: 'hyt_demo_mode',
  historyKey: 'hyt_search_history',
  collectKey: 'hyt_collect'
};

/* 将图标雪碧图放在当前文档内，避免 file:// 或部分预览器屏蔽外链 SVG use。 */
const hytIconSprite = `
<svg id="hyt-icon-sprite" class="hyt-icon-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <symbol id="i-home" viewBox="0 0 24 24"><path d="M5 19V9c0-3 2.8-5 7-5s7 2 7 5v10M3.5 19.5h17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M5 11h14M8.5 19l-1 2M15.5 19l1 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="9" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/></symbol>
  <symbol id="i-trip" viewBox="0 0 24 24"><rect x="4" y="7" width="16" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 7V4.5h6V7M8 10v7M16 10v7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-ticket" viewBox="0 0 24 24"><path d="M3 7.5h18v3a2 2 0 0 0 0 3v3H3v-3a2 2 0 0 0 0-3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 7.5v9M12 10h5M12 13.5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-order" viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m15.5 15.5 4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-train" viewBox="0 0 24 24"><rect x="5.5" y="3.5" width="13" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 10h13M9 17.5 7 21M15 17.5 17 21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="9.2" cy="13.5" r="1.1" fill="currentColor"/><circle cx="14.8" cy="13.5" r="1.1" fill="currentColor"/></symbol>
  <symbol id="i-arrow-right" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-arrow-left" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-swap" viewBox="0 0 24 24"><path d="M6 8h12l-3-3M18 16H6l3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3.8" y="5.5" width="16.4" height="14.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.8 9.6h16.4M8.2 3.5v4M15.8 3.5v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-location" viewBox="0 0 24 24"><path d="M12 21s6.5-5.6 6.5-10.4A6.5 6.5 0 0 0 5.5 10.6C5.5 15.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="10.4" r="2.3" fill="none" stroke="currentColor" stroke-width="1.6"/></symbol>
  <symbol id="i-star" viewBox="0 0 24 24"><path d="m12 3.8 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.9l5.8-.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></symbol>
  <symbol id="i-star-fill" viewBox="0 0 24 24"><path d="m12 3.8 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.9l5.8-.8z" fill="currentColor"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M7 3.8h3l1.4 4-2 1.5a10.8 10.8 0 0 0 5.3 5.3l1.5-2 4 1.4v3a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 5 5.9 2 2 0 0 1 7 3.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="10.3" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.2 10.3V8a3.8 3.8 0 0 1 7.6 0v2.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-eye" viewBox="0 0 24 24"><path d="M3 12s3.3-5.6 9-5.6S21 12 21 12s-3.3 5.6-9 5.6S3 12 3 12z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></symbol>
  <symbol id="i-eye-off" viewBox="0 0 24 24"><path d="M3 12s3.3-5.6 9-5.6c1.5 0 2.8.4 4 1M21 12s-3.3 5.6-9 5.6c-1.5 0-2.8-.4-4-1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 4l16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="i-chevron-up" viewBox="0 0 24 24"><path d="m6 14 6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-notice" viewBox="0 0 24 24"><path d="M4 10v4a1 1 0 0 0 1 1h2l3.5 3.5V5.5L7 9H5a1 1 0 0 0-1 1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15 9a4 4 0 0 1 0 6M17.6 6.6a7.5 7.5 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></symbol>
  <symbol id="i-service" viewBox="0 0 24 24"><path d="M5 13v-1a7 7 0 0 1 14 0v1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3.5" y="12.5" width="3.5" height="5.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="17" y="12.5" width="3.5" height="5.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M19 18v.6a2.4 2.4 0 0 1-2.4 2.4H13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-edit" viewBox="0 0 24 24"><path d="M4 20h4l10-10-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m13 7 4 4" fill="none" stroke="currentColor" stroke-width="1.6"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m9 12 2.2 2.2L15.4 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-chevron-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-scan" viewBox="0 0 24 24"><path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M4 12h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></symbol>
  <symbol id="i-message" viewBox="0 0 24 24"><path d="M4 5.5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.8h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.2l1.1 2.2 2.4-.6.6 2.4 2.2 1.1-1.3 2.1 1.3 2.1-2.2 1.1-.6 2.4-2.4-.6-1.1 2.2-1.1-2.2-2.4.6-.6-2.4-2.2-1.1 1.3-2.1-1.3-2.1 2.2-1.1.6-2.4 2.4.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></symbol>
  <symbol id="i-seat" viewBox="0 0 24 24"><path d="M6 4.5h9a2 2 0 0 1 2 2V14H6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 14h11v4H6zM4 20h16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></symbol>
  <symbol id="i-hotel" viewBox="0 0 24 24"><path d="M4 20V6.5A1.5 1.5 0 0 1 5.5 5H14v15M14 10h4.5A1.5 1.5 0 0 1 20 11.5V20M4 20h16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M7.5 9h3M7.5 13h3M7.5 17h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-food" viewBox="0 0 24 24"><path d="M7 3.5v7a2 2 0 0 0 4 0v-7M9 10.5V21M16.5 3.5c-1.6 1.2-2.3 3-2.3 5.2 0 1.9.8 3 2.3 3.3V21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-car" viewBox="0 0 24 24"><path d="M5 16.5v2M19 16.5v2M3.5 16.5h17v-4l-2-5h-13l-2 5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="7.2" cy="14" r="1.1" fill="currentColor"/><circle cx="16.8" cy="14" r="1.1" fill="currentColor"/></symbol>
  <symbol id="i-screen" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 20h6M12 16.5V20M7 9.5h10M7 12.5h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-card" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 9.5h17M7 14.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-ecard" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.5 13.5a4.5 4.5 0 0 1 4.5 4.5M6.5 10.5a7.5 7.5 0 0 1 7.5 7.5M14 9h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-gift" viewBox="0 0 24 24"><rect x="4" y="9.5" width="16" height="10.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 6.5h17v3h-17zM12 6.5V20M8.2 6.5C7 6.5 6 5.6 6 4.5S7 3 8.2 3c2 0 3.8 3.5 3.8 3.5S14 3 16 3c1.2 0 2.2.8 2.2 1.5S17.2 6.5 16 6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
  <symbol id="i-invoice" viewBox="0 0 24 24"><path d="M5.5 3.5h13V21l-2.2-1.5L14 21l-2-1.5L10 21l-2.2-1.5L5.5 21z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 8h6M9 11.5h6M9 15h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-plane" viewBox="0 0 24 24"><path d="M3.5 13.5 20 5l-3.5 16-4.2-5.2-3.6 2v-3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
  <symbol id="i-plane-fill" viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor" transform="rotate(40 12 12)"/></symbol>
  <symbol id="i-order-fill" viewBox="0 0 24 24"><path d="M6.5 2.5h9L19.5 7v14.5h-13z" fill="currentColor"/><path d="M15.5 2.5V7h4" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M9.2 10.5h5.6M9.2 14h5.6M9.2 17.5h3.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></symbol>
  <symbol id="i-bus" viewBox="0 0 24 24"><rect x="4.5" y="4" width="15" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.5 10.5h15M8 18v2M16 18v2M7.5 14h1M15.5 14h1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-member" viewBox="0 0 24 24"><path d="m12 3 9 9-9 9-9-9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m8 8 4 8 4-8M6 12h12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-more" viewBox="0 0 24 24"><circle cx="5.5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="i-filter" viewBox="0 0 24 24"><path d="M4 6h16l-6.2 7.4V19l-3.6 1.6v-7.2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
  <symbol id="i-license" viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 8.5h8M8 12h8M8 15.5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
<symbol id="i-robot" viewBox="0 0 24 24"><rect x="4" y="7" width="16" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7V4M9.5 4h5M2.5 11v4M21.5 11v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><path d="M9.5 15.5c1.5 1.2 3.5 1.2 5 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-send" viewBox="0 0 24 24"><path d="m4 11 16-7-6 16-2.5-6.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M11.5 13.5 20 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
</svg>`;

function hytLocalizeIcons(root) {
  const hytUses = [];
  if (root.nodeType === 1 && root.matches('use[href^="images/icons.svg#"]')) {
    hytUses.push(root);
  }
  if (root.querySelectorAll) {
    root.querySelectorAll('use[href^="images/icons.svg#"]').forEach(function (hytUse) {
      hytUses.push(hytUse);
    });
  }
  hytUses.forEach(function (hytUse) {
    const hytHref = hytUse.getAttribute('href');
    hytUse.setAttribute('href', hytHref.slice(hytHref.indexOf('#')));
  });
}

document.body.insertAdjacentHTML('afterbegin', hytIconSprite);
hytLocalizeIcons(document);
const hytIconObserver = new MutationObserver(function (hytRecords) {
  hytRecords.forEach(function (hytRecord) {
    hytRecord.addedNodes.forEach(hytLocalizeIcons);
  });
});
hytIconObserver.observe(document.body, { childList: true, subtree: true });

/* ---------- 0. 移动端适配（宽屏按手机宽度显示，避免页面被放大） ---------- */
function hytFixRootFont() {
  const width = Math.min(document.documentElement.clientWidth || window.innerWidth, 430);
  document.documentElement.style.fontSize = (width / 7.5) + 'px';
}

hytFixRootFont();
window.addEventListener('resize', hytFixRootFont);
window.addEventListener('orientationchange', hytFixRootFont);


/* ---------- 1. 接口请求 ---------- */
let hytMockPromise = null;

function hytLoadMock() {
  if (!hytMockPromise) {
    hytMockPromise = new Promise(function (resolve, reject) {
      const script = document.createElement('script');
      script.src = 'js/hyt-mock.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  return hytMockPromise;
}

/**
 * 统一请求入口：自动携带 token，统一处理 code 与 401
 * @param {string} path 接口路径，如 '/train/list?page=1'
 * @param {object} options { method, body }
 * @returns {Promise<any>} 返回响应中的 data
 */
async function hytRequest(path, options) {
  const opts = options || {};
  const silent = !!opts.silent;
  const method = (opts.method || 'GET').toUpperCase();
  const headers = { 'Content-Type': 'application/json' };
  const token = hytGetToken();
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  try {
    let res;
    if (HYT.useMock || hytIsDemoMode()) {
      await hytLoadMock();
      res = await window.hytMockRequest({ path: path, method: method, body: opts.body, headers: headers });
    } else {
      const response = await fetch(HYT.baseUrl + path, {
        method: method,
        headers: headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined
      });
      res = await response.json();
    }
    return hytHandleResponse(res, silent);
  } catch (err) {
    if (err && (err.message === 'UNAUTHORIZED' || err.code)) {
      throw err;
    }
    // 便于排查：F12 控制台可看到实际请求地址与失败原因
    console.error('[hytRequest] 请求失败:', HYT.baseUrl + path, err);
    if (!silent) {
      hytToast('网络异常，请稍后重试');
    }
    throw err;
  }
}

function hytHandleResponse(res, silent) {
  if (!res || typeof res.code === 'undefined') {
    if (!silent) {
      hytToast('响应格式不正确');
    }
    throw new Error('BAD_RESPONSE');
  }
  if (res.code === 401) {
    hytClearAuth();
    hytToast('登录状态已失效');
    const current = location.pathname.split('/').pop() + location.search;
    setTimeout(function () {
      location.href = 'login.html?redirect=' + encodeURIComponent(current);
    }, 900);
    const error = new Error('UNAUTHORIZED');
    error.code = 401;
    throw error;
  }
  if (res.code !== 0) {
    if (!silent) {
      hytToast(res.message || '请求失败');
    }
    const error = new Error(res.message || 'REQUEST_FAILED');
    error.code = res.code;
    throw error;
  }
  return res.data;
}

/* ---------- 2. 登录态 ---------- */
function hytGetToken() {
  return localStorage.getItem(HYT.tokenKey) || '';
}

function hytIsDemoMode() {
  return localStorage.getItem(HYT.demoKey) === '1';
}

function hytSetDemoMode(active) {
  if (active) {
    localStorage.setItem(HYT.demoKey, '1');
  } else {
    localStorage.removeItem(HYT.demoKey);
  }
}

function hytSetAuth(token, user) {
  localStorage.setItem(HYT.tokenKey, token);
  if (user) {
    localStorage.setItem(HYT.userKey, JSON.stringify(user));
  }
}

function hytGetUser() {
  try {
    return JSON.parse(localStorage.getItem(HYT.userKey) || 'null');
  } catch (err) {
    return null;
  }
}

function hytClearAuth() {
  localStorage.removeItem(HYT.tokenKey);
  localStorage.removeItem(HYT.userKey);
  localStorage.removeItem(HYT.demoKey);
}

/**
 * 页面级登录校验，未登录跳转登录页
 * @param {string} redirect 登录成功后回跳地址
 * @returns {boolean}
 */
function hytRequireLogin(redirect) {
  if (hytGetToken()) {
    return true;
  }
  hytToast('请先登录');
  setTimeout(function () {
    location.href = 'login.html?redirect=' + encodeURIComponent(redirect || 'profile.html');
  }, 700);
  return false;
}

/* ---------- 3. 交互提示 ---------- */
function hytToast(message) {
  let toast = document.querySelector('.hyt-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'hyt-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-show');
  clearTimeout(toast.hytTimer);
  toast.hytTimer = setTimeout(function () {
    toast.classList.remove('is-show');
  }, 1800);
}

/* ---------- 4. 公共工具 ---------- */
function hytQuery(name) {
  return new URLSearchParams(location.search).get(name) || '';
}

function hytEscape(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hytDebounce(fn, delay) {
  let timer = null;
  return function () {
    const args = arguments;
    clearTimeout(timer);
    timer = setTimeout(function () {
      fn.apply(null, args);
    }, delay || 300);
  };
}

function hytTodayText() {
  const now = new Date();
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()];
  return now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日 ' + week;
}

function hytTodayValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return now.getFullYear() + '-' + month + '-' + day;
}

function hytSetActiveTab(tab) {
  const items = document.querySelectorAll('.hyt-tabbar__item');
  items.forEach(function (item) {
    item.classList.toggle('is-active', item.dataset.tab === tab);
  });
}

/**
 * 车次卡片模板（首页热门、列表页、搜索页共用）
 * @param {object} train
 * @returns {string}
 */
function hytTrainCard(train) {
  const seats = (train.seats || []).filter(function (seat) {
    return seat.left > 0;
  }).slice(0, 2);
  const seatHtml = seats.map(function (seat) {
    return '<span class="hyt-train__seat">' + hytEscape(seat.name) + ' <b>¥' + seat.price + '</b></span>';
  }).join('');
  return (
    '<a class="hyt-train" href="detail.html?id=' + train.id + '">' +
      '<div class="hyt-train__head">' +
        '<span class="hyt-train__no">' + hytEscape(train.trainNo) + '</span>' +
        '<span class="hyt-train__type">' + hytEscape(train.typeName) + '</span>' +
        '<span class="hyt-train__price">¥' + train.minPrice + '<small>起</small></span>' +
      '</div>' +
      '<div class="hyt-train__body">' +
        '<div class="hyt-train__time">' +
          '<strong>' + hytEscape(train.departTime) + '</strong>' +
          '<span>' + hytEscape(train.from) + '</span>' +
        '</div>' +
        '<div class="hyt-train__mid">' +
          '<span>' + hytEscape(train.duration) + '</span>' +
          '<i class="hyt-train__line"></i>' +
          '<span>直达</span>' +
        '</div>' +
        '<div class="hyt-train__time hyt-train__time--end">' +
          '<strong>' + hytEscape(train.arriveTime) + '</strong>' +
          '<span>' + hytEscape(train.to) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="hyt-train__foot">' +
        '<div class="hyt-train__seats">' + (seatHtml || '<span class="hyt-train__seat">暂无余票</span>') + '</div>' +
        '<span class="hyt-train__buy">购票</span>' +
      '</div>' +
    '</a>'
  );
}

function hytEmptyHtml(text) {
  return (
    '<div class="hyt-empty">' +
      '<svg class="hyt-icon"><use href="images/icons.svg#i-ticket"></use></svg>' +
      '<p>' + hytEscape(text || '暂无数据') + '</p>' +
    '</div>'
  );
}

/* ---------- 5. 头部通用行为 ---------- */
function hytInitHeader() {
  const header = document.querySelector('.hyt-header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    });
  }

  // 所有页面（含「我的」蓝色头部）的返回按钮统一绑定
  document.querySelectorAll('[data-back]').forEach(function (backBtn) {
    backBtn.addEventListener('click', function () {
      if (history.length > 1) {
        history.back();
      } else {
        location.href = 'index.html';
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', hytInitHeader);
