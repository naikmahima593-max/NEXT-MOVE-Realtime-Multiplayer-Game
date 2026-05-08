import jwt from "jsonwebtoken";
import { Match } from "../models/Match.js";
import { User } from "../models/User.js";
import { calculateWinner, createInitialGame, publicGameState } from "../utils/gameLogic.js";

const games = new Map();

function getGame(roomId) {
  if (!games.has(roomId)) {
    games.set(roomId, createInitialGame(roomId));
  }

  return games.get(roomId);
}

function getUserFromToken(token) {
  if (!token) {
    return null;
  }

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

function findPlayerSymbol(game, socketId) {
  return Object.entries(game.players).find(([, player]) => player.socketId === socketId)?.[0];
}

function removeParticipant(game, socket) {
  const symbol = findPlayerSymbol(game, socket.id);

  if (symbol) {
    delete game.players[symbol];
    game.status = "waiting";
    return;
  }

  game.spectators = game.spectators.filter((viewer) => viewer.socketId !== socket.id);
}

function assignParticipant(game, socket, user) {
  const existingSymbol = Object.entries(game.players).find(
    ([, player]) => player.userId === user.id
  )?.[0];

  if (existingSymbol) {
    game.players[existingSymbol].socketId = socket.id;
    return existingSymbol;
  }

  const symbol = !game.players.X ? "X" : !game.players.O ? "O" : null;

  if (symbol) {
    game.players[symbol] = {
      socketId: socket.id,
      userId: user.id,
      username: user.username,
      symbol
    };

    game.status = game.players.X && game.players.O ? "playing" : "waiting";
    return symbol;
  }

  game.spectators.push({ socketId: socket.id, userId: user.id, username: user.username });
  return "spectator";
}

async function persistFinishedMatch(game) {
  const players = Object.values(game.players);
  const winnerPlayer = game.winner === "draw" ? null : players.find((player) => player.symbol === game.winner);

  await Match.create({
    roomId: game.roomId,
    players: players.map((player) => ({
      user: player.userId,
      username: player.username,
      symbol: player.symbol
    })),
    board: game.board,
    winner: game.winner,
    winnerUser: winnerPlayer?.userId || null,
    moves: game.moves,
    finishedAt: new Date()
  });

  if (game.winner === "draw") {
    await User.updateMany({ _id: { $in: players.map((player) => player.userId) } }, { $inc: { draws: 1 } });
    return;
  }

  const loser = players.find((player) => player.symbol !== game.winner);
  await Promise.all([
    winnerPlayer ? User.findByIdAndUpdate(winnerPlayer.userId, { $inc: { wins: 1 } }) : null,
    loser ? User.findByIdAndUpdate(loser.userId, { $inc: { losses: 1 } }) : null
  ]);
}

export function registerGameSocket(io) {
  io.use((socket, next) => {
    const user = getUserFromToken(socket.handshake.auth?.token);

    if (!user) {
      return next(new Error("Authentication required"));
    }

    socket.user = user;
    next();
  });

  io.on("connection", (socket) => {
    socket.on("joinRoom", ({ roomId }, ack) => {
      const cleanRoomId = String(roomId || "").trim();

      if (!cleanRoomId) {
        return ack?.({ ok: false, message: "Room ID is required" });
      }

      const game = getGame(cleanRoomId);
      const role = assignParticipant(game, socket, socket.user);

      socket.join(cleanRoomId);
      socket.data.roomId = cleanRoomId;
      socket.data.role = role;

      io.to(cleanRoomId).emit("gameState", publicGameState(game));
      io.to(cleanRoomId).emit("systemMessage", {
        username: "System",
        text: `${socket.user.username} joined as ${role}`,
        createdAt: new Date()
      });

      ack?.({ ok: true, role, state: publicGameState(game) });
    });

    socket.on("makeMove", async ({ roomId, index }, ack) => {
      const game = getGame(roomId);
      const symbol = findPlayerSymbol(game, socket.id);

      if (!symbol) {
        return ack?.({ ok: false, message: "Spectators cannot make moves" });
      }

      if (game.status !== "playing" || game.winner) {
        return ack?.({ ok: false, message: "Game is not currently playable" });
      }

      if (symbol !== game.currentTurn) {
        return ack?.({ ok: false, message: "It is not your turn" });
      }

      if (!Number.isInteger(index) || index < 0 || index > 8 || game.board[index]) {
        return ack?.({ ok: false, message: "Invalid move" });
      }

      game.board[index] = symbol;
      game.moves.push({ index, symbol, username: socket.user.username });

      const result = calculateWinner(game.board);
      game.winner = result.winner;
      game.winningLine = result.winningLine;
      game.currentTurn = symbol === "X" ? "O" : "X";

      if (game.winner) {
        game.status = "finished";
        await persistFinishedMatch(game);
      }

      io.to(roomId).emit("gameState", publicGameState(game));
      ack?.({ ok: true });
    });

    socket.on("restartGame", ({ roomId }, ack) => {
      const game = getGame(roomId);

      if (!findPlayerSymbol(game, socket.id)) {
        return ack?.({ ok: false, message: "Only players can restart the game" });
      }

      const players = game.players;
      const spectators = game.spectators;
      const restarted = createInitialGame(roomId);
      restarted.players = players;
      restarted.spectators = spectators;
      restarted.status = players.X && players.O ? "playing" : "waiting";
      games.set(roomId, restarted);

      io.to(roomId).emit("gameState", publicGameState(restarted));
      io.to(roomId).emit("systemMessage", {
        username: "System",
        text: "Game restarted",
        createdAt: new Date()
      });

      ack?.({ ok: true });
    });

    socket.on("chatMessage", ({ roomId, text }) => {
      const cleanText = String(text || "").trim().slice(0, 240);

      if (!cleanText) {
        return;
      }

      io.to(roomId).emit("chatMessage", {
        username: socket.user.username,
        text: cleanText,
        createdAt: new Date()
      });
    });

    socket.on("leaveRoom", ({ roomId }) => {
      if (!roomId || !games.has(roomId)) {
        return;
      }

      const game = games.get(roomId);
      removeParticipant(game, socket);
      socket.leave(roomId);
      socket.data.roomId = null;
      socket.data.role = null;

      io.to(roomId).emit("gameState", publicGameState(game));
      io.to(roomId).emit("systemMessage", {
        username: "System",
        text: `${socket.user.username} left the room`,
        createdAt: new Date()
      });
    });

    socket.on("disconnect", () => {
      const roomId = socket.data.roomId;
      if (!roomId || !games.has(roomId)) {
        return;
      }

      const game = games.get(roomId);
      removeParticipant(game, socket);

      io.to(roomId).emit("gameState", publicGameState(game));
      io.to(roomId).emit("systemMessage", {
        username: "System",
        text: `${socket.user.username} disconnected`,
        createdAt: new Date()
      });
    });
  });
}
