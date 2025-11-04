var openRooms = new Map();

class Room {
  constructor(numberOfPlayers) {
    this.code = Math.random().toString(36).substring(2, 7).toUpperCase();
    this.players = new Set();
    this.expectedPlayers = numberOfPlayers;
    this.state = "waiting"; // could be 'waiting', 'playing', 'finished'
  }

  addPlayer(player) {
    if (this.players.size < this.expectedPlayers) {
      this.players.add(player);
      player.assignRoom(this);
      return true;
    }
    return false;
  }

  removePlayer(player) {
    if (this.players.has(player)) {
      this.players.delete(player);
      player.assignRoom(null);
    }
  }

  isFull() {
    return this.players.size >= this.expectedPlayers;
  }
}

const checkRoomExists = (roomCode) => {
  return openRooms.has(roomCode);
};

const callUpdatePlayers = (io, roomCode) => {
  const room = openRooms.get(roomCode);
  if (!room) {
    io.to(roomCode).emit("playersUpdate", {
      success: false,
      message: "Room not found",
    });
    return;
  }

  const playerList = Array.from(room.players).map((p) => ({
    id: p.id,
    name: p.name,
  }));

  io.to(roomCode).emit("playersUpdate", {
    success: true,
    roomCode: roomCode,
    players: playerList,
    expectedNumberOfPlayers: room.expectedPlayers,
  });
};

const createNewRoom = (numberOfPlayers) => {
  const room = new Room(numberOfPlayers);
  openRooms.set(room.code, room);
  return room;
};

const getRoomByCode = (roomCode) => {
  return openRooms.get(roomCode);
};

const addPlayerToRoom = (player, room) => {
  if (!room) {
    console.log(`Room does not exist, cannot add player ${player.name}`);
    return false;
  }
  if (player.room) {
    console.log(
      `Player ${player.name} is already in a room ${player.room.code}, cannot add to room ${room.code}`
    );
    return false;
  }
  if (openRooms.get(room.code) !== room) {
    console.log(
      `Room ${room.code} is not registered in openRooms, cannot add player ${player.name}`
    );
    return false;
  }
  if (room.isFull()) {
    console.log(`Room ${room.code} is full, cannot add player ${player.name}`);
    return false;
  }
  room.addPlayer(player);
  player.assignRoom(room);
  return true;
};

const createAndJoinRoom = (player, numberOfPlayers) => {
  const room = createNewRoom(numberOfPlayers);
  if (!addPlayerToRoom(player, room)) {
    console.log(
      `Failed to add player ${player.name} to newly created room ${room.code}`
    );
    openRooms.delete(room.code);
    return null;
  }
  return room;
};

const joinRoom = (player, roomCode) => {
  if (!addPlayerToRoom(player, openRooms.get(roomCode))) {
    console.log(`Failed to add player ${player.name} to room ${roomCode}`);
    return null;
  }
  return openRooms.get(roomCode);
};

deletePlayerFromRoom = (player) => {
  const room = player.room;
  if (room) {
    room.removePlayer(player);
    if (room.players.size === 0) {
      openRooms.delete(room.code);
    }
  }
};

const displayAllRooms = () => {
  console.log("Current rooms:");
  openRooms.forEach((room, code) => {
    console.log(
      `- ${code}: ${room.players.size}/${room.expectedPlayers} players`
    );
  });
};

module.exports = {
  displayAllRooms,
  callUpdatePlayers,
  joinRoom,
  createAndJoinRoom,
  deletePlayerFromRoom,
  checkRoomExists,
  getRoomByCode,
};
