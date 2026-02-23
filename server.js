const express = require("express");
const cors = require("cors");
const {
  getAllJobs,
  getJobById,
  searchJobs,
  getJobsBySource,
  getJobsByCompany,
  triggerScrape,
  getScrapeStatus,
  subscribeNotifications,
  unsubscribeNotifications,
} = require("./src/api/handlers");

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Jobs endpoints
app.get("/jobs", async (req, res) => {
  const result = await getAllJobs({ queryStringParameters: req.query });
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.get("/jobs/search", async (req, res) => {
  const result = await searchJobs({
    queryStringParameters: req.query,
  });
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.get("/jobs/source/:source", async (req, res) => {
  const result = await getJobsBySource({
    pathParameters: { source: req.params.source },
  });
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.get("/jobs/company/:company", async (req, res) => {
  const result = await getJobsByCompany({
    pathParameters: { company: req.params.company },
  });
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.get("/jobs/:id", async (req, res) => {
  const result = await getJobById({
    pathParameters: { id: req.params.id },
  });
  res.status(result.statusCode).json(JSON.parse(result.body));
});

// Scraping endpoints
app.post("/scrape", async (req, res) => {
  const result = await triggerScrape(req);
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.get("/scrape/status", async (req, res) => {
  const result = await getScrapeStatus(req);
  res.status(result.statusCode).json(JSON.parse(result.body));
});

// Notification endpoints
app.post("/notifications/subscribe", async (req, res) => {
  const result = await subscribeNotifications({
    body: JSON.stringify(req.body),
  });
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.post("/notifications/unsubscribe", async (req, res) => {
  const result = await unsubscribeNotifications({
    body: JSON.stringify(req.body),
  });
  res.status(result.statusCode).json(JSON.parse(result.body));
});

// CORS preflight
app.options("*", cors());

// Error handling
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({
    success: false,
    error: "Internal server error",
    message: err.message,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
    path: req.path,
    method: req.method,
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`
    ╔══════════════════════════════════════╗
    ║  Job Tracker API Server              ║
    ║  Listening on port: ${PORT}              ║
    ║  Environment: ${process.env.NODE_ENV || "development"} ║
    ╚══════════════════════════════════════╝
  `);
  console.log(`API Documentation:`);
  console.log(`  GET    /health                    - Health check`);
  console.log(`  GET    /jobs                      - Get all jobs`);
  console.log(`  GET    /jobs/:id                  - Get job by ID`);
  console.log(`  GET    /jobs/search?q=query       - Search jobs`);
  console.log(`  GET    /jobs/source/:source       - Filter by source`);
  console.log(`  GET    /jobs/company/:company     - Filter by company`);
  console.log(`  POST   /scrape                    - Trigger scraping`);
  console.log(`  GET    /scrape/status             - Get scrape status`);
  console.log(`  POST   /notifications/subscribe   - Subscribe to emails`);
  console.log(`  POST   /notifications/unsubscribe - Unsubscribe from emails`);
  console.log(``);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  server.close(() => {
    console.log("HTTP server closed");
    process.exit(0);
  });
});

module.exports = app;
