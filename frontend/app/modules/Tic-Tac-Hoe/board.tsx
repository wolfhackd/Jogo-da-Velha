import { useEffect, useState } from "react";
import { Square } from "./square";
import { socket } from "~/config/socket/socket";

type Player = {
    userId: string;
    socketId: string;
} | null;

export type Game = {
    roomId: string;
    board: ("X" | "O" | null)[];
    currentPlayer: "X" | "O";
    players: {
        X: Player;
        O: Player;
    };

    moves: {
        X: (number)[];
        O: (number)[];
    },
    score: {
        X: number;
        O: number;
    }
};

type GameProps = {
    game: Game | null;
};

type GameUpdate = {
    board: ("X" | "O" | null)[];
    currentPlayer: "X" | "O";
    moves: {
        X: (number)[];
        O: (number)[];
    }
    // winner: "X" | "O" | null;
}

export function Board({ game }: GameProps) {

    const [localGame, setGame] = useState<Game | null>(null);

    useEffect(()=>{
        setGame(game);
    },[game]);

    useEffect(()=>{
        const handleGameUpdate = (data: GameUpdate) => {
            setGame(currentGame => currentGame ? { ...currentGame, ...data } : currentGame);
        }

        socket.on("game:board", handleGameUpdate);

        return () => {
            socket.off("game:board", handleGameUpdate);
        }
    }, [])

    function handleClick(index: number) {
        if (!localGame) return;
        socket.emit("game:play", { position: index, roomId: localGame.roomId });
    };

    return (
        <div className="board">
            {localGame?.board.map((value, index) => (
                <Square key={index} value={value} onClick={() =>handleClick(index)}/>
            ))}
        </div>
    );
}