function nav(p) {
  ["home", "tasks", "team", "withdraw", "account"]
    .forEach(x =>
      $(x + "Page").classList.toggle("hidden", x !== p)
    );

  $("homePage").classList.toggle("hidden", p !== "home");

  document.querySelectorAll(".nav").forEach(x =>
    x.classList.toggle("active", x.dataset.p === p)
  );

  scrollTo(0, 0);

  if (p === "withdraw") loadWithdrawals();
  if (p === "team") loadTeam();
}