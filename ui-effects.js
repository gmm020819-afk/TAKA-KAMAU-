function hideLoader() {
  const loader = document.getElementById("pageLoader");
  if (loader) loader.classList.add("fade-out");
}

// Particles generator
(function() {
  const particleBox = document.getElementById("novaParticles");
  if (!particleBox) return;

  for (let i = 0; i < 45; i++) {
    const p = document.createElement("span");
    p.className = "nova-particle";
    p.style.left = Math.random() * 100 + "%";
    p.style.animationDuration = (8 + Math.random() * 15) + "s";
    p.style.animationDelay = (-Math.random() * 20) + "s";
    p.style.opacity = Math.random() * 0.8;
    p.style.width = (2 + Math.random() * 3) + "px";
    p.style.height = p.style.width;
    particleBox.appendChild(p);
  }
})();

// Password show/hide toggle
document.querySelectorAll("[data-eye]").forEach(btn => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.eye);
    if (input) input.type = input.type === "password" ? "text" : "password";
  });
});

// Password strength meter for register
const regPassInput = document.getElementById("regPass");

if (regPassInput) {
  const strengthBars = document.querySelectorAll(".nova-strength span");
  const strengthText = document.getElementById("strengthText");

  regPassInput.addEventListener("input", () => {
    const value = regPassInput.value;
    let score = 0;

    if (value.length >= 6) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    const names = ["Not entered", "Weak", "Fair", "Good", "Strong"];
    const colors = ["#303149", "#ef5350", "#f5a623", "#38bdf8", "#4ade80"];

    strengthBars.forEach((bar, index) => {
      bar.style.background = index < score ? colors[score] : "#303149";
      bar.style.transform = index < score ? "scaleY(1.5)" : "scaleY(1)";
    });

    if (strengthText) {
      strengthText.textContent = "Password strength: " + names[score];
    }
  });
}

// 3D Card tilt on desktop
const novaCard = document.getElementById("novaMainCard");

if (novaCard && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
  novaCard.addEventListener("mousemove", e => {
    const rect = novaCard.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 7;
    const rotateX = (0.5 - y) * 7;

    novaCard.style.transform =
      `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  novaCard.addEventListener("mouseleave", () => {
    novaCard.style.transform =
      "perspective(1200px) rotateX(0deg) rotateY(0deg)";
  });
}

// Ripple effect on auth submit buttons
document.querySelectorAll("#auth .nova-submit").forEach(button => {
  button.addEventListener("click", e => {
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    const size = Math.max(rect.width, rect.height);

    ripple.style.cssText =
      `position:absolute;width:${size}px;height:${size}px;left:${e.clientX - rect.left - size / 2}px;top:${e.clientY - rect.top - size / 2}px;border-radius:50%;background:rgba(255,255,255,.22);transform:scale(0);animation:novaRipple .65s ease-out;pointer-events:none;z-index:1;`;

    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
});