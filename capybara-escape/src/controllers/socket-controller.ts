import type Controller from "./controller";
import socket from "../socket";

export default class SocketController implements Controller {
  private socketId: string;
  private lastMove: { dx: number; dy: number } | null = null;

  constructor(socketId: string) {
    this.socketId = socketId;
  }

  on() {
    socket.on("playerMoved", (data: any) => {
      if (data.playerId === this.socketId) {
        this.lastMove = data.move;
      }
    });
  }

  off() {
    socket.off("playerMoved");
    this.lastMove = null;
  }

  listen() {
    const move = this.lastMove;
    this.lastMove = null;
    return move;
  }
}
