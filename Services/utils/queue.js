const Bull = require('bull');

const uploadQueue = new Bull('sideways-queue', {
  redis: {
    host: '127.0.0.1',
    port: 6379
  }
});

module.exports = uploadQueue;
