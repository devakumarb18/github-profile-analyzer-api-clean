const Profile = require('../models/Profile');
const githubService = require('../services/githubService');

exports.analyzeProfile = async (req, res, next) => {
    try {
        const { username } = req.params;
        
        // Fetch and analyze data from GitHub
        const profileData = await githubService.analyzeUser(username);

        // Save or update in database
        await Profile.createOrUpdateProfile(profileData);

        // Fetch the newly saved profile to return the complete database record
        const savedProfile = await Profile.getProfileByUsername(username);

        res.status(201).json({
            success: true,
            message: 'Profile analyzed and saved successfully',
            data: savedProfile
        });
    } catch (error) {
        if (error.message.includes('GitHub user not found')) {
            return res.status(404).json({ success: false, message: 'GitHub user not found' });
        }
        next(error);
    }
};

exports.getProfiles = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const offset = parseInt(req.query.offset) || 0;
        const sortBy = req.query.sortBy || 'followers';
        const sortOrder = req.query.sortOrder || 'DESC';

        const result = await Profile.getAllProfiles(limit, offset, sortBy, sortOrder);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

exports.getProfile = async (req, res, next) => {
    try {
        const { username } = req.params;
        const profile = await Profile.getProfileByUsername(username);

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: 'Profile not found in database'
            });
        }

        res.status(200).json({
            success: true,
            data: profile
        });
    } catch (error) {
        next(error);
    }
};

exports.searchProfile = async (req, res, next) => {
    try {
        const { username } = req.query;
        
        if (!username) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a username search term'
            });
        }

        const profiles = await Profile.searchProfiles(username);

        res.status(200).json({
            success: true,
            count: profiles.length,
            data: profiles
        });
    } catch (error) {
        next(error);
    }
};
