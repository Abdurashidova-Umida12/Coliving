/* Admin panel */
(function () {
  const { $, esc, toast } = U;
  let me, users = [], ls = [], rv = [], logs = [];
  const ROLES = { student: "Talaba", landlord: "Uy egasi", admin: "Admin" };
  const when = d => d ? new Date(d).toLocaleString("ru-RU") : "—";
  const table = (head, rows) => rows.length ? "<table><thead><tr>" + head.map(h => "<th>" + h + "</th>").join("") + "</tr></thead><tbody>" + rows.map(r => "<tr>" + r.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table>" : Chat.empty("Ma’lumot yo‘q");
  const btn = (a, id, text, cls) => '<button type="button" class="btn sm ' + (cls || "o") + '" data-a="' + a + '" data-id="' + id + '">' + text + "</button>";
  const name = id => (users.find(u => u.id === id) || {}).full_name || "—";
  const logTable = rows => table(["Vaqt", "Kim", "Harakat", "Tafsilot"], rows.map(x => [when(x.created_at), esc(name(x.actor)), esc(x.action), esc(x.detail)]));

  async function load() {
    let auth;
    [users, ls, rv, logs, auth] = await Promise.all([
      Chat.q(sb.from("profiles").select("*").order("created_at", { ascending: false })),
      Chat.q(sb.from("cl_listings").select("*").order("created_at", { ascending: false })),
      Chat.q(sb.from("cl_reviews").select("*").order("created_at", { ascending: false })),
      Chat.q(sb.from("cl_logs").select("*").order("id", { ascending: false }).limit(300)),
      Chat.q(sb.rpc("cl_users"))
    ]);
    users.forEach(u => Object.assign(u, auth.find(a => a.id === u.id)));
    const n = r => users.filter(u => u.role === r).length, ok = ls.filter(l => l.verified).length;
    $("#a-stats").innerHTML = [["Foydalanuvchilar", users.length], ["Talabalar", n("student")], ["Uy egalari", n("landlord")], ["Bloklangan", users.filter(u => u.blocked).length], ["E’lonlar", ls.length], ["Tasdiqlangan", ok], ["Tasdiq kutmoqda", ls.length - ok], ["Sharhlar", rv.length]]
      .map(s => '<div class="card"><b>' + s[1] + "</b><span>" + s[0] + "</span></div>").join("");
    $("#a-recent").innerHTML = logTable(logs.slice(0, 8));
    $("#a-log").innerHTML = logTable(logs);
    drawUsers();
    $("#a-lt").innerHTML = table(["E’lon", "Egasi", "Tuman", "Narx", "Sana", "Holat", "Amal"], ls.map(l => [esc(l.title), esc(name(l.owner)), esc(l.district), U.fm(l.price), when(l.created_at), l.verified ? '<span class="tag ok">Tasdiqlangan</span>' : '<span class="tag">Kutilmoqda</span>', '<div class="row">' + btn("li", l.id, "Batafsil") + btn("ver", l.id, l.verified ? "Bekor qilish" : "Tasdiqlash") + btn("dl", l.id, "O‘chirish", "dg") + "</div>"]));
    $("#a-rt").innerHTML = table(["Muallif", "E’lon", "Baho", "Sharh", "Sana", "Amal"], rv.map(r => [esc(name(r.author)), esc((ls.find(l => l.id === r.listing) || {}).title), "★ " + r.rating, esc(r.body), when(r.created_at), btn("dr", r.id, "O‘chirish", "dg")]));
  }

  function drawUsers() {
    const q = $("#a-uq").value.toLowerCase(), role = $("#a-ur").value;
    const rows = users.filter(u => (!role || u.role === role) && [u.full_name, u.phone, u.email].join(" ").toLowerCase().includes(q));
    $("#a-ut").innerHTML = table(["Ism", "Email", "Telefon", "Rol", "Holat", "Oxirgi kirish", "Amal"], rows.map(u => {
      const self = u.id === me.id;
      return [esc(u.full_name), esc(u.email), esc(u.phone),
        '<select data-role="' + u.id + '"' + (self ? " disabled" : "") + ">" + Object.entries(ROLES).map(([k, v]) => '<option value="' + k + '"' + (u.role === k ? " selected" : "") + ">" + v + "</option>").join("") + "</select>",
        u.blocked ? '<span class="tag bad">Bloklangan</span>' : '<span class="tag ok">Faol</span>', when(u.last_login),
        '<div class="row">' + btn("u", u.id, "Batafsil") + (self ? "" : btn("blk", u.id, u.blocked ? "Blokdan chiqarish" : "Bloklash") + btn("du", u.id, "O‘chirish", "dg")) + "</div>"];
    }));
  }

  const line = (k, v) => '<div class="rv"><span class="mu sm">' + k + "</span><div>" + esc(v || "—") + "</div></div>";

  function userInfo(u) {
    Chat.dialog("<h2>" + esc(u.full_name) + "</h2>" + line("Email", u.email) + line("Telefon", u.phone) + line("Rol", ROLES[u.role]) + line("Ro‘yxatdan o‘tgan", when(u.created_at)) + line("Oxirgi kirish", when(u.last_login)) +
      (u.role === "student" ? line("Moslik testi", u.quiz ? U.Q.map((x, i) => x[0] + ": " + x[1][u.quiz[i]]).join(", ") : "Yechilmagan") : "") +
      line("E’lonlari", ls.filter(l => l.owner === u.id).map(l => l.title).join(", ")) + line("Sharhlari", rv.filter(r => r.author === u.id).length + " ta") +
      "<h2>Harakatlari</h2>" + logs.filter(x => x.actor === u.id).slice(0, 20).map(x => line(when(x.created_at), x.action + " — " + (x.detail || ""))).join(""));
  }

   function listingInfo(l) {
    Chat.dialog("<h2>" + esc(l.title) + "</h2>" + 
      (l.images && l.images.length ? l.images.map(i => '<img class="gm" src="' + esc(i) + '" alt="">').join("") : "") + 
      line("Egasi", name(l.owner)) + 
      line("Tuman", l.district) + 
      line("Umumiy narx", U.fm(l.price)) + 
      line("1 kishiga (ulush)", U.fm(Math.round(l.price / (l.seats || 1)))) +
      line("Xonalar soni", String(l.rooms || 1)) +
      line("Bo'sh o'rinlar", String(l.seats)) + 
      line("Universitetgacha (daqiqa)", String(l.minutes)) + 
      line("Qulayliklar", l.amenities) +
      (l.description ? line("Qo'shimcha izoh", l.description) : "") // Agar description maydoni bo'lsa
    );
  }

  async function act(a, id) {
    if (a === "u") return userInfo(users.find(u => u.id === id));
    if (a === "li") return listingInfo(ls.find(l => l.id === +id));
    if (a[0] === "d" && !confirm("O‘chirilsinmi? Buni qaytarib bo‘lmaydi.")) return;
    if (a === "du") await Chat.q(sb.rpc("cl_delete_user", { uid: id }));
    if (a === "blk") await Chat.q(sb.from("profiles").update({ blocked: !users.find(u => u.id === id).blocked }).eq("id", id));
    if (a === "ver") await Chat.q(sb.from("cl_listings").update({ verified: !ls.find(l => l.id === +id).verified }).eq("id", +id));
    if (a === "dl") await Chat.q(sb.from("cl_listings").delete().eq("id", +id));
    if (a === "dr") await Chat.q(sb.from("cl_reviews").delete().eq("id", +id));
    toast("Bajarildi"); load();
  }

  window.Admin = {
    init: function (user) {
      me = user;
      $("#a-hello").textContent = "Salom, " + (me.full_name || "").split(" ")[0] + "!";
      const view = $("#view-admin");
      if (!$("#a-log")) {
        $(".tabs", view).insertAdjacentHTML("beforeend", '<button class="tab" data-tab="logs" type="button">Harakatlar</button>');
        view.insertAdjacentHTML("beforeend", '<div data-panel="logs"><div class="tw" id="a-log"></div></div>');
        $("#a-stats").insertAdjacentHTML("afterend", '<div class="tw" id="a-recent"></div>');
        $("#a-uq").placeholder = "Ism, email yoki telefon";
      }
      $("#a-uq").oninput = drawUsers; $("#a-ur").onchange = drawUsers;
      view.onclick = e => { const b = e.target.closest("[data-a]"); if (b) act(b.dataset.a, b.dataset.id); };
      view.onchange = async e => {
        const id = e.target.dataset.role; if (!id) return;
        await Chat.q(sb.from("profiles").update({ role: e.target.value }).eq("id", id));
        toast("Rol o‘zgartirildi"); load();
      };
      U.initTabs(view, () => load());
    }
  };
})();