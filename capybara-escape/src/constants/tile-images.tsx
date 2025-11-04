import TileType from "./tile-types";
import crate from "../assets/crate.png";
import ground from "../assets/ground.png";
import wall from "../assets/wall.png";

export const tileImages = {
  [TileType.GROUND]: ground,
  [TileType.WALL]: wall,
  [TileType.CRATE]: crate,
};
