/**
 * 文件名：hyt-mock.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：阶段 3 前端联调使用的本地数据模拟层，按 /api 路径返回与真实接口一致的
 *       { code, message, data } 结构。阶段 4 后端上线后，将 hyt-common.js 中
 *       HYT.useMock 置为 false 即可整体移除本文件，页面代码无需改动。
 */

'use strict';

(function () {
  const cache = {};

  function delay(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  async function readJson(file) {
    if (!cache[file]) {
      const response = await fetch('data/' + file);
      cache[file] = await response.json();
    }
    return cache[file];
  }

  function ok(data) {
    return { code: 0, message: 'ok', data: data };
  }

  function fail(code, message) {
    return { code: code, message: message, data: null };
  }

  function paginate(list, page, size) {
    const current = Number(page) || 1;
    const pageSize = Number(size) || 10;
    const start = (current - 1) * pageSize;
    return {
      total: list.length,
      page: current,
      size: pageSize,
      list: list.slice(start, start + pageSize)
    };
  }

  function getUsers() {
    const extra = JSON.parse(localStorage.getItem('hyt_mock_users') || '[]');
    return extra;
  }

  function saveUsers(users) {
    localStorage.setItem('hyt_mock_users', JSON.stringify(users));
  }

  function getLocalOrders() {
    return JSON.parse(localStorage.getItem('hyt_mock_orders') || '[]');
  }

  function saveLocalOrders(orders) {
    localStorage.setItem('hyt_mock_orders', JSON.stringify(orders));
  }

  async function handleTrainList(query) {
    const data = await readJson('trains.json');
    let list = data.list.slice();

    const type = query.get('type') || 'ALL';
    if (type !== 'ALL') {
      list = list.filter(function (item) {
        return item.type === type;
      });
    }

    const kw = (query.get('kw') || '').trim();
    if (kw) {
      list = list.filter(function (item) {
        return item.trainNo.indexOf(kw) > -1 || item.from.indexOf(kw) > -1 || item.to.indexOf(kw) > -1;
      });
    }

    const sort = query.get('sort') || 'depart';
    if (sort === 'duration') {
      list.sort(function (a, b) {
        return a.durationMinutes - b.durationMinutes;
      });
    } else if (sort === 'price') {
      list.sort(function (a, b) {
        return a.minPrice - b.minPrice;
      });
    } else {
      list.sort(function (a, b) {
        return a.departTime.localeCompare(b.departTime);
      });
    }

    return ok(paginate(list, query.get('page'), query.get('size')));
  }

  async function handleTrainDetail(query) {
    const data = await readJson('trains.json');
    const id = Number(query.get('id'));
    const train = data.list.find(function (item) {
      return item.id === id;
    });
    if (!train) {
      return fail(404, '车次不存在');
    }
    const related = data.list
      .filter(function (item) {
        return item.id !== id && item.to === train.to;
      })
      .slice(0, 3);
    return ok({ train: train, related: related });
  }

  async function handleTrainSearch(query) {
    const data = await readJson('trains.json');
    const kw = (query.get('kw') || '').trim().toLowerCase();
    if (!kw) {
      return ok(paginate([], query.get('page'), query.get('size')));
    }
    const list = data.list.filter(function (item) {
      const text = [item.trainNo, item.from, item.to, item.fromCity, item.toCity, item.typeName].join(' ').toLowerCase();
      return text.indexOf(kw) > -1;
    });
    return ok(paginate(list, query.get('page'), query.get('size')));
  }

  async function handleLogin(body) {
    const demo = await readJson('user.json');
    const users = [demo.user].concat(getUsers());
    const user = users.find(function (item) {
      return item.username === body.username;
    });
    if (!user || user.password !== body.password) {
      return fail(400, '用户名或密码错误');
    }
    const safeUser = {
      username: user.username,
      name: user.name,
      phone: user.phone,
      level: user.level,
      avatarText: user.avatarText
    };
    return ok({ token: 'hyt-token-' + user.username, user: safeUser });
  }

  async function handleRegister(body) {
    const demo = await readJson('user.json');
    if (body.username === demo.user.username) {
      return fail(400, '该用户名已被注册');
    }
    const users = getUsers();
    const exists = users.find(function (item) {
      return item.username === body.username;
    });
    if (exists) {
      return fail(400, '该用户名已被注册');
    }
    users.push({
      username: body.username,
      password: body.password,
      name: body.name || body.username,
      phone: body.phone,
      level: '普通会员',
      avatarText: (body.name || body.username).slice(0, 1)
    });
    saveUsers(users);
    return ok({ username: body.username });
  }

  async function handleProfile(headers) {
    const token = headers.Authorization || '';
    const username = token.replace('Bearer hyt-token-', '');
    if (!token || !username) {
      return fail(401, '未登录');
    }
    const demo = await readJson('user.json');
    const users = [demo.user].concat(getUsers());
    const user = users.find(function (item) {
      return item.username === username;
    });
    if (!user) {
      return fail(401, '未登录');
    }
    const orders = await handleOrderList(headers);
    return ok({
      username: user.username,
      name: user.name,
      phone: user.phone,
      level: user.level,
      avatarText: user.avatarText,
      orderCount: orders.data.total,
      collectCount: JSON.parse(localStorage.getItem('hyt_collect') || '[]').length
    });
  }

  async function handleOrderList(headers) {
    if (!headers.Authorization) {
      return fail(401, '未登录');
    }
    const data = await readJson('orders.json');
    const list = getLocalOrders().concat(data.list);
    return ok({ total: list.length, page: 1, size: 20, list: list });
  }

  async function handleOrderAdd(body, headers) {
    if (!headers.Authorization) {
      return fail(401, '未登录');
    }
    const trains = await readJson('trains.json');
    const train = trains.list.find(function (item) {
      return item.id === Number(body.trainId);
    });
    if (!train) {
      return fail(404, '车次不存在');
    }
    const order = {
      id: Date.now(),
      orderNo: 'E' + Date.now(),
      trainId: train.id,
      trainNo: train.trainNo,
      from: train.from,
      to: train.to,
      date: train.date,
      departTime: train.departTime,
      arriveTime: train.arriveTime,
      seatType: body.seatType,
      passenger: body.passenger,
      amount: body.amount,
      state: '待出行',
      createTime: new Date().toLocaleString('zh-CN')
    };
    const orders = getLocalOrders();
    orders.unshift(order);
    saveLocalOrders(orders);
    return ok(order);
  }

  function handleBanners() {
    return readJson('banners.json').then(function (data) {
      return ok(data.list);
    });
  }

  function handleNotices() {
    return readJson('notices.json').then(function (data) {
      return ok(data.list);
    });
  }

  window.hytMockRequest = async function (req) {
    await delay(160);
    const parts = req.path.split('?');
    const path = parts[0];
    const query = new URLSearchParams(parts[1] || '');
    const body = req.body || {};
    const headers = req.headers || {};

    if (path === '/train/list') {
      return handleTrainList(query);
    }
    if (path === '/train/detail') {
      return handleTrainDetail(query);
    }
    if (path === '/train/search') {
      return handleTrainSearch(query);
    }
    if (path === '/train/hot') {
      const result = await handleTrainList(query);
      result.data = paginate(result.data.list.slice(0, 4), 1, 4);
      return result;
    }
    if (path === '/banner/list') {
      return handleBanners();
    }
    if (path === '/notice/list') {
      return handleNotices();
    }
    if (path === '/user/login') {
      return handleLogin(body);
    }
    if (path === '/user/register') {
      return handleRegister(body);
    }
    if (path === '/user/profile') {
      return handleProfile(headers);
    }
    if (path === '/order/list') {
      return handleOrderList(headers);
    }
    if (path === '/order/add') {
      return handleOrderAdd(body, headers);
    }
    return fail(404, '接口不存在：' + path);
  };
})();
