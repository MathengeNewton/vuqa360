const joi  = require('./entry');

const defaultTemplates = ['sfa'];

const leadEmailSchema = joi.object({
    name: joi.string().required(),
    email: joi.string().email().min(6).max(320).lowercase().required(),
    business_name:joi.string(),
    best_time:joi.string(),
    phone :joi.string(),
    industry :joi.string(),
    message :joi.string().required()
});

module.exports = {
    leadEmailSchema
}