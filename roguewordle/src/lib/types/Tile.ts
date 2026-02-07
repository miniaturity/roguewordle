import { type CustomProperties, type CustomPropertyNames, type CustomPropertyType } from "./CustomProperties";

export const TileColors = {
  gray: 'gray',
  yellow: 'yellow',
  green: 'green',
} as const;

export type TileColor = typeof TileColors[keyof typeof TileColors];

export class Tile {
  color: TileColor
  protected customColor?: string
  customClass?: string
  customProperties: CustomProperties
  readonly char: string

  constructor(
    char: string,
    color: TileColor) {
    this.char = char;
    this.color = color;
    this.customProperties = {} as CustomProperties;
  }

  setCustomColor(hex: string) {
    const regex = /^#([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$/;

    if (regex.test(hex)) { 
      this.customColor = hex; 
    } else {
      throw new Error("setCustomColor: Invalid Hex Code");
    }
  }

  addCustomProperty(name: CustomPropertyNames, type: CustomPropertyType) {
    this.customProperties[name] = type;
  }
}