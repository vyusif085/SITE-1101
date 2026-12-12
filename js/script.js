const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

document.documentElement.classList.add("js-ready");

const revealTargets = document.querySelectorAll(
  ".profile-card, .directory-card, .page-heading, .education-section, .education-item, .achievements-section, .achievement-card, .game-section, .skill-node, .project-card, .projects-section, .portfolio-game, .circuit-game, .mission-panel"
);

revealTargets.forEach((target, index) => {
  target.classList.add("js-reveal");
  target.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 110}ms`);
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px" });

  revealTargets.forEach((target) => revealObserver.observe(target));
} else {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
}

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

(() => {
  const game = document.querySelector(".line-game");

  if (!game) {
    return;
  }

  const canvas = game.querySelector("#line-game-canvas");
  const status = game.querySelector("#line-game-status");
  const timeDisplay = game.querySelector("#line-game-time");
  const progressDisplay = game.querySelector("#line-game-progress");
  const startButton = game.querySelector("#line-game-start");
  const controlButtons = [...game.querySelectorAll("[data-drive]")];
  const context = canvas && canvas.getContext("2d");

  if (!canvas || !status || !timeDisplay || !progressDisplay || !startButton || !context || !controlButtons.length) {
    console.error("The line-following game could not initialize because required elements or canvas support are missing.");
    if (status) {
      status.textContent = "This browser could not load the line-following game.";
    }
    return;
  }

  const width = 720;
  const height = 440;
  const route = [
    { x: 80, y: 360 },
    { x: 80, y: 100 },
    { x: 240, y: 100 },
    { x: 240, y: 320 },
    { x: 420, y: 320 },
    { x: 420, y: 100 },
    { x: 600, y: 100 },
    { x: 600, y: 380 },
    { x: 660, y: 380 }
  ];
  const keys = new Set();
  const robot = { x: route[0].x, y: route[0].y, angle: -Math.PI / 2, speed: 0 };
  let running = false;
  let lastFrame = 0;
  let startTime = 0;
  let checkpoint = 0;
  let animationFrame = 0;

  const themeColor = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  const draw = () => {
    const pixelRatio = window.devicePixelRatio || 1;
    if (canvas.width !== width * pixelRatio || canvas.height !== height * pixelRatio) {
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
    }
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = themeColor("--soft-bg");
    context.fillRect(0, 0, width, height);

    context.strokeStyle = themeColor("--line");
    context.lineWidth = 58;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    route.forEach((point, index) => {
      if (index === 0) {
        context.moveTo(point.x, point.y);
      } else {
        context.lineTo(point.x, point.y);
      }
    });
    context.stroke();

    context.strokeStyle = themeColor("--ink");
    context.lineWidth = 46;
    context.beginPath();
    route.forEach((point, index) => {
      if (index === 0) {
        context.moveTo(point.x, point.y);
      } else {
        context.lineTo(point.x, point.y);
      }
    });
    context.stroke();

    context.strokeStyle = themeColor("--orange");
    context.lineWidth = 2;
    context.setLineDash([9, 11]);
    context.beginPath();
    route.forEach((point, index) => {
      if (index === 0) {
        context.moveTo(point.x, point.y);
      } else {
        context.lineTo(point.x, point.y);
      }
    });
    context.stroke();
    context.setLineDash([]);

    context.fillStyle = themeColor("--green");
    context.beginPath();
    context.arc(route[0].x, route[0].y, 10, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = themeColor("--orange-dark");
    context.fillRect(route[route.length - 1].x - 3, route[route.length - 1].y - 34, 6, 68);
    context.fillStyle = themeColor("--orange");
    context.beginPath();
    context.moveTo(route[route.length - 1].x, route[route.length - 1].y - 34);
    context.lineTo(route[route.length - 1].x + 30, route[route.length - 1].y - 24);
    context.lineTo(route[route.length - 1].x, route[route.length - 1].y - 14);
    context.closePath();
    context.fill();

    context.save();
    context.translate(robot.x, robot.y);
    context.rotate(robot.angle);
    context.fillStyle = themeColor("--orange");
    context.strokeStyle = themeColor("--ink");
    context.lineWidth = 2;
    context.beginPath();
    context.rect(-15, -11, 30, 22);
    context.fill();
    context.stroke();
    context.fillStyle = themeColor("--ink");
    context.fillRect(5, -7, 5, 14);
    context.restore();
  };

  const distanceToRoute = (point) => {
    let closestDistance = Infinity;
    let closestSegment = 0;

    for (let index = 0; index < route.length - 1; index += 1) {
      const start = route[index];
      const end = route[index + 1];
      const deltaX = end.x - start.x;
      const deltaY = end.y - start.y;
      const segmentLengthSquared = deltaX * deltaX + deltaY * deltaY;
      const projection = Math.max(0, Math.min(1, ((point.x - start.x) * deltaX + (point.y - start.y) * deltaY) / segmentLengthSquared));
      const nearestX = start.x + projection * deltaX;
      const nearestY = start.y + projection * deltaY;
      const distance = Math.hypot(point.x - nearestX, point.y - nearestY);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestSegment = index;
      }
    }

    return { distance: closestDistance, segment: closestSegment };
  };

  const endGame = (completed) => {
    running = false;
    keys.clear();
    startButton.textContent = "Try again";
    if (completed) {
      progressDisplay.textContent = "100%";
    }
    status.textContent = completed
      ? `Finish reached in ${((performance.now() - startTime) / 1000).toFixed(1)} seconds. Great driving!`
      : "The robot left the line. Try again and steer gently around the corners.";
  };

  const frame = (timestamp) => {
    if (!running) {
      return;
    }

    const delta = Math.min((timestamp - lastFrame) / 1000, 0.05);
    lastFrame = timestamp;
    const steering = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
    robot.angle += steering * 2.8 * delta;
    if (keys.has("ArrowUp")) {
      robot.speed = Math.min(robot.speed + 50 * delta, 125);
    } else if (keys.has("ArrowDown")) {
      robot.speed = Math.max(robot.speed - 100 * delta, 0);
    } else {
      robot.speed += (85 - robot.speed) * Math.min(2 * delta, 1);
    }
    robot.x += Math.cos(robot.angle) * robot.speed * delta;
    robot.y += Math.sin(robot.angle) * robot.speed * delta;

    const nearest = distanceToRoute(robot);
    checkpoint = Math.max(checkpoint, nearest.segment);
    const percent = Math.min(100, Math.round((checkpoint / (route.length - 1)) * 100));
    progressDisplay.textContent = `${percent}%`;
    timeDisplay.textContent = `${((timestamp - startTime) / 1000).toFixed(1)}s`;

    if (nearest.distance > 36 || robot.x < 0 || robot.x > width || robot.y < 0 || robot.y > height) {
      draw();
      endGame(false);
      return;
    }

    draw();
    if (Math.hypot(robot.x - route[route.length - 1].x, robot.y - route[route.length - 1].y) < 25 && checkpoint >= route.length - 2) {
      endGame(true);
      return;
    }

    animationFrame = window.requestAnimationFrame(frame);
  };

  const startGame = () => {
    window.cancelAnimationFrame(animationFrame);
    robot.x = route[0].x;
    robot.y = route[0].y;
    robot.angle = -Math.PI / 2;
    robot.speed = 85;
    checkpoint = 0;
    keys.clear();
    running = true;
    startTime = performance.now();
    lastFrame = startTime;
    timeDisplay.textContent = "0.0s";
    progressDisplay.textContent = "0%";
    status.textContent = "Challenge started. Steer with ← and →; ↑ speeds up and ↓ brakes.";
    startButton.textContent = "Restart challenge";
    draw();
    animationFrame = window.requestAnimationFrame(frame);
  };

  document.addEventListener("keydown", (event) => {
    if (running && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      keys.add(event.key);
    }
  });

  document.addEventListener("keyup", (event) => {
    keys.delete(event.key);
  });

  window.addEventListener("blur", () => keys.clear());

  controlButtons.forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (running) {
        keys.add(button.dataset.drive);
        button.setPointerCapture(event.pointerId);
      }
    });
    button.addEventListener("pointerup", () => keys.delete(button.dataset.drive));
    button.addEventListener("pointercancel", () => keys.delete(button.dataset.drive));
    button.addEventListener("lostpointercapture", () => keys.delete(button.dataset.drive));
  });

  startButton.addEventListener("click", startGame);
  draw();
})();
