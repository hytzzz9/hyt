/**
 * 文件名：hyt-profile.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：个人中心脚本，含登录态展示、用户信息与订单接口渲染、退出登录
 */

'use strict';

(function () {
  const token = hytGetToken();
  const loginLink = document.getElementById('hyt-profile-login');
  const orderBox = document.getElementById('hyt-order-list');
  const logoutBtn = document.getElementById('hyt-logout');

  function renderCollectCount() {
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem('hyt_collect') || '[]');
    } catch (err) {
      list = [];
    }
    document.getElementById('hyt-stat-collect').textContent = list.length;
    document.getElementById('hyt-menu-collect').textContent = list.length + ' 个车次';
  }

  function renderOrders(list) {
    if (!list.length) {
      orderBox.innerHTML = hytEmptyHtml('还没有订单，去首页查票吧');
      return;
    }
    orderBox.innerHTML = list
      .map(function (order) {
        return (
          '<article class="hyt-order-item">' +
            '<div class="hyt-order-item__head">' +
              '<span>订单号 ' + hytEscape(order.orderNo) + '</span>' +
              '<span class="hyt-order-item__state">' + hytEscape(order.state) + '</span>' +
            '</div>' +
            '<div class="hyt-order-item__body">' +
              '<div>' +
                '<p class="hyt-order-item__route">' + hytEscape(order.from) + ' → ' + hytEscape(order.to) + '</p>' +
                '<p class="hyt-order-item__desc">' + hytEscape(order.date) + ' · ' + hytEscape(order.departTime) + ' 开 · ' + hytEscape(order.seatType) + ' · ' + hytEscape(order.passenger) + '</p>' +
              '</div>' +
              '<span class="hyt-seat__price">¥' + order.amount + '</span>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  if (!token) {
    document.getElementById('hyt-profile-name').textContent = '未登录';
    document.getElementById('hyt-profile-phone').textContent = '登录后查看订单与收藏';
    loginLink.style.display = '';
    orderBox.innerHTML = '<div class="hyt-empty"><p>登录后可查看您的购票订单</p><a class="hyt-btn" style="width:3rem;height:0.72rem;margin:0.32rem auto 0" href="login.html?redirect=profile.html">立即登录</a></div>';
    renderCollectCount();
    return;
  }

  loginLink.style.display = 'none';
  logoutBtn.style.display = 'block';

  hytRequest('/user/profile')
    .then(function (user) {
      document.getElementById('hyt-avatar').textContent = user.avatarText || '我';
      document.getElementById('hyt-profile-name').textContent = user.name;
      document.getElementById('hyt-profile-phone').textContent = user.phone + ' · ' + user.level;
      document.getElementById('hyt-stat-order').textContent = user.orderCount;
    })
    .catch(function () {
      document.getElementById('hyt-profile-name').textContent = '信息加载失败';
    });

  hytRequest('/order/list')
    .then(function (data) {
      renderOrders(data.list);
      document.getElementById('hyt-stat-order').textContent = data.total;
    })
    .catch(function () {
      orderBox.innerHTML = hytEmptyHtml('订单加载失败');
    });

  renderCollectCount();

  logoutBtn.addEventListener('click', function () {
    hytClearAuth();
    hytToast('已退出登录');
    setTimeout(function () {
      location.reload();
    }, 600);
  });
})();
