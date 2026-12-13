/* Talaba kabineti va umumiy e'lon tafsilotlari */
(function () {
  const { $, $$, esc, toast } = U;
  let me, all = [], favs = new Set(), map, layer;

  async function load() {
    $("#s-list").innerHTML = U.skeleton(3);
    const [l, f] = await Promise.all([
      Chat.q(sb.from("cl_listings").select("*, p:profiles!owner(full_name,phone,blocked), cl_reviews(rating)").eq("status", "active")),
      Chat.q(sb.from("cl_favs").select("listing").eq("user_id", me.id))
    ]);
    all = l.filter(x => !x.p || !x.p.blocked);
    favs = new Set(f.map(x => x.listing));
    draw();
  }

  function draw() {
    const d = $("#s-d").value;
    const p = +$("#s-p").value;
    const s = +$("#s-s").value;
    const r = $("#s-r") ? +$("#s-r").value : 0;
    const k = $("#s-o").value === "u" ? "minutes" : "price";

    const rows = all.filter(l =>
      (!d || l.district === d) &&
      (!p || l.price <= p) &&
      (!s || l.seats === s) &&
      (!r || (r === 4 ? (l.rooms || 1) >= 4 : (l.rooms || 1) === r)) &&
      (!$("#s-f").checked || favs.has(l.id))
    ).sort((a, b) => a[k] - b[k]);

    $("#s-cnt").textContent = rows.length + " ta e’lon topildi";
    $("#s-list").innerHTML = rows.map((l, i) => Chat.card(l, i,
      '<button type="button" class="btn sm" data-open="' + l.id + '">Batafsil</button>' +
      '<button type="button" class="ico fav' + (favs.has(l.id) ? " on" : "") + '" data-fav="' + l.id + '" aria-label="Saqlash">' + U.IC.heart + "</button>"
    )).join("") || Chat.empty("E’lon topilmadi", "Filtrlarni o‘zgartirib ko‘ring.");

    $$("[data-open]", $("#s-list")).forEach(b => { b.onclick = () => detail(+b.dataset.open, all); });
    $$("[data-fav]", $("#s-list")).forEach(b => {
      b.onclick = async () => {
        const id = +b.dataset.fav, on = favs.has(id);
        await Chat.q(on
          ? sb.from("cl_favs").delete().eq("user_id", me.id).eq("listing", id)
          : sb.from("cl_favs").insert({ user_id: me.id, listing: id }));
        on ? favs.delete(id) : favs.add(id);
        draw();
      };
    });

    if (!layer) return;
    layer.clearLayers();
    rows.forEach(l => {
      const c = U.TM[l.district];
      if (!c) return;
      L.circleMarker([c[0] + (l.id % 7 - 3) * 0.0015, c[1] + (l.id % 5 - 2) * 0.002], { radius: 10, color: "#0F766E", fillOpacity: 0.7 })
        .bindTooltip(esc(l.title) + " · " + U.fm(l.price))
        .on("click", () => detail(l.id, all))
        .addTo(layer);
    });
  }

  async function detail(id, sourceList) {
    const pool = sourceList || all;
    const l = pool.find(x => x.id === id);
    if (!l) return;

    const rv = await Chat.q(sb.from("cl_reviews").select("*, p:profiles!author(full_name)").eq("listing", id).order("created_at", { ascending: false }));
    const img = u => '<img class="gm" src="' + esc(u) + '" alt="">';
    const perPerson = Math.round(l.price / (l.seats || 1));
    const currentUser = (window.App && window.App.me) || me;

    const d = Chat.dialog(
      "<h2>" + esc(l.title) + "</h2>" +
      (l.images && l.images.length
        ? '<div class="gal"><div id="gm">' + img(l.images[0]) + '</div><div class="th">' +
          l.images.map(u => '<button type="button" class="tb"><img src="' + esc(u) + '" alt=""></button>').join("") + "</div></div>"
        : "") +
      "<div style='margin:10px 0;'><b style='font-size:20px;'>" + U.fm(l.price) + " / umumiy</b>" +
      "<div class='pct' style='font-size:16px;'>1 kishiga: " + U.fm(perPerson) + "</div></div>" +
      "<div style='margin-bottom:8px;'><span class='tag'>" + (l.rooms || 1) + " xonali</span> <span class='tag'>" + l.seats + " ta bo'sh o'rin</span>" +
      (l.verified ? " <span class='tag ok'>Tasdiqlangan</span>" : "") + "</div>" +
      "<div class='mu'>" + esc(l.district) + " · Universitetgacha " + l.minutes + " daqiqa</div>" +
      "<div class='mu sm' style='margin:6px 0 10px;'>Qulayliklar: " + esc(l.amenities || "Ko'rsatilmagan") + "</div>" +
      "<div id='dlg-map' style='height:180px;border-radius:16px;border:1px solid var(--bd);margin:10px 0;overflow:hidden;'></div>" +
      (currentUser ? "<button type='button' class='report-btn' id='rep-btn'>Shikoyat qilish</button>" : "") +
      (currentUser && currentUser.role === "student"
        ? "<div id='squad-box' style='margin:15px 0; padding:15px; background:var(--bg2); border-radius:15px; border:1px solid var(--bd);'></div>"
        : "") +
      '<div class="own"><div class="av">' + esc(((l.p && l.p.full_name) || "?")[0]) + "</div><div><b>" + esc((l.p && l.p.full_name) || "Uy egasi") + '</b><div class="sm">' + esc((l.p && l.p.phone) || "") + '</div></div></div>' +
      '<button type="button" class="btn" id="wr">Uy egasiga yozish</button>' +
      rv.map(r => '<div class="rv"><b>' + esc((r.p && r.p.full_name) || "Talaba") + '</b> <span class="star">★ ' + r.rating + "</span><div>" + esc(r.body) + "</div></div>").join("") +
      (currentUser
        ? '<form class="fcol" style="margin-top:14px;"><label>Bahoyingiz<select name="r"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></label><label>Sharh<input name="b" maxlength="500"></label><button class="btn o">Sharh qoldirish</button></form>'
        : '<p class="mu sm" style="margin-top:12px;">Sharh qoldirish va jamoa tuzish uchun <a href="#kirish">tizimga kiring</a>.</p>')
    );

    d.dataset.listingId = String(id);

    $$(".tb", d).forEach((b, i) => {
      b.onclick = () => { $("#gm", d).innerHTML = img(l.images[i]); };
    });

    /* Modal ichidagi mini xarita */
    const dMapEl = $("#dlg-map", d);
    const coords = U.TM[l.district];
    if (dMapEl && window.L && coords) {
      setTimeout(() => {
        const m = L.map(dMapEl, { zoomControl: false, attributionControl: false }).setView(coords, 13);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(m);
        L.circleMarker(coords, { radius: 10, color: "#0F766E", fillOpacity: 0.75 }).addTo(m);
      }, 60);
    } else if (dMapEl) {
      dMapEl.style.display = "none";
    }

    $("#wr", d).onclick = () => {
      if (!currentUser) { d.close(); location.hash = "kirish"; return; }
      Chat.open(l.owner, (l.p && l.p.full_name) || "Uy egasi");
    };

    const repBtn = $("#rep-btn", d);
    if (repBtn) repBtn.onclick = () => Chat.report("listing", id);

    if (currentUser && currentUser.role === "student") {
      await renderSquad(id, l.seats || 1, currentUser);
    }

    const f = $("form", d);
    if (f) {
      f.onsubmit = async e => {
        e.preventDefault();
        await Chat.q(sb.from("cl_reviews").upsert({
          listing: id,
          author: currentUser.id,
          rating: +f.r.value,
          body: f.b.value.trim()
        }, { onConflict: "listing,author" }));
        d.close();
        toast("Sharh saqlandi");
        if (me) load();
        if (window.loadListings && !$("#view-listings").hidden) window.loadListings();
      };
    }
  }

  window.openListingDetail = detail;

  async function matches() {
    const box = $("#s-match"), mine = me.quiz;
    if (!mine || mine.length !== U.Q.length) {
      box.innerHTML = Chat.empty("Test yechilmagan", "Iltimos, avval anketa savollariga javob bering.");
      return;
    }
   const us = await Chat.q(sb.from("profiles").select("id,full_name,quiz,verified,avatar_url,university,course").eq("role", "student").eq("blocked", false).neq("id", me.id).not("quiz", "is", null));    
    const validUsers = us.filter(u => u.quiz && u.quiz.length === U.Q.length);
    validUsers.forEach(u => { u.pct = U.compat(mine, u.quiz); });

    box.innerHTML = validUsers.sort((a, b) => b.pct - a.pct).map(u => `
      <div class="card fl">
        <div class="av" style="overflow:hidden;">${u.avatar_url ? `<img src="${U.esc(u.avatar_url)}" style="width:100%;height:100%;object-fit:cover;" alt="">` : esc((u.full_name || "?")[0])}</div>
        <div style="flex:1;">
          <b>${esc(u.full_name)} ${u.verified ? '<span class="tag ok" style="font-size:11px;padding:2px 6px;">✓ Tasdiqlangan</span>' : ""}</b>
          <div style="margin-top:6px;"><button type="button" class="btn o sm" data-u="${u.id}">Yozish</button></div>
        </div>
        <span class="pct">${u.pct}%</span>
      </div>
    `).join("") || Chat.empty("Hali mos talaba yo'q", "Boshqa talabalar testni yechishini kuting.");

    $$("[data-u]", box).forEach(b => {
      b.onclick = () => Chat.open(b.dataset.u, validUsers.find(u => u.id === b.dataset.u).full_name);
    });
  }

  function quiz() {
    const f = $("#s-quiz");
    f.innerHTML = U.Q.map((q, i) => '<fieldset class="q"><legend>' + q[0] + "</legend>" +
      q[1].map((o, j) => '<label class="opt"><input type="radio" required name="q' + i + '" value="' + j + '"' + (me.quiz && me.quiz[i] === j ? " checked" : "") + "><span>" + o + "</span></label>").join("") +
      "</fieldset>").join("") + '<button class="btn">Saqlash va natijani ko‘rish</button>';
    f.onsubmit = async e => {
      e.preventDefault();
      const quizAns = U.Q.map((q, i) => +f.elements["q" + i].value);
      await Chat.q(sb.from("profiles").update({ quiz: quizAns }).eq("id", me.id));
      me.quiz = quizAns;
      toast("Javoblar saqlandi");
      matches();
    };
  }

  async function renderSquad(listingId, seatsCount, userObj) {
    const box = $("#squad-box");
    const actor = userObj || me;
    if (!box || !actor) return;

    const mySquads = await Chat.q(sb.from("cl_squads").select("*").eq("owner", actor.id).eq("listing", listingId));
    const squad = mySquads[0];

    if (!squad) {
      box.innerHTML = `<div class="fcol">
        <b>Bu uyni birgalikda ijaraga olmoqchimisiz?</b>
        <p class="mu sm" style="margin:0;">Jamoa tuzib, boshqa talabalar bilan birga ijaraga oling.</p>
        <button type="button" class="btn sm" id="create-squad">Jamoa tuzish</button></div>`;
      $("#create-squad").onclick = async () => {
        const sq = await Chat.q(sb.from("cl_squads").insert({ name: "Yangi jamoa", owner: actor.id, listing: listingId }).select().single());
        await Chat.q(sb.from("cl_squad_members").insert({ squad_id: sq.id, user_id: actor.id, status: "accepted" }));
        toast("Jamoa tuzildi!");
        renderSquad(listingId, seatsCount, actor);
      };
    } else {
      const members = await Chat.q(sb.from("cl_squad_members").select("*, profiles(full_name,avatar_url)").eq("squad_id", squad.id));
      const others = await Chat.q(sb.from("profiles").select("id,full_name,avatar_url").eq("role", "student").neq("id", actor.id).not("quiz", "is", null).limit(4));

      const acceptedCount = members.filter(m => m.status === "accepted").length;
      if (seatsCount && acceptedCount >= seatsCount) {
        await Chat.q(sb.from("cl_listings").update({ status: "rented" }).eq("id", listingId));
      }

      box.innerHTML = `<div class="fcol">
        <b style="color:var(--ac);">Sizning jamoangiz (${acceptedCount}/${seatsCount || 1})</b>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${members.map(m => `<div class="squad-member">
            <div class="av" style="width:32px;height:32px;overflow:hidden;">${m.profiles && m.profiles.avatar_url ? `<img src="${U.esc(m.profiles.avatar_url)}" style="width:100%;height:100%;object-fit:cover;" alt="">` : esc(((m.profiles && m.profiles.full_name) || "?")[0])}</div>
            <div><b>${esc((m.profiles && m.profiles.full_name) || "Talaba")}</b></div>
            ${m.user_id === actor.id ? '<span class="tag" style="margin-left:auto;">Siz</span>' : `<span class="tag" style="margin-left:auto;">${m.status === "accepted" ? "Qo'shilgan" : "Kutilmoqda"}</span>`}
          </div>`).join("")}
        </div>
        <div style="margin-top:10px; border-top:1px solid var(--bd); padding-top:10px;">
          <p class="mu sm" style="margin-bottom:8px;">Boshqa talabani taklif qilish:</p>
          <div class="row">
            ${others.filter(o => !members.find(m => m.user_id === o.id)).map(o =>
              `<button type="button" class="btn o sm" onclick="inviteSquad(${squad.id}, '${o.id}', '${esc(o.full_name)}')">+ ${esc(o.full_name.split(" ")[0])}</button>`
            ).join("") || '<span class="mu sm">Barcha mos talabalar taklif qilingan</span>'}
          </div>
        </div>
        ${squad.owner === actor.id ? `<button type="button" class="btn dg sm" id="del-squad" style="margin-top:10px;">Jamoani tarqatish</button>` : ""}
      </div>`;

      if (squad.owner === actor.id) {
        $("#del-squad").onclick = async () => {
          if (!confirm("Jamoani tarqatmoqchimisiz?")) return;
          await Chat.q(sb.from("cl_squads").delete().eq("id", squad.id));
          toast("Jamoa tarqatildi");
          renderSquad(listingId, seatsCount, actor);
        };
      }
    }
  }

  window.inviteSquad = async (squadId, userId, name) => {
    try {
      await Chat.q(sb.from("cl_squad_members").insert({ squad_id: squadId, user_id: userId, status: "pending" }));
      toast(name + " jamoaga taklif qilindi!");
      const dlg = document.querySelector("#squad-box") && document.querySelector("#squad-box").closest("dialog");
      const listingId = dlg ? +dlg.dataset.listingId : 0;
      if (listingId) renderSquad(listingId);
    } catch (e) { toast("Xatolik: " + e.message); }
  };

  window.Student = {
    init: async function (user) {
      me = user;
      $("#s-hello").textContent = "Salom, " + (me.full_name || "").split(" ")[0] + "!";
      if (!$("#s-d").options.length) U.fillDistricts($("#s-d"), true);
      ["#s-d", "#s-p", "#s-s", "#s-o", "#s-f", "#s-r"].forEach(s => {
        if ($(s)) $(s).oninput = draw;
      });
      const mb = $("#s-map");
      if (mb) mb.style.minHeight = "420px";
      if (!window.L && mb) mb.textContent = "Xarita kutubxonasi yuklanmadi. Internetni tekshiring.";

      if (!map && window.L && mb) {
        map = L.map("s-map").setView([41.0, 71.65], 10);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", referrerPolicy: "strict-origin-when-cross-origin" }).addTo(map);
        layer = L.layerGroup().addTo(map);
      }

      U.initTabs($("#view-student"), t => {
        if (t === "uylar") { load(); setTimeout(() => map && map.invalidateSize(), 100); }
        if (t === "test") { quiz(); matches(); }
        if (t === "xabar") Chat.inbox($("#s-inbox"));
        if (t === "profil") Chat.profile($("#s-prof"));
        if (t === "checklist") renderChecklist();
        if (t === "jamoa") renderMySquads();
      });
    }
  };

 function renderChecklist() {
    const box = $("#s-check");
    if (!box) return;
    const defaultItems = [
      "Ijara shartnomasi imzolandi",
      "Kommunal to'lovlar (suv, gaz, yorug'lik) kim to'lashi kelishildi",
      "Eshik qulflari tekshirildi va ishlaydi",
      "Wi-Fi va internet tezligi tekshirildi",
      "Isitish / Konditsioner ishlaydi",
      "Kir yuvish mashinasi mavjud va ishlaydi",
      "Oshxona jihozlari va gaz plitasi xavfsiz",
      "Qo'shnilar bilan tanishildi",
      "Chiqindilar qayerga tashlanishi aniqlashtirildi"
    ];

    const key = "cl_check_v2_" + me.id;
    let items = JSON.parse(localStorage.getItem(key) || "null");
    if (!Array.isArray(items) || !items.length) {
      items = defaultItems.map(t => ({ text: t, done: false }));
    }

    const doneCount = items.filter(x => x.done).length;
    const pct = Math.round((doneCount / items.length) * 100);

    box.innerHTML = `<div class="card nr fcol">
      <div class="row" style="justify-content:space-between;">
        <h2 style="margin:0;">Uy tekshirish ro'yxati</h2>
        <span class="pct" style="font-size:18px;">${doneCount}/${items.length} (${pct}%)</span>
      </div>
      <div class="meter"><i style="width:${pct}%"></i></div>
      <p class="mu sm" style="margin:0;">Uyni ko'rganingizda har bir bandni tekshirib belgilab boring.</p>
      <div id="chk-list">
        ${items.map((it, i) => `
          <div class="chk-item ${it.done ? "on" : ""}">
            <input type="checkbox" id="chk-${i}" data-i="${i}" ${it.done ? "checked" : ""}>
            <label for="chk-${i}">${esc(it.text)}</label>
          </div>
        `).join("")}
      </div>
      <form id="chk-add-form" class="crow" style="margin-top:8px;">
        <input id="chk-new" type="text" maxlength="120" placeholder="Yangi tekshiruv bandi qo‘shish...">
        <button type="submit" class="btn sm">Qo‘shish</button>
      </form>
      <div class="row">
        <button type="button" class="btn o sm" id="chk-reset">Holatni tozalash</button>
      </div>
    </div>`;

    $$("input[type=checkbox]", box).forEach(inp => {
      inp.onchange = e => {
        const idx = +e.target.dataset.i;
        items[idx].done = e.target.checked;
        localStorage.setItem(key, JSON.stringify(items));
        renderChecklist();
      };
    });

    $("#chk-add-form", box).onsubmit = e => {
      e.preventDefault();
      const val = $("#chk-new", box).value.trim();
      if (!val) return;
      items.push({ text: val, done: false });
      localStorage.setItem(key, JSON.stringify(items));
      renderChecklist();
    };

    $("#chk-reset", box).onclick = () => {
      items = defaultItems.map(t => ({ text: t, done: false }));
      localStorage.setItem(key, JSON.stringify(items));
      renderChecklist();
    };
  }
})();
async function renderMySquads() {
    const box = $("#s-squads");
    if (!box) return;
    box.innerHTML = U.skeleton(2);
    try {
      const memberships = await Chat.q(
        sb.from("cl_squad_members")
          .select("id, status, squad_id, cl_squads(id, name, owner, listing, cl_listings(id, title, district, price, seats))")
          .eq("user_id", me.id)
      );
      if (!memberships.length) {
        box.innerHTML = Chat.empty("Hali jamoangiz yo‘q", "Kvartira batafsil oynasidan «Jamoa tuzish» tugmasini bosing.");
        return;
      }

      box.innerHTML = '<div class="list nr">' + memberships.map(m => {
        const sq = m.cl_squads || {};
        const ls = sq.cl_listings || {};
        const isPending = m.status === "pending";
        return `<div class="card fcol">
          <div class="row" style="justify-content:space-between;">
            <b>${esc(sq.name || "Jamoa")} — ${esc(ls.title || "Kvartira")}</b>
            <span class="tag ${isPending ? "" : "ok"}">${isPending ? "Taklif kutilmoqda" : "A'zo"}</span>
          </div>
          <div class="mu sm">${esc(ls.district || "")} · Umumiy: ${U.fm(ls.price || 0)}</div>
          <div class="row">
            ${isPending ? `<button type="button" class="btn sm" data-sq-acc="${m.id}">Qabul qilish</button><button type="button" class="btn dg sm" data-sq-rej="${m.id}">Rad etish</button>` : ""}
            ${ls.id ? `<button type="button" class="btn o sm" data-sq-open="${ls.id}">Uyni ko‘rish</button>` : ""}
          </div>
        </div>`;
      }).join("") + "</div>";

      $$("[data-sq-acc]", box).forEach(b => {
        b.onclick = async () => {
          await Chat.q(sb.from("cl_squad_members").update({ status: "accepted" }).eq("id", +b.dataset.sqAcc));
          toast("Jamoaga qo‘shildingiz!");
          renderMySquads();
        };
      });
      $$("[data-sq-rej]", box).forEach(b => {
        b.onclick = async () => {
          await Chat.q(sb.from("cl_squad_members").delete().eq("id", +b.dataset.sqRej));
          toast("Taklif rad etildi");
          renderMySquads();
        };
      });
      $$("[data-sq-open]", box).forEach(b => {
        b.onclick = () => detail(+b.dataset.sqOpen, all);
      });
    } catch (e) {
      box.innerHTML = Chat.empty("Xatolik", e.message);
    }
  }