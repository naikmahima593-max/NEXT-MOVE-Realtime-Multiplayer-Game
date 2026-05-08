import express from "express";
import { auth } from "../middleware/auth.js";
import { Match } from "../models/Match.js";

const router = express.Router();

router.get("/me", auth, async (req, res) => {
  try {
    const matches = await Match.find({ "players.user": req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch match history", error: error.message });
  }
});

router.get("/room/:roomId", async (req, res) => {
  try {
    const matches = await Match.find({ roomId: req.params.roomId })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch room matches", error: error.message });
  }
});

export default router;
