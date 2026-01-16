const { SentryErrorLogging } = require('../../../utils/exceptionHandler');
const { prisma } = require('@prisma/client');

class InvoicesHandler {
    async readInvoices(req, res) {
        try {
            const invoices = await req.prisma.invoice.findMany({
                orderBy: { issuedAt: 'desc' },
                include: {
                    agency: { select: { name: true } },
                    trips: {
                        select: {
                            dispatch: {
                                select: {
                                    _count: {
                                        select: { bookings: true }
                                    }
                                }
                            }
                        }
                    }
                }
            });

            const data = invoices.map(inv => {
                const totalBookings = inv.trips.reduce((tripSum, trip) => {
                    const dispatchBookings = trip.dispatch.reduce((dispatchSum, d) => {
                        return dispatchSum + (d._count?.bookings || 0);
                    }, 0);
                    return tripSum + dispatchBookings;
                }, 0);

                return {
                    id: inv.id,
                    status: inv.status,
                    invoiceNumber: inv.invoiceNumber,
                    periodStart: inv.periodStart,
                    periodEnd: inv.periodEnd,
                    routeType: inv.routeType,
                    organization: inv.agency ? inv.agency.name : '',
                    amount: inv.amount,
                    bookingsCount: totalBookings,
                    dateCreated: inv.issuedAt
                };
            });

            return res.status(200).send({ success: true, data });
        } catch (error) {
            // SentryErrorLogging(error);
            console.error("Error in readInvoices:", error);
            return res.status(500).send({ success: false, message: 'Internal server error' });
        }
    }    

    async readInvoiceById(req, res) {
        try {
            const { id } = req.params;
            console.log(`[LOG] Fetching LITE details for Invoice ID: ${id}`);

            const invoice = await req.prisma.Invoice.findUnique({
                where: { id },
                select: {
                    id: true,
                    invoiceNumber: true,
                    amount: true,
                    status: true,
                    issuedAt: true,
                    periodStart: true,
                    periodEnd: true,
                    agency: {
                        select: {
                            name: true,
                        },
                    },
                    trips: {
                        select: {
                            id: true,
                            trip_code: true,
                            trip_date: true,
                            route: {
                                select: {
                                    start_point: true,
                                    end_point: true,
                                },
                            },
                            dispatch: {
                                select: {
                                    id: true,
                                    dispatch_code: true,
                                    total_trip_cost: true,
                                    driver: { select: { username: true } },
                                    vehicle: { select: { registration: true } },
                                    _count: {
                                        select: { bookings: true }
                                    }
                                },
                            },
                        },
                    },
                },
            });

            if (!invoice) {
                console.warn(`[WARN] Invoice not found for ID: ${id}`);
                return res.status(404).send({ success: false, message: 'Invoice not found' });
            }
            
            
        
        const formattedTrips = invoice.trips.map(trip => ({
            ...trip,
            dispatch: trip.dispatch.map(d => ({
                id: d.id,
                dispatch_code: d.dispatch_code,
                total_trip_cost: d.total_trip_cost,
                driver: d.driver,
                vehicle: d.vehicle,
                bookingCount: d._count
            })),
            // Also add a total dispatch count per trip
            dispatchCount: trip.dispatch.length,
        }));
        
      const totalDispatches = formattedTrips.reduce((acc, trip) => acc + trip.dispatchCount, 0);
        const totalBookings = formattedTrips.reduce((acc, trip) => 
            acc + trip.dispatch.reduce((dispatchAcc, d) => dispatchAcc + d.bookingCount.bookings, 0), 0);

        const finalInvoiceData = {
            ...invoice,
            trips: formattedTrips,
            totalDispatchCount: totalDispatches,
            totalBookingCount: totalBookings,
        };

        console.log(`[LOG] Successfully fetched LITE data for Invoice #${invoice.invoiceNumber}.`);

        return res.status(200).send({ success: true, data: finalInvoiceData });

    } catch (error) {
        console.error(`[ERROR] Failed to process readInvoiceById for ID ${req.params.id}:`, error);
        return res.status(500).send({ success: false, message: 'Internal server error' });
    }
}

   async createInvoice(req, res) {
    try {
        const { agency_id, from, to, invoice_id, routeType } = req.body;
        
        // Standardize the routeType, defaulting to REGULAR as per your schema
        const effectiveRouteType = (routeType || 'REGULAR').toUpperCase();

        if (invoice_id) {
            // --- SYNC/UPDATE INVOICE LOGIC ---
            console.log(`[LOG] Syncing existing Invoice ID: ${invoice_id}`);
            
            const invoice = await req.prisma.invoice.findUnique({
                where: { id: invoice_id }
            });

            if (!invoice) {
                return res.status(404).send({ success: false, message: 'Invoice to update not found.' });
            }

            // FIX #1: Use the correct schema field 'route_type'
            // And use the routeType stored on the invoice itself
            const agencyRoutes = await req.prisma.route.findMany({
                where: { 
                    agency_id: invoice.agencyId, 
                    route_type: invoice.routeType // Use invoice's stored routeType
                }, 
                select: { id: true }
            });

            if (agencyRoutes.length === 0) {
                return res.status(404).send({ success: false, message: `No routes of type ${invoice.routeType} found for this invoice's agency.` });
            }
            const routeIds = agencyRoutes.map(route => route.id);

            // This query is now correct, as it only finds trips matching the invoice's original routeType
            const eligibleTrips = await req.prisma.trip.findMany({
                where: {
                    route_id: { in: routeIds },
                    invoice_id: null, 
                    trip_date: {
                        gte: invoice.periodStart, 
                        lte: invoice.periodEnd,
                    },
                },
                include: { dispatch: { select: { total_trip_cost: true } } },
            });

            if (eligibleTrips.length === 0) {
                return res.status(200).send({ success: true, message: 'Invoice is already up-to-date. No new trips found.' });
            }
            
            const newAmount = eligibleTrips.reduce((sum, trip) => {
                const tripCost = trip.dispatch.reduce((dispatchSum, dispatch) => {
                    return dispatchSum + (dispatch.total_trip_cost || 0);
                }, 0);
                return sum + tripCost;
            }, 0);

            const updatedInvoice = await req.prisma.invoice.update({
                where: { id: invoice_id },
                data: {
                    amount: { increment: newAmount },
                },
            });

            const tripIdsToUpdate = eligibleTrips.map(trip => trip.id);
            await req.prisma.trip.updateMany({
                where: { id: { in: tripIdsToUpdate } },
                data: { invoice_id: invoice_id },
            });

            return res.status(200).send({ success: true, data: updatedInvoice });

        } else {
            // --- CREATE NEW INVOICE LOGIC ---
            if (!agency_id || !from || !to) {
                return res.status(400).send({ success: false, message: 'agency_id, from, and to are required for a new invoice.' });
            }

            console.log(`[LOG] Creating new ${effectiveRouteType} invoice for Agency ID: ${agency_id}`);

            const startDate = new Date(from);
            const endDate = new Date(to);

            // FIX #2: Apply the route_type filter when finding routes
            const agencyRoutes = await req.prisma.route.findMany({
                where: { 
                    agency_id: agency_id,
                    route_type: effectiveRouteType // <-- THIS IS THE FIX
                },
                select: { id: true }
            });

            if (agencyRoutes.length === 0) {
                return res.status(404).send({ success: false, message: `No routes found for agency ${agency_id} with type ${effectiveRouteType}.` });
            }
            const routeIds = agencyRoutes.map(route => route.id);

            // This query is now correct, as it only gets trips from the pre-filtered routes
            const eligibleTrips = await req.prisma.trip.findMany({
                where: {
                    route_id: { in: routeIds },
                    invoice_id: null,
                    trip_date: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                include: {
                    dispatch: { 
                        select: {
                            total_trip_cost: true,
                        },
                    },
                },
            });

            if (eligibleTrips.length === 0) {
                return res.status(200).send({ success: true, message: 'No un-invoiced trips found in this period.' });
            }

            const totalAmount = eligibleTrips.reduce((sum, trip) => {
                const tripCost = trip.dispatch.reduce((dispatchSum, dispatch) => {
                    return dispatchSum + (dispatch.total_trip_cost || 0);
                }, 0);
                return sum + tripCost;
            }, 0);

            const today = new Date();
            const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

            const lastInvoice = await req.prisma.invoice.findFirst({
                where: { invoiceNumber: { startsWith: `INV-${dateStr}` } },
                orderBy: { created_at: 'desc' },
            });

            let seq = 1;
            if (lastInvoice?.invoiceNumber) {
                const match = lastInvoice.invoiceNumber.match(/INV-\d{8}-(\d+)/);
                if (match) {
                    seq = parseInt(match[1], 10) + 1;
                }
            }
            const invoiceNumber = `INV-${dateStr}-${seq.toString().padStart(4, '0')}`;

            // FIX #3: Save the routeType to the new invoice
            const invoice = await req.prisma.invoice.create({
                data: {
                    invoiceNumber,
                    agency: { connect: { id: agency_id } },
                    periodStart: startDate,
                    periodEnd: endDate,
                    status: 'NEW',
                    amount: totalAmount,
                    routeType: effectiveRouteType, // <-- THIS IS THE FIX
                },
            });

            const tripIdsToUpdate = eligibleTrips.map(trip => trip.id);
            await req.prisma.trip.updateMany({
                where: {
                    id: { in: tripIdsToUpdate },
                },
                data: {
                    invoice_id: invoice.id,
                },
            });

            return res.status(200).send({ success: true, data: invoice });
        }

    } catch (error) {
        SentryErrorLogging(error);
        console.error("Error creating/syncing invoice:", error);
        return res.status(500).send({ success: false, message: 'Internal server error' });
    }
}

async deleteInvoice(req, res) {
    try {
        const { id } = req.body;

        if (!id) {
            return res.status(400).send({ success: false, message: 'Invoice ID is required.' });
        }
        const updatedTrips = await req.prisma.trip.updateMany({
            where: { invoice_id: id },
            data: {
                invoice_id: null,
            },
        });

        console.log(`[LOG] Detached ${updatedTrips.count} trips from Invoice ID: ${id}`);

        const deletedInvoice = await req.prisma.invoice.delete({
            where: { id: id },
        });

        console.log(`[LOG] Successfully deleted Invoice #${deletedInvoice.invoiceNumber}`);

        return res.status(200).send({ success: true, message: `Invoice ${deletedInvoice.invoiceNumber} deleted and ${updatedTrips.count} trips detached.` });

    } catch (error) {
        SentryErrorLogging(error);
        console.error("Error deleting invoice:", error);

        if (error.code === 'P2025') {
            return res.status(404).send({ success: false, message: 'Invoice not found.' });
        }

        return res.status(500).send({ success: false, message: 'Internal server error' });
    }
}

   
    createStatement=(fastify)=>async (req, res) =>{

    try {
        const { email, statementId, type } = req.body;

        const emails = email.split(',')
                             .map(e => e.trim())
                             .filter(e => e.length > 0);

        if (emails.length === 0) {
            return res.status(400).send({ success: false, message: 'No valid email addresses provided.' });
        }

        for (const singleEmail of emails) {
            await fastify.queues.documentGenerationQueue.add(
                'generateStatement',
                {
                    email: singleEmail,
                    id: statementId,
                    documentType: type
                },
                { delay: 1000, attempts: 3, backoff: { type: 'exponential', delay: 10000 } }
            );
        }

        return res.status(200).send({ 
            success: true, 
            message: `Statement will be generated and sent to ${emails.length} email(s).` 
        });
        
    } catch (error) {
        SentryErrorLogging(error);
        console.error("Error generating statement:", error);
        return res.status(500).send({ success: false, message: 'Internal server error' });
    }
}

    async updateInvoiceStatus(req, res) {
        try {
            const { id, status } = req.body;
            const invoice = await req.prisma.invoice.update({
                where: { id },
                data: { status: status.toUpperCase() },
            });
            return res.status(200).send({ success: true, data: invoice });
        } catch (error) {
            SentryErrorLogging(error);
            console.error(error);
            return res.status(500).send({ success: false, message: 'Internal server error' });
        }
    }
}

module.exports = { InvoicesHandler };