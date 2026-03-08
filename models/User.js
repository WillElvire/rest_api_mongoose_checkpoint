/**
 * User model - Mongoose schema and model for the REST API checkpoint.
 * Used in server.js for CRUD operations.
 */

const mongoose = require('mongoose');

// -----------------------------------------------------------------------------
// User schema: define fields and options (required, default, etc.)
// -----------------------------------------------------------------------------
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    age: { type: Number, default: null }
  },
  {
    timestamps: true
  }
);

// Compile and export the model so it can be used in server.js
module.exports = mongoose.model('User', userSchema);
