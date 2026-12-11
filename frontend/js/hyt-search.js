/**
 * 文件名：hyt-search.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：搜索页脚本，含搜索历史本地存储、热门关键词、搜索接口与输入实时过滤
 */

'use strict';

(function () {
  const HISTORY_KEY = 'hyt_search_history';
  const HOT_WORDS = ['北京', '沈阳', 'G701', '大连北', 'D31'];
  const input = document.getElementById('hyt-search-input');
  const listBox = document.getElementById('hyt-search-list');
  const tipEl = document.getElementById('hyt-search-tip');
  let currentList = [];

  function getHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch (err) {
      return [];
    }
  }

  function saveHistory(keyword) {
    const list = getHistory().filter(function (item) {
      return item !== keyword;
    });
    list.unshift(keyword);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
  }

  function renderHistory() {
    const list = getHistory();
    const box = document.getElementById('hyt-history-chips');
    document.getElementById('hyt-history-section').hidden = list.length === 0;
    box.innerHTML = list
      .map(function (item) {
        return '<button class="hyt-chip" type="button" data-kw="' + hytEscape(item) + '">' +
          '<svg class="hyt-icon"><use href="images/icons.svg#i-clock"></use></svg>' +
          hytEscape(item) +
        '</button>';
      })
      .join('');
    bindChips(box);
  }

  function renderHot() {
    const box = document.getElementById('hyt-hot-chips');
    box.innerHTML = HOT_WORDS.map(function (item) {
      return '<button class="hyt-chip hyt-chip--hot" type="button" data-kw="' + hytEscape(item) + '">' + hytEscape(item) + '</button>';
    }).join('');
    bindChips(box);
  }

  function bindChips(box) {
    box.querySelectorAll('[data-kw]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        input.value = chip.dataset.kw;
        doSearch();
      });
    });
  }

  function renderList(list, keyword) {
    if (!list.length) {
      listBox.innerHTML = hytEmptyHtml('没有找到与“' + keyword + '”相关的车次');
      return;
    }
    listBox.innerHTML = list.map(hytTrainCard).join('');
  }

  async function doSearch() {
    const keyword = input.value.trim();
    if (!keyword) {
      hytToast('请输入搜索关键词');
      return;
    }
    saveHistory(keyword);
    renderHistory();
    tipEl.textContent = '正在搜索“' + keyword + '”...';
    listBox.innerHTML = '<div class="hyt-loading">正在搜索...</div>';

    try {
      const data = await hytRequest('/train/search?kw=' + encodeURIComponent(keyword) + '&page=1&size=20');
      currentList = data.list;
      tipEl.textContent = '“' + keyword + '” 共找到 ' + data.total + ' 趟车次';
      renderList(data.list, keyword);
    } catch (err) {
      tipEl.textContent = '搜索失败，请稍后重试';
      listBox.innerHTML = '';
    }
  }

  /* 输入实时过滤已加载结果 */
  const filterList = hytDebounce(function () {
    const keyword = input.value.trim().toLowerCase();
    if (!currentList.length) {
      return;
    }
    if (!keyword) {
      renderList(currentList, '');
      tipEl.textContent = '已显示全部搜索结果';
      return;
    }
    const filtered = currentList.filter(function (train) {
      return [train.trainNo, train.from, train.to, train.typeName].join(' ').toLowerCase().indexOf(keyword) > -1;
    });
    tipEl.textContent = '实时过滤：' + filtered.length + ' 趟车次';
    renderList(filtered, keyword);
  }, 250);

  input.addEventListener('input', filterList);
  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      doSearch();
    }
  });
  document.getElementById('hyt-search-btn').addEventListener('click', doSearch);

  document.getElementById('hyt-clear-history').addEventListener('click', function () {
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
    hytToast('搜索历史已清空');
  });

  renderHistory();
  renderHot();
})();
