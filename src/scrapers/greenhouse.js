const axios = require("axios");
const cheerio = require("cheerio");

async function scrapeGreenhouse(companyId) {
  try {
    const url = `https://boards.greenhouse.io/${companyId}`;
    const response = await axios.get(url);
    const $ = cheerio.load(response.data);

    const jobs = [];

    $(".opening").each((index, element) => {
      const title = $(element).find(".opening-title").text().trim();
      const location = $(element).find(".location").text().trim();
      const link = $(element).find("a").attr("href");

      if (title && link) {
        jobs.push({
          title,
          location,
          url: `https://boards.greenhouse.io${link}`,
          postedDate: new Date().toISOString(),
        });
      }
    });

    return jobs;
  } catch (error) {
    console.error(`Error scraping Greenhouse for ${companyId}:`, error);
    return [];
  }
}

module.exports = { scrapeGreenhouse };
