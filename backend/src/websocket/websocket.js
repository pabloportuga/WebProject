const WebSocket = require("ws");
const jwt = require("jsonwebtoken")
require('dotenv').config();

function iniciarWebSocket(server) {
  const wss = new WebSocket.Server({
    server
  });
  wss.on("connection", (socket) => {
    console.log("Cliente conectado ao WebSocket");

    socket.on("message", (message) => {
      const token = message.toString().trim();

      try {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET
        );

        socket.user = decoded;

        console.log("Usuário autenticado:", socket.user);

        socket.send(JSON.stringify({
          message: "Autenticado com sucesso!"
        }));

      } catch (error) {
        console.error("Erro JWT:", error.message);

        socket.send(JSON.stringify({
          message: "Token inválido ou expirado!"
        }));

        socket.close();
      }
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
