/**
 * 文件名：hyt-about.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：出行须知页脚本，实现手风琴展开收起（同一时间仅展开一项）
 */

'use strict';

(function () {
  const heads = document.querySelectorAll('#hyt-accordion .hyt-accordion__head');

  heads.forEach(function (head) {
    head.addEventListener('click', function () {
      const panel = head.nextElementSibling;
      const isOpen = head.classList.contains('is-open');

      heads.forEach(function (item) {
        item.classList.remove('is-open');
        item.nextElementSibling.classList.remove('is-open');
      });

      if (!isOpen) {
        head.classList.add('is-open');
        panel.classList.add('is-open');
      }
    });
  });
})();
