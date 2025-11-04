const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});
const {
  registerNewPlayer,
  displayAllPlayers,
  logoutPlayer,
} = require("./player-handler");
const {
  displayAllRooms,
  callUpdatePlayers,
  joinRoom,
  createAndJoinRoom,
  deletePlayerFromRoom,
  checkRoomExists,
  getRoomByCode,
} = require("./room-handler");
const { GameHandler } = require("./game-handler");

var games = {};

io.on("connection", (socket) => {
  var player = registerNewPlayer(socket);

  socket.on("joinGame", (meta = {}, ack) => {
    if (!checkRoomExists(meta.roomCode)) {
      ack({ success: false, message: "Room does not exist" });
      return;
    }
    var room = joinRoom(player, meta.roomCode);
    if (!room) {
      ack({ success: false, message: "Failed to join room" });
      if (player && player.room) {
        callUpdatePlayers(io, player.room.code);
      }
      return;
    }
    socket.join(room.code);
    displayAllRooms();
    displayAllPlayers();
    callUpdatePlayers(io, room.code);
    ack({ success: true, roomCode: room.code });
  });

  socket.on("createGame", (meta = {}, ack) => {
    var room = createAndJoinRoom(player, meta.players);
    if (!room) {
      ack({ success: false, message: "Failed to create room" });
      return;
    }
    socket.join(room.code);
    displayAllRooms();
    displayAllPlayers();
    callUpdatePlayers(io, room.code);
    ack({ success: true, roomCode: room.code });
  });

  socket.on("startGame", (meta = {}, ack) => {
    const roomCode = player.room ? player.room.code : null;
    if (!roomCode) {
      ack({ success: false, message: "Player is not in a room" });
      return;
    }
    const room = getRoomByCode(roomCode);
    if (!room) {
      ack({ success: false, message: "Room does not exist" });
      return;
    }
    if (room.state !== "waiting") {
      ack({ success: false, message: "Game has already started" });
      return;
    }
    room.state = "playing";
    displayAllRooms();
    console.log("Game started in room:", room.code);
    // pass the current players in the room to the game handler (convert Set -> Array if needed)
    games[room.code] = new GameHandler(
      room.code,
      0,
      Array.from(room.players || [])
    );
    io.to(room.code).emit("gameStarted", {
      table: games[room.code].table,
      players: games[room.code].players,
      capybaraPosition: games[room.code].capybaraPosition,
      cellSize: games[room.code].cellSize,
      width: games[room.code].width,
      height: games[room.code].height,
    });
    ack({ success: true });
  });

  socket.on("playerMove", (meta = {}, ack) => {
    const roomCode = player.room ? player.room.code : null;
    if (!roomCode) {
      ack({ success: false, message: "Player is not in a room" });
      return;
    }
    const room = getRoomByCode(roomCode);
    if (!room || room.state !== "playing") {
      ack({ success: false, message: "Room does not exist" });
      return;
    }
    const game = games[room.code];
    if (!game || !game.movePlayer(player.id, meta.dx, meta.dy)) {
      ack({ success: false, message: "Invalid move" });
      return;
    }
    io.to(room.code).emit("gameData", {
      table: game.table,
      players: game.players,
    });
    ack({ success: true });
  });

  socket.on("checkCappyReachedEdge", (meta = {}, ack) => {
    const roomCode = player.room ? player.room.code : null;
    if (!roomCode) {
      ack({ success: false, message: "Player is not in a room" });
      return;
    }
    const room = getRoomByCode(roomCode);
    if (!room || room.state !== "playing") {
      ack({ success: false, message: "Room does not exist" });
      return;
    }
    const game = games[room.code];
    if (!game) {
      ack({ success: false, message: "Game does not exist" });
      return;
    }
    const result = game.checkCappyReachedEdge();
    if (!result.success) {
      ack({ success: false, message: "Capybara could not reach the edge!" });
      return;
    }
    room.state = "ended";
    io.to(room.code).emit("gameEnded", { winner: "capybara" });
    displayAllRooms();
    ack({ success: true, result: result.path });
  });

  socket.on("disconnect", (reason) => {
    console.log(`player disconnected: ${socket.id} (${reason})`);
    const roomCode = player.room ? player.room.code : null;
    if (roomCode) {
      const room = getRoomByCode(roomCode);
      if (room && room.state === "playing") {
        room.state = "ended";
        io.to(room.code).emit("gameEnded", { winner: "capybara" });
        displayAllRooms();
      }
    }
    deletePlayerFromRoom(player);
    logoutPlayer(socket);
    displayAllPlayers();
    displayAllRooms();
    if (roomCode) {
      callUpdatePlayers(io, roomCode);
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.IO server listening on port ${PORT}`);
});
