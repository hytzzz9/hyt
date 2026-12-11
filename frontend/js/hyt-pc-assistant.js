/**
 * 文件名：hyt-pc-assistant.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端智能助手。查票走本地 data/trains.json 并链接 PC 详情页；
 *       其他问题优先请求后端大模型代理，失败时回退本地规则库。
 */

'use strict';

(function () {
  const listEl = document.getElementById('pc-chat-list');
  const inputEl = document.getElementById('pc-chat-input');
  const CHIPS = ['北京到上海的车票', '退票手续费怎么算', '学生票怎么买', '联系人工客服'];

  function append(role, html) {
    const el = document.createElement('div');
    el.className = 'pc-msg pc-msg--' + role;
    el.innerHTML = html;
    listEl.appendChild(el);
    listEl.scrollTop = listEl.scrollHeight;
  }

  let trainsPromise = null;
  function loadTrains() {
    if (!trainsPromise) {
      trainsPromise = window.PC_TRAINS
        ? Promise.resolve(window.PC_TRAINS)
        : fetch('data/pc-trains.json')
          .then(function (res) { return res.json(); })
          .then(function (data) { return data.list || []; })
          .catch(function () { return []; });
    }
    return trainsPromise;
  }

  function stripStation(name) {
    return String(name || '').replace(/(南|北|东|西|站)+$/g, '');
  }

  function parseRoute(text) {
    const cleaned = text.replace(/查询|查一下|查看|帮我|我想|我要|购买|预订|买|查|车票|火车票|高铁票|高铁|动车|火车|明天|后天|今天|的|有没有|吗|呢|？|\?|！|!|，|,|。|\.|~/g, '');
    const match = cleaned.match(/([一-龥]{2,6})(?:到|至|去|->|—|-)([一-龥]{2,6})/);
    return match ? { from: match[1].replace(/站$/, ''), to: match[2].replace(/站$/, '') } : null;
  }

  const RULES = [
    { keys: ['退票'], html: '开车前退票：8 天（含）以上免手续费；48 小时～8 天收 5%；24～48 小时收 10%；不足 24 小时收 20%。可在“我的订单”中办理。' },
    { keys: ['改签'], html: '开车前可改签预售期内其他车次，开车后可改签当日车次；每张车票仅限改签一次。' },
    { keys: ['学生'], html: '学生票每学年可购 4 次家庭与院校之间的优惠票：硬座半价，动车二等座 75%。乘车前需完成学生优惠资质核验。' },
    { keys: ['儿童', '小孩'], html: '6 周岁以下不占座儿童免票（需申报）；6～14 周岁购买儿童优惠票；14 周岁以上购买全价票。' },
    { keys: ['客服', '人工', '电话'], html: '铁路客服电话为 12306（每日 5:00-23:00）。查票也可以直接告诉我出发地和目的地。' },
    { keys: ['你好', '您好', '在吗'], html: '您好，我在。可以帮您查车票，或解答退票、改签、学生票等问题。' },
  ];

  async function reply(text) {
    const route = parseRoute(text);
    if (route) {
      const trains = await loadTrains();
      const matched = trains.filter(function (t) {
        const fromOk = t.fromCity === route.from || stripStation(t.from) === stripStation(route.from);
        const toOk = t.toCity === route.to || stripStation(t.to) === stripStation(route.to);
        return fromOk && toOk;
      });
      if (matched.length) {
        return '为您查到 ' + pcEscape(route.from) + ' → ' + pcEscape(route.to) + ' 共 ' + matched.length + ' 趟车次：' +
          matched.slice(0, 3).map(function (t) {
            return '<a class="pc-chat__train" href="pc-detail.html?id=' + t.id + '"><b>' + pcEscape(t.trainNo) + '</b>　' +
              t.departTime + ' → ' + t.arriveTime + '　' + pcEscape(t.from) + ' — ' + pcEscape(t.to) +
              '　<span>¥' + t.minPrice + ' 起</span></a>';
          }).join('');
      }
      return '暂未查到 ' + pcEscape(route.from) + ' → ' + pcEscape(route.to) + ' 的车次，可以试试“北京到上海的车票”。';
    }

    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: [] }),
      });
      const data = await res.json();
      if (data.code === 0 && data.data && data.data.reply) {
        return pcEscape(data.data.reply).replace(/\n/g, '<br>');
      }
      throw new Error('AI_FAILED');
    } catch (err) {
      for (let i = 0; i < RULES.length; i++) {
        if (RULES[i].keys.some(function (key) { return text.indexOf(key) > -1; })) {
          return RULES[i].html;
        }
      }
      return '我可以帮您查车票（如“北京到上海的车票”），或解答退票、改签、学生票、儿童票等问题；人工客服请拨打 12306。';
    }
  }

  let sending = false;
  async function send(raw) {
    const text = (typeof raw === 'string' ? raw : inputEl.value).trim();
    if (!text || sending) {
      return;
    }
    sending = true;
    inputEl.value = '';
    append('user', pcEscape(text));
    const html = await reply(text);
    append('bot', html);
    sending = false;
    inputEl.focus();
  }

  document.getElementById('pc-chat-send').addEventListener('click', function () { send(); });
  inputEl.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      send();
    }
  });
  const chipsEl = document.getElementById('pc-chat-chips');
  CHIPS.forEach(function (chip) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pc-chip';
    btn.textContent = chip;
    btn.addEventListener('click', function () { send(chip); });
    chipsEl.appendChild(btn);
  });

  append('bot', '您好，我是铁路 12306 智能助手（电脑版）。可以查车票、解答退改签与学生票等问题，点击下方问题或直接输入开始咨询。');
})();
