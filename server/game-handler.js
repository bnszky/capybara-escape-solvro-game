const TileType = {
  GROUND: 0,
  WALL: 1,
  CRATE: 2,
};

const maps = [
  {
    players: 2,
    playerPositions: [
      { x: 5, y: 4 },
      { x: 0, y: 0 },
    ],
    capybaraPosition: { x: 6, y: 6 },
    width: 10,
    height: 10,
    cellSize: 48,
    table: [
      [0, 1, 0, 0, 1, 0, 1, 0, 0, 0],
      [0, 1, 2, 0, 1, 0, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [2, 1, 1, 0, 1, 0, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 1, 1, 2],
      [0, 1, 0, 1, 1, 1, 0, 0, 0, 2],
      [0, 1, 0, 0, 0, 0, 0, 1, 0, 2],
      [0, 1, 1, 1, 1, 1, 0, 1, 0, 2],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [2, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    ],
  },
  {
    players: 1,
    playerPositions: [{ x: 1, y: 1 }],
    capybaraPosition: { x: 3, y: 3 },
    width: 5,
    height: 5,
    cellSize: 48,
    table: [
      [1, 1, 1, 0, 1],
      [1, 0, 1, 0, 1],
      [1, 0, 0, 2, 0],
      [1, 0, 1, 0, 1],
      [1, 1, 1, 1, 1],
    ],
  },
  {
    players: 1,
    playerPositions: [{ x: 1, y: 2 }],
    capybaraPosition: { x: 2, y: 4 },
    width: 6,
    height: 6,
    cellSize: 72,
    table: [
      [1, 1, 1, 1, 1, 1],
      [1, 2, 1, 0, 1, 1],
      [1, 0, 2, 0, 0, 0],
      [1, 0, 0, 2, 2, 1],
      [1, 0, 0, 0, 2, 1],
      [1, 2, 1, 1, 1, 1],
    ],
  },
];

class GameHandler {
  constructor(roomCode, mapId, players) {
    this.roomCode = roomCode;
    this.table = maps[mapId].table;
    this.width = maps[mapId].width;
    this.height = maps[mapId].height;
    this.cellSize = maps[mapId].cellSize;
    this.capybaraPosition = maps[mapId].capybaraPosition;
    this.players = players.map((p, idx) => ({
      id: p.id,
      name: p.name,
      position: maps[mapId].playerPositions[idx]
        ? { ...maps[mapId].playerPositions[idx] }
        : { x: 0, y: 0 },
    }));

    this.currentTurnPlayerIndex = players[0].id;
    this.counter = 0;
  }

  getPlayerById(playerId) {
    return this.players.find((p) => p.id === playerId);
  }

  checkIfObstacle(
    x,
    y,
    ignorePlayers = false,
    ignoreCrates = false,
    ignoreCapybara = false
  ) {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return true;
    if (
      !ignoreCapybara &&
      this.capybaraPosition.x === x &&
      this.capybaraPosition.y === y
    )
      return true;
    if (!ignoreCrates && this.table[y][x] === TileType.CRATE) return true;
    if (this.table[y][x] === TileType.WALL) return true;
    if (!ignorePlayers) {
      for (const player of this.players) {
        if (player.position.x === x && player.position.y === y) return true;
      }
    }
    return false;
  }

  moveCrates(posX, posY, dirX, dirY) {
    const startX = posX;
    const startY = posY;

    while (this.checkIsCrate(posX, posY)) {
      posX += dirX;
      posY += dirY;
    }

    if (!this.checkIfObstacle(posX, posY, false, true, false)) {
      this.table[startY][startX] = TileType.GROUND;
      this.table[posY][posX] = TileType.CRATE;
      return true;
    }

    return false;
  }

  updateCurrentTurn() {
    this.counter += 1;
    this.counter %= this.players.length;
    this.currentTurnPlayerIndex = this.players[this.counter].id;
  }

  movePlayer(playerId, dx, dy) {
    const player = this.getPlayerById(playerId);
    if (!player || player.id !== this.currentTurnPlayerIndex) return false;

    const newX = player.position.x + dx;
    const newY = player.position.y + dy;

    if (this.checkIfObstacle(newX, newY, false, true, false)) {
      return false;
    }

    if (
      !(
        this.table[newY][newX] === TileType.CRATE &&
        this.moveCrates(newX, newY, dx, dy)
      )
    ) {
      return false;
    }

    player.position.x = newX;
    player.position.y = newY;
    this.updateCurrentTurn();
    return true;
  }

  checkIfEdgeReached(x, y) {
    return x === 0 || x === this.width - 1 || y === 0 || y === this.height - 1;
  }

  checkCappyReachedEdge() {
    const visited = Array.from({ length: height }, () =>
      Array.from({ length: width }, () => false)
    );

    const rollbacks = Array.from({ length: height }, () =>
      Array.from({ length: width }, () => ({ x: -1, y: -1 }))
    );

    if (this.checkIfEdgeReached(capybara.x, capybara.y)) {
      return { success: true, path: [] };
    }

    const queue = [];
    queue.push({ x: capybara.x, y: capybara.y });
    visited[capybara.y][capybara.x] = true;

    const directions = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ];

    while (queue.length > 0) {
      let curr = queue.shift();
      if (isAtEdge(curr.x, curr.y)) {
        const path = [];
        while (curr.x !== capybara.x || curr.y !== capybara.y) {
          path.push({ x: curr.x, y: curr.y });
          curr = rollbacks[curr.y][curr.x];
        }
        path.reverse();
        return { success: true, path };
      }

      for (const dir of directions) {
        const newX = curr.x + dir.dx;
        const newY = curr.y + dir.dy;

        if (localTable[newY][newX] == TileType.GROUND && !visited[newY][newX]) {
          visited[newY][newX] = true;
          rollbacks[newY][newX] = { x: curr.x, y: curr.y };
          queue.push({ x: newX, y: newY });
        }
      }
    }

    return { success: false, path: [] };
  }
}

module.exports = module.exports || {};
module.exports.GameHandler = GameHandler;
