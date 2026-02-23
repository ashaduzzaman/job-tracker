const AWS = require("aws-sdk");
const ses = new AWS.SES();

const FROM_EMAIL = process.env.NOTIFICATION_EMAIL || "noreply@yourdomain.com";

async function sendNotification(subject, jobs) {
  const toEmail = process.env.NOTIFICATION_EMAIL || "your-email@example.com";

  let body = "New jobs found:\n\n";
  jobs.forEach((job) => {
    body += `${job.title} at ${job.company} (${job.location})\n${job.url}\n\n`;
  });

  const params = {
    Source: FROM_EMAIL,
    Destination: {
      ToAddresses: [toEmail],
    },
    Message: {
      Subject: {
        Data: subject,
      },
      Body: {
        Text: {
          Data: body,
        },
      },
    },
  };

  try {
    await ses.sendEmail(params).promise();
    console.log("Notification sent");
  } catch (error) {
    console.error("Error sending notification:", error);
    // Don't throw, as scraping should continue even if notification fails
  }
}

module.exports = { sendNotification };
