import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardBody, Typography } from "@material-tailwind/react";
import { fetchCapAdminReviews } from '../../../apis/capAdmin';
import * as XLSX from 'xlsx';
const userData = JSON.parse(localStorage.getItem("userDetails"));
const token = localStorage.getItem("token");


// Helper to render stars
const StarRating = ({ rating, max = 5 }) => (
  <span>
    {[...Array(max)].map((_, i) => (
      <span key={i} style={{ color: i < rating ? '#FFD600' : '#E0E0E0', fontSize: 20, marginRight: 1 }}>
        ★
      </span>
    ))}
  </span>
);

// Color coding for review cards
const getReviewColor = (rating) => {
  if (rating >= 4) return '#e6f9ea'; // greenish
  if (rating === 3) return '#fff9e6'; // yellowish
  return '#fdeaea'; // reddish
};
const getBorderColor = (rating) => {
  if (rating >= 4) return '#4caf50';
  if (rating === 3) return '#ff9800';
  return '#f44336';
};

// Color coding for booking status
const getStatusColor = (status) => {
  if (status === 'Completed') return '#e8f5e9';
  if (status === 'Pending') return '#fffde7';
  return '#ffebee';
};
const getStatusTextColor = (status) => {
  if (status === 'Completed') return '#388e3c';
  if (status === 'Pending') return '#fbc02d';
  return '#d32f2f';
};

function getDefaultDateRange() {
  const end = new Date();
  const start = new Date();
  start.setMonth(start.getMonth() - 1);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10)
  };
}

// Helper function to get empty filters
function getEmptyFilters() {
  return {
    startDate: '',
    endDate: '',
    userId: ''
  };
}

const ReviewCard = ({ review, expanded, onToggle }) => (
  <Card className="mb-4 shadow-sm">
    <CardBody className="p-0">
      <div
        onClick={onToggle}
        className="p-4 cursor-pointer border-b border-gray-200 hover:bg-gray-50 transition-colors"
      >
        <div className="flex justify-between items-center">
          <div className="flex-1">
            <Typography variant="h6" className="text-gray-800 mb-2">
              Review by {review.reviewer.name}
            </Typography>
            <div className="flex items-center gap-3 mb-2">
              <StarRating rating={review.rating} />
              <Typography variant="small" className="text-gray-500">
                {new Date(review.created_at).toLocaleDateString()}
              </Typography>
            </div>
            {review.comment && (
              <Typography variant="small" className="text-gray-600 italic mt-2">
                "{review.comment}"
              </Typography>
            )}
          </div>
          <Typography className="text-gray-400 text-xl">
            {expanded ? '▲' : '▼'}
          </Typography>
        </div>
      </div>
      
      {expanded && (
        <div className="p-4">
          <Typography variant="h6" className="text-gray-800 mb-3">
            Associated Bookings ({review.bookings?.length || 0})
          </Typography>
          {review.bookings && review.bookings.length > 0 ? (
            <div className="space-y-3">
              {review.bookings.map((booking) => (
                <Card key={booking.id} className="bg-gray-50 shadow-none border border-gray-200">
                  <CardBody className="p-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        {/* <Typography variant="small" className="font-semibold text-gray-800 mb-1">
                          Booking #{booking.id}
                        </Typography> */}
                        <div className="space-y-1">
                          {/* <Typography variant="small" className="text-gray-600">
                            <span className="font-medium">User:</span> {booking.user?.name || 'N/A'} ({booking.user?.email || 'N/A'})
                          </Typography> */}
                          <Typography variant="small" className="text-gray-600">
                            <span className="font-medium">Route:</span> {booking.route?.route_code || 'N/A'}
                          </Typography>
                          <Typography variant="small" className="text-gray-600">
                            <span className="font-medium">Date:</span> {new Date(booking.created_at).toLocaleDateString()}
                          </Typography>
                          {booking.driver && (
                            <Typography variant="small" className="text-gray-600">
                              <span className="font-medium">Driver:</span> {booking.driver.name} ({booking.driver.email})
                            </Typography>
                          )}
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-semibold ${
                        booking.status === 'COMPLETED' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {booking.status}
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          ) : (
            <Typography variant="small" className="text-gray-500 italic">
              No bookings associated with this review.
            </Typography>
          )}
        </div>
      )}
    </CardBody>
  </Card>
);


const CapAdminReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedReviewIds, setExpandedReviewIds] = useState([]);
  const [filters, setFilters] = useState(() => getEmptyFilters());
  const [pendingFilters, setPendingFilters] = useState(() => getEmptyFilters());
  const [userOptions, setUserOptions] = useState([]);

  // Helper to extract unique users from reviews
  const extractUsers = (reviewsArr) => {
    const users = {};
    reviewsArr.forEach(r => {
      if (Array.isArray(r.bookings)) {
        r.bookings.forEach(b => {
          if (b.user && b.user.name && b.user.id) {
            users[b.user.id] = b.user.name;
          }
        });
      }
    });
    return Object.entries(users).map(([id, name]) => ({ id, name }));
  };

  const exportToExcel = () => {
    if (!reviews || reviews.length === 0) {
      alert("No reviews to export.");
      return;
    }

    const dataForExport = [];
    // Add headers
    dataForExport.push([
      'Reviewer',
      'Rating',
      'Comment',
      'Review Date',
      'Route',
      'Booking Date',
      'Driver',
      'Booking Status'
    ]);

    // Add data rows
    reviews.forEach(review => {
      if (review.bookings && review.bookings.length > 0) {
        review.bookings.forEach(booking => {
          dataForExport.push([
            review.reviewer?.name || 'N/A',
            review.rating,
            review.comment || '',
            new Date(review.created_at).toLocaleDateString(),
            booking.route?.route_code || 'N/A',
            new Date(booking.created_at).toLocaleDateString(),
            booking.driver ? `${booking.driver.name} (${booking.driver.email})` : 'N/A',
            booking.status
          ]);
        });
      } else {
        // Add review even if it has no bookings
        dataForExport.push([
          review.reviewer?.name || 'N/A',
          review.rating,
          review.comment || '',
          new Date(review.created_at).toLocaleDateString(),
          'N/A',
          'N/A',
          'N/A',
          'N/A'
        ]);
      }
    });

    const worksheet = XLSX.utils.aoa_to_sheet(dataForExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reviews');

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `Reviews_Export_${timestamp}.xlsx`;

    XLSX.writeFile(workbook, filename);
  };

  const fetchReviews = async (appliedFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCapAdminReviews(token, {
        agencyId: userData.agencyId,
        startDate: appliedFilters.startDate,
        endDate: appliedFilters.endDate,
        userId: appliedFilters.userId
      });
      if (Array.isArray(data)) {
        console.log(data);
        setReviews(data);
        setUserOptions(extractUsers(data));
      } else {
        setReviews([]);
        setUserOptions([]);
        setError('No reviews found.');
      }
    } catch (err) {
      setReviews([]);
      setUserOptions([]);
      setError(err?.message || 'Failed to fetch reviews.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line
  }, [userData.agencyId, token]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setPendingFilters((prev) => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    setFilters(pendingFilters);
    fetchReviews(pendingFilters);
  };

  const clearFilters = () => {
    const emptyFilters = getEmptyFilters();
    setFilters(emptyFilters);
    setPendingFilters(emptyFilters);
    fetchReviews(emptyFilters);
  };

  const toggleReview = (id) => {
    setExpandedReviewIds((prev) =>
      prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id]
    );
  };

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6">
          <Typography variant="h6" color="white">
            Booking Reviews
          </Typography>
        </CardHeader>
        <CardBody className="px-6 pt-0 pb-2">
          <Typography variant="small" className="text-gray-600 mb-6">
            Each review is linked to 20 processed bookings. Expand a review to see its associated bookings, the user who made each booking, and the driver who handled the dispatch.
          </Typography>
          
          {/* Filters UI */}
          <div className="flex gap-4 mb-6 items-end">
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={pendingFilters.startDate}
                onChange={handleFilterChange}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={pendingFilters.endDate}
                onChange={handleFilterChange}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="userId" className="block text-sm font-medium text-gray-700 mb-1">User</label>
              <select
                id="userId"
                name="userId"
                value={pendingFilters.userId}
                onChange={handleFilterChange}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[120px]"
              >
                <option value="">All Users</option>
                {userOptions.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
            </div>
            <button
              onClick={applyFilters}
              className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 h-10"
            >
              Filter
            </button>
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-500 text-white font-semibold rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 h-10"
            >
              Clear Filters
            </button>
            <button
              onClick={exportToExcel}
              disabled={!reviews || reviews.length === 0}
              className="px-4 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 h-10 disabled:bg-gray-400"
            >
              Export
            </button>
          </div>

          {loading && (
            <div className="flex justify-center py-8">
              <Typography>Loading reviews...</Typography>
            </div>
          )}
          
          {error && (
            <div className="text-red-600 mb-4 p-3 bg-red-50 rounded-md">
              {error}
            </div>
          )}
          
          {!loading && !error && (!Array.isArray(reviews) || reviews.length === 0) && (
            <div className="flex flex-col items-center justify-center min-h-[340px] text-gray-600 mt-8">
              <svg width="110" height="110" viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="18" y="26" width="74" height="66" rx="10" fill="#fff" stroke="#393939" strokeWidth="3"/>
                <rect x="34" y="14" width="42" height="18" rx="6" fill="#fff" stroke="#393939" strokeWidth="3"/>
                <path d="M55 58l4.04 8.19 9.06 1.32-6.55 6.39 1.55 9.05L55 78.09l-8.1 4.25 1.55-9.05-6.55-6.39 9.06-1.32L55 58z" fill="#393939"/>
              </svg>
              <Typography variant="h5" className="mt-6 text-gray-700">No Reviews Available</Typography>
              <Typography variant="small" className="mt-2 text-center max-w-sm opacity-70">
                There are no reviews for the selected criteria.
              </Typography>
            </div>
          )}
          
          {!loading && !error && Array.isArray(reviews) && reviews.length > 0 && (
            <div className="space-y-6">
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  expanded={expandedReviewIds.includes(review.id)}
                  onToggle={() => toggleReview(review.id)}
                />
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default CapAdminReviewsPage;