import type Player from "../constants/player";
import { tileImages } from "../constants/tile-images";
import { allPlayerImages } from "../constants/player-images";
import { useEffect, useState } from "react";
import type Controller from "../controllers/controller";

function TilemapExtended({
  width,
  height,
  cellSize,
  initialTable,
  numberOfPlayers,
  players,
  playerControllers,
  playerId,
}: {
  width: number;
  height: number;
  cellSize: number;
  initialTable: number[][];
  numberOfPlayers: number;
  players: Player[];
  playerControllers: Controller[];
  playerId: string;
}) {
  const [localPlayers, setLocalPlayers] = useState<Player[]>(players);
  const [localTable, setLocalTable] = useState<number[][]>(initialTable);
  const [playerSprites, setPlayerSprites] = useState<string[]>([
    allPlayerImages[0].front[0],
    allPlayerImages[1].front[0],
    allPlayerImages[2].front[0],
    allPlayerImages[3].front[0],
  ]);
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState<number>(0);

  useEffect(() => {
    const controller = playerControllers[currentPlayerIdx];

    controller.on();
    const interval = setInterval(() => {
      const move = controller.listen();
      if (move) {
        setLocalPlayers((prevPlayers) => {
          const curr = prevPlayers[currentPlayerIdx];
          if (!curr) return prevPlayers;

          const targetX = curr.x + move.dx;
          const targetY = curr.y + move.dy;

          if (
            targetX < 0 ||
            targetX >= width ||
            targetY < 0 ||
            targetY >= height
          ) {
            return prevPlayers;
          }

          const occupied = prevPlayers.some(
            (p, i) =>
              i !== currentPlayerIdx && p.x === targetX && p.y === targetY
          );
          if (occupied) return prevPlayers;

          const newPlayers = prevPlayers.map((p) => ({ ...p }));
          newPlayers[currentPlayerIdx] = {
            ...newPlayers[currentPlayerIdx],
            x: targetX,
            y: targetY,
          };
          return newPlayers;
        });

        const nextIdx = (currentPlayerIdx + 1) % numberOfPlayers;

        try {
          controller.off();
        } catch {
          // ignore if controller.off is not defined or throws
        }

        try {
          const nextController = playerControllers[nextIdx];
          nextController?.on();
        } catch {
          // ignore if next controller doesn't have on/off
        }

        setCurrentPlayerIdx(nextIdx);
      }
    }, 100); // check every 100ms

    return () => {
      clearInterval(interval);
      controller.off();
    };
  }, [
    currentPlayerIdx,
    playerControllers,
    players,
    width,
    height,
    numberOfPlayers,
  ]);

  return (
    <div className="flex flex-col items-center justify-center text-center py-16">
      <div className="w-1/3">
        <h1 className="text-white font-semibold">
          {players[currentPlayerIdx].name} move!
        </h1>
        <p className="text-white mt-4 mb-10">
          Next move: {players[(currentPlayerIdx + 1) % numberOfPlayers].name}
        </p>
        <div
          className="grid"
          style={{
            position: "relative",
            width: width * cellSize,
            height: height * cellSize,
            gridTemplateColumns: `repeat(${width}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${height}, ${cellSize}px)`,
          }}
        >
          {localTable.flat().map((tile, index) => {
            return (
              <div key={index} className="bg-gray-500">
                <img
                  src={tileImages[tile]}
                  alt={String(tile)}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    display: "block",
                  }}
                />
              </div>
            );
          })}

          {localPlayers.map((player, idx) => {
            const left = player.x * cellSize + cellSize / 2;
            const top = player.y * cellSize + cellSize / 2;

            return (
              <div key={`player-${idx}`}>
                {/* Name label above the player */}
                <div
                  style={{
                    position: "absolute",
                    left: left,
                    top: top - cellSize * 0.85,
                    transform: "translate(-50%, 0)",
                    background: "rgba(0,0,0,0.65)",
                    color: "#fff",
                    padding: "2px 6px",
                    borderRadius: 6,
                    fontSize: cellSize * 0.26,
                    lineHeight: 1,
                    zIndex: 25,
                    pointerEvents: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  {player.name} {player.id === playerId ? "(You)" : ""}
                </div>

                {/* Player sprite */}
                <img
                  src={playerSprites[idx]}
                  alt="player"
                  style={{
                    position: "absolute",
                    left: left,
                    top: top,
                    transform: "translate(-50%, -50%)",
                    width: cellSize * 0.9,
                    height: cellSize * 0.9,
                    zIndex: 20,
                    pointerEvents: "none",
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default TilemapExtended;
