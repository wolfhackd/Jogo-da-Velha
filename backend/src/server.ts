import fastify from "fastify";
import cors from "@fastify/cors";
import { Server } from "socket.io";
import { registerConnection } from "./socket/connection.js";
import { socketMiddleware } from "./socket/middleware/middleware.js";
import process from "node:process";

const PORT = Number(process.env.PORT ?? 8000);
const app = fastify();

app.register(cors, {
    origin: "*"
});

const io = new Server(app.server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
})

io.use(socketMiddleware);

io.on("connection", (socket) => {
    registerConnection(io, socket);
});

try {
    const address = await app.listen({ host: "0.0.0.0", port: PORT });
    app.log.info(`Server running at ${address}`);
} catch (error) {
    app.log.error(error);
    process.exitCode = 1;
}