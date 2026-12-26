function showWelcome() {
  if (!current || current.welcomeBonusClaimed) return;

  const w = settings.welcome || {};

  $("welcomeTitle").textContent = w.title || "অভিনন্দন! 🎉";

  $("welcomeText").innerHTML =
    esc(w.message || "আপনি নতুন সদস্য হিসেবে স্বাগতম।") +
    "<br><span class='bonus'>আপনি ৳" +
    money(w.bonus || 0) +
    " বোনাস পেয়েছেন!</span>";

  $("welcomeBonus").textContent = money(w.bonus || 0);

  $("welcomeModal").classList.add("show");
}

async function claimWelcome() {
  const ref = db.ref("users/" + uid),
        bonus = Number(settings.welcome?.bonus || 0);

  try {
    const r = await ref.transaction(u => {
      if (!u || u.welcomeBonusClaimed) return u;

      u.balance = Number(u.balance || 0) + bonus;
      u.totalIncome = Number(u.totalIncome || 0) + bonus;
      u.welcomeBonusClaimed = true;
      u.welcomeBonus = bonus;

      return u;
    });

    if (r.committed) {
      await db.ref("welcomeClaims/" + uid).set({
        uid,
        bonus,
        claimedAt: firebase.database.ServerValue.TIMESTAMP
      });

      closeM("welcomeModal");
      toast("Welcome bonus ৳" + money(bonus) + " যোগ হয়েছে");

    } else {
      closeM("welcomeModal");
    }

  } catch (e) {
    toast("Bonus update হয়নি: " + e.message);
  }
}

function getActiveNotifications() {
  return Object.entries(notifications || {})
    .filter(([id, x]) =>
      x &&
      x.active !== false &&
      String(x.title || x.message || "").trim()
    )
    .map(([id, x]) => ({ id, ...x }))
    .sort((a, b) =>
      Number(b.createdAt || 0) - Number(a.createdAt || 0)
    );
}

function updateNotificationBadge() {
  const active = getActiveNotifications().length > 0;

  document.querySelectorAll(".notification-dot")
    .forEach(el =>
      el.style.display = active ? "block" : "none"
    );
}

function showLatestNotice(markShown = false) {
  const arr = getActiveNotifications();

  if (!arr.length) {
    if (markShown) noticeShownForSession = true;
    return;
  }

  const n = arr[0];

  $("noticeTitle").textContent = n.title || "Notice";
  $("noticeMsg").textContent = n.message || "";

  showNotice();

  if (markShown) noticeShownForSession = true;
}

function openProfile() {
  $("editName").value = current?.name || "";
  $("profileModal").classList.add("show");
}

async function saveProfile() {
  const n = $("editName").value.trim();

  if (n.length < 2) return toast("সঠিক নাম দিন");

  try {
    await db.ref("users/" + uid).update({ name: n });

    closeM("profileModal");
    toast("Profile updated");

  } catch (e) {
    toast(e.message);
  }
}

function openPass() {
  $("oldPass").value = "";
  $("newPass").value = "";
  $("newPass2").value = "";

  $("passModal").classList.add("show");
}

async function changePass() {
  const a = $("oldPass").value,
        b = $("newPass").value,
        c = $("newPass2").value;

  if (a !== current.password) {
    return toast("বর্তমান password ভুল");
  }

  if (b.length < 6) {
    return toast("নতুন password কমপক্ষে ৬ অক্ষর");
  }

  if (b !== c) {
    return toast("Password মিলছে না");
  }

  await db.ref("users/" + uid).update({ password: b });

  closeM("passModal");
  toast("Password changed");
}

function copyRef() {
  const code = current?.referralCode || "USER0000";

  const x = location.href.split("?")[0] +
    "?ref=" + encodeURIComponent(code);

  navigator.clipboard?.writeText(x)
    .then(() => toast("Referral link কপি হয়েছে"))
    .catch(() => toast("কপি করা যায়নি"));
}

function openSupport() {
  const u = settings.supportUrl;

  if (u) window.open(u, "_blank");
  else toast("Admin support link সেট করেনি");
}

function logout() {
  try {
    if (uid) {
      db.ref("users/" + uid).off();
      db.ref("notifications").off();
      db.ref("settings").off();
      db.ref("tasks").off();
    }
  } catch (e) {}

  localStorage.removeItem("nova_uid");
  location.reload();
}

function dateShort(x) {
  if (!x) return "—";

  try {
    return new Date(x).toLocaleDateString("bn-BD", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  } catch (e) {
    return "—";
  }
}