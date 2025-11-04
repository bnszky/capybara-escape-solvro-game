import { useNavigate } from "react-router-dom";
// import socket from "./socket";
import Button from "./components/button";
// import { useState } from "react";

function Home() {
  const navigate = useNavigate();

  // const [gameCode, setGameCode] = useState("");

  const handleCreateGame = (e: React.FormEvent<HTMLFormElement>) => {
    // e.preventDefault();
    // const form = e.currentTarget;
    // const formData = new FormData(form);
    // const players = formData.get("players") || 1;

    // socket.emit("createGame", { players }, (ack: any) => {
    //   console.log("server ack:", ack);
    //   if (ack.success) {
    //     navigate(`/game/${ack.roomCode}`);
    //   }
    // });

    navigate(`/demo/game`);
  };

  // const joinRoom = (code: string) => {
  //   console.log("Joining room with code:", code);
  //   socket.emit("joinGame", { roomCode: code }, (ack: any) => {
  //     console.log("joinRoom ack:", ack);
  //     if (ack.success) {
  //       navigate(`/game/${code}`);
  //     } else {
  //       alert(ack.message);
  //     }
  //   });
  // };

  return (
    <div className="bg-gray-900 h-screen overflow-hidden">
      <div className="relative isolate px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
        >
          <div
            style={{
              clipPath:
                "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
            }}
            className="relative left-[calc(50%-11rem)] aspect-1155/678 w-144.5 -translate-x-1/2 rotate-30 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-288.75"
          ></div>
        </div>
        <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
          <div className="text-center">
            <h1 className="text-5xl font-semibold tracking-tight text-balance text-white sm:text-7xl">
              Capybara Escape
            </h1>
            <p className="mt-8 text-lg font-medium text-pretty text-gray-400 sm:text-xl/8">
              Wybierz tryb gry i stwórz pokój, aby rozpocząć przygodę z
              kapibarą! (Aktualnie dostępny jest tylko tryb jednoosobowy w
              wersji demo)
            </p>
            <form onSubmit={handleCreateGame}>
              <div className="mt-10 flex sm:flex-row flex-col items-center justify-center gap-x-8 gap-y-8">
                <div className="w-2/3 sm:w-1/3">
                  <label
                    htmlFor="players"
                    className="block font-medium text-white"
                  >
                    Players
                  </label>
                  <select
                    id="players"
                    name="players"
                    className="mt-2 block w-full rounded-md border border-gray-700 bg-gray-800 p-2 text-white"
                  >
                    <option value="1">1 Player</option>
                  </select>
                </div>
                <div className="w-2/3 sm:w-1/3">
                  <fieldset>
                    <legend className="font-medium text-white my-2">
                      Game Mode
                    </legend>
                    <p className="text-white text-xs text-start">
                      *Private - only people with link can join
                    </p>
                    <p className="text-white text-xs text-start">
                      **Public - anyone can join
                    </p>
                    <div className="mt-4 space-y-4">
                      <div className="flex items-center gap-x-3">
                        <input
                          id="gamemode-private"
                          type="radio"
                          name="game-mode"
                          value="private"
                          defaultChecked
                          className="relative size-4 appearance-none rounded-full border border-white/10 bg-white/5 before:absolute before:inset-1 before:rounded-full before:bg-white not-checked:before:hidden checked:border-indigo-500 checked:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:border-white/5 disabled:bg-white/10 disabled:before:bg-white/20 forced-colors:appearance-auto forced-colors:before:hidden"
                        />
                        <label
                          htmlFor="gamemode-private"
                          className="block text-sm/6 font-medium text-white"
                        >
                          Private
                        </label>
                      </div>
                      <div className="flex items-center gap-x-3">
                        <input
                          id="gamemode-public"
                          type="radio"
                          name="game-mode"
                          value="public"
                          disabled
                          className="relative size-4 appearance-none rounded-full border border-white/10 bg-white/5 before:absolute before:inset-1 before:rounded-full before:bg-white not-checked:before:hidden checked:border-indigo-500 checked:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:border-white/5 disabled:bg-white/10 disabled:before:bg-white/20 forced-colors:appearance-auto forced-colors:before:hidden"
                        />
                        <label
                          htmlFor="gamemode-public"
                          className="block text-sm/6 font-medium text-white"
                        >
                          Public
                        </label>
                      </div>
                    </div>
                  </fieldset>
                </div>
              </div>
              <div className="mt-8 flex justify-center space-x-6">
                <Button theme="violet" type="submit">
                  Create Game
                </Button>
                <Button
                  theme="green"
                  type="button"
                  disabled
                  /*onClick={() => joinRoom(gameCode)}*/
                >
                  Join
                </Button>
                <input
                  type="text"
                  disabled
                  placeholder="Enter Game Code"
                  className="rounded-md px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 bg-gray-800 text-white border border-gray-700"
                  onChange={(e) => setGameCode(e.target.value)}
                />
              </div>
            </form>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
        >
          <div
            style={{
              clipPath:
                "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
            }}
            className="relative left-[calc(50%+3rem)] aspect-1155/678 w-144.5 -translate-x-1/2 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-288.75"
          ></div>
        </div>
      </div>
    </div>
  );
}

export default Home;
