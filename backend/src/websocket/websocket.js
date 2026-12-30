const WebSocket = require("ws");
const verifyToken = require("../utils/verifyToken");
const pool = require("../database/connection")
const { createMessage } = require("../services/messageService");
require("dotenv").config();

const usersConnected = new Map();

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
    if (usersConnected.has(socket.user.id)) {
      let socketOutdated = usersConnected.get(socket.user.id);
      console.log("Conexão anterior desconectada!")
      socketOutdated.close(4001, "Conexão substituida por outra sessão")
      usersConnected.delete(socket.user.id);
    }
    usersConnected.set(socket.user.id, socket);

    console.log("Cliente adicionado no map", socket.user);

    socket.on("message", async (message) => {
        let obj;
        try{
            obj = JSON.parse(message);
        } catch (error){
            socket.send(JSON.stringify({
                type: "error",
                payload:{
                    code: "INVALID_JSON",
                    message: "Formato JSON inválido"
                }
            }));
            return;
        }

        if (
            typeof obj.type !== "string" || 
            obj.type !== "message:send"
        ){
            socket.send(JSON.stringify({
                type: "error",
                payload: {
                    code: "UNKNOWN_EVENT",
                    message: "Tipo de evento desconhecido."
                }
            }));
            return;
        }
        if(
            typeof obj.payload !== "object" ||
            obj.payload === null ||
            !Number.isInteger(obj.payload.chatId) ||
            obj.payload.chatId <= 0 ||
            typeof obj.payload.content !== "string" ||
            obj.payload.content.trim() === ""
        ){
            socket.send(JSON.stringify({
                type: "error",
                payload: {
                    code: "INVALID_PAYLOAD",
                    message: "Dados inválidos."
                }
            }));
            return;
        }

        console.log("Tipo:", obj.type);
        console.log("Payload:", obj.payload.chatId);
        console.log("Conteúdo:", obj.payload.content);
        
        socket.send(JSON.stringify({
            type: "message:received",
            payload: {
                message: "Mensagem recebida pelo servidor!"
            }
        }));

        try {
            const novaMensagem =  await createMessage(
                obj.payload.chatId, 
                socket.user.id, 
                obj.payload.content
            );
            console.log("Nova mensagem:", novaMensagem);
            socket.send(JSON.stringify({
                type: "message:sent",
                payload: {
                    message: novaMensagem
                }
            }));
        } catch (error) {
             if (error.message === "NOT_CHAT_MEMBER") {
                socket.send(JSON.stringify({
                    type: "error",
                    payload: {
                        code: "NOT_CHAT_MEMBER",
                        message: "Você não participa desse chat!"
                    }
                }));
                return;
            }

            console.error("Erro ao salvar mensagem:", error);

            socket.send(JSON.stringify({
                type: "error",
                payload: {
                    code: "INTERNAL_ERROR",
                    message: "Não foi possível enviar a mensagem."
                }
            }));
        }

        


    });
    socket.on("close", (code, reason) => {
      if (usersConnected.get(socket.user.id) === socket) {
        usersConnected.delete(socket.user.id);
      }
      console.log("Conexão encerrada:", code, reason.toString());
    });
  });
  return wss;
}

module.exports = {
    iniciarWebSocket
};
