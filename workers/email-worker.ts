import { Worker } from "bullmq";
import Redis from "ioredis";
import mongoose from "mongoose";
import { sendAlertEmail, sendTeamInviteEmail } from "../lib/email";
import * as dotenv from "dotenv";
import path from "path";

// Load environment variables for the worker
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

const connection = new Redis(redisUrl, {
  maxRetriesPerRequest: null,
});

async function connectToMongo() {
  if (mongoose.connection.readyState >= 1) return;
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/regulariq";
  await mongoose.connect(uri);
  console.log("Worker connected to MongoDB");
}

console.log("Starting email worker...");

const worker = new Worker(
  "email-queue",
  async (job) => {
    await connectToMongo();
    console.log(`Processing job ${job.id}: ${job.name}`);

    switch (job.name) {
      case "send-alert":
        const { to, subject, itemName, daysRemaining, businessName } = job.data;
        await sendAlertEmail(to, subject, itemName, daysRemaining, businessName);
        break;

      case "send-team-invite":
        const { inviteeEmail, inviterName, businessName: bName, role } = job.data;
        await sendTeamInviteEmail(inviteeEmail, inviterName, bName, role);
        break;

      default:
        console.warn(`Unknown job type: ${job.name}`);
    }
  },
  { connection }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed with error:`, err);
});

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("Shutting down worker...");
  await worker.close();
  await connection.quit();
  await mongoose.disconnect();
  process.exit(0);
});
