/* Chat va kabinetlar uchun umumiy qismlar */
(function () {
  const { $, esc, fm, toast, isPhone, busy } = U;
  const C = window.Chat = {};
  C.q = async p => { const r = await p; if (r.error) throw r.error; return r.data; };
  window.addEventListener("unhandledrejection", e => toast("Xatolik: " + ((e.reason && e.reason.message) || e.reason)));
  C.empty = (t, s) => '<div class="empty"><b>' + t + "</b>" + (s || "") + "</div>";
  C.rating = l => { const r = l.cl_reviews || []; return r.length ? "★ " + (r.reduce((a, x) => a + x.rating, 0) / r.length).toFixed(1) + " (" + r.length + ")" : "Baho yo‘q"; };

  C.card = (l, i, actions) => {
    const perPerson = Math.round(l.price / (l.seats || 1));
    return '<div class="card li" style="--i:' + i + '"><div class="ph">' + (l.images && l.images[0] ? '<img src="' + esc(l.images[0]) + '" alt="">' : esc((l.title || "?")[0])) +
      '<span class="pr">' + fm(l.price) + ' / umumiy</span></div><div style="flex:1;min-width:0;"><b>' + esc(l.title) + '</b><div class="mu sm">' + esc(l.district) + " · Universitetgacha " + l.minutes + ' daqiqa</div>' +
      '<span class="tag">' + (l.rooms || 1) + ' xonali</span> <span class="tag">' + l.seats + " ta bo'sh o'rin</span>" +
      (l.verified ? ' <span class="tag ok">Tasdiqlangan</span>' : "") +
      (l.status === "rented" ? ' <span class="tag bad">Band</span>' : ' <span class="tag ok">Bo\'sh</span>') +
      '<div class="mu sm" style="margin:8px 0;">' + esc(l.amenities) + "</div>" +
      '<div class="pct" style="font-size:18px;margin-bottom:4px;">1 kishiga: ' + fm(perPerson) + "</div>" +
      '<div class="star">' + C.rating(l) + '</div><div class="row" style="margin-top:8px;">' + actions + "</div></div></div>";
  };

  C.dialog = html => {
    const d = $("#dlg");
    if (d.onclose) d.onclose();
    d.onclose = null;
    d.innerHTML = html + '<div style="margin-top:14px;"><button class="btn o sm" type="button" data-close>Yopish</button></div>';
    $("[data-close]", d).onclick = () => d.close();
    if (!d.open) d.showModal();
    return d;
  };

  C.open = async (peer, name) => {
    const me = App.me.id;
    const d = C.dialog("<h2>" + esc(name) + ' <span class="tag ok" style="font-size:14px;padding:2px 8px;" title="Tasdiqlangan">✓</span></h2><div class="msgs"></div><form class="crow"><input maxlength="1000" placeholder="Xabar yozing" aria-label="Xabar"><button class="btn">Yuborish</button></form>');

    const box = $(".msgs", d), seen = new Set();
    const add = m => {
      if (seen.has(m.id)) return;
      seen.add(m.id);
      box.insertAdjacentHTML("beforeend", '<div class="bub' + (m.sender === me ? " me" : "") + '">' + esc(m.body) + "<small>" + new Date(m.created_at).toLocaleString("ru-RU") + "</small></div>");
      box.scrollTop = box.scrollHeight;
    };
    const ch = sb.channel("chat-" + Date.now())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "cl_msgs", filter: "receiver=eq." + me }, p => { if (p.new.sender === peer) add(p.new); })
      .subscribe();
    d.onclose = () => { sb.removeChannel(ch); };
    $("form", d).onsubmit = async e => {
      e.preventDefault();
      const i = $("input", e.target), body = i.value.trim();
      if (!body) return;
      i.value = "";
      add(await C.q(sb.from("cl_msgs").insert({ sender: me, receiver: peer, body }).select().single()));
    };
    (await C.q(sb.from("cl_msgs").select("*").or("and(sender.eq." + me + ",receiver.eq." + peer + "),and(sender.eq." + peer + ",receiver.eq." + me + ")").order("created_at"))).forEach(add);
  };

  C.inbox = async el => {
    const me = App.me.id;
    const ms = await C.q(sb.from("cl_msgs").select("*").or("sender.eq." + me + ",receiver.eq." + me).order("created_at", { ascending: false }));
    const last = new Map();
    ms.forEach(m => { const p = m.sender === me ? m.receiver : m.sender; if (!last.has(p)) last.set(p, m); });
    if (!last.size) { el.innerHTML = C.empty("Hali xabar yo‘q"); return; }

    const names = {}, avatars = {};
    (await C.q(sb.from("profiles").select("id,full_name,avatar_url").in("id", [...last.keys()]))).forEach(p => {
      names[p.id] = p.full_name;
      avatars[p.id] = p.avatar_url;
    });

    el.innerHTML = [...last].map(([p, m]) => {
      const avatarHtml = avatars[p]
        ? `<img src="${U.esc(avatars[p])}" style="width:100%;height:100%;object-fit:cover;" alt="">`
        : U.esc((names[p] || "?")[0]);
      const d = new Date(m.created_at);
      const timeStr = d.toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });
      const unreadCount = ms.filter(x => x.sender === p && x.receiver === me && !x.is_read).length;
      const unreadBadge = unreadCount > 0 ? `<span class="tag" style="background:var(--ac); color:#fff; font-size:11px; padding:2px 6px; border-radius:10px;">${unreadCount}</span>` : "";

      return `<button type="button" class="thr" data-p="${p}" style="display:flex; align-items:center; gap:12px; width:100%;">
        <div class="av" style="width:44px;height:44px;flex:none;overflow:hidden;">${avatarHtml}</div>
        <div style="text-align:left; flex:1; min-width:0;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <b>${U.esc(names[p] || "Foydalanuvchi")}</b>
            <span class="mu" style="font-size:11px;">${timeStr}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div class="mu sm" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${U.esc(m.body)}</div>
            ${unreadBadge}
          </div>
        </div>
      </button>`;
    }).join("");

    el.querySelectorAll(".thr").forEach(b => { b.onclick = () => C.open(b.dataset.p, names[b.dataset.p]); });
  };

  C.profile = el => {
    const me = App.me;
    const isVerified = me.verified;
    const isStudent = me.role === "student";

    el.innerHTML = `<div class="card nr fcol">
      <div class="row" style="align-items:center; gap:16px; margin-bottom:10px;">
        <div class="av lg" style="position:relative; overflow:hidden; cursor:pointer;" title="Rasmni o'zgartirish">
          ${me.avatar_url ? `<img src="${U.esc(me.avatar_url)}" style="width:100%;height:100%;object-fit:cover;" alt="">` : U.esc((me.full_name || "?")[0])}
          <input type="file" id="p-av" accept="image/*" style="position:absolute;inset:0;opacity:0;cursor:pointer;">
        </div>
        <div>
          <h2 style="margin:0;">${U.esc(me.full_name)}</h2>
          ${isVerified ? '<span class="tag ok">✓ Tasdiqlangan talaba</span>' : '<span class="tag">Tasdiqlanmagan</span>'}
        </div>
      </div>
      <div class="mu">${U.esc(me.email)}</div>

      <label>Ism va familiya<input name="n" maxlength="80" value="${U.esc(me.full_name)}"></label>
      <label>Telefon / Aloqa usuli<input name="p" maxlength="20" value="${U.esc(me.phone || "")}"></label>

      ${isStudent ? `
        <label>Universitet / OTM<input name="univ" maxlength="100" value="${U.esc(me.university || "")}" placeholder="Masalan: Namangan Davlat Universiteti"></label>
        <div class="row" style="gap:12px;">
          <label style="flex:1;">Fakultet<input name="fac" maxlength="80" value="${U.esc(me.faculty || "")}" placeholder="Masalan: Informatika"></label>
          <label style="flex:1;">Kurs<select name="course">
            <option value="">Tanlang</option>
            ${["1", "2", "3", "4", "Magistratura"].map(c => `<option value="${c}" ${String(me.course || "") === c ? "selected" : ""}>${c === "Magistratura" ? c : c + "-kurs"}</option>`).join("")}
          </select></label>
        </div>
      ` : ""}

      <label>O'zim haqimda (Bio)<textarea name="b" rows="3" maxlength="300" placeholder="Qisqacha o'zingiz haqingizda...">${U.esc(me.bio || "")}</textarea></label>

      ${!isVerified ? `
        <div class="card" style="background:var(--bg2); margin-top:10px; padding:16px;">
          <b>Telefon orqali tasdiqlash</b>
          <p class="sm mu" style="margin:4px 0 10px;">Telefon raqamingizga kod yuboramiz (simulyatsiya).</p>
          <button type="button" class="btn sm o" id="btn-verify">Kod olish</button>
          <div id="verify-box" hidden style="margin-top:10px;">
            <input type="text" id="v-code" placeholder="Kodni kiriting (masalan: 1234)" style="margin-bottom:8px;">
            <button type="button" class="btn sm" id="btn-check">Tasdiqlash</button>
          </div>
        </div>
      ` : ""}

      <button type="button" class="btn" id="p-save" style="margin-top:16px;">Saqlash</button>
    </div>`;

    const f = el.firstElementChild;
    const avInput = f.querySelector("#p-av");
    const btnSave = f.querySelector("#p-save");

    avInput.onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      btnSave.disabled = true;
      btnSave.textContent = "Yuklanmoqda...";
      try {
        const ext = file.name.split(".").pop();
        const path = me.id + "/avatar-" + Date.now() + "." + ext;
        await C.q(sb.storage.from("cl-photos").upload(path, file));
        const url = sb.storage.from("cl-photos").getPublicUrl(path).data.publicUrl;
        await C.q(sb.from("profiles").update({ avatar_url: url }).eq("id", me.id));
        me.avatar_url = url;
        toast("Rasm yuklandi");
        C.profile(el);
      } catch (err) { toast("Rasm yuklashda xatolik: " + err.message); }
      finally { btnSave.disabled = false; btnSave.textContent = "Saqlash"; }
    };

    const btnVerify = f.querySelector("#btn-verify");
    if (btnVerify) {
      btnVerify.onclick = async () => {
        const code = Math.floor(1000 + Math.random() * 9000).toString();
        await C.q(sb.from("profiles").update({ verify_code: code }).eq("id", me.id));
        toast("Tasdiqlash kodi telefoningizga yuborildi: " + code + " (Simulyatsiya)");
        f.querySelector("#verify-box").hidden = false;
        btnVerify.disabled = true;
      };

      f.querySelector("#btn-check").onclick = async () => {
        const input = f.querySelector("#v-code").value.trim();
        const { data } = await sb.from("profiles").select("verify_code").eq("id", me.id).single();
        if (data && data.verify_code === input) {
          await C.q(sb.from("profiles").update({ verified: true, verify_code: null }).eq("id", me.id));
          me.verified = true;
          toast("Muvaffaqiyatli tasdiqlandi!");
          C.profile(el);
        } else {
          toast("Kod noto'g'ri!");
        }
      };
    }

    btnSave.onclick = async () => {
      const full_name = (f.querySelector('input[name="n"]')?.value || "").trim();
      const phone = (f.querySelector('input[name="p"]')?.value || "").trim();
      const bio = (f.querySelector('textarea[name="b"]')?.value || "").trim();
      const patch = { full_name, phone, bio };

      if (isStudent) {
        patch.university = (f.querySelector('input[name="univ"]')?.value || "").trim();
        patch.faculty = (f.querySelector('input[name="fac"]')?.value || "").trim();
        patch.course = f.querySelector('select[name="course"]')?.value || "";
      }

      if (full_name.length < 2 || !isPhone(phone)) { toast("Ism yoki telefon noto‘g‘ri"); return; }
      busy(btnSave, true);
      try {
        await C.q(sb.from("profiles").update(patch).eq("id", me.id));
        Object.assign(me, patch);
        App.authBox();
        toast("Profil saqlandi");
      } catch (err) { toast(err.message); }
      finally { busy(btnSave, false); }
    };
  };

  C.report = (type, id) => {
    const d = C.dialog(`<h2>Shikoyat qilish</h2>
      <p class="mu sm">Nima uchun shikoyat qilyapsiz?</p>
      <form class="fcol">
        <select name="reason" required>
          <option value="">Sababni tanlang</option>
          <option value="Yolg'on ma'lumot">Yolg'on ma'lumot / Soxta e'lon</option>
          <option value="Shubhali foydalanuvchi">Shubhali foydalanuvchi</option>
          <option value="Haqoratli so'zlar">Haqoratli so'zlar / Spam</option>
          <option value="Boshqa">Boshqa</option>
        </select>
        <textarea name="desc" placeholder="Qo'shimcha izoh (ixtiyoriy)" rows="3" maxlength="200"></textarea>
        <button class="btn dg">Shikoyatni yuborish</button>
      </form>`);
    $("form", d).onsubmit = async e => {
      e.preventDefault();
      const reason = e.target.reason.value;
      if (!reason) return;
      busy(e.target.querySelector("button"), true, "Yuborilmoqda...");
      try {
        await C.q(sb.from("cl_reports").insert({ reporter: App.me.id, target_type: type, target_id: String(id), reason }));
        toast("Shikoyatingiz qabul qilindi. Rahmat!");
        d.close();
      } catch (err) { toast("Xatolik: " + err.message); }
      finally { busy(e.target.querySelector("button"), false); }
    };
  };
})();

/* Bosh sahifa: ro‘yxatdan o‘tmaganlar ham tasdiqlangan e’lonlarni ko‘radi */
(async function () {
  if (!window.sb) return;
  const { $, esc, fm } = U;
  const r = await sb.rpc("cl_public");
  if (r.error) { console.warn(r.error.message); return; }
  if (!r.data.length) return;
  $("#view-home .hero").insertAdjacentHTML("afterend", '<div class="w sec" id="pub"><div class="shd"><span class="pill">E’lonlar</span><h2>Hozir mavjud uylar</h2></div><div class="g3">' +
    r.data.map(l => '<div class="card ft">' + (l.image ? '<img class="gm" src="' + esc(l.image) + '" alt="">' : "") +
      "<b>" + esc(l.title) + '</b><div class="mu sm">' + esc(l.district) + " · Universitetgacha " + l.minutes + ' daqiqa</div><span class="pct">' + fm(l.price) + '</span><div><span class="tag">' + l.seats + ' xonadosh kerak</span>' + (l.verified ? '<span class="tag ok">Tasdiqlangan</span>' : "") + '</div><p class="mu sm">' + esc(l.amenities) + '</p><a class="btn sm" href="#royxat">Bog‘lanish</a></div>').join("") +
    "</div></div>");
})();