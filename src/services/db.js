const AWS = require("aws-sdk");
const dynamodb = new AWS.DynamoDB.DocumentClient();

const TABLE_NAME = process.env.JOBS_TABLE || "jobs-table";

async function saveJob(job) {
  const params = {
    TableName: TABLE_NAME,
    Item: {
      id: `${job.source}-${job.title}-${job.company}`
        .replace(/\s+/g, "-")
        .toLowerCase(),
      title: job.title,
      company: job.company,
      location: job.location,
      url: job.url,
      source: job.source,
      postedDate: job.postedDate,
      createdAt: new Date().toISOString(),
    },
  };

  try {
    await dynamodb.put(params).promise();
    console.log("Job saved:", job.title);
  } catch (error) {
    console.error("Error saving job:", error);
    throw error;
  }
}

async function getAllJobs() {
  const params = {
    TableName: TABLE_NAME,
  };

  try {
    const result = await dynamodb.scan(params).promise();
    return result.Items;
  } catch (error) {
    console.error("Error getting jobs:", error);
    return [];
  }
}

async function getJobById(id) {
  const params = {
    TableName: TABLE_NAME,
    Key: { id },
  };

  try {
    const result = await dynamodb.get(params).promise();
    return result.Item;
  } catch (error) {
    console.error("Error getting job:", error);
    return null;
  }
}

module.exports = { saveJob, getAllJobs, getJobById };
