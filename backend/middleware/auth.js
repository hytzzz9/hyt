/**
 * 文件名：middleware/auth.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 */

'use strict';

const jwt = require('jsonwebtoken');
const { queryOne } = require('../db');

const SECRET = process.env.JWT_SECRET || 'hyt-secret-railway-12306-2026';

function extractToken(req) {
  const auth = req.headers.authorization || '';
  const parts = auth.split(' ');
  if (parts.length === 2 && parts[0] === 'Bearer') {
    return parts[1];
  }
  return null;
}

function verifyUser(token) {
  try {
    const payload = jwt.verify(token, SECRET);
    const row = queryOne('SELECT id, username, name, phone, role, avatar FROM hyt_user WHERE id = ?', [payload.id]);
    if (!row) {
      return null;
    }
    return row;
  } catch (err) {
    return null;
  }
}

function authRequired(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ code: 401, message: '未登录', data: null });
  }
  const user = verifyUser(token);
  if (!user) {
    return res.status(401).json({ code: 401, message: '登录状态已失效', data: null });
  }
  req.user = user;
  next();
}

function adminRequired(req, res, next) {
  authRequired(req, res, function () {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ code: 403, message: '无管理员权限', data: null });
    }
    next();
  });
}

module.exports = { authRequired, adminRequired, verifyUser, SECRET };
