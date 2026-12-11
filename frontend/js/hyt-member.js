/**
 * 文件名：hyt-member.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：铁路会员页脚本，负责会员功能入口提示
 */

'use strict';

(function () {
  document.querySelector('.hyt-member-list').addEventListener('click', function (event) {
    const row = event.target.closest('[data-member]');
    if (!row) {
      return;
    }
    hytToast(row.dataset.member + '功能正在建设中');
  });
})();
