/**
 * 文件名：hyt-register.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：注册页脚本，含逐项正则校验、两次密码一致性校验、注册接口调用
 */

'use strict';

(function () {
  const tipEl = document.getElementById('hyt-reg-tip');
  const submitBtn = document.getElementById('hyt-reg-submit');

  function showTip(message) {
    tipEl.textContent = message;
    tipEl.classList.add('is-show');
  }

  function validate() {
    const username = document.getElementById('hyt-reg-username').value.trim();
    const name = document.getElementById('hyt-reg-name').value.trim();
    const phone = document.getElementById('hyt-reg-phone').value.trim();
    const password = document.getElementById('hyt-reg-password').value;
    const confirm = document.getElementById('hyt-reg-confirm').value;
    const agree = document.getElementById('hyt-reg-agree').checked;

    if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username)) {
      return '用户名须以字母开头，3-20 位字母、数字或下划线';
    }
    if (!/^[\u4e00-\u9fa5]{2,10}$/.test(name)) {
      return '请输入 2-10 位中文真实姓名';
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return '请输入正确的 11 位手机号';
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,16}$/.test(password)) {
      return '密码须为 6-16 位，且同时包含字母与数字';
    }
    if (password !== confirm) {
      return '两次输入的密码不一致';
    }
    if (!agree) {
      return '请先阅读并同意用户注册协议';
    }
    return '';
  }

  document.querySelectorAll('#hyt-register-form input').forEach(function (input) {
    input.addEventListener('input', function () {
      tipEl.classList.remove('is-show');
    });
  });

  async function doRegister() {
    const message = validate();
    if (message) {
      showTip(message);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = '注册中...';
    try {
      const username = document.getElementById('hyt-reg-username').value.trim();
      await hytRequest('/user/register', {
        method: 'POST',
        body: {
          username: username,
          name: document.getElementById('hyt-reg-name').value.trim(),
          phone: document.getElementById('hyt-reg-phone').value.trim(),
          password: document.getElementById('hyt-reg-password').value
        }
      });
      hytToast('注册成功，请登录');
      setTimeout(function () {
        location.href = 'login.html?redirect=index.html&username=' + encodeURIComponent(username);
      }, 900);
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = '注 册';
    }
  }

  submitBtn.addEventListener('click', doRegister);
  document.getElementById('hyt-register-form').addEventListener('submit', function (event) {
    event.preventDefault();
    doRegister();
  });
})();
