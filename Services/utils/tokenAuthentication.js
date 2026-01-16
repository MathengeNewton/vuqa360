const { SentryErrorLogging } = require('./exceptionHandler');
const jwt = require('jsonwebtoken');

class TokenService {
    async generateToken(userId, role) {
        try {
            // No expiresIn option means the token will never expire
            return jwt.sign({ user: userId, role }, process.env.JWT_SECRET);
        } catch (error) {
            SentryErrorLogging(error);
            return false;
        }
    }
    
    async generateMobileToken(userId, email, role) {
        try {
            // No expiresIn option means the token will never expire
            return jwt.sign({ user: userId, email, role }, process.env.JWT_SECRET);
        } catch (error) {
            SentryErrorLogging(error);
            return false;
        }
    }

    async generateSocketToken(userId, userEmail,tokenHash){
        try {
            return jwt.sign({ user: userId, email:userEmail, tokenHash:tokenHash }, process.env.JWT_SECRET);
        } catch (error) {
            SentryErrorLogging(error);
            return false;
        }
    }
}


const verifyAdmin = (request, reply, done) => {
    const { authorization } = request.headers;
    if (!authorization || !authorization.startsWith('Bearer ')) {
        reply.status(401).send({ details: 'Unauthorized access' });
    }

    const authString = authorization.replace("Bearer ", "");
    console.log('authString', authString)

    try {
        jwt.verify(authString, process.env.JWT_SECRET, (error, decoded_token) => {
            if (error) {
                SentryErrorLogging(error);
                console.log("error:",error)
                reply.status(401).send({ details: 'Unauthorized access' });
            } else {
                if (decoded_token.role && ( decoded_token.role === 'ADMIN' || decoded_token.role === 'SUPERADMIN' || decoded_token.role === 'CAPADMIN')) {
                    request.user = {
                        id: decoded_token.user,
                        role: decoded_token.role
                    };
                    done();
                } else {
                    reply.status(403).send({ details: 'Access forbidden: Admins only' });
                }
            }
        });
    } catch (error) {
        SentryErrorLogging(error);
        reply.status(401).send({ details: 'Unauthorized access' });
    }
};

const verifyDispatch = (request, reply, done) => {
    const { authorization } = request.headers;
    if (!authorization || !authorization.startsWith('Bearer ')) {
        reply.status(401).send({ details: 'Unauthorized access' });
    }

    const authString = authorization.replace("Bearer ", "");
    try {
        jwt.verify(authString, process.env.JWT_SECRET, (error, decoded_token) => {
            if (error) {
                SentryErrorLogging(error);
                reply.status(401).send({ details: 'Unauthorized access' });
            } else {
                if (decoded_token.role && decoded_token.role === 'ADMIN' || decoded_token.role === 'DISPATCH' ) {
                    request.user = {
                        id: decoded_token.user,
                        role: decoded_token.role
                    };
                    done();
                } else  {
                    reply.status(403).send({ details: 'Access forbidden: Dispatch only' });
                }
            }
        });
    } catch (error) {
        SentryErrorLogging(error);
        reply.status(401).send({ details: 'Unauthorized access' });
    }
};

const verifyAccounts = (request, reply, done) => {
    const { authorization } = request.headers;
    if (!authorization || !authorization.startsWith('Bearer ')) {
        reply.status(401).send({ details: 'Unauthorized access' });
    }

    const authString = authorization.replace("Bearer ", "");
    try {
        jwt.verify(authString, process.env.JWT_SECRET, (error, decoded_token) => {
            if (error) {
                SentryErrorLogging(error);
                reply.status(401).send({ details: 'Unauthorized access' });
            } else {
                if (decoded_token.role && decoded_token.role === 'ADMIN' || decoded_token.role === 'ACCOUNTS' ) {
                    request.user = {
                        id: decoded_token.user,
                        role: decoded_token.role
                    };
                    done();
                } else  {
                    reply.status(403).send({ details: 'Access forbidden: Dispatch only' });
                }
            }
        });
    } catch (error) {
        SentryErrorLogging(error);
        reply.status(401).send({ details: 'Unauthorized access' });
    }
};

const verifySuperAdmin = (request, reply, done) => {
    const { authorization } = request.headers;
    if (!authorization || !authorization.startsWith('Bearer ')) {
        reply.status(401).send({ details: 'Unauthorized access' });
    }

    const authString = authorization.replace("Bearer ", "");
    try {
        jwt.verify(authString, process.env.JWT_SECRET, (error, decoded_token) => {
            if (error) {
                SentryErrorLogging(error);
                reply.status(401).send({ details: 'Unauthorized access' });
            } else {
                if (decoded_token.role && decoded_token.role === 'SUPERADMIN') {
                    request.user = {
                        id: decoded_token.user,
                        role: decoded_token.role
                    };
                    done();
                } else {
                    reply.status(403).send({ details: 'Access forbidden: Admins only' });
                }
            }
        });
    } catch (error) {
        SentryErrorLogging(error);
        reply.status(401).send({ details: 'Unauthorized access' });
    }
};

const verifyCAPAdmin = (request, reply, done) => {
    const { authorization } = request.headers;
    if (!authorization || !authorization.startsWith('Bearer ')) {
        reply.status(401).send({ details: 'Unauthorized access' });
    }

    const authString = authorization.replace("Bearer ", "");
    try {
        jwt.verify(authString, process.env.JWT_SECRET, (error, decoded_token) => {
            if (error) {
                SentryErrorLogging(error);
                reply.status(401).send({ details: 'Unauthorized access' });
            } else {
                if (decoded_token.role && decoded_token.role === 'CAPADMIN') {
                    request.user = {
                        id: decoded_token.user,
                        role: decoded_token.role
                    };
                    done();
                } else {
                    reply.status(403).send({ details: 'Access forbidden: Admins only' });
                }
            }
        });
    } catch (error) {
        SentryErrorLogging(error);
        reply.status(401).send({ details: 'Unauthorized access' });
    }
};

const verifyMobile = (request, reply, done) => {
    const { authorization } = request.headers;
    if (!authorization || !authorization.startsWith('Bearer ')) {
        reply.status(401).send({ details: 'Unauthorized access' });
    }

    const authString = authorization.replace("Bearer ", "");
    try {
        jwt.verify(authString, process.env.JWT_SECRET, (error, decoded_token) => {
            if (error) {
                SentryErrorLogging(error);
                reply.status(401).send({ details: 'Unauthorized access' });
            } else {
                if (decoded_token.role && (decoded_token.role === 'DRIVER' || decoded_token.role === 'PASSENGER'  || decoded_token.role === 'SUPERADMIN'  || decoded_token.role === 'CAPADMIN'  || decoded_token.role === 'CAPAPROVER')) {
                    console.log("decoded_token: ",decoded_token);
                    request.user = {
                        id: decoded_token.user,
                        email: decoded_token.email,
                        role: decoded_token.role
                    };
                    done();
                } else {
                    reply.status(403).send({ details: 'Access forbidden: Admins only' });
                }
            }
        });
    } catch (error) {
        SentryErrorLogging(error);
        reply.status(401).send({ details: 'Unauthorized access' });
    }
};


module.exports = {
    TokenService,
    verifyAdmin,
    verifyMobile,
    verifySuperAdmin,
    verifyAccounts,
    verifyDispatch,
    verifyCAPAdmin
};
