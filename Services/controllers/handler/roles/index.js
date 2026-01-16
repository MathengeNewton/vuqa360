class RolesHandler {
    // Fetch all roles
    async getAllRoles(req, reply) {
        try {
            const roles = await req.prisma.roles.findMany({
                orderBy: { name: 'asc' }
            });
            reply.send(roles);
        } catch (error) {
            reply.status(500).send({ success: false, message: 'Failed to fetch roles', error: error.message });
        }
    }

    // Assign a role to a user
    async assignRoleToUser(req, reply) {
        const { userId, roleId } = req.body;
        if (!userId || !roleId) {
            return reply.status(400).send({ success: false, message: 'userId and roleId are required.' });
        }
        try {
            await req.prisma.user.update({
                where: { id: userId },
                data: {
                    sys_roles: { connect: { id: roleId } }
                }
            });
            reply.send({ success: true, message: 'Role assigned to user.' });
        } catch (error) {
            reply.status(500).send({ success: false, message: 'Failed to assign role', error: error.message });
        }
    }

    // Remove a role from a user
    async removeRoleFromUser(req, reply) {
        const { userId, roleId } = req.body;
        if (!userId || !roleId) {
            return reply.status(400).send({ success: false, message: 'userId and roleId are required.' });
        }
        try {
            await req.prisma.user.update({
                where: { id: userId },
                data: {
                    sys_roles: { disconnect: { id: roleId } }
                }
            });
            reply.send({ success: true, message: 'Role removed from user.' });
        } catch (error) {
            reply.status(500).send({ success: false, message: 'Failed to remove role', error: error.message });
        }
    }
}

module.exports = { RolesHandler };