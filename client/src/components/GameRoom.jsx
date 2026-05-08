import { RotateCcw, Users } from "lucide-react";
import { Board } from "./Board";
import { ChatPanel } from "./ChatPanel";
import { Leaderboard } from "./Leaderboard";
import Shuffle from "./Shuffle";

export function GameRoom({
  roomId,
  role,
  user,
  state,
  messages,
  leaders,
  loadingLeaders,
  error,
  onMove,
  onRestart,
  onSendMessage,
  onLeave
}) {
  const mySymbol = state?.players?.X?.userId === user.id ? "X" : state?.players?.O?.userId === user.id ? "O" : null;
  const canMove = state?.status === "playing" && state.currentTurn === mySymbol && !state.winner;
  const resultText =
    state?.winner === "draw"
      ? "Draw game"
      : state?.winner
        ? `${state.winner} wins`
        : state?.status === "waiting"
          ? "Waiting for another player"
          : `${state?.currentTurn}'s turn`;

  return (
    <main className="game-shell min-h-screen px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">Room {roomId}</p>
            <Shuffle
              key={resultText}
              text={resultText}
              tag="h1"
              textAlign="left"
              className="tech-title mt-1 text-3xl font-black text-white sm:text-5xl"
              shuffleDirection="right"
              duration={0.32}
              shuffleTimes={1}
              stagger={0.025}
              scrambleCharset="XO-WIN0123456789"
              colorFrom="#67e8f9"
              colorTo="#ffffff"
            />
            <p className="mt-2 text-sm text-cyan-100/70">
              You are {role === "spectator" ? "watching" : `playing as ${mySymbol}`}.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onRestart}
              className="flex items-center gap-2 rounded-md border border-cyan-300/40 bg-black/35 px-3 py-2 text-sm font-bold text-cyan-100"
            >
              <RotateCcw size={16} />
              Restart
            </button>
            <button onClick={onLeave} className="neon-button rounded-md px-3 py-2 text-sm font-black uppercase">
              Leave
            </button>
          </div>
        </header>

        {error && <p className="mb-4 rounded-md border border-red-400/40 bg-red-950/70 px-3 py-2 text-sm text-red-100">{error}</p>}

        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <section className="neon-panel rounded-[24px] p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center gap-3 text-sm font-semibold text-cyan-100/75">
              <span className="flex items-center gap-2">
                <Users size={16} />
                X: {state?.players?.X?.username || "Open seat"}
              </span>
              <span>O: {state?.players?.O?.username || "Open seat"}</span>
              <span>Spectators: {state?.spectators?.length || 0}</span>
            </div>
            <div className="flex justify-center">
              <Board
                board={state?.board || Array(9).fill(null)}
                winningLine={state?.winningLine || []}
                disabled={!canMove}
                onMove={onMove}
              />
            </div>
          </section>

          <div className="grid gap-5">
            <ChatPanel messages={messages} onSend={onSendMessage} />
            <Leaderboard leaders={leaders} loading={loadingLeaders} />
          </div>
        </div>
      </div>
    </main>
  );
}
