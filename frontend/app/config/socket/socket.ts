import io from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL?.trim() || "http://localhost:8000";

export const socket = io(backendUrl, {
    autoConnect: false,
    auth: {
        userId: ""
    }
});