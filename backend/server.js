/**
 * 文件名：server.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：后端主入口。启动时初始化 DB（sql.js 内存模式 + hyt.db 持久化），
 *       修正演示账号密码为 bcrypt hash；同端口同时服务 frontend 前端静态目录。
 *       访问 http://localhost:8119/ 打开首页，/api/* 是接口。
 */

'use strict';

const path = require('path');
const fs = require('fs');
const net = require('net');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { init: initDb, queryOne, query, run, close } = require('./db');

const PORT = Number(process.env.PORT) || 8119;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
const STATIC_CHECK = path.join(FRONTEND_DIR, 'index.html');

if (!fs.existsSync(STATIC_CHECK)) {
  console.error('[server] 找不到前端目录 index.html，当前工作目录:', process.cwd());
  process.exit(1);
}

// 探测端口是否可监听（被占用说明已有实例在跑）
function isPortFree(port) {
  return new Promise(function (resolve) {
    const probe = net.createServer();
    probe.once('error', function () { resolve(false); });
    probe.once('listening', function () {
      probe.close(function () { resolve(true); });
    });
    probe.listen(port, '0.0.0.0');
  });
}

async function bootstrap() {
  // 端口已被占用说明服务已在运行：直接退出，避免多个实例同时初始化并写入 hyt.db
  if (!(await isPortFree(PORT))) {
    console.log('[server] 端口 ' + PORT + ' 已被占用，服务应在运行中，本次启动退出。');
    process.exit(0);
  }

  // 1) 初始化数据库（首次启动建表 + 种子数据）
  await initDb();

  // 2) 修正两个演示账号的密码为真实 bcrypt hash
  const SEED = [
    { username: 'hyt',    name: '侯雨彤', phone: '13800006619', password: '123456', role: 'user',  avatar: '侯' },
    { username: 'admin', name: '侯雨彤', phone: '13900008888',  password: '123456', role: 'admin', avatar: '侯' }
  ];
  SEED.forEach(function (u) {
    const row = queryOne('SELECT id FROM hyt_user WHERE username = ?', [u.username]);
    const hash = bcrypt.hashSync(u.password, 10);
    if (!row) {
      run('INSERT INTO hyt_user (username, name, phone, password, role, avatar) VALUES (?,?,?,?,?,?)',
        [u.username, u.name, u.phone, hash, u.role, u.avatar]);
    } else {
      run('UPDATE hyt_user SET password = ?, name = ?, avatar = ? WHERE id = ?', [hash, u.name, u.avatar, row.id]);
    }
  });

  // 3) Express
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  // 访问日志：记录 /api 请求的来源，便于排查前端联调问题
  const ACCESS_LOG = path.join(__dirname, 'access.log');
  app.use(function (req, res, next) {
    if (req.path.indexOf('/api/') === 0) {
      const line = [
        new Date().toLocaleString('zh-CN'),
        req.method,
        req.originalUrl,
        'origin=' + (req.headers.origin || '-'),
        'referer=' + (req.headers.referer || '-')
      ].join(' ');
      fs.appendFileSync(ACCESS_LOG, line + '\n');
    }
    next();
  });

  // 健康检查：启动脚本（start-backend.vbs / 启动本地服务.bat）用它判断服务是否就绪
  app.get('/api/health', function (req, res) {
    res.json({ code: 0, message: 'ok', data: { port: PORT, time: Date.now() } });
  });
  app.get('/api/banner/list', function (req, res) {
    const p = path.join(FRONTEND_DIR, 'data', 'banners.json');
    if (fs.existsSync(p)) {
      const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
      return res.json({ code: 0, message: 'ok', data: data.list });
    }
    res.json({ code: 0, message: 'ok', data: [] });
  });
  app.get('/api/notice/list', function (req, res) {
    const p = path.join(FRONTEND_DIR, 'data', 'notices.json');
    if (fs.existsSync(p)) {
      const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
      return res.json({ code: 0, message: 'ok', data: data.list });
    }
    res.json({ code: 0, message: 'ok', data: [] });
  });

  // 数据库快照（只读），供“数据库数据.html”实时展示四张表
  app.get('/api/db/snapshot', function (req, res) {
    res.json({
      code: 0,
      message: 'ok',
      data: {
        time: new Date().toLocaleString('zh-CN', { hour12: false }),
        user: query('SELECT * FROM hyt_user ORDER BY id'),
        train: query('SELECT * FROM hyt_train ORDER BY id'),
        order: query('SELECT * FROM hyt_order ORDER BY id'),
        comment: query('SELECT * FROM hyt_comment ORDER BY id')
      }
    });
  });

  // 数据库数据页（项目根目录的 数据库数据.html），通过 http 访问才能同源实时取数
  app.get('/db.html', function (req, res) {
    res.sendFile(path.join(__dirname, '..', '数据库数据.html'));
  });

  app.use('/api/user',  require('./routes/user'));
  app.use('/api/train', require('./routes/train'));
  app.use('/api/order', require('./routes/order'));
  app.use('/api/admin', require('./routes/admin'));
  app.use('/api/assistant', require('./routes/assistant'));

  // HTML/JS/CSS/JSON 不做强缓存，避免改版后浏览器仍用旧文件（例如首页持续提示“网络异常”）
  app.use(express.static(FRONTEND_DIR, {
    etag: false,
    lastModified: false,
    setHeaders: function (res, filePath) {
      if (/\.(html|js|css|json)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
    }
  }));
  app.get('*', function (req, res, next) {
    const pathname = req.path === '/' ? '/index.html' : req.path;
    const candidate = path.join(FRONTEND_DIR, pathname);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return res.sendFile(candidate);
    }
    next();
  });

  app.use(function (err, req, res, next) {
    console.error('[err]', err);
    res.status(500).json({ code: 500, message: err.message || '服务器异常', data: null });
  });

  const server = app.listen(PORT, function () {
    console.log('========================================');
    console.log(' 铁路 12306 后端已启动');
    console.log(' 前端目录 :', FRONTEND_DIR);
    console.log(' 访问地址 : http://localhost:' + PORT);
    console.log(' 后端 API : http://localhost:' + PORT + '/api/...');
    console.log(' 演示账号 : hyt / 123456 (用户)');
    console.log(' 管理员   : admin / 123456');
    console.log('========================================');
  });

  // 端口被占用时（多为服务已在运行）安静退出，避免守护脚本反复弹错误
  server.on('error', function (err) {
    if (err && err.code === 'EADDRINUSE') {
      console.error('[server] 端口 ' + PORT + ' 已被占用，服务可能已在运行，本次启动退出。');
      close();
      process.exit(0);
    }
    console.error('[server] 启动失败:', err);
    process.exit(1);
  });

  process.on('SIGINT', function () { close(); process.exit(0); });
}

bootstrap().catch(function (err) {
  console.error('[bootstrap]', err);
  process.exit(1);
});
