function method(m) {
  methodName = m;

  $("bk").classList.toggle("active", m === "bKash");
  $("ng").classList.toggle("active", m === "Nagad");
}

function setAmount(x) {
  $("wAmount").value = x;

  document.querySelectorAll(".amount").forEach(b =>
    b.classList.toggle("active", b.textContent.includes(String(x)))
  );
}

async function withdraw() {
  const num = norm($("wNumber").value),
        amount = Number($("wAmount").value || 0),
        min = Number(settings.minWithdraw || 600);

  if (!validPhone(num)) return toast("সঠিক receiver number দিন");
  if (amount < min) return toast("Minimum withdrawal ৳" + money(min));
  if (amount > Number(current.balance || 0)) return toast("Balance যথেষ্ট নয়");

  try {
    const key = db.ref("withdrawals").push().key;

    await db.ref("withdrawals/" + key).set({
      uid,
      phone: current.phone,
      method: methodName,
      receiver: num,
      amount,
      status: "pending",
      createdAt: firebase.database.ServerValue.TIMESTAMP
    });

    await db.ref("users/" + uid + "/balance").transaction(b => {
      b = Number(b || 0);
      return b >= amount ? b - amount : b;
    });

    $("wAmount").value = "";
    $("wNumber").value = "";

    toast("Withdrawal request পাঠানো হয়েছে");
    loadWithdrawals();

  } catch (e) {
    toast("Withdrawal error: " + e.message);
  }
}

function loadWithdrawals() {
  if (!uid || !$("history")) return;

  db.ref("withdrawals")
    .orderByChild("uid")
    .equalTo(uid)
    .once("value")
    .then(s => {
      let a = [];

      s.forEach(x => a.push({ id: x.key, ...x.val() }));

      a.reverse();

      $("history").innerHTML = a.length
        ? a.map(x => `
          <div class="teamcard">
            <b>${esc(x.method)} — ৳${money(x.amount)}</b>
            <span style="float:right;color:${
              x.status === "approved"
                ? "#249042"
                : x.status === "rejected"
                ? "#d33"
                : "#e59a00"
            }">
              ${esc(x.status || "pending")}
            </span>
            <p style="font-size:10px;color:#777;margin-top:4px">
              ${esc(x.receiver || "")} • ${dateShort(x.createdAt)}
            </p>
          </div>
        `).join("")
        : `<div class="teamcard" style="text-align:center;color:#888">
            কোনো withdrawal request নেই।
          </div>`;
    })
    .catch(e => toast(e.message));
}