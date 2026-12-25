async function findUserById(db, userId) {
  return await db
    .prepare("SELECT * FROM token WHERE id = ?")
    .bind(userId)
    .first(); // Returns the user object, or null if not found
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

  return newRow; // Returns the inserted row object (including rowid)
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

        const queryResult = await env.DB.prepare(
          "SELECT * FROM users"
        ).all();

        const users = queryResult.results;

        // Use .find() instead of .forEach() so you can return the match
        const matchedUser = users.find((user) => user.username === dParam);

        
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

    // Serve your normal HTML files for everything else
    return env.ASSETS.fetch(request);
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

        const queryResult = await env.DB.prepare(
          "SELECT * FROM users"
        ).all();

        const users = queryResult.results;

        // Use .find() instead of .forEach() so you can return the match
        const matchedUser = users.find((user) => user.username === dParam);

        if (findUserById(env.DB, matchedUser.id) == NULL) {
          /*return Response.json({
            ok: true,
            userId: matchedUser.id
          });*/
          token = generateToken();
          insertToken(env.DB,matchedUser.id,token);
          return Response.json({
            ok: true,
            token: token
          });
        }
        else {
          //its okay LOL
        }

        return Response.json(
          { ok: false, error: "User not found" },
          { status: 404 }
        );
      } catch (err) {
        return Response.json({ ok: false, error: err.message }, { status: 500 });
      }
    }

    // Serve your normal HTML files for everything else
    return env.ASSETS.fetch(request);
  }
};
