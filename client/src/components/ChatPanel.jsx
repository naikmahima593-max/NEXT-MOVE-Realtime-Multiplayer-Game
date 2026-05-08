import { Send } from "lucide-react";
import { useState } from "react";

export function ChatPanel({ messages, onSend }) {
  const [text, setText] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSend(text);
    setText("");
  }

  return (
    <aside className="neon-panel flex min-h-[320px] flex-col rounded-[18px]">
      <div className="border-b border-cyan-300/20 px-4 py-3 text-sm font-black uppercase tracking-[0.18em] text-cyan-100">Room chat</div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="text-sm text-cyan-100/55">No messages yet.</p>
        ) : (
          messages.map((message, index) => (
            <div key={`${message.createdAt}-${index}`}>
              <p className="text-xs font-black uppercase tracking-[0.12em] text-cyan-300">{message.username}</p>
              <p className="break-words text-sm text-cyan-50/85">{message.text}</p>
            </div>
          ))
        )}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-cyan-300/20 p-3">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="dark-input min-w-0 flex-1 rounded-md px-3 py-2 text-sm"
          placeholder="Message"
        />
        <button
          type="submit"
          title="Send message"
          className="neon-button grid h-10 w-10 place-items-center rounded-md"
        >
          <Send size={17} />
        </button>
      </form>
    </aside>
  );
}
