/**
 * 文件名：routes/order.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 */

'use strict';

const express = require('express');
const { query, queryOne, run, transaction, parseJson } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

function rowToOrder(row) {
  return {
    id: row.id,
    orderNo: row.order_no,
    trainId: row.train_id,
    trainNo: row.train_no,
    from: row.from_station,
    to: row.to_station,
    date: row.date,
    departTime: row.depart_time,
    arriveTime: row.arrive_time,
    seatType: row.seat_type,
    passenger: row.passenger,
    phone: row.phone,
    amount: row.amount,
    state: row.state,
    createdAt: row.created_at
  };
}

router.get('/list', authRequired, function (req, res) {
  const rows = query('SELECT * FROM hyt_order WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
  res.json({ code: 0, message: 'ok', data: { total: rows.length, page: 1, size: 20, list: rows.map(rowToOrder) } });
});

router.post('/add', authRequired, function (req, res) {
  const { trainId, seatType, passenger, phone, amount } = req.body || {};
  if (!trainId || !seatType || !passenger || !amount) {
    return res.json({ code: 400, message: '请填写完整订单信息', data: null });
  }
  const train = queryOne('SELECT * FROM hyt_train WHERE id = ?', [Number(trainId)]);
  if (!train) {
    return res.json({ code: 404, message: '车次不存在', data: null });
  }
  const orderNo = 'E' + Date.now();

  run(
    `INSERT INTO hyt_order
      (order_no, user_id, train_id, train_no, from_station, to_station,
       date, depart_time, arrive_time, seat_type, passenger, phone, amount, state)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '待出行')`,
    [orderNo, req.user.id, train.id, train.train_no, train.from_station, train.to_station,
     train.base_date, train.depart_time, train.arrive_time, seatType, passenger, phone || '', Number(amount)]
  );
  const seats = parseJson(train.seats, []);
  const idx = seats.findIndex(function (s) { return s.name === seatType; });
  if (idx > -1) {
    seats[idx].left = Math.max(0, seats[idx].left - 1);
    run('UPDATE hyt_train SET seats = ?, updated_at = datetime(\'now\',\'localtime\') WHERE id = ?',
      [JSON.stringify(seats), train.id]);
  }

  const order = queryOne('SELECT * FROM hyt_order WHERE order_no = ?', [orderNo]);
  res.json({ code: 0, message: 'ok', data: rowToOrder(order) });
});

router.post('/:id/cancel', authRequired, function (req, res) {
  const id = Number(req.params.id);
  const order = queryOne('SELECT * FROM hyt_order WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!order) {
    return res.json({ code: 404, message: '订单不存在', data: null });
  }
  if (order.state !== '待出行') {
    return res.json({ code: 400, message: '当前状态无法取消', data: null });
  }
  run('UPDATE hyt_order SET state = \'已退票\' WHERE id = ?', [id]);
  res.json({ code: 0, message: 'ok', data: { id, state: '已退票' } });
});

module.exports = router;
