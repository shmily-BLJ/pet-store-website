/* ============================================================
   XX 宠物生活馆 · 交互脚本（纯前端，无依赖）
   功能：
     1) 移动端汉堡菜单开合
     2) 微信预约弹窗（点击 data-wechat 触发，不跳链）
     3) 导航栏滚动阴影
     4) 页脚年份自动更新
   锚点平滑滚动由 CSS scroll-behavior 处理，无需 JS。
   ============================================================ */

(function () {
  "use strict";

  /* ---------- 0) 启用 JS 标记 + 滚动渐显（错峰） ---------- */
  document.body.classList.add("has-js");
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    // 同一父级内的 reveal 元素依次错峰出现
    var counters = {};
    reveals.forEach(function (el) {
      var key = el.parentElement;
      counters[key] = (counters[key] || 0);
      el.style.transitionDelay = (counters[key] * 80) + "ms";
      counters[key]++;
      io.observe(el);
    });
  } else {
    // 不支持时直接显示，避免内容被隐藏
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 1) 移动端菜单开合 ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.classList.toggle("active", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // 点击任一锚点后自动收起菜单（手机端体验更佳）
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        navToggle.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 2) 微信预约弹窗（不跳链） ---------- */
  var modal = document.getElementById("wechatModal");
  var modalClose = document.getElementById("modalClose");

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    // 强制重绘以获得过渡动画
    void modal.offsetWidth;
    modal.classList.add("open");
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    // 动画结束后隐藏，避免拦截点击
    setTimeout(function () { modal.hidden = true; }, 250);
  }

  // 绑定所有带 data-wechat 的按钮（导航 / Hero / 预约区）
  document.querySelectorAll("[data-wechat]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();   // 关键：阻止任何默认跳转（不跳链）
      openModal();
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);

  // 点击弹窗遮罩空白处关闭
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }
  // 按 Esc 关闭
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  /* ---------- 3) 导航栏滚动阴影 ---------- */
  var navbar = document.getElementById("navbar");
  function onScroll() {
    if (!navbar) return;
    if (window.scrollY > 8) navbar.classList.add("scrolled");
    else navbar.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 4) 页脚年份自动更新 ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
