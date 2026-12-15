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
}

type GameWinUpdate = Game & {
    winner: "X" | "O";
    boardWinner: [number, number, number];
};

export function Board({ game }: GameProps) {

    const [localGame, setGame] = useState<Game | null>(null);
    const [winningLine, setWinningLine] = useState<[number, number, number] | null>(null);

    useEffect(()=>{
        setGame(game);
    },[game]);

    useEffect(()=>{
        const handleGameUpdate = (data: GameUpdate) => {
            setGame(currentGame => currentGame ? { ...currentGame, ...data } : currentGame);
        }

        const handleGameWin = (data: GameWinUpdate) => {
            setGame(currentGame => currentGame ? {
                ...currentGame,
                ...data,
                board: data.board,
            } : currentGame);
            setWinningLine(data.boardWinner);
        }

        socket.on("game:board", handleGameUpdate);
        socket.on("game:win", handleGameWin);

        return () => {
            socket.off("game:board", handleGameUpdate);
            socket.off("game:win", handleGameWin);
        }
    }, [])

    useEffect(() => {
        if (!winningLine) return;

        const timeout = window.setTimeout(() => {
            setWinningLine(null);
        }, 2000);

        return () => window.clearTimeout(timeout);
    }, [winningLine]);

    function handleClick(index: number) {
        if (!localGame) return;
        socket.emit("game:play", { position: index, roomId: localGame.roomId });
    };

    const lineClass = winningLine
        ? (() => {
            const [a, b, c] = winningLine;
            if (a === 0 && b === 1 && c === 2) return "win-line-row win-line-row-1";
            if (a === 3 && b === 4 && c === 5) return "win-line-row win-line-row-2";
            if (a === 6 && b === 7 && c === 8) return "win-line-row win-line-row-3";
            if (a === 0 && b === 3 && c === 6) return "win-line-column win-line-column-1";
            if (a === 1 && b === 4 && c === 7) return "win-line-column win-line-column-2";
            if (a === 2 && b === 5 && c === 8) return "win-line-column win-line-column-3";
            if (a === 0 && b === 4 && c === 8) return "win-line-diagonal win-line-diagonal-1";
            return "win-line-diagonal win-line-diagonal-2";
        })()
        : null;

    return (
        <div className="board">
            {localGame?.board.map((value, index) => (
                <Square
                    key={index}
                    value={value}
                    onClick={() => handleClick(index)}
                    isWinning={winningLine?.includes(index) ?? false}
                />
            ))}
            {lineClass && <span className={`win-line ${lineClass}`} />}
        </div>
    );
}