const search = document.querySelector("#tools input[type=search]");
if (search) {
  const filters = document.querySelectorAll("[data-group]");
  let group = "All";
  function update() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const card of document.querySelectorAll("[data-family]")) {
      card.hidden =
        (group !== "All" && group !== card.dataset.family) ||
        !(card.textContent + " " + card.dataset.topics).toLowerCase().includes(query);
      if (!card.hidden) count++;
    }
    document.getElementById("reset").hidden = count !== 0;
    document.querySelector("output").textContent = count
      ? count + (count === 1 ? " tool" : " tools")
      : "No matches. Try another term or clear the search and filters.";
  }
  for (const button of filters)
    button.onclick = () => {
      group = button.dataset.group;
      for (const item of filters)
        item.setAttribute("aria-pressed", String(item === button));
      update();
    };
  document.getElementById("reset").onclick = () => {
    search.value = "";
    filters[0].click();
    search.focus();
  };
  search.addEventListener("input", update);
  update();
}

const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const player = document.querySelector(".player");
if (player) {
const play = player.querySelector("[data-play]");
const results = player.querySelector(".results");
const steps = [...player.querySelectorAll("[data-step]")];
let current = 0,
  timer,
  started = 0,
  remaining = 5000;
function mode(action) {
  player.dataset.mode = action;
  play.title = action + " example";
  play.setAttribute("aria-label", play.title);
  results.setAttribute("aria-live", action === "Pause" ? "off" : "polite");
}
function show(index) {
  current = index;
  player.dataset.index = String(index);
  for (const [i, button] of steps.entries()) {
    const active = i === index;
    button.setAttribute("aria-pressed", String(active));
    const frame = document.getElementById(button.dataset.step);
    frame.toggleAttribute("inert", !active);
    frame.setAttribute("aria-hidden", String(!active));
  }
}
function pause() {
  if (timer === undefined) return;
  clearTimeout(timer);
  timer = undefined;
  remaining = Math.max(1, remaining - (performance.now() - started));
  for (const animation of player.getAnimations({ subtree: true })) {
    if (
      animation instanceof CSSAnimation &&
      animation.animationName !== "timer"
    )
      animation.finish();
  }
  player.toggleAttribute("data-frozen", true);
  mode("Play");
}
function resume() {
  player.removeAttribute("data-frozen");
  started = performance.now();
  mode("Pause");
  timer = setTimeout(() => {
    timer = undefined;
    remaining = 5000;
    if (current === steps.length - 1) {
      mode("Replay");
      return;
    }
    show(current + 1);
    resume();
  }, remaining);
}
function restartAnimations() {
  for (const animation of player.getAnimations({ subtree: true })) {
    if (
      animation instanceof CSSAnimation &&
      animation.animationName !== "timer"
    )
      animation.currentTime = 0;
  }
}
play.onclick = () => {
  if (timer !== undefined) {
    pause();
    return;
  }
  if (
    player.dataset.mode === "Replay" ||
    (current === steps.length - 1 && remaining === 5000)
  ) {
    show(0);
    restartAnimations();
  }
  resume();
};
steps.forEach(
  (button, index) =>
    (button.onclick = () => {
      pause();
      mode("Play");
      remaining = 5000;
      player.removeAttribute("data-frozen");
      show(index);
      restartAnimations();
    }),
);
player.classList.add("ready");
show(0);
player.addEventListener("focusin", (event) => {
  if (
    event.target.matches(":focus-visible") &&
    !player.contains(event.relatedTarget)
  )
    pause();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("pagehide", pause);
motion.addEventListener("change", pause);
if (!motion.matches && !document.hidden) resume();
else mode("Play");

}
if (document.getElementById("op")) {
  const a = document.getElementById("a"),
    b = document.getElementById("b"),
    op = document.getElementById("op");
  const answer = document.querySelector(".answer");
  function calculate() {
    if (!a.validity.valid || !b.validity.valid) {
      answer.textContent = "Use whole numbers from 0 to 99 for both amounts.";
      answer.dataset.result = "invalid";
      return;
    }
    const left = a.valueAsNumber,
      right = b.valueAsNumber,
      sum = left + right;
    const actual = op.value === "+" ? sum : left - right;
    answer.dataset.result = actual === sum ? "pass" : "fail";
    answer.textContent =
      left +
      " " +
      op.selectedOptions[0].text +
      " " +
      right +
      " = " +
      actual +
      " · Expected " +
      sum +
      " · " +
      (actual === sum ? "Pass" : "Fail");
    if (!motion.matches)
      answer.animate(
        [
          { transform: "translateY(4px)", opacity: 0.7 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 240 },
      );
  }
  for (const field of [a, b, op]) field.addEventListener("input", calculate);
  calculate();
}

for (const question of document.querySelectorAll(".challenge")) {
  const options = question.querySelectorAll("[data-option]");
  for (const button of options) {
    button.hidden = false;
    button.addEventListener("click", () => {
      for (const b of options) b.setAttribute("aria-pressed", String(b === button));
      const answer = question.querySelector("template").content.textContent;
      question.querySelector("[role=status]").textContent =
        (button.dataset.option === "true" ? "Correct. " : "Look again. ") + answer;
    });
  }
}
for (const button of document.querySelectorAll("[data-copy]")) {
  if (!navigator.clipboard) continue;
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      const sample = button.closest(".sample")?.querySelector("code");
      if (!sample?.textContent) throw Error("No code in sample");
      await navigator.clipboard.writeText(sample.textContent);
      button.textContent = "Copied";
    } catch { button.textContent = "Select the text to copy"; }
    setTimeout(() => { button.textContent = "Copy"; }, 2500);
  });
}
for (const input of document.querySelectorAll("[data-filter]")) {
  input.closest("label").hidden=false;
  const rows = document.querySelectorAll("[data-entry]");
  const clear = document.querySelector("[data-clear]");
  if (clear) clear.onclick = () => {
    input.value = "";
    input.dispatchEvent(new Event("input"));
    input.focus();
  };
  input.addEventListener("input", () => {
    if (clear) clear.hidden = !input.value;
    let count=0;
    for (const row of rows) {
      row.hidden = !row.textContent.toLowerCase().includes(input.value.trim().toLowerCase());
      if (!row.hidden) count++;
    }
    document.getElementById("matches").textContent = count ? count + (count === 1 ? " match" : " matches") : "No match. Clear the search or try another task.";
  });
}
