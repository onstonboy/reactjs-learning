import http from "node:http";
import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";

// Load .env if TRIPS_API_TOKEN isn't already in process.env
if (!process.env.TRIPS_API_TOKEN) {
  const envPath = path.join(process.cwd(), ".env");
  if (fsSync.existsSync(envPath)) {
    for (const line of fsSync.readFileSync(envPath, "utf-8").split("\n")) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
      }
    }
  }
}

const PORT = Number(process.env.MOCK_API_PORT || 4000);
const API_TOKEN =
  process.env.TRIPS_API_TOKEN || "skybooker-backend-secret-token";
const DATA_FILE = path.join(process.cwd(), "data", "trips.json");

async function readTrips() {
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

async function writeTrips(trips) {
  await fs.writeFile(DATA_FILE, JSON.stringify(trips, null, 2), "utf-8");
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf-8");
  return text ? JSON.parse(text) : {};
}

function filterAndSort(trips, url) {
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const status = url.searchParams.get("status") || "all";
  const sort = url.searchParams.get("sort") || "departureDate";
  const order = url.searchParams.get("order") || "asc";

  const filtered = trips.filter((t) => {
    if (status !== "all" && t.status !== status) return false;
    if (!q) return true;
    return (
      t.bookingRef.toLowerCase().includes(q) ||
      t.tripTitle.toLowerCase().includes(q) ||
      t.origin.toLowerCase().includes(q) ||
      t.originCity.toLowerCase().includes(q) ||
      t.destination.toLowerCase().includes(q) ||
      t.destinationCity.toLowerCase().includes(q) ||
      t.flightNumber.toLowerCase().includes(q)
    );
  });

  filtered.sort((a, b) => {
    let cmp = 0;
    if (sort === "bookingRef") cmp = a.bookingRef.localeCompare(b.bookingRef);
    else if (sort === "origin") cmp = a.origin.localeCompare(b.origin);
    else cmp = a.departureDate.localeCompare(b.departureDate);
    return order === "desc" ? -cmp : cmp;
  });

  return filtered;
}

const server = http.createServer(async (req, res) => {
  try {
    // Simple bearer token check so server-only TRIPS_API_TOKEN is actually enforced
    const authHeader = req.headers.authorization;
    if (authHeader !== `Bearer ${API_TOKEN}`) {
      return sendJson(res, 401, { message: "Unauthorized backend API token" });
    }

    const url = new URL(req.url || "/", `http://localhost:${PORT}`);
    const pathname = url.pathname;
    const method = req.method || "GET";

    // GET /trips/summary
    if (method === "GET" && pathname === "/trips/summary") {
      const trips = await readTrips();
      const summary = trips.reduce(
        (acc, t) => {
          acc.total += 1;
          acc[t.status] += 1;
          return acc;
        },
        { total: 0, upcoming: 0, checked_in: 0, completed: 0, cancelled: 0 },
      );
      return sendJson(res, 200, summary);
    }

    // GET /trips/today
    if (method === "GET" && pathname === "/trips/today") {
      const trips = await readTrips();
      const today = trips
        .filter((t) => t.status === "upcoming" || t.status === "checked_in")
        .sort((a, b) => a.departureDate.localeCompare(b.departureDate));
      return sendJson(res, 200, today);
    }

    // GET /trips (list with filter, sort, pagination)
    if (method === "GET" && pathname === "/trips") {
      const trips = await readTrips();
      const filtered = filterAndSort(trips, url);

      if (url.searchParams.get("all") === "true") {
        return sendJson(res, 200, { items: filtered });
      }

      const page = Math.max(1, Number(url.searchParams.get("page") || 1));
      const pageSize = Math.max(1, Number(url.searchParams.get("pageSize") || 5));
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const safePage = Math.min(page, totalPages);
      const start = (safePage - 1) * pageSize;

      return sendJson(res, 200, {
        items: filtered.slice(start, start + pageSize),
        total,
        page: safePage,
        pageSize,
        totalPages,
      });
    }

    // POST /trips (create)
    if (method === "POST" && pathname === "/trips") {
      const input = await readBody(req);
      const trips = await readTrips();
      const duplicate = trips.find(
        (t) => t.bookingRef.toUpperCase() === String(input.bookingRef).toUpperCase(),
      );
      if (duplicate) {
        return sendJson(res, 409, {
          message: "Booking reference already exists",
          fieldErrors: {
            bookingRef: `Booking reference "${input.bookingRef}" is already in use.`,
          },
        });
      }

      const newTrip = {
        id: `trip-${Date.now()}`,
        ...input,
        updatedAt: new Date().toISOString(),
      };
      await writeTrips([newTrip, ...trips]);
      return sendJson(res, 201, newTrip);
    }

    // POST /trips/bulk-delete
    if (method === "POST" && pathname === "/trips/bulk-delete") {
      const { ids } = await readBody(req);
      const idSet = new Set(Array.isArray(ids) ? ids : []);
      const trips = await readTrips();
      const remaining = trips.filter((t) => !idSet.has(t.id));
      const deletedCount = trips.length - remaining.length;
      await writeTrips(remaining);
      return sendJson(res, 200, { deletedCount });
    }

    // Routes with :id -> /trips/:id or /trips/:id/status
    const statusMatch = pathname.match(/^\/trips\/([^/]+)\/status$/);
    if (method === "PATCH" && statusMatch) {
      const id = statusMatch[1];
      const { status } = await readBody(req);
      const trips = await readTrips();
      const index = trips.findIndex((t) => t.id === id);
      if (index === -1) return sendJson(res, 404, { message: "Trip not found" });

      trips[index] = {
        ...trips[index],
        status,
        updatedAt: new Date().toISOString(),
      };
      await writeTrips(trips);
      return sendJson(res, 200, trips[index]);
    }

    const idMatch = pathname.match(/^\/trips\/([^/]+)$/);
    if (idMatch) {
      const id = idMatch[1];
      const trips = await readTrips();
      const index = trips.findIndex((t) => t.id === id);

      if (method === "GET") {
        if (index === -1) return sendJson(res, 404, { message: "Trip not found" });
        return sendJson(res, 200, trips[index]);
      }

      if (method === "PUT") {
        if (index === -1) return sendJson(res, 404, { message: "Trip not found" });
        const input = await readBody(req);
        const duplicate = trips.find(
          (t) =>
            t.id !== id &&
            t.bookingRef.toUpperCase() === String(input.bookingRef).toUpperCase(),
        );
        if (duplicate) {
          return sendJson(res, 409, {
            message: "Booking reference already exists",
            fieldErrors: {
              bookingRef: `Booking reference "${input.bookingRef}" is already in use.`,
            },
          });
        }
        trips[index] = {
          ...trips[index],
          ...input,
          id,
          updatedAt: new Date().toISOString(),
        };
        await writeTrips(trips);
        return sendJson(res, 200, trips[index]);
      }

      if (method === "DELETE") {
        if (index === -1) return sendJson(res, 404, { message: "Trip not found" });
        await writeTrips(trips.filter((t) => t.id !== id));
        return sendJson(res, 200, { deleted: true });
      }
    }

    sendJson(res, 404, { message: "Endpoint not found" });
  } catch (err) {
    console.error("Mock API error:", err);
    sendJson(res, 500, { message: "Internal mock backend error" });
  }
});

server.listen(PORT, () => {
  console.log(`Mock Trips Backend API listening on http://localhost:${PORT}`);
});
