import type { Key } from "./Keyboard";
import type { Tile } from "./Tile";

// KEEP IN SYNC!!
export type ModifierType = Tile | Tile[][] | Key | Key[][];
type DeepPartial<T> = T extends object ? {
    [P in keyof T]?: DeepPartial<T[P]>;
} : T;
export type Operation = "add" | "subtract" | "multiply" | "divide" | "replace";
export type Comparator = ">" | ">=" | "<" | "<=" | "==" | "!=";

export interface Effect {
  property: DeepPartial<ModifierType>,
  operation: Operation,
  factor: number | DeepPartial<ModifierType>
}

export class Modifier {
  name: string;
  type: ModifierType;
  effect: Effect;
  
  constructor(name: string, type: ModifierType, effect: Effect) {
    this.name = name;
    this.type = type;
    this.effect = effect;
  }

  applyEffect(obj: ModifierType): ModifierType {
    const result = structuredClone(obj);

    this.applyDeepEffect(
      result,
      this.effect.property,
      this.effect.operation,
      this.effect.factor
    );

    return result;
  }

  private applyOperation(
    current: number,
    operation: Operation,
    factor: number
  ): number {
    switch (operation) {
      case "add": return current + factor;
      case "subtract": return current - factor;
      case "multiply": return current * factor;
      case "divide": return current / factor;
      case "replace": return factor;
    }
  }

  private applyDeepEffect(
    target: any,
    property: any,
    operation: Operation,
    factor: any
  ): void {
    if (Array.isArray(target)) {
      for (const item of target) {
        this.applyDeepEffect(item, property, operation, factor);
      }
      return;
    }

    if (typeof property !== "object" || property === null) return;

    for (const key of Object.keys(property)) {
      const propValue = property[key];
      const targetValue = target[key];
      const factorValue =
        typeof factor === "object" && factor !== null ? factor[key] : factor;

      if (
        typeof propValue !== "object" &&
        typeof targetValue === "number" &&
        typeof factorValue === "number"
      ) {
        target[key] = this.applyOperation(targetValue, operation, factorValue);
      } else {
        this.applyDeepEffect(
          targetValue,
          propValue,
          operation,
          factorValue
        );
      }
    }
  }
}