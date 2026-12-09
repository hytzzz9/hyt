/**
 * 文件名：routes/train.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 */

'use strict';

const express = require('express');
const { query, queryOne, parseJson } = require('../db');

const router = express.Router();

function rowToTrain(row) {
  return {
    id: row.id,
    trainNo: row.train_no,
    type: row.train_type,
    typeName: row.type_name,
    from: row.from_station,
    to: row.to_station,
    fromCity: row.from_city,
    toCity: row.to_city,
    departTime: row.depart_time,
    arriveTime: row.arrive_time,
    duration: row.duration,
    durationMinutes: row.duration_min,
    date: row.base_date,
    minPrice: row.min_price,
    tags: parseJson(row.tags, []),
    stopCount: row.stop_count,
    mileage: row.mileage,
    seats: parseJson(row.seats, []),
    schedule: parseJson(row.schedule, [])
  };
}

router.get('/list', function (req, res) {
  const page = Number(req.query.page) || 1;
  const size = Number(req.query.size) || 10;
  const type = req.query.type;
  const sort = req.query.sort || 'depart_time';

  let where = '';
  const params = [];
  if (type && type !== 'ALL') {
    where = 'WHERE train_type = ?';
    params.push(type);
  }
  const total = queryOne('SELECT COUNT(*) AS c FROM hyt_train ' + where, params).c;
  const orderBy = sort === 'duration' ? 'duration_min' :
                  sort === 'price' ? 'min_price' : 'depart_time';
  const rows = query(
    'SELECT * FROM hyt_train ' + where +
    ' ORDER BY ' + orderBy + ' LIMIT ? OFFSET ?',
    params.concat([size, (page - 1) * size])
  );
  res.json({ code: 0, message: 'ok', data: { total, page, size, list: rows.map(rowToTrain) } });
});

router.get('/hot', function (req, res) {
  const size = Number(req.query.size) || 6;
  const rows = query(
    'SELECT * FROM hyt_train ORDER BY base_date ASC, depart_time ASC LIMIT ?',
    [size]
  );
  res.json({ code: 0, message: 'ok', data: { list: rows.map(rowToTrain) } });
});

router.get('/detail', function (req, res) {
  const id = Number(req.query.id);
  const train = queryOne('SELECT * FROM hyt_train WHERE id = ?', [id]);
  if (!train) {
    return res.json({ code: 404, message: '车次不存在', data: null });
  }
  const related = query('SELECT * FROM hyt_train WHERE id != ? AND to_station = ? LIMIT 3', [id, train.to_station]);
  res.json({ code: 0, message: 'ok', data: { train: rowToTrain(train), related: related.map(rowToTrain) } });
});

router.get('/search', function (req, res) {
  const kw = (req.query.kw || '').trim();
  const page = Number(req.query.page) || 1;
  const size = Number(req.query.size) || 10;
  if (!kw) {
    return res.json({ code: 0, message: 'ok', data: { total: 0, page, size, list: [] } });
  }
  const like = '%' + kw + '%';
  const where = 'WHERE train_no LIKE ? OR from_station LIKE ? OR to_station LIKE ? OR from_city LIKE ? OR to_city LIKE ?';
  const params = [like, like, like, like, like];
  const total = queryOne('SELECT COUNT(*) AS c FROM hyt_train ' + where, params).c;
  const rows = query('SELECT * FROM hyt_train ' + where + ' ORDER BY depart_time LIMIT ? OFFSET ?',
    params.concat([size, (page - 1) * size]));
  res.json({ code: 0, message: 'ok', data: { total, page, size, list: rows.map(rowToTrain) } });
});

module.exports = router;
