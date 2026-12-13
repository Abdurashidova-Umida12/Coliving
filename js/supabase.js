/* Supabase ulanishi.
   Supabase -> Project Settings -> API (yoki "API Keys") bo‘limidan ikkita qiymatni oling va "" ichiga qo‘ying:
   1) Project URL     (https://xxxx.supabase.co ko‘rinishida)
   2) Publishable key (sb_publishable_... bilan boshlanadi) YOKI eski "anon public" kalit (eyJ... bilan boshlanadi)
   Diqqat: "secret" yoki "service_role" kalitini bu yerga HECH QACHON yozmang! */
(function () {
  var SUPABASE_URL = "https://njyuezqtrzxzdkbwzyau.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_B9Po5fW5fmTHN80cP3K_SQ_cVGRyUyt";

  var url = String(SUPABASE_URL).trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
  var key = String(SUPABASE_ANON_KEY).trim();

  window.sb = null;
  window.CONFIGURED = false;
  window.SB_MSG = "";

  if (!url || !key || url.indexOf("YOUR_") === 0 || key.indexOf("YOUR_") === 0) {
    window.SB_MSG = "Supabase sozlanmagan: js/supabase.js fayliga Project URL va kalitni kiriting.";
  } else if (!/^https:\/\/[a-z0-9-]+\.supabase\.(co|com)$/i.test(url)) {
    window.SB_MSG = "Project URL noto‘g‘ri. U https://xxxx.supabase.co ko‘rinishida bo‘lishi kerak.";
  } else if (/secret|service_role/i.test(key)) {
    window.SB_MSG = "Bu maxfiy kalit! Uni o‘chiring va Publishable (yoki anon public) kalitni qo‘ying.";
  } else if (!window.supabase) {
    window.SB_MSG = "Supabase kutubxonasi yuklanmadi. Internetni tekshiring (cdn.jsdelivr.net ochilishi kerak).";
  } else {
    window.CONFIGURED = true;
    window.sb = window.supabase.createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  }
})();