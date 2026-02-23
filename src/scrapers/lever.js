const axios = require("axios");
const cheerio = require("cheerio");

async function scrapeLever(companyId) {
  try {
    const url = `https://jobs.lever.co/${companyId}`;
    const response = await axios.get(url);
    const $ = cheerio.load(response.data);

    const jobs = [];

    $(".posting").each((index, element) => {
      const title = $(element).find(".posting-title").text().trim();
      const location = $(element).find(".sort-by-location").text().trim();
      const link = $(element).find("a").attr("href");

      if (title && link) {
        jobs.push({
          title,
          location,
          url: link,
          postedDate: new Date().toISOString(),
        });
      }
    });

    return jobs;
  } catch (error) {
    console.error(`Error scraping Lever for ${companyId}:`, error);
    return [];
  }
}

module.exports = { scrapeLever };
