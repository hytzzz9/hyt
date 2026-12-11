/**
 * 文件名：hyt-detail.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：详情页脚本，URL 传参取 id 加载详情接口，含 Tab 切换、本地存储收藏、预订跳转
 */

'use strict';

(function () {
  const trainId = Number(hytQuery('id')) || 1;
  let currentTrain = null;

  const heroEl = document.getElementById('hyt-detail-hero');
  const scheduleEl = document.getElementById('hyt-panel-schedule');
  const seatsEl = document.getElementById('hyt-panel-seats');
  const relatedEl = document.getElementById('hyt-related-list');

  function renderHero(train) {
    heroEl.innerHTML =
      '<div class="hyt-detail-hero__top">' +
        '<span class="hyt-detail-hero__no">' + hytEscape(train.trainNo) + '</span>' +
        '<span class="hyt-detail-hero__badge">' + hytEscape(train.typeName) + '</span>' +
      '</div>' +
      '<div class="hyt-detail-hero__route">' +
        '<div class="hyt-detail-hero__station">' +
          '<strong>' + hytEscape(train.departTime) + '</strong>' +
          '<span>' + hytEscape(train.from) + '</span>' +
        '</div>' +
        '<div class="hyt-detail-hero__duration">' +
          hytEscape(train.duration) +
          '<i class="hyt-detail-hero__bar"></i>' +
          '直达' +
        '</div>' +
        '<div class="hyt-detail-hero__station hyt-detail-hero__station--end">' +
          '<strong>' + hytEscape(train.arriveTime) + '</strong>' +
          '<span>' + hytEscape(train.to) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="hyt-detail-hero__info">' +
        '<span>' + hytEscape(train.date) + '</span>' +
        '<span>经停 ' + train.stopCount + ' 站</span>' +
        '<span>全程 ' + train.mileage + ' 公里</span>' +
      '</div>';
  }

  function renderSchedule(train) {
    scheduleEl.innerHTML = train.schedule
      .map(function (stop, index) {
        const isEnd = index === train.schedule.length - 1;
        return (
          '<div class="hyt-seat">' +
            '<div class="hyt-seat__info">' +
              '<p class="hyt-seat__name">' + hytEscape(stop.station) + (isEnd ? '（终到）' : '') + '</p>' +
              '<p class="hyt-seat__desc">到达 ' + hytEscape(stop.arrive) + ' · 发车 ' + hytEscape(stop.depart) + ' · 停留 ' + hytEscape(stop.stay) + '</p>' +
            '</div>' +
            '<span class="hyt-seat__price" style="font-size:0.24rem;color:#999">第 ' + (index + 1) + ' 站</span>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderSeats(train) {
    seatsEl.innerHTML = train.seats
      .map(function (seat) {
        const soldOut = seat.left <= 0;
        return (
          '<div class="hyt-seat">' +
            '<div class="hyt-seat__info">' +
              '<p class="hyt-seat__name">' + hytEscape(seat.name) + '</p>' +
              '<p class="hyt-seat__desc">' + hytEscape(seat.desc) + ' · ' + (soldOut ? '已售完' : '余 ' + seat.left + ' 张') + '</p>' +
            '</div>' +
            '<span class="hyt-seat__price"><small>¥</small>' + seat.price + '</span>' +
            '<button class="hyt-btn hyt-btn--sm" type="button" data-seat="' + hytEscape(seat.name) + '" data-price="' + seat.price + '"' + (soldOut ? ' disabled' : '') + '>' +
              (soldOut ? '无票' : '预订') +
            '</button>' +
          '</div>'
        );
      })
      .join('');

    seatsEl.querySelectorAll('[data-seat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        location.href = 'order.html?trainId=' + train.id + '&seat=' + encodeURIComponent(btn.dataset.seat) + '&price=' + btn.dataset.price;
      });
    });
  }

  function renderRelated(list) {
    if (!list.length) {
      relatedEl.innerHTML = hytEmptyHtml('暂无同方向车次');
      return;
    }
    relatedEl.innerHTML = list.map(hytTrainCard).join('');
  }

  /* ---------- Tab 切换 ---------- */
  document.querySelectorAll('#hyt-detail-tabs .hyt-tabs__item').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#hyt-detail-tabs .hyt-tabs__item').forEach(function (item) {
        item.classList.remove('is-active');
      });
      btn.classList.add('is-active');
      ['schedule', 'seats', 'notice'].forEach(function (name) {
        document.getElementById('hyt-panel-' + name).hidden = name !== btn.dataset.panel;
      });
    });
  });

  /* ---------- 收藏（localStorage） ---------- */
  function getCollects() {
    try {
      return JSON.parse(localStorage.getItem('hyt_collect') || '[]');
    } catch (err) {
      return [];
    }
  }

  function refreshCollect() {
    const active = getCollects().indexOf(trainId) > -1;
    const btn = document.getElementById('hyt-collect');
    const icon = document.getElementById('hyt-collect-icon');
    btn.classList.toggle('is-active', active);
    document.getElementById('hyt-collect-text').textContent = active ? '已收藏' : '收藏';
    icon.innerHTML = '<use href="images/icons.svg#' + (active ? 'i-star-fill' : 'i-star') + '"></use>';
  }

  document.getElementById('hyt-collect').addEventListener('click', function () {
    const list = getCollects();
    const index = list.indexOf(trainId);
    if (index > -1) {
      list.splice(index, 1);
      hytToast('已取消收藏');
    } else {
      list.push(trainId);
      hytToast('已加入收藏，可在个人中心查看');
    }
    localStorage.setItem('hyt_collect', JSON.stringify(list));
    refreshCollect();
  });

  /* ---------- 加载数据 ---------- */
  hytRequest('/train/detail?id=' + trainId, { silent: true })
    .then(function (data) {
      currentTrain = data.train;
      document.title = data.train.trainNo + ' 车次详情 - 铁路12306';
      renderHero(data.train);
      renderSchedule(data.train);
      renderSeats(data.train);
      renderRelated(data.related);
      refreshCollect();
    })
    .catch(function () {
      heroEl.innerHTML = hytEmptyHtml('车次信息加载失败');
      scheduleEl.innerHTML = '';
      relatedEl.innerHTML = '';
    });

  document.getElementById('hyt-book').addEventListener('click', function () {
    if (!currentTrain) {
      hytToast('车次信息加载中');
      return;
    }
    location.href = 'order.html?trainId=' + currentTrain.id;
  });
})();
