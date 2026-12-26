function renderTasks() {
  const list = Object.entries(tasks)
    .filter(([id, t]) => t && t.active !== false);

  $("taskList").innerHTML = list.length
    ? list.map(([id, t]) => {
        const done = current?.tasks?.[id] === dayKey();

        return `<div class="task">
          <div class="tasktop">
            <div class="ti">
              <i class="fa-solid ${esc(t.icon || "fa-list-check")}"></i>
            </div>
            <div>
              <h3>${esc(t.title || "Task")}</h3>
              <small>${esc(t.subtitle || taskTypeName(t.type))}</small>
            </div>
            <span class="reward">+৳${money(t.reward)}</span>
          </div>
          <p>${esc(t.description || "")}</p>
          <button class="taskbtn ${done ? "done" : ""}"
            ${done ? "disabled" : ""}
            onclick="startTask('${id}')">
            ${done ? "আজ সম্পন্ন হয়েছে ✓" : "কাজ শুরু করুন"}
          </button>
        </div>`;
      }).join("")
    : `<div class="teamcard" style="text-align:center;color:#888">
        এখন কোনো active task নেই।
      </div>`;
}

function taskTypeName(x) {
  return x === "video" ? "Video Task"
    : x === "ad" ? "Advertisement"
    : x === "channel" ? "Channel Visit"
    : "Website Visit";
}

function dayKey() {
  const d = new Date();

  return d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");
}

function startTask(id) {
  const t = tasks[id];

  if (!t || t.active === false) return;

  if (current?.tasks?.[id] === dayKey()) {
    return toast("এই task আজ সম্পন্ন করা হয়েছে");
  }

  activeTask = { id, t };

  const sec = Math.max(5, Number(t.duration || 10));

  $("taskModalBody").innerHTML = `
    <h2 style="color:#c5312e">${esc(t.title || "Task")}</h2>
    <p style="font-size:12px;color:#666;margin:8px 0">
      ${esc(t.description || "")}
    </p>
    <div style="background:#fff7e4;border-radius:15px;padding:14px;text-align:center;margin:12px 0">
      <b id="taskCountdown">${sec}</b> সেকেন্ড অপেক্ষা করুন
    </div>
    <button id="taskOpenBtn" class="btn btn-main"
      style="width:100%" onclick="openTaskLink()">
      লিংক খুলুন
    </button>
    <p id="taskStatus"
      style="font-size:10px;color:#777;margin-top:9px;text-align:center">
      প্রথমে লিংক খুলুন। তারপর এই সাইটে ফিরে এলে verification চলবে।
    </p>
  `;

  $("taskModal").classList.add("show");

  taskStartedAt = Date.now();

  let left = sec;

  $("taskCountdown").textContent = left;

  clearInterval(taskTimer);

  taskTimer = setInterval(() => {
    left--;

    if ($("taskCountdown")) {
      $("taskCountdown").textContent = Math.max(0, left);
    }

    if (left <= 0) {
      clearInterval(taskTimer);

      if ($("taskStatus")) {
        $("taskStatus").textContent =
          "এখন আপনি Task Claim করতে পারবেন।";
      }

      const b = $("taskOpenBtn");

      if (b) b.textContent = "Claim Reward";
      b.onclick = claimTask;
    }
  }, 1000);
}

function openTaskLink() {
  if (!activeTask) return;

  const url = activeTask.t.url || activeTask.t.link;

  if (!url) return toast("Admin task link দেয়নি");

  window.open(url, "_blank", "noopener,noreferrer");

  $("taskStatus").textContent =
    "লিংক খোলা হয়েছে। কাজটি সম্পন্ন করে এই পেজে ফিরে আসুন।";
}

async function claimTask() {
  if (!activeTask) return;

  const id = activeTask.id,
        t = activeTask.t,
        need = Math.max(5, Number(t.duration || 10));

  if (Date.now() - taskStartedAt < need * 1000) {
    return toast("আরও কিছুক্ষণ অপেক্ষা করুন");
  }

  const ref = db.ref("users/" + uid);

  try {
    const result = await ref.transaction(u => {
      if (!u || u.status === "blocked") return u;

      if (u.tasks && u.tasks[id] === dayKey()) return u;

      const reward = Number(t.reward || 0);

      u.balance = Number(u.balance || 0) + reward;
      u.todayIncome = Number(u.todayIncome || 0) + reward;
      u.totalIncome = Number(u.totalIncome || 0) + reward;
      u.tasks = u.tasks || {};
      u.tasks[id] = dayKey();

      return u;
    });

    if (result.committed) {
      await db.ref("taskCompletions/" + uid + "/" + id).set({
        uid,
        taskId: id,
        reward: Number(t.reward || 0),
        completedAt: firebase.database.ServerValue.TIMESTAMP,
        day: dayKey()
      });

      closeM("taskModal");
      toast("Task সম্পন্ন! +৳" + money(t.reward));

    } else {
      toast("এই task আজ ইতিমধ্যে নেওয়া হয়েছে");
    }

  } catch (e) {
    toast("Reward update হয়নি: " + e.message);
  }
}