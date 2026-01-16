const { TokenService } = require('../../../utils/tokenAuthentication');
const { 
    adminLoginSchema,
    recoverPasswordSchema,
    createAdminSchema,
    updateAdminSchema,
    createCAPAdminSchema,
    deactivateUserSchema,
    fetchUserDataSchema
} = require('../../schema/auth/dashauth.js');
const { hashPassword, verifyPassword } = require('../../../utils/hash.js');
const { SentryErrorLogging } = require('../../../utils/exceptionHandler');
const { queueMail } = require('../../../utils/Queues');
const { registerCAPADMINAccountEmail, registerAdminAccountEmail, resetPasswordConfirmation, activateUser, deActivateUser, onappPasswordReset } = require('../../../mails/registerAccount');
const Joi = require('joi');

const tokenService = new TokenService();

const generateRandomString = (length) => {
    let result = '';
    const characters = '123456789';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
};

class DashAuth {
    
    async adminUserLogin(req, res) {
        try {
            const request_object = req.body;
            const { error } = adminLoginSchema.validate(request_object);
            let mail = request_object.email.toLowerCase()
            if (!error) {
                const user = await req.prisma.user.findUnique({
                    where: { email: mail }
                });
                if (user && user.is2FAEnabled) {
                    const verifyPass = await verifyPassword(request_object.password, user.password);
                    if (verifyPass) {
                        const token = await tokenService.generateToken(user.id, user.roles);
                        await req.prisma.userLogs.create({
                            data: { 
                                user:{
                                    connect:{
                                        id:user.id
                                    }
                                },
                                action: `${user.roles} login`
                            }
                        });

                        let userDetails = {
                                isAdmin: true,
                                isSuperAdmin: user.roles === 'SUPERADMIN',
                                username: user.username,
                                email: user.email,
                                roles: user.roles,
                                is2FAEnabled: user.is2FAEnabled,
                                twofaType: user.twofaType,                                
                                agencyId: user.agencyId
                            };
                        

                        res.status(201).send({
                            token: token,
                            userDetails: userDetails
                        });
                    } else {
                        res.status(400).send({
                            details: 'Incorrect password'
                        });
                    }
                } else {
                    res.status(400).send({
                        details: 'Ensure that your account is active and the email is correct.'
                    });
                }
            } else {
                console.log("Error: ", error);
                res.status(403).send({
                    details: 'Check email or password and try again'
                });
            }
        } catch (e) {
            SentryErrorLogging(e);
            console.log("Error: ", e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async recoverPassword(req, res) {
        try {
            const request_object = req.body;
            const { error } = recoverPasswordSchema.validate(request_object);
            if (!error) {
                const user = await req.prisma.user.findUnique({
                    where: { email: request_object.email }
                });
                if (user && user.status === 'ACTIVE') {
                    const newPassword = generateRandomString(7);
                    const hashed_password = await hashPassword(newPassword);
                    await req.prisma.user.update({
                        where: { email: request_object.email },
                        data: { password: hashed_password.hash }
                    });

                    const mailTemplate = resetPasswordConfirmation(user.name||'', user.email, newPassword);
                    await queueMail(req.prisma, 'Password Reset Notification', request_object.email, mailTemplate);

                    res.status(200).send({ details: 'Password reset successfully. Check your email for the new password.' });
                } else {
                    res.status(400).send({ details: 'Ensure that your account is active and the email is correct.' });
                }
            } else {
                res.status(403).send({ details: 'Check payload data and try again' });
            }
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async createAdminUser(req, res) {
        try {
            console.log("Execution Happened");
            const { email, username, role, mobileNumber } = req.body;
            const { error } = createAdminSchema.validate(req.body);
            if (error) {
                console.log("Validation error:", error);
                return res.status(400).send({ details: 'Invalid data in request body' });
            }    
            const emailLowered = email.toLowerCase();    
            const password = generateRandomString(7);
            const hashedPassword = await hashPassword(password);
            const existingUser = await req.prisma.user.findUnique({ where: { email: emailLowered } });
            if (existingUser) {
                throw new Error('A user with this email already exists');
            }        
            await req.prisma.user.create({
                data: {
                    email: emailLowered,
                    username,
                    password: hashedPassword.hash,
                    roles: role,
                    is2FAEnabled: true,
                    mobileNumber: mobileNumber || ''
                }
            });

            await req.prisma.userLogs.create({
                data: {
                    user:{
                        connect:{
                            id: req.user.id
                        }
                    },action: `created user ${emailLowered}`
                }
            });
    
            const mailTemplate = registerAdminAccountEmail(username, emailLowered, password);
            await queueMail(req.prisma, 'Admin Account Created', emailLowered, mailTemplate);
    
            return { details: 'Admin account created successfully' };
    
        } catch (e) {
            if (e.message === 'A user with this email already exists') {
                return res.status(400).send({ details: e.message });
            }
            SentryErrorLogging(e);
            console.log("error:", e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async updateDashboardUser(req, res) {
        try {
            const { id, email, username,role, mobileNumber, index_no, status,account_type, contract_expiry,department } = req.body;
           
            const emailLowered = email.toLowerCase();
            const existingUser = await req.prisma.user.findUnique({ where: { id } });
            if (!existingUser) {
                return res.status(404).send({ details: 'User not found' });
            }
    
            await req.prisma.user.update({
                where: { id },
                data: {
                    username,
                    index_no: index_no || existingUser.index_no ,
                    email: emailLowered || existingUser.email,
                    roles: role || existingUser.roles,
                    mobileNumber: mobileNumber || existingUser.mobileNumber,
                    status: status || existingUser.status,
                    account_type: account_type || existingUser.account_type,
                    contract_expiry: contract_expiry ? new Date(contract_expiry) : existingUser.contract_expiry,
                    agencyId: department || existingUser.agencyId
                },
            });
    
            await req.prisma.userLogs.create({
                data: { 
                     user:{
                        connect:{
                            id:req.user.id
                        }
                    },
                    action: `Updated user ${emailLowered} account details`,
                },
            });
    
            return res.status(200).send({ details: 'User updated successfully', });
    
        } catch (e) {
            if (e.code === 'P2002') {
                return res.status(400).send({ details: 'A user with this email already exists' });
            }
            SentryErrorLogging(e);
            console.log("error:", e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    

    async activateAdminUser(req, res) {
        const { code } = req.body;
    
        if (!code) {
            return res.status(400).send({ details: 'Activation code is required' });
        }
    
        try {
            const activationRecord = await req.prisma.activationCodes.findUnique({
                where: { activationCode: code },
            });
    
            if (!activationRecord || activationRecord.expiry < new Date()) {
                return res.status(400).send({ details: 'Invalid or expired activation code' });
            }

            console.log("activationRecord: ", activationRecord)
    
            const activatedUser = await req.prisma.user.update({
                where: { id: activationRecord.userId },
                data: { status: 'ACTIVE' },
            });
    
            await req.prisma.activationCodes.delete({
                where: { activationCode:code },
            });
    
            await req.prisma.userLogs.create({
                data: { 
                     user:{
                        connect:{
                            id:activatedUser.id
                        }
                    }, 
                    action: 'activate admin ACCOUNT',
                },
            });
    
            res.status(200).send({ details: 'User account activated successfully' });
        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }   

    async createBulkUsers(req, res) {
        const users = req.body;
    
        // Validate each user in the list
        const validationErrors = users.map(user => createUserSchema.validate(user)).filter(result => result.error);
        if (validationErrors.length > 0) {
            return res.status(400).send({ details: 'Invalid data in request body', errors: validationErrors });
        }
    
        try {
            const usersData = users.map(user => {
                const emailLowered = user.email.toLowerCase();
                return {
                    email: emailLowered,
                    username: user.username,
                    mobileNumber: user.mobileNumber,
                    role: user.role,
                    agencyId: user.agencyId || '',
                    departmentId: user.departmentId || '',
                    approverId: user.approverId || ''
                };
            });
    
            // Create users in a single transaction
            const createdUsers = await req.prisma.user.createMany({
                data: usersData,
                skipDuplicates: true
            });
    
            // Schedule emails for each created user
            for (const user of createdUsers) {
                const password = generateRandomString(7);
                const activationCode = generateRandomString(5);
                const hashedPassword = await hashPassword(password);
    
                // Update the user with the hashed password
                await req.prisma.user.update({
                    where: { email: user.email },
                    data: { password: hashedPassword.hash }
                });
    
                // Create activation codes
                await req.prisma.activationCodes.create({
                    data: {
                        userId: user.id,
                        activationCode,
                        expiry: new Date(Date.now() + 24 * 60 * 60 * 1000)
                    }
                });
    
                // Log the user creation
                await req.prisma.userLogs.create({
                    data: { 
                        user:{
                                connect:{
                                    id:user.id
                                }
                            },
                        action: 'create admin'
                    }
                });
    
                // Schedule email
                const mailTemplate = registerAdminAccountEmail(user.username, user.email, password, user.role, activationCode);
                await queueMail(req.prisma, 'Admin Account Created', user.email, mailTemplate);
            }
    
            res.status(201).send({ details: 'Users created successfully', createdUsers });
        } catch (e) {
            console.error('Error in create BulkUsers:', e);
    
            if (e.code === 'P2002' && e.meta && e.meta.target && e.meta.target.includes('email')) {
                return res.status(400).send({ details: 'Some users already exist' });
            }
    
            if (!res.headersSent) {
                res.status(500).send({ details: 'Service currently unavailable' });
            }
        }
    }    
             
    async activateDeactivateUser(req, res) {
        try {
            const request_object = req.body;
            const { error } = deactivateUserSchema.validate(request_object);
            if (error) {
                return res.status(403).send({
                    details: 'Check your payload and try again.'
                });
            }
    
            const user = await req.prisma.user.findUnique({
                where: { id: request_object.id }
            });
    
            if (!user) {
                return res.status(404).send({ details: 'User not found' });
            }
    
            let updatedStatus, mailTemplate;
    
            switch (user.status) {
                case 'ACTIVE':
                    updatedStatus = 'INACTIVE';
                    mailTemplate = deActivateUser(user.name || '');
                    break;
                case 'INACTIVE':
                    updatedStatus = 'ACTIVE';
                    mailTemplate = activateUser(user.name || '', user.email);
                    break;
                default:
                    updatedStatus = 'ACTIVE';
                    mailTemplate = activateUser(user.name || '', user.email);
                    break;
            }
    
            await req.prisma.user.update({
                where: { id: request_object.id },
                data: { status: updatedStatus }
            });
    
            await req.prisma.userLogs.create({
                data:  { 
                        user:{
                                connect:{
                                    id:req.user.id
                                }
                            },
                    action: `User ${user.username} status updated to ${updatedStatus.toLowerCase() || 'undefined'}`
                }
            });
    
            if (mailTemplate) {
                await queueMail(req.prisma, 'User Status Update Notification', user.email, mailTemplate);
            }
    
            return { details: 'User status successfully updated.' };
    
        } catch (e) {
            console.log(e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    };
    

    async getUserTypes(req, res) {
        try {
            const userRoleEnum = [
                'SUPERADMIN',
                'ADMIN',
                'DISPATCH',
                'ACCOUNTS',
                'CAPADMIN',
                'CAPAPROVER',
                'DRIVER',
                'PASSENGER'
            ];
    
            const userStatusEnum = [
                'ACTIVE',  // Add your actual enum values here
                'INACTIVE'
            ];
    
            const passengerContractStatusEnum = [
                'PENDING', // Add your actual enum values here
                'CONFIRMED'
            ];
    
            const twofaTypeEnum = [
                'SMS', // Add your actual enum values here
                'EMAIL'
            ];
    
            res.status(200).send({
                userRoles: userRoleEnum,
                userStatuses: userStatusEnum,
                passengerContractStatuses: passengerContractStatusEnum,
                twofaTypes: twofaTypeEnum
            });
        } catch (e) {
            SentryErrorLogging(e);
            console.log("Error: ", e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
        
    async getUserData(req, res) {
        try {
            const request_object = req.body;
            console.log(req.body)
            const { error } = fetchUserDataSchema.validate(request_object);
            if (error) {
                return res.status(403).send({
                    details: 'Check your payload and try again.'
                });
            }

            const user = await req.prisma.user.findUnique({
                where: { id: request_object.id },
                include: {                    
                    userLogs: { orderBy: { created_at: 'desc'}, take: 30  },
                    sys_roles:{ select: { name: true, id: true } },
                    assignedAgencies: { select: { id: true, name: true } },
                    agency: { select: { id: true, name: true } }
                }
            });

            if (!user) {
                return res.status(404).send({ details: 'User not found' });
            }

            // Collect assigned agencies and agencyId, remove duplicates
            let agencies = [];
            if (user.assignedAgencies && Array.isArray(user.assignedAgencies)) {
                agencies = user.assignedAgencies.map(a => ({ id: a.id, name: a.name }));
            }
            if (user.agency) {
                // Only add if not already present
                if (!agencies.some(a => a.id === user.agency.id)) {
                    agencies.push({ id: user.agency.id, name: user.agency.name });
                }
            }

            let userDetails = {
                id: user.id,
                username: user.username,
                email: user.email,
                index_no: `${user.index_no}`,
                roles: user.roles,
                sys_roles: user.sys_roles,
                mobileNumber: user.mobileNumber,
                twofaType: user.twofaType,
                status: user.status,
                userLogs: user.userLogs,
                contract_expiry: user.contract_expiry,
                assignedAgencies: agencies
            };           

            res.status(200).send(userDetails);

        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            return res.status(500).send({ details: 'An error occurred while processing your request.' });
        }
    }
    
    async createCAPAdminUser(req, res) {
        try {
            const request_object = req.body;
            const { error, value } = createCAPAdminSchema.validate(request_object);
            if (!error) {
                const existing_user = await req.prisma.user.findUnique({
                    where: { email: request_object.email }
                });
                if (existing_user) {
                    res.status(400).send({ details: 'A user with this email already exists' });
                } else {
                    const password = generateRandomString(7);
                    const hashed_password = await hashPassword(password);
                    const newAdminData = {
                        email: request_object.email,
                        username: request_object.username,
                        password: hashed_password.hash,
                        organisationId: request_object.organisationId,
                        departmentId: request_object.departmentId || '',
                        roles: 'CAPADMIN',
                        profilePhoto: request_object.profilePhoto || '',
                        drivingLicensePhoto: request_object.drivingLicensePhoto || '',
                        mobileNumber: request_object.mobileNumber || ''
                    };
                    const newAdmin = await req.prisma.user.create({ data: newAdminData });
                    if (newAdmin) {
                        const mailTemplate = registerCAPADMINAccountEmail(newAdmin.username, newAdmin.email, password);
                        await queueMail(req.prisma,'Admin Account Created', newAdmin.email,  mailTemplate);

                        await req.prisma.userLogs.create({
                            data: { 
                        user:{
                                connect:{
                                    id:newAdmin.id
                                }
                            }, 
                                action: 'create CAP Admin Account'
                            }
                        });

                        res.status(201).send({ details: 'Admin account created successfully and email enqueued.' });
                    } else {
                        res.status(400).send({ details: 'Failed to create admin account. Please try again.' });
                    }
                }
            } else {
                res.status(403).send({ details: 'Check payload data and try again' });
            }
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async enableDisable2FA(req, res) {
        try {
            const { userId, is2FAEnabled } = req.body;
            await req.prisma.user.update({
                where: { id: userId },
                data: { is2FAEnabled: is2FAEnabled }
            });
            res.status(200).send({ details: `2FA ${is2FAEnabled ? 'enabled' : 'disabled'} successfully.` });
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async toggle2FA(req, res) {
        try {
            const { userId, twofaType } = req.body;
            await req.prisma.user.update({
                where: { id: userId },
                data: { twofaType: twofaType }
            });
            res.status(200).send({ details: `2FA type changed to ${twofaType} successfully.` });
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async change2FAType(req, res) {
        try {
            const schema = Joi.object({
                userId: Joi.string().required(),
                twofaType: Joi.string().valid('authenticator', 'email', 'sms').required()
            });

            const { error, value } = schema.validate(req.body);
            if (error) {
                return res.status(400).send({ details: error.details[0].message });
            }

            const { userId, twofaType } = value;

            await req.prisma.user.update({
                where: { id: userId },
                data: { twofaType: twofaType }
            });

            res.status(200).send({ details: `2FA type changed to ${twofaType} successfully.` });
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async resetPassword(req, res) {
        try {
            const { account } = req.body;
            let userId = (account === "self") ? req.user.id : account;
            const user = await req.prisma.user.findUnique({
                where: { id: userId }
            });
            const newPassword = generateRandomString(7);
            const hashed_password = await hashPassword(newPassword);
            await req.prisma.user.update({
                where: { id: userId },
                data: { password: hashed_password.hash }
            });    
            await req.prisma.userLogs.create({
                data: {
                    user:{
                        connect:{
                            id:userId
                        }
                    }, 
                    action: 'password reset'
                }
            });    
            const mailTemplate = onappPasswordReset(user.name || '', user.email, newPassword);
            await queueMail(req.prisma, 'Password Reset Notification', user.email, mailTemplate);
            res.status(200).send({ details: 'Password reset successfully. Check your email for the new password.' });
        } catch (e) {
            SentryErrorLogging(e);
            console.log("error:",e)
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchUserLogs(req, res) {
        try {
            const userId = req.user.id;      
            const userLogs = await req.prisma.UserLogs.findMany({
                where: { userId: userId },
                select: {
                    action: true,
                    created_at: true,
                },
                orderBy: { created_at: 'desc' },
                take: 1000,
            });
            res.status(200).send(userLogs);
        } catch (e) {
            SentryErrorLogging(e);
            console.log("error:",e)
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

     async deassignAgency(req, res) {
        try {
            const { userId, agencyId } = req.body;
            if (!userId || !agencyId) {
                return res.status(400).send({ details: 'Ensure you pass both userId and agencyId' });
            }

            // Fetch user to check current agencyId
            const user = await req.prisma.user.findUnique({
                where: { id: userId },
                select: { agencyId: true }
            });

            if (!user) {
                return res.status(404).send({ details: 'User not found' });
            }

            // Prepare update object
            const updateData = {
                updated_at: new Date(),
                assignedAgencies: {
                    disconnect: [{ id: agencyId }]
                }
            };

            // Only remove agencyId if it matches the passed agencyId
            if (user.agencyId === agencyId) {
                updateData.agencyId = null;
            }

            await req.prisma.user.update({
                where: { id: userId },
                data: updateData
            });

            return { details: 'User deassigned successfully' };
        } catch (e) {
            SentryErrorLogging(e);
            console.log("error:", e);
            return { details: 'Service currently unavailable' };
        }
    }

    async assignAgency(req, res) {
        try {
            const { userId, agencyId } = req.body;
            console.log(`[assignAgency] Received request to assign user ${userId} to agency ${agencyId}`);
            if (!userId || !agencyId) {
                console.warn(`[assignAgency] Missing userId or agencyId. userId: ${userId}, agencyId: ${agencyId}`);
                return res.status(400).send({ details: 'Ensure you pass both userId and agencyId' });
            }

            // Fetch user to check current agencyId
            console.log(`[assignAgency] Fetching user ${userId} from the database...`);
            const user = await req.prisma.user.findUnique({
                where: { id: userId },
                select: { 
                    agencyId: true, 
                    assignedAgencies: {
                        select: { id: true }
                    }
                }
            });
            console.log(`[assignAgency] User fetch result: ${user ? 'Found' : 'Not Found'}`);

            if (!user) {
                console.warn(`[assignAgency] User ${userId} not found.`);
                return res.status(404).send({ details: 'User not found' });
            }
            
            // Check for existing association
            console.log(`[assignAgency] Checking for existing association...`);
            const isAssociated = user && (
                user.agencyId === agencyId ||
                user.assignedAgencies.some(agency => agency.id === agencyId)
            );

            if (isAssociated) { // Fix the logic here. The original code's logic was inverted.
                console.warn(`[assignAgency] User ${userId} is already associated with agency ${agencyId}.`);
                return res.status(403).send({ details: 'User is already assigned to this agency.' });
            }

            console.log(`[assignAgency] User is not yet assigned. Preparing to update...`);
            const updateData = {
                updated_at: new Date(),
                assignedAgencies: {
                    connect: [{ id: agencyId }]
                }
            };
            
            await req.prisma.user.update({
                where: { id: userId },
                data: updateData
            });
            console.log(`[assignAgency] User ${userId} successfully assigned to agency ${agencyId}.`);
            
            // This is the line that was missing a proper HTTP response.
            return res.status(200).send({ details: 'User assigned successfully' });

        } catch (e) {
            SentryErrorLogging(e);
            console.error(`[assignAgency] ERROR:`, e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

}

module.exports = {
    DashAuth
};
