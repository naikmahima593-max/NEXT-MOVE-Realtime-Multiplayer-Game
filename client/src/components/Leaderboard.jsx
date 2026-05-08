export function Leaderboard({ leaders, loading }) {
  return (
    <section className="neon-panel rounded-[18px]">
      <div className="border-b border-cyan-300/20 px-4 py-3 text-sm font-black uppercase tracking-[0.18em] text-cyan-100">Leaderboard</div>
      <div className="divide-y divide-cyan-300/10">
        {loading ? (
          <p className="p-4 text-sm text-cyan-100/55">Loading leaderboard...</p>
        ) : leaders.length === 0 ? (
          <p className="p-4 text-sm text-cyan-100/55">No scores yet.</p>
        ) : (
          leaders.map((player, index) => (
            <div key={player._id} className="grid grid-cols-[32px_1fr_auto] items-center gap-3 px-4 py-3 text-sm">
              <span className="font-black text-cyan-300">{index + 1}</span>
              <span className="font-bold text-cyan-50">{player.username}</span>
              <span className="text-cyan-100/65">
                {player.wins}W / {player.draws}D / {player.losses}L
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
