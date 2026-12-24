export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Backend API route reading from your D1 database
    if (url.pathname === "/api/builds") {
      const { results } = await env.DB.prepare(
        "SELECT * FROM build_logs ORDER BY id DESC LIMIT 20"
      ).all();

      return Response.json({
        kernel: "BR-KERNEL x32",
        builds: results
      });
    }

    // Serve your normal HTML files (like index.html) for everything else
    return env.ASSETS.fetch(request);
  }
};
