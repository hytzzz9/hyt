/**
 * 文件名：routes/user.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 */

'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, queryOne, run } = require('../db');
const { authRequired, SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/login', function (req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.json({ code: 400, message: '用户名和密码不能为空', data: null });
  }
  const row = queryOne('SELECT * FROM hyt_user WHERE username = ?', [username]);
  if (!row) {
    return res.json({ code: 400, message: '用户名或密码错误', data: null });
  }
  const ok = bcrypt.compareSync(password, row.password);
  if (!ok) {
    return res.json({ code: 400, message: '用户名或密码错误', data: null });
  }
  const token = jwt.sign({ id: row.id, role: row.role }, SECRET, { expiresIn: '7d' });
  res.json({
    code: 0, message: 'ok',
    data: {
      token: token,
      user: {
        username: row.username,
        name: row.name,
        phone: row.phone,
        level: row.role === 'admin' ? '管理员' : '普通会员',
        avatarText: row.avatar || (row.name || '').charAt(0)
      }
    }
  });
});

router.post('/register', function (req, res) {
  const { username, name, phone, password } = req.body || {};
  if (!username || !name || !phone || !password) {
    return res.json({ code: 400, message: '请填写完整信息', data: null });
  }
  if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username)) {
    return res.json({ code: 400, message: '用户名格式不正确', data: null });
  }
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    return res.json({ code: 400, message: '手机号格式不正确', data: null });
  }
  if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,16}$/.test(password)) {
    return res.json({ code: 400, message: '密码需 6-16 位且同时含字母与数字', data: null });
  }
  const exists = queryOne('SELECT id FROM hyt_user WHERE username = ?', [username]);
  if (exists) {
    return res.json({ code: 400, message: '该用户名已被注册', data: null });
  }
  const hash = bcrypt.hashSync(password, 10);
  run('INSERT INTO hyt_user (username, name, phone, password, role, avatar) VALUES (?, ?, ?, ?, ?, ?)',
    [username, name, phone, hash, 'user', name.charAt(0)]);
  res.json({ code: 0, message: 'ok', data: { username: username } });
});

router.get('/profile', authRequired, function (req, res) {
  const row = queryOne('SELECT id, username, name, phone, role, avatar FROM hyt_user WHERE id = ?', [req.user.id]);
  if (!row) {
    return res.json({ code: 404, message: '用户不存在', data: null });
  }
  const c = queryOne('SELECT COUNT(*) AS c FROM hyt_order WHERE user_id = ?', [req.user.id]).c;
  res.json({
    code: 0, message: 'ok',
    data: {
      username: row.username, name: row.name, phone: row.phone,
      level: row.role === 'admin' ? '管理员' : '普通会员',
      avatarText: row.avatar || row.name.charAt(0),
      orderCount: c, collectCount: 0
    }
  });
});

module.exports = router;
