const { SentryErrorLogging } = require('../utils/exceptionHandler');
const env = require('dotenv').config({ path: __dirname + '/../.env' });

const roles = [
    'SUPERADMIN',
    'ADMIN',
    'DISPATCH',
    'ACCOUNTS',
    'CAPADMIN',
    'CAPAPROVER',
    'DRIVER',
    'PASSENGER'
];

async function seedRoles(fastify) {
    try {
        for (const name of roles) {
            const check_if_role_exists = await fastify.prisma.roles.findUnique({
                where: { name }
            });

            if (!check_if_role_exists) {
                await fastify.prisma.roles.create({
                    data: { name }
                });
                console.log(`----Role ${name} created----`);
            } else {
                console.log(`----Role ${name} already exists----`);
            }
        }
    } catch (error) {
        SentryErrorLogging(error);
        console.log(`Error: ${error}`);
        await fastify.prisma.$disconnect();
        process.exit(1);
    }
}

module.exports = { seedRoles };