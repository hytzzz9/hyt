/**
 * 文件名：hyt-list.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：列表页脚本，包含车次类型 Tab 切换、排序、分页加载、滚动监听返回顶部
 */

'use strict';

(function () {
  const from = hytQuery('from') || '大连';
  const to = hytQuery('to') || '北京';
  const date = hytQuery('date') || hytTodayValue();

  document.getElementById('hyt-list-title').textContent = from + ' → ' + to;
  document.title = from + ' → ' + to + ' 车次列表 - 铁路12306';

  const state = {
    type: 'ALL',
    sort: 'depart',
    page: 1,
    size: 6,
    total: 0,
    loading: false
  };

  const listBox = document.getElementById('hyt-train-list');
  const tipEl = document.getElementById('hyt-list-tip');
  const moreBtn = document.getElementById('hyt-load-more');

  function updateTip() {
    const typeText = state.type === 'ALL' ? '全部车次' : state.type + ' 字头';
    tipEl.textContent = date + ' · ' + typeText + '，共 ' + state.total + ' 趟';
  }

  async function load(append) {
    if (state.loading) {
      return;
    }
    state.loading = true;
    moreBtn.disabled = true;
    moreBtn.textContent = '正在加载...';
    if (!append) {
      listBox.innerHTML = '<div class="hyt-loading">正在查询车次...</div>';
    }

    const params = new URLSearchParams();
    params.set('type', state.type);
    params.set('sort', state.sort);
    params.set('page', state.page);
    params.set('size', state.size);

    try {
      const data = await hytRequest('/train/list?' + params.toString());
      state.total = data.total;
      updateTip();

      const html = data.list.map(hytTrainCard).join('');
      if (append) {
        listBox.insertAdjacentHTML('beforeend', html);
      } else {
        listBox.innerHTML = html || hytEmptyHtml('没有符合条件的车次');
      }

      const loaded = (state.page - 1) * state.size + data.list.length;
      moreBtn.hidden = loaded >= data.total;
    } catch (err) {
      if (!append) {
        listBox.innerHTML = hytEmptyHtml('车次加载失败，请稍后重试');
      }
    } finally {
      state.loading = false;
      moreBtn.disabled = false;
      moreBtn.textContent = '加载更多车次';
    }
  }

  /* 类型 Tab 切换 */
  document.querySelectorAll('#hyt-type-tabs .hyt-tabs__item').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#hyt-type-tabs .hyt-tabs__item').forEach(function (item) {
        item.classList.remove('is-active');
      });
      btn.classList.add('is-active');
      state.type = btn.dataset.type;
      state.page = 1;
      load(false);
    });
  });

  /* 排序切换 */
  document.querySelectorAll('#hyt-sort .hyt-sort__item').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('#hyt-sort .hyt-sort__item').forEach(function (item) {
        item.classList.remove('is-active');
      });
      btn.classList.add('is-active');
      state.sort = btn.dataset.sort;
      state.page = 1;
      load(false);
    });
  });

  /* 分页加载 */
  moreBtn.addEventListener('click', function () {
    state.page += 1;
    load(true);
  });

  /* 滚动监听：返回顶部按钮 */
  const backTop = document.getElementById('hyt-back-top');
  window.addEventListener('scroll', function () {
    backTop.classList.toggle('is-show', window.scrollY > 320);
  });
  backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  load(false);
})();
