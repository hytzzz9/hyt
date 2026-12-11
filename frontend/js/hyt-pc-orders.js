/**
 * 文件名：hyt-pc-orders.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端订单页。读取本地订单（hyt_pc_orders），支持退票（删除）。
 */

'use strict';

(function () {
  const listEl = document.getElementById('pc-orders-list');

  function render() {
    const orders = pcOrders.list();
    if (!orders.length) {
      listEl.innerHTML = '<p class="pc-empty">暂无订单，去 <a href="pc.html#pc-query">车票查询</a> 预订一张车票吧</p>';
      return;
    }
    listEl.innerHTML = '<table class="pc-table"><thead><tr>' +
      '<th>订单号</th><th>车次</th><th>出发 / 到达</th><th>乘车日期</th><th>席别</th><th>票价</th><th>状态</th><th>操作</th>' +
      '</tr></thead><tbody>' + orders.map(function (o) {
        return '<tr><td>' + o.id + '</td><td><strong>' + pcEscape(o.trainNo) + '</strong></td>' +
          '<td>' + pcEscape(o.from) + ' → ' + pcEscape(o.to) + '</td>' +
          '<td>' + pcEscape(o.date) + '</td><td>' + pcEscape(o.seat) + '</td>' +
          '<td><span class="pc-price">¥' + o.price + '</span></td><td>' + pcEscape(o.status) + '</td>' +
          '<td><button class="pc-table__refund" data-id="' + o.id + '">退票</button></td></tr>';
      }).join('') + '</tbody></table>';
  }

  listEl.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-id]');
    if (btn) {
      pcOrders.remove(Number(btn.dataset.id));
      pcToast('已退票，订单已取消');
      render();
    }
  });

  render();
})();
