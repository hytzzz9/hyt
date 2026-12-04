/**
 * 文件名：hyt-index.js
 * 姓名：侯雨彤
 * 学号：24002120119
 * 时间：2026-12-04
 * 说明：首页脚本，包含轮播图、城市互换、日期选择、公告轮换、热门车次渲染、Canvas 粒子背景
 */

'use strict';

(function () {
  const fromEl = document.getElementById('hyt-from');
  const toEl = document.getElementById('hyt-to');
  const dateInput = document.getElementById('hyt-date-input');
  const dateText = document.getElementById('hyt-date-text');

  /* ---------- 1. 日期 ---------- */
  document.getElementById('hyt-today').textContent = hytTodayText();
  dateInput.value = hytTodayValue();
  function updateDateText() {
    if (!dateInput.value) {
      dateText.textContent = '今天';
      return;
    }
    const parts = dateInput.value.split('-');
    const today = hytTodayValue();
    dateText.textContent = dateInput.value === today ? '今天' : parts[1] + '月' + parts[2] + '日';
  }
  updateDateText();
  dateInput.addEventListener('change', updateDateText);

  /* ---------- 2. 城市互换 ---------- */
  const swapBtn = document.getElementById('hyt-swap');
  swapBtn.addEventListener('click', function () {
    const from = fromEl.textContent;
    fromEl.textContent = toEl.textContent;
    toEl.textContent = from;
    swapBtn.classList.toggle('is-turn');
  });

  /* ---------- 3. 查询跳转 ---------- */
  document.getElementById('hyt-query').addEventListener('click', function () {
    const params = new URLSearchParams();
    params.set('from', fromEl.textContent);
    params.set('to', toEl.textContent);
    params.set('date', dateInput.value);
    location.href = 'list.html?' + params.toString();
  });

  /* ---------- 4. 轮播图 ---------- */
  const track = document.getElementById('hyt-carousel-track');
  const dotsBox = document.getElementById('hyt-carousel-dots');
  let bannerList = [];
  let current = 0;
  let timer = null;

  function goTo(index) {
    if (!bannerList.length) {
      return;
    }
    current = (index + bannerList.length) % bannerList.length;
    track.style.transform = 'translateX(' + (-current * 100) + '%)';
    dotsBox.querySelectorAll('.hyt-carousel__dot').forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === current);
    });
  }

  function startAutoPlay() {
    clearInterval(timer);
    timer = setInterval(function () {
      goTo(current + 1);
    }, 4000);
  }

  function renderBanners(list) {
    bannerList = list;
    track.innerHTML = list
      .map(function (item) {
        return (
          '<div class="hyt-carousel__item">' +
            '<a href="' + hytEscape(item.link) + '">' +
              '<img src="' + hytEscape(item.image) + '" alt="' + hytEscape(item.title) + '">' +
            '</a>' +
          '</div>'
        );
      })
      .join('');
    dotsBox.innerHTML = list
      .map(function (item, index) {
        return '<button class="hyt-carousel__dot' + (index === 0 ? ' is-active' : '') + '" type="button" aria-label="第' + (index + 1) + '张"></button>';
      })
      .join('');
    dotsBox.querySelectorAll('.hyt-carousel__dot').forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        goTo(index);
        startAutoPlay();
      });
    });
    startAutoPlay();
  }

  hytRequest('/banner/list')
    .then(renderBanners)
    .catch(function () {});

  /* ---------- 5. 公告轮换 ---------- */
  let noticeIndex = 0;
  let noticeList = [];
  hytRequest('/notice/list')
    .then(function (list) {
      noticeList = list;
      noticeIndex = 0;
      document.getElementById('hyt-notice-text').textContent = list[0].text;
      setInterval(function () {
        noticeIndex = (noticeIndex + 1) % noticeList.length;
        const textEl = document.getElementById('hyt-notice-text');
        textEl.style.opacity = 0;
        setTimeout(function () {
          textEl.textContent = noticeList[noticeIndex].text;
          textEl.style.opacity = 1;
        }, 220);
      }, 4000);
    })
    .catch(function () {});

  /* ---------- 6. 热门车次 ---------- */
  hytRequest('/train/hot')
    .then(function (data) {
      const box = document.getElementById('hyt-hot-list');
      if (!data.list.length) {
        box.innerHTML = hytEmptyHtml('暂无车次');
        return;
      }
      box.innerHTML = data.list.map(hytTrainCard).join('');
    })
    .catch(function () {
      document.getElementById('hyt-hot-list').innerHTML = hytEmptyHtml('车次加载失败');
    });

  /* ---------- 7. Canvas 粒子背景 ---------- */
  const canvas = document.getElementById('hyt-particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let rafId = null;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    createParticles(rect.width, rect.height);
  }

  function createParticles(width, height) {
    const count = Math.round(width / 22);
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.8,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.4 + 0.2
      });
    }
  }

  function drawParticles() {
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    particles.forEach(function (p) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > rect.width) {
        p.vx *= -1;
      }
      if (p.y < 0 || p.y > rect.height) {
        p.vy *= -1;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, ' + p.alpha + ')';
      ctx.fill();
    });
    rafId = requestAnimationFrame(drawParticles);
  }

  resizeCanvas();
  drawParticles();

  let resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 200);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      drawParticles();
    }
  });
})();
