import { Router } from "express";
import samples from "./samples.json" with { type: "json" };

export async function postsRouter(db) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query(`CREATE TABLE IF NOT EXISTS posts (
 id SERIAL PRIMARY KEY,
 content TEXT NOT NULL CHECK(length(trim(content))>0),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
 )`);
    await client.query(
      "CREATE TABLE IF NOT EXISTS app_imports (name TEXT PRIMARY KEY)",
    );
    const imported = await client.query(
      "INSERT INTO app_imports VALUES ('original-posts') ON CONFLICT DO NOTHING",
    );
    if (
      imported.rowCount &&
      !(await client.query("SELECT 1 FROM posts LIMIT 1")).rowCount
    ) {
      for (const post of samples.posts)
        await client.query(
          "INSERT INTO posts(content,created_at) VALUES ($1,$2)",
          [post.content, post.createdAt],
        );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  const router = Router();
  const select = 'SELECT id, content, created_at AS "createdAt" FROM posts';
  router.get("/", async (req, res) => {
    const result = await db.query(select + " ORDER BY created_at DESC,id DESC");
    res.json(result.rows);
  });

  router.param("id", (req, res, next, id) => {
    if (!/^[1-9][0-9]*$/.test(id) || Number(id) > 2147483647)
      return res.status(400).json({ error: "Invalid post ID." });
    next();
  });
  function validateBody(req, res, next) {
    const content = req.body?.content;
    if (
      typeof content !== "string" ||
      !content.trim() ||
      content.includes("\0")
    )
      return res.status(400).json({ error: "Enter a post body." });
    req.body.content = content.trim();
    next();
  }
  async function sendPost(res, sql, params) {
    const { rows } = await db.query(sql, params);
    if (!rows.length)
      return res.status(404).json({ error: "Post no longer exists." });
    res.json(rows[0]);
  }
  const returning = ' RETURNING id, content, created_at AS "createdAt"';
  router.get("/:id", (req, res) =>
    sendPost(res, select + " WHERE id=$1", [req.params.id]),
  );
  router.post("/", validateBody, (req, res) =>
    sendPost(
      res.status(201),
      "INSERT INTO posts(content) VALUES ($1)" + returning,
      [req.body.content],
    ),
  );
  router.put("/:id", validateBody, (req, res) =>
    sendPost(res, "UPDATE posts SET content=$1 WHERE id=$2" + returning, [
      req.body.content,
      req.params.id,
    ]),
  );
  router.delete("/:id", (req, res) =>
    sendPost(res, "DELETE FROM posts WHERE id=$1 RETURNING id", [
      req.params.id,
    ]),
  );
  router.delete("/", async (req, res) => {
    const result = await db.query("DELETE FROM posts");
    res.json({ deleted: result.rowCount });
  });
  return router;
}
