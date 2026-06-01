# GitHub Profile Analyzer API

A REST API service that analyzes GitHub user profiles and stores useful insights into a MySQL database.

## Features

- Analyze GitHub profiles and repositories
- Custom profile score calculation (followers * 2 + public_repos + total_stars)
- Store profile data in a MySQL database with auto-creation
- Fetch all stored profiles with pagination and sorting
- Fetch a single stored profile
- Search profiles by username
- Rate Limiting and Security Headers (Helmet, CORS)
- Request Logging (Morgan)

## Prerequisites

- Node.js (v18+)
- MySQL Server

## Setup Instructions

1. Clone the repository and navigate into it.
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file based on the `.env.example`:

```bash
cp .env.example .env
```

4. Configure your `.env` variables:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=github_analyzer
GITHUB_TOKEN=your_github_personal_access_token # Optional but recommended
```

## Running the Application

### Development Mode (with Nodemon)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

*Note: The application will automatically create the database and table upon starting if they do not exist.*

## API Endpoints

### 1. Analyze GitHub Profile
- **URL**: `POST /api/profiles/analyze/:username`
- **Description**: Fetches a user from GitHub, calculates insights, and saves it to MySQL.
- **Example Request**: `POST /api/profiles/analyze/octocat`
- **Response**:
```json
{
  "success": true,
  "message": "Profile analyzed and saved successfully",
  "data": {
    "username": "octocat",
    "name": "The Octocat",
    "followers": 10000,
    "total_stars": 500,
    "profile_score": 20510,
    ...
  }
}
```

### 2. Get All Profiles
- **URL**: `GET /api/profiles`
- **Query Params**: `limit` (default: 10), `offset` (default: 0), `sortBy` (default: followers), `sortOrder` (default: DESC)
- **Description**: Returns paginated profiles.
- **Example Request**: `GET /api/profiles?limit=5&sortBy=profile_score`

### 3. Get Single Profile
- **URL**: `GET /api/profiles/:username`
- **Description**: Fetch a specific profile from the local DB.

### 4. Search Profile
- **URL**: `GET /api/profiles/search?username=value`
- **Description**: Search local DB profiles by username containing the value.

## Deployment (Render/Railway)

This application is ready to be deployed to PaaS providers like Render or Railway.

1. Ensure your chosen provider supports Node.js.
2. Add your application repository.
3. The default start command is `npm start`.
4. Ensure you add all variables from the `.env` file to your environment variables on the deployment platform.
5. Setup a MySQL database instance (e.g., Railway MySQL, PlanetScale, Aiven) and provide the connection details in the environment variables (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
