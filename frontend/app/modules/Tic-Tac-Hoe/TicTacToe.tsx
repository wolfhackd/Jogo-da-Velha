import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Board, type Game } from "./board";
import { useEffect, useState } from "react";
import { socket } from "~/config/socket/socket";
import { useNavigate, useParams } from "react-router";
import { v4 as uuidv4 } from "uuid";

export default function TicTacToe() {
  const { roomId } = useParams();
  const [ready, setReady] = useState(false);
  const [game, setGame] = useState<Game | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<"X" | "O">("X");
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!roomId) {
      navigate("/");
      return;
    }

    setReady(false);
    setGame(null);
    setCurrentPlayer("X");

    let userId = localStorage.getItem("userId");
    if (!userId?.trim()) {
      userId = uuidv4();
      localStorage.setItem("userId", userId);
    }

    socket.auth = { userId };

    const joinRoom = () => {
      setConnectionError(null);
      socket.emit("room:join", roomId);
    };

    const handleConnectError = (error: Error) => {
      setReady(false);
      setConnectionError(`Não foi possível conectar ao servidor: ${error.message}`);
    };

    const handleDisconnect = (reason: string) => {
      if (reason !== "io client disconnect") {
        setReady(false);
        setConnectionError("Conexão perdida. Tentando reconectar...");
      }
    };

    const handleGameStart = (data: Game) => {
      setGame(data);
      setCurrentPlayer(data.currentPlayer);
      setReady(true);
    };

    const handleGameError = () => {
      navigate("/");
    };

    const handleSwitchPlayer = (data: { currentPlayer: "X" | "O" }) => {
      setCurrentPlayer(data.currentPlayer);
    };

    const handleGameWin = (data: Game) => {
      setGame(data);
    };

    socket.on("connect", joinRoom);
    socket.on("connect_error", handleConnectError);
    socket.on("disconnect", handleDisconnect);
    socket.on("game:start", handleGameStart);
    socket.on("game:error", handleGameError);
    socket.on("game:switch", handleSwitchPlayer);
    socket.on("game:win", handleGameWin);

    if (socket.connected) {
      joinRoom();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", joinRoom);
      socket.off("connect_error", handleConnectError);
      socket.off("disconnect", handleDisconnect);
      socket.off("game:start", handleGameStart);
      socket.off("game:error", handleGameError);
      socket.off("game:switch", handleSwitchPlayer);
      socket.off("game:win", handleGameWin);

      if (socket.connected) {
        socket.emit("room:leave", roomId);
      }
    };
  }, [navigate, roomId]);
  
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      <Card className="w-fit">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">
            Jogo da Velha
          </CardTitle>

          <CardDescription>
            Vez de <span className={currentPlayer === "X" ? "text-blue-500 font-bold" : "text-red-500 font-bold"}>{currentPlayer}</span>
            {connectionError && <p role="alert" className="mt-2 text-sm text-red-500">{connectionError}</p>}
            <div className="flex justify-between items-center">
              <div className="flex flex-col">
                <span>Player 1</span>
                <span className="font-bold text-blue-500">X</span>
              </div>
              <span>{game?.score.X}:{game?.score.O}</span>
              <div className="flex flex-col">
                <span>Player 2</span>
                <span className="font-bold text-red-500">O</span>
              </div>
            </div>
          </CardDescription>
        </CardHeader>

        <CardContent className={(ready ? "" :  "pointer-events-none") + " flex justify-center" } >
          <Board game={game}  />
        </CardContent>
      </Card>
    </main>
  );
}