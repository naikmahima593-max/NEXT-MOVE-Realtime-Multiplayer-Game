import { useEffect, useState } from "react";
import { AuthForm } from "./components/AuthForm";
import { GameRoom } from "./components/GameRoom";
import { JoinRoom } from "./components/JoinRoom";
import { api, setAuthToken } from "./lib/api";
import { createGameSocket } from "./lib/socket";

const storedToken = localStorage.getItem("token");
const storedUser = localStorage.getItem("user");

export default function App() {
  const [token, setToken] = useState(storedToken);
  const [user, setUser] = useState(storedUser ? JSON.parse(storedUser) : null);
  const [roomId, setRoomId] = useState("");
  const [role, setRole] = useState("");
  const [gameState, setGameState] = useState(null);
  const [messages, setMessages] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingLeaders, setLoadingLeaders] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  useEffect(() => {
    if (!token) {
      setSocket(null);
      return undefined;
    }

    const nextSocket = createGameSocket(token);
    setSocket(nextSocket);

    nextSocket.on("connect_error", (err) => setError(err.message));
    nextSocket.on("gameState", setGameState);
    nextSocket.on("chatMessage", (message) => setMessages((current) => [...current, message]));
    nextSocket.on("systemMessage", (message) => setMessages((current) => [...current, message]));

    return () => {
      nextSocket.disconnect();
    };
  }, [token]);

  async function loadLeaderboard() {
    try {
      setLoadingLeaders(true);
      const { data } = await api.get("/leaderboard");
      setLeaders(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load leaderboard");
    } finally {
      setLoadingLeaders(false);
    }
  }

  async function handleAuth(mode, payload) {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.post(`/auth/${mode}`, payload);

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  function handleJoin(nextRoomId) {
    setError("");
    setMessages([]);
    if (!socket) {
      setError("Connecting to game server. Try again in a moment.");
      return;
    }

    socket.emit("joinRoom", { roomId: nextRoomId }, (response) => {
      if (!response.ok) {
        setError(response.message);
        return;
      }

      setRoomId(nextRoomId);
      setRole(response.role);
      setGameState(response.state);
      loadLeaderboard();
    });
  }

  function emitWithError(event, payload) {
    if (!socket) {
      setError("Socket is not connected");
      return;
    }

    socket.emit(event, payload, (response) => {
      if (!response?.ok) {
        setError(response?.message || "Action failed");
      } else {
        setError("");
      }
    });
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setRoomId("");
    setGameState(null);
  }

  if (!user || !token) {
    return <AuthForm onSubmit={handleAuth} loading={loading} error={error} />;
  }

  if (!roomId) {
    return <JoinRoom user={user} onJoin={handleJoin} onLogout={handleLogout} />;
  }

  return (
    <GameRoom
      roomId={roomId}
      role={role}
      user={user}
      state={gameState}
      messages={messages}
      leaders={leaders}
      loadingLeaders={loadingLeaders}
      error={error}
      onMove={(index) => emitWithError("makeMove", { roomId, index })}
      onRestart={() => emitWithError("restartGame", { roomId })}
      onSendMessage={(text) => socket?.emit("chatMessage", { roomId, text })}
      onLeave={() => {
        socket?.emit("leaveRoom", { roomId });
        setRoomId("");
        setGameState(null);
        setMessages([]);
        loadLeaderboard();
      }}
    />
  );
}
