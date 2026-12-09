/**
 * 文件名：hyt-bus.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：汽车票/铁水联运/船票页面脚本，负责出行方式切换、城市互换、日期选择与查询提示
 */

'use strict';

(function () {
  const BUS_CONFIG = {
    water: {
      theme: 'water',
      title: '铁水联运',
      sub: '一站购票，让出行更便捷',
      tag: '湛江 ⇄ 海口',
      from: '广州',
      to: '海口',
      query: '查询',
      tip: true,
      guides: true,
      rent: false,
      bottom: '铁水联运'
    },
    bus: {
      theme: 'bus',
      title: '12306汽车票',
      sub: '畅游各地 安心出行',
      tag: '',
      from: '北京市',
      to: '安国',
      query: '查询汽车票',
      tip: false,
      guides: false,
      rent: true,
      bottom: '汽车票'
    },
    fixed: {
      theme: 'bus',
      title: '12306汽车票',
      sub: '定点巴士 安心出行',
      tag: '',
      from: '北京市',
      to: '请选择到达地',
      query: '查询汽车票',
      tip: false,
      guides: false,
      rent: true,
      bottom: '汽车票'
    },
    ship: {
      theme: 'ship',
      title: '12306船票',
      sub: '畅游海上 安心出行',
      tag: '湛江 ⇄ 海口',
      from: '湛江',
      to: '海口',
      query: '查询船票',
      tip: true,
      guides: false,
      rent: false,
      bottom: '船票'
    }
  };

  const hero = document.getElementById('hyt-bus-hero');
  const titleEl = document.getElementById('hyt-bus-hero-title');
  const subEl = document.getElementById('hyt-bus-hero-sub');
  const tagEl = document.getElementById('hyt-bus-hero-tag');
  const fromEl = document.getElementById('hyt-bus-from');
  const toEl = document.getElementById('hyt-bus-to');
  const queryEl = document.getElementById('hyt-bus-query');
  const tipEl = document.getElementById('hyt-bus-tip');
  const guidesEl = document.getElementById('hyt-bus-guides');
  const rentEl = document.getElementById('hyt-bus-rent');
  const tabTextEl = document.getElementById('hyt-bus-tab-text');
  const dateInput = document.getElementById('hyt-bus-date-input');
  const dateText = document.getElementById('hyt-bus-date-text');
  const dateWeek = document.getElementById('hyt-bus-date-week');
  const dateMain = document.getElementById('hyt-bus-date-main');
  const resultsEl = document.getElementById('hyt-bus-results');
  const resultsRoute = document.getElementById('hyt-bus-results-route');
  const resultsDate = document.getElementById('hyt-bus-results-date');
  const resultsList = document.getElementById('hyt-bus-results-list');
  const sheet = document.getElementById('hyt-bus-city-sheet');
  const cityList = document.getElementById('hyt-bus-city-list');
  const cityTitle = document.getElementById('hyt-bus-city-title');
  const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const CITIES = ['北京市', '上海市', '广州市', '深圳市', '成都市', '杭州市', '南京市', '武汉市', '安国', '海口', '湛江', '大连'];
  let targetCity = 'from';

  const MOCK_TRIPS = {
    bus: [
      { dep: '07:30', arr: '11:10', dur: '3小时40分', type: '大型高一', price: 68 },
      { dep: '09:00', arr: '12:50', dur: '3小时50分', type: '中型中级', price: 62 },
      { dep: '13:20', arr: '17:00', dur: '3小时40分', type: '大型高二', price: 72 }
    ],
    fixed: [
      { dep: '08:00', arr: '09:10', dur: '1小时10分', type: '豪华商务', price: 30 },
      { dep: '10:30', arr: '11:40', dur: '1小时10分', type: '豪华商务', price: 30 },
      { dep: '15:00', arr: '16:10', dur: '1小时10分', type: '豪华商务', price: 32 }
    ],
    water: [
      { dep: '08:10', arr: '16:30', dur: '8小时20分', type: '铁水联运', price: 180 },
      { dep: '10:20', arr: '18:40', dur: '8小时20分', type: '铁水联运', price: 180 },
      { dep: '15:00', arr: '23:10', dur: '8小时10分', type: '铁水联运', price: 200 }
    ],
    ship: [
      { dep: '09:00', arr: '12:00', dur: '3小时00分', type: '客滚船', price: 120 },
      { dep: '12:30', arr: '15:30', dur: '3小时00分', type: '客滚船', price: 120 },
      { dep: '16:00', arr: '19:10', dur: '3小时10分', type: '高速客船', price: 150 }
    ]
  };

  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  let currentMode = 'bus';

  function renderDate() {
    dateText.textContent = (currentDate.getMonth() + 1) + '月' + currentDate.getDate() + '日';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.round((currentDate.getTime() - today.getTime()) / 86400000);
    if (currentMode === 'water' || currentMode === 'ship') {
      dateWeek.textContent = diff === 0 ? '今天' : (diff === 1 ? '明天' : WEEK[currentDate.getDay()]);
    } else {
      dateWeek.textContent = diff === 0 ? WEEK[currentDate.getDay()] : (diff === 1 ? '明天' : WEEK[currentDate.getDay()]);
    }
    dateInput.value = currentDate.getFullYear() + '-' + pad(currentDate.getMonth() + 1) + '-' + pad(currentDate.getDate());
  }

  renderDate();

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
      return;
    }
    const parts = dateInput.value.split('-');
    currentDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    currentDate.setHours(0, 0, 0, 0);
    renderDate();
  });

  function applyConfig(key) {
    const cfg = BUS_CONFIG[key];
    currentMode = key;
    renderDate();
    hero.classList.remove('is-water', 'is-bus', 'is-ship');
    hero.classList.add('is-' + cfg.theme);
    document.body.dataset.busPage = key;
    titleEl.textContent = cfg.title;
    subEl.textContent = cfg.sub;
    if (cfg.tag) {
      tagEl.textContent = cfg.tag;
      tagEl.hidden = false;
    } else {
      tagEl.hidden = true;
    }
    fromEl.textContent = cfg.from;
    toEl.textContent = cfg.to;
    toEl.classList.toggle('is-placeholder', cfg.to === '请选择到达地');
    queryEl.textContent = cfg.query;
    tipEl.hidden = !cfg.tip;
    guidesEl.hidden = !cfg.guides;
    rentEl.hidden = !cfg.rent;
    tabTextEl.textContent = cfg.bottom;
    resultsEl.hidden = true;
  }

  function renderResults() {
    resultsRoute.textContent = fromEl.textContent + ' → ' + toEl.textContent;
    resultsDate.textContent = dateText.textContent + ' ' + dateWeek.textContent;
    resultsList.innerHTML = MOCK_TRIPS[currentMode].map(function (trip) {
      return (
        '<article class="hyt-bus-trip">' +
          '<div class="hyt-bus-trip__time"><strong>' + trip.dep + '</strong><span>' + fromEl.textContent + '</span></div>' +
          '<div class="hyt-bus-trip__mid"><span>' + trip.dur + '</span><i></i><em>' + trip.type + '</em></div>' +
          '<div class="hyt-bus-trip__time"><strong>' + trip.arr + '</strong><span>' + toEl.textContent + '</span></div>' +
          '<div class="hyt-bus-trip__price"><strong>¥' + trip.price + '</strong><button type="button" data-book="' + trip.dep + '">预订</button></div>' +
        '</article>'
      );
    }).join('');
    resultsEl.hidden = false;
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  resultsList.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-book]');
    if (btn) {
      hytToast('已选择 ' + btn.dataset.book + ' 班次，请登录后购票');
    }
  });

  document.getElementById('hyt-bus-tabs').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-bus-tab]');
    if (!btn) {
      return;
    }
    document.querySelectorAll('#hyt-bus-tabs button').forEach(function (item) {
      item.classList.toggle('is-active', item === btn);
    });
    applyConfig(btn.dataset.busTab);
  });

  document.getElementById('hyt-bus-swap').addEventListener('click', function () {
    const from = fromEl.textContent;
    fromEl.textContent = toEl.textContent;
    toEl.textContent = from;
    toEl.classList.toggle('is-placeholder', toEl.textContent === '请选择到达地');
    resultsEl.hidden = true;
  });

  function renderCities() {
    const current = targetCity === 'from' ? fromEl.textContent : toEl.textContent;
    cityTitle.textContent = targetCity === 'from' ? '选择出发地' : '选择到达地';
    cityList.innerHTML = CITIES.map(function (city) {
      return '<button class="hyt-sheet__city' + (city === current ? ' is-active' : '') + '" type="button" data-city="' + city + '">' + city + '</button>';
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

  fromEl.addEventListener('click', function () {
    openSheet('from');
  });

  toEl.addEventListener('click', function () {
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
      toEl.classList.remove('is-placeholder');
    }
    closeSheet();
    resultsEl.hidden = true;
  });

  queryEl.addEventListener('click', function () {
    if (toEl.textContent === '请选择到达地' || !toEl.textContent) {
      hytToast('请选择到达地');
      return;
    }
    renderResults();
  });
})();
