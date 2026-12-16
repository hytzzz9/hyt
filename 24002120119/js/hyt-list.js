/**
 * 文件名：hyt-list.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：车次列表页脚本，负责日期横滑、车站筛选、只看动车/普速/有票、排序与车次渲染
 */

'use strict';

(function () {
  const from = hytQuery('from') || '北京';
  const to = hytQuery('to') || '上海';
  const date = hytQuery('date') || hytTodayValue();

  document.getElementById('hyt-list-title').textContent = from + ' ⇄ ' + to;
  document.title = from + ' ⇄ ' + to + ' 车次列表 - 铁路12306';

  const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const todayValue = hytTodayValue();
  const datebar = document.getElementById('hyt-datebar');
  const listBox = document.getElementById('hyt-train-list');
  const countEl = document.getElementById('hyt-list-count');
  const chipsBox = document.getElementById('hyt-station-chips');
  const moreBtn = document.getElementById('hyt-load-more');

  let selectedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayValue;
  let selectedStation = 'ALL';

  const state = {
    sort: 'depart',
    high: false,
    slow: false,
    left: false,
    raw: [],
    loading: false
  };

  function dateValueOf(dateObj) {
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return dateObj.getFullYear() + '-' + month + '-' + day;
  }

  function dayLabel(dateObj) {
    const diff = Math.round((dateObj.getTime() - new Date(todayValue.replace(/-/g, '/')).getTime()) / 86400000);
    if (diff === 0) {
      return '今天';
    }
    if (diff === 1) {
      return '明天';
    }
    if (diff === 2) {
      return '后天';
    }
    return WEEK_NAMES[dateObj.getDay()];
  }

  /* ---------- 1. 日期横滑条 ---------- */
  function renderDatebar() {
    const start = new Date(todayValue.replace(/-/g, '/'));
    const html = [];
    for (let i = 0; i < 6; i++) {
      const day = new Date(start.getTime());
      day.setDate(start.getDate() + i);
      const value = dateValueOf(day);
      html.push(
        '<button class="hyt-datebar__item' + (value === selectedDate ? ' is-active' : '') + '" type="button" data-date="' + value + '">' +
          '<span>' + dayLabel(day) + '</span>' +
          '<strong>' + (day.getMonth() + 1) + '.' + String(day.getDate()).padStart(2, '0') + '</strong>' +
        '</button>'
      );
    }
    html.push(
      '<button class="hyt-datebar__item hyt-datebar__item--calendar" type="button" data-calendar="1">' +
        '<svg class="hyt-icon"><use href="images/icons.svg#i-calendar"></use></svg>' +
        '<span>日历</span>' +
      '</button>'
    );
    datebar.innerHTML = html.join('');
  }

  const datePicker = document.getElementById('hyt-date-input');

  datePicker.addEventListener('change', function () {
    if (!datePicker.value) {
      return;
    }
    const picked = new Date(datePicker.value.replace(/-/g, '/'));
    const start = new Date(todayValue.replace(/-/g, '/'));
    const diff = Math.round((picked.getTime() - start.getTime()) / 86400000);
    if (diff < 0 || diff > 14) {
      hytToast('请选择今天起 15 天内的日期');
      return;
    }
    selectedDate = dateValueOf(picked);
    renderDatebar();
  });

  datebar.addEventListener('click', function (event) {
    const calendar = event.target.closest('[data-calendar]');
    if (calendar) {
      if (typeof datePicker.showPicker === 'function') {
        try {
          datePicker.showPicker();
        } catch (err) {
          hytToast('请选择 15 天内日期');
        }
      } else {
        hytToast('请选择 15 天内日期');
      }
      return;
    }
    const btn = event.target.closest('[data-date]');
    if (!btn) {
      return;
    }
    selectedDate = btn.dataset.date;
    renderDatebar();
  });

  renderDatebar();

  /* ---------- 2. 车站 chips ---------- */
  function renderChips(list) {
    const names = [from, to];
    list.forEach(function (train) {
      if (names.indexOf(train.from) === -1) {
        names.push(train.from);
      }
      if (names.indexOf(train.to) === -1) {
        names.push(train.to);
      }
    });
    const chips = ['ALL'].concat(names.slice(0, 5));
    chipsBox.innerHTML = chips.map(function (name) {
      const text = name === 'ALL' ? '全部车站' : name;
      return '<button class="hyt-station-chip' + (name === selectedStation ? ' is-active' : '') + '" type="button" data-station="' + hytEscape(name) + '">' + hytEscape(text) + '</button>';
    }).join('');
  }

  chipsBox.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-station]');
    if (!btn) {
      return;
    }
    selectedStation = btn.dataset.station;
    chipsBox.querySelectorAll('.hyt-station-chip').forEach(function (chip) {
      chip.classList.toggle('is-active', chip === btn);
    });
    renderList();
  });

  /* ---------- 3. 车次卡片 ---------- */
  function seatHtml(train) {
    const seats = train.seats || [];
    const html = seats.map(function (seat) {
      const status = seat.left > 0
        ? '<b class="is-ok">' + seat.left + '张</b>'
        : '<b class="is-candidate">候补</b>';
      return '<span>' + hytEscape(seat.name) + status + '</span>';
    });
    html.push('<span>无座<b>无</b></span>');
    return html.join('');
  }

  function cardHtml(train) {
    const seats = train.seats || [];
    const soldOut = seats.every(function (seat) {
      return seat.left <= 0;
    });
    const tag = (train.tags || []).filter(function (item) {
      return item !== '可预订';
    })[0] || train.typeName;
    return (
      '<a class="hyt-lcard" href="detail.html?id=' + train.id + '">' +
        '<div class="hyt-lcard__row">' +
          '<strong class="hyt-lcard__time">' + hytEscape(train.departTime) + '</strong>' +
          '<span class="hyt-lcard__train">' +
            '<span class="hyt-lcard__no">' + hytEscape(train.trainNo) + '</span>' +
            '<span class="hyt-lcard__tag">' + hytEscape(tag) + '</span>' +
          '</span>' +
          '<strong class="hyt-lcard__time hyt-lcard__time--end">' + hytEscape(train.arriveTime) + '</strong>' +
          '<span class="hyt-lcard__state' + (soldOut ? ' is-sold' : '') + '">' + (soldOut ? '售罄' : '有票') + '</span>' +
        '</div>' +
        '<div class="hyt-lcard__stations">' +
          '<span class="hyt-lcard__from">' + hytEscape(train.from) + '</span>' +
          '<span class="hyt-lcard__dur">' + hytEscape(train.duration) + '</span>' +
          '<span class="hyt-lcard__to">' + hytEscape(train.to) + '</span>' +
        '</div>' +
        '<div class="hyt-lcard__seats">' + seatHtml(train) + '</div>' +
      '</a>'
    );
  }

  /* ---------- 4. 过滤与渲染 ---------- */
  function filteredList() {
    return state.raw.filter(function (train) {
      if (state.high && train.type !== 'G' && train.type !== 'D') {
        return false;
      }
      if (state.slow && train.type !== 'Z' && train.type !== 'K' && train.type !== 'T') {
        return false;
      }
      if (state.left && !(train.seats || []).some(function (seat) {
        return seat.left > 0;
      })) {
        return false;
      }
      if (selectedStation !== 'ALL' && train.from !== selectedStation && train.to !== selectedStation) {
        return false;
      }
      return true;
    });
  }

  function renderList() {
    const list = filteredList();
    countEl.textContent = '共查询到 ' + list.length + ' 趟列车';
    if (!list.length) {
      listBox.innerHTML = hytEmptyHtml('没有符合条件的车次');
      return;
    }
    listBox.innerHTML = list.map(cardHtml).join('');
  }

  /* ---------- 5. 数据加载 ---------- */
  function matchesRoute(train) {
    const fromCity = train.fromCity || train.from;
    const toCity = train.toCity || train.to;
    return (fromCity.indexOf(from) !== -1 || train.from.indexOf(from) !== -1) &&
      (toCity.indexOf(to) !== -1 || train.to.indexOf(to) !== -1);
  }

  async function load() {
    if (state.loading) {
      return;
    }
    state.loading = true;
    listBox.innerHTML = '<div class="hyt-loading">正在查询车次...</div>';
    countEl.textContent = '正在查询车次...';

    const params = new URLSearchParams();
    params.set('sort', state.sort);
    params.set('page', 1);
    params.set('size', 100);

    try {
      const data = await hytRequest('/train/list?' + params.toString(), { silent: true });
      state.raw = (data.list || []).filter(matchesRoute);
      // 数据库没有这条线路时也提供本地演示车次，避免任意城市查询出现空白。
      if (!state.raw.length && from !== to) {
        state.raw = fallbackTrains();
      }
      renderChips(state.raw);
      renderList();
      moreBtn.hidden = true;
    } catch (err) {
      // 后端未启动时使用本地演示车次，保证查询仍可出结果
      state.raw = fallbackTrains().filter(matchesRoute);
      renderChips(state.raw);
      renderList();
      moreBtn.hidden = true;
    } finally {
      state.loading = false;
    }
  }

  function fallbackTrains() {
    const times = [
      ['07:00', '11:05', '4小时05分'],
      ['08:00', '12:06', '4小时06分'],
      ['09:00', '13:10', '4小时10分'],
      ['10:00', '14:18', '4小时18分'],
      ['12:00', '16:25', '4小时25分'],
      ['14:00', '18:30', '4小时30分']
    ];
    return times.map(function (item, index) {
      return {
        id: 'local-' + index,
        trainNo: 'G' + (index * 2 + 1),
        type: 'G',
        typeName: '复兴号',
        departTime: item[0],
        arriveTime: item[1],
        duration: item[2],
        from: from,
        to: to,
        fromCity: from,
        toCity: to,
        tags: ['复兴号'],
        seats: [
          { name: '二等座', left: index === 2 ? 0 : 18 + index * 4 },
          { name: '一等座', left: index === 2 ? 0 : 5 + index },
          { name: '商务座', left: index === 1 ? 0 : 3 }
        ]
      };
    });
  }

  /* ---------- 6. 只看动车/普速/有票与完整筛选 ---------- */
  const filterSheet = document.getElementById('hyt-filter-sheet');
  let filterDraftType = 'all';
  let filterDraftLeft = false;

  function syncFilterButtons() {
    document.querySelectorAll('#hyt-list-filters .hyt-list-filter--check').forEach(function (item) {
      const filterKey = item.dataset.filter;
      const checked = Boolean(state[filterKey]);
      item.classList.toggle('is-active', checked);
      item.setAttribute('aria-checked', checked ? 'true' : 'false');
    });
  }

  function syncFilterSheet() {
    filterSheet.querySelectorAll('[data-filter-type]').forEach(function (item) {
      item.classList.toggle('is-active', item.dataset.filterType === filterDraftType);
    });
    filterSheet.querySelectorAll('[data-filter-left]').forEach(function (item) {
      const selected = filterDraftLeft ? 'left' : 'all';
      item.classList.toggle('is-active', item.dataset.filterLeft === selected);
    });
  }

  function openFilterSheet() {
    filterDraftType = state.high ? 'high' : (state.slow ? 'slow' : 'all');
    filterDraftLeft = state.left;
    syncFilterSheet();
    filterSheet.hidden = false;
    document.body.classList.add('hyt-filter-open');
  }

  function closeFilterSheet() {
    filterSheet.hidden = true;
    document.body.classList.remove('hyt-filter-open');
  }

  document.getElementById('hyt-list-filters').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-filter]');
    if (!btn) {
      return;
    }
    const key = btn.dataset.filter;
    if (key === 'more') {
      openFilterSheet();
      return;
    }
    if (key === 'high') {
      state.high = !state.high;
      state.slow = false;
    } else if (key === 'slow') {
      state.slow = !state.slow;
      state.high = false;
    } else if (key === 'left') {
      state.left = !state.left;
    }
    syncFilterButtons();
    renderList();
  });

  filterSheet.addEventListener('click', function (event) {
    if (event.target.closest('[data-filter-close]')) {
      closeFilterSheet();
      return;
    }
    const typeBtn = event.target.closest('[data-filter-type]');
    if (typeBtn) {
      filterDraftType = typeBtn.dataset.filterType;
      syncFilterSheet();
      return;
    }
    const leftBtn = event.target.closest('[data-filter-left]');
    if (leftBtn) {
      filterDraftLeft = leftBtn.dataset.filterLeft === 'left';
      syncFilterSheet();
      return;
    }
    if (event.target.closest('[data-filter-reset]')) {
      filterDraftType = 'all';
      filterDraftLeft = false;
      syncFilterSheet();
      return;
    }
    if (event.target.closest('[data-filter-confirm]')) {
      state.high = filterDraftType === 'high';
      state.slow = filterDraftType === 'slow';
      state.left = filterDraftLeft;
      syncFilterButtons();
      renderList();
      closeFilterSheet();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !filterSheet.hidden) {
      closeFilterSheet();
    }
  });

  /* ---------- 7. 直达 / 中转 ---------- */
  document.getElementById('hyt-type-tabs').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-transfer]');
    if (!btn) {
      return;
    }
    if (btn.dataset.transfer === 'transfer') {
      hytToast('中转方案正在建设中，敬请期待');
      return;
    }
    document.querySelectorAll('#hyt-type-tabs .hyt-tabs__item').forEach(function (item) {
      item.classList.toggle('is-active', item === btn);
    });
  });

  /* ---------- 8. 底部排序条 ---------- */
  const SORT_MAP = {
    duration: 'duration',
    depart: 'depart',
    price: 'price'
  };

  document.querySelector('.hyt-list-bottom').addEventListener('click', function (event) {
    const btn = event.target.closest('[data-bottom]');
    if (!btn) {
      return;
    }
    const key = btn.dataset.bottom;
    if (key === 'filter') {
      openFilterSheet();
      return;
    }
    if (key === 'candidate') {
      hytToast('请选择席别后提交候补订单');
      return;
    }
    state.sort = SORT_MAP[key];
    document.querySelectorAll('.hyt-list-bottom__item').forEach(function (item) {
      item.classList.toggle('is-active', item === btn);
    });
    load();
  });

  moreBtn.addEventListener('click', load);

  load();
})();
