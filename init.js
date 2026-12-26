(function() {
  const r = new URLSearchParams(location.search).get("ref");

  if (r) {
    showReg();
    $("regRef").value = r.toUpperCase();
  }

  const s = localStorage.getItem("nova_uid");

  if (s) {
    start(s);
  } else {
    showLogin();
    setTimeout(hideLoader, 750);
  }
})();