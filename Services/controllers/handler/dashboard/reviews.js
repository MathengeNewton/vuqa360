// reviews.js (handler)

// For now, return mock reviews data
async function getReviews(req, res) {
  // TODO: Replace with DB call
  return [
    {
      id: 'review-1',
      rating: 5,
      comment: 'Excellent experience!',
      created_at: '2025-04-01',
      bookings: [
        {
          code: 'BK-001',
          user: { name: 'Alice Johnson' },
          driver: { name: 'John Doe' },
          status: 'Completed',
          created_at: '2025-03-20',
        }
      ]
    },
    {
      id: 'review-2',
      rating: 4,
      comment: 'Good, but room for improvement.',
      created_at: '2025-04-10',
      bookings: []
    }
  ];
}

module.exports = {
  getReviews
};
