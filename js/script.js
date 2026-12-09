const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
}
const skillNodes = document.querySelectorAll(".skill-node");
const skillDetail = document.querySelector("#skill-detail");
const xpCounter = document.querySelector("#xp");
if (skillNodes.length && skillDetail && xpCounter) {
  let xp = 0;
  const unlocked = new Set();
  skillNodes.forEach((node) => {
    node.addEventListener("click", () => {
      skillNodes.forEach((item) => item.classList.remove("active"));
      node.classList.add("active");
      skillDetail.innerHTML = `<span>${node.dataset.title}</span><p>${node.dataset.detail}</p>`;
      if (!unlocked.has(node.dataset.title)) {
        unlocked.add(node.dataset.title);
        xp += Number(node.dataset.xp);
        xpCounter.textContent = String(xp);
        xpCounter.animate([{transform:"scale(1)"},{transform:"scale(1.35)",color:"#ef7a45"},{transform:"scale(1)"}], {duration:420});
      }
    });
  });
}
