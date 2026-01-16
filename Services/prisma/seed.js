const { SentryErrorLogging } = require('../utils/exceptionHandler');
const env = require('dotenv').config({ path: __dirname + '/../.env' });
const { hashPassword } = require('../utils/hash');

async function main(fastify) {
    try {
        const password = await hashPassword(env.parsed.ADMIN_PASSWORD);
        const create_admin_user = {
            data: {
                username: env.parsed.ADMIN_USER,
                email: env.parsed.ADMIN_EMAIL,
                password: password.hash,
                is2FAEnabled: true,
                roles: 'SUPERADMIN'
            }
        };

        const check_if_admin_exists = await fastify.prisma.user.findFirst({
            where: {
                email: env.parsed.ADMIN_EMAIL,
            }
        });

        if (!check_if_admin_exists) {
            await fastify.prisma.user.create(create_admin_user);
            console.log(`----Admin User Created. Application will now run----`);
        } else {
            console.log(`----Super Admin User already exists. Application will now run----`);
        }
    } catch (error) {
        SentryErrorLogging(error);
        console.log(`Error: ${error}`);
        await fastify.prisma.$disconnect();
        process.exit(1);
    }
}


module.exports = { main };
