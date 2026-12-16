/**
 * 文件名：hyt-pc-data.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端车次数据内置版。与 data/pc-trains.json 内容一致，
 *       直接以 JS 变量提供，避免 fetch 在 file:// 或网络异常时查询失败。
 */

'use strict';

window.PC_TRAINS = [
  { id: 1, trainNo: 'G1', from: '北京南', to: '上海虹桥', fromCity: '北京', toCity: '上海', departTime: '06:43', arriveTime: '11:40', duration: '4时57分', minPrice: 553, type: '高铁' },
  { id: 2, trainNo: 'G3', from: '北京南', to: '上海虹桥', fromCity: '北京', toCity: '上海', departTime: '08:00', arriveTime: '12:32', duration: '4时32分', minPrice: 553, type: '高铁' },
  { id: 3, trainNo: 'G5', from: '北京南', to: '上海虹桥', fromCity: '北京', toCity: '上海', departTime: '09:00', arriveTime: '13:37', duration: '4时37分', minPrice: 553, type: '高铁' },
  { id: 4, trainNo: 'G7', from: '北京南', to: '上海虹桥', fromCity: '北京', toCity: '上海', departTime: '10:00', arriveTime: '14:35', duration: '4时35分', minPrice: 553, type: '高铁' },
  { id: 5, trainNo: 'G9', from: '北京南', to: '上海虹桥', fromCity: '北京', toCity: '上海', departTime: '11:00', arriveTime: '15:38', duration: '4时38分', minPrice: 553, type: '高铁' },
  { id: 6, trainNo: 'G11', from: '北京南', to: '上海虹桥', fromCity: '北京', toCity: '上海', departTime: '12:00', arriveTime: '16:38', duration: '4时38分', minPrice: 553, type: '高铁' },
  { id: 7, trainNo: 'G15', from: '北京南', to: '上海虹桥', fromCity: '北京', toCity: '上海', departTime: '14:00', arriveTime: '18:33', duration: '4时33分', minPrice: 553, type: '高铁' },
  { id: 8, trainNo: 'G17', from: '北京南', to: '上海虹桥', fromCity: '北京', toCity: '上海', departTime: '15:00', arriveTime: '19:34', duration: '4时34分', minPrice: 553, type: '高铁' },
  { id: 9, trainNo: 'D709', from: '北京南', to: '上海', fromCity: '北京', toCity: '上海', departTime: '19:46', arriveTime: '07:26', duration: '11时40分', minPrice: 283, type: '动车' },
  { id: 10, trainNo: 'D705', from: '北京南', to: '上海', fromCity: '北京', toCity: '上海', departTime: '21:15', arriveTime: '09:27', duration: '12时12分', minPrice: 283, type: '动车' },
  { id: 11, trainNo: 'T109', from: '北京', to: '上海', fromCity: '北京', toCity: '上海', departTime: '20:03', arriveTime: '10:43', duration: '14时40分', minPrice: 177, type: '普速' },
  { id: 12, trainNo: '1461', from: '北京', to: '上海', fromCity: '北京', toCity: '上海', departTime: '11:55', arriveTime: '06:00', duration: '18时05分', minPrice: 156, type: '普速' },
  { id: 13, trainNo: 'G3501', from: '大连北', to: '北京朝阳', fromCity: '大连', toCity: '北京', departTime: '07:30', arriveTime: '11:52', duration: '4时22分', minPrice: 400, type: '高铁' },
  { id: 14, trainNo: 'G3505', from: '大连北', to: '北京朝阳', fromCity: '大连', toCity: '北京', departTime: '09:12', arriveTime: '13:30', duration: '4时18分', minPrice: 400, type: '高铁' },
  { id: 15, trainNo: 'D45', from: '大连北', to: '北京', fromCity: '大连', toCity: '北京', departTime: '08:00', arriveTime: '14:12', duration: '6时12分', minPrice: 261, type: '动车' },
  { id: 16, trainNo: 'K683', from: '大连', to: '北京', fromCity: '大连', toCity: '北京', departTime: '20:02', arriveTime: '06:52', duration: '10时50分', minPrice: 139, type: '普速' },
  { id: 17, trainNo: 'G79', from: '北京西', to: '广州南', fromCity: '北京', toCity: '广州', departTime: '10:00', arriveTime: '17:38', duration: '7时38分', minPrice: 862, type: '高铁' },
  { id: 18, trainNo: 'G77', from: '北京西', to: '广州南', fromCity: '北京', toCity: '广州', departTime: '09:30', arriveTime: '17:10', duration: '7时40分', minPrice: 862, type: '高铁' },
  { id: 19, trainNo: 'D923', from: '北京西', to: '广州南', fromCity: '北京', toCity: '广州', departTime: '20:27', arriveTime: '06:50', duration: '10时23分', minPrice: 500, type: '动车' },
  { id: 20, trainNo: 'Z35', from: '北京西', to: '广州', fromCity: '北京', toCity: '广州', departTime: '09:20', arriveTime: '07:30', duration: '22时10分', minPrice: 251, type: '普速' },
  { id: 21, trainNo: 'G7501', from: '上海虹桥', to: '杭州东', fromCity: '上海', toCity: '杭州', departTime: '08:00', arriveTime: '08:45', duration: '45分', minPrice: 73, type: '高铁' },
  { id: 22, trainNo: 'G7503', from: '上海虹桥', to: '杭州东', fromCity: '上海', toCity: '杭州', departTime: '09:15', arriveTime: '10:00', duration: '45分', minPrice: 73, type: '高铁' },
  { id: 23, trainNo: 'D3101', from: '上海', to: '杭州东', fromCity: '上海', toCity: '杭州', departTime: '07:40', arriveTime: '08:56', duration: '1时16分', minPrice: 56, type: '动车' },
  { id: 24, trainNo: 'K833', from: '上海南', to: '杭州', fromCity: '上海', toCity: '杭州', departTime: '10:20', arriveTime: '12:30', duration: '2时10分', minPrice: 25, type: '普速' },
  { id: 25, trainNo: 'G901', from: '北京朝阳', to: '哈尔滨西', fromCity: '北京', toCity: '哈尔滨', departTime: '08:00', arriveTime: '12:57', duration: '4时57分', minPrice: 551, type: '高铁' },
  { id: 26, trainNo: 'G903', from: '北京朝阳', to: '哈尔滨西', fromCity: '北京', toCity: '哈尔滨', departTime: '10:10', arriveTime: '15:00', duration: '4时50分', minPrice: 551, type: '高铁' },
  { id: 27, trainNo: 'Z15', from: '北京', to: '哈尔滨', fromCity: '北京', toCity: '哈尔滨', departTime: '20:30', arriveTime: '07:00', duration: '10时30分', minPrice: 152, type: '普速' },
  { id: 28, trainNo: 'G87', from: '北京西', to: '西安北', fromCity: '北京', toCity: '西安', departTime: '08:05', arriveTime: '12:20', duration: '4时15分', minPrice: 515, type: '高铁' },
  { id: 29, trainNo: 'G89', from: '北京西', to: '西安北', fromCity: '北京', toCity: '西安', departTime: '10:00', arriveTime: '14:12', duration: '4时12分', minPrice: 515, type: '高铁' },
  { id: 30, trainNo: 'Z19', from: '北京西', to: '西安', fromCity: '北京', toCity: '西安', departTime: '20:40', arriveTime: '08:19', duration: '11时39分', minPrice: 156, type: '普速' },
  { id: 31, trainNo: 'G7011', from: '上海', to: '南京南', fromCity: '上海', toCity: '南京', departTime: '07:00', arriveTime: '08:15', duration: '1时15分', minPrice: 135, type: '高铁' },
  { id: 32, trainNo: 'G7013', from: '上海', to: '南京南', fromCity: '上海', toCity: '南京', departTime: '09:00', arriveTime: '10:12', duration: '1时12分', minPrice: 135, type: '高铁' },
  { id: 33, trainNo: 'D3068', from: '上海', to: '南京', fromCity: '上海', toCity: '南京', departTime: '08:20', arriveTime: '10:05', duration: '1时45分', minPrice: 87, type: '动车' },
  { id: 34, trainNo: 'K8451', from: '上海', to: '南京', fromCity: '上海', toCity: '南京', departTime: '10:40', arriveTime: '14:20', duration: '3时40分', minPrice: 47, type: '普速' },
  { id: 35, trainNo: 'G6201', from: '广州南', to: '深圳北', fromCity: '广州', toCity: '深圳', departTime: '07:30', arriveTime: '08:05', duration: '35分', minPrice: 75, type: '高铁' },
  { id: 36, trainNo: 'G6203', from: '广州南', to: '深圳北', fromCity: '广州', toCity: '深圳', departTime: '09:00', arriveTime: '09:36', duration: '36分', minPrice: 75, type: '高铁' },
  { id: 37, trainNo: 'D7101', from: '广州东', to: '深圳', fromCity: '广州', toCity: '深圳', departTime: '08:10', arriveTime: '09:30', duration: '1时20分', minPrice: 55, type: '动车' },
  { id: 38, trainNo: 'G8501', from: '成都东', to: '重庆北', fromCity: '成都', toCity: '重庆', departTime: '07:20', arriveTime: '08:32', duration: '1时12分', minPrice: 154, type: '高铁' },
  { id: 39, trainNo: 'G8503', from: '成都东', to: '重庆北', fromCity: '成都', toCity: '重庆', departTime: '09:10', arriveTime: '10:25', duration: '1时15分', minPrice: 154, type: '高铁' },
  { id: 40, trainNo: 'D5101', from: '成都东', to: '重庆北', fromCity: '成都', toCity: '重庆', departTime: '08:00', arriveTime: '09:55', duration: '1时55分', minPrice: 96, type: '动车' },
  { id: 41, trainNo: 'G8811', from: '北京南', to: '天津', fromCity: '北京', toCity: '天津', departTime: '06:50', arriveTime: '07:25', duration: '35分', minPrice: 55, type: '高铁' },
  { id: 42, trainNo: 'G8813', from: '北京南', to: '天津', fromCity: '北京', toCity: '天津', departTime: '08:10', arriveTime: '08:46', duration: '36分', minPrice: 55, type: '高铁' },
  { id: 43, trainNo: 'C2001', from: '北京南', to: '天津', fromCity: '北京', toCity: '天津', departTime: '07:20', arriveTime: '07:55', duration: '35分', minPrice: 54, type: '动车' },
  { id: 44, trainNo: 'G1001', from: '武汉', to: '长沙南', fromCity: '武汉', toCity: '长沙', departTime: '07:40', arriveTime: '09:05', duration: '1时25分', minPrice: 165, type: '高铁' },
  { id: 45, trainNo: 'G1003', from: '武汉', to: '长沙南', fromCity: '武汉', toCity: '长沙', departTime: '09:20', arriveTime: '10:42', duration: '1时22分', minPrice: 165, type: '高铁' },
  { id: 46, trainNo: 'G2601', from: '北京西', to: '青岛', fromCity: '北京', toCity: '青岛', departTime: '07:10', arriveTime: '11:35', duration: '4时25分', minPrice: 314, type: '高铁' },
  { id: 47, trainNo: 'G2603', from: '北京南', to: '青岛北', fromCity: '北京', toCity: '青岛', departTime: '09:00', arriveTime: '13:20', duration: '4时20分', minPrice: 314, type: '高铁' },
  { id: 48, trainNo: 'G7661', from: '杭州东', to: '南京南', fromCity: '杭州', toCity: '南京', departTime: '08:00', arriveTime: '09:20', duration: '1时20分', minPrice: 118, type: '高铁' },
  { id: 49, trainNo: 'D3121', from: '杭州东', to: '南京南', fromCity: '杭州', toCity: '南京', departTime: '09:30', arriveTime: '11:15', duration: '1时45分', minPrice: 76, type: '动车' },
  { id: 50, trainNo: 'G2', from: '上海虹桥', to: '北京南', fromCity: '上海', toCity: '北京', departTime: '07:00', arriveTime: '11:29', duration: '4时29分', minPrice: 553, type: '高铁' },
  { id: 51, trainNo: 'G4', from: '上海虹桥', to: '北京南', fromCity: '上海', toCity: '北京', departTime: '08:00', arriveTime: '12:29', duration: '4时29分', minPrice: 553, type: '高铁' },
  { id: 52, trainNo: 'D710', from: '上海', to: '北京南', fromCity: '上海', toCity: '北京', departTime: '19:30', arriveTime: '07:12', duration: '11时42分', minPrice: 283, type: '动车' },
  { id: 53, trainNo: 'T110', from: '上海', to: '北京', fromCity: '上海', toCity: '北京', departTime: '18:30', arriveTime: '09:30', duration: '15时00分', minPrice: 177, type: '普速' },
  { id: 54, trainNo: 'G729', from: '大连北', to: '海城西', fromCity: '大连', toCity: '海城西', departTime: '17:42', arriveTime: '18:53', duration: '1时11分', minPrice: 78, type: '高铁' },
  { id: 55, trainNo: 'G730', from: '海城西', to: '大连北', fromCity: '海城西', toCity: '大连', departTime: '08:20', arriveTime: '09:32', duration: '1时12分', minPrice: 78, type: '高铁' },
  { id: 56, trainNo: 'G88', from: '西安北', to: '北京西', fromCity: '西安', toCity: '北京', departTime: '13:00', arriveTime: '17:15', duration: '4时15分', minPrice: 515, type: '高铁' },
  { id: 57, trainNo: 'G90', from: '西安北', to: '北京西', fromCity: '西安', toCity: '北京', departTime: '15:00', arriveTime: '19:12', duration: '4时12分', minPrice: 515, type: '高铁' },
  { id: 58, trainNo: 'G7012', from: '南京南', to: '上海', fromCity: '南京', toCity: '上海', departTime: '08:40', arriveTime: '09:55', duration: '1时15分', minPrice: 135, type: '高铁' },
  { id: 59, trainNo: 'G7014', from: '南京南', to: '上海', fromCity: '南京', toCity: '上海', departTime: '10:30', arriveTime: '11:42', duration: '1时12分', minPrice: 135, type: '高铁' },
  { id: 60, trainNo: 'G6202', from: '深圳北', to: '广州南', fromCity: '深圳', toCity: '广州', departTime: '09:00', arriveTime: '09:35', duration: '35分', minPrice: 75, type: '高铁' },
  { id: 61, trainNo: 'G6204', from: '深圳北', to: '广州南', fromCity: '深圳', toCity: '广州', departTime: '10:30', arriveTime: '11:06', duration: '36分', minPrice: 75, type: '高铁' },
  { id: 62, trainNo: 'G8502', from: '重庆北', to: '成都东', fromCity: '重庆', toCity: '成都', departTime: '09:00', arriveTime: '10:12', duration: '1时12分', minPrice: 154, type: '高铁' },
  { id: 63, trainNo: 'G8812', from: '天津', to: '北京南', fromCity: '天津', toCity: '北京', departTime: '08:30', arriveTime: '09:05', duration: '35分', minPrice: 55, type: '高铁' },
  { id: 64, trainNo: 'G2602', from: '青岛', to: '北京南', fromCity: '青岛', toCity: '北京', departTime: '14:00', arriveTime: '18:25', duration: '4时25分', minPrice: 314, type: '高铁' },
  { id: 65, trainNo: 'G902', from: '哈尔滨西', to: '北京朝阳', fromCity: '哈尔滨', toCity: '北京', departTime: '13:30', arriveTime: '18:27', duration: '4时57分', minPrice: 551, type: '高铁' },
  { id: 66, trainNo: 'G80', from: '广州南', to: '北京西', fromCity: '广州', toCity: '北京', departTime: '08:00', arriveTime: '15:35', duration: '7时35分', minPrice: 862, type: '高铁' },
  { id: 67, trainNo: 'G78', from: '广州南', to: '北京西', fromCity: '广州', toCity: '北京', departTime: '10:10', arriveTime: '17:48', duration: '7时38分', minPrice: 862, type: '高铁' },
  { id: 68, trainNo: 'Z36', from: '广州', to: '北京西', fromCity: '广州', toCity: '北京', departTime: '12:40', arriveTime: '09:48', duration: '21时08分', minPrice: 251, type: '普速' },
  { id: 69, trainNo: 'G7502', from: '杭州东', to: '上海虹桥', fromCity: '杭州', toCity: '上海', departTime: '07:30', arriveTime: '08:15', duration: '45分', minPrice: 73, type: '高铁' },
  { id: 70, trainNo: 'D3102', from: '杭州东', to: '上海', fromCity: '杭州', toCity: '上海', departTime: '09:40', arriveTime: '10:58', duration: '1时18分', minPrice: 56, type: '动车' },
  { id: 71, trainNo: 'G1002', from: '长沙南', to: '武汉', fromCity: '长沙', toCity: '武汉', departTime: '08:10', arriveTime: '09:35', duration: '1时25分', minPrice: 165, type: '高铁' },
  { id: 72, trainNo: 'G1004', from: '长沙南', to: '武汉', fromCity: '长沙', toCity: '武汉', departTime: '10:00', arriveTime: '11:22', duration: '1时22分', minPrice: 165, type: '高铁' },
  { id: 73, trainNo: 'G3502', from: '北京朝阳', to: '大连北', fromCity: '北京', toCity: '大连', departTime: '08:00', arriveTime: '12:22', duration: '4时22分', minPrice: 400, type: '高铁' },
  { id: 74, trainNo: 'G3506', from: '北京朝阳', to: '大连北', fromCity: '北京', toCity: '大连', departTime: '10:30', arriveTime: '14:48', duration: '4时18分', minPrice: 400, type: '高铁' },
  { id: 75, trainNo: 'G7662', from: '南京南', to: '杭州东', fromCity: '南京', toCity: '杭州', departTime: '09:10', arriveTime: '10:30', duration: '1时20分', minPrice: 118, type: '高铁' },
  { id: 76, trainNo: 'D3122', from: '南京南', to: '杭州东', fromCity: '南京', toCity: '杭州', departTime: '11:00', arriveTime: '12:45', duration: '1时45分', minPrice: 76, type: '动车' }
];

/* ---------- 补齐演示车次 ---------- */
// 城市面板中的任意两地之间都补齐高铁/动车/普速演示车次，避免切换城市后查不到票
(function () {
  const HYT_PC_CITIES = ['北京', '上海', '广州', '深圳', '天津', '大连', '哈尔滨', '西安',
    '南京', '杭州', '成都', '重庆', '青岛', '武汉', '长沙', '海城西'];
  const hytTrains = window.PC_TRAINS;
  const hytStats = {};
  hytTrains.forEach(function (hytTrain) {
    const hytKey = hytTrain.fromCity + '|' + hytTrain.toCity;
    const hytStat = hytStats[hytKey] || (hytStats[hytKey] = { G: false, D: false, K: false });
    const hytPrefix = hytTrain.trainNo.charAt(0);
    if (hytPrefix === 'G') {
      hytStat.G = true;
    } else if (hytPrefix === 'D') {
      hytStat.D = true;
    } else {
      hytStat.K = true;
    }
  });

  function hytTimeText(hytHour, hytMinute) {
    return (hytHour < 10 ? '0' : '') + hytHour + ':' + (hytMinute < 10 ? '0' : '') + hytMinute;
  }

  function hytArriveText(hytDepart, hytMinutes) {
    const hytParts = hytDepart.split(':');
    const hytTotal = (Number(hytParts[0]) * 60 + Number(hytParts[1]) + hytMinutes) % 1440;
    return hytTimeText(Math.floor(hytTotal / 60), hytTotal % 60);
  }

  function hytDurationText(hytMinutes) {
    return Math.floor(hytMinutes / 60) + '时' +
      (hytMinutes % 60 < 10 ? '0' : '') + (hytMinutes % 60) + '分';
  }

  let hytId = 1000;
  let hytSeq = 0;
  HYT_PC_CITIES.forEach(function (hytFrom) {
    HYT_PC_CITIES.forEach(function (hytTo) {
      if (hytFrom === hytTo) {
        return;
      }
      const hytKey = hytFrom + '|' + hytTo;
      const hytStat = hytStats[hytKey] || { G: false, D: false, K: false };
      const hytSeed = (hytFrom.length * 37 + hytTo.length * 53 + hytSeq * 17) % 97;
      hytSeq += 1;

      function hytAdd(hytNo, hytType, hytDepart, hytMinutes, hytPrice) {
        hytTrains.push({
          id: hytId++,
          trainNo: hytNo,
          from: hytFrom,
          to: hytTo,
          fromCity: hytFrom,
          toCity: hytTo,
          departTime: hytDepart,
          arriveTime: hytArriveText(hytDepart, hytMinutes),
          duration: hytDurationText(hytMinutes),
          minPrice: hytPrice,
          type: hytType
        });
      }

      if (!hytStat.G) {
        hytAdd('G' + (9000 + hytSeq), '高铁',
          hytTimeText(6 + hytSeed % 12, hytSeed * 7 % 60), 110 + hytSeed % 220, 180 + hytSeed % 520);
      }
      if (!hytStat.D) {
        hytAdd('D' + (9000 + hytSeq), '动车',
          hytTimeText(8 + hytSeed % 10, hytSeed * 11 % 60), 170 + hytSeed % 200, 120 + hytSeed % 380);
      }
      if (!hytStat.K) {
        hytAdd('K' + (9000 + hytSeq), '普速',
          hytTimeText(17 + hytSeed % 6, hytSeed * 13 % 60), 420 + hytSeed % 300, 60 + hytSeed % 220);
      }
    });
  });

  /* 手动输入面板之外的城市时，按需生成并保存车次，详情页刷新后仍可读取。 */
  const hytExtraKey = 'hyt_pc_route_trains';
  let hytExtras = [];
  try {
    const hytSaved = JSON.parse(localStorage.getItem(hytExtraKey) || '[]');
    if (Array.isArray(hytSaved)) {
      hytExtras = hytSaved.filter(function (item) {
        return item && item.id >= 100000 && item.fromCity && item.toCity && item.trainNo;
      });
    }
  } catch (err) {
    hytExtras = [];
  }
  hytExtras.forEach(function (item) {
    hytTrains.push(item);
  });

  let hytDynamicId = hytExtras.reduce(function (max, item) {
    return Math.max(max, Number(item.id) || 0);
  }, 99999) + 1;
  let hytDynamicSeq = hytExtras.length;

  function hytRouteSeed(from, to, seq) {
    const text = from + '|' + to;
    let seed = seq * 17;
    for (let i = 0; i < text.length; i += 1) {
      seed = (seed * 31 + text.charCodeAt(i)) % 997;
    }
    return seed;
  }

  window.pcEnsureRoute = function (from, to) {
    if (!from || !to || from === to) {
      return;
    }
    const existing = hytTrains.filter(function (item) {
      return item.fromCity === from && item.toCity === to;
    });
    const hasG = existing.some(function (item) { return item.trainNo.charAt(0) === 'G'; });
    const hasD = existing.some(function (item) { return item.trainNo.charAt(0) === 'D'; });
    const hasK = existing.some(function (item) {
      const prefix = item.trainNo.charAt(0);
      return prefix !== 'G' && prefix !== 'D';
    });
    if (hasG && hasD && hasK) {
      return;
    }

    hytDynamicSeq += 1;
    const seed = hytRouteSeed(from, to, hytDynamicSeq);
    const created = [];

    function add(no, type, depart, minutes, price) {
      const train = {
        id: hytDynamicId++,
        trainNo: no,
        from: from,
        to: to,
        fromCity: from,
        toCity: to,
        departTime: depart,
        arriveTime: hytArriveText(depart, minutes),
        duration: hytDurationText(minutes),
        minPrice: price,
        type: type
      };
      hytTrains.push(train);
      hytExtras.push(train);
      created.push(train);
    }

    if (!hasG) {
      add('G' + (20000 + hytDynamicSeq), '高铁',
        hytTimeText(6 + seed % 12, seed * 7 % 60), 110 + seed % 220, 180 + seed % 520);
    }
    if (!hasD) {
      add('D' + (20000 + hytDynamicSeq), '动车',
        hytTimeText(8 + seed % 10, seed * 11 % 60), 170 + seed % 200, 120 + seed % 380);
    }
    if (!hasK) {
      add('K' + (20000 + hytDynamicSeq), '普速',
        hytTimeText(17 + seed % 6, seed * 13 % 60), 420 + seed % 300, 60 + seed % 220);
    }
    if (created.length) {
      try {
        localStorage.setItem(hytExtraKey, JSON.stringify(hytExtras));
      } catch (err) {
        /* 浏览器禁用本地存储时，当前页面仍可正常查询 */
      }
    }
  };
})();
