import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./Home";
import Game from "./Game";
import GameTest from "./game_test";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game/:room" element={<Game />} />
        <Route path="/demo/game" element={<GameTest />} />
      </Routes>
    </Router>
  );
}

export default App;
