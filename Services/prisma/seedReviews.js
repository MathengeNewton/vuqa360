const { SentryErrorLogging } = require('../utils/exceptionHandler');
const { faker } = require('@faker-js/faker');

// Predefined sensible ratings and comments
const sensibleReviews = [
    { rating: 5, comment: "Excellent service! The driver was professional and the vehicle was clean. Arrived on time." },
    { rating: 5, comment: "A perfect trip. Smooth ride and very punctual. Highly recommended." },
    { rating: 4, comment: "Good service overall. The trip was comfortable, though we started a few minutes late." },
    { rating: 4, comment: "Very reliable and safe. The driver knew the best routes to avoid traffic." },
    { rating: 3, comment: "The service was average. The vehicle was a bit old, but the driver was friendly." },
    { rating: 3, comment: "It was an okay experience. Nothing special to mention, but it got me to my destination." },
    { rating: 2, comment: "The driver was late and the vehicle wasn't very clean. Disappointing." },
    { rating: 1, comment: "Poor experience. The trip was delayed significantly and communication was lacking." }
];

async function seedReviews(fastify, agencyId) {
    try {
        console.log(`[seedReviews] Finding users for agencyId: ${agencyId}`);
        // Find 10 users associated with the agency directly or via assignedAgencies
        const users = await fastify.prisma.user.findMany({
            where: {
                OR: [
                    { agencyId: agencyId },
                    { assignedAgencies: { some: { id: agencyId } } }
                ]
            },
            take: 10,
        });

        if (users.length === 0) {
            console.log(`[seedReviews] No users found for agencyId: ${agencyId}`);
            return;
        }
        console.log(`[seedReviews] Found ${users.length} users.`);

        for (const user of users) {
            console.log(`[seedReviews] Fetching last 5 bookings for user: ${user.id}`);
            // For each user, get their last 5 completed bookings that don't have a review yet
            const bookings = await fastify.prisma.bookings.findMany({
                where: {
                    userId: user.id,
                    status: 'COMPLETED',
                    review_id: null
                },
                orderBy: { created_at: 'desc' },
                take: 5
            });

            if (bookings.length === 0) {
                console.log(`[seedReviews] No completed bookings without reviews found for user: ${user.id}`);
                continue;
            }

            for (const booking of bookings) {
                // Pick a random sensible review
                const randomReview = sensibleReviews[Math.floor(Math.random() * sensibleReviews.length)];

                const reviewData = {
                    data: {
                        rating: randomReview.rating,
                        comment: randomReview.comment,
                    }
                };

                console.log(`[seedReviews] Creating review for booking ID: ${booking.id}`);
                const feedback = await fastify.prisma.bookingFeedback.create(reviewData);
                console.log(`[seedReviews] Review created with ID: ${feedback.id}`);

                await fastify.prisma.bookings.update({
                    where: { id: booking.id },
                    data: { review_id: feedback.id }
                });
                console.log(`[seedReviews] Booking ${booking.id} updated with review ID ${feedback.id}`);
            }
        }

        console.log('----[seedReviews] Reviews seeded successfully----');
    } catch (error) {
        SentryErrorLogging(error);
        console.log(`[seedReviews] Error: ${error}`);
        await fastify.prisma.$disconnect();
        process.exit(1);
    }
}

module.exports = { seedReviews };