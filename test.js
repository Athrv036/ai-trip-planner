const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./server");
const input = { destination: "Kyoto", duration: 3, travelers: 2 };
async function setup(t, options = {}) {
  const server = createApp({ key: "", ...options }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port;
  return (body, route = "/api/plan") =>
    fetch(
      url + route,
      body
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : {},
    );
}
test("assets and all curated guides work without secrets", async (t) => {
  const request = await setup(t);
  for (const path of ["/", "/icons.js", "/font.woff2", "/app.js", "/style.css"])
    assert.equal((await request(null, path)).status, 200);
  const { ai, places } = await (await request(null, "/api/places")).json();
  assert.equal(ai, false);
  assert.equal(places.length, 6);
  for (const place of places) {
    const result = await (
      await request({
        ...input,
        duration: 5,
        destination: place.name.toLowerCase(),
      })
    ).json();
    assert.equal(result.days.length, 5);
    for (const day of result.days)
      for (const field of ["title", "morning", "afternoon", "evening"])
        assert.ok(day[field]);
    assert.equal(result.source, "Curated guide");
  }
  assert.equal((await request({ ...input, destination: "Seoul" })).status, 422);
});
test("invalid or unexpected fields are rejected before AI calls", async (t) => {
  let calls = 0;
  const request = await setup(t, { key: "test", provider: () => calls++ });
  for (const bad of [
    { destination: "   " },
    { destination: "<img>" },
    { duration: 0 },
    { duration: 6 },
    { travelers: 11 },
    { travelers: 1.1 },
    { extra: true },
  ]) {
    assert.equal((await request({ ...input, ...bad })).status, 400);
  }
  assert.equal(calls, 0);
});
test("structured model output is checked and failures are handled", async (t) => {
  const request = await setup(t, { key: "test" });
  const original = global.fetch;
  let days = [
    {
      title: "Temples",
      latitude: 35,
      longitude: 135,
      morning: "Temple",
      afternoon: "Garden",
      evening: "River",
    },
  ];
  t.mock.method(global, "fetch", (url, options) => {
    if (!url.startsWith("https://api.openai.com/"))
      return original(url, options);
    assert.equal(JSON.parse(options.body).response_format.type, "json_schema");
    return Response.json({
      choices: [{ message: { content: JSON.stringify({ days }) } }],
    });
  });
  const result = await (await request({ ...input, duration: 1 })).json();
  assert.equal(result.source, "AI generated");
  assert.deepEqual(result.days, days);
  days = [];
  const fallback = await (await request(input)).json();
  assert.equal(fallback.source, "Curated guide");
  assert.equal(fallback.days.length, 3);
  assert.equal((await request({ ...input, destination: "Seoul" })).status, 503);
});
test("rate limit applies to the planning endpoint", async (t) => {
  const request = await setup(t);
  for (let i = 0; i < 15; i++) assert.equal((await request(input)).status, 200);
  assert.equal((await request(input)).status, 429);
});
test("group budget selects affordable tiers or reports minimum", () => {
  const optimize = require("./public/planner");
  assert.equal(optimize(input, 350).total, 347);
  assert.ok(optimize(input, 1).total > 1);
  assert.ok(
    optimize({ ...input, duration: 1 }, 100).items.every(
      ([name]) => name !== "Stay",
    ),
  );
  for (let cap = 120; cap <= 900; cap += 10) {
    const r = optimize(input, cap);
    assert.equal(
      r.total,
      r.items.reduce((sum, item) => sum + item[2], 0),
    );
    assert.ok(r.total <= cap || r.total === optimize(input, 1).total);
  }
});
test("register, isolate trips, revoke sessions and restore trips after login", async (t) => {
  const server = createApp({ key: "" }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port;
  const request = (route, method = "GET", data, cookie = "", user = "alice") =>
    fetch(base + "/api/account" + route, {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Roamly": "1",
        "X-Account": user,
        cookie,
      },
      body: JSON.stringify(data),
    });
  const alice = { username: "alice", password: "sample long password" };
  const getCookie = (res) => res.headers.get("set-cookie").split(";")[0];
  const a = getCookie(await request("/register", "POST", alice));
  const b = getCookie(
    await request("/register", "POST", { ...alice, username: "bob" }),
  );
  const trip = await (
    await fetch(base + "/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
  ).json();
  assert.equal(
    (await request("/trips", "PUT", { ...trip, id: 1, budget: 350 }, a)).status,
    200,
  );
  assert.equal((await request("/trips/1", "DELETE", undefined, b)).status, 401);
  assert.deepEqual(
    (await (await request("/trips/1", "DELETE", undefined, b, "bob")).json())
      .trips,
    [],
  );
  await request("/logout", "POST", {}, a);
  assert.equal(
    (await (await request("", "GET", undefined, a)).json()).username,
    null,
  );
  assert.equal(
    (
      await request("/login", "POST", {
        ...alice,
        password: "incorrect password",
      })
    ).status,
    401,
  );
  const restored = await (await request("/login", "POST", alice)).json();
  assert.equal(restored.trips[0].budget, 350);
});
