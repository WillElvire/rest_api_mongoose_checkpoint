/**
 * REST API Checkpoint - Express server with Mongoose.
 * Four routes: GET all users, POST add user, PUT edit by id, DELETE remove by id.
 * Comment your code before submitting.
 */

const path = require('path');
const seeder = require('./seeder');

// Load environment variables from config/.env (no spaces around = in .env)
require('dotenv').config({ path: path.join(__dirname, 'config', '.env') });

const express = require('express');
const mongoose = require('mongoose');

const User = require('./models/User');

const app = express();

// Parse JSON request bodies (needed for POST and PUT)
app.use(express.json());

// -----------------------------------------------------------------------------
// Connect to MongoDB (local or Atlas). MONGO_URI set in config/.env
// For Atlas SSL "internal error": add your IP in Atlas → Network Access → Add IP.
// -----------------------------------------------------------------------------
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/rest_api_db';
const PORT = process.env.PORT || 3000;

const mongooseOptions = {
  serverSelectionTimeoutMS: 10000
};
// Force IPv4 if you get Atlas SSL/TLS errors (e.g. tlsv1 alert internal error)
if (MONGO_URI.includes('mongodb+srv://')) {
  mongooseOptions.family = 4;
}

mongoose.connect(MONGO_URI, mongooseOptions).catch((err) => {
  console.error('MongoDB connection error:', err.message);
  if (err.message && (err.message.includes('SSL') || err.message.includes('tlsv1'))) {
    console.error('Tip: In MongoDB Atlas go to Network Access → Add IP Address (or allow 0.0.0.0/0 for testing).');
  }
});

mongoose.connection.once('open', () => {
  console.log('Connected to database');
  seeder();
});

// -----------------------------------------------------------------------------
// GET: return all users
// -----------------------------------------------------------------------------
app.get('/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------------------------------------------------------
// POST: add a new user to the database
// Body: { name, email, age? }
// -----------------------------------------------------------------------------
app.post('/users', async (req, res) => {
  try {
    const user = new User(req.body);
    const saved = await user.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// -----------------------------------------------------------------------------
// PUT: edit a user by id
// URL param: id. Body: { name?, email?, age? }
// -----------------------------------------------------------------------------
app.put('/users/:id', async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// -----------------------------------------------------------------------------
// DELETE: remove a user by id
// URL param: id
// -----------------------------------------------------------------------------
app.delete('/users/:id', async (req, res) => {
  try {
    const removed = await User.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: 'User not found' });
    res.json(removed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -----------------------------------------------------------------------------
// Launch the Express server
// -----------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
