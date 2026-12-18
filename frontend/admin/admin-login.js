/**
 * 文件名：admin-login.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 */

'use strict';

/* 后台使用独立的登录态，避免与手机端普通账号互相覆盖 */
HYT.tokenKey = 'hyt_admin_token';
HYT.userKey = 'hyt_admin_user';

const tipEl = document.getElementById('hyt-admin-login-tip');
const submitBtn = document.getElementById('hyt-admin-submit');

// 线上静态地址或非本地地址连不到后端，直接提示正确的本地入口
(function checkOrigin() {
  const host = location.hostname;
  const isLocal = location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1';
  if (!isLocal) {
    tipEl.textContent = '后台需要本地服务，请打开 http://localhost:8119/admin/login.html';
    tipEl.classList.add('is-show');
  }
})();

function showTip(msg) {
  tipEl.textContent = msg;
  tipEl.classList.add('is-show');
}

function validate() {
  const u = document.getElementById('hyt-admin-username').value.trim();
  const p = document.getElementById('hyt-admin-password').value;
  if (!u) return '请输入管理员账号';
  if (!p || p.length < 6) return '密码至少 6 位';
  return '';
}

document.getElementById('hyt-admin-eye').addEventListener('click', function () {
  const input = document.getElementById('hyt-admin-password');
  input.type = input.type === 'password' ? 'text' : 'password';
});

document.querySelectorAll('#hyt-admin-login-form input').forEach(function (el) {
  el.addEventListener('input', function () { tipEl.classList.remove('is-show'); });
});

document.getElementById('hyt-admin-login-form').addEventListener('submit', async function (event) {
  event.preventDefault();
  const msg = validate();
  if (msg) return showTip(msg);

  submitBtn.disabled = true;
  submitBtn.textContent = '登录中...';
  try {
    const data = await hytRequest('/user/login', {
      method: 'POST',
      body: {
        username: document.getElementById('hyt-admin-username').value.trim(),
        password: document.getElementById('hyt-admin-password').value
      }
    });
    if (data.user.level !== '管理员') {
      hytClearAuth();
      showTip('当前账号无管理员权限');
      submitBtn.disabled = false;
      submitBtn.textContent = '登 录';
      return;
    }
    hytSetAuth(data.token, data.user);
    location.href = 'index.html';
  } catch (err) {
    submitBtn.disabled = false;
    submitBtn.textContent = '登 录';
    const message = (err && err.message) || '';
    const isNetwork = /fetch|network|load failed|failed to fetch/i.test(message);
    showTip(isNetwork ? '连不上后端服务，请双击项目根目录的「启动本地服务.bat」后重试' : (message || '登录失败'));
  }
});

// 已登录管理员直接进控制台；先向服务端校验登录态，失效则清掉，避免与首页互相跳转
if (hytGetToken() && hytGetUser() && hytGetUser().level === '管理员') {
  hytRequest('/admin/stat/overview', { silent: true })
    .then(function () {
      location.replace('index.html');
    })
    .catch(function () {
      hytClearAuth();
    });
}
