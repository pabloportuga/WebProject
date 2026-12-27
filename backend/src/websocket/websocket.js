const WebSocket = require("ws");
const verifyToken = require("../utils/verifyToken");
require("dotenv").config();

function iniciarWebSocket(server) {
    const wss = new WebSocket.Server({
        noServer: true
    });

    server.on("upgrade", (request, socket, head) => {
        const authorization = request.headers.authorization;

        if (!authorization || !authorization.startsWith("Bearer ")) {
            socket.write(
                "HTTP/1.1 401 Unauthorized\r\n" +
                "Connection: close\r\n\r\n"
            );
            socket.destroy();
            return;
        }

        const token = authorization.split(" ")[1];

        let user;

        try {
            user = verifyToken(token);
        } catch (error) {
            console.error("Erro JWT:", error.message);

            socket.write(
                "HTTP/1.1 401 Unauthorized\r\n" +
                "Connection: close\r\n\r\n"
            );
            socket.destroy();
            return;
        }

        wss.handleUpgrade(request, socket, head, (ws) => {
            ws.user = user;
            wss.emit("connection", ws, request);
        });
    });

    wss.on("connection", (socket) => {
        console.log("Cliente autenticado:", socket.user);

        socket.on("message", (message) => {
            console.log("Mensagem recebida:", message.toString());
        });

        socket.on("close", () => {
            console.log("Cliente desconectado!");
        });
    });

    return wss;
}

module.exports = {
    iniciarWebSocket
};
