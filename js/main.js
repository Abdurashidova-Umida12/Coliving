/* Sayt boshqaruvi: sahifalar almashishi (#bosh, #kirish, #royxat, #kabinet...) va ishga tushirish. */
(function () {
  const { $,$$, esc, fm, toast, TM } = U;

  const VIEWS = ["home", "login", "register", "forgot", "reset", "student", "landlord", "admin", "roommates", "listings"];
  const App = { me: null };
  window.App = App;

  function showView(v, nav) {
    VIEWS.forEach(x => {
      const el = $("#view-" + x); if (el) el.hidden = x !== v; }); $$("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === nav));
    window.scrollTo(0, 0);
  }

  const ROLE = { student: "Talaba", landlord: "Uy egasi", admin: "Admin" };
  function authBox() {
    const b = $("#authbox"), me = App.me;
    if (!b) return;
    if (me) {
      b.innerHTML = '<span class="mu sm">' + esc(me.full_name) + " · " + (ROLE[me.role] || "") + '</span><button class="btn o sm" id="lo" type="button">Chiqish</button>';
      $("#lo").onclick = async () => {
        await Auth.signOut();
        App.me = null;
        authBox();
        location.hash = "bosh";
        route();
        toast("Tizimdan chiqdingiz");
      };
    } else {
      b.innerHTML = '<a class="btn o sm" href="#kirish">Kirish</a><a class="btn sm" href="#royxat">Ro‘yxatdan o‘tish</a>';
    }
  }
  App.authBox = authBox;

  App.afterLogin = function () {
    App.me = Auth.me;
    authBox();
    toast("Xush kelibsiz, " + (App.me.full_name || "").split(" ")[0] + "!");
    if (location.hash === "#kabinet") route();
    else location.hash = "kabinet";
  };

  async function route() {
    const h = location.hash.slice(1), me = App.me;

    if (h === "roommates") {
      showView("roommates", "roommates");
      if (window.loadRoommates) window.loadRoommates();
      return;
    }
    if (h === "listings") {
      showView("listings", "listings");
      if (window.loadListings) window.loadListings();
      return;
    }

    if (h === "kabinet") {
      if (!me) { location.hash = "kirish"; return; }
      const pick = {
        student: ["student", window.Student],
        landlord: ["landlord", window.Landlord],
        admin: ["admin", window.Admin]
      }[me.role] || ["student", window.Student];
      showView(pick[0], "kabinet");
      try { await pick[1].init(me); } catch (e) { console.error(e); toast("Kabinetni yuklashda xatolik: " + e.message); }
    } else if (h === "kirish") {
      if (me) { location.hash = "kabinet"; return; }
      showView("login", "kirish");
    } else if (h === "royxat") {
      if (me) { location.hash = "kabinet"; return; }
      showView("register", "kirish");
    } else if (h === "parol-tiklash") {
      showView("forgot", "kirish");
    } else if (h === "yangi-parol") {
      showView("reset", "kirish");
    } else {
      showView("home", "bosh");
    }
  }

 function theme() {
    document.documentElement.dataset.theme = "light";
    try { localStorage.removeItem("cl_theme"); } catch (e) {}
  }

  function calc() {
    const rentEl = $("#cs"), utilEl = $("#cu"), cntEl = $("#cn"), resEl = $("#cr");
    if (!rentEl || !cntEl || !resEl) return;
    const update = () => {
      const rent = Math.max(0, +rentEl.value || 0);
      const util = utilEl ? Math.max(0, +utilEl.value || 0) : 0;
      const n = Math.max(1, +cntEl.value || 1);
      const total = rent + util;
      resEl.textContent = total > 0
        ? "1 kishiga: " + fm(Math.round(total / n)) + " (Jami: " + fm(total) + ")"
        : "";
    };
    [rentEl, utilEl, cntEl].forEach(el => {
      if (el) el.addEventListener("input", update);
    });
    update();
  }

  function quickSearch() {
    const sel = $("#hq-district");
    const maxInput = $("#hq-max");
    const form = $("#hq-form");
    if (sel) U.fillDistricts(sel, true);
    if (!form) return;
    form.onsubmit = e => {
      e.preventDefault();
      window.HOME_FILTER = {
        district: sel ? sel.value : "",
        maxPrice: maxInput ? (+maxInput.value || 0) : 0
      };
      location.hash = "listings";
      route();
    };
  }

  async function boot() {
    document.documentElement.classList.add("js");
    theme();
    calc();
    quickSearch();
    U.ripple();
    U.reveal();

    const chips = Object.keys(TM).map(d => "<span>" + esc(d) + "</span>").join("");
    const marq = $("#marq");
    if (marq) marq.innerHTML = chips + chips + chips + chips;

    const hd = $("#hd");
    if (hd) {
      const sc = () => hd.classList.toggle("sc", window.scrollY > 8);
      window.addEventListener("scroll", sc, { passive: true });
      sc();
    }

    if (!window.CONFIGURED || !window.sb) {
      const b = $("#banner");
      if (b) {
        b.hidden = false;
        b.textContent = window.SB_MSG || "Supabase sozlanmagan.";
      }
    } else {
      try { await Auth.load(); } catch (e) { console.error(e); }
      App.me = Auth.me;
      if (Auth.blocked) toast("Akkauntingiz bloklangan. Admin bilan bog‘laning.");
      sb.auth.onAuthStateChange(function (ev) {
        if (ev === "PASSWORD_RECOVERY") setTimeout(function () { location.hash = "yangi-parol"; }, 0);
        else if (ev === "SIGNED_OUT" && App.me) setTimeout(function () {
          App.me = null;
          authBox();
          if (location.hash === "#kabinet") location.hash = "kirish";
        }, 0);
      });
    }

    Auth.init();
    authBox();
    window.addEventListener("hashchange", route);
    route();
  }

  boot();
})();