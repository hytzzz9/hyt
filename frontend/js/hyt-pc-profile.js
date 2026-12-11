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
    '<div class="pc-profile__stats">' +
    '<div class="pc-stat"><b>2,680</b><span>会员积分</span></div>' +
    '<div class="pc-stat"><b>3 张</b><span>优惠券</span></div>' +
    '<div class="pc-stat"><b>' + orderCount + ' 笔</b><span>我的订单</span></div></div>' +
    '<div class="pc-profile__section"><h2>铁路畅行会员</h2>' +
    '<p class="pc-profile__member">二星级会员 · 乘车积积分，每 100 积分可抵 1 元车票款</p></div>' +
    '<div class="pc-profile__section"><h2>常用乘车人</h2>' +
    '<div class="pc-passenger"><span>侯雨彤</span><span>学生 · 身份证 2102**********0019</span></div>' +
    '<div class="pc-passenger"><span>张明</span><span>成人 · 身份证 1101**********2233</span></div></div>' +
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
