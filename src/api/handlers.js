const db = require("../services/db");
const { scrapeGreenhouse } = require("../scrapers/greenhouse");
const { scrapeLever } = require("../scrapers/lever");
const { scrapeWorkable } = require("../scrapers/workable");
const notify = require("../services/notify");
const hash = require("../services/hash");

// Helper function to send responses
const response = (statusCode, body) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
  },
  body: JSON.stringify(body),
});

// GET /jobs - Get all jobs
const getAllJobs = async (event) => {
  try {
    const jobs = await db.getAllJobs();
    return response(200, {
      success: true,
      data: jobs || [],
      count: (jobs || []).length,
    });
  } catch (error) {
    console.error("Error fetching all jobs:", error);
    return response(500, {
      success: false,
      error: "Failed to fetch jobs",
    });
  }
};

// GET /jobs/{id} - Get job by ID
const getJobById = async (event) => {
  try {
    const { id } = event.pathParameters || {};
    if (!id) {
      return response(400, {
        success: false,
        error: "Job ID is required",
      });
    }

    const job = await db.getJobById(id);
    if (!job) {
      return response(404, {
        success: false,
        error: "Job not found",
      });
    }

    return response(200, {
      success: true,
      data: job,
    });
  } catch (error) {
    console.error("Error fetching job:", error);
    return response(500, {
      success: false,
      error: "Failed to fetch job",
    });
  }
};

// GET /jobs/search - Search jobs
const searchJobs = async (event) => {
  try {
    const { q } = event.queryStringParameters || {};
    if (!q) {
      return response(400, {
        success: false,
        error: "Search query is required",
      });
    }

    const allJobs = await db.getAllJobs();
    const query = q.toLowerCase();

    const results = (allJobs || []).filter(
      (job) =>
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        (job.location && job.location.toLowerCase().includes(query)),
    );

    return response(200, {
      success: true,
      data: results,
      count: results.length,
      query,
    });
  } catch (error) {
    console.error("Error searching jobs:", error);
    return response(500, {
      success: false,
      error: "Failed to search jobs",
    });
  }
};

// GET /jobs/source/{source} - Get jobs by source
const getJobsBySource = async (event) => {
  try {
    const { source } = event.pathParameters || {};
    if (!source) {
      return response(400, {
        success: false,
        error: "Source is required",
      });
    }

    const allJobs = await db.getAllJobs();
    const results = (allJobs || []).filter((job) => job.source === source);

    return response(200, {
      success: true,
      data: results,
      count: results.length,
      source,
    });
  } catch (error) {
    console.error("Error fetching jobs by source:", error);
    return response(500, {
      success: false,
      error: "Failed to fetch jobs by source",
    });
  }
};

// GET /jobs/company/{company} - Get jobs by company
const getJobsByCompany = async (event) => {
  try {
    const { company } = event.pathParameters || {};
    if (!company) {
      return response(400, {
        success: false,
        error: "Company is required",
      });
    }

    const allJobs = await db.getAllJobs();
    const results = (allJobs || []).filter(
      (job) => job.company.toLowerCase() === company.toLowerCase(),
    );

    return response(200, {
      success: true,
      data: results,
      count: results.length,
      company: decodeURIComponent(company),
    });
  } catch (error) {
    console.error("Error fetching jobs by company:", error);
    return response(500, {
      success: false,
      error: "Failed to fetch jobs by company",
    });
  }
};

// POST /scrape - Trigger manual scraping
const triggerScrape = async (event) => {
  try {
    console.log("Triggering manual scrape...");

    const companies = [
      { name: "Example Company", greenhouseId: "example" },
      { name: "Another Company", leverId: "another" },
      { name: "Workable Company", workableId: "workable-company" },
    ];

    let newJobs = [];

    for (const company of companies) {
      if (company.greenhouseId) {
        const jobs = await scrapeGreenhouse(company.greenhouseId);
        newJobs = newJobs.concat(
          jobs.map((job) => ({
            ...job,
            company: company.name,
            source: "greenhouse",
          })),
        );
      }
      if (company.leverId) {
        const jobs = await scrapeLever(company.leverId);
        newJobs = newJobs.concat(
          jobs.map((job) => ({
            ...job,
            company: company.name,
            source: "lever",
          })),
        );
      }
      if (company.workableId) {
        const jobs = await scrapeWorkable(company.workableId);
        newJobs = newJobs.concat(
          jobs.map((job) => ({
            ...job,
            company: company.name,
            source: "workable",
          })),
        );
      }
    }

    const existingJobs = await db.getAllJobs();
    const existingHashes = new Set(
      (existingJobs || []).map((job) =>
        hash.generateHash(job.title + job.company + job.location),
      ),
    );

    const trulyNewJobs = newJobs.filter((job) => {
      const jobHash = hash.generateHash(job.title + job.company + job.location);
      return !existingHashes.has(jobHash);
    });

    for (const job of trulyNewJobs) {
      await db.saveJob(job);
    }

    if (trulyNewJobs.length > 0) {
      await notify.sendNotification(
        `Found ${trulyNewJobs.length} new jobs!`,
        trulyNewJobs,
      );
    }

    console.log(`Scraped ${newJobs.length} jobs, ${trulyNewJobs.length} new.`);

    return response(200, {
      success: true,
      message: "Scraping completed",
      totalJobs: newJobs.length,
      newJobs: trulyNewJobs.length,
      jobs: trulyNewJobs,
    });
  } catch (error) {
    console.error("Error triggering scrape:", error);
    return response(500, {
      success: false,
      error: "Failed to trigger scrape",
    });
  }
};

// GET /scrape/status - Get scraping status
const getScrapeStatus = async (event) => {
  try {
    const jobs = await db.getAllJobs();
    return response(200, {
      success: true,
      totalJobs: (jobs || []).length,
      status: "ready",
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error getting scrape status:", error);
    return response(500, {
      success: false,
      error: "Failed to get scrape status",
    });
  }
};

// POST /notifications/subscribe - Subscribe to email notifications
const subscribeNotifications = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { email } = body;

    if (!email) {
      return response(400, {
        success: false,
        error: "Email is required",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return response(400, {
        success: false,
        error: "Invalid email format",
      });
    }

    // TODO: Save subscription to database
    // For now, just return success
    console.log(`Subscribed: ${email}`);

    return response(200, {
      success: true,
      message: "Successfully subscribed to notifications",
      email,
    });
  } catch (error) {
    console.error("Error subscribing to notifications:", error);
    return response(500, {
      success: false,
      error: "Failed to subscribe to notifications",
    });
  }
};

// POST /notifications/unsubscribe - Unsubscribe from email notifications
const unsubscribeNotifications = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { email } = body;

    if (!email) {
      return response(400, {
        success: false,
        error: "Email is required",
      });
    }

    // TODO: Remove subscription from database
    // For now, just return success
    console.log(`Unsubscribed: ${email}`);

    return response(200, {
      success: true,
      message: "Successfully unsubscribed from notifications",
      email,
    });
  } catch (error) {
    console.error("Error unsubscribing from notifications:", error);
    return response(500, {
      success: false,
      error: "Failed to unsubscribe from notifications",
    });
  }
};

// CORS preflight handler
const handleCors = async (event) => {
  return response(200, { message: "OK" });
};

module.exports = {
  getAllJobs,
  getJobById,
  searchJobs,
  getJobsBySource,
  getJobsByCompany,
  triggerScrape,
  getScrapeStatus,
  subscribeNotifications,
  unsubscribeNotifications,
  handleCors,
};
