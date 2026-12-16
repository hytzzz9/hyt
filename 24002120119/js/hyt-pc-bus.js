/**
 * 文件名：hyt-pc-bus.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端汽车票查询。本地生成演示班次，支持城市互换与日期选择。
 */

'use strict';

(function () {
  const CITIES = ['北京', '天津', '上海', '南京', '大连', '沈阳', '青岛', '济南', '石家庄', '唐山'];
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

  const BUSES = [
    { dep: '08:00', arrive: '10:30', type: '大型高一', duration: '2时30分', price: 60 },
    { dep: '11:30', arrive: '14:00', type: '大型高二', duration: '2时30分', price: 80 },
    { dep: '15:00', arrive: '17:40', type: '中型高一', duration: '2时40分', price: 55 },
  ];

  document.getElementById('pc-bus-form').addEventListener('submit', function (event) {
    event.preventDefault();
    const from = fromEl.value.trim();
    const to = toEl.value.trim();
    if (!from || !to) {
      return;
    }
    document.getElementById('pc-results').hidden = false;
    document.getElementById('pc-results-title').textContent = from + ' → ' + to + '（' + dateEl.value + '）';
    document.getElementById('pc-results-body').innerHTML = BUSES.map(function (b) {
      return '<tr><td><strong>' + b.dep + '</strong></td><td>' + pcEscape(from) + ' → ' + pcEscape(to) + '</td>' +
        '<td>' + b.type + '</td><td>' + b.duration + '</td>' +
        '<td><span class="pc-price">¥' + b.price + '</span></td>' +
        '<td><button class="pc-table__book" data-bus="' + b.dep + '">预订</button></td></tr>';
    }).join('');
  });

  document.getElementById('pc-results-body').addEventListener('click', function (event) {
    if (event.target.closest('[data-bus]')) {
      pcToast('演示环境，暂不支持在线支付');
    }
  });
})();
