// reviewSchema.js
const Joi = require('joi');

// Example: No required query/body for GET, but structure for validation if needed
const reviewSchema = Joi.object({
  // Add filters or pagination here if needed in the future
});

module.exports = { reviewSchema };
