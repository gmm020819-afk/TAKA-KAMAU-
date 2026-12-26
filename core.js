function toast(x) {
  let e = $("toast");
  e.textContent = x;
  e.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => e.classList.remove("show"), 2600);
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, m => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[m]));
}

function validPhone(p) {
  return /^01\d{9}$/.test(p);
}

function norm(p) {
  return String(p || "").replace(/\D/g, "").slice(0, 11);
}

function makeCode(n, p) {
  return (String(n).replace(/\s+/g, "").slice(0, 4) || "USER").toUpperCase() + p.slice(-4);
}

function closeM(id) {
  $(id).classList.remove("show");
}

function showNotice() {
  const arr = getActiveNotifications();
  if (arr.length) {
    const n = arr[0];
    $("noticeTitle").textContent = n.title || "Notice";
    $("noticeMsg").textContent = n.message || "";
    $("noticeModal").classList.add("show");
    noticeShownForSession = true;
  } else {
    toast("এই মুহূর্তে কোনো নতুন নোটিশ নেই");
  }
}

function closeNotice() {
  $("noticeModal").classList.remove("show");
}