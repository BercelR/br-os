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
};
