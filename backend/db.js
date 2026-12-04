/**
 * 文件名：db.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：SQLite 同步封装（sql.js 内存模式，启动时从 hyt.db 读、退出时保存）。
 *       所有模块共享同一 db 句柄。
 */

'use strict';

const path = require('path');
const fs = require('fs');

let SQL = null;
let db = null;
let DB_PATH;
let SQL_PATH;

function _lazyPaths() {
  DB_PATH = path.join(__dirname, 'hyt.db');
  SQL_PATH = path.join(__dirname, 'init.sql');
}

async function init() {
  _lazyPaths();
  const initSqlJs = (await import('sql.js')).default;
  SQL = await initSqlJs();

  let data = null;
  let needCreate = !fs.existsSync(DB_PATH);
  if (!needCreate) {
    data = fs.readFileSync(DB_PATH);
  }
  db = new SQL.Database(data);

  if (needCreate) {
    const sql = fs.readFileSync(SQL_PATH, 'utf-8');
    db.run(sql);
    // 把占位符密码 hash 重置成占位 hash（真正的 hash 由 server.js 启动时注入）
  } else {
    db.run("PRAGMA foreign_keys = ON");
  }
  return db;
}

function save() {
  if (!db || !DB_PATH) {
    return;
  }
  const buffer = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(buffer));
}

function close() {
  if (db) {
    try { db.close(); } catch (e) { /* ignore */ }
    db = null;
  }
}

function getDb() {
  if (!db) {
    throw new Error('db 尚未 init，请先调用 await db.init()');
  }
  return db;
}

/**
 * 查询多行，返回对象数组。无参数时 params 传 []
 */
function query(sql, params) {
  return _all(getDb(), sql, params || []);
}

/**
 * 查询单行
 */
function queryOne(sql, params) {
  const rows = _all(getDb(), sql, params || []);
  return rows[0] || null;
}

/**
 * 执行（INSERT / UPDATE / DELETE），返回 changes
 */
function run(sql, params) {
  getDb().run(sql, params || []);
  const changes = _changes(getDb());
  save();
  return changes;
}

/**
 * 事务：fn 里执行多次 run；失败回滚
 */
function transaction(fn) {
  return function (tx) {
    const d = getDb();
    d.run('BEGIN TRANSACTION');
    try {
      fn(tx);
      d.run('COMMIT');
      save();
    } catch (err) {
      d.run('ROLLBACK');
      throw err;
    }
  };
}

function parseJson(value, fallback) {
  if (!value) {
    return fallback;
  }
  try { return JSON.parse(value); } catch (e) { return fallback; }
}

/* -------- sql.js 内部辅助 -------- */
function _all(dbInst, sql, params) {
  const stmt = dbInst.prepare(sql);
  if (params && params.length) {
    stmt.bind(params);
  }
  const out = [];
  while (stmt.step()) {
    out.push(stmt.getAsObject());
  }
  stmt.free();
  return out;
}

function _changes(dbInst) {
  const row = dbInst.exec('SELECT changes() AS c');
  if (row && row.length && row[0].values && row[0].values[0] && row[0].values[0].length) {
    return row[0].values[0][0];
  }
  return 0;
}

module.exports = { init, getDb, query, queryOne, run, transaction, close, save, parseJson };
