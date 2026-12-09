/**
 * 文件名：hyt-pc-flight.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端机票查询。本地生成演示航班，支持城市互换与日期选择。
 */

'use strict';

(function () {
  const CITIES = ['北京', '上海', '广州', '深圳', '成都', '重庆', '杭州', '西安', '大连', '青岛', '厦门', '昆明'];
  document.getElementById('pc-cities').innerHTML = CITIES.map(function (c) {
    return '<option value="' + c + '"></option>';
  }).join('');

  const dateEl = document.getElementById('pc-date');
  const now = new Date();
  dateEl.value = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') +
    '-' + String(now.getDate()).padStart(2, '0');

  const fromEl = document.getElementById('pc-from');
  const toEl = document.getElementById('pc-to');
  document.getElementById('pc-swap').addEventListener('click', function () {
    const temp = fromEl.value;
    fromEl.value = toEl.value;
    toEl.value = temp;
  });

  const FLIGHTS = [
    { no: 'CA1234', dep: '07:30', arr: '09:45', plane: '空客A330', off: '6.5折', price: 560 },
    { no: 'MU5110', dep: '10:20', arr: '12:35', plane: '波音737', off: '7.2折', price: 620 },
    { no: 'CZ6112', dep: '15:40', arr: '17:55', plane: '空客A320', off: '5.8折', price: 480 },
  ];

  document.getElementById('pc-flight-form').addEventListener('submit', function (event) {
    event.preventDefault();
    const from = fromEl.value.trim();
    const to = toEl.value.trim();
    if (!from || !to) {
      return;
    }
    document.getElementById('pc-results').hidden = false;
    document.getElementById('pc-results-title').textContent = from + ' → ' + to + '（' + dateEl.value + '）';
    document.getElementById('pc-results-body').innerHTML = FLIGHTS.map(function (f) {
      return '<tr><td><strong>' + f.no + '</strong></td><td>' + f.dep + ' — ' + f.arr + '</td>' +
        '<td>' + f.plane + '</td><td>' + f.off + '</td>' +
        '<td><span class="pc-price">¥' + f.price + '</span></td>' +
        '<td><button class="pc-table__book" data-flight="' + f.no + '">预订</button></td></tr>';
    }).join('');
  });

  document.getElementById('pc-results-body').addEventListener('click', function (event) {
    if (event.target.closest('[data-flight]')) {
      pcToast('演示环境，暂不支持在线支付');
    }
  });
})();
