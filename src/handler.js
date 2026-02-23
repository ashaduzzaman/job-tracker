const { scrapeGreenhouse } = require("./scrapers/greenhouse");
const { scrapeLever } = require("./scrapers/lever");
const { scrapeWorkable } = require("./scrapers/workable");
const db = require("./services/db");
const notify = require("./services/notify");
const hash = require("./services/hash");

module.exports.scrapeJobs = async (event) => {
  try {
    console.log("Starting job scraping...");

    // Define companies to scrape (example)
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

    // Filter new jobs
    const existingJobs = await db.getAllJobs();
    const existingHashes = new Set(
      existingJobs.map((job) =>
        hash.generateHash(job.title + job.company + job.location),
      ),
    );

    const trulyNewJobs = newJobs.filter((job) => {
      const jobHash = hash.generateHash(job.title + job.company + job.location);
      return !existingHashes.has(jobHash);
    });

    // Save new jobs
    for (const job of trulyNewJobs) {
      await db.saveJob(job);
    }

    // Notify if there are new jobs
    if (trulyNewJobs.length > 0) {
      await notify.sendNotification(
        `Found ${trulyNewJobs.length} new jobs!`,
        trulyNewJobs,
      );
    }

    console.log(`Scraped ${newJobs.length} jobs, ${trulyNewJobs.length} new.`);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Scraping completed",
        totalJobs: newJobs.length,
        newJobs: trulyNewJobs.length,
      }),
    };
  } catch (error) {
    console.error("Error scraping jobs:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Internal server error" }),
    };
  }
};
