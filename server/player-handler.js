const playerNames = [
  "Alice",
  "Bob",
  "Charlie",
  "Diana",
  "Ethan",
  "Fiona",
  "George",
  "Hannah",
  "Ian",
  "Jasmine",
  "Kyle",
  "Luna",
  "Marcus",
  "Nina",
  "Oliver",
  "Priya",
  "Quentin",
  "Rosa",
  "Sam",
  "Tessa",
];

class Player {
  constructor(id, name) {
    this.id = id;
    this.name = name;
    this.room = null;
  }

  assignRoom(room) {
    this.room = room;
  }
}

var players = new Map();

const getRandomPlayerName = (playersMap) => {
  const used = new Set();
  playersMap.forEach((p) => used.add(p.name));

  const available = playerNames.filter((n) => !used.has(n));
  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)];
  }

  let name;
  do {
    name = `Guest${Math.floor(Math.random() * 10000)}`;
  } while (used.has(name));
  return name;
};

const registerNewPlayer = (socket) => {
  if (players.has(socket.id)) {
    console.log(`Player with socket ID ${socket.id} already registered.`);
    displayAllPlayers();
    return players.get(socket.id);
  }
  const name = getRandomPlayerName(players);
  const player = new Player(socket.id, name);
  players.set(socket.id, player);
  console.log(`player registered: ${socket.id}`);
  displayAllPlayers();
  return player;
};

const logoutPlayer = (socket) => {
  const player = players.get(socket.id);
  if (!player) {
    console.log(`No player found with socket ID ${socket.id} to log out.`);
    displayAllPlayers();
    return;
  }
  players.delete(socket.id);
  console.log(`Player with socket ID ${socket.id} logged out.`);
  displayAllPlayers();
};

const displayAllPlayers = () => {
  console.log("Current players:");
  if (players.size === 0) {
    console.log("- No players connected");
    return;
  }
  players.forEach((player, id) => {
    console.log(
      `- ${id}: ${player.name} (Room: ${
        player.room ? player.room.code : "None"
      })`
    );
  });
};

module.exports = {
  registerNewPlayer,
  logoutPlayer,
  displayAllPlayers,
  players,
  getRandomPlayerName,
};
