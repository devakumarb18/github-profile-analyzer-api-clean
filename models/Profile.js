const { pool } = require('../config/db');

class Profile {
    static async createOrUpdateProfile(profileData) {
        const {
            username, name, bio, followers, following, public_repos,
            avatar_url, github_profile_url, account_created_at,
            total_stars, most_used_language, profile_score
        } = profileData;

        const query = `
            INSERT INTO profiles (
                username, name, bio, followers, following, public_repos,
                avatar_url, github_profile_url, account_created_at,
                total_stars, most_used_language, profile_score
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                bio = VALUES(bio),
                followers = VALUES(followers),
                following = VALUES(following),
                public_repos = VALUES(public_repos),
                avatar_url = VALUES(avatar_url),
                github_profile_url = VALUES(github_profile_url),
                account_created_at = VALUES(account_created_at),
                total_stars = VALUES(total_stars),
                most_used_language = VALUES(most_used_language),
                profile_score = VALUES(profile_score)
        `;

        const values = [
            username, name, bio, followers, following, public_repos,
            avatar_url, github_profile_url, account_created_at,
            total_stars, most_used_language, profile_score
        ];

        const [result] = await pool.execute(query, values);
        return result;
    }

    static async getAllProfiles(limit = 10, offset = 0, sortBy = 'followers', sortOrder = 'DESC') {
        const allowedSortColumns = ['followers', 'public_repos', 'total_stars', 'profile_score', 'created_at'];
        const validSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'followers';
        const validSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const query = `SELECT * FROM profiles ORDER BY ${validSortBy} ${validSortOrder} LIMIT ? OFFSET ?`;
        
        // Convert limit and offset to integers directly to avoid string parsing issues in execute
        const [rows] = await pool.execute(query, [Number(limit), Number(offset)]);
        
        const [countResult] = await pool.execute('SELECT COUNT(*) as total FROM profiles');
        
        return {
            data: rows,
            total: countResult[0].total,
            limit: Number(limit),
            offset: Number(offset)
        };
    }

    static async getProfileByUsername(username) {
        const [rows] = await pool.execute('SELECT * FROM profiles WHERE username = ?', [username]);
        return rows[0];
    }

    static async searchProfiles(usernameSearchTerm) {
        const query = 'SELECT * FROM profiles WHERE username LIKE ?';
        const [rows] = await pool.execute(query, [`%${usernameSearchTerm}%`]);
        return rows;
    }
}

module.exports = Profile;
