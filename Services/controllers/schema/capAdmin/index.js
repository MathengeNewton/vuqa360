const metricsSchema = {
  type: 'object',
  properties: {
    agencyId: { type: 'string', description: 'Agency ID' }
  },
  required: ['agencyId'],
  description: 'Get CapAdmin metrics for an agency'
};

const analyticsSchema = {
  type: 'object',
  properties: {
    agencyId: { type: 'string', description: 'Agency ID' },
    startDate: { type: 'string', format: 'date', description: 'Start date (ISO)' },
    endDate: { type: 'string', format: 'date', description: 'End date (ISO)' }
  },
  required: ['agencyId'],
  description: 'Get CapAdmin analytics for an agency'
};

const revenueByMonthSchema = {
  type: 'object',
  properties: {
    agencyId: { type: 'string', description: 'Agency ID' },
    year: { type: 'string', description: 'Year' }
  },
  required: ['agencyId'],
  description: 'Get CapAdmin revenue by month for an agency'
};

const capAccountReviewsSchema = {
  type: 'object',
  properties: {
    agencyId: { type: 'string', description: 'Agency ID' },
    startDate: { type: 'string', format: 'date', description: 'Start date (ISO)' },
    endDate: { type: 'string', format: 'date', description: 'End date (ISO)' }
  },
  required: ['agencyId'],
  description: 'Get CapAdmin analytics for an agency'
};

module.exports = {
  metricsSchema,
  analyticsSchema,
  revenueByMonthSchema,
  capAccountReviewsSchema
};
