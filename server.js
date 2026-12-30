const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const { ExpressPeerServer } = require("peer");

const PORT = Number(process.env.PORT) || 10000;
const HOST = "0.0.0.0";
const ROOT = path.join(__dirname, "app", "src", "main", "assets");

const DEFAULT_STUN = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
  { urls: "stun:stun.cloudflare.com:3478" }
];

let cachedIce = null;
let cachedIceAt = 0;
const ICE_CACHE_MS = 10 * 60 * 1000;

async function getIceServers() {
  const now = Date.now();
  if (cachedIce && now - cachedIceAt < ICE_CACHE_MS) return cachedIce;

  // Option 1: Metered.ca Open Relay REST API (20 GB/mo free, no credit card)
  const meteredApp = (process.env.METERED_APP_NAME || "").trim();
  const meteredKey = (process.env.METERED_API_KEY || "").trim();
  if (meteredApp && meteredKey) {
    try {
      const host = meteredApp.includes(".") ? meteredApp : `${meteredApp}.metered.live`;
      const url = `https://${host}/api/v1/turn/credentials?apiKey=${encodeURIComponent(meteredKey)}`;
      const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (r.ok) {
        const list = await r.json();
        if (Array.isArray(list) && list.length) {
          cachedIce = { iceServers: [...DEFAULT_STUN, ...list], hasTurn: true };
          cachedIceAt = now;
          return cachedIce;
        }
      }
    } catch (e) {
      console.error("Metered TURN fetch failed:", e && e.message || e);
    }
  }

  // Option 2: Static TURN credentials via env vars (TURN_URLS, TURN_USERNAME, TURN_CREDENTIAL)
  const turnUrls = (process.env.TURN_URLS || "").split(",").map(s => s.trim()).filter(Boolean);
  const turnUser = (process.env.TURN_USERNAME || "").trim();
  const turnPass = (process.env.TURN_CREDENTIAL || "").trim();
  if (turnUrls.length && turnUser && turnPass) {
    const turnEntries = turnUrls.map(u => ({ urls: u, username: turnUser, credential: turnPass }));
    cachedIce = { iceServers: [...DEFAULT_STUN, ...turnEntries], hasTurn: true };
    cachedIceAt = now;
    return cachedIce;
  }

  return { iceServers: DEFAULT_STUN, hasTurn: false };
}

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg", ".wav": "audio/wav", ".mp4": "video/mp4",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ico": "image/x-icon"
};

const app = express();
const server = http.createServer(app);

const peerServer = ExpressPeerServer(server, {
  path: "/",
  allow_discovery: false,
  proxied: true
});

app.use("/peerjs", (req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
}, peerServer);


/* ---------- Dual-Mode Ranking Sync API (idempotent UUID dedup) ---------- */
const RANK_FILE = path.join(__dirname, "rank_store.json");
let rankStore = { seenIds: {}, players: {}, boards: {} };
try {
  if (fs.existsSync(RANK_FILE)) {
    const raw = JSON.parse(fs.readFileSync(RANK_FILE, "utf8"));
    if (raw && typeof raw === "object") rankStore = raw;
  }
} catch (_) {}

function saveRankStore() {
  try { fs.writeFileSync(RANK_FILE, JSON.stringify(rankStore)); } catch (_) {}
}

app.options("/api/rank/sync", (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.status(204).end();
});

app.post("/api/rank/sync", express.json({ limit: "256kb" }), (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const tag = typeof body.tag === "string" ? body.tag.slice(0, 16) : "";
  const player = typeof body.player === "string" ? body.player.slice(0, 14) : "Driver";
  const events = Array.isArray(body.events) ? body.events.slice(0, 50) : [];
  const acceptedIds = [];

  for (const ev of events) {
    if (!ev || typeof ev.id !== "string" || ev.id.length > 80) continue;
    acceptedIds.push(ev.id);
    if (rankStore.seenIds[ev.id]) continue;
    rankStore.seenIds[ev.id] = 1;

    const pKey = tag || player;
    const prev = rankStore.players[pKey] || { player, tag, rp: 0, mmr: 1000, wins: 0, races: 0 };
    prev.player = player;
    prev.races += 1;
    if (ev.place === 1 && ev.total > 1) prev.wins += 1;
    prev.rp = Math.max(prev.rp, Math.min(1e6, Number(ev.rpDelta || 0) + prev.rp));
    if (Number.isFinite(+body.mmr)) prev.mmr = Math.max(100, Math.min(5000, Math.round(+body.mmr)));
    prev.updatedAt = Date.now();
    rankStore.players[pKey] = prev;

    const bKey = String((ev.mode || "race") + ":" + (ev.mapId || "J")).slice(0, 32);
    const list = Array.isArray(rankStore.boards[bKey]) ? rankStore.boards[bKey] : [];
    const val = Number(ev.value);
    if (Number.isFinite(val)) {
      list.push({ id: ev.id, player, tag, value: val, valueLabel: String(ev.valueLabel || val).slice(0, 20), ts: Number(ev.ts) || Date.now() });
      if ((ev.mode || "race") === "race") list.sort((a, b) => (a.value - b.value) || (a.ts - b.ts));
      else list.sort((a, b) => (b.value - a.value) || (a.ts - b.ts));
      rankStore.boards[bKey] = list.slice(0, 25);
    }
  }
  saveRankStore();
  res.json({ ok: true, acceptedIds });
});

app.get("/api/rank/board", (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");
  const key = typeof req.query.key === "string" ? req.query.key.slice(0, 32) : "";
  if (key) return res.json({ key, entries: rankStore.boards[key] || [] });
  const topPlayers = Object.values(rankStore.players).sort((a, b) => b.mmr - a.mmr || b.rp - a.rp).slice(0, 25);
  res.json({ players: topPlayers, boards: rankStore.boards });
});

app.get("/api/ice", async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");
  try {
    const data = await getIceServers();
    res.json(data);
  } catch {
    res.json({ iceServers: DEFAULT_STUN, hasTurn: false });
  }
});

app.options("/api/ice", (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.status(204).end();
});

app.use((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Allow": "GET, HEAD" });
    return res.end("Method Not Allowed");
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400);
    return res.end("Bad Request");
  }

  if (pathname === "/play/") {
    res.writeHead(302, { Location: "/play" });
    return res.end();
  }
  if (pathname === "/" || pathname === "/play") pathname = "/index.html";
  const filePath = path.resolve(ROOT, "." + pathname);

  if (!filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }

    res.writeHead(200, {
      "Content-Type": MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cache-Control": /\.(html|js|css)$/i.test(filePath) ? "no-cache" : "public, max-age=3600"
    });

    if (req.method === "HEAD") return res.end();
    const stream = fs.createReadStream(filePath);
    stream.on("error", () => {
      if (!res.headersSent) res.writeHead(500);
      res.end("Server Error");
    });
    stream.pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Coast Run listening on ${HOST}:${PORT}`);
});
