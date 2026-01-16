const { SentryErrorLogging } = require('../../../utils/exceptionHandler');

class UserLogData {

    async fetchUserLogs(req, res) {
        try {
            const userId = req.user.id;

            const userLogs = await req.prisma.UserLog.findMany({
                where: {
                    userId: userId
                },
                orderBy: {
                    created_at: 'desc'
                }
            });

            if (userLogs.length) {
                res.status(200).send({ userLogs });
            } else {
                res.status(404).send({ details: 'No logs found for this user' });
            }

        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
}

module.exports = {
    UserLogData
};
