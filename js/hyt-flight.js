/**
 * 文件名：hyt-flight.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：飞机票预订页脚本，负责单程往返切换、城市互换、日期选择与查询提示
 */

'use strict';

(function () {
  const fromEl = document.getElementById('hyt-flight-from');
  const toEl = document.getElementById('hyt-flight-to');
  const dateInput = document.getElementById('hyt-flight-date-input');
  const dateText = document.getElementById('hyt-flight-date-text');
  const dateWeek = document.getElementById('hyt-flight-date-week');
  const dateMain = document.getElementById('hyt-flight-date-main');
  const sheet = document.getElementById('hyt-flight-city-sheet');
  const cityList = document.getElementById('hyt-flight-city-list');
  const cityTitle = document.getElementById('hyt-flight-city-title');
  const resultsEl = document.getElementById('hyt-flight-results');
  const resultsRoute = document.getElementById('hyt-flight-results-route');
  const resultsDate = document.getElementById('hyt-flight-results-date');
  const resultsList = document.getElementById('hyt-flight-results-list');
  const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const CITIES = ['北京', '上海', '广州', '深圳', '成都', '杭州', '南京', '武汉', '西安', '厦门', '大连', '海口'];
  const FLIGHTS = [
    { no: 'CA1857', airline: '中国国航', dep: '07:20', arr: '09:35', dur: '2小时15分', price: 580, discount: '8.5折' },
    { no: 'MU5102', airline: '东方航空', dep: '09:10', arr: '11:30', dur: '2小时20分', price: 650, discount: '9折' },
    { no: 'CZ3901', airline: '南方航空', dep: '14:00', arr: '16:20', dur: '2小时20分', price: 720, discount: '全价' }
  ];
  let targetCity = 'from';

  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function toValue(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function renderDate() {
    dateText.textContent = (currentDate.getMonth() + 1) + '月' + currentDate.getDate() + '日';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.round((currentDate.getTime() - today.getTime()) / 86400000);
    if (diff === 0) {
      dateWeek.textContent = '今天';
    } else if (diff === 1) {
      dateWeek.textContent = '明天';
    } else {
      dateWeek.textContent = WEEK[currentDate.getDay()];
    }
    dateInput.value = toValue(currentDate);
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

  function renderCities() {
    const current = targetCity === 'from' ? fromEl.textContent : toEl.textContent;
    cityTitle.textContent = targetCity === 'from' ? '选择出发城市' : '选择到达城市';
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
    }
    closeSheet();
    resultsEl.hidden = true;
  });

  function renderResults() {
    if (fromEl.textContent === toEl.textContent) {
      hytToast('出发地和到达地不能相同');
      return;
    }
    resultsRoute.textContent = fromEl.textContent + ' → ' + toEl.textContent;
    resultsDate.textContent = dateText.textContent + ' ' + dateWeek.textContent;
    resultsList.innerHTML = FLIGHTS.map(function (flight) {
      return (
        '<article class="hyt-flight-trip">' +
          '<div class="hyt-flight-trip__row">' +
            '<div class="hyt-flight-trip__time"><strong>' + flight.dep + '</strong><span>' + fromEl.textContent + '机场</span></div>' +
            '<div class="hyt-flight-trip__mid"><span>' + flight.airline + ' ' + flight.no + '</span><i></i><em>' + flight.dur + ' 直飞</em></div>' +
            '<div class="hyt-flight-trip__time is-end"><strong>' + flight.arr + '</strong><span>' + toEl.textContent + '机场</span></div>' +
          '</div>' +
          '<div class="hyt-flight-trip__foot"><span>经济舱 ' + flight.discount + '</span>' +
            '<div><strong>¥' + flight.price + '</strong><button type="button" data-flight-book="' + flight.no + '">预订</button></div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
    resultsEl.hidden = false;
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  resultsList.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-flight-book]');
    if (btn) {
      hytToast('已选择航班 ' + btn.dataset.flightBook + '，请登录后购票');
    }
  });

  document.getElementById('hyt-flight-swap').addEventListener('click', function () {
    const from = fromEl.textContent;
    fromEl.textContent = toEl.textContent;
    toEl.textContent = from;
    resultsEl.hidden = true;
  });

  document.getElementById('hyt-flight-trip').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-trip-type]');
    if (!btn) {
      return;
    }
    document.querySelectorAll('#hyt-flight-trip button').forEach(function (item) {
      item.classList.toggle('is-active', item === btn);
    });
  });

  document.getElementById('hyt-flight-query').addEventListener('click', function () {
    renderResults();
  });

  document.querySelector('.hyt-flight-note').addEventListener('click', function () {
    hytToast('儿童婴儿及特殊票种需在成人陪同下预订');
  });
})();
