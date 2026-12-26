function loadTeam() {
  if (!uid) return;

  const ref = current?.referralCode || "___";

  db.ref("users")
    .orderByChild("referredBy")
    .equalTo(ref)
    .once("value")
    .then(s => {
      let a = [];

      s.forEach(x => a.push(x.val()));

      $("teamList").innerHTML = a.length
        ? a.map(x => `
          <div class="teamcard">
            <b>${esc(x.name || "User")}</b>
            <p style="font-size:10px;color:#777">
              ${esc(x.phone || "")} • ${dateShort(x.createdAt)}
            </p>
          </div>
        `).join("")
        : `<div class="teamcard" style="text-align:center;color:#888">
            এখনও কোনো referral member নেই।
          </div>`;
    });
}