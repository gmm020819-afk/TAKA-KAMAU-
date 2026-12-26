function showLogin() {
  $("loginBox").classList.remove("hidden");
  $("regBox").classList.add("hidden");
  if ($("tabLogin")) $("tabLogin").classList.add("active");
  if ($("tabReg")) $("tabReg").classList.remove("active");
}

function showReg() {
  $("loginBox").classList.add("hidden");
  $("regBox").classList.remove("hidden");
  if ($("tabLogin")) $("tabLogin").classList.remove("active");
  if ($("tabReg")) $("tabReg").classList.add("active");
}

async function login() {
  const p = norm($("loginPhone").value),
        pass = $("loginPass").value;
  if (!validPhone(p)) return toast("সঠিক ১১ সংখ্যার ফোন নম্বর দিন");

  const btn = $("loginSubmitBtn");
  if (btn) btn.classList.add("loading");

  try {
    const s = await db.ref("users").orderByChild("phone").equalTo(p).once("value");
    let found = null;

    s.forEach(x => {
      if (x.val()?.password === pass) found = { id: x.key, ...x.val() };
    });

    if (!found) {
      if (btn) btn.classList.remove("loading");
      return toast("ফোন বা পাসওয়ার্ড ভুল");
    }

    localStorage.setItem("nova_uid", found.id);
    if (btn) btn.classList.remove("loading");
    start(found.id);

  } catch (e) {
    if (btn) btn.classList.remove("loading");
    toast("Login error: " + e.message);
  }
}

async function registerUser() {
  const name = $("regName").value.trim(),
        phone = norm($("regPhone").value),
        pass = $("regPass").value,
        ref = $("regRef").value.trim().toUpperCase();

  if (name.length < 2) return toast("সঠিক নাম দিন");
  if (!validPhone(phone)) return toast("ফোন নম্বর অবশ্যই 01XXXXXXXXX হবে");
  if (pass.length < 6) return toast("পাসওয়ার্ড কমপক্ষে ৬ অক্ষর");

  const btn = $("regSubmitBtn");
  if (btn) btn.classList.add("loading");

  try {
    const exists = await db.ref("users").orderByChild("phone").equalTo(phone).once("value");

    if (exists.exists()) {
      if (btn) btn.classList.remove("loading");
      return toast("এই নম্বরে আগে থেকেই অ্যাকাউন্ট আছে");
    }

    const id = db.ref("users").push().key,
          code = makeCode(name, phone);
    const now = Date.now();

    const user = {
      name,
      phone,
      password: pass,
      referralCode: code,
      referredBy: ref,
      balance: 0,
      todayIncome: 0,
      totalIncome: 0,
      referrals: 0,
      referralIncome: 0,
      tasks: {},
      welcomeBonusClaimed: false,
      status: "active",
      createdAt: now
    };

    await db.ref("users/" + id).set(user);

    let liveSettings = settings || {};

    try {
      const ss = await db.ref("settings").once("value");
      liveSettings = ss.val() || liveSettings;
      settings = liveSettings;
    } catch (e) {}

    const referralReward = Number(liveSettings.referralReward || 0);

    if (ref && referralReward > 0 && ref !== code) {
      const rs = await db.ref("users")
        .orderByChild("referralCode")
        .equalTo(ref).once("value");

      let refId = null;

      rs.forEach(x => {
        if (!refId) refId = x.key;
      });

      if (refId && refId !== id) {
        await db.ref("users/" + refId).transaction(u => {
          if (!u) return u;
          u.balance = Number(u.balance || 0) + referralReward;
          u.totalIncome = Number(u.totalIncome || 0) + referralReward;
          u.referralIncome = Number(u.referralIncome || 0) + referralReward;
          u.referrals = Number(u.referrals || 0) + 1;
          return u;
        });

        await db.ref("users/" + id).update({
          referralReward: referralReward,
          referralRewardProcessed: true
        });
      }
    }

    localStorage.setItem("nova_uid", id);

    if (btn) btn.classList.remove("loading");

    start(id);
    setTimeout(() => showWelcome(), 500);

  } catch (e) {
    if (btn) btn.classList.remove("loading");
    toast("Registration error: " + e.message);
  }
}