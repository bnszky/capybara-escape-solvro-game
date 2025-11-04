import type Controller from "./controller";

export default class KeyboardController implements Controller {
  private handler: (e: KeyboardEvent) => void;
  private lastMove: { dx: number; dy: number } | null = null;

  private keys: Record<string, { dx: number; dy: number }>;
  constructor(keys: Record<string, { dx: number; dy: number }>) {
    this.keys = keys;
    this.handler = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (this.keys[key]) {
        this.lastMove = this.keys[key];
      }
    };
  }

  on() {
    window.addEventListener("keydown", this.handler);
  }

  off() {
    window.removeEventListener("keydown", this.handler);
    this.lastMove = null;
  }

  listen() {
    const move = this.lastMove;
    this.lastMove = null; // consume it
    return move;
  }
}
