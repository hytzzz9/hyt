/**
 * 文件名：routes/admin.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 */

'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const { query, queryOne, run, parseJson } = require('../db');
const { adminRequired } = require('../middleware/auth');

const router = express.Router();
router.use(adminRequired);

function rowToTrain(row) {
  return {
    id: row.id, trainNo: row.train_no, type: row.train_type, typeName: row.type_name,
    from: row.from_station, to: row.to_station, fromCity: row.from_city, toCity: row.to_city,
    departTime: row.depart_time, arriveTime: row.arrive_time, duration: row.duration,
    durationMinutes: row.duration_min, date: row.base_date, minPrice: row.min_price,
    tags: parseJson(row.tags, []), stopCount: row.stop_count, mileage: row.mileage,
    seats: parseJson(row.seats, []), schedule: parseJson(row.schedule, []),
    createdAt: row.created_at, updatedAt: row.updated_at
  };
}

/* ==== 车次 ==== */
router.get('/train/list', function (req, res) {
  const page = Number(req.query.page) || 1;
  const size = Number(req.query.size) || 10;
  const kw = (req.query.kw || '').trim();
  const type = req.query.type;
  const where = [];
  const params = [];
  if (kw) {
    where.push('(train_no LIKE ? OR from_station LIKE ? OR to_station LIKE ?)');
    const like = '%' + kw + '%';
    params.push(like, like, like);
  }
  if (type && type !== 'ALL') {
    where.push('train_type = ?');
    params.push(type);
  }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = queryOne('SELECT COUNT(*) AS c FROM hyt_train ' + whereSql, params).c;
  const rows = query('SELECT * FROM hyt_train ' + whereSql + ' ORDER BY id DESC LIMIT ? OFFSET ?',
    params.concat([size, (page - 1) * size]));
  res.json({ code: 0, message: 'ok', data: { total, page, size, list: rows.map(rowToTrain) } });
});

router.post('/train/add', function (req, res) {
  const b = req.body || {};
  run(`INSERT INTO hyt_train
    (train_no, train_type, type_name, from_station, to_station, from_city, to_city,
     depart_time, arrive_time, duration, duration_min, base_date, min_price,
     stop_count, mileage, tags, seats, schedule)
   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [b.trainNo, b.type, b.typeName, b.from, b.to, b.fromCity, b.toCity,
     b.departTime, b.arriveTime, b.duration, b.durationMinutes, b.date, b.minPrice,
     b.stopCount || 0, b.mileage || 0,
     JSON.stringify(b.tags || []), JSON.stringify(b.seats || []), JSON.stringify(b.schedule || [])]);
  res.json({ code: 0, message: 'ok', data: null });
});

router.put('/train/:id', function (req, res) {
  const id = Number(req.params.id);
  const b = req.body || {};
  const exist = queryOne('SELECT id FROM hyt_train WHERE id = ?', [id]);
  if (!exist) return res.json({ code: 404, message: '车次不存在', data: null });
  run(`UPDATE hyt_train SET
    train_no=?, train_type=?, type_name=?, from_station=?, to_station=?,
    from_city=?, to_city=?, depart_time=?, arrive_time=?, duration=?,
    duration_min=?, base_date=?, min_price=?, stop_count=?, mileage=?,
    tags=?, seats=?, schedule=?, updated_at=datetime('now','localtime')
   WHERE id=?`,
    [b.trainNo, b.type, b.typeName, b.from, b.to, b.fromCity, b.toCity,
     b.departTime, b.arriveTime, b.duration, b.durationMinutes, b.date, b.minPrice,
     b.stopCount || 0, b.mileage || 0,
     JSON.stringify(b.tags || []), JSON.stringify(b.seats || []), JSON.stringify(b.schedule || []), id]);
  res.json({ code: 0, message: 'ok', data: null });
});

router.delete('/train/:id', function (req, res) {
  const id = Number(req.params.id);
  run('DELETE FROM hyt_comment WHERE train_id = ?', [id]);
  run('UPDATE hyt_order SET train_id = NULL WHERE train_id = ?', [id]);
  run('DELETE FROM hyt_train WHERE id = ?', [id]);
  res.json({ code: 0, message: 'ok', data: null });
});

/* ==== 用户 ==== */
router.get('/user/list', function (req, res) {
  const page = Number(req.query.page) || 1;
  const size = Number(req.query.size) || 10;
  const kw = (req.query.kw || '').trim();
  const whereSql = kw ? 'WHERE username LIKE ? OR name LIKE ? OR phone LIKE ?' : '';
  const like = '%' + kw + '%';
  const params = kw ? [like, like, like] : [];
  const total = queryOne('SELECT COUNT(*) AS c FROM hyt_user ' + whereSql, params).c;
  const rows = query(
    'SELECT id, username, name, phone, role, avatar, created_at FROM hyt_user ' +
    whereSql + ' ORDER BY id DESC LIMIT ? OFFSET ?',
    params.concat([size, (page - 1) * size])
  );
  res.json({ code: 0, message: 'ok', data: { total, page, size, list: rows } });
});

router.post('/user/add', function (req, res) {
  const b = req.body || {};
  if (queryOne('SELECT id FROM hyt_user WHERE username = ?', [b.username])) {
    return res.json({ code: 400, message: '用户名已存在', data: null });
  }
  const hash = bcrypt.hashSync(b.password || '123456', 10);
  run('INSERT INTO hyt_user (username, name, phone, password, role, avatar) VALUES (?,?,?,?,?,?)',
    [b.username, b.name, b.phone, hash, b.role || 'user', (b.name || '').charAt(0)]);
  res.json({ code: 0, message: 'ok', data: null });
});

router.put('/user/:id', function (req, res) {
  const id = Number(req.params.id);
  const b = req.body || {};
  if (b.password) {
    run('UPDATE hyt_user SET name=?, phone=?, role=?, avatar=?, password=? WHERE id=?',
      [b.name, b.phone, b.role, b.avatar, bcrypt.hashSync(b.password, 10), id]);
  } else {
    run('UPDATE hyt_user SET name=?, phone=?, role=?, avatar=? WHERE id=?',
      [b.name, b.phone, b.role, b.avatar, id]);
  }
  res.json({ code: 0, message: 'ok', data: null });
});

router.delete('/user/:id', function (req, res) {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.json({ code: 400, message: '不能删除自己', data: null });
  run('DELETE FROM hyt_user WHERE id = ?', [id]);
  res.json({ code: 0, message: 'ok', data: null });
});

/* ==== 订单 ==== */
router.get('/order/list', function (req, res) {
  const page = Number(req.query.page) || 1;
  const size = Number(req.query.size) || 10;
  const kw = (req.query.kw || '').trim();
  const state = req.query.state;
  const where = [];
  const params = [];
  if (kw) {
    where.push('(order_no LIKE ? OR train_no LIKE ? OR passenger LIKE ?)');
    const like = '%' + kw + '%';
    params.push(like, like, like);
  }
  if (state) { where.push('state = ?'); params.push(state); }
  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = queryOne('SELECT COUNT(*) AS c FROM hyt_order ' + whereSql, params).c;
  const rows = query('SELECT * FROM hyt_order ' + whereSql + ' ORDER BY id DESC LIMIT ? OFFSET ?',
    params.concat([size, (page - 1) * size]));
  res.json({ code: 0, message: 'ok', data: { total, page, size, list: rows } });
});

router.put('/order/:id', function (req, res) {
  const id = Number(req.params.id);
  const state = req.body && req.body.state;
  if (state) run('UPDATE hyt_order SET state = ? WHERE id = ?', [state, id]);
  res.json({ code: 0, message: 'ok', data: null });
});

router.delete('/order/:id', function (req, res) {
  run('DELETE FROM hyt_order WHERE id = ?', [Number(req.params.id)]);
  res.json({ code: 0, message: 'ok', data: null });
});

/* ==== 仪表盘 ==== */
router.get('/stat/overview', function (req, res) {
  const userCount = queryOne('SELECT COUNT(*) AS c FROM hyt_user').c;
  const trainCount = queryOne('SELECT COUNT(*) AS c FROM hyt_train').c;
  const orderCount = queryOne('SELECT COUNT(*) AS c FROM hyt_order').c;
  const revenue = queryOne("SELECT COALESCE(SUM(amount),0) AS s FROM hyt_order WHERE state != '已退票'").s;

  const byType = query('SELECT train_type AS name, COUNT(*) AS value FROM hyt_train GROUP BY train_type', []);

  // sql.js 对 datetime('now','localtime') 支持，SQL 直接算
  const recent = query(
    "SELECT substr(created_at,1,10) AS date, COUNT(*) AS value FROM hyt_order " +
    "WHERE created_at >= datetime('now','-6 day','localtime') GROUP BY substr(created_at,1,10)",
    []
  );
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const match = recent.find(function (row) { return row.date === key; });
    days.push({ date: key.slice(5), value: match ? match.value : 0 });
  }

  const byState = query('SELECT state AS name, COUNT(*) AS value FROM hyt_order GROUP BY state', []);
  res.json({
    code: 0, message: 'ok',
    data: { userCount, trainCount, orderCount, revenue, byType, byDay: days, byState }
  });
});

module.exports = router;
