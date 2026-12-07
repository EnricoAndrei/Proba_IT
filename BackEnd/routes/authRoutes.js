import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

function formatPublicUser(userDoc) {
  return {
    id: userDoc._id,
    username: userDoc.username,
    email: userDoc.email,
    avatarUrl: userDoc.avatarUrl,
    createdAt: userDoc.createdAt,
  };
}

router.post("/register", async function handleRegister(req, res) {
  try {
    const rawUsername = req.body.username || "";
    const rawEmail = req.body.email || "";
    const password = req.body.password || "";

    const username = rawUsername.trim();
    const email = rawEmail.trim().toLowerCase();

    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Username, email, and password are required.",
      });
    }

    if (username.length < 3) {
      return res.status(400).json({
        message: "Username must be at least 3 characters long.",
      });
    }

    if (!email.includes("@")) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(409).json({
        message: "This username is already taken.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const avatarUrl = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
      username
    )}`;

    const createdUser = await User.create({
      username,
      email,
      passwordHash,
      avatarUrl,
    });

    return res.status(201).json({
      message: "Account created successfully.",
      user: formatPublicUser(createdUser),
    });
  } 
  catch (error) {
    console.error("Register error:", error.message);
    return res.status(500).json({
      message: "Could not create account. Please try again.",
    });
  }
});

router.post("/login", async function handleLogin(req, res) {
  try {
    const rawEmail = req.body.email || "";
    const password = req.body.password || "";
    const email = rawEmail.trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Logged in successfully.",
      token,
      user: formatPublicUser(user),
    });
  } 
  catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      message: "Could not log in. Please try again.",
    });
  }
});

router.get("/me", requireAuth, async function handleGetMe(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(401).json({
        message: "User account no longer exists.",
      });
    }

    return res.status(200).json({
      user: formatPublicUser(user),
    });
  } catch (error) {
    console.error("Auth /me error:", error.message);
    return res.status(500).json({
      message: "Could not load current session.",
    });
  }
});

export default router;
