const { TokenService } = require('../../../utils/tokenAuthentication');
const { 
    loginSchema,
    resetPasswordSchema,
    registerMobileSchema,
    recoverAccountSchema,
    registerDeviceSchema,
    actionAccountRegistrationSchema
} = require('../../schema/auth/mobileAuth.js');
const { HashService } = require('../../../utils/authCodeEncryptor');
const hashService = new HashService();
const { hashPassword, verifyPassword } = require('../../../utils/hash.js');
const { SentryErrorLogging } = require('../../../utils/exceptionHandler');
const { registerMobileUserAccountEmail, resetPasswordEmail, recoverAccountEmail, staffRegistrationAlertEmail, AccountRegistrationApprovalEmail, AccountRegistrationRejectionEmail } = require('../../../mails/passengerRegistration.js');
const { queueMail, queueFirebaseNotifications } = require('../../../utils/Queues');

function isEmpty(obj) {
    return obj ? Object.keys(obj).length === 0 : true ;
}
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

class MobileAuth {
    
   async login(req, res) {
    try {
        const request_object = req.body;
        const { error } = loginSchema.validate(request_object);
        if (!error) {
            let mail = request_object.email.toLowerCase();
            const allowedRoles = ['DRIVER', 'PASSENGER'];

            const user = await req.prisma.user.findUnique({
                where: { email: mail },
                include: {
                    agency: true,
                    sys_roles: true,
                    driverContract: true,
                }
            });

            // Check if user has allowed role in either roles or sys_roles
            const hasAllowedRole =
                user &&
                (
                    allowedRoles.includes(user.roles) ||
                    (Array.isArray(user.sys_roles) && user.sys_roles.some(r => allowedRoles.includes(r.name)))
                );

            if (user && user.status === 'ACTIVE' && hasAllowedRole) {
                const verifyPass = await verifyPassword(request_object.password, user.password);
                if (verifyPass) {
                    const token = await tokenService.generateMobileToken(user.id, user.email, user.roles);
                    await req.prisma.userLogs.create({
                        data: {
                            user:{
                                connect:{
                                    id:user.id
                                }
                            },
                            action: `User login`
                        }
                    });

                    let contract_details = {};
                    if (user.roles === 'DRIVER' && user.driverContract) {
                        contract_details = {
                            contractId: user.driverContract.id,
                            status: user.driverContract.status,
                            type: user.driverContract.type,
                            expiry_date: user.driverContract.expiry_date,
                        };
                    }

                    let userDetails = {
                        isSuperAdmin: user.roles,
                        username: user.username,
                        account_type: user.account_type,
                        email: user.email,
                        mobileNumber: user.mobileNumber,
                        mobileNumberVerification: user.mobileNumberVerification,
                        profilePhoto: user.profilePhoto,
                        role: user.roles,
                        sys_roles: user.sys_roles.map(r => ({ id: r.id, name: r.name })), // include sys_roles
                        agency: user.agency?.name || '--',
                        status: user.status,
                        contract_renewal: user.contract_renewal,
                        contract_details: contract_details
                    };

                    return res.send({
                        token: token,
                        userDetails: userDetails
                    });
                } else {
                    return res.status(400).send({
                        details: 'Incorrect password'
                    });
                }
            } else {
                return res.status(400).send({
                    details: 'Ensure that your account is active and the email is correct.'
                });
            }
        } else {
            console.log("Error: ", error);
            return res.status(403).send({
                details: 'Check email or password and try again'
            });
        }
    } catch (e) {
        SentryErrorLogging(e);
        console.log("Error: ", e);
        return res.status(500).send({ details: 'Service currently unavailable' });
    }
}

    async registerDevice(req, res) {
        try {
            const request_object = req.body;
            const { error } = registerDeviceSchema.validate(request_object);
            if (!error) {
                await req.prisma.User.update({
                    where: { id: req.user.id },
                    data: { deviceToken: request_object.token }
                });
                await req.prisma.userLogs.create({
                    data: {
                         user:{
                                connect:{
                                    id:req.user.id
                                }
                            },
                        action: `Device registered for notifications`
                    }
                });
                await queueFirebaseNotifications(req.prisma, "Sideways Mobile", "Welcome to sideways mobile platforms.", request_object.token);        
                return { details: 'Token Registered' };

            } else {
                console.log("Error: ", error);
                res.status(403).send({
                    details: 'Check payload and try again'
                });
            }
        } catch (e) {
            SentryErrorLogging(e);
            console.log("Error: ", e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async resetPassword(req, res) {
        try {            
            const {password} = req.body;
            const hashed_password = await hashPassword(password);
            await req.prisma.User.update({
                where: { id: req.user.id },
                data: { password: hashed_password.hash }
            });
            await req.prisma.userLogs.create({
                data: {
                     user:{
                                connect:{
                                    id:req.user.id
                                }
                            },
                    action: `User password reset`
                }
            });
            const mailTemplate = resetPasswordEmail();
            await queueMail(req.prisma, 'Password reset success', req.user.email, mailTemplate);    
            return { details: 'User password reset successfully' };           
        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async recoverAccount(req, res) {
        try {
            const { email } = req.body;
            if(!email) return res.status(403).send({ details: 'Ensure you entered the correct email.' });            
            const user = await req.prisma.user.findUnique({
                where: { email: email.toLowerCase()},
            });
            if(user){
                const password = generateRandomString(7);
                const hashed_password = await hashPassword(password);    
                await req.prisma.User.update({
                    where: { id: user.id },
                    data: { 
                        password: hashed_password.hash ,
                        status: 'ACTIVE'
                    }
                });
                await req.prisma.userLogs.create({
                    data: {
                        user:{
                            connect:{
                                id:user.id
                            }
                        },
                        action: `User Account recovered`
                    }
                });    
                const mailTemplate = recoverAccountEmail(user.username, user.email,password);
                await queueMail(req.prisma, 'Account Recovery success', user.email, mailTemplate);
        
                return { details: 'Account recovered successfully' };
            }else{
                res.status(403).send({ details: 'Ensure a user with that email exists and try again' });
            }           
        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async activateAccount(req, res) {
        try {
            const request_object = req.body;
            const value = actionAccountRegistrationSchema.validate(request_object);
            if (!value.error) {               
                const user = await req.prisma.user.findUnique({
                    where: { id: request_object.user_id },
                });
                if(user){  
                    await req.prisma.User.update({
                        where: { id: user.id },
                        data: { 
                            status: request_object.status === 'approved' ? 'ACTIVE' : 'REJECTED'
                        }
                    });
                    await req.prisma.userLogs.create({
                        data: {
                            user:{
                                connect:{
                                    id:user.id
                                }
                            },
                            action: `Account Activation`
                        }
                    });
                    if(request_object.status === 'approved'){
                        const successMailTemplate = AccountRegistrationApprovalEmail();
                        await queueMail(req.prisma, 'Account Activation Confirmation', user.email, successMailTemplate);
                        return { details: 'Account Registration Confirmation' };
                    }
                    const successMailTemplate = AccountRegistrationRejectionEmail();
                    await queueMail(req.prisma, 'Failed Activation', user.email, successMailTemplate);
                    return { details: 'Account Registration Rejected' };
                }else{
                    console.log(value.error)
                    res.status(403).send({ details: 'Check payload data and try again' });
                }               

            } else {
                res.status(403).send({ details: 'Ensure you entered the correct email.' });
            }
        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async registerAccount(req, res) {
        try {
            console.log("Execution Happened");
            const { email, first_name, last_name, agencyId, role, index_no, mobileNumber,contract_expiry } = req.body;
            const { error } = registerMobileSchema.validate(req.body);
            let dashUrl =  `${process.env.APPLICATION_DASHBOARDURL}/auth`;
            if (error) {
                console.log("Validation error:", error);
                return res.status(400).send({ details: `Validation Error: ${error}` });
            }    
            const username = `${first_name} ${last_name}`
            if (role === 'PASSENGER' && !index_no) {
                return res.status(400).send({ details: 'Ensure you pass an index number for passenger accounts' });
            }  
            const emailLowered = email.toLowerCase();    
            const password = generateRandomString(7);
            const hashedPassword = await hashPassword(password);
            const existingUser = await req.prisma.user.findUnique({ where: { email: emailLowered } });
            
            if (existingUser) {
                throw new Error('A user with this email already exists');
            };

            // const previous_user = await req.prisma.user.findMany({
            //     where:{ AND: [
            //             { index_no:index_no },
            //             { agencyId:agencyId }
            //         ]
            //     }
            // })

            // if(previous_user.length > 0) {
            //     return res.status(400).send({ details: 'Index number is already in use.' });
            // }

            const ensure_agency = await req.prisma.agency.findMany({
                where:{
                    id:agencyId
                }
            })

            if(role === 'PASSENGER' && !ensure_agency.length){
                return res.status(400).send({ details: 'Agency not found.' });
            }


            let contractExpiryDate =  new Date(contract_expiry);

            const createdUser = await req.prisma.user.create({
                data: {
                    email: emailLowered,
                    username,
                    agencyId: agencyId || null,
                    contract_expiry: contractExpiryDate || null,
                    password: hashedPassword.hash,
                    roles: role,
                    index_no,
                    mobileNumber: mobileNumber || '',
                    status: 'PENDING_APPROVAL'
                },
                select: { id: true } // This selects and returns only the user ID
            });

            if(!createdUser){
                res.status(400).send({ details: 'User Creation Failed' });
            }
            const encryptedCode = await hashService.generateHash(createdUser.id, agencyId, Date.now());

            const accountRegistrationAlert = registerMobileUserAccountEmail(username, emailLowered, password, role, index_no);
            await queueMail(req.prisma, 'Mobile Account Created', emailLowered, accountRegistrationAlert);

            if (role === "PASSENGER") {
                const getApprovers = async (req, agencyId) => {
                    const prisma = req.prisma;
                  
                    // Step 1: Find approvers for the given agency
                    let approvers = await prisma.user.findMany({
                      where: {
                        agencyId: agencyId,
                        roles: 'CAPAPROVER',
                        status: 'ACTIVE',
                      },
                    });
                  
                    // Step 2: If no approvers are found, check the parent agency
                    if (approvers.length === 0) {
                      // Find the parent agency ID of the given agency
                      const agency = await prisma.agency.findUnique({
                        where: { id: agencyId },
                        select: { parentAgencyId: true },
                      });
                  
                      if (agency && agency.parentAgencyId) {
                        // Find approvers in the parent agency
                        approvers = await prisma.user.findMany({
                          where: {
                            agencyId: agency.parentAgencyId,
                            roles: 'CAPAPROVER',
                            status: 'ACTIVE',
                          },
                        });
                      }
                    }
                    return approvers;
                };

                const approvers = await getApprovers(req, agencyId);

                if (approvers.length > 0) {
                    const newStaffAlertToApprover = staffRegistrationAlertEmail(
                            username,
                            mobileNumber || '',
                            emailLowered,
                            contractExpiryDate,
                            role,
                            `${dashUrl}/accountActivation/${encryptedCode}`
                        );

                        approvers.map((approver) =>
                            queueMail(req.prisma, 'New Staff Admin Alerts', approver.email, newStaffAlertToApprover)
                        )
                }
            }
            return { details: 'Mobile account created successfully' };
    
        } catch (e) {
            if (e.message === 'A user with this email already exists') {
                console.log(e)
                return res.status(400).send({ details: e.message });
            }
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async fetchUserProfile(req, res) {
        try {
          let profile;
          
          const user = await req.prisma.user.findUnique({
            where: { email: req.user.email },
            include: {
              driverContract: true
            }
          });
      
          if (user && user.roles === 'DRIVER') {
            profile = {
              username: user.username,
              email: user.email,
              phone: user.mobileNumber,
              role: user.roles,
              contract: user.driverContract ? {
                contractId: user.driverContract.id,
                status: user.driverContract.status,
                type: user.driverContract.type,
                expiry_date: user.driverContract.expiry_date,
              } : {
                contractId: null,
                status: 'No contract',
                type: null,
                expiry_date: null,
              }
            };
          } else if (user && user.roles === 'PASSENGER' || user.roles === 'CAPAPROVER' || user.roles === 'CAPAPROVER') {
            profile = {
              username: user.username,
              email: user.email,
              phone: user.mobileNumber,
              role: user.roles,
              contract_expiry:  user.contract_expiry  
            };
          } else {
            profile = {
              username: user ? user.username : null,
              email: user ? user.email : null,
              phone: user ? user.mobileNumber : null,
              role: user ? user.roles : 'UNKNOWN',
              contract: null,
              contract_expiry: null
            };
          }
      
          return { profile }
      
        } catch (e) {
          SentryErrorLogging(e);
          console.log("error:", e);
          res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async updateUserProfile(req, res) {
        try {
          const { username, email, mobileNumber } = req.body;
      
          const user = await req.prisma.user.findUnique({
            where: { id: req.user.id }
          });
      
          if (!user) {
            return res.status(404).send({ details: 'User not found' });
          }
      
          const updatedUser = await req.prisma.user.update({
            where: { id: req.user.id },
            data: {
              username: username || user.username,
              email: email || user.email,
              mobileNumber: mobileNumber || user.mobileNumber,
              updated_at: new Date(),
            },
          });

          return res.status(200).send({ message: 'Profile updated successfully', profile: updatedUser });
        } catch (error) {
            SentryErrorLogging(error);
          console.error('Error updating user profile:', error);
          res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchUserByCode(req, res) {
        try {
            const { code } = req.body;
            console.log("code: ",code)
            const decryptedUser = await hashService.decryptHash(code);
            if (!decryptedUser) {
                return res.status(404).send({ details: 'Invalid or expired code' });
            }
            const user_details = decryptedUser.split('|');          
            const user = await req.prisma.user.findUnique({
                where: { id: user_details[0]},
                select: {
                    id:true,
                    username: true,
                    email: true,
                    mobileNumber: true,
                    index_no: true,
                }
            });      
            return res.send({
                user: JSON.parse(
                    JSON.stringify(user, (key, value) => (typeof value === 'bigint' ? value.toString() : value))
                )
            });
                
        } catch (e) {
            SentryErrorLogging(e);
            console.log("error:", e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async activateUserByCode(req, res) {
        try {
            const { user_id,  action } = req.body;
            if (!user_id ) {
                return res.status(400).send({ details: 'Ensure you pass an index number' });
            }

            const selectedUser = await req.prisma.user.findUnique({
                where: { id: user_id},
                select: {
                    id:true,
                    username: true,
                    email: true,
                    mobileNumber: true,
                    index_no: true,
                    agencyId:true
                }
            });
            if(!selectedUser){
                return res.status(400).send({ details: 'User not found' });
            }

          
            await req.prisma.user.update({
                where: { id: user_id},
                data: {
                    status: action === 'approve' ? 'ACTIVE' : action === 'discard' ? 'REJECTED' : 'INACTIVE',
                    updated_at: new Date(),
                }
            });   
            
           

            res.status(200).send({ details: 'User account actioned successfully' });     
        } catch (e) {
            SentryErrorLogging(e);
            console.log("error:", e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

}

module.exports = {
    MobileAuth
};
