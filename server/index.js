const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const { conversionQueue } = require('./config/queue');
const { apiLimiter, validateFile } = require('./middleware/validation');
require('./workers/conversionWorker'); // Start the worker

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/api', apiLimiter);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

app.post('/api/upload', upload.single('file'), validateFile, (req, res) => {
  res.json({
    fileId: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
});

app.post('/api/convert', async (req, res) => {
  const { fileId, options } = req.body;

  if (!fileId || !options || !options.format) {
    return res.status(400).json({ error: 'Missing fileId or target format' });
  }

  const inputPath = path.join(__dirname, 'uploads', fileId);
  const outputFileName = `${uuidv4()}.${options.format}`;
  const outputPath = path.join(__dirname, 'outputs', outputFileName);

  if (!fs.existsSync(inputPath)) {
    return res.status(404).json({ error: 'Input file not found' });
  }

  try {
    const job = await conversionQueue.add('convert', {
      inputPath,
      outputPath,
      options,
    });

    res.json({ jobId: job.id, outputFileName });
  } catch (err) {
    console.error('Error adding job to queue:', err);
    res.status(500).json({ error: 'Failed to start conversion' });
  }
});

app.get('/api/status/:jobId', async (req, res) => {
  const { jobId } = req.params;
  const job = await conversionQueue.getJob(jobId);

  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const state = await job.getState();
  const progress = job.progress;

  res.json({ id: job.id, state, progress });
});

app.get('/api/download/:fileId', (req, res) => {
  const { fileId } = req.params;
  const filePath = path.join(__dirname, 'outputs', fileId);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  res.download(filePath);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
