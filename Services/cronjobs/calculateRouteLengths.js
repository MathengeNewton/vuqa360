const { PrismaClient } = require('@prisma/client');
const axios = require('axios');
const { SentryErrorLogging } = require('../utils/exceptionHandler');
const cron = require('node-cron');


const prisma = new PrismaClient();

// Function to fetch the distance from Google Maps Distance Matrix API
async function getDistanceMatrix(startCoordinates, endCoordinates) {
    const apiKey = process.env.GOOGLEMAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${startCoordinates}&destinations=${endCoordinates}&key=${apiKey}`;

    try {
        const response = await axios.get(url);
        if (response.data.status === 'OK') {
            const distance = response.data.rows[0].elements[0].distance.value / 1000; // Convert meters to kilometers
            return distance;
        } else {
            console.error('Error fetching distance from Google Maps:', response.data.status);
            return null;
        }
    } catch (error) {
        console.error('Error in axios request to Distance Matrix API:', error);
        return null;
    }
}

// Function to fetch coordinates using Google Maps Geocoding API
async function getCoordinates(placeName) {
    const apiKey = process.env.GOOGLEMAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(placeName)}&key=${apiKey}`;

    try {
        const response = await axios.get(url);
        if (response.data.status === 'OK' && response.data.results.length > 0) {
            const { lat, lng } = response.data.results[0].geometry.location;
            return `${lat},${lng}`; // Return the coordinates as a string
        } else {
            console.error('Error fetching coordinates:', response.data.status);
            return null;
        }
    } catch (error) {
        console.error('Error in axios request to Geocoding API:', error);
        return null;
    }
}

async function processSystemRoutes() {
    try {
        console.log('***** Starting route length update job *****');

        // Step 1: Fetch routes with no route_length or length is 0
        const routes = await prisma.route.findMany({
            where: { route_length: { equals: 0 } },
            include: { stages: true }
        });

        for (const route of routes) {
            let startCoordinates = route.start_point_coordinates;
            let endCoordinates = route.end_point_coordinates;

            // Step 2: If coordinates are missing, fetch them using the Geocoding API
            if (!startCoordinates && route.start_point) {
                console.log(`Fetching coordinates for start point: ${route.start_point}`);
                startCoordinates = await getCoordinates(route.start_point);
                if (startCoordinates) {
                    await prisma.route.update({
                        where: { id: route.id },
                        data: { start_point_coordinates: startCoordinates }
                    });
                    console.log(`Updated start point coordinates for route ${route.route_code}`);
                }
            }

            if (!endCoordinates && route.end_point) {
                console.log(`Fetching coordinates for end point: ${route.end_point}`);
                endCoordinates = await getCoordinates(route.end_point);
                if (endCoordinates) {
                    await prisma.route.update({
                        where: { id: route.id },
                        data: { end_point_coordinates: endCoordinates }
                    });
                    console.log(`Updated end point coordinates for route ${route.route_code}`);
                }
            }

            // If coordinates are still missing after attempting to fetch them, skip this route
            if (!startCoordinates || !endCoordinates) {
                console.log(`Route ${route.route_code} is missing coordinates. Skipping.`);
                continue;
            }

            // Step 3: Get the route length from the Google Distance Matrix API
            const routeLength = await getDistanceMatrix(startCoordinates, endCoordinates);
            if (routeLength === null) {
                console.log(`Could not fetch distance for route ${route.route_code}. Skipping.`);
                continue;
            }

            // Step 4: Update the route with the retrieved route length
            await prisma.route.update({
                where: { id: route.id },
                data: { route_length: routeLength }
            });

            console.log(`Updated route length for route ${route.route_code} to ${routeLength} km`);

            // Step 5: Update each stage with its distance from the start point
            for (const stage of route.stages) {
                const stageDistance = await getDistanceMatrix(startCoordinates, stage.coordinates);
                if (stageDistance !== null) {
                    await prisma.stage.update({
                        where: { id: stage.id },
                        data: { distance_from_source: stageDistance }
                    });
                    console.log(`Updated stage ${stage.name} with distance ${stageDistance} km`);
                } else {
                    console.log(`Could not fetch distance for stage ${stage.name}. Skipping.`);
                }
            }
        }

        console.log('Route length update job completed successfully.');
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error updating route lengths:', error);
    } finally {
        await prisma.$disconnect();
    }
}

const scheduleprocessSystemRoutes = (prisma) => {
    cron.schedule('* * * * *', async () => {
        await processSystemRoutes(prisma);
    });
};
module.exports = { scheduleprocessSystemRoutes };
