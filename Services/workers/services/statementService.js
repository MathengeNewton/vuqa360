const { PrismaClient } = require('@prisma/client');
const { DateTime } = require('luxon');
const XLSX = require('xlsx');

const prisma = new PrismaClient();

/**
 * Formats an ISO date string to dd/mm/yyyy
 */
function formatDate(isoDate) {
    if (!isoDate) return 'N/A';
    return DateTime.fromJSDate(isoDate).toFormat('dd/MM/yyyy');
}

function getBaseRoute(routeCode) {
    if (!routeCode) return 'UNKNOWN';

    let match = routeCode.match(/^([A-Z0-9]+):\d+.*/);
    if (match) return match[1];

    match = routeCode.match(/^([A-Z0-9:]*\d+)[A-Z]$/i);
    if (match) return match[1];
    
    return routeCode;
}


/**
 * Fetches and processes data for a statement
 * @param {string} invoiceId - The ID of the invoice to generate a statement for
 * @returns {Buffer} - A buffer containing the generated Excel file
 */
async function generateStatementExcel(invoiceId) {
    // 1. Fetch all data related to this invoice
    const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
        include: {
            agency: true,
            trips: {
                include: {
                    route: true,
                    dispatch: {
                        include: {
                            vehicle: true,
                            bookings: true, // Get all bookings to count them
                        }
                    }
                }
            }
        }
    });

    if (!invoice) {
        throw new Error('Invoice not found');
    }

    invoice.trips.sort((a, b) => {
        const baseRouteA = getBaseRoute(a.route.route_code);
        const baseRouteB = getBaseRoute(b.route.route_code);
        if (baseRouteA !== baseRouteB) {
            return baseRouteA.localeCompare(baseRouteB);
        }
        if (a.route.route_code !== b.route.route_code) {
            return a.route.route_code.localeCompare(b.route.route_code);
        }
        return new Date(a.trip_date) - new Date(b.trip_date);
    });

    const statementData = [];
    const header = [
        'ID', 'Route', 'Date', 'Session', 'No of Reservations', 'NoShows', 'OnBoard', 'Distance', 'Cost/Km', 'Trip Cost'
        // 'Trip Cost Sum' (This is a-calc field)
    ];
    statementData.push(header);

    let currentRouteId = null;
    let routeSubtotal = 0;
    const grandTotal = {
        distance: 0,
        tripCost: 0,
        reservations: 0,
        noShows: 0,
        onBoard: 0,
    };

    // 2. Process each trip and its dispatches
    for (const trip of invoice.trips) {
        const routeName = `${trip.route.start_point} - ${trip.route.end_point}`;

        // Check if we are starting a new route group
        if (trip.route_id !== currentRouteId) {
            // If this isn't the very first route, add the subtotal row for the previous route
            if (currentRouteId !== null) {
                statementData.push(['', '', '', '', '', '', '', '', '', 'Route Total:', routeSubtotal.toFixed(2)]);
                statementData.push([]); // Add a blank row for spacing
            }
            currentRouteId = trip.route_id;
            routeSubtotal = 0;
        }

        // Each dispatch is a row in the statement
        for (const dispatch of trip.dispatch) {
            const bookings = dispatch.bookings || [];
            
            const pass_booked = bookings.length;
            const pass_onboard = bookings.filter(b => b.status === 'COMPLETED' || b.status === 'ONBOARD').length;
            const pass_noshow = bookings.filter(b => b.status === 'NO_SHOW').length;
            const distance = dispatch.trackedDistance || 0;
            const costPerKm = dispatch.cost_per_km || 0;
            const tripCost = dispatch.total_trip_cost || 0;

            statementData.push([
                dispatch.dispatch_code,
                routeName,
                formatDate(trip.trip_date),
                trip.trip_leg, // Session
                pass_booked,
                pass_noshow,
                pass_onboard,
                distance.toFixed(2),
                costPerKm.toFixed(2),
                tripCost.toFixed(2),
            ]);

            // Add to totals
            routeSubtotal += tripCost;
            grandTotal.distance += distance;
            grandTotal.tripCost += tripCost;
            grandTotal.reservations += pass_booked;
            grandTotal.noShows += pass_noshow;
            grandTotal.onBoard += pass_onboard;
        }
    }

    // 3. Add the final route subtotal
    if (currentRouteId !== null) {
        statementData.push(['', '', '', '', '', '', '', '', '', 'Route Total:', routeSubtotal.toFixed(2)]);
    }

    // 4. Add Grand Total row
    statementData.push([]); // Blank row
    statementData.push([
        'GRAND TOTAL', '', '', '', '', 
        grandTotal.reservations,
        grandTotal.noShows,
        grandTotal.onBoard,
        grandTotal.distance.toFixed(2),
        '', // Empty cell for Cost/Km
        grandTotal.tripCost.toFixed(2),
    ]);

    // 5. Create the Excel workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(statementData);
    
    // Auto-fit columns
    const colWidths = header.map((h, i) => ({
        wch: Math.max(...statementData.map(row => (row[i] ? row[i].toString().length : 0)), h.length) + 2
    }));
    ws['!cols'] = colWidths;
    
    XLSX.utils.book_append_sheet(wb, ws, 'Invoice Statement');

    // 6. Return the file as a Buffer
    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}


module.exports = { generateStatementExcel };