import { DoorOpen, Shuffle } from "lucide-react";
import { useState } from "react";
import ShuffleText from "./Shuffle";

export function JoinRoom({ user, onJoin, onLogout }) {
  const [roomId, setRoomId] = useState("");

  function randomRoom() {
    setRoomId(`room-${Math.random().toString(36).slice(2, 8)}`);
  }

  return (
    <div className="game-shell flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.25em] text-cyan-300">Pilot online</p>
            <ShuffleText
              text={user.username}
              tag="h1"
              textAlign="left"
              className="tech-title mt-1 text-3xl font-black text-white"
              shuffleDirection="right"
              duration={0.32}
              shuffleTimes={1}
              scrambleCharset="XO0123456789"
              colorFrom="#67e8f9"
              colorTo="#ffffff"
            />
          </div>
          <button onClick={onLogout} className="rounded-md border border-cyan-300/35 bg-black/30 px-3 py-2 text-sm font-bold text-cyan-100">
            Logout
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onJoin(roomId);
          }}
          className="neon-panel rounded-[28px] p-5"
        >
          <ShuffleText
            text="Select Room"
            className="mb-5 block text-center text-2xl font-black uppercase tracking-[0.16em] text-white"
            shuffleDirection="left"
            duration={0.3}
            scrambleCharset="ROOMXO"
            colorFrom="#7dd3fc"
            colorTo="#ffffff"
          />
          <label className="block text-xs font-black uppercase tracking-[0.18em] text-cyan-200" htmlFor="roomId">
            Room ID
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="roomId"
              className="dark-input min-w-0 flex-1 rounded-md px-3 py-3"
              placeholder="friends-night"
              value={roomId}
              onChange={(event) => setRoomId(event.target.value)}
              required
            />
            <button
              type="button"
              title="Generate room"
              onClick={randomRoom}
              className="grid h-12 w-12 place-items-center rounded-md border border-cyan-300/40 bg-cyan-300/10 text-cyan-100"
            >
              <Shuffle size={18} />
            </button>
          </div>

          <button
            type="submit"
            className="neon-button mt-5 flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 font-black uppercase transition hover:brightness-110"
          >
            <DoorOpen size={18} />
            Join room
          </button>
        </form>
      </div>
    </div>
  );
}
