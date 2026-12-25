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
    const queryResult = await env.DB.prepare(
      "SELECT * FROM users"
    ).all();
     const dParam = url.searchParams.get("user");
    // A lekérdezett sorok tömbje a .results alatt van
    const users = queryResult.results;

    // Itt már használható a .forEach()
    users.forEach((user) => {
      if(user.username == dParam){
        return Response.json({
          ok: true,
          users: users.length > 0 ? user.id : "Table is empty (0 rows)"
        });
      }
      console.log(user.email); // Például kiíratás vagy adatfeldolgozás
    });

    return Response.json({
      ok: true,
      users: users.length > 0 ? users : "Table is empty (0 rows)"
    });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}

