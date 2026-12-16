/**
 * 文件名：hyt-settings.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：设置页脚本，负责设置项提示与退出登录
 */

'use strict';

(function () {
  document.querySelectorAll('[data-set-tip]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      hytToast(btn.dataset.setTip + '功能正在建设中');
    });
  });

  document.getElementById('hyt-set-logout').addEventListener('click', function () {
    hytClearAuth();
    hytToast('已退出登录');
    setTimeout(function () {
      location.href = 'profile.html';
    }, 600);
  });
})();
