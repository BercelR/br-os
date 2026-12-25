async function findTokenByUserId(db, userId) {
  return await db
    .prepare("SELECT * FROM token WHERE userid = ?")
    .bind(userId)
    .first(); // Returns the token row object, or null if not found
}

async function insertToken(db, userid, token, lastedit = Date.now()) {
  const newRow = await db
    .prepare(
      `INSERT INTO "main"."token" ("userid", "token", "lastedit") 
       VALUES (?, ?, ?) 
       RETURNING rowid, *`
    )
    .bind(userid, token, lastedit)
    .first();

  return newRow;
}

function generateToken() {
  return crypto.randomUUID();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Read the first entry from your "users" table
    if (url.pathname === "/api/test-account") {
      try {
        const firstUser = await env.DB.prepare(
          "SELECT * FROM users LIMIT 1"
        ).first();

        return Response.json({
          ok: true,
          firstUser: firstUser || "Table is empty (0 rows)"
        });
      } catch (err) {
        return Response.json({ ok: false, error: err.message }, { status: 500 });
      }
    }

    if (url.pathname === "/api/login") {
      try {
        const dParam = url.searchParams.get("user");

        if (!dParam) {
          return Response.json(
            { ok: false, error: "Missing ?user= parameter" },
            { status: 400 }
          );
        }

        const matchedUser = await env.DB.prepare(
          "SELECT * FROM users WHERE username = ?"
        ).bind(dParam).first();

        if (matchedUser) {
          return Response.json({
            ok: true,
            userId: matchedUser.id
          });
        }

        return Response.json(
          { ok: false, error: "User not found" },
          { status: 404 }
        );
      } catch (err) {
        return Response.json({ ok: false, error: err.message }, { status: 500 });
      }
    }

    if (url.pathname === "/api/gettoken") {
      try {
        const dParam = url.searchParams.get("user");

        if (!dParam) {
          return Response.json(
            { ok: false, error: "Missing ?user= parameter" },
            { status: 400 }
          );
        }

        const matchedUser = await env.DB.prepare(
          "SELECT * FROM users WHERE username = ?"
        ).bind(dParam).first();

        // Check if the user actually exists first
        if (!matchedUser) {
          return Response.json(
            { ok: false, error: "User not found" },
            { status: 404 }
          );
        }

        // Check if this user already has a token in the "token" table
        const existingToken = await findTokenByUserId(env.DB, matchedUser.id);

        if (!existingToken) {
          const token = generateToken();
          await insertToken(env.DB, matchedUser.id, token);

          return Response.json({
            ok: true,
            token: token
          });
        } else {
          // Return the existing token if they already have one
          return Response.json({
            ok: true,
            token: existingToken.token
          });
        }
      } catch (err) {
        return Response.json({ ok: false, error: err.message }, { status: 500 });
      }
    }

    // Serve your normal HTML files for everything else
    return env.ASSETS.fetch(request);
  }
};
