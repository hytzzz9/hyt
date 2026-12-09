/**
 * 文件名：hyt-pc-login.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端登录。本地表单校验，登录成功写入 hyt_pc_user 并按 redirect 回跳。
 */

'use strict';

(function () {
  const form = document.getElementById('pc-login-form');
  const errorEl = document.getElementById('pc-login-error');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const username = document.getElementById('pc-login-name').value.trim();
    const password = document.getElementById('pc-login-pass').value;

    function fail(message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      return fail('用户名为 3-20 位字母、数字或下划线');
    }
    if (password.length < 6) {
      return fail('密码长度不能少于 6 位');
    }

    errorEl.hidden = true;
    pcUser.set({ username: username, name: username === 'hyt' ? '侯雨彤' : username });
    pcToast('登录成功');
    const redirect = new URLSearchParams(location.search).get('redirect') || 'pc-profile.html';
    setTimeout(function () {
      location.href = /^(pc-[a-z]+\.html)/.test(redirect) ? redirect : 'pc-profile.html';
    }, 500);
  });
})();
