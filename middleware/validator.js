const Joi = require('joi');

const validateAnalyzeProfile = (req, res, next) => {
    const schema = Joi.object({
        username: Joi.string().alphanum().min(1).max(39).required() // GitHub username limits
    });

    const { error } = schema.validate({ username: req.params.username });
    if (error) {
        return res.status(400).json({ success: false, message: error.details[0].message });
    }
    next();
};

const validatePagination = (req, res, next) => {
    const schema = Joi.object({
        limit: Joi.number().integer().min(1).max(100).default(10),
        offset: Joi.number().integer().min(0).default(0),
        sortBy: Joi.string().valid('followers', 'public_repos', 'total_stars', 'profile_score', 'created_at').default('followers'),
        sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC')
    });

    const { error } = schema.validate(req.query);
    if (error) {
        return res.status(400).json({ success: false, message: error.details[0].message });
    }
    next();
};

const validateSearch = (req, res, next) => {
    const schema = Joi.object({
        username: Joi.string().required().min(1)
    });

    const { error } = schema.validate(req.query);
    if (error) {
        return res.status(400).json({ success: false, message: error.details[0].message });
    }
    next();
};

module.exports = {
    validateAnalyzeProfile,
    validatePagination,
    validateSearch
};
