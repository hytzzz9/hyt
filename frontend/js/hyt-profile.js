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
    hytRequest('/user/profile', { silent: true })
      .then(function (user) {
        nameEl.textContent = user.name;
        if (user.avatarText) {
          avatarEl.textContent = user.avatarText;
        }
      })
      .catch(function () {
        /* 接口异常时保留演示信息 */
      });
  } else {
    document.querySelector('.hyt-me-card--logout').hidden = true;
    document.querySelector('.hyt-me-user').addEventListener('click', function () {
      location.href = 'login.html?redirect=profile.html';
    });
    return;
  }

  logoutBtn.addEventListener('click', function () {
    hytClearAuth();
    hytToast('已退出登录');
    setTimeout(function () {
      location.reload();
    }, 600);
  });
})();
