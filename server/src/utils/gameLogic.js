export const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

export function createInitialGame(roomId) {
  return {
    roomId,
    board: Array(9).fill(null),
    currentTurn: "X",
    players: {},
    spectators: [],
    status: "waiting",
    winner: null,
    winningLine: [],
    moves: []
  };
}

export function calculateWinner(board) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], winningLine: line };
    }
  }

  if (board.every(Boolean)) {
    return { winner: "draw", winningLine: [] };
  }

  return { winner: null, winningLine: [] };
}

export function publicGameState(game) {
  return {
    roomId: game.roomId,
    board: game.board,
    currentTurn: game.currentTurn,
    players: game.players,
    spectators: game.spectators,
    status: game.status,
    winner: game.winner,
    winningLine: game.winningLine
  };
}
