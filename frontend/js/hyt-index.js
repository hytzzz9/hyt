/**
 * 文件名：hyt-index.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：首页脚本，负责日期选择、城市选择、城市互换、搜索历史、票种切换与公告展示
 */

'use strict';

(function () {
  const fromEl = document.getElementById('hyt-from');
  const toEl = document.getElementById('hyt-to');
  const dateInput = document.getElementById('hyt-date-input');
  const dateText = document.getElementById('hyt-date-text');
  const weekText = document.getElementById('hyt-date-week');
  const dateMain = document.getElementById('hyt-date-main');
  const studentBox = document.getElementById('hyt-student');
  const sheet = document.getElementById('hyt-city-sheet');
  const cityList = document.getElementById('hyt-city-list');
  const cityTitle = document.getElementById('hyt-city-title');
  const historyList = document.getElementById('hyt-history-list');

  const CITIES = [
    '北京', '上海', '广州', '深圳', '大连', '沈阳',
    '长春', '哈尔滨', '天津', '济南', '青岛', '郑州',
    '武汉', '南京', '杭州', '苏州', '成都', '重庆',
    '西安', '长沙', '厦门', '昆明', '兰州', '石家庄'
  ];
  const MAX_DAYS = 14;
  const DEFAULT_HISTORY = ['北京--上海', '大连--海城西', '海城西--大连'];
  const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  let currentDate = startOfToday();
  let targetCity = 'from';

  function startOfToday() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function addDays(date, days) {
    const next = new Date(date.getTime());
    next.setDate(next.getDate() + days);
    return next;
  }

  function toValue(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  function dayDiff(date) {
    return Math.round((date.getTime() - startOfToday().getTime()) / 86400000);
  }

  function relativeName(date) {
    const diff = dayDiff(date);
    if (diff === 0) {
      return '今天';
    }
    if (diff === 1) {
      return '明天';
    }
    if (diff === 2) {
      return '后天';
    }
    return WEEK[date.getDay()];
  }

  /* ---------- 1. 日期选择 ---------- */
  function renderDate() {
    dateText.textContent = (currentDate.getMonth() + 1) + '月' + currentDate.getDate() + '日';
    weekText.textContent = relativeName(currentDate);
    dateInput.value = toValue(currentDate);
  }

  dateMain.addEventListener('click', function () {
    if (typeof dateInput.showPicker === 'function') {
      try {
        dateInput.showPicker();
      } catch (err) {
        /* 非用户手势场景浏览器会拒绝，忽略 */
      }
    }
  });

  dateInput.addEventListener('change', function () {
    if (!dateInput.value) {
      renderDate();
      return;
    }
    const parts = dateInput.value.split('-');
    const picked = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    picked.setHours(0, 0, 0, 0);
    if (dayDiff(picked) < 0 || dayDiff(picked) > MAX_DAYS) {
      hytToast('请选择今天起 14 天内的日期');
      renderDate();
      return;
    }
    currentDate = picked;
    renderDate();
  });

  renderDate();

  /* ---------- 2. 城市互换 ---------- */
  const swapBtn = document.getElementById('hyt-swap');
  swapBtn.addEventListener('click', function () {
    const from = fromEl.textContent;
    fromEl.textContent = toEl.textContent;
    toEl.textContent = from;
    swapBtn.classList.toggle('is-turn');
  });

  /* ---------- 3. 城市选择弹层 ---------- */
  function renderCities() {
    const current = targetCity === 'from' ? fromEl.textContent : toEl.textContent;
    cityTitle.textContent = targetCity === 'from' ? '选择出发城市' : '选择到达城市';
    cityList.innerHTML = CITIES.map(function (city) {
      return (
        '<button class="hyt-sheet__city' + (city === current ? ' is-active' : '') + '" type="button" data-city="' + city + '">' +
          city +
        '</button>'
      );
    }).join('');
  }

  function openSheet(target) {
    targetCity = target;
    renderCities();
    sheet.hidden = false;
  }

  function closeSheet() {
    sheet.hidden = true;
  }

  document.getElementById('hyt-pick-from').addEventListener('click', function () {
    openSheet('from');
  });
  document.getElementById('hyt-pick-to').addEventListener('click', function () {
    openSheet('to');
  });
  sheet.addEventListener('click', function (event) {
    if (event.target.hasAttribute('data-close')) {
      closeSheet();
    }
  });
  cityList.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-city]');
    if (!btn) {
      return;
    }
    if (targetCity === 'from') {
      fromEl.textContent = btn.dataset.city;
    } else {
      toEl.textContent = btn.dataset.city;
    }
    closeSheet();
  });

  /* ---------- 4. 搜索历史 ---------- */
  function readHistory() {
    try {
      const raw = localStorage.getItem(HYT.historyKey);
      if (raw === null) {
        return DEFAULT_HISTORY.slice();
      }
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list : DEFAULT_HISTORY.slice();
    } catch (err) {
      return DEFAULT_HISTORY.slice();
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(HYT.historyKey, JSON.stringify(list));
    } catch (err) {
      /* 隐私模式下写入失败可忽略 */
    }
  }

  function addHistory(from, to) {
    const text = from + '--' + to;
    const list = readHistory().filter(function (item) {
      return item !== text;
    });
    list.unshift(text);
    saveHistory(list.slice(0, 8));
    renderHistory();
  }

  function renderHistory() {
    const list = readHistory();
    if (!list.length) {
      historyList.innerHTML = '<span class="hyt-history__item">暂无搜索历史</span>';
      return;
    }
    historyList.innerHTML = list.map(function (item) {
      return '<button class="hyt-history__item" type="button" data-route="' + hytEscape(item) + '">' + hytEscape(item) + '</button>';
    }).join('');
  }

  historyList.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-route]');
    if (!btn) {
      return;
    }
    const parts = btn.dataset.route.split('--');
    fromEl.textContent = parts[0];
    toEl.textContent = parts[1];
  });

  document.getElementById('hyt-history-clear').addEventListener('click', function () {
    saveHistory([]);
    historyList.innerHTML = '<span class="hyt-history__item">暂无搜索历史</span>';
    hytToast('已清除搜索历史');
  });

  renderHistory();

  /* ---------- 5. 查询跳转 ---------- */
  document.getElementById('hyt-query').addEventListener('click', function () {
    const from = fromEl.textContent.trim();
    const to = toEl.textContent.trim();
    if (!from || !to) {
      hytToast('请选择出发和到达城市');
      return;
    }
    if (from === to) {
      hytToast('出发城市和到达城市不能相同');
      return;
    }
    addHistory(from, to);
    const params = new URLSearchParams();
    params.set('from', from);
    params.set('to', to);
    params.set('date', dateInput.value);
    if (studentBox.checked) {
      params.set('student', '1');
    }
    location.href = 'list.html?' + params.toString();
  });

  /* ---------- 6. 票种切换 ---------- */
  const ticketPages = {
    train: 'list.html?from=' + encodeURIComponent(fromEl.textContent.trim()) + '&to=' + encodeURIComponent(toEl.textContent.trim()) + '&date=' + dateInput.value,
    plane: 'flight.html',
    bus: 'bus.html'
  };

  document.getElementById('hyt-ticket-tabs').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-ticket]');
    if (!btn) {
      return;
    }
    if (btn.dataset.ticket === 'train') {
      document.querySelectorAll('.hyt-ticket-tab').forEach(function (tab) {
        tab.classList.toggle('is-active', tab === btn);
      });
      return;
    }
    location.href = ticketPages[btn.dataset.ticket];
  });

  /* ---------- 7. 顶部与专区入口 ---------- */
  document.getElementById('hyt-scan').addEventListener('click', function () {
    hytToast('扫一扫功能正在建设中');
  });
  document.getElementById('hyt-loc').addEventListener('click', function () {
    hytToast('当前城市：大连');
  });
  document.getElementById('hyt-reserve').addEventListener('click', function () {
    location.href = 'list.html?reserve=1';
  });

  /* ---------- 8. 顶部广告自动轮播 ---------- */
  const promoTrack = document.getElementById('hyt-promo-track');
  const promoDots = document.getElementById('hyt-promo-dots');
  const promoDotList = promoDots.querySelectorAll('[data-promo-dot]');
  let promoIndex = 0;
  let promoTimer = null;

  function showPromo(index) {
    promoIndex = (index + promoDotList.length) % promoDotList.length;
    promoTrack.style.transform = 'translateX(-' + (promoIndex * 100) + '%)';
    promoDotList.forEach(function (dot, dotIndex) {
      dot.classList.toggle('is-active', dotIndex === promoIndex);
    });
  }

  function startPromo() {
    clearInterval(promoTimer);
    promoTimer = setInterval(function () {
      showPromo(promoIndex + 1);
    }, 4000);
  }

  promoDots.addEventListener('click', function (event) {
    const dot = event.target.closest('[data-promo-dot]');
    if (!dot) {
      return;
    }
    showPromo(Number(dot.dataset.promoDot));
    startPromo();
  });

  startPromo();

  /* ---------- 9. 公告 ---------- */
  let noticeIndex = 0;
  let noticeList = [];
  let noticeTimer = null;

  function renderNotice() {
    document.getElementById('hyt-notice-text').textContent = noticeList[noticeIndex].text;
  }

  hytRequest('/notice/list', { silent: true })
    .then(function (list) {
      if (!list || !list.length) {
        return;
      }
      noticeList = list;
      noticeIndex = 0;
      renderNotice();
      noticeTimer = setInterval(function () {
        noticeIndex = (noticeIndex + 1) % noticeList.length;
        const textEl = document.getElementById('hyt-notice-text');
        textEl.style.opacity = 0;
        setTimeout(function () {
          renderNotice();
          textEl.style.opacity = 1;
        }, 220);
      }, 4000);
    })
    .catch(function () {});

  document.getElementById('hyt-notice-close').addEventListener('click', function () {
    clearInterval(noticeTimer);
    document.querySelector('.hyt-notice--fixed').style.display = 'none';
  });

  /* ---------- 10. 服务宫格分页 ---------- */
  const svcViewport = document.getElementById('hyt-svc-viewport');
  const svcTrack = document.getElementById('hyt-svc-track');
  const svcDots = document.querySelectorAll('[data-svc-dot]');
  let svcIndex = 0;
  let svcStartX = 0;

  function showSvcPage(index) {
    svcIndex = (index + svcDots.length) % svcDots.length;
    svcTrack.style.transform = 'translateX(-' + (svcIndex * 100) + '%)';
    svcDots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('is-active', dotIndex === svcIndex);
    });
  }

  svcDots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      showSvcPage(Number(dot.dataset.svcDot));
    });
  });

  svcViewport.addEventListener('touchstart', function (event) {
    svcStartX = event.touches[0].clientX;
  }, { passive: true });

  svcViewport.addEventListener('touchend', function (event) {
    const delta = event.changedTouches[0].clientX - svcStartX;
    if (Math.abs(delta) < 36) {
      return;
    }
    showSvcPage(delta < 0 ? svcIndex + 1 : svcIndex - 1);
  });
})();
