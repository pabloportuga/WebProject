/* O messageService.js será responsável por:
1. Validar os dados necessários para a operação.
2. Verificar se o usuário participa do chat.
3. Inserir a mensagem no PostgreSQL.
4. Retornar a mensagem criada.
Assim, HTTP e WebSocket poderão reutilizar a mesma função.
*/

const pool = require("../database/connection");

async function createMessage(chatId, userId, content) {
    const chat = await pool.query(
            `
            SELECT 1 
            FROM chat_participants 
            WHERE chat_id = $1 AND user_id = $2
            `,
            [chatId, userId]
        );
        if(chat.rowCount === 0){
            throw new Error("NOT_CHAT_MEMBER");
        }
        const novaMessage = await pool.query(
            `
            INSERT INTO messages (chat_id, sender_id, content)
            VALUES ($1, $2, $3)
            RETURNING id, chat_id, sender_id, content, created_at;
            `,
            [chatId, userId, content]
        );
        console.log(novaMessage.rows);
        return novaMessage.rows[0];
}

module.exports = { createMessage };