const http = require("http");
const fs = require("fs");
const path = require("path");

function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
      return;
    }
    const [key, ...valueParts] = trimmed.split("=");
    if (!process.env[key]) {
      process.env[key] = valueParts.join("=").replace(/^["']|["']$/g, "");
    }
  });
}

loadEnvFile();

const PORT = Number(process.env.PORT || 8765);
const API_KEY = process.env.BRAWL_STARS_API_KEY;
const ROOT = __dirname;

const mimeTypes = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
  });
  response.end(JSON.stringify(data));
}

async function proxyBrawlers(response) {
  if (!API_KEY) {
    sendJson(response, 503, {
      error: "Missing BRAWL_STARS_API_KEY",
    });
    return;
  }

  try {
    const apiResponse = await fetch("https://api.brawlstars.com/v1/brawlers", {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
      },
    });
    const body = await apiResponse.text();
    response.writeHead(apiResponse.status, {
      "Content-Type": apiResponse.headers.get("content-type") || "application/json",
    });
    response.end(body);
  } catch (error) {
    sendJson(response, 502, {
      error: "Unable to reach Brawl Stars API",
      detail: error.message,
    });
  }
}

function serveStatic(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.normalize(path.join(ROOT, requestedPath));

  if (!filePath.startsWith(ROOT)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream",
    });
    response.end(content);
  });
}

const server = http.createServer((request, response) => {
  if (request.url.startsWith("/api/brawlers")) {
    proxyBrawlers(response);
    return;
  }

  serveStatic(request, response);
});

server.listen(PORT, () => {
  console.log(`BrawlBoard running at http://127.0.0.1:${PORT}`);
  if (!API_KEY) {
    console.log("Set BRAWL_STARS_API_KEY to use the official Brawl Stars API proxy.");
  }
});
