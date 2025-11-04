import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import Tilemap from "./components/tilemap";
import type Player from "./constants/player";
import socket from "./socket";
import { useNavigate } from "react-router-dom";
import Button from "./components/button";
import KeyboardController from "./controllers/keyboard-controller";
import SocketController from "./controllers/socket-controller";
import type Controller from "./controllers/controller";
import TilemapExtended from "./components/tilemap-extended";

function Game() {
  const navigate = useNavigate();
  const { room } = useParams<{ room: string }>();
  const [players, setPlayers] = useState<{ id: string; name?: string }[]>([]);
  const [expectedNumberOfPlayers, setExpectedNumberOfPlayers] = useState(10);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playerControllers, setPlayerControllers] = useState<Controller[]>([]);
  const playersRef = useRef(players);
  const [playersGameData, setPlayersGameData] = useState<Player[]>([]);
  const [capybaraPosition, setCapybaraPosition] = useState<{
    x: number;
    y: number;
  }>({ x: 0, y: 0 });
  const [map, setMap] = useState<number[][]>([]);
  const [width, setWidth] = useState(10);
  const [height, setHeight] = useState(10);
  const [cellSize, setCellSize] = useState(48);

  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  // const controller1 = new KeyboardController({
  //   w: { dx: 0, dy: -1 },
  //   s: { dx: 0, dy: 1 },
  //   a: { dx: -1, dy: 0 },
  //   d: { dx: 1, dy: 0 },
  // });

  // const controller2 = new KeyboardController({
  //   arrowup: { dx: 0, dy: -1 },
  //   arrowdown: { dx: 0, dy: 1 },
  //   arrowleft: { dx: -1, dy: 0 },
  //   arrowright: { dx: 1, dy: 0 },
  // });

  const onKeySendMove = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    let move: { dx: number; dy: number } | null = null;

    if (key === "w" || key === "arrowup") move = { dx: 0, dy: -1 };
    else if (key === "s" || key === "arrowdown") move = { dx: 0, dy: 1 };
    else if (key === "a" || key === "arrowleft") move = { dx: -1, dy: 0 };
    else if (key === "d" || key === "arrowright") move = { dx: 1, dy: 0 };
    else move = null;

    if (move) {
      socket.emit("playerMove", { move }, (ack: any) => {
        if (!ack.success) {
          console.error("Move not accepted:", ack.message);
        }
      });
    }
  };

  const startGame = () => {
    setIsLoading(true);
    window.addEventListener("keydown", onKeySendMove);
    const currentPlayers = playersRef.current;
    console.log(currentPlayers);

    if (!currentPlayers || currentPlayers.length < 2) {
      console.warn("Not enough players to start the game");
      setIsLoading(false);
      return;
    }

    setPlayerControllers(
      playersGameData.map((player) => new SocketController(player.id))
    );
    setIsPlaying(true);
    console.log("Starting game...");
    setIsLoading(false);
  };

  useEffect(() => {
    if (!room) return;

    socket.on("gameStarted", (ack: any) => {
      console.log("Game started event received");

      console.log("Game data:", ack);

      setMap(ack.table);
      setPlayersGameData(ack.players);
      setCapybaraPosition(ack.capybaraPosition);
      setWidth(ack.width);
      setHeight(ack.height);
      setCellSize(ack.cellSize);

      startGame();
    });

    const onPlayersUpdate = (payload: any) => {
      console.log("Received players update:", payload);
      if (
        !payload.success ||
        !payload.players ||
        payload.players.length === 0
      ) {
        console.error("Room closed:", payload);
        navigate("/");
        return;
      }
      setPlayers(payload.players);
      setExpectedNumberOfPlayers(payload.expectedNumberOfPlayers);
      console.log(socket.id);
    };

    socket.on("playersUpdate", onPlayersUpdate);

    socket.emit("joinGame", { roomCode: room }, (ack: any) => {
      if (!ack.success && ack.message.startsWith("Room does not")) {
        console.error("Room does not exist");
        navigate("/");
      }
    });

    return () => {
      socket.off("playersUpdate", onPlayersUpdate);
      socket.off("gameStarted", () => {
        console.log("Game started event received");
        startGame();
      });
    };
  }, [room]);

  const handleStartGame = () => {
    socket.emit("startGame", { roomCode: room }, (ack: any) => {
      setIsLoading(true);

      if (!ack.success) {
        alert("Failed to start game: " + ack.message);
        setIsLoading(false);
      }
    });
  };

  return (
    <div className="bg-gray-900 h-screen overflow-hidden">
      {!isPlaying ? (
        <div className="relative isolate px-6 pt-14 lg:px-8">
          <div className="mx-auto max-w-2xl py-32">
            <div className="text-center">
              <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-7xl">
                Game Room
              </h1>

              <h6 className="mt-4 text-sm text-gray-300">Room: {room}</h6>

              <p className="mt-8 text-lg font-medium text-gray-400 sm:text-xl/8">
                Your capybara escape game is starting...
              </p>

              <div className="mt-8">
                <h4 className="text-white font-medium">
                  Joined players ({players.length}/{expectedNumberOfPlayers})
                </h4>
                <ul className="mt-2 text-left text-gray-200">
                  {players.map((p) => (
                    <li key={p.id} className="py-1">
                      {p.name ?? p.id} {p.id === socket.id ? "(You)" : ""}
                    </li>
                  ))}
                  {players.length === 0 && (
                    <li className="text-gray-400">No players yet</li>
                  )}
                </ul>
              </div>

              <Button
                theme="green"
                type="button"
                disabled={players.length < expectedNumberOfPlayers || isLoading}
                onClick={handleStartGame}
              >
                Start Game
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <TilemapExtended
          width={width}
          height={height}
          cellSize={cellSize}
          initialTable={map}
          numberOfPlayers={playersGameData.length}
          players={playersGameData}
          playerControllers={playerControllers}
          playerId={socket.id}
        />
      )}
    </div>
  );
}

export default Game;
