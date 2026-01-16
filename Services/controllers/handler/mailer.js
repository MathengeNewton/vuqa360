const { formatISO } = require('date-fns');
const { SentryErrorLogging } = require('../../utils/exceptionHandler');
const { nodeMailer } = require('../../utils/nodeMailer');
const { sendSFARequestForDemoEmail, sendSalesRequestForDemo, sendPricingMail, sendPricingSalesEmail } = require('../../mails/sfa');
const {  sendCMContactusSalesEmail, sendCMContactusLeadEmail } = require('../../mails/cm');
const { createEmailRecord, createEmailTemplateSchema, sfaRequestDemoEmailTemplateSchema } = require('../schema/sfa');
const { leadEmailSchema } = require('../schema/cm');

function splitStringBySpace(inputString) {
    const chunks = inputString.split(' ');
    return chunks;
}

function modifyString(inputString) {
    // Replace spaces with commas
    const stringWithCommas = inputString.replace(/ /g, ',');

    // Replace hyphens with a single space
    const stringWithSpaces = stringWithCommas.replace(/-/g, ' ');

    // Remove trailing commas
    const stringWithoutTrailingCommas = stringWithSpaces.replace(/,+$/, '');

    return stringWithoutTrailingCommas;
}


const updatedDate = formatISO(new Date());
const sales_emails = ['info@ujuzicode.com'];
// const sales_emails = ['dev.newton.mathenge@gmail.com'];

async function sendEmail(mail_to, subject,template) {
    const mailSent = await nodeMailer(mail_to, subject, template);
    if (mailSent) {
        console.log('Email sent successfully!');
        return true;
    } else {
        console.log('Failed to send email.');
        return false;
    }
}

class MailerService{

    async sendMail(req, res){
        try{            
            const request_object = req.body;  
            const accountDetails = req.user;          
            const schemaValidation = createEmailRecord.validate(request_object);
            if(!schemaValidation.error){    
                    // Shedule Email.                    
                    const checkMailtoExists = await req.prisma.MailtoKYCModel.findMany({
                        where:{
                            email: request_object.email
                        }, select:{
                            id:true
                        }
                    })
                    let mailto_id = '';
                    if (!checkMailtoExists.length){
                        const newMailUserdata = {
                            first_name: request_object.first_name,
                            last_name:request_object.last_name || '',
                            business_name:request_object.business_name || '',
                            email: request_object.email,
                            phone_number :request_object.phone_number,
                            location :request_object.location || '',
                            outreach_channel :request_object.outreach_channel | ''
                        }
                        const createMailto = await req.prisma.MailtoKYCModel.create({
                            data:newMailUserdata,
                            select:{
                                id:true
                            }
                        });
                        mailto_id=createMailto.id;
                    }else{
                        mailto_id = checkMailtoExists[0].id;
                    };
                    const checkTemplateExists = await req.prisma.EmailTemplatesModel.findUnique({
                        where:{
                            id:request_object.template
                        },select:{
                            id:true
                        }
                    });
                    if(!checkTemplateExists){
                        res.status(403).send({details:'Email Schedule failed. Template id passed does not exist in the system.'});
                    };                    
                    const scheduleEmail = {
                        mailto: mailto_id,
                        accountId:accountDetails.id,
                        templateId: checkTemplateExists.id
                    };
                    const createSchedule = await req.prisma.EmailSchedulerModel.create({
                        data:scheduleEmail
                    });
                    if(createSchedule){
                        res.status(200).send({details:'Email Scheduled Successfully.'});
                    }else{
                        res.status(403).send({details:'Email Schedule failed. '});
                    };
            }else{
                res.status(400).send({
                    details: 'Check payload and try again'
                });       
            }
        }catch(e){
            SentryErrorLogging(e);
            res.status(500).send({details: 'service currently unavailable'});
        }
    }

    sendSfaDemoMessage(req, res){
        try{    
            const request_object = req.body; 
            const accountDetails = req.user; 
            const schemaValidation = sfaRequestDemoEmailTemplateSchema.validate(request_object);
            if(!schemaValidation.error){
                const features_updated = request_object.features ? modifyString(request_object.features) : null;
                const mail_to_lead_params = {
                    accountName: request_object.accountName,
                    business_name:request_object.business_name || '',
                    best_time:request_object.best_time || "",
                    phone:request_object.phone,
                    location:request_object.location ||"",
                    features:features_updated || ""
                }

                const mail_to_sales_params = {
                    ...mail_to_lead_params,
                    channel:request_object.channel || "",
                    email: request_object.email,
                    accountName: request_object.accountName || ""
                };

                var mail_to_id = '';

                const check_mailto_exists =  req.prisma.MailtoKYCModel.findMany({
                    where:{
                        email:request_object.email
                    },select:{
                        id:true
                    }
                });

                
                if(check_mailto_exists.length){
                    mail_to_id= check_mailto_exists[0].id;
                }else{
                    const mailTo =  req.prisma.MailtoKYCModel.create({
                        data:{
                            user:accountDetails.id,
                            accountName:request_object.accountName,
                            business_name:request_object.business_name || '',
                            email:request_object.email,
                            phone:request_object.phone,
                            best_time:request_object.best_time || "",
                            location:request_object.location || "",
                            features:features_updated || ""
                        },select:{
                            id:true
                        }
                    });
                    mail_to_id= mailTo.id;
                }

                const check_mail_scheduled =  req.prisma.EmailSchedulerModel.findMany({
                    where:{
                        mailto:mail_to_id
                    },select:{
                        id:true,
                        send_attempt:true
                    }
                });

                if(check_mail_scheduled.length){
                    req.prisma.EmailSchedulerModel.update({
                        where:{
                            mailto:mail_to_id
                        },data:{
                            updated_at: updatedDate,
                            send_attempt: check_mail_scheduled[0].send_attempt+1
                        }
                    });
                }else{
                    req.prisma.EmailSchedulerModel.create({
                        data:{
                            mailto:mail_to_id,
                            accountId:accountDetails.id,
                        }
                    });
                };
                
                const mail_to_lead_template = sendSFARequestForDemoEmail(mail_to_lead_params);
                const sales_mail_template = sendSalesRequestForDemo(mail_to_sales_params);
                
                const send_to_lead = sendEmail(request_object.email ,'Your SFA Demo Request Has Been Received', mail_to_lead_template);      
                
                const send_to_sales = sendEmail(sales_emails ,' New SFA Demo Request Has Been Received', sales_mail_template);                    
                Promise.allSettled([send_to_lead, send_to_sales]);
                res.status(200).send({
                    details: "Email sent successfully"
                });
            }else{
                console.log(schemaValidation.error)
                res.status(400).send({
                    details: 'Check payload and try again'
                });       
            }
        }catch(e){
            console.log(e.message)
            SentryErrorLogging(e);
            res.status(500).send({details: 'service currently unavailable'});
        }
    }

    sendCloudMessageMailController(req, res){
        try{    
            const request_object = req.body; 
            const accountDetails = req.user;
            const schemaValidation = leadEmailSchema.validate(request_object);
            if(!schemaValidation.error){
                const mail_to_lead_params = {
                    name: request_object.name,
                    business_name:request_object.business_name || '',
                    best_time:request_object.best_time || "",
                    phone:request_object.phone,
                    industry:request_object.industry  || "",
                    message:request_object.message
                }

                const mail_to_sales_params = {
                    ...mail_to_lead_params,
                    email: request_object.email
                };

                var mail_to_id = '';

                const check_mailto_exists =  req.prisma.MailtoKYCModel.findMany({
                    where:{
                        email:request_object.email
                    },select:{
                        id:true
                    }
                });

                
                if(check_mailto_exists.length){
                    mail_to_id= check_mailto_exists[0].id;
                }else{
                    const mailTo =  req.prisma.MailtoKYCModel.create({
                        data:{
                            user:accountDetails.id,
                            accountName:request_object.name,
                            business_name:request_object.business_name || '',
                            email:request_object.email,
                            phone:request_object.phone,
                            best_time:request_object.best_time || "",
                            location:"",
                            features:""
                        },select:{
                            id:true
                        }
                    });
                    mail_to_id= mailTo.id;
                }

                const check_mail_scheduled =  req.prisma.EmailSchedulerModel.findMany({
                    where:{
                        mailto:mail_to_id
                    },select:{
                        id:true,
                        send_attempt:true
                    }
                });

                if(check_mail_scheduled.length){
                     req.prisma.EmailSchedulerModel.update({
                        where:{
                            mailto:mail_to_id
                        },data:{
                            updated_at: updatedDate,
                            send_attempt: check_mail_scheduled[0].send_attempt+1
                        }
                    });
                }else{
                     req.prisma.EmailSchedulerModel.create({
                        data:{
                            mailto:mail_to_id,
                            accountId:accountDetails.id,
                        }
                    });
                };
                try{
                    const mail_to = request_object.email;
                    const mail_to_lead_template = sendCMContactusLeadEmail(mail_to_lead_params);
                    const sales_mail_template = sendCMContactusSalesEmail(mail_to_sales_params);
                    let send_to_lead = sendEmail(mail_to ,'Your Cloud message contact us form has been submitted successfully.', mail_to_lead_template);
                    let send_to_marketing_team = sendEmail(sales_emails ,' New SFA Demo Request Has Been Received', sales_mail_template);
                    Promise.allSettled([send_to_lead, send_to_marketing_team]);
                    res.status(200).send({
                        details: 'Email sent successfully.'
                    });                    
                }catch(error){
                    res.status(400).send({
                        details: 'Email Schedule failed.'
                    });
                }                
                
            }else{
                
                res.status(400).send({
                    details: 'Check payload and try again'
                });       
            }
        }catch(e){
            console.log("mailer: ",e)
            SentryErrorLogging(e);
            res.status(500).send({details: 'service currently unavailable'});
        }
    }

    sendSfaPricingMessage(req, res){
        try{    
            const request_object = req.body; 
            const accountDetails = req.user; 
            const schemaValidation = sfaRequestDemoEmailTemplateSchema.validate(request_object);
            if(!schemaValidation.error){
                const featureslisted = request_object.features ? modifyString(request_object.features) : null;
                const mail_to_lead_params = {
                    accountName: request_object.business_name
                }

                const mail_to_sales_params = {
                    channel:request_object.channel || '',
                    email: request_object.email,
                    accountName: request_object.accountName,
                    business_name:request_object.business_name || '',
                    best_time:request_object.best_time || '',
                    phone:request_object.phone,
                    location:request_object.location || '',
                    features:featureslisted || ''
                };

                var mail_to_id = '';

                const check_mailto_exists = req.prisma.MailtoKYCModel.findMany({
                    where:{
                        email:request_object.email
                    },select:{
                        id:true
                    }
                });

                
                if(check_mailto_exists.length){
                    mail_to_id= check_mailto_exists[0].id;
                }else{
                    const mailTo = req.prisma.MailtoKYCModel.create({
                        data:{
                            user:accountDetails.id,
                            accountName:request_object.accountName,
                            business_name:request_object.business_name || '',
                            email:request_object.email,
                            phone:request_object.phone,
                            template:'pricing',
                            best_time:request_object.best_time || '',
                            location:request_object.location || '',
                            features:request_object.features || ''
                        },select:{
                            id:true
                        }
                    });
                    mail_to_id= mailTo.id;
                }

                const check_mail_scheduled = req.prisma.EmailSchedulerModel.findMany({
                    where:{
                        mailto:mail_to_id
                    },select:{
                        id:true,
                        send_attempt:true
                    }
                });

                if(check_mail_scheduled.length){
                    req.prisma.EmailSchedulerModel.update({
                        where:{
                            mailto:mail_to_id
                        },data:{
                            updated_at: updatedDate,
                            send_attempt: check_mail_scheduled[0].send_attempt+1
                        }
                    });
                }else{
                    req.prisma.EmailSchedulerModel.create({
                        data:{
                            mailto:mail_to_id,
                            accountId:accountDetails.id,
                        }
                    });
                };
                
                const mail_to = request_object.email;
                const mail_to_lead_template = sendPricingMail(mail_to_lead_params);
                const sales_mail_template = sendPricingSalesEmail(mail_to_sales_params);
                const send_to_lead = sendEmail(mail_to ,'Your SFA Pricing Request Has Been Received', mail_to_lead_template);
                const send_to_sales = sendEmail(sales_emails ,' New SFA Pricing Request Has Been Received', sales_mail_template);
                Promise.allSettled([send_to_lead, send_to_sales]);
                res.status(200).send({
                    details: 'Email sent successfully.'
                });
            }else{
                res.status(400).send({
                    details: 'Check payload and try again'
                });       
            }
        }catch(e){
            SentryErrorLogging(e);
            res.status(500).send({details: 'service currently unavailable'});
        }
    }

    async getTemplates(req, res){
        try{      
            const mailTemplates = await req.prisma.EmailTemplatesModel.findMany({
                select:{
                    id:true,
                    name: true,
                    subject: true,
                    created_at:true
                }
            });
            res.status(200).send({emailTemplates:[...mailTemplates]});          
        }catch(e){
            SentryErrorLogging(e);
            res.status(500).send({details: 'service currently unavailable'});
        }
    };

    async createEmailTemplate(req, res){
        try{    
            const request_body = req.body;
            const verify_schema = createEmailTemplateSchema.validate(request_body);
            if(!verify_schema.error){  
                const createMailTemplate = await req.prisma.EmailTemplatesModel.create({
                    data:request_body,
                    select:{
                        id:true,
                        name:true,
                        subject:true,
                        created_at:true
                    }
                });
                res.status(201).send({
                    message: 'template created successfully',
                    details: createMailTemplate
                });   
            }else{
                res.status(403).send({
                    details: 'Check payload and try again'
                });
            }       
        }catch(e){
            console.log("error: ",e);
            SentryErrorLogging(e);
            res.status(500).send({details: 'service currently unavailable'});
        }
    }
};

module.exports = { MailerService };