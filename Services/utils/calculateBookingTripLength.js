const axios = require('axios');
const env = require('dotenv').config({ path: __dirname + '/../.env' });
const { SentryErrorLogging } = require('./exceptionHandler');

async function getDistanceBetweenPoints(origin, destination) {
    try {
        const apiKey = env.parsed.GOOGLEMAPS_API_KEY;
        const url = env.parsed.GOOGLEMAPS_DISTANCEMATRIX;

        console.log(`📍 Fetching distance from ${origin} to ${destination}...`);

        const params = {
            origins: origin,
            destinations: destination,
            key: apiKey
        };

        const response = await axios.get(url, { params });

        if (response.data.status === 'OK') {
            const element = response.data.rows[0].elements[0];
            if (element.status === 'OK') {
                const distanceInMeters = element.distance.value;
                const distanceInKm = (distanceInMeters / 1000).toFixed(2);
                console.log(`✅ Distance tracked: ${distanceInKm} km 🛣️`);
                return parseFloat(distanceInKm);
            } else {
                console.error(`❌ Error fetching distance: ${element.status}`);
                SentryErrorLogging(element.status);
                return null;
            }
        } else {
            console.error(`❌ API response error: ${response.data.status}`);
            SentryErrorLogging(response.data);
            return null;
        }
    } catch (error) {
        console.error(`⚠️ API request error: ${error.message}`);
        SentryErrorLogging(error);
        return null;
    }
}

async function getDistanceAlongRoute(origin, destination, waypoints) {
    try {
        const apiKey = env.parsed.GOOGLEMAPS_API_KEY;
        const directionsUrl = 'https://maps.googleapis.com/maps/api/directions/json';

        console.log(`🚗 Calculating distance along route: ${origin} ➡️ ${destination} with waypoints: ${waypoints?.join(' | ') || 'None'}`);

        const waypointStr = waypoints?.map(point => `via:${point}`).join('|') || '';

        const params = {
            origin,
            destination,
            waypoints: waypointStr,
            optimize: true,
            key: apiKey
        };

        const response = await axios.get(directionsUrl, { params });

        if (response.data.status === 'OK') {
            const route = response.data.routes[0];
            if (!route) {
                console.error('❌ No route found');
                return null;
            }
            console.log('Route:', route);

            let totalDistance = 0;
            let foundStart = false;
            let originLatLng = origin.split(',').map(coord => parseFloat(coord.trim()));
            let destLatLng = destination.split(',').map(coord => parseFloat(coord.trim()));

            for (const leg of route.legs) {
                const isStartNearby = isPointNearby(originLatLng[0], originLatLng[1], leg.start_location.lat, leg.start_location.lng);
                const isEndNearby = isPointNearby(destLatLng[0], destLatLng[1], leg.end_location.lat, leg.end_location.lng);

                if (isStartNearby) foundStart = true;
                if (foundStart) totalDistance += leg.distance.value;
                if (isEndNearby) break;
            }

            const distanceInKm = (totalDistance / 1000).toFixed(2);
            console.log(`✅ Distance along route: ${distanceInKm} km 🚦`);
            return parseFloat(distanceInKm);
        } else {
            console.error(`❌ API response error: ${response.data.status}`);
            SentryErrorLogging(response.data);
            return null;
        }
    } catch (error) {
        console.error(`⚠️ API request error: ${error.message}`);
        SentryErrorLogging(error);
        return null;
    }
}

async function calculateRouteDistance(origin, destination, waypoints = []) {
    try {
        const apiKey = process.env.GOOGLE_MAPS_API_KEY;
        const directionsUrl = 'https://maps.googleapis.com/maps/api/directions/json';

        // Format waypoints for the API request
        const formattedWaypoints = waypoints.join('|');

        // Set up parameters for the API request
        const params = {
            origin: origin,
            destination: destination,
            waypoints: formattedWaypoints,
            key: apiKey,
            mode: 'driving', // Change to 'walking', 'bicycling', or 'transit' if needed
            optimizeWaypoints: true // Optimizes the order of waypoints for the shortest route
        };

        // Make the API request
        const response = await axios.get(directionsUrl, { params });

        // Check if the response is OK
        if (response.data.status === 'OK') {
            const route = response.data.routes[0];
            let totalDistance = 0;

            // Sum up the distance of each leg
            route.legs.forEach((leg) => {
                totalDistance += leg.distance.value; // Distance in meters
            });

            const distanceInKm = (totalDistance / 1000).toFixed(2); // Convert to kilometers
            console.log(`Total distance: ${distanceInKm} km`);
            return parseFloat(distanceInKm);
        } else {
            console.error(`Error: ${response.data}`);
            return null;
        }
    } catch (error) {
        console.error(`Request failed: ${error.message}`);
        return null;
    }
}

function isPointNearby(lat1, lng1, lat2, lng2, toleranceMeters = 10) {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distance = R * c;
    return distance <= toleranceMeters;
}

module.exports = { getDistanceBetweenPoints, getDistanceAlongRoute, calculateRouteDistance };
