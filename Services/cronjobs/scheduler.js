const cron = require('node-cron');

function setupCronJobs(fastify) {
  const jobs = [];

  // Job 1: Process trip costing every 1 minute
  const tripCostingJob = cron.schedule('*/1 * * * *', async () => {
    fastify.log.info('Running trip costing check (every 1 min)...');
    try {
      await require('./processCompletedTrips').processTripCosting(fastify.prisma);
      fastify.log.info('Trip costing check completed');
    } catch (error) {
      fastify.log.error({ error }, 'Error in trip costing job');
    }
  }, {
    timezone: 'Africa/Nairobi',
    scheduled: false // Don't start immediately
  });
  jobs.push(tripCostingJob);
  
  // Job 2: Every minute - Notifications, emails, SMS
  const notificationJob = cron.schedule('* * * * *', async () => {
    fastify.log.info('Running notification jobs...');
    try {
      const { sendMails } = require('./sendmails');
      const { scheduleSMSDelivery } = require('./sendSMS');
      const { sendNotificationsJob } = require('./firebaseNotificationsJob');

      sendMails(fastify.prisma);
      scheduleSMSDelivery(fastify.prisma);
      sendNotificationsJob(fastify);
      
      fastify.log.info('Notification jobs completed');
    } catch (error) {
      fastify.log.error({ error }, 'Error in notification jobs');
    }
  }, {
    timezone: 'Africa/Nairobi',
    scheduled: false
  });
  jobs.push(notificationJob);

  // Start all jobs
  jobs.forEach(job => job.start());
  fastify.log.info(`Started ${jobs.length} cron jobs`);

  // Cleanup on server close
  fastify.addHook('onClose', async () => {
    fastify.log.info('Stopping all cron jobs...');
    jobs.forEach(job => job.stop());
  });

  return jobs;
}

module.exports = { setupCronJobs };