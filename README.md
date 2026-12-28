# WebProject

### Funcionalidades do MVP:
1. Login e Criação de conta
2. Chat Público
3. Chat Privado
4. Chat em grupo
5. Perfil

Comandos úteis

docker compose up -d 

node src/server.js

node client/websocket-client.js

docker exec -it chat-postgres psql -U postgres -d chatapp

websocat \
  -H='Authorization: Bearer SEU_TOKEN_AQUI' \
  ws://localhost:3000

Comandos básicos do psql:
\l listar todos os bancos de dados
\c chatapp para conectar com o bano
\dt para listar as tabelas
\d x estrutura da tabela x
\q sair
select * from x;


curl -X POST http://localhost:3000/users -H "Content-Type: application/json" -d '{"username":"Pablo","email":"pablo@gmail.com","password":"123456789"}'

curl -X POST http://localhost:3000/users -H "Content-Type: application/json" -d '{"username":"Rosa","email":"rosa@gmail.com","password":"123456789"}'

curl -X POST http://localhost:3000/users -H "Content-Type: application/json" -d '{"username":"Debora","email":"Debora@gmail.com","password":"123456789"}'

curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"username":"Pablo","password":"123456789"}'

curl -X POST http://localhost:3000/chats/private -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" -d '{"receiverId": 2}'

curl -H "Authorization: Bearer TOKEN" http://localhost:3000/chats

curl -H "Authorization: Bearer TOKEN" http://localhost:3000/chats/1/messages

curl "http://localhost:3000/chats/1/messages?limit=20&offset=20" -H "Authorization: Bearer SEU_TOKEN"

INSERT INTO messages (chat_id, sender_id, content) VALUES ('1','1','Primeira mensagem de teste!');

curl -X POST http://localhost:3000/chats/5/messages \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Olá! Minha primeira mensagem."
  }'

curl -X PATCH http://localhost:3000/chats/messages/1 \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content":"Mensagem editada!"}'

curl -X DELETE http://localhost:3000/chats/messages/1 \
  -H "Authorization: Bearer SEU_TOKEN"
