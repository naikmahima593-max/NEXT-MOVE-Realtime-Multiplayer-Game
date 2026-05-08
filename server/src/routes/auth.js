import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const router = express.Router();

function signToken(user) {
  return jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });
}

function serializeUser(user) {
  return {
    id: user._id,
    username: user.username,
    wins: user.wins,
    losses: user.losses,
    draws: user.draws
  };
}

router.post("/signup", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password || password.length < 6) {
      return res.status(400).json({ message: "Username and a 6+ character password are required" });
    }

    const existing = await User.findOne({ username: username.trim() });
    if (existing) {
      return res.status(409).json({ message: "Username is already taken" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ username: username.trim(), passwordHash });

    res.status(201).json({ token: signToken(user), user: serializeUser(user) });
  } catch (error) {
    res.status(500).json({ message: "Could not create account", error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username: username?.trim() });

    if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    res.json({ token: signToken(user), user: serializeUser(user) });
  } catch (error) {
    res.status(500).json({ message: "Could not log in", error: error.message });
  }
});

export default router;
