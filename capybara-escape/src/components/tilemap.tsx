import { tileImages } from "../constants/tile-images";
import type Player from "../constants/player";
import { allPlayerImages } from "../constants/player-images";
import { capybaraImages } from "../constants/player-images";

import { useEffect, useState } from "react";
import { useAnimator } from "../hooks/use-animator";
import { useGameLogic } from "../hooks/use-game-logic";
import Button from "./button";
import TouchableController from "./touchable-controller";
import Entity from "./entity";
import InformationWindow from "./information-window";

export default function Tilemap({
  width,
  height,
  cellSize,
  initialTable,
  player,
  capybara,
  onResolved,
  title,
}: {
  width: number;
  height: number;
  cellSize: number;
  initialTable: number[][];
  player: Player;
  capybara: Player;
  onResolved: () => void;
  title?: string | null;
}) {
  const [moveNumbers, setMoveNumbers] = useState(0);
  const [showResolved, setShowResolved] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const [renderPos, setRenderPos] = useState<{ x: number; y: number }>({
    x: player.x,
    y: player.y,
  });
  const [renderCapybaraPos, setRenderCapybaraPos] = useState<{
    x: number;
    y: number;
  }>({
    x: capybara.x,
    y: capybara.y,
  });

  const [currentFrame, setCurrentFrame] = useState<string>(
    allPlayerImages[0].front[0]
  );
  const [currentCapybaraFrame, setCurrentCapybaraFrame] = useState<string>(
    capybaraImages.front[0]
  );

  const [isMoving, setIsMoving] = useState(false);

  const playerAnimator = useAnimator({
    imageSets: allPlayerImages[0],
    onPositionUpdate: setRenderPos,
    onFrameChange: setCurrentFrame,
  });

  const capybaraAnimator = useAnimator({
    imageSets: capybaraImages,
    onPositionUpdate: setRenderCapybaraPos,
    onFrameChange: setCurrentCapybaraFrame,
  });

  const {
    localPlayer,
    localTable,
    restart,
    checkCappyReachedEdge,
    handlePlayerMove,
  } = useGameLogic({
    width,
    height,
    initialTable,
    player,
    capybara,
  });

  const handleRestartGame = () => {
    restart();
    setRenderPos({ x: player.x, y: player.y });
    setCurrentFrame(allPlayerImages[0].front[0]);
    setMoveNumbers(0);
  };

  const checkGame = () => {
    const result = checkCappyReachedEdge();

    if (result.success) {
      const animatePath = async (path: { x: number; y: number }[]) => {
        let startX = Math.round(renderCapybaraPos.x);
        let startY = Math.round(renderCapybaraPos.y);

        for (const step of path) {
          const endX = step.x;
          const endY = step.y;
          const dx = endX - startX;
          const dy = endY - startY;
          await capybaraAnimator.animate({
            from: { x: startX, y: startY },
            direction: { dx, dy },
          });
          startX = endX;
          startY = endY;
        }

        setIsFinished(true);
        setShowResolved(true);
      };

      animatePath(result.path);
    } else {
      setShowResolved(true);
    }
  };

  useEffect(() => {
    async function onKey(e: KeyboardEvent) {
      if (isMoving) return;
      const key = e.key.toLowerCase();
      let dx = 0,
        dy = 0;
      if (key === "w" || key === "arrowup") dy = -1;
      else if (key === "s" || key === "arrowdown") dy = 1;
      else if (key === "a" || key === "arrowleft") dx = -1;
      else if (key === "d" || key === "arrowright") dx = 1;
      else return;

      const moved = handlePlayerMove(dx, dy);

      if (moved) {
        setIsMoving(true);
        setMoveNumbers((prev) => prev + 1);
        await playerAnimator.animate({
          from: { x: renderPos.x, y: renderPos.y },
          direction: { dx, dy },
        });
        setIsMoving(false);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    localPlayer,
    localTable,
    playerAnimator,
    isMoving,
    handlePlayerMove,
    renderPos,
  ]);

  return (
    <div className="flex flex-col items-center justify-center p-4 w-164 bg-gray-400">
      <h2 className="font-bold text-2xl text-white mb-4">
        {title && `${title} - `} Tura: {moveNumbers}
      </h2>
      <div
        className="grid"
        style={{
          position: "relative",
          width: width * cellSize,
          border: "2px solid #444",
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
                style={{ width: cellSize, height: cellSize, display: "block" }}
              />
            </div>
          );
        })}

        <Entity
          currentFrame={currentFrame}
          renderPos={renderPos}
          cellSize={cellSize}
          title="player"
        />
        <Entity
          currentFrame={currentCapybaraFrame}
          renderPos={renderCapybaraPos}
          cellSize={cellSize}
          title="capybara"
        />

        {showResolved && (
          <InformationWindow
            message={
              isFinished
                ? "Gratulacje! Kapibara dotarła do krawędzi mapy!"
                : "Kapibara nie może dotrzeć do krawędzi mapy. Spróbuj ponownie!"
            }
            onClose={
              isFinished
                ? () => {
                    onResolved();
                    setShowResolved(false);
                  }
                : () => {
                    setShowResolved(false);
                  }
            }
          />
        )}
      </div>
      <div className="mt-4 flex items-end justify-start w-full gap-x-4">
        <TouchableController />
      </div>
      <div className="mt-4 flex items-end justify-end w-full gap-x-4">
        <Button
          theme="violet"
          type="button"
          onClick={() => handleRestartGame()}
        >
          Zresetuj
        </Button>
        <Button theme="green" type="button" onClick={() => checkGame()}>
          Sprawdź
        </Button>
      </div>
    </div>
  );
}
