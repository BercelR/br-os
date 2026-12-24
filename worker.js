export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Read the first entry from your "accounts" table
    if (url.pathname === "/api/test-account") {
      try {
        const firstAccount = await env.DB.prepare(
          "SELECT * FROM accounts LIMIT 1"
        ).first();

        return Response.json({
          ok: true,
          firstAccount: firstAccount || "Table is empty (0 rows)"
        });
      } catch (err) {
        return Response.json({ ok: false, error: err.message }, { status: 500 });
      }
    }

    // Serve your normal HTML files for everything else
    return env.ASSETS.fetch(request);
  }
};
