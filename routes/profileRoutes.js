const express = require("express");
const router = express.Router();
const axios = require("axios");
const mysql = require("mysql2/promise");

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

// Analyze GitHub Profile
router.get("/analyze/:username", async (req, res) => {
  try {
    const username = req.params.username;

    // Fetch from GitHub API
    const response = await axios.get(
      `https://api.github.com/users/${username}`
    );

    const data = response.data;

    // Save into MySQL
    await db.execute(
      `
      INSERT INTO profiles
      (username, name, public_repos, followers, following)
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        data.login,
        data.name,
        data.public_repos,
        data.followers,
        data.following
      ]
    );

    res.json({
      success: true,
      profile: data
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all profiles
router.get("/profiles", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM profiles");

    res.json({
      success: true,
      data: rows
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get single profile
router.get("/profiles/:username", async (req, res) => {
  try {
    const username = req.params.username;

    const [rows] = await db.execute(
      "SELECT * FROM profiles WHERE username = ?",
      [username]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Profile not found"
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
