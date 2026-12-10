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
  const NAV = [
    { href: 'pc.html', text: '首页', key: 'home' },
    { href: 'pc.html#pc-query', text: '车票查询', key: 'query' },
    { href: 'pc-flight.html', text: '机票', key: 'flight' },
    { href: 'pc-bus.html', text: '汽车票', key: 'bus' },
    { href: 'pc-orders.html', text: '我的订单', key: 'orders' },
    { href: 'pc-assistant.html', text: '智能助手', key: 'assistant' },
    { href: 'pc-profile.html', text: '个人中心', key: 'profile' },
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
  const PC_CITIES = ['北京', '上海', '广州', '深圳', '天津', '重庆', '成都', '杭州', '南京',
    '武汉', '西安', '长沙', '郑州', '济南', '青岛', '大连', '沈阳', '哈尔滨', '长春', '苏州',
    '厦门', '昆明', '兰州', '石家庄', '太原', '合肥', '南昌', '福州', '南宁', '贵阳', '海城西'];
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
