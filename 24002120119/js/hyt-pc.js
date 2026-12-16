/**
 * 文件名：hyt-pc.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-09
 * 说明：PC 端首页逻辑。城市联想、日期默认值、出发到达互换、
 *       本地车次查询渲染结果表、公告轮播；数据来自 data/*.json，无外部依赖。
 */

'use strict';

(function () {
  function pcEscape(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  /* ---------- 城市联想与日期 ---------- */
  const CITIES = ['北京', '上海', '广州', '深圳', '天津', '大连', '哈尔滨', '西安',
    '南京', '杭州', '成都', '重庆', '青岛', '武汉', '长沙', '海城西'];
  document.getElementById('pc-cities').innerHTML = CITIES.map(function (city) {
    return '<option value="' + city + '"></option>';
  }).join('');

  const dateEl = document.getElementById('pc-date');
  const today = new Date();
  const todayStr = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') +
    '-' + String(today.getDate()).padStart(2, '0');
  dateEl.value = todayStr;
  dateEl.min = todayStr;

  const fromEl = document.getElementById('pc-from');
  const toEl = document.getElementById('pc-to');
  document.getElementById('pc-swap').addEventListener('click', function () {
    const temp = fromEl.value;
    fromEl.value = toEl.value;
    toEl.value = temp;
  });

  /* ---------- 车次查询 ---------- */
  let trainsPromise = null;

  function pcStaticTrains() {
    return window.PC_TRAINS
      ? Promise.resolve(window.PC_TRAINS)
      : fetch('data/pc-trains.json')
        .then(function (res) { return res.json(); })
        .then(function (data) { return data.list || []; })
        .catch(function () { return []; });
  }

  // 后台新增/修改的车次写在数据库里，这里优先取接口，再与本地演示车次合并，
  // 保证管理后台改动能同步显示在电脑端。
  function pcLoadTrains() {
    if (!trainsPromise) {
      const apiPromise = fetch('/api/train/list?size=500')
        .then(function (res) { return res.json(); })
        .then(function (json) {
          return (json && json.data && json.data.list) || [];
        })
        .catch(function () { return []; });

      trainsPromise = Promise.all([apiPromise, pcStaticTrains()]).then(function (result) {
        const apiList = result[0];
        const staticList = result[1].map(function (train) {
          // 本地演示车次 id 加 s 前缀，避免与数据库车次 id 冲突导致详情页取错车次。
          return Object.assign({}, train, { id: 's' + train.id });
        });
        const staticOnly = staticList.filter(function (train) {
          return !apiList.some(function (item) {
            return item.trainNo === train.trainNo && item.from === train.from && item.to === train.to;
          });
        });
        return apiList.concat(staticOnly);
      });
    }
    return trainsPromise;
  }

  function pcStripStation(name) {
    return String(name || '').replace(/(南|北|东|西|站)+$/g, '');
  }

  function pcMatch(train, city, isFrom) {
    const station = isFrom ? train.from : train.to;
    const cityName = isFrom ? train.fromCity : train.toCity;
    return cityName === city || station === city || pcStripStation(station) === pcStripStation(city);
  }

  /* ---------- 车票类型与热门线路 ---------- */
  const HOT_ROUTES = [
    ['北京', '上海'], ['上海', '北京'], ['北京', '广州'], ['广州', '北京'],
    ['大连', '北京'], ['北京', '大连'], ['上海', '杭州'], ['杭州', '上海'],
    ['北京', '西安'], ['西安', '北京'], ['上海', '南京'], ['南京', '上海'],
    ['广州', '深圳'], ['深圳', '广州'], ['成都', '重庆'], ['重庆', '成都'],
    ['北京', '天津'], ['天津', '北京'], ['北京', '哈尔滨'], ['哈尔滨', '北京'],
    ['武汉', '长沙'], ['长沙', '武汉'], ['北京', '青岛'], ['青岛', '北京'],
  ];
  let selectedType = 'all';
  document.getElementById('pc-type-tabs').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-type]');
    if (!btn) {
      return;
    }
    selectedType = btn.dataset.type;
    this.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('is-active', b === btn);
    });
  });

  document.getElementById('pc-hot-routes').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-from]');
    if (!btn) {
      return;
    }
    fromEl.value = btn.dataset.from;
    toEl.value = btn.dataset.to;
    document.getElementById('pc-query-form').requestSubmit();
  });

  document.getElementById('pc-query-form').addEventListener('submit', async function (event) {
    event.preventDefault();
    const from = fromEl.value.trim().replace(/市$/, '');
    const to = toEl.value.trim().replace(/市$/, '');
    if (!from || !to) {
      return;
    }
    const trains = await pcLoadTrains();
    function filterMatched() {
      return trains.filter(function (train) {
        if (selectedType !== 'all') {
          const prefix = train.trainNo.charAt(0);
          if (selectedType === 'G' && prefix !== 'G') {
            return false;
          }
          if (selectedType === 'D' && prefix !== 'D') {
            return false;
          }
          if (selectedType === 'K' && (prefix === 'G' || prefix === 'D')) {
            return false;
          }
        }
        return pcMatch(train, from, true) && pcMatch(train, to, false);
      });
    }

    let matched = filterMatched();
    if (!matched.length && typeof window.pcEnsureRoute === 'function') {
      window.pcEnsureRoute(from, to);
      matched = filterMatched();
    }

    const section = document.getElementById('pc-results');
    const body = document.getElementById('pc-results-body');
    section.hidden = false;
    document.getElementById('pc-results-title').textContent =
      from + ' → ' + to + '（' + dateEl.value + '）共 ' + matched.length + ' 趟车次';

    if (!matched.length) {
      body.innerHTML = '<tr><td colspan="6"><div class="pc-results__empty">' +
        '<p>暂未查到该车次，试试这些线路：</p>' +
        '<p>' + HOT_ROUTES.map(function (route) {
          return '<button class="pc-hotlink" type="button" data-hot-from="' + route[0] + '" data-hot-to="' + route[1] + '">' +
            route[0] + ' → ' + route[1] + '</button>';
        }).join('') + '</p></div></td></tr>';
    } else {
      body.innerHTML = matched.map(function (t) {
        return '<tr><td><strong>' + pcEscape(t.trainNo) + '</strong> <span class="pc-tag">' + pcEscape(t.type || '') + '</span></td>' +
          '<td>' + pcEscape(t.from) + ' → ' + pcEscape(t.to) + '</td>' +
          '<td>' + t.departTime + ' — ' + t.arriveTime + '</td>' +
          '<td>' + pcEscape(t.duration) + '</td>' +
          '<td><span class="pc-price">¥' + t.minPrice + '</span> 起</td>' +
          '<td><a href="pc-detail.html?id=' + t.id + '"><button class="pc-table__book" type="button">预订</button></a></td></tr>';
      }).join('');
    }
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // 空结果中的“试试这些线路”快捷按钮
  document.getElementById('pc-results-body').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-hot-from]');
    if (!btn) {
      return;
    }
    fromEl.value = btn.dataset.hotFrom;
    toEl.value = btn.dataset.hotTo;
    document.getElementById('pc-query-form').requestSubmit();
  });

  /* ---------- 公告轮播 ---------- */
  const FALLBACK_BANNERS = [
    { title: '学生预约购票', subtitle: '在校学生可提前预约寒暑假往返车票' },
    { title: '学生优惠资质核验', subtitle: '线上核验，乘车更便捷' },
    { title: '铁路畅行会员', subtitle: '乘车积积分，积分兑车票' },
  ];
  const COLORS = ['pc-banner--blue', 'pc-banner--green', 'pc-banner--gold'];

  function pcRenderBanners(list) {
    const track = document.getElementById('pc-banner-track');
    const dots = document.getElementById('pc-banner-dots');
    track.innerHTML = list.map(function (item, index) {
      return '<div class="pc-banner__slide ' + COLORS[index % 3] + (index === 0 ? ' is-active' : '') + '">' +
        '<h2>' + pcEscape(item.title) + '</h2><p>' + pcEscape(item.subtitle || '') + '</p></div>';
    }).join('');
    dots.innerHTML = list.map(function (_, index) {
      return '<button type="button" class="' + (index === 0 ? 'is-active' : '') + '" data-index="' + index + '" aria-label="第' + (index + 1) + '张"></button>';
    }).join('');

    let current = 0;
    function show(index) {
      current = index;
      track.querySelectorAll('.pc-banner__slide').forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === index);
      });
      dots.querySelectorAll('button').forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
      });
    }
    dots.addEventListener('click', function (event) {
      const index = event.target.dataset.index;
      if (index !== undefined) {
        show(Number(index));
      }
    });
    setInterval(function () { show((current + 1) % list.length); }, 4000);
  }

  fetch('data/banners.json')
    .then(function (res) { return res.json(); })
    .then(function (data) {
      const list = (data.list || []).slice(0, 3);
      pcRenderBanners(list.length ? list : FALLBACK_BANNERS);
    })
    .catch(function () { pcRenderBanners(FALLBACK_BANNERS); });
})();
