let username = null;
const $ = (id) => document.getElementById(id);
const destination = $("destination"),
  suggestions = $("suggestions"),
  cards = $("cards"),
  dialog = document.querySelector("dialog"),
  content = $("content"),
  form = document.querySelector("form");
let places = [],
  ai = false,
  bookmarks = [],
  trips = [];
try {
  const data = JSON.parse(localStorage.getItem("roamly-v1"));
  if (data) {
    bookmarks = data.bookmarks;
    trips = data.trips;
  }
} catch {}
let guestTrips = trips;
function persist() {
  try {
    localStorage.setItem(
      "roamly-v1",
      JSON.stringify({ bookmarks, trips: username ? guestTrips : trips }),
    );
  } catch {
    alert(
      "Browser storage is unavailable. Changes will last only for this visit.",
    );
  }
}
function node(tag, text, cls = "") {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
}
function icon(name) {
  const i = node("i");
  i.dataset.lucide = name;
  return i;
}
function button(text, handler, cls = "", symbol) {
  const el = node("button", text, cls);
  el.type = "button";
  if (symbol) el.prepend(icon(symbol));
  el.onclick = handler;
  return el;
}
function renderIcons() {
  lucide.createIcons({ attrs: { "aria-hidden": "true" } });
}
for (const [id, max, initial, label] of [
  ["duration", 5, 3, "day"],
  ["travelers", 10, 2, "traveler"],
]) {
  for (let i = 1; i <= max; i++)
    $(id).add(
      new Option(
        i + " " + label + (i === 1 ? "" : "s"),
        i,
        false,
        i === initial,
      ),
    );
}
function choose(name) {
  dialog.close();
  destination.value = name;
  suggestions.hidden = true;
  $("error").textContent = "";
  $("duration").focus();
  form.scrollIntoView({ block: "center" });
}
function suggest() {
  const term = destination.value.trim().toLowerCase();
  const matches = places.filter((p) =>
    (p.name + ", " + p.country).toLowerCase().includes(term),
  );
  suggestions.replaceChildren(
    ...matches.map((p) =>
      button(p.name + ", " + p.country, () => choose(p.name), "", "map-pin"),
    ),
  );
  suggestions.hidden = !matches.length;
  renderIcons();
}
destination.onfocus = suggest;
destination.oninput = () => {
  $("error").textContent = "";
  suggest();
};
form.onkeydown = (e) => {
  if (e.key === "Escape") suggestions.hidden = true;
};
for (const type of ["focusin", "pointerdown"])
  document.addEventListener(type, (e) => {
    if (!e.target.closest(".destination")) suggestions.hidden = true;
  });
function drawCards() {
  cards.replaceChildren();
  for (const p of places) {
    const card = node("div", "", "card");
    const open = button(p.name, () => choose(p.name), "open");
    const country = node("span", p.country);
    country.prepend(icon("map-pin"));
    const image = node("img");
    image.alt = "";
    image.src = "/images/" + p.image + "-card.webp";
    open.append(image, country);
    const save = button(
      "",
      () => {
        if (bookmarks.includes(p.name))
          bookmarks = bookmarks.filter((name) => name !== p.name);
        else bookmarks.push(p.name);
        persist();
        save.setAttribute("aria-pressed", bookmarks.includes(p.name));
      },
      "save",
      "bookmark",
    );
    save.setAttribute("aria-label", "Bookmark " + p.name);
    save.setAttribute("aria-pressed", bookmarks.includes(p.name));
    card.append(open, save);
    cards.append(card);
  }
  renderIcons();
}
function scrollCards(dir) {
  const end = cards.scrollWidth - cards.clientWidth;
  const step = cards.children[1].offsetLeft - cards.children[0].offsetLeft;
  let left = cards.scrollLeft + dir * step;
  if (dir > 0 && cards.scrollLeft >= end - 2) left = 0;
  if (dir < 0 && cards.scrollLeft <= 2) left = end;
  cards.scrollTo({ left, behavior: "smooth" });
}
$("next").onclick = () => scrollCards(1);
$("prev").onclick = () => scrollCards(-1);
function show(title, ...nodes) {
  $("heading").textContent = title;
  content.querySelector(".mapBox")?.cleanup?.();
  content.replaceChildren(...nodes);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  renderIcons();
}
$("close").onclick = () => dialog.close();
$("help").onclick = () =>
  show(
    "How it works",
    node("h3", "1. Choose a destination"),
    node(
      "p",
      ai
        ? "Enter a city or select a featured place."
        : "This demo includes " +
            places.map((p) => p.name).join(", ") +
            ". Choose one to try it.",
    ),
    node("h3", "2. Plan your days"),
    node(
      "p",
      ai
        ? "We send your destination, duration and group size to OpenAI. Featured places also have backup guides."
        : "Select 1–5 days from a curated guide. Group size appears on your itinerary. AI generation is off in this demo.",
    ),
    node("h3", "3. Keep your favorites"),
    node(
      "p",
      "Open My trips to sign in and save plans across devices. Bookmarks stay on this browser. Select a stop for directions or print your plan to PDF.",
    ),
  );
function summary(p) {
  return [
    p.duration + " day" + (p.duration === 1 ? "" : "s"),
    p.travelers + " traveler" + (p.travelers === 1 ? "" : "s"),
  ].join(" · ");
}
function library() {
  const nodes = [];
  if (trips.length)
    nodes.push(
      node("h3", "Itineraries"),
      ...trips.map((p) =>
        button(
          p.destination + " · " + summary(p),
          () => itinerary({ ...p }),
          "row",
          "calendar-days",
        ),
      ),
    );
  if (bookmarks.length)
    nodes.push(
      node("h3", "Bookmarked places"),
      ...bookmarks.map((name) =>
        button(name, () => choose(name), "row", "map-pin"),
      ),
    );
  if (!nodes.length)
    nodes.push(
      node(
        "p",
        "Your saved itineraries and bookmarked destinations will appear here. Bookmarks stay on this browser.",
      ),
      button(
        "Explore destinations",
        () => {
          dialog.close();
          $("explore").scrollIntoView();
        },
        "row",
        "compass",
      ),
    );
  show(
    "My trips",
    button(
      username ? "Sign out · " + username : "Sign in or create account",
      username ? logout : () => signIn(),
      "row",
      "user",
    ),
    ...nodes,
  );
}
$("saved").onclick = library;
function itinerary(p) {
  const actions = node("div", "", "actions");
  const saved = trips.some((t) => t.id === p.id);
  actions.append(
    button(
      saved ? "Remove from trips" : "Save trip",
      async (event) => {
        if (!saved && !budget.querySelector("input").reportValidity()) return;
        if (username) {
          const btn = event.currentTarget;
          btn.disabled = true;
          try {
            const data = await account(
              saved ? "/trips/" + p.id : "/trips",
              saved ? "DELETE" : "PUT",
              saved ? undefined : p,
            );
            trips = data.trips;
            if (btn.isConnected && dialog.open) itinerary(p);
          } catch (e) {
            alert(e.message);
          } finally {
            btn.disabled = false;
          }
          return;
        }
        if (saved) trips = trips.filter((t) => t.id !== p.id);
        else trips.unshift({ ...p });
        guestTrips = trips;
        persist();
        itinerary(p);
      },
      "primary",
      saved ? "bookmark-check" : "bookmark",
    ),
    button("Print / PDF", () => window.print(), "", "printer"),
  );
  const days = p.days.map((day, index) => {
    const article = node("article");
    article.append(node("h3", "Day " + (index + 1) + " · " + day.title));
    for (const time of ["morning", "afternoon", "evening"]) {
      const link = node("a", day[time], "row");
      link.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(day[time] + ", " + p.destination);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.prepend(node("span", time[0].toUpperCase() + time.slice(1)));
      link.append(icon("arrow-up-right"));
      article.append(link);
    }
    return article;
  });
  const mapBox = node("section", "", "mapBox");
  const budget = budgetPanel(p);
  if (saved)
    actions.append(
      button(
        "Update budget",
        async () => {
          if (!budget.querySelector("input").reportValidity()) return;
          try {
            if (username) trips = (await account("/trips", "PUT", p)).trips;
            else {
              trips = trips.map((t) => (t.id === p.id ? p : t));
              guestTrips = trips;
              persist();
            }
            library();
          } catch (e) {
            alert(e.message);
          }
        },
        "",
        "wallet",
      ),
    );
  show(
    p.destination,
    node("div", summary(p) + " · " + p.source, "meta"),
    actions,
    mapBox,
    budget,
    ...days,
    node("p", "Check opening times and reservations before you go."),
  );
  addMap(p, mapBox);
}
form.onsubmit = async (e) => {
  e.preventDefault();
  suggestions.hidden = true;
  const submit = form.querySelector("[type=submit]");
  submit.disabled = true;
  submit.querySelector("span").textContent = "Planning…";
  $("error").textContent = "";
  try {
    const result = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destination: destination.value,
        duration: Number($("duration").value),
        travelers: Number($("travelers").value),
      }),
    });
    const data = await result.json();
    if (!result.ok) {
      $("error").textContent = data.error;
      return;
    }
    itinerary({ ...data, id: Date.now() });
  } catch {
    $("error").textContent = "Could not load your trip. Please try again.";
  } finally {
    submit.disabled = false;
    submit.querySelector("span").textContent = "Plan my trip";
  }
};
renderIcons();
$("saved").disabled = true;
account()
  .then((data) => {
    if (data.username) {
      username = data.username;
      trips = data.trips;
    }
  })
  .catch(() => {
    $("error").textContent = "Accounts unavailable. Using guest mode.";
  })
  .finally(() => {
    $("saved").disabled = false;
  });
fetch("/api/places")
  .then((response) => response.json())
  .then((data) => {
    places = data.places;
    ai = data.ai;
    drawCards();
    if (ai)
      document.querySelector(".intro>p").textContent =
        "Create a personalized day-by-day itinerary with AI.";
    else destination.placeholder = "Choose a destination";
    if (document.activeElement === destination) suggest();
  })
  .catch(() => {
    $("error").textContent = "Could not load destinations. Please refresh.";
  });

async function account(path = "", method = "GET", body) {
  const response = await fetch("/api/account" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Roamly": "1",
      "X-Account": username || "",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error || "Please try again.");
  return data;
}
function signIn(register = false) {
  const fields = node("form", "", "auth");
  const user = node("input"),
    password = node("input");
  user.placeholder = "Username";
  user.autocomplete = "username";
  password.type = "password";
  password.placeholder = "Password";
  password.autocomplete = register ? "new-password" : "current-password";
  for (const el of [user, password]) {
    el.required = true;
    el.setAttribute("aria-label", el.placeholder);
  }
  const error = node("p");
  error.setAttribute("role", "alert");
  const submit = node(
    "button",
    register ? "Create account" : "Sign in",
    "primary",
  );
  fields.append(
    user,
    password,
    error,
    submit,
    button(register ? "Already registered? Sign in" : "Create an account", () =>
      signIn(!register),
    ),
  );
  fields.onsubmit = async (e) => {
    e.preventDefault();
    submit.disabled = true;
    try {
      const data = await account(register ? "/register" : "/login", "POST", {
        username: user.value,
        password: password.value,
      });
      username = data.username;
      trips = data.trips;
      library();
    } catch (err) {
      error.textContent = err.message;
    } finally {
      submit.disabled = false;
    }
  };
  show(
    register ? "Create account" : "Sign in",
    node(
      "p",
      "Use 3–30 letters, digits or underscores and a password of at least 10 characters. Guest trips stay on this browser.",
    ),
    fields,
  );
}
async function logout() {
  try {
    await account("/logout", "POST");
    location.reload();
  } catch (e) {
    alert(e.message);
  }
}
