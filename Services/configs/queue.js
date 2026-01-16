const fp = require('fastify-plugin');
const { Queue } = require('bullmq');
const IORedis = require('ioredis');

// This is your queue config file
async function fastifyQueues(fastify) {
  const connection = new IORedis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
    maxRetriesPerRequest: null,
    enableReadyCheck: false
  });

  // Create BullMQ queue instance with the correct name
  const documentGenerationQueue = new Queue('documentGenerationQueue', { connection });

  // Decorate Fastify instance
  fastify.decorate('queues', { documentGenerationQueue, connection });

  // Clean up on shutdown
  fastify.addHook('onClose', async () => {
    await documentGenerationQueue.close();
    await connection.quit();
  });
}

// FIX: Give the plugin a name so other plugins can depend on it
module.exports = fp(fastifyQueues, { name: 'fastify-queues' });
