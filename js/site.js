/* Menyu, footer, logo, bosh sahifa qo'shimchalari va 3 til (UZ / RU / EN) */
(function () {
  const { $, $$ } = U;
  const LOGO = "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/svg/1f3e1.svg";

  document.head.insertAdjacentHTML("beforeend", "<style>nav{flex-wrap:wrap}#xizmatlar,#haqimizda,#savollar,#tezkor-qidiruv,#top-xonadoshlar{scroll-margin-top:76px}#lang{width:auto;min-height:38px;padding:4px 10px;font-size:14px}" +
    "#pub{padding-top:32px;padding-bottom:0}#pub h2{font-size:22px}#pub .g3{grid-template-columns:repeat(auto-fill,minmax(150px,230px))}#pub .card{padding:12px;gap:4px}#pub .gm{aspect-ratio:4/3}#pub .card b{font-size:15px}#pub .pct{font-size:17px}#pub p{display:none}</style>");

  const home = $("#view-home");
  const faq = $(".faq", home).closest(".sec");
  $(".calc", home).closest(".sec").id = "xizmatlar";
  faq.id = "savollar";

  /* Tezkor qidiruv va Top xonadoshlar bloklarini Bosh sahifaga qo'shish */
  $(".hero", home).insertAdjacentHTML("afterend",
    '<div class="w sec" id="tezkor-qidiruv"><div class="card"><div class="shd" style="margin-bottom:16px;"><span class="pill">Tezkor qidiruv</span><h2>Tuman va byudjet bo‘yicha uy toping</h2></div>' +
    '<form id="hq-form" class="bar" style="box-shadow:none;padding:0;border:0;background:transparent;">' +
    '<label>Tuman<select id="hq-district"></select></label>' +
    '<label>Maksimal byudjet (so‘m)<input id="hq-max" type="number" min="0" step="50000" placeholder="Masalan: 1500000"></label>' +
    '<button type="submit" class="btn">Qidirish</button>' +
    '</form></div></div>'
  );

  faq.insertAdjacentHTML("beforebegin",
    '<div class="w sec" id="top-xonadoshlar"><div class="shd"><span class="pill">Xonadoshlar</span><h2>Faol talabalar namunalari</h2><p class="lead">Turmush tarzi va o‘qish rejimiga qarab mos talabalar bilan bog‘laning.</p></div>' +
    '<div class="g3">' +
    '<div class="card fl" style="--i:0"><div class="av">S</div><div style="flex:1;"><b>Sardor, 3-kurs</b><div class="mu sm">Erta turadi · Tartibli · NamDU</div><span class="tag ok">Tasdiqlangan</span></div><span class="pct">94%</span></div>' +
    '<div class="card fl" style="--i:1"><div class="av b">D</div><div style="flex:1;"><b>Dilnoza, 2-kurs</b><div class="mu sm">Tinch muhit · Chekmaydi</div><span class="tag">2 xonali</span></div><span class="pct">89%</span></div>' +
    '<div class="card fl" style="--i:2"><div class="av c">J</div><div style="flex:1;"><b>Javohir, 4-kurs</b><div class="mu sm">Davlatobod · Xarajatni teng bo‘ladi</div><span class="tag ok">Tasdiqlangan</span></div><span class="pct">86%</span></div>' +
    '</div></div>' +
    '<div class="w sec" id="haqimizda"><div class="shd"><span class="pill">Biz haqimizda</span><h2>Talabalar uchun xavfsiz coliving</h2><p class="lead">CoLiving talabalarga mos xonadosh va qulay uy topishda, uy egalariga esa ishonchli ijarachi topishda yordam beradi.</p></div></div>'
  );

  const links = '<a href="#xizmatlar">Xizmatlar</a><a href="#haqimizda">Biz haqimizda</a><a href="#savollar">Savollar</a>';
  $('nav [data-nav="bosh"]').insertAdjacentHTML("afterend", links);
  $("footer .fti").innerHTML = '<div><a class="logo" href="#bosh"><img alt="" width="36" height="36">CoLiving</a><p class="mu sm">Talabalar uchun xonadosh va uy-joy platformasi.</p></div><div class="row">' + links + '</div><p class="mu sm">O‘zbekiston<br>© 2026 CoLiving<br>Icon: Twemoji (CC BY 4.0)</p>';
  $$(".logo img").forEach(i => { i.src = LOGO; });
  $('link[rel="icon"]').href = LOGO;

  const go = () => setTimeout(() => {
    const el = /^#(xizmatlar|haqimizda|savollar|tezkor-qidiruv|top-xonadoshlar)$/.test(location.hash) && $(location.hash);
    if (el) el.scrollIntoView();
  }, 80);
  window.addEventListener("hashchange", go);
  document.addEventListener("click", e => { if (e.target.closest('a[href^="#"]')) go(); });

  /* [inglizcha, ruscha] */
  const D = {
    "Bosh sahifa": ["Home", "Главная"], "Kabinet": ["Dashboard", "Кабинет"], "Xonadoshlar": ["Roommates", "Соседи"], "Kvartiralar": ["Listings", "Жильё"],
    "Xizmatlar": ["Services", "Услуги"], "Biz haqimizda": ["About us", "О нас"], "Savollar": ["FAQ", "Вопросы"],
    "Tun/Kun": ["Theme", "Тема"], "Kirish": ["Log in", "Войти"], "Ro'yxatdan o'tish": ["Sign up", "Регистрация"], "Chiqish": ["Log out", "Выйти"],
    "Talabalar uchun platforma": ["A platform for students", "Платформа для студентов"], "Uy emas,": ["Not just a home —", "Не просто жильё, а"], "mos odam": ["the right person", "свой человек"], "toping": ["", ""],
    "Uyqu vaqti, tozalik va o'qish rejimingizga mos xonadoshni toping, birgalikda ijaraga oling va xarajatlarni teng bo'ling.": ["Find a roommate who matches your sleep, cleanliness and study habits, rent together and split the costs.", "Найдите соседа с похожим режимом сна, учёбы и отношением к чистоте, снимайте вместе и делите расходы."],
    "Bepul boshlash": ["Start for free", "Начать бесплатно"], "Aziza, 2-kurs": ["Aziza, 2nd year", "Азиза, 2 курс"], "Madina, 1-kurs": ["Madina, 1st year", "Мадина, 1 курс"], "Erta turadi · Tartibli": ["Early riser · Tidy", "Рано встаёт · Аккуратная"], "Jimlikni yaxshi ko'radi": ["Likes quiet", "Любит тишину"], "Yangi": ["New", "Новое"],
    "Imkoniyatlar": ["Features", "Возможности"], "Xonadosh topish uchun kerak bo'lgan hamma narsa": ["Everything you need to find a roommate", "Всё, что нужно для поиска соседа"],
    "Moslik testi": ["Match test", "Тест совместимости"], "Odatlar bo'yicha xonadoshlar foizda saralanadi.": ["Roommates are ranked by how well habits match.", "Соседи сортируются по совпадению привычек."],
    "Xarita va filtr": ["Map and filters", "Карта и фильтры"], "Tuman, narx va xonadoshlar soni bo'yicha qidiruv.": ["Search by district, price and number of roommates.", "Поиск по району, цене и числу соседей."],
    "Tasdiqlangan e'lonlar": ["Verified listings", "Проверенные объявления"], "Admin tekshirgan e'lonlar maxsus belgi bilan chiqadi.": ["Listings checked by an admin get a badge.", "Проверенные админом объявления имеют значок."],
    "Rasm, sharh va reyting": ["Photos, reviews and ratings", "Фото, отзывы и рейтинг"], "Uy egasi rasm yuklaydi, talabalar baho qoldiradi.": ["Landlords upload photos, students leave ratings.", "Хозяин загружает фото, студенты ставят оценки."],
    "Jonli chat": ["Live chat", "Живой чат"], "Uy egasi bilan real vaqtda yozishing.": ["Message the landlord in real time.", "Пишите хозяину в реальном времени."],
    "Xarajat hisobi": ["Cost splitter", "Расчёт расходов"], "Umumiy ijara": ["Total rent", "Общая аренда"], "Necha kishi": ["People", "Сколько человек"],
    "Qanday ishlaydi": ["How it works", "Как это работает"], "3 qadamda mos uy": ["A home in 3 steps", "Жильё за 3 шага"], "Ro'yxatdan o'ting": ["Sign up", "Зарегистрируйтесь"], "Talaba yoki uy egasi rolini tanlang.": ["Choose student or landlord.", "Выберите роль: студент или хозяин."], "Testni yeching": ["Take the test", "Пройдите тест"], "Odatlaringizni belgilang, mos odamlarni ko'ring.": ["Mark your habits and see your matches.", "Укажите привычки и смотрите совпадения."], "Yozing va kelishing": ["Chat and agree", "Напишите и договоритесь"], "Chatda uy egasi yoki xonadosh bilan bog'laning.": ["Contact a landlord or roommate in chat.", "Свяжитесь с хозяином или соседом в чате."],
    "Ko'p so'raladigan savollar": ["Frequently asked questions", "Частые вопросы"],
    "Mos xonadoshingiz sizni kutmoqda": ["Your roommate is waiting", "Ваш сосед уже ждёт"], "Hozir boshlash": ["Start now", "Начать сейчас"],
    "Talabalar uchun xonadosh va uy-joy platformasi.": ["Roommate and housing platform for students.", "Платформа поиска жилья и соседей для студентов."],
    "E'lonlar": ["Listings", "Объявления"], "Hozir mavjud uylar": ["Available now", "Доступное жильё"], "Tasdiqlangan": ["Verified", "Проверено"], "Bog'lanish": ["Contact", "Связаться"],
    "Tezkor qidiruv": ["Quick search", "Быстрый поиск"], "Qidirish": ["Search", "Найти"]
  };
  const RX = [[/Universitetgacha (\d+) daqiqa/, ["$1 min to university", "$1 мин до университета"]], [/(\d+) xonadosh kerak/, ["Roommates needed: $1", "Нужно соседей: $1"]], [/(\d+) xonali/, ["$1 rooms", "$1 комн."]], [/1 kishiga:/, ["Per person:", "С человека:"]]];
  const orig = new WeakMap();
  let lang = "uz", applying = false;
  try { lang = localStorage.getItem("cl_lang") || "uz"; } catch (e) {}

  function apply(root) {
    if (applying) return;
    applying = true;
    try {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        if (!orig.has(n)) orig.set(n, n.nodeValue);
        let s = orig.get(n);
        if (lang !== "uz") {
          const i = lang === "en" ? 0 : 1, key = s.trim().replace(/[‘’ʻʼ]/g, "'");
          if (key in D) s = s.replace(s.trim(), D[key][i]);
          else RX.forEach(r => { s = s.replace(r[0], r[1][i]); });
        }
        if (n.nodeValue !== s) n.nodeValue = s;
      }
    } finally {
      applying = false;
    }
  }

  const roots = [$("#hd"), home, $("footer")];
  const all = () => { document.documentElement.lang = lang; roots.forEach(apply); };

  $(".ra").insertAdjacentHTML("afterbegin", '<select id="lang" aria-label="Til"><option value="uz">UZ</option><option value="ru">RU</option><option value="en">EN</option></select>');
  $("#lang").value = lang;
  $("#lang").onchange = e => { lang = e.target.value; try { localStorage.setItem("cl_lang", lang); } catch (x) {} all(); };

  const mo = new MutationObserver(ms => {
    if (applying) return;
    ms.forEach(m => m.addedNodes.forEach(x => {
      if (x.nodeType === 1) apply(x);
      else if (x.nodeType === 3 && x.parentNode) apply(x.parentNode);
    }));
  });
  roots.forEach(r => mo.observe(r, { childList: true, subtree: true }));
  all();
})();

/* ===== Kabinetlar: yon menyu, "Umumiy" sahifa, admin grafiklari ===== */
(function () {
  const { $, $$, esc, fm } = U;
  const icons = { umumiy: "🏠", uylar: "🗺️", test: "🧩", xabar: "💬", profil: "👤", checklist: "✅", elonlar: "🏘️", yangi: "➕", stat: "📊", users: "👥", listings: "🏘️", reviews: "⭐", logs: "🕘" };
  document.head.insertAdjacentHTML("beforeend", "<style>" + Object.entries(icons).map(([k, v]) => '.dash .tab[data-tab="' + k + '"]::before{content:"' + v + '";margin-right:10px}').join("") +
    ".dash:not([hidden]){display:grid;grid-template-columns:230px minmax(0,1fr);gap:0 24px;max-width:1340px;align-content:start;padding-top:32px}.dash .hello{grid-column:1/-1}" +
    ".dash .tabs{grid-column:1;grid-row:2;flex-direction:column;flex-wrap:nowrap;align-items:stretch;align-self:start;position:sticky;top:88px;background:var(--sf);border:1px solid var(--bd);border-radius:var(--r);padding:12px;box-shadow:var(--sh)}" +
    ".dash [data-panel]{grid-column:2;grid-row:2;min-width:0}.dash .tab{text-align:left;border-color:transparent}.dash [data-panel]>.g3:first-child{margin-top:0}" +
    ".ov{display:flex;flex-direction:column;gap:18px}.ov .g3{margin:0}.ov-msg .thr:nth-child(n+4){display:none}.meter{height:10px;border-radius:9px;background:var(--bd);overflow:hidden;margin:8px 0}.meter i{display:block;height:100%;background:var(--ac)}" +
    ".bar-r{display:grid;grid-template-columns:130px 1fr 32px;gap:10px;align-items:center;font-size:14px}.bar-r .meter{margin:4px 0}" +
    "@media(max-width:1100px){.dash .split{grid-template-columns:1fr}.dash .map{position:static;height:380px}}" +
    "@media(max-width:860px){.dash:not([hidden]){grid-template-columns:minmax(0,1fr);padding-bottom:100px}.dash .tabs{position:fixed;top:auto;bottom:0;left:0;right:0;z-index:900;flex-direction:row;overflow-x:auto;margin:0;border-radius:18px 18px 0 0;padding:8px}.dash .tab{flex:1 0 auto;font-size:12px;padding:0 12px}.dash [data-panel]{grid-column:1}#toast{bottom:90px}}</style>");
  ["student", "landlord", "admin"].forEach(r => $("#view-" + r).classList.add("dash"));

  const stats = list => '<div class="g3">' + list.map(s => '<div class="card"><div class="mu sm">' + s[1] + '</div><span class="pct">' + s[0] + "</span></div>").join("") + "</div>";
  const go = (tab, text, cls) => '<button type="button" class="btn ' + (cls || "") + '" data-go="' + tab + '">' + text + "</button>";
  const count = async (t, col, val) => { let q = sb.from(t).select("*", { count: "exact", head: true }); if (col) q = q.eq(col, val); const r = await q; if (r.error) throw r.error; return r.count; };
  const messages = '<div class="card"><b>So‘nggi xabarlar</b><div class="list ov-msg"></div></div>';

  function overview(role, obj, build) {
    const view = $("#view-" + role), init = obj.init, tabs = $(".tabs", view);
    tabs.insertAdjacentHTML("afterbegin", '<button class="tab" data-tab="umumiy" type="button">Umumiy</button>');
    tabs.insertAdjacentHTML("afterend", '<div data-panel="umumiy"></div>');
    const box = $('[data-panel="umumiy"]', view);
    let me;
    const draw = async () => {
      box.innerHTML = U.skeleton(2);
      box.innerHTML = '<div class="ov">' + await build(me) + "</div>";
      $$("[data-go]", box).forEach(b => { b.onclick = () => $('[data-tab="' + b.dataset.go + '"]', view).click(); });
      await Chat.inbox($(".ov-msg", box));
    };
    $('[data-tab="umumiy"]', view).addEventListener("click", draw);
    obj.init = async user => { me = user; await init(user); await draw(); };
  }

  overview("student", window.Student, async me => {
    const [all, fav, msg, last] = await Promise.all([
      count("cl_listings"),
      count("cl_favs", "user_id", me.id),
      count("cl_msgs", "receiver", me.id),
      Chat.q(sb.from("cl_listings").select("*, p:profiles!owner(blocked), cl_reviews(rating)").order("created_at", { ascending: false }).limit(3))
    ]);
    const pct = Math.round([me.full_name, me.phone, me.quiz].filter(Boolean).length / 3 * 100);
    return '<div class="card"><b>Profilingiz ' + pct + '% to‘ldirilgan</b><div class="meter"><i style="width:' + pct + '%"></i></div><div class="row">' + go("uylar", "Uy qidirish") + go("test", me.quiz ? "Mos xonadoshlar" : "Testni yechish", "o") + (me.phone ? "" : go("profil", "Telefon qo‘shish", "o")) + "</div></div>" +
      stats([[all, "Jami e’lonlar"], [fav, "Saqlanganlar"], [msg, "Kelgan xabarlar"]]) +
      "<b>Yangi e’lonlar</b>" + (last.filter(l => !l.p.blocked).map((l, i) => Chat.card(l, i, go("uylar", "Ko‘rish", "sm"))).join("") || Chat.empty("Hali e’lon yo‘q")) + messages;
  });

  overview("landlord", window.Landlord, async me => {
    const [rows, msg] = await Promise.all([
      Chat.q(sb.from("cl_listings").select("verified, cl_reviews(rating)").eq("owner", me.id)),
      count("cl_msgs", "receiver", me.id)
    ]);
    const rv = rows.flatMap(l => l.cl_reviews), wait = rows.filter(l => !l.verified).length;
    return '<div class="card"><b>' + (wait ? wait + " ta e’lon admin tasdig‘ini kutmoqda" : rows.length ? "Barcha e’lonlaringiz tasdiqlangan" : "Birinchi e’loningizni joylang") + '</b><div class="row">' + go("yangi", "Yangi e’lon") + go("elonlar", "E’lonlarim", "o") + "</div></div>" +
      stats([[rows.length, "E’lonlar"], [rv.length ? "★ " + (rv.reduce((a, r) => a + r.rating, 0) / rv.length).toFixed(1) : "—", "O‘rtacha baho"], [msg, "Kelgan xabarlar"]]) + messages;
  });

  const st = $("#a-stats");
  st.insertAdjacentHTML("beforebegin", '<div id="a-pend" class="list"></div>');
  st.insertAdjacentHTML("afterend", '<div id="a-chart" class="g3"></div>');
  const chart = (title, data) => {
    const max = Math.max(1, ...data.map(d => d[1]));
    return '<div class="card"><b>' + title + "</b>" + data.map(d => '<div class="bar-r"><span>' + esc(d[0]) + '</span><div class="meter"><i style="width:' + d[1] / max * 100 + '%"></i></div><b>' + d[1] + "</b></div>").join("") + "</div>";
  };
  new MutationObserver(async () => {
    const [us, ls] = await Promise.all([
      Chat.q(sb.from("profiles").select("role")),
      Chat.q(sb.from("cl_listings").select("id,title,district,price,verified"))
    ]);
    $("#a-pend").innerHTML = ls.filter(l => !l.verified).slice(0, 5).map(l => '<div class="card row"><b>' + esc(l.title) + '</b><span class="mu sm">' + esc(l.district) + " · " + fm(l.price) + '</span><button type="button" class="btn sm" data-a="ver" data-id="' + l.id + '">Tasdiqlash</button></div>').join("");
    $("#a-chart").innerHTML = chart("Foydalanuvchilar", [["Talaba", "student"], ["Uy egasi", "landlord"], ["Admin", "admin"]].map(r => [r[0], us.filter(u => u.role === r[1]).length])) +
      chart("E’lonlar tumanlar bo‘yicha", Object.keys(U.TM).map(d => [d, ls.filter(l => l.district === d).length]).filter(d => d[1]));
  }).observe(st, { childList: true });
})();

/* ===== Xonadoshlar va Kvartiralar sahifalarini yuklash ===== */
window.loadRoommates = async function () {
  const box = document.getElementById("rm-list");
  if (!box) return;
  box.innerHTML = U.skeleton(3);

  const qInp = document.getElementById("rm-q");
  const sortSel = document.getElementById("rm-sort");
  const cntEl = document.getElementById("rm-cnt");

  try {
    const { data, error } = await sb
      .from("profiles")
      .select("id, full_name, quiz, verified, avatar_url, university, faculty, course, bio")
      .eq("role", "student")
      .eq("blocked", false)
      .limit(40);
    if (error) throw error;

    const me = window.App ? window.App.me : null;
    const myQuiz = me && Array.isArray(me.quiz) ? me.quiz : null;

    const items = (data || [])
      .filter(u => !me || u.id !== me.id)
      .map(u => {
        const hasQuiz = myQuiz && Array.isArray(u.quiz) && myQuiz.length === u.quiz.length;
        const pct = hasQuiz ? U.compat(myQuiz, u.quiz) : null;
        const summary = Array.isArray(u.quiz)
          ? u.quiz.slice(0, 2).map((ans, idx) => U.Q[idx] && U.Q[idx][1] && U.Q[idx][1][ans]).filter(Boolean).join(" · ")
          : "";
        const uniText = [u.university, u.course ? u.course + "-kurs" : ""].filter(Boolean).join(" · ");
        return Object.assign({}, u, { pct, summary, uniText });
      });

    const renderList = () => {
      const q = qInp ? qInp.value.trim().toLowerCase() : "";
      const mode = sortSel ? sortSel.value : "pct";

      const filtered = items
        .filter(u => !q || [u.full_name, u.university, u.faculty, u.bio, u.summary].join(" ").toLowerCase().includes(q))
        .sort((a, b) => {
          if (mode === "verified") return (b.verified ? 1 : 0) - (a.verified ? 1 : 0) || ((b.pct ?? -1) - (a.pct ?? -1));
          if (mode === "name") return String(a.full_name || "").localeCompare(String(b.full_name || ""));
          return ((b.pct ?? -1) - (a.pct ?? -1)) || ((b.verified ? 1 : 0) - (a.verified ? 1 : 0));
        });

      if (cntEl) cntEl.textContent = filtered.length + " ta talaba topildi";
      if (!filtered.length) {
        box.innerHTML = Chat.empty("Mos talaba topilmadi", "Qidiruv so‘zini o‘zgartirib ko‘ring.");
        return;
      }

      box.innerHTML = filtered.map(u => {
        const pctHtml = u.pct !== null ? '<span class="pct">' + u.pct + "%</span>" : "";
        const badgeHtml = u.verified ? ' <span class="tag ok" style="font-size:11px;padding:2px 6px;">✓ Tasdiqlangan</span>' : "";
        const metaHtml = u.uniText ? '<div class="mu sm">' + U.esc(u.uniText) + "</div>" : '<div class="mu sm">Talaba</div>';
        const habHtml = u.summary ? '<div class="mu sm" style="margin:6px 0;">' + U.esc(u.summary) + "</div>" : "";
        const bioHtml = u.bio ? '<p class="mu sm" style="margin:4px 0 8px;">' + U.esc(u.bio) + "</p>" : "";
        const actions = '<div class="row" style="gap:8px;margin-top:6px;">' +
          '<button type="button" class="btn sm" data-rm-chat="' + U.esc(u.id) + '" data-rm-name="' + U.esc(u.full_name || "Talaba") + '">Yozish</button>' +
          '<button type="button" class="report-btn" data-rm-rep="' + U.esc(u.id) + '">Shikoyat</button>' +
          "</div>";

        return '<div class="card fl" style="align-items:flex-start;">' +
          '<div class="av" style="overflow:hidden;flex:none;">' + (u.avatar_url ? '<img src="' + U.esc(u.avatar_url) + '" style="width:100%;height:100%;object-fit:cover;" alt="">' : U.esc((u.full_name || "?")[0])) + "</div>" +
          '<div style="flex:1;min-width:0;">' +
          "<b>" + U.esc(u.full_name) + badgeHtml + "</b>" +
          metaHtml + habHtml + bioHtml + actions + "</div>" +
          pctHtml + "</div>";
      }).join("");

      box.querySelectorAll("[data-rm-chat]").forEach(btn => {
        btn.onclick = () => {
          if (!window.App || !window.App.me) { location.hash = "#kirish"; return; }
          Chat.open(btn.dataset.rmChat, btn.dataset.rmName);
        };
      });

      box.querySelectorAll("[data-rm-rep]").forEach(btn => {
        btn.onclick = () => {
          if (!window.App || !window.App.me) { location.hash = "#kirish"; return; }
          Chat.report("user", btn.dataset.rmRep);
        };
      });
    };

    if (qInp) qInp.oninput = renderList;
    if (sortSel) sortSel.onchange = renderList;
    renderList();
  } catch (e) {
    box.innerHTML = Chat.empty("Xatolik", e.message);
  }
};

window.loadListings = async function () {
  const box = document.getElementById("ls-list");
  if (!box) return;
  box.innerHTML = U.skeleton(3);

  const dSel = document.getElementById("ls-d");
  const pInp = document.getElementById("ls-p");
  const rSel = document.getElementById("ls-r");
  const sSel = document.getElementById("ls-s");
  const qInp = document.getElementById("ls-q");
  const cntEl = document.getElementById("ls-cnt");

  if (dSel && !dSel.options.length) U.fillDistricts(dSel, true);
  if (window.HOME_FILTER) {
    if (dSel && window.HOME_FILTER.district) dSel.value = window.HOME_FILTER.district;
    if (pInp && window.HOME_FILTER.maxPrice) pInp.value = window.HOME_FILTER.maxPrice;
    window.HOME_FILTER = null;
  }

  try {
    const { data, error } = await sb
      .from("cl_listings")
      .select("*, p:profiles!owner(full_name, phone, blocked), cl_reviews(rating)")
      .eq("verified", true);
    if (error) throw error;

    const allVerified = (data || []).filter(x => !x.p || !x.p.blocked);

    const renderFiltered = () => {
      const d = dSel ? dSel.value : "";
      const maxP = pInp ? (+pInp.value || 0) : 0;
      const rooms = rSel ? (+rSel.value || 0) : 0;
      const seats = sSel ? (+sSel.value || 0) : 0;
      const q = qInp ? qInp.value.trim().toLowerCase() : "";

      const rows = allVerified.filter(l =>
        (!d || l.district === d) &&
        (!maxP || Number(l.price) <= maxP) &&
        (!rooms || (rooms === 4 ? (l.rooms || 1) >= 4 : (l.rooms || 1) === rooms)) &&
        (!seats || (seats === 3 ? (l.seats || 1) >= 3 : (l.seats || 1) === seats)) &&
        (!q || [l.title, l.district, l.amenities].join(" ").toLowerCase().includes(q))
      );

      if (cntEl) cntEl.textContent = rows.length + " ta e’lon topildi";
      if (!rows.length) {
        box.innerHTML = Chat.empty("E'lon topilmadi", "Boshqa filtr yoki tumanni tanlab ko‘ring.");
        return;
      }
      box.innerHTML = rows.map((l, i) => Chat.card(l, i, '<button type="button" class="btn sm" data-ls-open="' + l.id + '">Batafsil</button>')).join("");
      box.querySelectorAll("[data-ls-open]").forEach(btn => {
        btn.onclick = () => window.openListingDetail && window.openListingDetail(+btn.dataset.lsOpen, allVerified);
      });
    };

    [dSel, pInp, rSel, sSel, qInp].forEach(el => {
      if (el) el.oninput = renderFiltered;
    });
    renderFiltered();
  } catch (e) {
    box.innerHTML = Chat.empty("Xatolik", e.message);
  }
};
