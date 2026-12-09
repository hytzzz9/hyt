/**
 * 文件名：hyt-pc-profile.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端个人中心。展示登录用户、订单数量，支持退出登录。
 */

'use strict';

(function () {
  const card = document.getElementById('pc-profile-card');
  const user = pcUser.get();

  if (!user) {
    card.innerHTML = '<p class="pc-empty">您还未登录，<a href="pc-login.html">点击登录</a> 后查看个人信息与订单</p>';
    return;
  }

  const orderCount = pcOrders.list().length;
  card.innerHTML =
    '<div class="pc-profile__card">' +
    '<span class="pc-profile__avatar">' + pcEscape(user.name.charAt(0)) + '</span>' +
    '<div class="pc-profile__info"><h1>' + pcEscape(user.name) + '</h1><p>账号：' + pcEscape(user.username) + '</p></div>' +
    '<button class="pc-btn pc-btn--plain" id="pc-logout" type="button">退出登录</button></div>' +
    '<div class="pc-profile__links">' +
    '<a href="pc-orders.html">我的订单（' + orderCount + '）</a>' +
    '<a href="pc.html#pc-query">车票查询</a>' +
    '<a href="pc-assistant.html">智能助手</a></div>';

  document.getElementById('pc-logout').addEventListener('click', function () {
    pcUser.clear();
    pcToast('已退出登录');
    setTimeout(function () { location.href = 'pc.html'; }, 500);
  });
})();
