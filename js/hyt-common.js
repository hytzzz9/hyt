/**
 * 文件名：hyt-common.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：全站公共脚本，负责接口请求封装、登录态、提示、公共工具
 */

'use strict';

const HYT = {
  baseUrl: '/api',
  // 阶段 3 前端联调开关：后端（阶段 4）就绪后改为 false，即走真实接口
  useMock: false,
  tokenKey: 'hyt_token',
  userKey: 'hyt_user',
  historyKey: 'hyt_search_history',
  collectKey: 'hyt_collect'
};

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
  const method = (opts.method || 'GET').toUpperCase();
  const headers = { 'Content-Type': 'application/json' };
  const token = hytGetToken();
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  try {
    let res;
    if (HYT.useMock) {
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
    return hytHandleResponse(res);
  } catch (err) {
    if (err && (err.message === 'UNAUTHORIZED' || err.code)) {
      throw err;
    }
    hytToast('网络异常，请稍后重试');
    throw err;
  }
}

function hytHandleResponse(res) {
  if (!res || typeof res.code === 'undefined') {
    hytToast('响应格式不正确');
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
    hytToast(res.message || '请求失败');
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
  const mainSeat = train.seats.find(function (seat) {
    return seat.type === 'second' || seat.type === 'hard';
  }) || train.seats[0];
  const leftText = mainSeat.left > 0 ? mainSeat.name + ' ' + mainSeat.left + ' 张' : '暂无余票';
  return (
    '<a class="hyt-train" href="detail.html?id=' + train.id + '">' +
      '<div class="hyt-train__head">' +
        '<span class="hyt-train__no">' + hytEscape(train.trainNo) + '</span>' +
        '<span class="hyt-train__type">' + hytEscape(train.typeName) + '</span>' +
        '<span class="hyt-train__price">¥ ' + train.minPrice + ' 起</span>' +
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
        '<span>' + hytEscape(leftText) + '</span>' +
        '<span class="hyt-train__link">查看详情</span>' +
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
  if (!header) {
    return;
  }
  window.addEventListener('scroll', function () {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  });

  const backBtn = header.querySelector('[data-back]');
  if (backBtn) {
    backBtn.addEventListener('click', function () {
      if (history.length > 1) {
        history.back();
      } else {
        location.href = 'index.html';
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', hytInitHeader);
