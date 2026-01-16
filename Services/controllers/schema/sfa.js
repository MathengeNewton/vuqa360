const joi  = require('./entry');

const defaultTemplates = ['sfa'];

const createEmailRecord = joi.object({
    first_name: joi.string().required(),
    last_name:joi.string(),
    business_name:joi.string(),
    email: joi.string().email().min(6).max(320).lowercase().required(),
    phone_number :joi.string().required(),
    location :joi.string(),
    outreach_channel :joi.string(),
    template :joi.string().required()
});

const createEmailTemplateSchema = joi.object({
    name :joi.string().required(),
    subject :joi.string().required(),
    html_content :joi.string().required()
});

const sfaRequestDemoEmailTemplateSchema = joi.object({
    email: joi.string().email().min(6).max(320).lowercase().required(),
    accountName :joi.string().required(),
    business_name :joi.string(),
    best_time :joi.string(),
    phone :joi.string().required(),
    channel :joi.string(),
    location :joi.string(),
    features : joi.string()
});

module.exports = {
    createEmailRecord,
    createEmailTemplateSchema,
    sfaRequestDemoEmailTemplateSchema
}