/* Uy egasi kabineti */
(function () {
  const { $, $$, toast, busy, fm } = U;
  let me, show, rows = [], keep = [], files = [], old = [];

  const drop = urls => {
    const p = urls.map(u => u.split("/cl-photos/")[1]).filter(Boolean);
    return p.length ? sb.storage.from("cl-photos").remove(p) : null;
  };

  function updateSharePreview() {
    const pEl = $("#l-p"), sEl = $("#l-s");
    if (!pEl || !sEl) return;
    let hint = $("#l-share-hint");
    if (!hint) {
      sEl.closest("label").insertAdjacentHTML("afterend", '<div id="l-share-hint" class="pct" style="font-size:16px;"></div>');
      hint = $("#l-share-hint");
    }
    const price = Math.max(0, +pEl.value || 0);
    const seats = Math.max(1, +sEl.value || 1);
    hint.textContent = price > 0 ? "1 kishiga tushadigan ulush: " + fm(Math.round(price / seats)) : "";
  }

  function previews() {
    const box = $("#l-prev"), src = keep.concat(files.map(f => URL.createObjectURL(f)));
    box.innerHTML = src.map(u => '<div class="pv"><img src="' + U.esc(u) + '" alt=""><button type="button" class="x" aria-label="O‘chirish">×</button></div>').join("");
    $$(".x", box).forEach((b, i) => {
      b.onclick = () => {
        i < keep.length ? keep.splice(i, 1) : files.splice(i - keep.length, 1);
        previews();
      };
    });
  }

  function fill(l) {
    $("#l-form").reset();
    $("#l-err").textContent = "";
    $("#l-title").textContent = l ? "E’lonni tahrirlash" : "Yangi e’lon";
    $("#l-id").value = l ? l.id : "";
    if (l) {
      Object.entries({ t: l.title, d: l.district, p: l.price, s: l.seats, u: l.minutes, g: l.amenities, r: l.rooms }).forEach(([k, v]) => {
        if ($("#l-" + k)) $("#l-" + k).value = v || "";
      });
    }
    old = l ? l.images : [];
    keep = old.slice();
    files = [];
    previews();
    updateSharePreview();
  }

  async function list() {
    rows = await Chat.q(sb.from("cl_listings").select("*, cl_reviews(rating)").eq("owner", me.id).order("created_at", { ascending: false }));
    const stats = [
      ["E’lonlar", rows.length],
      ["Tasdiqlangan", rows.filter(l => l.verified).length],
      ["Sharhlar", rows.reduce((a, l) => a + l.cl_reviews.length, 0)]
    ];
    $("#l-stats").innerHTML = stats.map(s => '<div class="card"><b>' + s[1] + "</b><span>" + s[0] + "</span></div>").join("");
    $("#l-list").innerHTML = rows.map((l, i) => Chat.card(l, i,
      '<button type="button" class="btn o sm" data-e="' + l.id + '">Tahrirlash</button>' +
      '<button type="button" class="btn dg sm" data-x="' + l.id + '">O‘chirish</button>'
    )).join("") || Chat.empty("E’lon yo‘q", "«Yangi e’lon» bo‘limidan qo‘shing.");

    $$("[data-e]", $("#l-list")).forEach(b => {
      b.onclick = () => { show("yangi"); fill(rows.find(l => l.id === +b.dataset.e)); };
    });
    $$("[data-x]", $("#l-list")).forEach(b => {
      b.onclick = async () => {
        if (!confirm("E’lon o‘chirilsinmi?")) return;
        const l = rows.find(x => x.id === +b.dataset.x);
        await Chat.q(sb.from("cl_listings").delete().eq("id", l.id));
        await drop(l.images);
        toast("O‘chirildi");
        list();
      };
    });
  }

  async function save(e) {
    e.preventDefault();
    const err = $("#l-err"), btn = $("#l-save"), id = $("#l-id").value;
    const row = {
      title: $("#l-t").value.trim(),
      district: $("#l-d").value,
      price: Math.round(+$("#l-p").value),
      seats: +$("#l-s").value,
      rooms: +$("#l-r").value || 1,
      minutes: Math.round(+$("#l-u").value || 0),
      amenities: $("#l-g").value.trim()
    };
    err.textContent = "";
    if (!row.title || !(row.price > 0)) { err.textContent = "Sarlavha va narxni kiriting."; return; }
    busy(btn, true, "Saqlanmoqda...");
    try {
      const urls = keep.slice(), bucket = sb.storage.from("cl-photos");
      for (const f of files) {
        const path = me.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2) + "." + f.type.split("/")[1];
        await Chat.q(bucket.upload(path, f));
        urls.push(bucket.getPublicUrl(path).data.publicUrl);
      }
      row.images = urls;
      await Chat.q(id
        ? sb.from("cl_listings").update(row).eq("id", +id)
        : sb.from("cl_listings").insert(Object.assign({ owner: me.id }, row)));
      await drop(old.filter(u => !urls.includes(u)));
      fill();
      toast("E’lon saqlandi");
      show("elonlar");
    } catch (x) { err.textContent = x.message; }
    finally { busy(btn, false); }
  }

  window.Landlord = {
    init: function (user) {
      me = user;
      $("#l-hello").textContent = "Salom, " + (me.full_name || "").split(" ")[0] + "!";
      U.fillDistricts($("#l-d"));
      fill();
      $("#l-p").oninput = updateSharePreview;
      $("#l-s").onchange = updateSharePreview;
      $("#l-form").onsubmit = save;
      $("#l-cancel").onclick = () => { fill(); show("elonlar"); };
      $("#l-f").onchange = e => {
        const ok = Array.from(e.target.files).filter(f => /^image\/(jpeg|png|webp|gif)$/.test(f.type) && f.size <= 3145728);
        if (ok.length < e.target.files.length) toast("Faqat 3 MB gacha JPG, PNG, WEBP, GIF");
        files = files.concat(ok).slice(0, 6 - keep.length);
        e.target.value = "";
        previews();
      };
      show = U.initTabs($("#view-landlord"), t => {
        if (t === "elonlar") list();
        if (t === "xabar") Chat.inbox($("#l-inbox"));
        if (t === "profil") Chat.profile($("#l-prof"));
      });
    }
  };
})();