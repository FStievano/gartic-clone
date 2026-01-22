const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

let players = [];
let currentDrawer = 0;
let currentWord = "";

const words = ["cachorro", "carro", "pizza", "computador", "dragão"];

io.on("connection", (socket) => {
  console.log("Usuário entrou:", socket.id);

  if (players.length >= 20) return socket.disconnect();

  players.push(socket.id);

  if (players.length === 1) startRound();

  socket.on("draw", (data) => {
    socket.broadcast.emit("draw", data);
  });

  socket.on("chat", (msg) => {
    if (msg === currentWord) {
      io.emit("chat", `🎉 ${socket.id.slice(0,4)} acertou!`);
      startRound();
    } else {
      io.emit("chat", `${socket.id.slice(0,4)}: ${msg}`);
    }
  });

  socket.on("disconnect", () => {
    players = players.filter(p => p !== socket.id);
  });
});

function startRound() {
  currentWord = words[Math.floor(Math.random() * words.length)];
  currentDrawer = (currentDrawer + 1) % players.length;

  io.to(players[currentDrawer]).emit("word", currentWord);
  io.emit("drawer", players[currentDrawer]);
}

server.listen(3001, () => {
  console.log("Servidor rodando na porta 3001");
});
