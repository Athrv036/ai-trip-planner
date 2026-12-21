// Compare all 81 combinations of spending tiers. Prefer the highest comfort
// score under budget, breaking ties by cost. Return the minimum if none fit.
function optimize(p, cap) {
  const scale =
    new Map([
      ["Kyoto", 0.85],
      ["Bali", 0.55],
      ["New York", 1.65],
      ["Paris", 1.3],
      ["Santorini", 1.2],
      ["Tokyo", 1],
    ]).get(p.destination) || 1;
  const personDays = p.duration * p.travelers;
  const nights = (p.duration - 1) * Math.ceil(p.travelers / 2);
  const categories = [
    ["Stay", nights, ["Hostel", "Guesthouse", "Hotel"], [45, 90, 160]],
    ["Meals", personDays, ["Groceries", "Cafés", "Restaurants"], [15, 30, 55]],
    ["Transport", personDays, ["Walk", "Transit", "Taxi mix"], [0, 8, 30]],
    [
      "Activities",
      personDays,
      ["Free sights", "One ticket", "Tours"],
      [0, 20, 55],
    ],
  ];
  let choices = [{ score: 0, total: 0, items: [] }];
  for (const [name, count, labels, costs] of categories) {
    if (!count) continue;
    choices = choices.flatMap((c) =>
      costs.map((rate, i) => {
        const price = Math.round(rate * scale * count);
        return {
          score: c.score + [0, 3, 4][i],
          total: c.total + price,
          items: [...c.items, [name, labels[i], price]],
        };
      }),
    );
  }
  choices.sort((a, b) => a.total - b.total);
  return choices.reduce(
    (best, c) => (c.total <= cap && c.score > best.score ? c : best),
    choices[0],
  );
}
if (typeof module !== "undefined") module.exports = optimize;
function budgetPanel(p) {
  const box = node("section", "", "budget");
  const label = node("label", "Group budget · USD");
  const input = node("input");
  input.type = "number";
  input.min = 1;
  input.max = 1000000;
  input.required = true;
  input.value = p.budget || p.duration * p.travelers * 100;
  label.append(input);
  const output = node("div");
  output.setAttribute("aria-live", "polite");
  function update() {
    output.replaceChildren();
    if (!input.validity.valid) {
      output.append("Enter a whole dollar amount from 1 to 1,000,000.");
      return;
    }
    p.budget = Number(input.value);
    const { items, total } = optimize(p, p.budget);
    const delta = p.budget - total;
    output.append(
      node(
        "strong",
        "$" +
          total +
          " estimated · $" +
          Math.abs(delta) +
          (delta < 0 ? " over budget" : " left"),
      ),
    );
    for (const [name, tier, cost] of items) {
      const line = node("div", name + " · " + tier);
      line.append(node("b", "$" + cost));
      output.append(line);
    }
  }
  input.oninput = update;
  update();
  box.append(
    label,
    output,
    node(
      "small",
      "Illustrative spending plan, excluding flights. Assumes two per room. Adjust activities to match the suggested tiers.",
    ),
  );
  return box;
}
function addMap(p, container) {
  if (
    !window.L ||
    !p.days.every(
      (d) => Number.isFinite(d.latitude) && Number.isFinite(d.longitude),
    )
  )
    return;
  const canvas = node("div", "", "map");
  canvas.setAttribute("aria-label", "Daily areas in " + p.destination);
  container.append(
    canvas,
    node("small", "Approximate daily areas · Tap a number to see that day."),
  );
  const map = L.map(canvas, { scrollWheelZoom: false });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  const points = p.days.map((d) => [d.latitude, d.longitude]);
  map.fitBounds(points, { padding: [32, 32], maxZoom: 14 });
  points.forEach((point, i) => {
    const marker = L.marker(point, {
      title: p.days[i].title,
      icon: L.divIcon({
        className: "pin",
        html: String(i + 1),
        iconSize: [30, 30],
      }),
    }).addTo(map);
    marker.on("click", () =>
      document
        .querySelectorAll("#content article")
        [i].scrollIntoView({ block: "start" }),
    );
  });
  const observer = new ResizeObserver(() => map.invalidateSize());
  observer.observe(canvas);
  const cleanup = () => {
    container.cleanup = null;
    observer.disconnect();
    map.remove();
  };
  dialog.addEventListener("close", cleanup, { once: true });
  container.cleanup = () => {
    dialog.removeEventListener("close", cleanup);
    cleanup();
  };
}
