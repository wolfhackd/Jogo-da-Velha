import { EventEmitter } from "node:events";
import type { Server, Socket } from "socket.io";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createGame } from "../socket/game/game.factory.js";
import { Games } from "../socket/handlers/game.state.js";
import { roomHandler } from "../socket/handlers/room.handler.js";

function createSocket(userId: string, socketId = "socket-id") {
    const emitter = new EventEmitter();
    const rooms = new Set([socketId]);
    const socket = Object.assign(emitter, {
        id: socketId,
        data: { userId },
        rooms,
        join: (roomId: string) => rooms.add(roomId),
        leave: (roomId: string) => rooms.delete(roomId),
    }) as unknown as Socket;

    return socket;
}

function createServer() {
    const emit = vi.fn();
    const io = {
        to: vi.fn(() => ({ emit })),
    } as unknown as Server;

    return { io, emit };
}

describe("room handler", () => {
    beforeEach(() => {
        Games.clear();
    });

    it("does not process a duplicate join from the same socket", () => {
        const socket = createSocket("player-id");
        const joined = vi.spyOn(socket, "emit");
        const { io } = createServer();
        roomHandler(io, socket);

        socket.emit("room:join", "room-id");
        socket.emit("room:join", "room-id");

        expect(Games.get("room-id")?.players.X?.socketId).toBe("socket-id");
        expect(joined.mock.calls.filter(([event]) => event === "game:joined")).toHaveLength(1);
    });

    it("sends the current game when a player reconnects", () => {
        const game = createGame("room-id", "player-id", "old-socket-id");
        game.players.O = { userId: "opponent-id", socketId: "opponent-socket-id" };
        Games.set(game.roomId, game);

        const socket = createSocket("player-id", "new-socket-id");
        const { io, emit } = createServer();
        roomHandler(io, socket);

        socket.emit("room:join", "room-id");

        expect(game.players.X?.socketId).toBe("new-socket-id");
        expect(emit).toHaveBeenCalledWith("game:start", game);
    });

    it("rejects an empty room ID", () => {
        const socket = createSocket("player-id");
        const emit = vi.spyOn(socket, "emit");
        const { io } = createServer();
        roomHandler(io, socket);

        socket.emit("room:join", "");

        expect(emit).toHaveBeenCalledWith("game:error", { message: "Invalid room ID" });
        expect(Games.size).toBe(0);
    });
});
