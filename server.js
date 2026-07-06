const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = Number(process.env.PORT || 8020);
const scoreFile = path.join(root, "highscores.json");

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ogg": "audio/ogg",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

const defaults = [
  { initials: "AAA", score: 10000 },
  { initials: "BBB", score: 5000 },
  { initials: "CCC", score: 2500 }
];

function normalize(scores) {
  if (!Array.isArray(scores)) return defaults;
  return scores
    .map((entry) => ({
      initials: String(entry.initials || "AAA").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3).padEnd(3, "A"),
      score: Math.max(0, Number(entry.score) || 0)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function readScores() {
  try {
    return normalize(JSON.parse(fs.readFileSync(scoreFile, "utf8")).scores);
  } catch {
    writeScores(defaults);
    return defaults;
  }
}

function writeScores(scores) {
  fs.writeFileSync(scoreFile, `${JSON.stringify({ scores: normalize(scores) }, null, 2)}\n`);
}

function send(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function serveFile(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, `http://127.0.0.1:${port}`).pathname);
  const requested = urlPath === "/" ? "arcade.html" : urlPath.replace(/^[/\\]+/, "");
  const safePath = path.normalize(requested).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(root, safePath);
  if (!filePath.startsWith(root)) {
    send(res, 403, "Forbidden");
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      send(res, 404, "Not found");
      return;
    }
    send(res, 200, data, mime[path.extname(filePath).toLowerCase()] || "application/octet-stream");
  });
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/highscores")) {
    if (req.method === "GET") {
      send(res, 200, JSON.stringify({ scores: readScores() }), "application/json; charset=utf-8");
      return;
    }
    if (req.method === "POST") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
        if (body.length > 4096) req.destroy();
      });
      req.on("end", () => {
        try {
          const parsed = JSON.parse(body || "{}");
          writeScores(parsed.scores);
          send(res, 200, JSON.stringify({ scores: readScores() }), "application/json; charset=utf-8");
        } catch {
          send(res, 400, "Bad request");
        }
      });
      return;
    }
    send(res, 405, "Method not allowed");
    return;
  }
  serveFile(req, res);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Vector Void running at http://127.0.0.1:${port}/arcade.html`);
});
