
const fastifyPrismaClient = require("fastify-prisma-client");
const fastifysecuresession = require('@fastify/secure-session');
const fs = require('fs');
const path = require('path');
const version = process.env.APPLICATION_VERSION || '1.0.0';
const dashAuth = require('../routes/auth/dash');
const dashboardData =require('../routes/dashboard/dashboard');
const MobileAuthentication = require('../routes/auth/mobile');
const agencyRoutes = require('../routes/dashboard/agencies');
const tripRoutes = require('../routes/dashboard/trips');
const financesRoute = require('../routes/dashboard/finance');
const maintenancesRoutes = require('../routes/dashboard/maintenances');
const MobileRoutes = require('../routes/mobile/index');
const InvoiceRoutes = require("../routes/dashboard/invoices");
const bookingRoutes = require('../routes/dashboard/bookings');
const capAdminRoutes = require('../routes/dashboard/capAdmin');
const DriverLocationSocket  = require('../routes/sockets/driverLocation');
const ReportsRoutes = require('../routes/dashboard/reports');
const RolesRoutes = require('../routes/dashboard/roles');
const StatementRoutes = require('../routes/dashboard/statements');

const allPlugins = async (fastify) =>{   

    await fastify.register(require('@fastify/redis'), {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        closeClient: true,
        maxRetriesPerRequest: 3,
        enableReadyCheck: true,
        retry_strategy: function(options) {
            if (options.total_retry_time > 1000 * 60) {
                return new Error('Redis retry time exhausted');
            }
            return Math.min(options.attempt * 100, 3000);
        }
    });

    await  fastify.register(fastifysecuresession,{
        key: fs.readFileSync(path.join(__dirname, '../secret-key'))
    });

    await fastify.register(fastifyPrismaClient);

    await fastify.register(require('@fastify/cors'), {
        origin: true,
        methods: ['GET', 'PUT', 'POST', 'DELETE'],
    });

    await fastify.register(require('fastify-bcrypt'), {
        saltWorkFactor: 12
    });  

    await  fastify.register(require('@fastify/multipart'), {
        addToBody: true
    }); 

    await fastify.register(require('../firebase/config'));
    await fastify.register(require('../configs/queue.js'));

    const fastifyWebsocket = require('@fastify/websocket');

    await fastify.register(fastifyWebsocket); 

    await fastify.register(require('@fastify/swagger'), {
        exposeRoute: true,
        routePrefix: `/${process.env.API_PREFIX}`,
        openapi: {
            info: {
                title: `${process.env.APP_NAME}`,
                description: `${process.env.APP_DESCRIPTION}`,
                version: version,
            },
            servers: [
                {
                    url: `http://0.0.0.0:${process.env.PORT}`,
                    description: 'development server'
                }
            ],
            components: {
                securitySchemes: {
                    bearerAuth: {
                        type: 'http',
                        scheme: 'bearer',
                        bearerFormat: 'JWT',
                        description: 'Enter JWT Bearer token **_only_**'
                    }
                }
            },
            consumes: ['application/json', 'multipart/form-data'],
            produces: ['application/json'],
        }
    });
    await fastify.register(dashAuth,{prefix : `/dash/auth/`});
    await fastify.register(MobileAuthentication,{prefix : `/mobile/auth/`});
    await fastify.register(dashboardData,{prefix : `/dash/data`});
    await fastify.register(agencyRoutes,{prefix : `/dash/agencies`});
    await fastify.register(tripRoutes,{prefix : `/dash/trips`});
    await fastify.register(bookingRoutes,{prefix : `/dash/bookings`});
    await fastify.register(maintenancesRoutes, {prefix : `/dash/maintenances`});
    await fastify.register(financesRoute, {prefix : `/dash/finances`});
    await fastify.register(MobileRoutes, {prefix : `/mobile/`});
    await fastify.register(capAdminRoutes, {prefix : `/dash`});
    await fastify.register(ReportsRoutes, {prefix : `/reports`});
    await fastify.register(DriverLocationSocket);
    await fastify.register(InvoiceRoutes, {prefix : `/dash/invoices`});
    await fastify.register(RolesRoutes, {prefix : `/dash/roles`});
    await fastify.register(StatementRoutes, {prefix : `/dash/statements`});
    await fastify.register(require('../workers/documentsDeliveryWorker'));
    await fastify.after();
    await fastify.ready();
    
    console.log(fastify.printRoutes());


}

module.exports = { allPlugins };