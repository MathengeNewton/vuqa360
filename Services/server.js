function ajvPlugin(ajv, options) {
  ajv.addKeyword('isFileType', {
    compile: (schema, parent, it) => {
      parent.type = 'file'
      delete parent.isFileType
      return () => true
    },
  })  
  return ajv
}

const fastify = require('fastify')({
  logger: true,
  ajv: { plugins: [ajvPlugin] }
});

const { allPlugins } = require('./utils/registerPlugins');
const { setupCronJobs } = require('./cronjobs/scheduler');
const { main } = require('./prisma/seed');
const { seedRoles } = require('./prisma/seed-roles');

// Register all plugins
allPlugins(fastify);

// Health check endpoint (simple version - checks after plugins are ready)
fastify.get('/health', async (request, reply) => {
  try {
    const checks = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {}
    };

    // Check database connection if available
    if (fastify.prisma) {
      try {
        await fastify.prisma.$queryRaw`SELECT 1`;
        checks.services.database = 'connected';
      } catch (err) {
        checks.services.database = 'disconnected';
        checks.status = 'degraded';
      }
    }

    // Check Redis connection if available
    if (fastify.redis) {
      try {
        await fastify.redis.ping();
        checks.services.redis = 'connected';
      } catch (err) {
        checks.services.redis = 'disconnected';
        checks.status = 'degraded';
      }
    }

    const statusCode = checks.status === 'healthy' ? 200 : 503;
    reply.code(statusCode);
    return checks;
  } catch (error) {
    reply.code(503);
    return { 
      status: 'unhealthy', 
      timestamp: new Date().toISOString(),
      error: error.message 
    };
  }
});

// Request/Response logging hooks
fastify.addHook('onRequest', (request, reply, done) => {
  console.log('Incoming request:', request.raw.url);
  done();
});

fastify.addHook('onResponse', (request, reply, done) => {
  console.log('Response sent:', reply.statusCode);
  done();
});

// Database seeding
// fastify.addHook('onReady', async function () {
//   await main(fastify);
// });

// fastify.addHook('onReady', async function () {
//   await seedRoles(fastify);
// });

// Setup all cron jobs
fastify.addHook('onReady', async function () {
  setupCronJobs(fastify);
  fastify.log.info('All cron jobs initialized');
});

async function start() {
  try { 
    await fastify.listen({ port: process.env.PORT });
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
}

start();