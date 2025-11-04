import {
  ArrowBigDown,
  ArrowBigLeft,
  ArrowBigRight,
  ArrowBigUp,
} from "lucide-react";

function KeyboardButton({
  icon,
  position,
  keyName,
}: {
  icon: React.ReactNode;
  position: { x: number; y: number };
  keyName: string;
}) {
  const sendKey = (key: string) => {
    try {
      // create and dispatch a synthetic keydown so existing keyboard handlers run
      const ev = new KeyboardEvent("keydown", { key, bubbles: true });
      window.dispatchEvent(ev);
    } catch {
      // fallback: nothing — synthetic events can be restricted in some environments
    }
  };

  return (
    <button
      aria-label={`press ${keyName}`}
      onClick={() => sendKey(keyName)}
      onTouchStart={() => sendKey(keyName)}
      className={`rounded-md p-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer bg-amber-400 hover:bg-amber-600 absolute`}
      style={{ left: position.x, top: position.y }}
    >
      {icon}
    </button>
  );
}

export default function TouchableController() {
  return (
    <div className="relative h-4 m-4">
      <KeyboardButton
        icon={<ArrowBigUp />}
        position={{ x: 50, y: 0 }}
        keyName="ArrowUp"
      />
      <KeyboardButton
        icon={<ArrowBigLeft />}
        position={{ x: 0, y: 50 }}
        keyName="ArrowLeft"
      />
      <KeyboardButton
        icon={<ArrowBigDown />}
        position={{ x: 50, y: 50 }}
        keyName="ArrowDown"
      />
      <KeyboardButton
        icon={<ArrowBigRight />}
        position={{ x: 100, y: 50 }}
        keyName="ArrowRight"
      />
    </div>
  );
}
