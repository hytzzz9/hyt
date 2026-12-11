/**
 * 文件名：hyt-assistant.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：智能助手。本地意图识别（路线解析 + 规则库），车次数据优先读取
 *       data/trains.json，失败时回退 /train/list 接口；离线也能回答规则类问题。
 */

'use strict';

(function () {
  const listEl = document.getElementById('hyt-chat-list');
  const inputEl = document.getElementById('hyt-chat-input');
  const sendEl = document.getElementById('hyt-chat-send');
  const chipsEl = document.getElementById('hyt-chat-chips');
  const clearEl = document.getElementById('hyt-assistant-clear');

  const HYT_HISTORY_KEY = 'hyt_assistant_history';
  const hytAiContext = [];
  const HYT_CHIPS = ['北京到上海的车票', '退票手续费怎么算', '学生票怎么买', '儿童票购票规定', '改签规则', '联系人工客服'];
  const HYT_WELCOME = '<p>您好，我是铁路 12306 智能助手，可以帮您：</p>' +
    '<p>· 查车票：直接说“北京到上海的车票”<br>· 办业务：退票、改签、订单查询<br>· 答疑问：学生票、儿童票、行李、电子客票</p>' +
    '<p>点击下方问题或直接输入，开始咨询吧。</p>';

  /* ---------- 消息渲染与历史 ---------- */
  function hytScrollBottom() {
    const main = document.querySelector('.hyt-chat');
    main.scrollTop = main.scrollHeight;
  }

  function hytAppendBot(html, save) {
    const item = document.createElement('div');
    item.className = 'hyt-msg hyt-msg--bot';
    item.innerHTML = '<span class="hyt-msg__avatar"><svg class="hyt-icon"><use href="#i-robot"></use></svg></span>' +
      '<div class="hyt-msg__bubble">' + html + '</div>';
    listEl.appendChild(item);
    hytScrollBottom();
    if (save !== false) hytSaveMessage('bot', html);
  }

  function hytAppendUser(text) {
    const item = document.createElement('div');
    item.className = 'hyt-msg hyt-msg--user';
    item.innerHTML = '<div class="hyt-msg__bubble">' + hytEscape(text) + '</div>';
    listEl.appendChild(item);
    hytScrollBottom();
    hytSaveMessage('user', hytEscape(text));
  }

  function hytHistory() {
    try {
      return JSON.parse(localStorage.getItem(HYT_HISTORY_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function hytSaveMessage(role, html) {
    const list = hytHistory();
    list.push({ role: role, html: html });
    localStorage.setItem(HYT_HISTORY_KEY, JSON.stringify(list.slice(-50)));
  }

  function hytRenderHistory() {
    const list = hytHistory();
    if (!list.length) {
      hytAppendBot(HYT_WELCOME, false);
      return;
    }
    list.forEach(function (msg) {
      const item = document.createElement('div');
      item.className = 'hyt-msg ' + (msg.role === 'user' ? 'hyt-msg--user' : 'hyt-msg--bot');
      const avatar = msg.role === 'user' ? '' :
        '<span class="hyt-msg__avatar"><svg class="hyt-icon"><use href="#i-robot"></use></svg></span>';
      item.innerHTML = avatar + '<div class="hyt-msg__bubble">' + msg.html + '</div>';
      listEl.appendChild(item);
    });
    hytScrollBottom();
  }

  function hytShowTyping() {
    const item = document.createElement('div');
    item.className = 'hyt-msg hyt-msg--bot hyt-msg--typing';
    item.innerHTML = '<span class="hyt-msg__avatar"><svg class="hyt-icon"><use href="#i-robot"></use></svg></span>' +
      '<div class="hyt-msg__bubble"><i></i><i></i><i></i></div>';
    listEl.appendChild(item);
    hytScrollBottom();
    return item;
  }

  /* ---------- 车次数据 ---------- */
  let hytTrainsPromise = null;

  function hytLoadTrains() {
    if (!hytTrainsPromise) {
      hytTrainsPromise = fetch('data/trains.json')
        .then(function (res) { return res.json(); })
        .then(function (data) { return data.list || []; })
        .catch(function () {
          return hytRequest('/train/list?size=100')
            .then(function (data) { return data.list || []; })
            .catch(function () { return []; });
        });
    }
    return hytTrainsPromise;
  }

  function hytStripStation(name) {
    return String(name || '').replace(/(南|北|东|西|站)+$/g, '');
  }

  function hytParseRoute(text) {
    const cleaned = text.replace(/查询|查一下|查看|帮我|我想|我要|购买|预订|买|查|车票|火车票|高铁票|高铁|动车|火车|明天|后天|今天|上午|下午|的|有没有|吗|呢|？|\?|！|!|，|,|。|\.|~/g, '');
    const match = cleaned.match(/([一-龥]{2,6})(?:到|至|去|->|—|-)([一-龥]{2,6})/);
    if (!match) {
      return null;
    }
    return { from: match[1].replace(/站$/, ''), to: match[2].replace(/站$/, '') };
  }

  function hytMatchTrains(list, from, to) {
    function cityOk(train, city, keyFrom) {
      const station = keyFrom ? train.from : train.to;
      const cityName = keyFrom ? train.fromCity : train.toCity;
      return cityName === city || station === city || hytStripStation(station) === hytStripStation(city);
    }
    return list.filter(function (train) {
      return cityOk(train, from, true) && cityOk(train, to, false);
    });
  }

  function hytTrainReply(from, to, trains) {
    const items = trains.slice(0, 3).map(function (t) {
      return '<a class="hyt-chat-train" href="detail.html?id=' + t.id + '">' +
        '<span class="hyt-chat-train__row"><strong>' + t.trainNo + '</strong>' +
        '<span>' + t.departTime + ' → ' + t.arriveTime + '</span>' +
        '<b>¥' + t.minPrice + '起</b></span>' +
        '<span class="hyt-chat-train__station">' + t.from + ' — ' + t.to + '｜历时' + t.duration + '</span>' +
        '</a>';
    }).join('');
    return '<p>为您查到 <b>' + hytEscape(from) + ' → ' + hytEscape(to) + '</b> 共 ' + trains.length +
      ' 趟车次，以下是前 ' + Math.min(3, trains.length) + ' 趟（点车次可查看详情）：</p>' + items +
      '<a class="hyt-chat-more" href="list.html?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to) + '">查看全部车次 ›</a>';
  }

  /* ---------- 规则库 ---------- */
  const HYT_RULES = [
    {
      keys: ['退票'],
      html: '<p>开车前退票手续费如下：</p><p>· 8 天（含）以上：不收手续费<br>· 48 小时～8 天：票价的 5%<br>· 24～48 小时：票价的 10%<br>· 不足 24 小时：票价的 20%</p><p>可在 <a href="orders.html">我的订单</a> 中选择订单办理退票。</p>'
    },
    {
      keys: ['改签', '变更到站'],
      html: '<p>改签规则：</p><p>· 开车前均可改签预售期内的其他车次<br>· 开车后可改签当日其他车次<br>· 每张车票只能改签一次，改签后车票不退现金差价时多退少补</p><p>办理入口：<a href="orders.html">我的订单</a> → 选择订单 → 改签。</p>'
    },
    {
      keys: ['学生'],
      html: '<p>学生票购票须知：</p><p>· 适用于普通大、中专院校（含研究生）在校学生<br>· 每学年可购买 4 次家庭至院校（实习地点）之间的学生票<br>· 硬座享受半价优惠，动车组二等座按公布票价的 75% 计算<br>· 乘车前需完成学生优惠资质核验，可在“我的 → 学生优惠资质”中办理</p>'
    },
    {
      keys: ['儿童', '小孩', '婴儿'],
      html: '<p>儿童票规定：</p><p>· 6 周岁以下且不单独占用席位：免票，需提前申报<br>· 6～14 周岁：购买儿童优惠票（半价）<br>· 14 周岁以上：购买全价票<br>· 每名成人旅客最多可免费携带一名免票儿童</p>'
    },
    {
      keys: ['行李', '携带品', '托运'],
      html: '<p>携带品规定：</p><p>· 成人旅客免费携带品重量不超过 20 千克，儿童 10 千克<br>· 每件物品外部尺寸长、宽、高之和不超过 130 厘米<br>· 禁止携带易燃易爆、管制刀具等危险品<br>· 超过规定的物品可办理托运</p>'
    },
    {
      keys: ['身份证', '实名', '证件'],
      html: '<p>实名制购票：</p><p>· 购票、乘车均需使用有效身份证件原件<br>· 支持居民身份证、港澳台证件、护照等<br>· 忘记带身份证可在车站办理临时乘车身份证明，或使用 12306 App 在线申请电子版</p>'
    },
    {
      keys: ['报销', '电子客票', '发票'],
      html: '<p>电子客票与报销：</p><p>· 目前全面实行电子客票，刷身份证即可进出站<br>· 需要报销可在乘车之日起 180 天内，凭身份证到车站窗口或自助机打印报销凭证<br>· 报销凭证仅可打印一次，请妥善保管</p>'
    },
    {
      keys: ['候补'],
      html: '<p>候补购票：</p><p>· 车票售罄时可提交候补订单，系统自动为您排队兑现<br>· 每个订单可添加多个“车次 + 席别”组合，成功率更高<br>· 兑现成功后自动出票，失败则全额退款</p>'
    },
    {
      keys: ['会员', '积分'],
      html: '<p>铁路畅行会员：</p><p>· 乘车票价 1 元积 5 分，积分可兑换车票<br>· 100 积分相当于 1 元，兑换车票时 100 积分起用<br>· 可在“铁路会员”页面查看积分与兑换记录</p>'
    },
    {
      keys: ['客服', '人工', '电话', '投诉'],
      html: '<p>人工服务：</p><p>· 铁路客服电话：<b>12306</b>（每日 5:00–23:00）<br>· 也可在车站服务台、12306 官网在线客服获得帮助</p><p>如果是购票问题，也可以直接告诉我出发地和目的地，我来帮您查票。</p>'
    },
    {
      keys: ['订单'],
      html: '<p>您可以在 <a href="orders.html">我的订单</a> 中查看已支付、未出行和历史订单，办理退票、改签等业务。</p>'
    },
    {
      keys: ['机票', '飞机'],
      html: '<p>机票预订请前往 <a href="flight.html">机票频道</a>，支持单程、往返查询与在线预订。</p>'
    },
    {
      keys: ['汽车票', '巴士', '船票'],
      html: '<p>汽车票、定点巴士与船票请前往 <a href="bus.html">汽车票频道</a> 查询预订。</p>'
    },
    {
      keys: ['你好', '您好', '在吗', 'hi', 'hello', 'Hello'],
      html: '<p>您好，我在的。可以帮您查车票，或解答退票、改签、学生票等问题，直接输入即可。</p>'
    },
    {
      keys: ['谢谢', '感谢', '辛苦'],
      html: '<p>不客气，祝您旅途愉快！还有其他问题随时问我。</p>'
    }
  ];

  /* ---------- 硅基流动大模型（后端代理，失败时回退本地规则） ---------- */
  async function hytAskAI(text) {
    const data = await hytRequest('/assistant/chat', {
      method: 'POST',
      silent: true,
      body: { message: text, history: hytAiContext.slice(-8) },
    });
    const reply = data && data.reply;
    if (!reply) {
      throw new Error('EMPTY_AI_REPLY');
    }
    hytAiContext.push({ role: 'user', content: text }, { role: 'assistant', content: reply });
    if (hytAiContext.length > 16) {
      hytAiContext.splice(0, hytAiContext.length - 16);
    }
    return reply;
  }

  function hytAiHtml(text) {
    return '<p>' + hytEscape(text)
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\n{2,}/g, '</p><p>')
      .replace(/\n/g, '<br>') + '</p>';
  }

  /* ---------- 意图识别 ---------- */
  async function hytReply(text) {
    const route = hytParseRoute(text);
    if (route) {
      const trains = await hytLoadTrains();
      const matched = hytMatchTrains(trains, route.from, route.to);
      if (matched.length) {
        return hytTrainReply(route.from, route.to, matched);
      }
      return '<p>暂未查到 <b>' + hytEscape(route.from) + ' → ' + hytEscape(route.to) + '</b> 的车次。</p>' +
        '<p>可以试试“北京到上海的车票”“大连到北京的车票”，或到 <a href="index.html">首页</a> 选择城市查询。</p>';
    }

    try {
      const reply = await hytAskAI(text);
      return hytAiHtml(reply);
    } catch (err) {
      /* AI 不可用时继续走本地规则库 */
    }

    for (let i = 0; i < HYT_RULES.length; i++) {
      const rule = HYT_RULES[i];
      if (rule.keys.some(function (key) { return text.indexOf(key) > -1; })) {
        return rule.html;
      }
    }

    if (/查|买|订/.test(text) && /票|车/.test(text)) {
      return '<p>请告诉我出发地和目的地，例如“北京到上海的车票”，我马上帮您查询。</p>';
    }

    return '<p>这个问题我还在学习中。目前我可以：</p><p>· 查车票：“北京到上海的车票”<br>· 解答退票、改签、学生票、儿童票、行李、电子客票、候补、会员积分等问题<br>· 转人工：拨打客服电话 <b>12306</b></p>';
  }

  /* ---------- 发送流程 ---------- */
  let hytSending = false;

  async function hytSend(raw) {
    const text = (typeof raw === 'string' ? raw : inputEl.value).trim();
    if (!text || hytSending) {
      return;
    }
    hytSending = true;
    inputEl.value = '';
    hytAppendUser(text);
    const typing = hytShowTyping();
    try {
      const html = await hytReply(text);
      await new Promise(function (resolve) { setTimeout(resolve, 400); });
      typing.remove();
      hytAppendBot(html);
    } catch (err) {
      typing.remove();
      hytAppendBot('<p>抱歉，回答时出了点问题，请换个问法再试一次。</p>');
    }
    hytSending = false;
    inputEl.focus();
  }

  /* ---------- 事件 ---------- */
  sendEl.addEventListener('click', function () { hytSend(); });
  inputEl.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      hytSend();
    }
  });
  clearEl.addEventListener('click', function () {
    localStorage.removeItem(HYT_HISTORY_KEY);
    hytAiContext.length = 0;
    listEl.innerHTML = '';
    hytAppendBot(HYT_WELCOME, false);
  });
  HYT_CHIPS.forEach(function (chip) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hyt-chat-chip';
    btn.textContent = chip;
    btn.addEventListener('click', function () { hytSend(chip); });
    chipsEl.appendChild(btn);
  });

  hytRenderHistory();
})();
