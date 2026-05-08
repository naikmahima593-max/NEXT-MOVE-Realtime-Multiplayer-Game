import { LogIn, UserPlus } from "lucide-react";
import { useState } from "react";
import Shuffle from "./Shuffle";

export function AuthForm({ onSubmit, loading, error }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(mode, { username, password });
  }

  return (
    <section className="game-shell flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-7 text-center">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-300">Arena online</p>
          <Shuffle
            text="Next Move"
            tag="h1"
            className="tech-title mt-3 text-4xl font-black text-white sm:text-5xl"
            shuffleDirection="right"
            duration={0.35}
            animationMode="evenodd"
            shuffleTimes={1}
            ease="power3.out"
            stagger={0.03}
            threshold={0.1}
            triggerOnce={true}
            triggerOnHover={true}
            respectReducedMotion={true}
            scrambleCharset="XO123456789"
            colorFrom="#67e8f9"
            colorTo="#ffffff"
          />
          <p className="mt-3 text-sm text-cyan-100/75">Realtime Tic-Tac-Toe battles with live rooms and ranked wins.</p>
        </div>

        <form onSubmit={handleSubmit} className="neon-panel rounded-[28px] p-5">
          <div className="mb-5 flex rounded-md border border-cyan-300/20 bg-black/30 p-1">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex flex-1 items-center justify-center gap-2 rounded px-3 py-2 text-sm font-black uppercase ${
                mode === "login" ? "neon-button" : "text-cyan-100/65"
              }`}
            >
              <LogIn size={16} />
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`flex flex-1 items-center justify-center gap-2 rounded px-3 py-2 text-sm font-black uppercase ${
                mode === "signup" ? "neon-button" : "text-cyan-100/65"
              }`}
            >
              <UserPlus size={16} />
              Signup
            </button>
          </div>

          <label className="block text-xs font-black uppercase tracking-[0.18em] text-cyan-200" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            className="dark-input mt-2 w-full rounded-md px-3 py-3"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />

          <label className="mt-4 block text-xs font-black uppercase tracking-[0.18em] text-cyan-200" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="dark-input mt-2 w-full rounded-md px-3 py-3"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            required
          />

          {error && <p className="mt-4 rounded-md border border-red-400/40 bg-red-950/70 px-3 py-2 text-sm text-red-100">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="neon-button mt-5 w-full rounded-md px-4 py-3 font-black uppercase transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "login" ? "Enter arena" : "Create player"}
          </button>
        </form>
      </div>
    </section>
  );
}
