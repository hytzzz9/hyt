/**
 * 文件名：hyt-login.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：登录页脚本，含图形验证码（Canvas 绘制）、密码显隐、表单校验、登录接口与登录态保存
 */

'use strict';

(function () {
  // 已登录时不再停留在登录页，直接进入目标页（默认个人中心）
  if (hytGetToken()) {
    location.replace(hytQuery('redirect') || 'profile.html');
    return;
  }

  hytSetDemoMode(false);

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
  function hytOfflineLogin(username, password) {
    const accounts = {
      hyt: { username: 'hyt', name: '侯雨彤', phone: '13800006619', level: '普通会员', avatarText: '侯' },
      admin: { username: 'admin', name: '侯雨彤', phone: '13900008888', level: '管理员', avatarText: '侯' }
    };
    if (password !== '123456' || !accounts[username]) {
      return null;
    }
    return { token: 'hyt-token-' + username, user: accounts[username] };
  }

  async function doLogin() {
    const message = validate();
    if (message) {
      showTip(message);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = '登录中...';
    const username = document.getElementById('hyt-login-username').value.trim();
    const password = passwordInput.value;
    let data = null;
    let demoMode = false;
    try {
      data = await hytRequest('/user/login', {
        method: 'POST',
        silent: true,
        body: {
          username: username,
          password: password,
          captcha: document.getElementById('hyt-login-captcha').value.trim()
        }
      });
    } catch (err) {
      const networkError = !err.code && err.message !== 'BAD_RESPONSE' && err.message !== 'UNAUTHORIZED';
      if (networkError) {
        data = hytOfflineLogin(username, password);
        demoMode = !!data;
      }
      if (!data) {
        showTip(networkError ? '后端未连接，请使用演示账号 hyt 或 admin，密码 123456' : (err.message || '登录失败'));
        drawCaptcha();
        document.getElementById('hyt-login-captcha').value = '';
        submitBtn.disabled = false;
        submitBtn.textContent = '登 录';
        return;
      }
    }
    hytSetDemoMode(demoMode);
    hytSetAuth(data.token, data.user);
    hytToast(demoMode ? '后端未连接，已进入演示模式' : '登录成功，欢迎回来');
    const redirect = hytQuery('redirect') || 'index.html';
    setTimeout(function () {
      location.href = redirect;
    }, 700);
  }

  submitBtn.addEventListener('click', doLogin);
  document.getElementById('hyt-login-form').addEventListener('submit', function (event) {
    event.preventDefault();
    doLogin();
  });
})();
