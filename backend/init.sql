-- ========================================================================
-- 文件名：init.sql
-- 姓名：侯雨彤
-- 学号：24002120119
-- 时间：2026-12-04
-- 说明：SQLite 建表脚本，按顺序执行。表名统一 hyt_ 前缀。
--      执行方式：sqlite3 backend/hyt.db < backend/init.sql
-- ========================================================================

PRAGMA foreign_keys = ON;

-- ---------- 1. 用户表 ----------
DROP TABLE IF EXISTS hyt_comment;
DROP TABLE IF EXISTS hyt_order;
DROP TABLE IF EXISTS hyt_train;
DROP TABLE IF EXISTS hyt_user;

CREATE TABLE hyt_user (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  username   TEXT    NOT NULL UNIQUE,
  name       TEXT    NOT NULL,
  phone      TEXT    NOT NULL,
  password   TEXT    NOT NULL,        -- bcrypt hash
  role       TEXT    NOT NULL DEFAULT 'user',  -- user / admin
  avatar     TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX idx_user_username ON hyt_user(username);

-- ---------- 2. 车次表 ----------
CREATE TABLE hyt_train (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  train_no        TEXT    NOT NULL,
  train_type      TEXT    NOT NULL,        -- G / D / Z / K
  type_name       TEXT    NOT NULL,
  from_station    TEXT    NOT NULL,
  to_station      TEXT    NOT NULL,
  from_city       TEXT    NOT NULL,
  to_city         TEXT    NOT NULL,
  depart_time     TEXT    NOT NULL,
  arrive_time     TEXT    NOT NULL,
  duration        TEXT    NOT NULL,
  duration_min    INTEGER NOT NULL,
  base_date       TEXT    NOT NULL,
  min_price       INTEGER NOT NULL,
  stop_count      INTEGER NOT NULL DEFAULT 0,
  mileage         INTEGER NOT NULL DEFAULT 0,
  tags            TEXT,                    -- JSON 字符串：['可预订', ...]
  seats           TEXT,                    -- JSON 字符串：[{type,name,price,left,desc}]
  schedule        TEXT,                    -- JSON 字符串：[{station,arrive,depart,stay}]
  created_at      TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at      TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX idx_train_from ON hyt_train(from_station, to_station);
CREATE INDEX idx_train_type ON hyt_train(train_type);
CREATE INDEX idx_train_no   ON hyt_train(train_no);

-- ---------- 3. 订单表 ----------
CREATE TABLE hyt_order (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no    TEXT    NOT NULL UNIQUE,
  user_id     INTEGER NOT NULL,
  train_id    INTEGER NOT NULL,
  train_no    TEXT    NOT NULL,
  from_station TEXT   NOT NULL,
  to_station  TEXT    NOT NULL,
  date        TEXT    NOT NULL,
  depart_time TEXT    NOT NULL,
  arrive_time TEXT    NOT NULL,
  seat_type   TEXT    NOT NULL,
  passenger   TEXT    NOT NULL,
  phone       TEXT,
  amount      INTEGER NOT NULL,
  state       TEXT    NOT NULL DEFAULT '待出行',
  created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (user_id)  REFERENCES hyt_user(id)  ON DELETE CASCADE,
  FOREIGN KEY (train_id) REFERENCES hyt_train(id) ON DELETE RESTRICT
);

CREATE INDEX idx_order_user  ON hyt_order(user_id);
CREATE INDEX idx_order_state ON hyt_order(state);

-- ---------- 4. 评论表（可选） ----------
CREATE TABLE hyt_comment (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  train_id    INTEGER NOT NULL,
  user_id     INTEGER NOT NULL,
  content     TEXT    NOT NULL,
  rating      INTEGER NOT NULL DEFAULT 5,    -- 1-5
  created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (train_id) REFERENCES hyt_train(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)  REFERENCES hyt_user(id)  ON DELETE CASCADE
);

-- ========================================================================
-- 测试数据
-- ========================================================================

-- 演示账号（123456 的 bcrypt hash，2a / $2b 互通）
INSERT INTO hyt_user (username, name, phone, password, role, avatar) VALUES
  ('hyt',   '侯雨彤', '13800006619', '$2b$10$ZqKv2Vp4tN4nJ9fZ2s7oUuO8jZ9sX6hV0cQ1iY3bM5qT9eWxR2a', 'user',  '侯'),
  ('admin', '管理员', '13900008888', '$2b$10$ZqKv2Vp4tN4nJ9fZ2s7oUuO8jZ9sX6hV0cQ1iY3bM5qT9eWxR2a', 'admin', '管');

-- 注：上面 hash 为占位符。首次启动 server.js 时会自动为 hyt / admin 重置为 123456 的真实 bcrypt hash。

INSERT INTO hyt_train (train_no, train_type, type_name, from_station, to_station, from_city, to_city,
  depart_time, arrive_time, duration, duration_min, base_date, min_price, stop_count, mileage, tags, seats, schedule) VALUES
  ('G701', 'G', '高铁', '大连北', '北京南', '大连', '北京', '08:12', '12:24', '4时12分', 252, '2026-12-04', 398, 4, 1088,
   '["可预订","学生票","有餐车"]',
   '[{"type":"second","name":"二等座","price":398,"left":12,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":638,"left":4,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":1198,"left":0,"desc":"独立空间"}]',
   '[{"station":"大连北","arrive":"--","depart":"08:12","stay":"始发"},{"station":"营口东","arrive":"09:06","depart":"09:08","stay":"2分"},{"station":"山海关","arrive":"10:52","depart":"10:55","stay":"3分"},{"station":"北京南","arrive":"12:24","depart":"--","stay":"终到"}]'),
  ('G705', 'G', '高铁', '大连北', '北京南', '大连', '北京', '09:26', '13:58', '4时32分', 272, '2026-12-04', 398, 5, 1088,
   '["可预订","学生票"]',
   '[{"type":"second","name":"二等座","price":398,"left":36,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":638,"left":18,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":1198,"left":3,"desc":"独立空间"}]',
   '[{"station":"大连北","arrive":"--","depart":"09:26","stay":"始发"},{"station":"鲅鱼圈","arrive":"10:22","depart":"10:24","stay":"2分"},{"station":"秦皇岛","arrive":"12:20","depart":"12:23","stay":"3分"},{"station":"北京南","arrive":"13:58","depart":"--","stay":"终到"}]'),
  ('G711', 'G', '高铁', '大连北', '北京南', '大连', '北京', '11:05', '15:40', '4时35分', 275, '2026-12-04', 408, 5, 1088,
   '["可预订","有餐车"]',
   '[{"type":"second","name":"二等座","price":408,"left":8,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":655,"left":6,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":1226,"left":1,"desc":"独立空间"}]',
   '[{"station":"大连北","arrive":"--","depart":"11:05","stay":"始发"},{"station":"营口东","arrive":"11:58","depart":"12:00","stay":"2分"},{"station":"唐山","arrive":"14:10","depart":"14:13","stay":"3分"},{"station":"北京南","arrive":"15:40","depart":"--","stay":"终到"}]'),
  ('G715', 'G', '高铁', '大连北', '北京南', '大连', '北京', '13:20', '17:51', '4时31分', 271, '2026-12-04', 398, 4, 1088,
   '["可预订"]',
   '[{"type":"second","name":"二等座","price":398,"left":52,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":638,"left":22,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":1198,"left":5,"desc":"独立空间"}]',
   '[{"station":"大连北","arrive":"--","depart":"13:20","stay":"始发"},{"station":"瓦房店西","arrive":"14:08","depart":"14:10","stay":"2分"},{"station":"山海关","arrive":"16:02","depart":"16:05","stay":"3分"},{"station":"北京南","arrive":"17:51","depart":"--","stay":"终到"}]'),
  ('G719', 'G', '高铁', '大连北', '北京南', '大连', '北京', '15:42', '20:12', '4时30分', 270, '2026-12-04', 398, 5, 1088,
   '["可预订","学生票"]',
   '[{"type":"second","name":"二等座","price":398,"left":0,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":638,"left":7,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":1198,"left":2,"desc":"独立空间"}]',
   '[{"station":"大连北","arrive":"--","depart":"15:42","stay":"始发"},{"station":"营口东","arrive":"16:35","depart":"16:37","stay":"2分"},{"station":"秦皇岛","arrive":"18:36","depart":"18:39","stay":"3分"},{"station":"北京南","arrive":"20:12","depart":"--","stay":"终到"}]'),
  ('D31',  'D', '动车', '大连', '北京', '大连', '北京', '07:30', '14:05', '6时35分', 395, '2026-12-04', 296, 7, 1082,
   '["可预订","学生票"]',
   '[{"type":"second","name":"二等座","price":296,"left":44,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":472,"left":11,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":886,"left":0,"desc":"独立空间"}]',
   '[{"station":"大连","arrive":"--","depart":"07:30","stay":"始发"},{"station":"金州","arrive":"07:55","depart":"07:57","stay":"2分"},{"station":"沈阳","arrive":"10:20","depart":"10:26","stay":"6分"},{"station":"北京","arrive":"14:05","depart":"--","stay":"终到"}]'),
  ('D35',  'D', '动车', '大连', '北京', '大连', '北京', '10:15', '16:58', '6时43分', 403, '2026-12-04', 296, 8, 1082,
   '["可预订"]',
   '[{"type":"second","name":"二等座","price":296,"left":20,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":472,"left":5,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":886,"left":0,"desc":"独立空间"}]',
   '[{"station":"大连","arrive":"--","depart":"10:15","stay":"始发"},{"station":"瓦房店","arrive":"11:02","depart":"11:04","stay":"2分"},{"station":"锦州南","arrive":"13:20","depart":"13:24","stay":"4分"},{"station":"北京","arrive":"16:58","depart":"--","stay":"终到"}]'),
  ('D39',  'D', '动车', '大连', '北京', '大连', '北京', '14:40', '21:20', '6时40分', 400, '2026-12-04', 296, 7, 1082,
   '["可预订","学生票"]',
   '[{"type":"second","name":"二等座","price":296,"left":63,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":472,"left":26,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":886,"left":2,"desc":"独立空间"}]',
   '[{"station":"大连","arrive":"--","depart":"14:40","stay":"始发"},{"station":"普兰店","arrive":"15:24","depart":"15:26","stay":"2分"},{"station":"山海关","arrive":"18:40","depart":"18:44","stay":"4分"},{"station":"北京","arrive":"21:20","depart":"--","stay":"终到"}]'),
  ('Z81',  'Z', '直达', '大连', '北京', '大连', '北京', '19:20', '07:12', '11时52分', 712, '2026-12-04', 156, 3, 1082,
   '["夕发朝至","可预订"]',
   '[{"type":"hard","name":"硬座","price":156,"left":88,"desc":"3+2 布局"},{"type":"hardSleeper","name":"硬卧","price":289,"left":24,"desc":"上中下铺"},{"type":"softSleeper","name":"软卧","price":452,"left":6,"desc":"四人包厢"}]',
   '[{"station":"大连","arrive":"--","depart":"19:20","stay":"始发"},{"station":"沈阳北","arrive":"23:40","depart":"23:48","stay":"8分"},{"station":"北京","arrive":"07:12","depart":"--","stay":"终到"}]'),
  ('K683', 'K', '快速', '大连', '北京', '大连', '北京', '18:05', '06:40', '12时35分', 755, '2026-12-04', 142, 11, 1082,
   '["夕发朝至","余票充足"]',
   '[{"type":"hard","name":"硬座","price":142,"left":120,"desc":"3+2 布局"},{"type":"hardSleeper","name":"硬卧","price":268,"left":40,"desc":"上中下铺"},{"type":"softSleeper","name":"软卧","price":428,"left":10,"desc":"四人包厢"}]',
   '[{"station":"大连","arrive":"--","depart":"18:05","stay":"始发"},{"station":"大石桥","arrive":"20:12","depart":"20:18","stay":"6分"},{"station":"天津","arrive":"05:10","depart":"05:18","stay":"8分"},{"station":"北京","arrive":"06:40","depart":"--","stay":"终到"}]'),
  ('G801', 'G', '高铁', '大连北', '沈阳北', '大连', '沈阳', '06:50', '08:52', '2时02分', 122, '2026-12-04', 168, 3, 383,
   '["可预订","早班车"]',
   '[{"type":"second","name":"二等座","price":168,"left":78,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":268,"left":30,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":508,"left":4,"desc":"独立空间"}]',
   '[{"station":"大连北","arrive":"--","depart":"06:50","stay":"始发"},{"station":"营口东","arrive":"07:44","depart":"07:46","stay":"2分"},{"station":"沈阳北","arrive":"08:52","depart":"--","stay":"终到"}]'),
  ('G725', 'G', '高铁', '大连北', '北京南', '大连', '北京', '17:10', '21:40', '4时30分', 270, '2026-12-04', 398, 4, 1088,
   '["可预订","晚班车"]',
   '[{"type":"second","name":"二等座","price":398,"left":16,"desc":"3+2 布局"},{"type":"first","name":"一等座","price":638,"left":9,"desc":"2+2 布局"},{"type":"business","name":"商务座","price":1198,"left":1,"desc":"独立空间"}]',
   '[{"station":"大连北","arrive":"--","depart":"17:10","stay":"始发"},{"station":"鲅鱼圈","arrive":"18:02","depart":"18:04","stay":"2分"},{"station":"山海关","arrive":"19:52","depart":"19:55","stay":"3分"},{"station":"北京南","arrive":"21:40","depart":"--","stay":"终到"}]');

INSERT INTO hyt_order (order_no, user_id, train_id, train_no, from_station, to_station, date, depart_time, arrive_time, seat_type, passenger, phone, amount, state) VALUES
  ('E202611200001', 1, 1, 'G701', '大连北', '北京南', '2026-11-20', '08:12', '12:24', '二等座', '侯雨彤', '13800006619', 398, '已完成'),
  ('E202610020002', 1, 6, 'D31',  '大连',   '北京',   '2026-10-02', '07:30', '14:05', '一等座', '侯雨彤', '13800006619', 472, '已完成'),
  ('E202609150003', 1, 9, 'Z81',  '大连',   '北京',   '2026-09-15', '19:20', '07:12', '硬卧',   '侯雨彤', '13800006619', 289, '已退票'),
  ('E202612010004', 1, 2, 'G705', '大连北', '北京南', '2026-12-01', '09:26', '13:58', '二等座', '侯雨彤', '13800006619', 398, '待出行'),
  ('E202612020005', 1, 11,'G801', '大连北', '沈阳北', '2026-12-02', '06:50', '08:52', '二等座', '侯雨彤', '13800006619', 168, '待出行');

INSERT INTO hyt_comment (train_id, user_id, content, rating) VALUES
  (1, 1, 'G701 准点出发，座椅舒适，推荐二等座 A 排', 5),
  (6, 1, 'D31 车上人不多，车厢整洁，沈阳停留 6 分钟够上厕所', 4);
