import { Queue } from "bullmq";
import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

const connection = new Redis(redisUrl, {
  maxRetriesPerRequest: null,
  retryStrategy(times) {
    if (times > 3) return null;
    return Math.min(times * 50, 2000);
  },
});

export const emailQueue = new Queue("email-queue", { connection });

/**
 * Helper to add an email job to the queue
 */
export async function enqueueEmail(jobName: string, data: any) {
  try {
    await emailQueue.add(jobName, data, {
      removeOnComplete: true,
      removeOnFail: 10, // keep last 10 failed jobs for debugging
    });
    console.log(`Enqueued job: ${jobName}`);
    return true;
  } catch (error) {
    console.error("Failed to enqueue job:", error);
    return false;
  }
}
