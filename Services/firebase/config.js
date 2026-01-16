const fastifyPlugin = require('fastify-plugin');
const admin = require('firebase-admin');
const path = require('path');

async function firebasePlugin(fastify, options) {
  const serviceAccount = require(path.join(__dirname, '..', '/keys/sideways-tours-travels-firebase-adminsdk-fbsvc-1d16069b48.json'));
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  fastify.decorate('firebaseAdmin', admin);
}

module.exports = fastifyPlugin(firebasePlugin);
