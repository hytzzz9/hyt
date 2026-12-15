/**
 * 文件名：hyt-profile.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：我的页面脚本，负责登录态展示、用户信息加载与退出登录
 */

'use strict';

(function () {
  const token = hytGetToken();
  const nameEl = document.getElementById('hyt-profile-name');
  const avatarEl = document.getElementById('hyt-avatar');
  const logoutBtn = document.getElementById('hyt-logout');
  const userEl = document.querySelector('.hyt-me-user');
  const tagsEl = document.querySelector('.hyt-me-tags');
  const logoutCard = document.querySelector('.hyt-me-card--logout');

  function renderLoggedOut() {
    nameEl.textContent = '未登录';
    avatarEl.textContent = '未';
    tagsEl.hidden = true;
    logoutCard.hidden = true;
  }

  function renderUser(user) {
    const name = user && user.name ? user.name : '侯雨彤';
    nameEl.textContent = name;
    avatarEl.textContent = user && user.avatarText ? user.avatarText : name.charAt(0);
    tagsEl.hidden = false;
    logoutCard.hidden = false;
  }

  /* 会员活动轮播：自动切换 + 手势滑动 */
  const bannerTrack = document.getElementById('hyt-me-banner-track');
  const bannerBox = document.getElementById('hyt-me-banner');
  const bannerCount = bannerTrack.children.length;
  let bannerIndex = 0;
  let bannerStartX = 0;

  function showBanner(index) {
    bannerIndex = (index + bannerCount) % bannerCount;
    bannerTrack.style.transform = 'translateX(-' + (bannerIndex * 100) + '%)';
  }

  setInterval(function () {
    showBanner(bannerIndex + 1);
  }, 4000);

  bannerBox.addEventListener('touchstart', function (event) {
    bannerStartX = event.touches[0].clientX;
  }, { passive: true });

  bannerBox.addEventListener('touchend', function (event) {
    const delta = event.changedTouches[0].clientX - bannerStartX;
    if (Math.abs(delta) < 36) {
      return;
    }
    showBanner(delta < 0 ? bannerIndex + 1 : bannerIndex - 1);
  });

  if (token) {
    renderUser(hytGetUser());
    if (!hytIsDemoMode()) {
      hytRequest('/user/profile', { silent: true })
        .then(renderUser)
        .catch(function () {
          /* 网络异常时保留本地登录用户信息 */
        });
    }
  } else {
    renderLoggedOut();
  }

  userEl.addEventListener('click', function () {
    if (!hytGetToken()) {
      location.href = 'login.html?redirect=profile.html';
    }
  });

  logoutBtn.addEventListener('click', function () {
    hytClearAuth();
    renderLoggedOut();
    hytToast('已退出登录');
  });
})();
