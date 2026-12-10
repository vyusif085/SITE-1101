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

const circuitGame = document.querySelector(".circuit-game");

if (circuitGame) {
  const gateChoices = [...circuitGame.querySelectorAll(".gate-choice")];
  const truthRows = circuitGame.querySelector("#truth-rows");
  const scoreDisplay = circuitGame.querySelector("#circuit-score");
  const energyDisplay = circuitGame.querySelector("#circuit-energy");
  const roundDisplay = circuitGame.querySelector("#circuit-round");
  const progressBar = circuitGame.querySelector("#circuit-progress");
  const missionStatus = circuitGame.querySelector("#mission-status");
  const feedback = circuitGame.querySelector("#circuit-feedback");
  const startButton = circuitGame.querySelector("#circuit-start");

  if (gateChoices.length && truthRows && scoreDisplay && energyDisplay && roundDisplay && progressBar && missionStatus && feedback && startButton) {
    const inputs = [[0, 0], [0, 1], [1, 0], [1, 1]];
    const gates = {
      AND: {
        output: (a, b) => a && b,
        explanation: "AND turns on only when both inputs are 1."
      },
      OR: {
        output: (a, b) => a || b,
        explanation: "OR turns on when at least one input is 1."
      },
      XOR: {
        output: (a, b) => a !== b,
        explanation: "XOR turns on when the two inputs are different."
      },
      NOT: {
        output: (a) => !a,
        explanation: "NOT flips input A; input B does not affect its output."
      }
    };

    let rounds = [];
    let roundIndex = 0;
    let score = 0;
    let energy = 3;
    let streak = 0;
    let missionActive = false;
    let transitionTimer;

    const updateStats = () => {
      scoreDisplay.textContent = String(score);
      energyDisplay.textContent = `${energy} / 3`;
    };

    const setChoicesEnabled = (enabled) => {
      gateChoices.forEach((choice) => {
        choice.disabled = !enabled;
      });
    };

    const renderRound = () => {
      const gate = rounds[roundIndex];
      roundDisplay.textContent = `Sector ${roundIndex + 1} / ${rounds.length}`;
      progressBar.value = roundIndex;
      truthRows.replaceChildren(...inputs.map(([a, b]) => {
        const row = document.createElement("tr");
        const inputA = document.createElement("th");
        const inputB = document.createElement("td");
        const outputCell = document.createElement("td");
        const output = Number(gates[gate].output(a, b));
        const outputSignal = document.createElement("span");

        inputA.scope = "row";
        inputA.textContent = String(a);
        inputB.textContent = String(b);
        outputSignal.className = `output-signal${output ? " signal-on" : ""}`;
        outputSignal.textContent = String(output);
        outputSignal.setAttribute("aria-label", output ? "Signal on, 1" : "Signal off, 0");
        outputCell.append(outputSignal);
        row.append(inputA, inputB, outputCell);
        return row;
      }));
      feedback.textContent = "Study all four rows, then choose the gate that matches.";
      setChoicesEnabled(true);
    };

    const finishMission = (rescued) => {
      missionActive = false;
      setChoicesEnabled(false);
      startButton.disabled = false;
      startButton.textContent = "Play again";
      if (rescued) {
        roundDisplay.textContent = "Rescue complete";
        progressBar.value = rounds.length;
        missionStatus.textContent = "Rover YV-01 is safely home. Great signal decoding!";
        feedback.textContent = `Mission complete! Final score: ${score}. You brought the rover home with ${energy} energy ${energy === 1 ? "cell" : "cells"} left.`;
      } else {
        roundDisplay.textContent = "Signal lost";
        missionStatus.textContent = "The rover ran out of energy. Recalibrate and try again.";
        feedback.textContent = `Mission failed at sector ${roundIndex + 1}. Review the gate patterns and launch another rescue.`;
      }
    };

    const startMission = () => {
      window.clearTimeout(transitionTimer);
      rounds = Object.keys(gates);
      for (let index = rounds.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [rounds[index], rounds[randomIndex]] = [rounds[randomIndex], rounds[index]];
      }
      roundIndex = 0;
      score = 0;
      energy = 3;
      streak = 0;
      missionActive = true;
      updateStats();
      startButton.disabled = true;
      missionStatus.textContent = "Signal acquired. Decode each gate to guide the rover through the storm.";
      renderRound();
    };

    gateChoices.forEach((choice) => {
      choice.addEventListener("click", () => {
        if (!missionActive) {
          return;
        }

        setChoicesEnabled(false);
        const selectedGate = choice.dataset.gate;
        const correct = selectedGate === rounds[roundIndex];

        if (correct) {
          streak += 1;
          score += 100 + (streak - 1) * 25;
          feedback.textContent = `Correct! ${gates[selectedGate].explanation} +${100 + (streak - 1) * 25} points.`;
          missionStatus.textContent = "Gate decoded. The rover moves closer to home.";
        } else {
          energy -= 1;
          streak = 0;
          const answer = rounds[roundIndex];
          feedback.textContent = `Not quite - it was ${answer}. ${gates[answer].explanation} One energy cell lost.`;
          missionStatus.textContent = "Signal mismatch. The rover lost an energy cell, but the mission continues.";
        }

        updateStats();
        progressBar.value = roundIndex + 1;
        transitionTimer = window.setTimeout(() => {
          if (energy === 0) {
            finishMission(false);
          } else if (roundIndex === rounds.length - 1) {
            finishMission(true);
          } else {
            roundIndex += 1;
            renderRound();
          }
        }, 1400);
      });
    });

    startButton.addEventListener("click", startMission);
  }
}
