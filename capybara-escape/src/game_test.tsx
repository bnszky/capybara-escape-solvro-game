import type Player from "./constants/player";
import Tilemap from "./components/tilemap";
import { useState } from "react";
import InformationWindow from "./components/information-window";
import { useNavigate } from "react-router-dom";

function GameTest() {
  const [round, setRound] = useState(1);
  const navigate = useNavigate();
  const [isFinished, setIsFinished] = useState(false);

  const firstMap: number[][] = [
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
  ];

  const player = { x: 5, y: 4, id: "player1", name: "John" };
  const capybara = { x: 6, y: 6, id: "capybara1", name: "Cappy" };

  const secondMap: number[][] = [
    [1, 1, 1, 0, 1],
    [1, 0, 1, 0, 1],
    [1, 0, 0, 2, 0],
    [1, 0, 1, 0, 1],
    [1, 1, 1, 1, 1],
  ];

  const player2 = { x: 1, y: 1, id: "player2", name: "Alice" };
  const capybara2 = { x: 3, y: 3, id: "capybara2", name: "Cappy" };

  const thirdMap: number[][] = [
    [1, 1, 1, 1, 1, 1],
    [1, 2, 1, 0, 1, 1],
    [1, 0, 2, 0, 0, 0],
    [1, 0, 0, 2, 2, 1],
    [1, 0, 0, 0, 2, 1],
    [1, 2, 1, 1, 1, 1],
  ];

  const player3 = { x: 1, y: 2, id: "player3", name: "Bob" };
  const capybara3 = { x: 2, y: 3, id: "capybara3", name: "Cappy" };

  const fourthMap: number[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 0, 0, 0, 0, 2, 0, 0, 0, 1],
    [1, 0, 2, 2, 0, 0, 1, 1, 1, 1, 1],
    [1, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0],
    [1, 0, 2, 2, 2, 2, 1, 1, 1, 1, 1],
    [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ];

  const player4 = { x: 1, y: 2, id: "player3", name: "Bob" };
  const capybara4 = { x: 2, y: 1, id: "capybara3", name: "Cappy" };

  return (
    <div className="bg-gray-900 h-screen overflow-hidden flex items-center justify-center">
      {round === 1 ? (
        <Tilemap
          key="first-round"
          width={10}
          height={10}
          cellSize={48}
          initialTable={firstMap}
          player={player}
          capybara={capybara}
          onResolved={() => setRound(2)}
          title="Etap 1"
        />
      ) : round === 2 ? (
        <Tilemap
          key="second-round"
          width={5}
          height={5}
          cellSize={48}
          initialTable={secondMap}
          player={player2}
          capybara={capybara2}
          onResolved={() => setRound(3)}
          title="Etap 2"
        />
      ) : round === 3 ? (
        <Tilemap
          key="third-round"
          width={6}
          height={6}
          cellSize={72}
          initialTable={thirdMap}
          player={player3}
          capybara={capybara3}
          onResolved={() => setRound(4)}
          title="Etap 3"
        />
      ) : round === 4 ? (
        <Tilemap
          key="fourth-round"
          width={11}
          height={7}
          cellSize={48}
          initialTable={fourthMap}
          player={player4}
          capybara={capybara4}
          onResolved={() => setIsFinished(true)}
          title="Etap 4"
        />
      ) : null}
      {isFinished && (
        <InformationWindow
          message="Gratulacje! Ukończyłeś wszystkie etapy gry!"
          onClose={() => navigate("/")}
        />
      )}
    </div>
  );
}

export default GameTest;
