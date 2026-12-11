/**
 * 文件名：admin-table.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：后台表格/分页/弹窗的通用组件（车次、用户、订单共用）
 */

'use strict';

const HYTMG = {
  toast(message, type) {
    const el = document.getElementById('hyt-admin-toast');
    if (!el) return;
    el.textContent = message;
    el.className = 'hyt-admin-toast is-show' + (type === 'error' ? ' is-error' : type === 'success' ? ' is-success' : '');
    clearTimeout(HYTMG._t);
    HYTMG._t = setTimeout(function () { el.classList.remove('is-show'); }, 2000);
  },

  modal(title, contentHtml, onOk) {
    const m = document.getElementById('hyt-admin-modal');
    document.getElementById('hyt-admin-modal-title').textContent = title;
    document.getElementById('hyt-admin-modal-content').innerHTML = contentHtml;
    m.classList.add('is-show');
    const okBtn = document.getElementById('hyt-admin-modal-ok');
    const cancel = document.getElementById('hyt-admin-modal-cancel');
    const closeBtn = document.getElementById('hyt-admin-modal-close');
    function close() { m.classList.remove('is-show'); cleanup(); }
    function cleanup() {
      okBtn.onclick = null;
      cancel.onclick = null;
      closeBtn.onclick = null;
      m.onclick = null;
    }
    okBtn.onclick = async function () {
      const ok = await onOk(close);
      if (ok === false) return;
      close();
    };
    cancel.onclick = close;
    closeBtn.onclick = close;
    m.onclick = function (e) { if (e.target === m) close(); };
    return m;
  },

  table(container, head, renderRow, options) {
    const state = { page: 1, size: 10, total: 0, list: [] };
    const opts = options || {};
    const table = document.createElement('table');
    table.className = 'hyt-admin-table';
    table.innerHTML = '<thead><tr>' + head.map(function (h) { return '<th>' + h.label + '</th>'; }).join('') + '</tr></thead><tbody></tbody>';
    const tbody = table.querySelector('tbody');
    const pager = document.createElement('div');
    pager.className = 'hyt-admin-pager';
    container.appendChild(table);
    container.appendChild(pager);

    function setLoading() {
      tbody.innerHTML = '<tr class="hyt-admin-empty"><td colspan="' + head.length + '">加载中...</td></tr>';
    }

    function load(params) {
      const q = Object.assign({ page: state.page, size: state.size }, params || {});
      setLoading();
      return hytRequest(opts.url + (opts.url.indexOf('?') >= 0 ? '&' : '?') + new URLSearchParams(q).toString())
        .then(function (data) {
          state.total = data.total;
          state.page = data.page;
          state.size = data.size;
          state.list = data.list;
          render();
        })
        .catch(function () {
          tbody.innerHTML = '<tr class="hyt-admin-empty"><td colspan="' + head.length + '">加载失败</td></tr>';
        });
    }

    function render() {
      if (!state.list.length) {
        tbody.innerHTML = '<tr class="hyt-admin-empty"><td colspan="' + head.length + '">暂无数据</td></tr>';
      } else {
        tbody.innerHTML = state.list.map(renderRow).join('');
      }
      renderPager();
      if (opts.onRender) opts.onRender(tbody);
    }

    function renderPager() {
      const totalPages = Math.max(1, Math.ceil(state.total / state.size));
      let html = '<div class="hyt-admin-pager__info">共 ' + state.total + ' 条 / ' + totalPages + ' 页</div><div class="hyt-admin-pager__btns">';
      html += '<button data-p="prev"' + (state.page <= 1 ? ' disabled' : '') + '>上一页</button>';
      const start = Math.max(1, state.page - 2);
      const end = Math.min(totalPages, start + 4);
      for (let i = start; i <= end; i++) {
        html += '<button data-p="' + i + '" class="' + (i === state.page ? 'is-active' : '') + '">' + i + '</button>';
      }
      html += '<button data-p="next"' + (state.page >= totalPages ? ' disabled' : '') + '>下一页</button>';
      html += '</div>';
      pager.innerHTML = html;
      pager.querySelectorAll('button[data-p]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          let p = btn.dataset.p;
          if (p === 'prev') p = state.page - 1;
          else if (p === 'next') p = state.page + 1;
          state.page = Number(p);
          load();
        });
      });
    }

    return { load: load, state: state, refresh: function () { return load(); } };
  }
};
