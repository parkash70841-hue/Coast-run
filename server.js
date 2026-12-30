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
