const search = document.querySelector("input");
if (search) {
  const filters = document.querySelectorAll("[data-group]");
  let group = "All";
  function update() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const card of document.querySelectorAll("[data-family]")) {
      card.hidden = (group !== "All" && group !== card.dataset.family) ||
        !card.textContent.toLowerCase().includes(query);
      if (!card.hidden) count++;
    }
    document.querySelector("output").textContent = count ? count + (count === 1 ? " tool" : " tools") : "No matches. Try another term or select All.";
  }
  for (const button of filters) button.onclick = () => {
    group = button.dataset.group;
    for (const item of filters) item.setAttribute("aria-pressed", String(item === button));
    update();
  };
  search.addEventListener("input", update);
  update();
}
const steps = document.querySelectorAll("[data-step]");
steps.forEach(button => button.onclick = () => {
  for (const item of steps) {
    item.setAttribute("aria-pressed", String(item === button));
    document.getElementById(item.dataset.step).hidden = item !== button;
  }
});
