/**
 * 文件名：hyt-pc-detail.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端车次详情。URL 传参 id 从 data/trains.json 加载，
 *       选择席别预订需登录，订单写入 localStorage（hyt_pc_orders）。
 */

'use strict';

(function () {
  const card = document.getElementById('pc-detail-card');
  const id = new URLSearchParams(location.search).get('id') || '';

  // id 带 s 前缀表示本地演示车次；否则先查数据库（管理后台维护的车次），查不到再回退本地。
  const isLocal = id.charAt(0) === 's';
  const localId = isLocal ? id.slice(1) : id;

  function loadLocalTrain() {
    const source = window.PC_TRAINS
      ? Promise.resolve({ list: window.PC_TRAINS })
      : fetch('data/pc-trains.json').then(function (res) { return res.json(); });
    return source.then(function (data) {
      return (data.list || []).find(function (t) { return String(t.id) === localId; }) || null;
    });
  }

  const apiPromise = isLocal || !/^\d+$/.test(id)
    ? Promise.resolve(null)
    : fetch('/api/train/detail?id=' + id)
      .then(function (res) { return res.json(); })
      .then(function (json) {
        return json && json.code === 0 && json.data ? json.data.train : null;
      })
      .catch(function () { return null; });

  Promise.all([apiPromise, loadLocalTrain()]).then(function (result) {
      const train = result[0] || result[1];
      if (!train) {
        card.innerHTML = '<p class="pc-empty">未找到该车次，<a href="pc.html">返回首页查询</a></p>';
        return;
      }
      const today = new Date();
      const dateStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') +
        '-' + String(today.getDate()).padStart(2, '0');
      const seats = (train.seats && train.seats.length)
        ? train.seats.map(function (seat) {
          return { name: seat.name, price: seat.price };
        })
        : [
          { name: '二等座', price: train.minPrice },
          { name: '一等座', price: Math.round(train.minPrice * 1.6) },
          { name: '商务座', price: Math.round(train.minPrice * 3.1) },
        ];

      card.innerHTML =
        '<h1 class="pc-panel__title">' + pcEscape(train.trainNo) + '　' + pcEscape(train.from) + ' → ' + pcEscape(train.to) + '</h1>' +
        '<div class="pc-detail__info">' +
        '<div><small>出发时间</small><b>' + train.departTime + '</b><span>' + pcEscape(train.from) + '</span></div>' +
        '<div><small>历时</small><b>' + pcEscape(train.duration) + '</b><span>' + pcEscape(train.type || '') + '</span></div>' +
        '<div><small>到达时间</small><b>' + train.arriveTime + '</b><span>' + pcEscape(train.to) + '</span></div>' +
        '</div>' +
        '<label class="pc-detail__date">乘车日期 <input id="pc-detail-date" type="date" value="' + dateStr + '"></label>' +
        '<table class="pc-table"><thead><tr><th>席别</th><th>票价</th><th>余票</th><th>操作</th></tr></thead><tbody>' +
        seats.map(function (seat) {
          return '<tr><td>' + seat.name + '</td><td><span class="pc-price">¥' + seat.price + '</span></td><td>有</td>' +
            '<td><button class="pc-table__book" data-seat="' + seat.name + '" data-price="' + seat.price + '">预订</button></td></tr>';
        }).join('') + '</tbody></table>';

      card.addEventListener('click', function (event) {
        const btn = event.target.closest('[data-seat]');
        if (!btn) {
          return;
        }
        if (!pcUser.get()) {
          pcToast('请先登录后再预订');
          setTimeout(function () {
            location.href = 'pc-login.html?redirect=' + encodeURIComponent('pc-detail.html' + location.search);
          }, 700);
          return;
        }
        pcOrders.add({
          kind: 'train',
          trainNo: train.trainNo,
          from: train.from,
          to: train.to,
          date: document.getElementById('pc-detail-date').value,
          seat: btn.dataset.seat,
          price: Number(btn.dataset.price),
          status: '已支付',
        });
        pcToast('预订成功，已生成订单');
        setTimeout(function () { location.href = 'pc-orders.html'; }, 700);
      });
    })
    .catch(function () {
      card.innerHTML = '<p class="pc-empty">数据加载失败，请稍后重试</p>';
    });
})();
