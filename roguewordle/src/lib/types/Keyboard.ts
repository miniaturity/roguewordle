import { TileColors, type TileColor } from "./Tile";
import { type CustomProperties } from "./CustomProperties";

export interface Key {
  key: string,
  color: TileColor | "na";
  customColor?: string;
  modifier?: CustomProperties
}

export class Keyboard {
  protected keyboard: Key[][] = [
      [
        { key: "q", color: "na" },
        { key: "w", color: "na" },
        { key: "e", color: "na" },
        { key: "r", color: "na" },
        { key: "t", color: "na" },
        { key: "y", color: "na" },
        { key: "u", color: "na" },
        { key: "i", color: "na" },
        { key: "o", color: "na" },
        { key: "p", color: "na" }
      ],
      [
        { key: "a", color: "na" },
        { key: "s", color: "na" },
        { key: "d", color: "na" },
        { key: "f", color: "na" },
        { key: "g", color: "na" },
        { key: "h", color: "na" },
        { key: "j", color: "na" },
        { key: "k", color: "na" },
        { key: "l", color: "na" }
      ],
      [
        { key: "del", color: "na" },
        { key: "z", color: "na" },
        { key: "x", color: "na" },
        { key: "key", color: "na" },
        { key: "v", color: "na" },
        { key: "b", color: "na" },
        { key: "n", color: "na" },
        { key: "m", color: "na" },
        { key: "go", color: "na" }
      ]
  ];

  setKeyColor(key: string, color: TileColor | string) {
    if (color === TileColors.gray || color === TileColors.green || color === TileColors.yellow || color === "na")
      this.keyboard.map(row => row.map(k => k.key === key ? { ...k, color: color } : k ));
    else {
      this.keyboard.map(row => row.map(k => k.key === key ? { ...k, customColor: color } : k ));      
    }
  }

  setKeyChar(key: string, char: string) {
    this.keyboard.map(row => row.map(k => k.key === key ? { ...k, char: char } : k ));
  }



  getKeyboard(): Key[][] { return this.keyboard; }

}