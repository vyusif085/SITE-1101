const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
}

const themeToggle = document.querySelector(".theme-toggle");

if (themeToggle) {
  const themeKey = "portfolio-theme";
  const darkModePreference = window.matchMedia("(prefers-color-scheme: dark)");
  const themeLabel = themeToggle.querySelector(".theme-label");
  let savedTheme = null;

  try {
    savedTheme = window.localStorage.getItem(themeKey);
  } catch (error) {
    console.error("Unable to read the saved color theme.", error);
  }

  let hasManualPreference = savedTheme === "dark" || savedTheme === "light";
  const applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    themeLabel.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  };

  applyTheme(hasManualPreference ? savedTheme : darkModePreference.matches ? "dark" : "light");

  darkModePreference.addEventListener("change", (event) => {
    if (!hasManualPreference) {
      applyTheme(event.matches ? "dark" : "light");
    }
  });

  themeToggle.addEventListener("click", () => {
    hasManualPreference = true;
    const theme = themeToggle.getAttribute("aria-pressed") === "true" ? "light" : "dark";
    applyTheme(theme);

    try {
      window.localStorage.setItem(themeKey, theme);
    } catch (error) {
      console.error("Unable to save the selected color theme.", error);
    }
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
        xpCounter.animate([{ transform: "scale(1)" }, { transform: "scale(1.35)", color: "#ef7a45" }, { transform: "scale(1)" }], { duration: 420 });
      }
    });
  });
}
