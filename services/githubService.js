const axios = require('axios');

class GithubService {
    constructor() {
        this.client = axios.create({
            baseURL: 'https://api.github.com',
            headers: {
                'Accept': 'application/vnd.github.v3+json',
                ...(process.env.GITHUB_TOKEN && { 'Authorization': `token ${process.env.GITHUB_TOKEN}` })
            }
        });
    }

    async getUserProfile(username) {
        try {
            const response = await this.client.get(`/users/${username}`);
            return response.data;
        } catch (error) {
            if (error.response && error.response.status === 404) {
                throw new Error('GitHub user not found');
            }
            throw new Error(`GitHub API error: ${error.message}`);
        }
    }

    async getUserRepositories(username) {
        try {
            let repos = [];
            let page = 1;
            let hasMore = true;

            // GitHub returns max 100 per page. For accurate calculation we might need to paginate,
            // but for simple demo, 1 page of 100 is often enough. Let's fetch all.
            while (hasMore) {
                const response = await this.client.get(`/users/${username}/repos?per_page=100&page=${page}`);
                repos = repos.concat(response.data);
                
                if (response.data.length < 100) {
                    hasMore = false;
                } else {
                    page++;
                }
            }
            return repos;
        } catch (error) {
            throw new Error(`GitHub API error while fetching repos: ${error.message}`);
        }
    }

    calculateTotalStars(repos) {
        return repos.reduce((acc, repo) => acc + repo.stargazers_count, 0);
    }

    calculateMostUsedLanguage(repos) {
        const languages = {};
        
        repos.forEach(repo => {
            if (repo.language) {
                languages[repo.language] = (languages[repo.language] || 0) + 1;
            }
        });

        if (Object.keys(languages).length === 0) return null;

        return Object.keys(languages).reduce((a, b) => languages[a] > languages[b] ? a : b);
    }

    async analyzeUser(username) {
        const profileData = await this.getUserProfile(username);
        const reposData = await this.getUserRepositories(username);

        const totalStars = this.calculateTotalStars(reposData);
        const mostUsedLanguage = this.calculateMostUsedLanguage(reposData);
        
        // Formula: followers * 2 + public_repos + total_stars
        const profileScore = (profileData.followers * 2) + profileData.public_repos + totalStars;

        return {
            username: profileData.login,
            name: profileData.name,
            bio: profileData.bio,
            followers: profileData.followers,
            following: profileData.following,
            public_repos: profileData.public_repos,
            avatar_url: profileData.avatar_url,
            github_profile_url: profileData.html_url,
            account_created_at: new Date(profileData.created_at).toISOString().slice(0, 19).replace('T', ' '), // Format for MySQL DATETIME
            total_stars: totalStars,
            most_used_language: mostUsedLanguage,
            profile_score: profileScore
        };
    }
}

module.exports = new GithubService();
