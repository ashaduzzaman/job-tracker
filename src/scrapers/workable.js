const axios = require("axios");
const cheerio = require("cheerio");

async function scrapeWorkable(companyId) {
  try {
    const url = `https://apply.workable.com/${companyId}`;
    const response = await axios.get(url);
    const $ = cheerio.load(response.data);

    const jobs = [];

    $(".job").each((index, element) => {
      const title = $(element).find(".job-title").text().trim();
      const location = $(element).find(".job-location").text().trim();
      const link = $(element).find("a").attr("href");

      if (title && link) {
        jobs.push({
          title,
          location,
          url: link.startsWith("http")
            ? link
            : `https://apply.workable.com${link}`,
          postedDate: new Date().toISOString(),
        });
      }
    });

    return jobs;
  } catch (error) {
    console.error(`Error scraping Workable for ${companyId}:`, error);
    return [];
  }
}

module.exports = { scrapeWorkable };
