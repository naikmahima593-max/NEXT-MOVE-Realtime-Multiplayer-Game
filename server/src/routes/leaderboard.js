import express from "express";
import { User } from "../models/User.js";

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const leaders = await User.find()
      .select("username wins losses draws")
      .sort({ wins: -1, draws: -1, losses: 1, username: 1 })
      .limit(20);

    res.json(leaders);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch leaderboard", error: error.message });
  }
});

export default router;
