/* Kirish, ro‘yxatdan o‘tish, parolni tiklash. Boshqa fayllar Auth.me orqali joriy foydalanuvchini oladi. */
(function () {
  const { $, $$, toast, isEmail, isPhone, busy } = U;
  const Auth = { me: null, blocked: false };

  const MSG = {
    "Invalid login credentials": "Email yoki parol noto‘g‘ri.",
    "User already registered": "Bu email allaqachon ro‘yxatdan o‘tgan.",
    "Email not confirmed": "Emailingiz tasdiqlanmagan. Pochtangizdagi xatni tekshiring.",
    "Password should be at least": "Parol kamida 6 belgidan iborat bo‘lsin.",
    "For security purposes": "Biroz kuting va qayta urinib ko‘ring.",
    "Failed to fetch": "Internet yoki Supabase bilan aloqa yo‘q.",
    "Auth session missing": "Havola eskirgan. Parolni tiklashni qaytadan boshlang."
  };
  const tr = m => { m = String(m || ""); for (const k in MSG) if (m.indexOf(k) > -1) return MSG[k]; return m || "Xatolik yuz berdi."; };
  const NO_BACKEND = "Supabase sozlanmagan. js/supabase.js fayliga URL va kalitni kiriting.";
  const guard = err => { if (window.sb) return true; err.textContent = window.SB_MSG || NO_BACKEND; return false; };

  Auth.load = async function () {
    Auth.me = null; Auth.blocked = false;
    if (!window.sb) return null;
    const r = await sb.auth.getSession();
    const s = r.data && r.data.session;
    if (!s) return null;
    const p = await sb.from("profiles").select("*").eq("id", s.user.id).maybeSingle();
    if (p.error || !p.data) return null;
    if (p.data.blocked) { Auth.blocked = true; await sb.auth.signOut(); return null; }
    Auth.me = Object.assign({}, p.data, { email: s.user.email });
    return Auth.me;
  };

  Auth.signOut = async function () { if (window.sb) await sb.auth.signOut(); Auth.me = null; };

  Auth.init = function () {
    $$("[data-eye]").forEach(b => {
      b.onclick = () => {
        const i = $("#" + b.dataset.eye), show = i.type === "password";
        i.type = show ? "text" : "password";
        b.textContent = show ? "Yashirish" : "Ko‘rish";
      };
    });

    const roleInputs = $$('input[name="role"]');
    const studentFields = $("#student-only-fields");
    const toggleFields = () => {
      const role = ($("#reg-form input[name=role]:checked") || {}).value || "student";
      if (studentFields) studentFields.style.display = role === "student" ? "block" : "none";
    };
    roleInputs.forEach(r => { r.onchange = toggleFields; });
    toggleFields();

    /* ---- Kirish ---- */
    $("#login-form").onsubmit = async e => {
      e.preventDefault();
      const err = $("#li-err"), btn = $("#li-submit"), email = $("#li-email").value.trim().toLowerCase(), pass = $("#li-pass").value;
      err.textContent = "";
      if (!guard(err)) return;
      if (!isEmail(email)) { err.textContent = "Email noto‘g‘ri."; return; }
      if (!pass) { err.textContent = "Parolni kiriting."; return; }
      busy(btn, true, "Kirilmoqda...");
      try {
        const r = await sb.auth.signInWithPassword({ email, password: pass });
        if (r.error) throw r.error;
        const me = await Auth.load();
        if (!me) { err.textContent = Auth.blocked ? "Akkauntingiz bloklangan. Admin bilan bog‘laning." : "Profil topilmadi. supabase.sql to‘liq bajarilganini tekshiring."; return; }
        $("#li-pass").value = "";
        App.afterLogin();
      } catch (x) { err.textContent = tr(x.message); }
      finally { busy(btn, false); }
    };

    /* ---- Ro‘yxatdan o‘tish ---- */
    $("#reg-form").onsubmit = async e => {
      e.preventDefault();
      const err = $("#rg-err"), btn = $("#rg-submit");
      const role = ($("#reg-form input[name=role]:checked") || {}).value || "student";
      const name = $("#rg-name").value.trim(), email = $("#rg-email").value.trim().toLowerCase(), phone = $("#rg-phone").value.trim();
      const university = $("#rg-univ") ? $("#rg-univ").value.trim() : "";
      const faculty = $("#rg-fac") ? $("#rg-fac").value.trim() : "";
      const course = $("#rg-course") ? $("#rg-course").value : "";
      const pass = $("#rg-pass").value, pass2 = $("#rg-pass2").value;

      err.textContent = "";
      if (!guard(err)) return;
      if (name.length < 2) { err.textContent = "Ism va familiyangizni kiriting."; return; }
      if (!isEmail(email)) { err.textContent = "Email noto‘g‘ri."; return; }
      if (!isPhone(phone)) { err.textContent = "Telefon raqami noto‘g‘ri."; return; }
      if (role === "student" && (!university || !faculty || !course)) {
        err.textContent = "Talabalar uchun OTM, fakultet va kursni to'ldirish majburiy.";
        return;
      }
      if (pass.length < 6) { err.textContent = "Parol kamida 6 belgidan iborat bo‘lsin."; return; }
      if (pass !== pass2) { err.textContent = "Parollar bir xil emas."; return; }
      if (!$("#rg-agree").checked) { err.textContent = "Foydalanish shartlariga rozilik bering."; return; }

      busy(btn, true, "Yuborilmoqda...");
      try {
        const r = await sb.auth.signUp({
          email,
          password: pass,
          options: {
            data: { full_name: name, phone, role, university, faculty, course }
          }
        });
        if (r.error) throw r.error;
        if (r.data && r.data.user && r.data.user.identities && r.data.user.identities.length === 0) throw { message: "User already registered" };
        if (!r.data.session) { toast("Emailingizga tasdiqlash xati yuborildi. Tasdiqlab, keyin kiring."); location.hash = "kirish"; return; }
        const me = await Auth.load();
        if (!me) { err.textContent = "Profil yaratilmadi. supabase.sql to‘liq bajarilganini tekshiring."; return; }
        if (role === "student") {
          await sb.from("profiles").update({ university, faculty, course }).eq("id", me.id);
          Object.assign(me, { university, faculty, course });
        }
        $("#reg-form").reset();
        App.afterLogin();
      } catch (x) { err.textContent = tr(x.message); }
      finally { busy(btn, false); }
    };

    /* ---- Parolni tiklash havolasini yuborish ---- */
    if ($("#fg-form")) {
      $("#fg-form").onsubmit = async e => {
        e.preventDefault();
        const err = $("#fg-err"), btn = $("#fg-submit"), email = $("#fg-email").value.trim().toLowerCase();
        err.textContent = "";
        if (!guard(err)) return;
        if (!isEmail(email)) { err.textContent = "Email noto‘g‘ri."; return; }
        busy(btn, true, "Yuborilmoqda...");
        try {
          const r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
          if (r.error) throw r.error;
          toast("Parolni tiklash havolasi emailingizga yuborildi.");
          $("#fg-form").reset();
        } catch (x) { err.textContent = tr(x.message); }
        finally { busy(btn, false); }
      };
    }

    /* ---- Yangi parol o‘rnatish ---- */
    $("#rs-form").onsubmit = async e => {
      e.preventDefault();
      const err = $("#rs-err"), btn = $("#rs-submit"), p1 = $("#rs-pass").value, p2 = $("#rs-pass2").value;
      err.textContent = "";
      if (!guard(err)) return;
      if (p1.length < 6) { err.textContent = "Parol kamida 6 belgidan iborat bo‘lsin."; return; }
      if (p1 !== p2) { err.textContent = "Parollar bir xil emas."; return; }
      busy(btn, true, "Saqlanmoqda...");
      try {
        const r = await sb.auth.updateUser({ password: p1 });
        if (r.error) throw r.error;
        $("#rs-form").reset();
        const me = await Auth.load();
        toast("Parol yangilandi");
        if (me) App.afterLogin(); else location.hash = "kirish";
      } catch (x) { err.textContent = tr(x.message); }
      finally { busy(btn, false); }
    };
  };

  window.Auth = Auth;
})();