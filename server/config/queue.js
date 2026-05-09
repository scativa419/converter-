const { Queue } = require('bullmq');
const Redis = require('ioredis');
require('dotenv').config();

const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const conversionQueue = new Queue('conversion-queue', {
  connection: redisConnection,
});

module.exports = {
  conversionQueue,
  redisConnection,
};
