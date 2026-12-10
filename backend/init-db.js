/**
 * 文件名：init-db.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：单独重建数据库。用法：node backend/init-db.js
 */

'use strict';

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const DB_PATH = path.join(__dirname, 'hyt.db');

if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log('[init-db] 已删除旧数据库');
}

const { init: initDb, queryOne, run, close } = require('./db');

(async function () {
  await initDb();

  const SEED = [
    { username: 'hyt',    name: '侯雨彤', phone: '13800006619', password: '123456', role: 'user',  avatar: '侯' },
    { username: 'admin', name: '侯雨彤', phone: '13900008888',  password: '123456', role: 'admin', avatar: '侯' }
  ];
  SEED.forEach(function (u) {
    const row = queryOne('SELECT id FROM hyt_user WHERE username = ?', [u.username]);
    const hash = bcrypt.hashSync(u.password, 10);
    if (row) {
      run('UPDATE hyt_user SET password = ?, name = ?, phone = ?, role = ?, avatar = ? WHERE id = ?',
        [hash, u.name, u.phone, u.role, u.avatar, row.id]);
    } else {
      run('INSERT INTO hyt_user (username, name, phone, password, role, avatar) VALUES (?,?,?,?,?,?)',
        [u.username, u.name, u.phone, hash, u.role, u.avatar]);
    }
  });

  const t = queryOne('SELECT COUNT(*) AS c FROM hyt_train').c;
  const o = queryOne('SELECT COUNT(*) AS c FROM hyt_order').c;
  const u = queryOne('SELECT COUNT(*) AS c FROM hyt_user').c;
  console.log('[init-db] 已重建');
  console.log('[init-db] 车次 ' + t + ' 条 / 订单 ' + o + ' 条 / 用户 ' + u + ' 条');
  console.log('[init-db] 账号密码均为 123456');
  close();
})();
