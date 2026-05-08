export function Board({ board, winningLine, disabled, onMove }) {
  return (
    <div className="grid aspect-square w-full max-w-md grid-cols-3 gap-3 rounded-[22px] border border-cyan-300/25 bg-black/35 p-3 shadow-[0_0_42px_rgba(13,190,255,0.14)]">
      {board.map((cell, index) => {
        const isWinning = winningLine.includes(index);
        return (
          <button
            key={index}
            type="button"
            disabled={disabled || Boolean(cell)}
            onClick={() => onMove(index)}
            className={`grid aspect-square place-items-center rounded-md border text-5xl font-black transition sm:text-6xl ${
              isWinning
                ? "border-lime-300 bg-lime-300/20 text-lime-200 shadow-[0_0_28px_rgba(190,242,100,0.35)]"
                : "border-cyan-300/30 bg-slate-950/80 text-cyan-100 hover:border-cyan-200 hover:bg-cyan-300/10"
            } disabled:cursor-not-allowed`}
          >
            {cell}
          </button>
        );
      })}
    </div>
  );
}
