import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      index: true
    },
    players: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },
        username: String,
        symbol: {
          type: String,
          enum: ["X", "O"]
        }
      }
    ],
    board: {
      type: [String],
      default: Array(9).fill(null)
    },
    winner: {
      type: String,
      enum: ["X", "O", "draw", null],
      default: null
    },
    winnerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    moves: [
      {
        index: Number,
        symbol: String,
        username: String,
        playedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    finishedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

export const Match = mongoose.model("Match", matchSchema);
