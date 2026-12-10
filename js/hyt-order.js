/**
 * 文件名：hyt-order.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：订单确认页脚本，含车次摘要渲染、表单校验、下单接口调用
 */

'use strict';

(function () {
  const trainId = Number(hytQuery('trainId')) || 1;
  const seatParam = hytQuery('seat');
  const priceParam = Number(hytQuery('price')) || 0;

  let currentTrain = null;
  let currentPrice = priceParam;

  const summaryEl = document.getElementById('hyt-order-summary');
  const tipEl = document.getElementById('hyt-order-tip');
  const seatSelect = document.getElementById('hyt-seat-type');
  const totalEl = document.getElementById('hyt-order-total');

  function showTip(message) {
    tipEl.textContent = message;
    tipEl.classList.add('is-show');
  }

  function hideTip() {
    tipEl.classList.remove('is-show');
  }

  function renderSummary(train) {
    summaryEl.innerHTML =
      '<div class="hyt-summary__route">' +
        '<span>' + hytEscape(train.from) + ' → ' + hytEscape(train.to) + '</span>' +
        '<span>' + hytEscape(train.trainNo) + '</span>' +
      '</div>' +
      '<p class="hyt-summary__time">' + hytEscape(train.date) + ' · ' + hytEscape(train.departTime) + ' 开 · ' + hytEscape(train.duration) + '</p>' +
      '<div class="hyt-summary__line">' +
        '<span>席别</span>' +
        '<span id="hyt-summary-seat">' + hytEscape(seatParam || '待选择') + '</span>' +
      '</div>' +
      '<div class="hyt-summary__line">' +
        '<span>应付金额</span>' +
        '<span class="hyt-summary__price" id="hyt-summary-price">¥ ' + currentPrice + '</span>' +
      '</div>';
    totalEl.textContent = '¥ ' + currentPrice;
  }

  function renderSeatOptions(train) {
    const options = train.seats
      .filter(function (seat) {
        return seat.left > 0;
      })
      .map(function (seat) {
        return '<option value="' + hytEscape(seat.name) + '" data-price="' + seat.price + '"' +
          (seat.name === seatParam ? ' selected' : '') + '>' +
          hytEscape(seat.name) + '（余 ' + seat.left + ' 张）¥' + seat.price +
        '</option>';
      })
      .join('');
    seatSelect.insertAdjacentHTML('beforeend', options);

    if (!seatParam) {
      const first = train.seats.find(function (seat) {
        return seat.left > 0;
      });
      if (first) {
        currentPrice = first.price;
      }
    }
    totalEl.textContent = '¥ ' + currentPrice;
    const priceEl = document.getElementById('hyt-summary-price');
    if (priceEl) {
      priceEl.textContent = '¥ ' + currentPrice;
    }
  }

  seatSelect.addEventListener('change', function () {
    const option = seatSelect.options[seatSelect.selectedIndex];
    currentPrice = Number(option.dataset.price) || 0;
    totalEl.textContent = '¥ ' + currentPrice;
    const priceEl = document.getElementById('hyt-summary-price');
    if (priceEl) {
      priceEl.textContent = '¥ ' + currentPrice;
    }
    const seatEl = document.getElementById('hyt-summary-seat');
    if (seatEl) {
      seatEl.textContent = seatSelect.value || '待选择';
    }
    hideTip();
  });

  hytRequest('/train/detail?id=' + trainId, { silent: true })
    .then(function (data) {
      currentTrain = data.train;
      renderSummary(data.train);
      renderSeatOptions(data.train);
    })
    .catch(function () {
      summaryEl.innerHTML = hytEmptyHtml('车次信息加载失败');
    });

  /* ---------- 表单校验 ---------- */
  function validate() {
    const passenger = document.getElementById('hyt-passenger').value.trim();
    const idCard = document.getElementById('hyt-idcard').value.trim();
    const phone = document.getElementById('hyt-phone').value.trim();
    const agree = document.getElementById('hyt-order-agree').checked;

    if (!passenger) {
      return '请输入乘车人姓名';
    }
    if (/^[\u4e00-\u9fa5]{2,10}$/.test(passenger) === false) {
      return '乘车人姓名须为 2-10 位中文';
    }
    if (!/^\d{17}[\dXx]$/.test(idCard)) {
      return '请输入正确的 18 位身份证号';
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return '请输入正确的 11 位手机号';
    }
    if (!seatSelect.value) {
      return '请选择席别';
    }
    if (!agree) {
      return '请先阅读并同意《铁路旅客运输规程》';
    }
    hideTip();
    return '';
  }

  /* ---------- 提交订单 ---------- */
  const submitBtn = document.getElementById('hyt-order-submit');
  submitBtn.addEventListener('click', async function () {
    if (!hytRequireLogin('order.html' + location.search)) {
      return;
    }
    const message = validate();
    if (message) {
      showTip(message);
      return;
    }
    if (!currentTrain) {
      showTip('车次信息加载中，请稍后再试');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = '提交中...';
    try {
      const order = await hytRequest('/order/add', {
        method: 'POST',
        body: {
          trainId: currentTrain.id,
          seatType: seatSelect.value,
          passenger: document.getElementById('hyt-passenger').value.trim(),
          phone: document.getElementById('hyt-phone').value.trim(),
          amount: currentPrice
        }
      });
      hytToast('下单成功，订单号 ' + order.orderNo);
      setTimeout(function () {
        location.href = 'profile.html';
      }, 1200);
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = '提交订单';
    }
  });
})();
