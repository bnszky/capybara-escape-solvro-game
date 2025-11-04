import type Player from "../constants/player";
import { useState } from "react";
import TileType from "../constants/tile-types";
interface GameLogicContextValue {
  initialTable: number[][];
  width: number;
  height: number;
  player: Player;
  capybara: Player;
}

export function useGameLogic({
  initialTable,
  width,
  height,
  player,
  capybara,
}: GameLogicContextValue) {
  const [localPlayer, setLocalPlayer] = useState<Player>(player);
  const [localTable, setLocalTable] = useState<number[][]>(initialTable);

  const handlePlayerMove = (dx: number, dy: number): boolean => {
    const newX = localPlayer.x + dx;
    const newY = localPlayer.y + dy;

    const checkIsOccupied = (
      x: number,
      y: number,
      skipCrates: boolean = true,
      skipPlayer: boolean = true,
      skipCapybara: boolean = true
    ): boolean => {
      if (x < 0 || x >= width || y < 0 || y >= height) return true;
      if (!skipCapybara && capybara.x === x && capybara.y === y) return true;
      if (!skipPlayer && localPlayer.x === x && localPlayer.y === y)
        return true;
      const targetTile = localTable[y][x];
      if (skipCrates && targetTile === TileType.CRATE) return false;
      if (targetTile === TileType.GROUND) return false;
      return true;
    };

    const checkIsCrate = (x: number, y: number): boolean => {
      if (x < 0 || x >= width || y < 0 || y >= height) return false;
      return localTable[y][x] === TileType.CRATE;
    };

    const moveCrate = (
      posX: number,
      posY: number,
      dirX: number,
      dirY: number
    ) => {
      const startX = posX;
      const startY = posY;

      while (checkIsCrate(posX, posY)) {
        posX += dirX;
        posY += dirY;
      }

      if (!checkIsOccupied(posX, posY, false, true, false)) {
        setLocalTable((prevTable) => {
          const newTable = prevTable.map((row) => row.slice());
          newTable[startY][startX] = TileType.GROUND;
          newTable[posY][posX] = TileType.CRATE;
          return newTable;
        });
        return true;
      }

      return false;
    };

    if (!checkIsOccupied(newX, newY, false, true, false)) {
      setLocalPlayer((prev) => ({ ...prev, x: newX, y: newY }));
      return true;
    } else if (checkIsCrate(newX, newY) && moveCrate(newX, newY, dx, dy)) {
      setLocalPlayer((prev) => ({ ...prev, x: newX, y: newY }));
      return true;
    }

    return false;
  };

  const checkCappyReachedEdge = (): {
    success: boolean;
    path: { x: number; y: number }[];
  } => {
    const visited: boolean[][] = Array.from({ length: height }, () =>
      Array.from({ length: width }, () => false)
    );

    const rollbacks: { x: number; y: number }[][] = Array.from(
      { length: height },
      () => Array.from({ length: width }, () => ({ x: -1, y: -1 }))
    );

    function isAtEdge(x: number, y: number): boolean {
      return x === 0 || x === width - 1 || y === 0 || y === height - 1;
    }

    if (isAtEdge(capybara.x, capybara.y)) {
      return { success: true, path: [] };
    }

    const queue: { x: number; y: number }[] = [];
    queue.push({ x: capybara.x, y: capybara.y });
    visited[capybara.y][capybara.x] = true;

    const directions = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ];

    while (queue.length > 0) {
      let curr = queue.shift()!;
      if (isAtEdge(curr.x, curr.y)) {
        const path: { x: number; y: number }[] = [];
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
  };

  const restart = () => {
    setLocalPlayer(player);
    setLocalTable(initialTable);
  };

  return {
    localPlayer,
    localTable,
    handlePlayerMove,
    checkCappyReachedEdge,
    restart,
  };
}
