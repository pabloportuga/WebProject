
const WebSocket = require("ws");
const readline = require("readline");
const http = require("http");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function perguntar(texto) {
    return new Promise((resolve) => {
        rl.question(texto, resolve);
    });
}

async function main() {
    const username = await perguntar("Username: ");
    const password = await perguntar("Senha: ");

    const body = JSON.stringify({ username, password });

    const req = http.request({
        hostname: "localhost",
        port: 3000,
        path: "/auth/login",
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(body)
        }
    }, (res) => {
        let data = "";

        res.on("data", (chunk) => {
            data += chunk;
        });

        res.on("end", () => {
            if (res.statusCode !== 200) {
                console.log("Falha no login:", data);
                rl.close();
                return;
            }

            const response = JSON.parse(data);
            const token = response.token;

            conectarWebSocket(token);
        });
    });

    req.on("error", (error) => {
        console.error("Erro HTTP:", error.message);
        rl.close();
    });

    req.write(body);
    req.end();
}

function conectarWebSocket(token) {
    const socket = new WebSocket("ws://localhost:3000", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    socket.on("open", () => {
        console.log("Conectado ao WebSocket!");
        perguntarMensagem();
    });

    socket.on("message", (message) => {
        console.log("Servidor:", message.toString());
        rl.prompt(true);
    });

    socket.on("close", (code, reason) => {
        console.log("Conexão encerrada:", code, reason.toString());
        rl.close();
    });

    socket.on("error", (error) => {
        console.error("Erro WebSocket:", error.message);
    });

    function perguntarMensagem() {
        rl.question("> ", (message) => {
            if (socket.readyState === WebSocket.OPEN) {
                const obj = {
                    type: "message:send",
                    payload: {
                        chatId: 1,
                        content: message
                    }
                };
                
                socket.send(JSON.stringify(obj));
                perguntarMensagem();
            } else {
                rl.close();
            }
        });
    }
}

main();
