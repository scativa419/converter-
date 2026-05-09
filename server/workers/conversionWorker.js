const { Worker } = require('bullmq');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');
const { redisConnection } = require('../config/queue');

const worker = new Worker('conversion-queue', async (job) => {
  const { inputPath, outputPath, options } = job.data;

  return new Promise((resolve, reject) => {
    let command = ffmpeg(inputPath);

    if (options.format) {
      command = command.toFormat(options.format);
    }

    if (options.audioBitrate) {
      command = command.audioBitrate(options.audioBitrate);
    }

    if (options.videoResolution) {
      command = command.size(options.videoResolution);
    }

    if (options.frameRate) {
      command = command.fps(options.frameRate);
    }

    command
      .on('progress', (progress) => {
        job.updateProgress(progress.percent);
      })
      .on('end', () => {
        resolve({ outputPath });
      })
      .on('error', (err) => {
        console.error(`Error processing job ${job.id}:`, err);
        reject(err);
      })
      .save(outputPath);
  });
}, {
  connection: redisConnection,
});

worker.on('completed', (job) => {
  console.log(`Job ${job.id} has completed!`);
});

worker.on('failed', (job, err) => {
  console.log(`Job ${job.id} has failed with ${err.message}`);
});

console.log('Conversion worker started');

module.exports = worker;
