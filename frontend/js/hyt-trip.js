/**
 * 文件名：hyt-trip.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：出行服务页脚本，负责添加到日历与行程操作提示
 */

'use strict';

(function () {
  document.getElementById('hyt-add-calendar').addEventListener('click', function () {
    hytToast('已将 G729 行程添加到日历');
  });

  document.querySelector('.hyt-trip-card__actions').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-trip-act]');
    if (!btn) {
      return;
    }
    if (!hytGetToken()) {
      hytToast('请先登录后办理' + btn.dataset.tripAct);
      setTimeout(function () {
        location.href = 'login.html?redirect=trip.html';
      }, 800);
      return;
    }
    hytToast('已进入' + btn.dataset.tripAct + '流程（演示）');
  });
})();
