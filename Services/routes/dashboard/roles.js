const { RolesHandler } = require('../../controllers/handler/roles');
const { verifyAdmin } = require('../../utils/tokenAuthentication');

function RolesRoutes(fastify, options, done) {
    const rolesHandler = new RolesHandler();

    // Fetch all roles
    fastify.get('/', {
        preHandler: verifyAdmin,
        handler: rolesHandler.getAllRoles
    });

    // Assign a role to a user
    fastify.post('/assign', {
        preHandler: verifyAdmin,
        handler: rolesHandler.assignRoleToUser
    });

    // Remove a role from a user
    fastify.post('/remove', {
        preHandler: verifyAdmin,
        handler: rolesHandler.removeRoleFromUser
    });

    done();
}

module.exports = RolesRoutes;