const { DatabaseSync } = require("node:sqlite");
const {
  randomBytes,
  scrypt,
  timingSafeEqual,
  createHash,
} = require("node:crypto");
const derive = require("node:util").promisify(scrypt);
const { rateLimit } = require("express-rate-limit");
const { z } = require("zod");
const credentials = z.strictObject({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,30}$/),
  password: z.string().min(10).max(128),
});
const digest = (token) => createHash("sha256").update(token).digest("hex");
const lifetime = 7 * 86400000;
module.exports = function accounts(app, file, plan) {
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,salt TEXT, verifier BLOB);
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,name TEXT,expires INTEGER);
CREATE TABLE IF NOT EXISTS trips(name TEXT,id INTEGER,data TEXT,PRIMARY KEY(name,id));`);
  const cookie = {
    httpOnly: true,
    sameSite: "strict",
    secure:
      process.env.NODE_ENV === "production" ||
      process.env.SECURE_COOKIE === "true",
    path: "/",
  };
  app.use("/api/account", require("cookie-parser")(), (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET" && req.get("X-Roamly") !== "1")
      return res.sendStatus(403);
    req.sid = digest(String(req.cookies.roamly || ""));
    req.user = db
      .prepare("SELECT name FROM sessions WHERE id=? AND expires>?")
      .get(req.sid, Date.now())?.name;
    next();
  });
  function library(req, res) {
    const trips = req.user
      ? db
          .prepare("SELECT data FROM trips WHERE name=? ORDER BY id DESC")
          .all(req.user)
          .map((row) => JSON.parse(row.data))
      : [];
    res.json({ username: req.user || null, trips });
  }
  app.get("/api/account", library);
  app.post(
    ["/api/account/register", "/api/account/login"],
    rateLimit({
      windowMs: 60000,
      limit: 10,
      message: { error: "Try again in a minute." },
    }),
    async (req, res) => {
      const result = credentials.safeParse(req.body);
      if (!result.success)
        return res
          .status(400)
          .json({
            error:
              "Use 3–30 letters, digits or underscores and a password of 10–128 characters.",
          });
      const { username, password } = result.data;
      const register = req.path.endsWith("/register");
      const row = db.prepare("SELECT * FROM users WHERE name=?").get(username);
      const salt =
        register || !row ? randomBytes(16).toString("hex") : row.salt;
      const hash = await derive(password, salt, 64, {
        N: 32768,
        maxmem: 64 * 1024 * 1024,
      });
      if (register) {
        if (
          !db
            .prepare("INSERT OR IGNORE INTO users VALUES(?,?,?)")
            .run(username, salt, hash).changes
        )
          return res.status(409).json({ error: "Username taken." });
      } else if (!row || !timingSafeEqual(row.verifier, hash))
        return res
          .status(401)
          .json({ error: "Incorrect username or password." });
      const token = randomBytes(32).toString("hex");
      db.prepare("DELETE FROM sessions WHERE expires<=? OR id=?").run(
        Date.now(),
        req.sid,
      );
      db.prepare("INSERT INTO sessions VALUES(?,?,?)").run(
        digest(token),
        username,
        Date.now() + lifetime,
      );
      req.user = username;
      res.cookie("roamly", token, { ...cookie, maxAge: lifetime });
      library(req, res);
    },
  );
  app.post("/api/account/logout", (req, res) => {
    db.prepare("DELETE FROM sessions WHERE id=?").run(req.sid);
    res.clearCookie("roamly", cookie).json({});
  });
  app.use("/api/account/trips", (req, res, next) => {
    if (!req.user || req.get("X-Account") !== req.user)
      return res
        .status(401)
        .json({ error: "Session changed. Refresh and sign in again." });
    next();
  });
  app.put("/api/account/trips", (req, res) => {
    const result = plan.safeParse(req.body);
    if (!result.success)
      return res.status(400).json({ error: "Invalid itinerary." });
    const p = result.data;
    db.prepare("INSERT OR REPLACE INTO trips VALUES(?,?,?)").run(
      req.user,
      p.id,
      JSON.stringify(p),
    );
    library(req, res);
  });
  app.delete("/api/account/trips/:id", (req, res) => {
    db.prepare("DELETE FROM trips WHERE name=? AND id=?").run(
      req.user,
      req.params.id,
    );
    library(req, res);
  });
};
