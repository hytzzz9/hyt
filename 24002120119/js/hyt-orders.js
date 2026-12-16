/**
 * 文件名：hyt-orders.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：订单页脚本，负责状态入口、分类入口与温馨提示交互
 */

'use strict';

(function () {
  function requireLoginThen(message) {
    if (!hytGetToken()) {
      hytToast('请先登录后查看订单');
      setTimeout(function () {
        location.href = 'login.html?redirect=orders.html';
      }, 800);
      return;
    }
    hytToast(message);
  }

  document.getElementById('hyt-status-row').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-status]');
    if (!btn) {
      return;
    }
    requireLoginThen('暂无' + btn.dataset.status + '订单');
  });

  document.querySelector('.hyt-order-cats').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-cat]');
    if (!btn) {
      return;
    }
    if (btn.dataset.cat === '更多订单') {
      hytToast('已展示全部订单类型');
      return;
    }
    requireLoginThen('暂无' + btn.dataset.cat);
  });

  document.getElementById('hyt-order-tip').addEventListener('click', function () {
    hytToast('订单支付后可在“已支付”中查看，开车前可办理改签与退票');
  });
})();
