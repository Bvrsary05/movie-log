// Proxies requests to TMDB so your key stays private on the server.
exports.handler = async (event) => {
  const q = { ...(event.queryStringParameters || {}) };
  const p = q.path || "";
  delete q.path;
  const json = (code, body) => ({ statusCode: code, headers: { "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });
  if (!/^(search\/multi|(movie|tv)\/\d+)$/.test(p)) return json(400, { error: "Path not allowed" });
  const key = process.env.TMDB_KEY || "";
  if (!key) return json(500, { error: "TMDB_KEY is not set" });
  const bearer = key.length > 40; // long values are the Read Access Token
  if (!bearer) q.api_key = key;
  try {
    const r = await fetch(`https://api.themoviedb.org/3/${p}?${new URLSearchParams(q)}`, {
      headers: bearer ? { Authorization: "Bearer " + key } : {},
    });
    return json(r.status, await r.text());
  } catch (e) {
    return json(502, { error: "Could not reach TMDB" });
  }
};
