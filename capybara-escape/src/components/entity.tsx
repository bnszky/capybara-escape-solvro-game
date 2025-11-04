export default function Entity({
  currentFrame,
  renderPos,
  cellSize,
  title = "None",
}: {
  currentFrame: string;
  renderPos: { x: number; y: number };
  cellSize: number;
  title?: string;
}) {
  return (
    <img
      src={currentFrame}
      alt={title}
      style={{
        position: "absolute",
        left: renderPos.x * cellSize + cellSize / 2,
        top: renderPos.y * cellSize + cellSize / 2,
        transform: "translate(-50%, -50%)",
        width: cellSize * 0.9,
        height: cellSize * 0.9,
        zIndex: 20,
        pointerEvents: "none",
      }}
    />
  );
}
