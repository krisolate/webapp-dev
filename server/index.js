import { postsRouter } from "./posts.js";
import express from "express";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import pg from "pg";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { passwordErrors } from "../src/password.js";

const derive = promisify(scrypt);
const { DATABASE_URL, JWT_SECRET } = process.env;
if (!DATABASE_URL || !JWT_SECRET || JWT_SECRET.length < 32)
  throw Error(
    "Configure DATABASE_URL and a random JWT_SECRET of at least 32 characters.",
  );
const db = new pg.Pool({ connectionString: DATABASE_URL });
await db.query(`CREATE TABLE IF NOT EXISTS users (
 id SERIAL PRIMARY KEY,
 email TEXT UNIQUE NOT NULL,
 password_hash TEXT NOT NULL
)`);

const app = express();
const cookie = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/api",
};
app.use(cookieParser());
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.method === "POST" && !req.is("application/json"))
    return res.status(415).json({ error: "Expected JSON." });
  next();
});
app.use(express.json({ limit: "8kb" }));

function authenticate(res, user, status = 200) {
  const token = jwt.sign({}, JWT_SECRET, {
    subject: String(user.id),
    expiresIn: "1h",
    algorithm: "HS256",
  });
  res.cookie("access", token, { ...cookie, maxAge: 3600000 });
  res.status(status).json({ email: user.email });
}

app.post(["/api/signup", "/api/login"], async (req, res) => {
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password = req.body?.password;
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    typeof password !== "string" ||
    !password
  )
    return res.status(400).json({ error: "Enter a valid email and password." });
  if (req.path === "/api/signup") {
    const errors = passwordErrors(password);
    if (errors.length) return res.status(400).json({ error: errors.join(" ") });
    const salt = randomBytes(16).toString("hex");
    const hash = await derive(password, salt, 64);
    const { rows } = await db.query(
      "INSERT INTO users(email,password_hash) VALUES ($1,$2) ON CONFLICT(email) DO NOTHING RETURNING id,email",
      [email, salt + ":" + hash.toString("hex")],
    );
    if (!rows.length)
      return res.status(409).json({ error: "Email already registered." });
    return authenticate(res, rows[0], 201);
  }
  const {
    rows: [user],
  } = await db.query(
    "SELECT id,email,password_hash FROM users WHERE email=$1",
    [email],
  );
  const [salt, hash] = user?.password_hash.split(":") ?? ["dummy"];
  const supplied = await derive(password, salt, 64);
  if (!user || !timingSafeEqual(supplied, Buffer.from(hash, "hex")))
    return res.status(401).json({ error: "Incorrect email or password." });
  authenticate(res, user);
});

app.post("/api/logout", (req, res) =>
  res.clearCookie("access", cookie).json({ ok: true }),
);

async function requireAuth(req, res, next) {
  let claims;
  try {
    claims = jwt.verify(req.cookies.access, JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({ error: "Please log in." });
  }
  const { rows } = await db.query("SELECT id,email FROM users WHERE id=$1", [
    claims.sub,
  ]);
  if (!rows.length) return res.status(401).json({ error: "Please log in." });
  req.user = rows[0];
  next();
}
app.get("/api/me", requireAuth, (req, res) => res.json(req.user));
app.use("/api/posts", requireAuth, await postsRouter(db));
app.use((req, res) => res.status(404).json({ error: "Unknown endpoint." }));
app.use((err, req, res, next) => {
  if (err.status && err.status < 500)
    return res.status(err.status).json({ error: "Invalid request." });
  console.error(err.message);
  res.status(500).json({ error: "Server error." });
});
app.listen(3000, "127.0.0.1", () => console.log("JSON API ready on port 3000"));
