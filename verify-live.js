const { createApp } = require("./server");
if (!process.env.OPENAI_API_KEY) {
  console.error(
    "Set OPENAI_API_KEY in the server environment to verify live planning.",
  );
  process.exitCode = 1;
} else {
  const server = createApp().listen(0, "127.0.0.1", async () => {
    try {
      const res = await fetch(
        "http://127.0.0.1:" + server.address().port + "/api/plan",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            destination: "Lisbon",
            duration: 1,
            travelers: 2,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok || data.source !== "AI generated" || data.days.length !== 1)
        throw Error(
          "No verified AI response. Check provider access, billing and connectivity.",
        );
      console.log("Verified a live structured itinerary for Lisbon.");
    } catch (err) {
      console.error(err.message);
      process.exitCode = 1;
    } finally {
      server.close();
    }
  });
}
