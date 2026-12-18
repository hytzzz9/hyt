/**
 * 文件名：admin.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：后台主控制器，含鉴权拦截、Tab 切换、仪表盘 ECharts 图表、车次/用户/订单 CRUD
 */

'use strict';

/* 后台使用独立的登录态，避免与手机端普通账号互相覆盖 */
HYT.tokenKey = 'hyt_admin_token';
HYT.userKey = 'hyt_admin_user';

/* ========== 1. 鉴权拦截 ========== */
(function guard() {
  const token = hytGetToken();
  const user = hytGetUser();
  if (!token || !user) {
    hytClearAuth();
    location.replace('login.html?redirect=index.html');
    return;
  }
  if (user.level !== '管理员') {
    hytClearAuth();
    location.replace('login.html');
  }
})();

/* 401 统一拦截 */
const _origHandle = hytHandleResponse;
hytHandleResponse = function (res) {
  if (res && res.code === 401) {
    hytClearAuth();
    location.replace('login.html');
    throw new Error('UNAUTHORIZED');
  }
  if (res && res.code === 403) {
    HYTMG.toast('无管理员权限', 'error');
    throw new Error('FORBIDDEN');
  }
  if (!res || typeof res.code === 'undefined') {
    HYTMG.toast('响应格式异常', 'error');
    throw new Error('BAD_RESPONSE');
  }
  if (res.code !== 0) {
    HYTMG.toast(res.message || '请求失败', 'error');
    throw new Error(res.message || 'REQUEST_FAILED');
  }
  return res.data;
};

/* ========== 1.1 后端未连接提示 ========== */
/* 服务没启动时页面只会是空数据，这里明确提示并给出重试入口 */
const hytOfflineBar = (function () {
  let bar = null;
  return {
    show: function () {
      if (bar) return;
      bar = document.createElement('div');
      bar.className = 'hyt-admin-offline';
      const text = document.createElement('span');
      text.textContent = '连不上后端服务，数据无法加载。请双击项目根目录的「启动本地服务.bat」，服务会自动在后台运行。';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '重试';
      btn.addEventListener('click', function () { location.reload(); });
      bar.appendChild(text);
      bar.appendChild(btn);
      document.body.appendChild(bar);
    },
    hide: function () {
      if (!bar) return;
      bar.remove();
      bar = null;
    }
  };
})();

const _hytRequestWithoutBar = hytRequest;
hytRequest = async function (path, options) {
  try {
    const data = await _hytRequestWithoutBar(path, options);
    hytOfflineBar.hide();
    return data;
  } catch (err) {
    // 无 code 的错误说明请求没到服务端（网络层失败），提示服务未启动
    if (err && typeof err.code === 'undefined') {
      hytOfflineBar.show();
    }
    throw err;
  }
};

/* ========== 2. 顶部信息 ========== */
(function initUser() {
  const u = hytGetUser();
  if (u) {
    document.getElementById('hyt-admin-name').textContent = u.name || '管理员';
    document.getElementById('hyt-admin-avatar').textContent = (u.avatarText || '管').charAt(0);
  }
})();

document.getElementById('hyt-admin-logout').addEventListener('click', function () {
  hytClearAuth();
  location.href = 'login.html';
});

/* ========== 3. 侧边栏 Tab 切换 ========== */
const PANELS = {
  dashboard: { title: '仪表盘', crumb: '概览', init: initDashboard },
  train:     { title: '车次管理', crumb: '车次', init: function () { trainPanel.load(); } },
  user:      { title: '用户管理', crumb: '用户', init: function () { userPanel.load(); } },
  order:     { title: '订单管理', crumb: '订单', init: function () { refreshOrderBadge(); } }
};

document.querySelectorAll('#hyt-admin-menu .hyt-admin-menu__item').forEach(function (item) {
  item.addEventListener('click', function () {
    document.querySelectorAll('#hyt-admin-menu .hyt-admin-menu__item').forEach(function (i) {
      i.classList.remove('is-active');
    });
    item.classList.add('is-active');
    const panel = item.dataset.panel;
    Object.keys(PANELS).forEach(function (name) {
      document.getElementById('panel-' + name).classList.toggle('hyt-admin-hidden', name !== panel);
    });
    document.getElementById('hyt-admin-title').textContent = PANELS[panel].title;
    document.getElementById('hyt-admin-crumb').textContent = PANELS[panel].crumb;
    if (!item.dataset.inited && PANELS[panel].init) {
      PANELS[panel].init();
      item.dataset.inited = '1';
    }
  });
});

/* ========== 4. 仪表盘 ========== */
let chartsReady = false;
function initDashboard() {
  if (chartsReady) return;
  chartsReady = true;
  const statCard = function (id, v) { document.getElementById(id).textContent = v; };

  const charts = {
    byDay: echarts.init(document.getElementById('chart-by-day')),
    byType: echarts.init(document.getElementById('chart-by-type')),
    byState: echarts.init(document.getElementById('chart-by-state'))
  };
  window.addEventListener('resize', function () {
    charts.byDay.resize();
    charts.byType.resize();
    charts.byState.resize();
  });

  hytRequest('/admin/stat/overview').then(function (data) {
    statCard('stat-train', data.trainCount);
    statCard('stat-user', data.userCount);
    statCard('stat-order', data.orderCount);
    statCard('stat-revenue', '¥ ' + data.revenue);

    charts.byDay.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, top: 20, bottom: 30 },
      xAxis: { type: 'category', data: data.byDay.map(function (x) { return x.date; }) },
      yAxis: { type: 'value', minInterval: 1 },
      series: [{
        type: 'bar', data: data.byDay.map(function (x) { return x.value; }),
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#4b8ef0' },
            { offset: 1, color: '#2b6bd6' }
          ])
        }
      }]
    });

    charts.byType.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { fontSize: 12 } },
      series: [{
        type: 'pie', radius: ['45%', '72%'], center: ['50%', '45%'],
        label: { show: false },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
        data: data.byType.map(function (x) { return { name: x.name + ' 字头', value: x.value }; }),
        color: ['#2b6bd6', '#27b57d', '#ff7a1a', '#9c8cff', '#e34d4d']
      }]
    });

    charts.byState.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { fontSize: 12 } },
      series: [{
        type: 'pie', radius: ['50%', '70%'], center: ['50%', '45%'],
        label: { show: false },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
        data: data.byState,
        color: ['#27b57d', '#ff7a1a', '#e34d4d']
      }]
    });
  }).catch(function () {});
}

/* ========== 5. 车次管理 ========== */
const trainPanel = HYTMG.table(
  document.getElementById('panel-train').querySelector('.hyt-admin-card'),
  [
    { label: '车次' }, { label: '类型' }, { label: '出发→到达' },
    { label: '出发' }, { label: '到达' }, { label: '时长' },
    { label: '最低票价' }, { label: '操作' }
  ],
  function renderRow(row) {
    return (
      '<tr>' +
        '<td style="font-weight:600"> ' + hytEscape(row.trainNo) + '</td>' +
        '<td><span class="hyt-admin-badge hyt-admin-badge--blue">' + hytEscape(row.type) + ' · ' + hytEscape(row.typeName) + '</span></td>' +
        '<td>' + hytEscape(row.from) + ' → ' + hytEscape(row.to) + '</td>' +
        '<td>' + hytEscape(row.departTime) + '</td>' +
        '<td>' + hytEscape(row.arriveTime) + '</td>' +
        '<td>' + hytEscape(row.duration) + '</td>' +
        '<td style="color:#ff7a1a;font-weight:600">¥ ' + row.minPrice + '</td>' +
        '<td><div class="hyt-admin-actions">' +
          '<button data-act="edit" data-id="' + row.id + '">编辑</button>' +
          '<button class="hyt-admin-actions__del" data-act="del" data-id="' + row.id + '">删除</button>' +
        '</div></td>' +
      '</tr>'
    );
  },
  { url: '/admin/train/list' }
);

/* 车次 Tab 筛选 */
(function initTrain() {
  const panel = document.getElementById('panel-train');
  const kw = panel.querySelector('#train-kw');
  const typeSel = panel.querySelector('#train-type');
  function doSearch() {
    trainPanel.load({ kw: kw.value.trim(), type: typeSel.value, page: 1 });
  }
  panel.querySelector('#train-search').addEventListener('click', doSearch);
  typeSel.addEventListener('change', doSearch);
  kw.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });

  /* 新增 */
  panel.querySelector('#train-add').addEventListener('click', function () {
    trainForm(null, doSearch);
  });

  /* 行内操作：编辑 / 删除 */
  panel.querySelector('#train-card').addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.act === 'del') {
      HYTMG.modal('删除确认', '<p style="font-size:14px;color:#555">确定删除车次？关联订单将仅解除关联。</p>', async function (close) {
        await hytRequest('/admin/train/' + id, { method: 'DELETE' });
        HYTMG.toast('已删除', 'success');
        close();
        doSearch();
      });
    } else {
      hytRequest('/admin/train/list?size=500').then(function (data) {
        const row = data.list.find(function (r) { return r.id === id; });
        trainForm(row, doSearch);
      });
    }
  });
})();

function trainForm(row, onDone) {
  const isEdit = !!row;
  const data = row || {
    trainNo: '', type: 'G', typeName: '高铁',
    from: '', to: '', fromCity: '', toCity: '',
    departTime: '08:00', arriveTime: '12:00', duration: '4时00分',
    durationMinutes: 240, date: new Date().toISOString().slice(0, 10), minPrice: 300,
    stopCount: 2, mileage: 1000,
    tags: ['可预订'],
    seats: [
      { type: 'second', name: '二等座', price: 300, left: 20, desc: '3+2 布局' }
    ],
    schedule: [
      { station: '始发站', arrive: '--', depart: '08:00', stay: '始发' },
      { station: '终点站', arrive: '12:00', depart: '--', stay: '终到' }
    ]
  };
  const tagsStr = Array.isArray(data.tags) ? data.tags.join(',') : '';
  const seatsStr = JSON.stringify(data.seats, null, 2);
  const schedStr = JSON.stringify(data.schedule, null, 2);

  const html = `
    <div class="hyt-admin-form__row"><label>车次号</label><input id="f-trainNo" value="${hytEscape(data.trainNo)}" placeholder="如 G701"></div>
    <div class="hyt-admin-form__row"><label>类型</label><select id="f-type">
      <option value="G" ${data.type==='G'?'selected':''}>G 高铁</option>
      <option value="D" ${data.type==='D'?'selected':''}>D 动车</option>
      <option value="Z" ${data.type==='Z'?'selected':''}>Z 直达</option>
      <option value="K" ${data.type==='K'?'selected':''}>K 快速</option>
    </select></div>
    <div class="hyt-admin-form__row"><label>类型名</label><input id="f-typeName" value="${hytEscape(data.typeName)}"></div>
    <div class="hyt-admin-form__row"><label>出发站</label><input id="f-from" value="${hytEscape(data.from)}"></div>
    <div class="hyt-admin-form__row"><label>到达站</label><input id="f-to" value="${hytEscape(data.to)}"></div>
    <div class="hyt-admin-form__row"><label>出发城市</label><input id="f-fromCity" value="${hytEscape(data.fromCity)}"></div>
    <div class="hyt-admin-form__row"><label>到达城市</label><input id="f-toCity" value="${hytEscape(data.toCity)}"></div>
    <div class="hyt-admin-form__row"><label>出发时间</label><input id="f-departTime" value="${hytEscape(data.departTime)}" placeholder="08:00"></div>
    <div class="hyt-admin-form__row"><label>到达时间</label><input id="f-arriveTime" value="${hytEscape(data.arriveTime)}" placeholder="12:00"></div>
    <div class="hyt-admin-form__row"><label>时长</label><input id="f-duration" value="${hytEscape(data.duration)}" placeholder="4时00分"></div>
    <div class="hyt-admin-form__row"><label>时长(分)</label><input id="f-durationMinutes" type="number" value="${data.durationMinutes}"></div>
    <div class="hyt-admin-form__row"><label>日期</label><input id="f-date" value="${hytEscape(data.date)}" type="date"></div>
    <div class="hyt-admin-form__row"><label>最低票价</label><input id="f-minPrice" type="number" value="${data.minPrice}"></div>
    <div class="hyt-admin-form__row"><label>经停数</label><input id="f-stopCount" type="number" value="${data.stopCount}"></div>
    <div class="hyt-admin-form__row"><label>里程(km)</label><input id="f-mileage" type="number" value="${data.mileage}"></div>
    <div class="hyt-admin-form__row"><label>标签(逗号分隔)</label><input id="f-tags" value="${hytEscape(tagsStr)}"></div>
    <div class="hyt-admin-form__row"><label>席别(JSON)</label><textarea id="f-seats" rows="4">${hytEscape(seatsStr)}</textarea></div>
    <div class="hyt-admin-form__row"><label>时刻表(JSON)</label><textarea id="f-schedule" rows="4">${hytEscape(schedStr)}</textarea></div>
  `;

  HYTMG.modal(isEdit ? '编辑车次' : '新增车次', html, async function (close) {
    const obj = {};
    ['trainNo','typeName','from','to','fromCity','toCity','departTime','arriveTime','duration','date','tags','seats','schedule'].forEach(function (k) {
      obj[k] = document.getElementById('f-' + k).value.trim();
    });
    obj.type = document.getElementById('f-type').value;
    obj.durationMinutes = Number(document.getElementById('f-durationMinutes').value);
    obj.minPrice = Number(document.getElementById('f-minPrice').value);
    obj.stopCount = Number(document.getElementById('f-stopCount').value);
    obj.mileage = Number(document.getElementById('f-mileage').value);

    try {
      obj.tags = obj.tags.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      obj.seats = JSON.parse(obj.seats);
      obj.schedule = JSON.parse(obj.schedule);
    } catch (err) {
      HYTMG.toast('席别/时刻表 JSON 格式有误', 'error');
      return false;
    }

    try {
      if (isEdit) {
        await hytRequest('/admin/train/' + row.id, { method: 'PUT', body: obj });
        HYTMG.toast('已更新', 'success');
      } else {
        await hytRequest('/admin/train/add', { method: 'POST', body: obj });
        HYTMG.toast('已新增', 'success');
      }
      close();
      if (onDone) onDone();
    } catch (err) {
      return false;
    }
  });
}

/* ========== 6. 用户管理 ========== */
const userPanel = HYTMG.table(
  document.getElementById('panel-user').querySelector('.hyt-admin-card'),
  [{ label: 'ID' }, { label: '用户名' }, { label: '姓名' }, { label: '手机号' }, { label: '角色' }, { label: '注册时间' }, { label: '操作' }],
  function renderRow(r) {
    return (
      '<tr>' +
        '<td>' + r.id + '</td>' +
        '<td>' + hytEscape(r.username) + '</td>' +
        '<td>' + hytEscape(r.name) + '</td>' +
        '<td>' + hytEscape(r.phone) + '</td>' +
        '<td>' + (r.role === 'admin' ? '<span class="hyt-admin-badge hyt-admin-badge--purple">管理员</span>' : '<span class="hyt-admin-badge hyt-admin-badge--blue">普通用户</span>') + '</td>' +
        '<td style="color:#999;font-size:12px">' + hytEscape(r.created_at) + '</td>' +
        '<td><div class="hyt-admin-actions">' +
          '<button data-act="edit" data-id="' + r.id + '">编辑</button>' +
          '<button class="hyt-admin-actions__del" data-act="del" data-id="' + r.id + '">删除</button>' +
        '</div></td>' +
      '</tr>'
    );
  },
  { url: '/admin/user/list' }
);

(function initUser() {
  const panel = document.getElementById('panel-user');
  const kw = panel.querySelector('#user-kw');
  function doSearch() { userPanel.load({ kw: kw.value.trim(), page: 1 }); }
  panel.querySelector('#user-search').addEventListener('click', doSearch);
  kw.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });
  panel.querySelector('#user-add').addEventListener('click', function () { userForm(null, doSearch); });

  panel.querySelector('#user-card').addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.act === 'del') {
      HYTMG.modal('删除确认', '<p style="font-size:14px;color:#555">确定删除该用户？</p>', async function (close) {
        await hytRequest('/admin/user/' + id, { method: 'DELETE' });
        HYTMG.toast('已删除', 'success');
        close(); doSearch();
      });
    } else {
      hytRequest('/admin/user/list?size=500').then(function (data) {
        const row = data.list.find(function (r) { return r.id === id; });
        userForm(row, doSearch);
      });
    }
  });
})();

function userForm(row, onDone) {
  const isEdit = !!row;
  const data = row || { username: '', name: '', phone: '', role: 'user', avatar: '' };
  const html = `
    <div class="hyt-admin-form__row"><label>用户名</label><input id="u-username" value="${hytEscape(data.username)}" ${isEdit ? 'readonly' : ''}></div>
    <div class="hyt-admin-form__row"><label>姓名</label><input id="u-name" value="${hytEscape(data.name)}"></div>
    <div class="hyt-admin-form__row"><label>手机号</label><input id="u-phone" value="${hytEscape(data.phone)}"></div>
    <div class="hyt-admin-form__row"><label>角色</label><select id="u-role">
      <option value="user" ${data.role==='user'?'selected':''}>普通用户</option>
      <option value="admin" ${data.role==='admin'?'selected':''}>管理员</option>
    </select></div>
    <div class="hyt-admin-form__row"><label>${isEdit ? '重置密码(留空不改)' : '密码'} </label><input id="u-password" type="password" placeholder="留空不修改"></div>
  `;
  HYTMG.modal(isEdit ? '编辑用户' : '新增用户', html, async function (close) {
    const obj = {
      username: document.getElementById('u-username').value.trim(),
      name: document.getElementById('u-name').value.trim(),
      phone: document.getElementById('u-phone').value.trim(),
      role: document.getElementById('u-role').value,
      avatar: (document.getElementById('u-name').value || '').trim().charAt(0)
    };
    const pwd = document.getElementById('u-password').value;
    if (!isEdit && !pwd) { HYTMG.toast('新增需填写密码', 'error'); return false; }
    if (pwd) obj.password = pwd;
    try {
      if (isEdit) {
        await hytRequest('/admin/user/' + row.id, { method: 'PUT', body: obj });
        HYTMG.toast('已更新', 'success');
      } else {
        await hytRequest('/admin/user/add', { method: 'POST', body: obj });
        HYTMG.toast('已新增', 'success');
      }
      close();
      if (onDone) onDone();
    } catch (err) { return false; }
  });
}

/* ========== 7. 订单管理 ========== */
const orderPanel = HYTMG.table(
  document.getElementById('panel-order').querySelector('.hyt-admin-card'),
  [{ label: '订单号' }, { label: '车次' }, { label: '行程' }, { label: '日期/时间' }, { label: '席别' }, { label: '金额' }, { label: '状态' }, { label: '操作' }],
  function renderRow(r) {
    const stateCls = r.state === '已完成' ? 'hyt-admin-badge--green' :
                     r.state === '已退票' ? 'hyt-admin-badge--red' : 'hyt-admin-badge--orange';
    return (
      '<tr>' +
        '<td style="font-family:monospace;font-size:12px">' + hytEscape(r.order_no) + '</td>' +
        '<td>' + hytEscape(r.train_no) + '</td>' +
        '<td>' + hytEscape(r.from_station) + ' → ' + hytEscape(r.to_station) + '</td>' +
        '<td style="font-size:12px;color:#555">' + hytEscape(r.date) + '<br>' + hytEscape(r.depart_time) + ' 开</td>' +
        '<td>' + hytEscape(r.seat_type) + '</td>' +
        '<td style="color:#ff7a1a;font-weight:600">¥ ' + r.amount + '</td>' +
        '<td><span class="hyt-admin-badge ' + stateCls + '">' + hytEscape(r.state) + '</span></td>' +
        '<td><div class="hyt-admin-actions">' +
          '<button data-act="state" data-id="' + r.id + '" data-state="' + r.state + '">改状态</button>' +
          '<button class="hyt-admin-actions__del" data-act="del" data-id="' + r.id + '">删除</button>' +
        '</div></td>' +
      '</tr>'
    );
  },
  { url: '/admin/order/list' }
);

function refreshOrderBadge() {
  hytRequest('/admin/stat/overview').then(function (data) {
    const row = (data.byState || []).find(function (x) { return x.name === '待出行'; });
    const badge = document.getElementById('hyt-admin-order-badge');
    if (row && row.value > 0) {
      badge.textContent = row.value;
      badge.hidden = false;
    } else { badge.hidden = true; }
  }).catch(function () {});
}

(function initOrder() {
  const panel = document.getElementById('panel-order');
  const kw = panel.querySelector('#order-kw');
  const stateSel = panel.querySelector('#order-state');
  function doSearch() {
    orderPanel.load({ kw: kw.value.trim(), state: stateSel.value, page: 1 });
  }
  panel.querySelector('#order-search').addEventListener('click', doSearch);
  stateSel.addEventListener('change', doSearch);
  kw.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });

  panel.querySelector('#order-card').addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.act === 'del') {
      HYTMG.modal('删除确认', '<p style="font-size:14px;color:#555">确定删除订单？</p>', async function (close) {
        await hytRequest('/admin/order/' + id, { method: 'DELETE' });
        HYTMG.toast('已删除', 'success');
        close(); doSearch(); refreshOrderBadge();
      });
    } else {
      const cur = btn.dataset.state;
      const next = cur === '待出行' ? '已完成' : cur === '已完成' ? '已退票' : '已完成';
      HYTMG.modal('变更状态', '<p>当前：<b>' + cur + '</b>，改为：<b>' + next + '</b>？</p>', async function (close) {
        await hytRequest('/admin/order/' + id, { method: 'PUT', body: { state: next } });
        HYTMG.toast('已更新', 'success');
        close(); doSearch(); refreshOrderBadge();
      });
    }
  });

  orderPanel.load();
})();

/* ========== 8. 默认激活仪表盘 ========== */
initDashboard();
refreshOrderBadge();
