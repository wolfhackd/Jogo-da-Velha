import { Socket } from "socket.io";

export function socketMiddleware(socket: Socket, next: (err?: Error) => void) {
    const authUserId = socket.handshake.auth?.userId;
    socket.data.userId =
        typeof authUserId === "string" && authUserId.trim() !== ""
            ? authUserId
            : socket.id;
    next();
};