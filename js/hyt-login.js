/**
 * 文件名：hyt-login.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：登录页脚本，含图形验证码（Canvas 绘制）、密码显隐、表单校验、登录接口与登录态保存
 */

'use strict';

(function () {
  function showLoggedIn() {
    const user = hytGetUser() || {};
    const name = user.name || user.username || '铁路12306用户';
    document.getElementById('hyt-login-name').textContent = name;
    document.getElementById('hyt-login-avatar').textContent = user.avatarText || name.charAt(0);
    document.getElementById('hyt-login-done').hidden = false;
    document.querySelector('.hyt-main').hidden = true;
    document.getElementById('hyt-login-logout').addEventListener('click', function () {
      hytClearAuth();
      hytToast('已退出登录');
      setTimeout(function () {
        location.reload();
      }, 500);
    });
  }

  if (hytGetToken()) {
    showLoggedIn();
    return;
  }

  const canvas = document.getElementById('hyt-captcha');
  const ctx = canvas.getContext('2d');
  const tipEl = document.getElementById('hyt-login-tip');
  const submitBtn = document.getElementById('hyt-login-submit');
  let captchaCode = '';

  /* ---------- 1. Canvas 图形验证码 ---------- */
  function randomChar() {
    const pool = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return pool.charAt(Math.floor(Math.random() * pool.length));
  }

  function drawCaptcha() {
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#f0f4fb';
    ctx.fillRect(0, 0, width, height);

    // 干扰线
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = 'rgba(43, 107, 214, ' + (0.15 + Math.random() * 0.2) + ')';
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.stroke();
    }

    // 干扰点
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = 'rgba(43, 107, 214, ' + Math.random() * 0.4 + ')';
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    captchaCode = '';
    for (let i = 0; i < 4; i++) {
      const char = randomChar();
      captchaCode += char;
      ctx.save();
      ctx.translate(30 + i * 42, 42 + (Math.random() * 6 - 3));
      ctx.rotate((Math.random() * 30 - 15) * Math.PI / 180);
      ctx.font = 'bold 30px "Microsoft YaHei", sans-serif';
      ctx.fillStyle = 'hsl(' + Math.floor(Math.random() * 40 + 200) + ', 62%, 34%)';
      ctx.textAlign = 'center';
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
  }

  drawCaptcha();
  canvas.addEventListener('click', drawCaptcha);

  const prefilledName = hytQuery('username');
  if (prefilledName) {
    document.getElementById('hyt-login-username').value = prefilledName;
  }

  /* ---------- 2. 密码显隐 ---------- */
  const passwordInput = document.getElementById('hyt-login-password');
  const eyeBtn = document.getElementById('hyt-login-eye');
  eyeBtn.addEventListener('click', function () {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    eyeBtn.innerHTML = '<svg class="hyt-icon"><use href="images/icons.svg#' + (isHidden ? 'i-eye' : 'i-eye-off') + '"></use></svg>';
  });

  /* ---------- 3. 校验 ---------- */
  function showTip(message) {
    tipEl.textContent = message;
    tipEl.classList.add('is-show');
  }

  function validate() {
    const username = document.getElementById('hyt-login-username').value.trim();
    const password = passwordInput.value;
    const captcha = document.getElementById('hyt-login-captcha').value.trim();

    if (!username) {
      return '请输入用户名或手机号';
    }
    if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]{3,20}$/.test(username)) {
      return '用户名需为 3-20 位字母、数字或下划线';
    }
    if (!/^[a-zA-Z0-9]{6,16}$/.test(password)) {
      return '密码需为 6-16 位字母或数字';
    }
    if (!captcha) {
      return '请输入图形验证码';
    }
    if (captcha.toUpperCase() !== captchaCode) {
      drawCaptcha();
      return '验证码不正确，请重新输入';
    }
    return '';
  }

  ['hyt-login-username', 'hyt-login-password', 'hyt-login-captcha'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', function () {
      tipEl.classList.remove('is-show');
    });
  });

  /* ---------- 4. 登录 ---------- */
  async function doLogin() {
    const message = validate();
    if (message) {
      showTip(message);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = '登录中...';
    try {
      const data = await hytRequest('/user/login', {
        method: 'POST',
        body: {
          username: document.getElementById('hyt-login-username').value.trim(),
          password: passwordInput.value,
          captcha: document.getElementById('hyt-login-captcha').value.trim()
        }
      });
      hytSetAuth(data.token, data.user);
      hytToast('登录成功，欢迎回来');
      const redirect = hytQuery('redirect') || 'index.html';
      setTimeout(function () {
        location.href = redirect;
      }, 700);
    } catch (err) {
      drawCaptcha();
      document.getElementById('hyt-login-captcha').value = '';
      submitBtn.disabled = false;
      submitBtn.textContent = '登 录';
    }
  }

  submitBtn.addEventListener('click', doLogin);
  document.getElementById('hyt-login-form').addEventListener('submit', function (event) {
    event.preventDefault();
    doLogin();
  });
})();
