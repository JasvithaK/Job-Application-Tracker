const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const ALLOWED_STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

// 1. Middleware
app.use(cors());
app.use(express.json());

// 2. Job Application Schema & Model
const jobSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ALLOWED_STATUSES,
      default: 'Applied',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    appliedDate: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    jobLink: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

const Job = mongoose.model('Job', jobSchema);

// Safely escape special regex characters in search text
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 3. Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// 4. Read all jobs (optional ?status= and ?search= filters)
app.get('/api/jobs', async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status && status !== 'All' && ALLOWED_STATUSES.includes(status)) {
    filter.status = status;
  }

  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }, { location: pattern }];
  }

  const jobs = await Job.find(filter).sort({ createdAt: -1 });
  res.json(jobs);
});

// 5. Create a new job application
app.post('/api/jobs', async (req, res) => {
  const { company, role, status, location, appliedDate, jobLink, notes } = req.body || {};

  const job = await Job.create({
    company,
    role,
    status: status || 'Applied',
    location: location || '',
    appliedDate: appliedDate || undefined,
    jobLink: jobLink || '',
    notes: notes || '',
  });

  res.status(201).json(job);
});

// 6. Update an existing job application
app.put('/api/jobs/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid job ID' });
  }

  const body = req.body || {};
  const allowedFields = ['company', 'role', 'status', 'location', 'appliedDate', 'jobLink', 'notes'];
  const updates = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  const updated = await Job.findByIdAndUpdate(id, updates, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!updated) {
    return res.status(404).json({ message: 'Job application not found' });
  }

  res.json(updated);
});

// 7. Delete a job application
app.delete('/api/jobs/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid job ID' });
  }

  const deleted = await Job.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ message: 'Job application not found' });
  }

  res.json({ message: 'Job application deleted', id: deleted._id });
});

// 8. Catch unknown /api routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// 9. Error handler
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
    return res.status(400).json({ message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }

  console.error('Server error:', err.message);
  res.status(500).json({ message: 'Internal server error' });
});

// 10. Connect to MongoDB Atlas first, then start listening
async function startServer() {
  if (!process.env.MONGO_URI) {
    console.error('Missing MONGO_URI in server/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas');

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

startServer();
