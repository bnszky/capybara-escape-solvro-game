export default interface Controller {
  on: () => void;
  off: () => void;
  listen: () => { dx: number; dy: number } | null;
}
