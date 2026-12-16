/**
 * 文件名：hyt-pc-common.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端公共模块。统一渲染顶部导航与页脚，提供 HTML 转义、
 *       登录态（hyt_pc_user）、本地订单（hyt_pc_orders）与轻提示。
 *       PC 端与手机端完全独立，不引用任何手机版页面。
 */

'use strict';

(function () {
  /* ---------- 内联图标雪碧图 ---------- */
  // 直接双击打开（file://）时浏览器会拦截外链 SVG <use>，这里把用到的图标内联到页面中
  const HYT_PC_ICON_SPRITE =
    '<svg id="hyt-pc-icon-sprite" class="hyt-icon-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<symbol id="i-ticket" viewBox="0 0 24 24"><path d="M3 7.5h18v3a2 2 0 0 0 0 3v3H3v-3a2 2 0 0 0 0-3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 7.5v9M12 10h5M12 13.5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-train" viewBox="0 0 24 24"><rect x="5.5" y="3.5" width="13" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 10h13M9 17.5 7 21M15 17.5 17 21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="9.2" cy="13.5" r="1.1" fill="currentColor"/><circle cx="14.8" cy="13.5" r="1.1" fill="currentColor"/></symbol>' +
    '<symbol id="i-plane" viewBox="0 0 24 24"><path d="M3.5 13.5 20 5l-3.5 16-4.2-5.2-3.6 2v-3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-bus" viewBox="0 0 24 24"><rect x="4.5" y="4" width="15" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.5 10.5h15M8 18v2M16 18v2M7.5 14h1M15.5 14h1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-order" viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-robot" viewBox="0 0 24 24"><rect x="4" y="7" width="16" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7V4M9.5 4h5M2.5 11v4M21.5 11v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><path d="M9.5 15.5c1.5 1.2 3.5 1.2 5 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-member" viewBox="0 0 24 24"><path d="m12 3 9 9-9 9-9-9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m8 8 4 8 4-8M6 12h12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3.5 19 6v5.5c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m9 12 2.2 2.2L15.4 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-screen" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 20h6M12 16.5V20M7 9.5h10M7 12.5h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-hotel" viewBox="0 0 24 24"><path d="M4 20V6.5A1.5 1.5 0 0 1 5.5 5H14v15M14 10h4.5A1.5 1.5 0 0 1 20 11.5V20M4 20h16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M7.5 9h3M7.5 13h3M7.5 17h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>' +
    '<symbol id="i-car" viewBox="0 0 24 24"><path d="M5 16.5v2M19 16.5v2M3.5 16.5h17v-4l-2-5h-13l-2 5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="7.2" cy="14" r="1.1" fill="currentColor"/><circle cx="16.8" cy="14" r="1.1" fill="currentColor"/></symbol>' +
    '<symbol id="i-food" viewBox="0 0 24 24"><path d="M7 3.5v7a2 2 0 0 0 4 0v-7M9 10.5V21M16.5 3.5c-1.6 1.2-2.3 3-2.3 5.2 0 1.9.8 3 2.3 3.3V21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-service" viewBox="0 0 24 24"><path d="M5 13v-1a7 7 0 0 1 14 0v1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3.5" y="12.5" width="3.5" height="5.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="17" y="12.5" width="3.5" height="5.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M19 18v.6a2.4 2.4 0 0 1-2.4 2.4H13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>' +
    '</svg>';

  function hytPcLocalizeIcons(root) {
    const uses = [];
    if (root.nodeType === 1 && root.matches('use[href^="images/icons.svg#"]')) {
      uses.push(root);
    }
    if (root.querySelectorAll) {
      root.querySelectorAll('use[href^="images/icons.svg#"]').forEach(function (item) {
        uses.push(item);
      });
    }
    uses.forEach(function (item) {
      const href = item.getAttribute('href');
      item.setAttribute('href', href.slice(href.indexOf('#')));
    });
  }

  document.body.insertAdjacentHTML('afterbegin', HYT_PC_ICON_SPRITE);
  hytPcLocalizeIcons(document);
  new MutationObserver(function (records) {
    records.forEach(function (record) {
      record.addedNodes.forEach(hytPcLocalizeIcons);
    });
  }).observe(document.body, { childList: true, subtree: true });

  const NAV = [
    { href: 'pc.html', text: '首页', key: 'home' },
    { href: 'pc.html#pc-query', text: '车票查询', key: 'query' },
    { href: 'pc-flight.html', text: '机票', key: 'flight' },
    { href: 'pc-bus.html', text: '汽车票', key: 'bus' },
    { href: 'pc-orders.html', text: '我的订单', key: 'orders' },
    { href: 'pc-assistant.html', text: '智能助手', key: 'assistant' },
    { href: 'pc-profile.html', text: '个人中心', key: 'profile' },
    { href: 'admin/login.html', text: '管理后台', key: 'admin' },
  ];

  window.pcEscape = function (text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  };

  /* ---------- 登录态 ---------- */
  window.pcUser = {
    get: function () {
      try {
        return JSON.parse(localStorage.getItem('hyt_pc_user') || 'null');
      } catch (e) {
        return null;
      }
    },
    set: function (user) {
      localStorage.setItem('hyt_pc_user', JSON.stringify(user));
    },
    clear: function () {
      localStorage.removeItem('hyt_pc_user');
    },
  };

  /* ---------- 本地订单 ---------- */
  window.pcOrders = {
    list: function () {
      try {
        return JSON.parse(localStorage.getItem('hyt_pc_orders') || '[]');
      } catch (e) {
        return [];
      }
    },
    add: function (order) {
      const list = window.pcOrders.list();
      order.id = Date.now();
      list.unshift(order);
      localStorage.setItem('hyt_pc_orders', JSON.stringify(list));
      return order;
    },
    remove: function (id) {
      const list = window.pcOrders.list().filter(function (item) { return item.id !== id; });
      localStorage.setItem('hyt_pc_orders', JSON.stringify(list));
    },
  };

  /* ---------- 轻提示 ---------- */
  window.pcToast = function (message) {
    const old = document.querySelector('.pc-toast');
    if (old) {
      old.remove();
    }
    const el = document.createElement('div');
    el.className = 'pc-toast';
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('is-show'); }, 20);
    setTimeout(function () {
      el.classList.remove('is-show');
      setTimeout(function () { el.remove(); }, 300);
    }, 2200);
  };

  /* ---------- 导航与页脚 ---------- */
  const active = document.body.dataset.page || '';
  const headerEl = document.getElementById('pc-header');
  if (headerEl) {
    const user = window.pcUser.get();
    headerEl.innerHTML =
      '<header class="pc-topbar"><div class="pc-container pc-topbar__inner">' +
      '<a class="pc-logo" href="pc.html"><span class="pc-logo__mark">铁</span>' +
      '<span class="pc-logo__text">铁路<b>12306</b><small>中国铁路客户服务中心 · 电脑版</small></span></a>' +
      '<nav class="pc-nav">' + NAV.map(function (item) {
        return '<a href="' + item.href + '"' + (item.key === active ? ' class="is-active"' : '') + '>' + item.text + '</a>';
      }).join('') + '</nav>' +
      '<span class="pc-user">' + (user ? pcEscape(user.name) + '，您好' : '<a href="pc-login.html">登录 / 注册</a>') + '</span>' +
      '</div></header>';
  }

  const footerEl = document.getElementById('pc-footer');
  if (footerEl) {
    footerEl.innerHTML =
      '<footer class="pc-footer"><div class="pc-container">' +
      '<p>铁路 12306 · 高级网页设计 I 三级项目（演示）</p>' +
      '<p>侯雨彤 24002120119 · 数据为本地演示数据，与官方无关</p>' +
      '</div></footer>';
  }

  // 导航“车票查询”：在首页时平滑滚动到查询卡片并聚焦出发地输入框
  const queryLink = document.querySelector('.pc-nav a[href="pc.html#pc-query"]');
  if (queryLink) {
    queryLink.addEventListener('click', function (event) {
      const target = document.getElementById('pc-query');
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const input = document.getElementById('pc-from');
        if (input) {
          input.focus();
        }
      }
    });
  }

  /* ---------- 城市选择面板 ---------- */
  // 输入框原生 datalist 在部分浏览器需先输入才提示，这里统一改为点击弹出的城市面板
  const PC_CITIES = ['北京', '上海', '广州', '深圳', '天津', '大连', '哈尔滨', '西安',
    '南京', '杭州', '成都', '重庆', '青岛', '武汉', '长沙', '海城西'];
  window.PC_CITIES = PC_CITIES;

  function pcAttachCityPicker(input) {
    input.removeAttribute('list');
    const panel = document.createElement('div');
    panel.className = 'pc-citypanel';
    panel.innerHTML = PC_CITIES.map(function (city) {
      return '<button type="button">' + city + '</button>';
    }).join('');
    document.body.appendChild(panel);

    function position() {
      const rect = input.getBoundingClientRect();
      panel.style.left = rect.left + 'px';
      panel.style.top = (rect.bottom + 6) + 'px';
      panel.style.width = Math.max(rect.width, 300) + 'px';
    }

    function show() {
      position();
      // 每次打开重置筛选，避免上次输入的关键词把城市隐藏掉
      panel.querySelectorAll('button').forEach(function (btn) {
        btn.hidden = false;
      });
      panel.classList.add('is-open');
    }

    function hide() {
      panel.classList.remove('is-open');
    }

    input.addEventListener('focus', show);
    input.addEventListener('click', show);
    input.addEventListener('input', function () {
      const keyword = input.value.trim();
      panel.querySelectorAll('button').forEach(function (btn) {
        btn.hidden = !!keyword && btn.textContent.indexOf(keyword) === -1;
      });
      position();
      panel.classList.add('is-open');
    });
    panel.addEventListener('click', function (event) {
      const btn = event.target.closest('button');
      if (!btn) {
        return;
      }
      input.value = btn.textContent;
      hide();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    document.addEventListener('click', function (event) {
      if (!panel.contains(event.target) && event.target !== input) {
        hide();
      }
    });
    window.addEventListener('scroll', function () {
      if (panel.classList.contains('is-open')) {
        position();
      }
    }, { passive: true });
  }

  document.querySelectorAll('input[list="pc-cities"]').forEach(pcAttachCityPicker);
})();
