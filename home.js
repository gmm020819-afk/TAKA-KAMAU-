function start(id) {
  uid = id;
  noticeShownForSession = false;
  notificationsLoaded = false;

  $("auth").classList.add("hidden");
  $("main").classList.remove("hidden");

  db.ref("users/" + uid).on("value", s => {
    if (!s.exists()) {
      logout();
      return;
    }
    current = s.val();
    render();
    hideLoader();
  });

  db.ref("settings").on("value", s => {
    settings = s.val() || {};
    renderSettings();
    renderHomeControls();
  });

  db.ref("tasks").on("value", s => {
    tasks = s.val() || {};
    renderTasks();
  });

  db.ref("notifications").on("value", snap => {
    notifications = snap.val() || {};
    notificationsLoaded = true;
    updateNotificationBadge();

    if (current && !noticeShownForSession) {
      showLatestNotice(true);
    }
  }, err => {
    notificationsLoaded = false;
    console.error("Notification listener error:", err);
  });

  loadWithdrawals();
  loadTeam();
  nav("home");

  setTimeout(() => {
    if (current?.welcomeBonusClaimed === false) showWelcome();

    if (notificationsLoaded && !noticeShownForSession) {
      showLatestNotice(true);
    }

    hideLoader();
  }, 1200);
}

function openConfiguredAction(action, url) {
  action = String(action || "tasks");

  if (action === "none") return;

  if (
    action === "home" ||
    action === "tasks" ||
    action === "team" ||
    action === "withdraw" ||
    action === "account"
  ) return nav(action);

  const target = String(url || "").trim();

  if (!target) return toast("Admin এখনো কোনো link সেট করেনি");

  if (/^https?:\/\//i.test(target)) {
    window.open(target, "_blank", "noopener,noreferrer");
    return;
  }

  toast("সঠিক http:// অথবা https:// link দিন");
}

function renderHomeControls() {
  const h = settings.home || {};

  const bannerAction = h.bannerAction || "notice";
  const bannerUrl = h.bannerUrl || "";
  const quickAction = h.quickAction || "tasks";
  const quickUrl = h.quickUrl || "";
  const quickIconUrl = h.quickIconUrl || settings.quickIconUrl || "";
  const teamIconUrl = h.teamIconUrl || settings.teamIconUrl || "";
  const refText = h.refText || "আপনার referral link শেয়ার করুন।";

  if ($("bannerTitle")) {
    $("bannerTitle").textContent =
      h.bannerTitle || settings.bannerTitle || "NOVA EARN BD";
  }

  if ($("bannerText")) {
    $("bannerText").textContent =
      h.bannerText || settings.bannerText || "Welcome to NOVA EARN BD!";
  }

  if ($("refText")) $("refText").textContent = refText;

  if ($("quickTitle")) {
    $("quickTitle").textContent = h.quickTitle || "কাজ শিখুন ও আয় করুন";
  }

  if ($("quickDesc")) {
    $("quickDesc").textContent = h.quickDesc || "Admin থেকে প্রকাশিত কাজগুলো দেখুন";
  }

  const runBanner = () =>
    bannerAction === "notice"
      ? showLatestNotice()
      : openConfiguredAction(bannerAction, bannerUrl);

  const banner = $("banner");
  const bb = $("bannerActionBtn");

  if (banner) {
    banner.onclick = runBanner;
  }

  if (bb) {
    bb.onclick = e => {
      e.stopPropagation();
      runBanner();
    };
  }

  const setQuickIcon = (id, url, fallback) => {
    const box = $(id);
    if (!box) return;

    box.innerHTML = "";

    const clean = String(url || "").trim();

    if (/^https?:\/\//i.test(clean)) {
      const img = document.createElement("img");
      img.className = "quick-url-icon";
      img.alt = "";
      img.src = clean;

      img.onerror = () => {
        box.innerHTML = fallback;
        box.classList.remove("has-image");
      };

      box.appendChild(img);
      box.classList.add("has-image");
    } else {
      box.innerHTML = fallback;
      box.classList.remove("has-image");
    }
  };

  setQuickIcon(
    "quickIcon",
    quickIconUrl,
    '<i class="fa-solid fa-list-check"></i>'
  );

  setQuickIcon(
    "teamQuickIcon",
    teamIconUrl,
    '<i class="fa-solid fa-users"></i>'
  );

  const qb = $("quickActionBtn");

  if (qb) {
    qb.onclick = e => {
      e.stopPropagation();
      openConfiguredAction(quickAction, quickUrl);
    };
  }
}

function render() {
  if (!current) return;

  const n = current.name || "User";
  const code = current.referralCode || "USER0000";
  const link = location.href.split("?")[0] +
    "?ref=" + encodeURIComponent(code);

  const first = (n[0] || "U").toUpperCase();
  const balance = Number(current.balance || 0);
  const totalIncome = Number(current.totalIncome || 0);
  const todayIncome = Number(current.todayIncome || 0);
  const referrals = Number(current.referrals || 0);

  if ($("homeName")) $("homeName").textContent = "Hi, " + n;

  if ($("bannerTitle")) {
    $("bannerTitle").textContent = settings.bannerTitle || "NOVA EARN BD";
  }

  if ($("bannerText")) {
    $("bannerText").textContent = settings.bannerText || "Welcome to NOVA EARN BD!";
  }

  if ($("supportText")) {
    $("supportText").textContent = settings.supportText || "Support information";
  }

  if ($("avatar")) $("avatar").textContent = first;
  if ($("balance")) $("balance").textContent = money(balance);
  if ($("today")) $("today").textContent = "৳" + money(todayIncome);
  if ($("total")) $("total").textContent = money(totalIncome);
  if ($("homeTotal")) $("homeTotal").textContent = money(totalIncome);
  if ($("refs")) $("refs").textContent = referrals;
  if ($("bigAvatar")) $("bigAvatar").textContent = first;

  if ($("accountBalance")) {
    $("accountBalance").textContent = money(balance);
  }

  if ($("accountRefs")) $("accountRefs").textContent = referrals;
  if ($("accountTotal")) $("accountTotal").textContent = money(totalIncome);
  if ($("accName")) $("accName").textContent = n;
  if ($("accPhone")) $("accPhone").textContent = current.phone || "";

  if ($("uidText")) {
    $("uidText").textContent =
      "UID: " + String(uid).slice(-8).toUpperCase();
  }

  if ($("accRef")) $("accRef").textContent = code;
  if ($("refLink")) $("refLink").textContent = link;
  if ($("teamRefLink")) $("teamRefLink").textContent = link;
  if ($("joined")) $("joined").textContent = dateShort(current.createdAt);

  renderTasks();
  renderSettings();
  renderHomeControls();
}

function renderSettings() {
  const min = Number(settings.minWithdraw || 600);

  $("minNote").textContent =
    "Minimum withdrawal ৳" + money(min);

  const arr = Array.isArray(settings.withdrawAmounts)
    ? settings.withdrawAmounts
    : [600, 1000, 1500, 2000, 2500, 3000];

  $("amounts").innerHTML = arr.map(x =>
    `<button class="amount" onclick="setAmount(${Number(x)})">৳${Number(x)}</button>`
  ).join("");
}