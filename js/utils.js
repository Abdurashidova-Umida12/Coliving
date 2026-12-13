/* Umumiy yordamchi funksiyalar. Boshqa fayllar ularni U.nomi orqali ishlatadi. */
(function () {
  const U = {};
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  U.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  U.fm = n => Number(n).toLocaleString("ru-RU") + " so‘m";
  U.isEmail = s => /^\S+@\S+\.\S+$/.test(s);
  U.isPhone = s => !s || /^[+\d\s()-]{7,20}$/.test(s);

  let tt;
  U.toast = m => {
    const t = U.$("#toast");
    t.textContent = m; t.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 3200);
  };

  /* Tugmani "kuting" holatiga o‘tkazish */
  U.busy = (btn, on, text) => {
    if (on) { btn.dataset.t = btn.textContent; btn.disabled = true; btn.textContent = text || "Kuting..."; }
    else { btn.disabled = false; if (btn.dataset.t) btn.textContent = btn.dataset.t; }
  };

  /* Namangan viloyati tumanlari va xaritadagi taxminiy markazlari */
  U.TM = { "Davlatobod": [40.995, 71.600], "Yangi Namangan": [41.010, 71.670], "Namangan tumani": [40.960, 71.560], "Chortoq": [41.069, 71.824], "Chust": [41.003, 71.237], "Kosonsoy": [41.256, 71.549], "Mingbuloq": [40.770, 71.350], "Norin": [40.917, 72.115], "Pop": [40.874, 71.109], "To‘raqo‘rg‘on": [41.000, 71.515], "Uchqo‘rg‘on": [41.114, 72.079], "Uychi": [41.083, 71.923], "Yangiqo‘rg‘on": [41.194, 71.724] };
 /* --- 8 ta savol: Uyqu, Tozalik, Shovqin, Chekish, Hayvonlar, Byudjet, Tuman, Mehmonlar --- */
  U.Q = [
    ["Uyqu vaqti", ["Erta yotaman (23:00 gacha)", "Kech yotaman (23:00 dan keyin)"]],
    ["Tozalik darajasi", ["Har kuni yig'ishtiraman", "O'rtacha (haftada 2-3 marta)", "Haftada bir marta yetarli"]],
    ["O'qish muhiti va shovqin", ["Mutlaqo jimlik kerak", "Musiqa bo'lsa ham mayli", "Shovqin menga ta'sir qilmaydi"]],
    ["Chekishga munosabat", ["Chekmayman va chekishni xohlamayman", "Chekmayman, lekin boshqalar chekishi mumkin", "Chekaman"]],
    ["Uy hayvonlari", ["Uy hayvonim bor", "Uy hayvonlarini yaxshi ko'raman, lekin o'zimniki yo'q", "Uy hayvonlariga qarshi emasman", "Allergiyam bor / yoqtirmayman"]],
    ["Oylik byudjet (ijara ulushi)", ["1 000 000 so'mgacha", "1 - 2 mln so'm", "2 - 3 mln so'm", "3 mln so'mdan yuqori"]],
    ["Afzal ko'rgan tuman", ["Namangan shahri markazi", "Davlatobod / Yangi Namangan", "Namangan tumani / atrofi", "Farqi yo'q"]],
    ["Mehmonlar va jamoa", ["Kamdan-kam mehmon chaqiraman", "Ba'zan do'stlarni chaqiraman", "Tez-tez mehmonlar bo'ladi"]]
  ];
  /* --- Moslik foizini hisoblash --- */
  U.compat = (a, b) => {
    if (!a || !b || a.length !== b.length) return 0;
    let score = 0;
    for (let i = 0; i < a.length; i++) {
      if (a[i] === b[i]) {
        score += 1; // To'liq mos kelsa 1 ball
      } else {
        // Ba'zi savollarda yaqin javoblar ham ball oladi (masalan, tozalik)
        const diff = Math.abs(a[i] - b[i]);
        if (i === 1 || i === 2 || i === 7) { // Tozalik, Shovqin, Mehmonlar
          if (diff === 1) score += 0.5; // Bir pog'ona farq - yarim ball
        }
      }
    }
    return Math.round((score / a.length) * 100);
  };

  U.fillDistricts = (sel, withAll) => {
    sel.innerHTML = (withAll ? '<option value="">Barcha tumanlar</option>' : "") + Object.keys(U.TM).map(d => "<option>" + U.esc(d) + "</option>").join("");
  };

  /* Kabinet ichidagi tablar: [data-tab] tugmalar va [data-panel] bo‘limlar */
  U.initTabs = (root, onShow) => {
    const btns = U.$$("[data-tab]", root), panels = U.$$("[data-panel]", root);
    const show = n => {
      btns.forEach(b => { const on = b.dataset.tab === n; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
      panels.forEach(p => { p.hidden = p.dataset.panel !== n; });
      if (onShow) onShow(n);
    };
    btns.forEach(b => { b.onclick = () => show(b.dataset.tab); });
    show(btns[0].dataset.tab);
    return show;
  };

  /* Animatsiyalar */
  U.ripple = () => {
    document.addEventListener("click", e => {
      const b = e.target.closest(".btn"); if (!b || b.disabled) return;
      const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement("span");
      s.className = "rip";
      s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
      b.appendChild(s); setTimeout(() => s.remove(), 700);
    });
  };
  U.reveal = () => {
    const els = U.$$("[data-reveal]");
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12 });
    els.forEach(e => io.observe(e));
  };
  U.countTo = (el, n, fmt) => {
    fmt = fmt || String;
    const t0 = performance.now(), D = 900;
    const step = t => { const p = Math.min(1, (t - t0) / D), k = 1 - Math.pow(1 - p, 3); el.textContent = fmt(Math.round(n * k)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  U.skeleton = n => Array.from({ length: n }, () => '<div class="card sk"><div class="sk-i"></div><div class="sk-l"><i></i><i></i><i></i></div></div>').join("");
  /* Yurakcha ikonkasi (xatolikni to'g'rilash uchun) */
  U.IC = { heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' };
  window.U = U;
})();