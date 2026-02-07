export type DeepPartial<T> = T extends object ? {
    [P in keyof T]?: DeepPartial<T[P]>;
} : T;
export type NumericDeepPartial<T> = {
  [K in keyof T]?: T[K] extends number
    ? number
    : T[K] extends Array<infer U>
      ? NumericDeepPartial<U>
      : NumericDeepPartial<T[K]>;
};

export type Operation = "add" | "subtract" | "multiply" | "divide" | "replace";
export type Comparator = ">" | ">=" | "<" | "<=" | "==" | "!=";

export interface Condition {
  comparator: Comparator;
  value: number;
}

export interface Effect<T> {
  property: NumericDeepPartial<T>;
  operation: Operation;
  factor: number | NumericDeepPartial<T>;
  conditions?: Condition[];
}



export interface RuntimeEffect {
  readonly id: string;
  apply(): void;
}

export class TypedEffect<T> implements RuntimeEffect {
  constructor(
    public readonly id: string,
    private target: T,
    private applier: Modifier<T>
  ) {}

  apply(): void {
    const result = this.applier.apply(this.target);
    Object.assign(this.target as any, result);
  }

  getName(): string {
    return this.applier.name;
  }
}


export class Modifier<T> {
  name: string;
  effect: Effect<T>;
  
  constructor(name: string, effect: Effect<T>) {
    this.name = name;
    this.effect = effect;
  }

  apply(target: T): T {
    const result = structuredClone(target);

    this.applyEffectEngine(
      result,
      this.effect.property,
      this.effect,
      this.effect.factor
    );

    return result;
  }

  applyEffectEngine<T>(
    target: T,
    property: NumericDeepPartial<T>,
    effect: Effect<T>,
    factor: number | NumericDeepPartial<T>
  ): void {
    if (Array.isArray(target)) {
      for (const item of target) {
        this.applyEffectEngine(
          item as any,
          property as any,
          effect,
          factor as any
        );
      }
      return;
    }

    if (typeof property !== "object" || property === null) return;

    for (const key of Object.keys(property) as (keyof T)[]) {
      const propNode = property[key];
      const targetValue = (target as any)[key];
      const factorValue =
        typeof factor === "object" && factor !== null
          ? (factor as any)[key]
          : factor;

      if (
        typeof targetValue === "number" &&
        typeof factorValue === "number"
      ) {
        if (this.evaluateConditions(targetValue, effect.conditions)) {
          (target as any)[key] = this.applyOperation(
            targetValue,
            effect.operation,
            factorValue
          );
        }
      } else {
        this.applyEffectEngine(
          targetValue,
          propNode as any,
          effect,
          factorValue as any
        );
      }
    }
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

  private evaluateCondition(
    current: number,
    condition: Condition
  ): boolean {
    switch (condition.comparator) {
      case ">":  return current > condition.value;
      case ">=": return current >= condition.value;
      case "<":  return current < condition.value;
      case "<=": return current <= condition.value;
      case "==": return current === condition.value;
      case "!=": return current !== condition.value;
    }
  }

  private evaluateConditions(
    current: number,
    conditions?: Condition[]
  ): boolean {
    if (!conditions || conditions.length === 0) return true;
    return conditions.every(c => this.evaluateCondition(current, c));
  }

}

export interface TimedEffect {
  readonly id: string;

  duration: number;
  interval: number;
  elapsed: number;

  tick(): void;
  isExpired(): boolean;
}

// Making some bs 🚀🚀🚀🚀🚀✅✅✅✅✅✅ Yup
export abstract class BaseTimedEffect<T> implements TimedEffect {
  elapsed = 0;

  constructor(
    public readonly id: string,
    protected target: T,
    public duration: number,
    public interval: number
  ) {}

  tick(): void {
    if (this.elapsed % this.interval === 0) {
      this.apply(this.target);
    }
    this.elapsed++;
  }

  isExpired(): boolean {
    return this.elapsed >= this.duration;
  }

  protected abstract apply(target: T): void;
}

export class TimedTypedEffect<T> extends BaseTimedEffect<T> {
  private applier: Modifier<T>;

  constructor(
    id: string,
    target: T,
    effect: Effect<T>,
    duration: number,
    interval: number,
    name: string
  ) {
    super(id, target, duration, interval);
    this.applier = new Modifier(name, effect);
  }

  protected apply(target: T): void {
    const result = this.applier.apply(target);
    Object.assign(target as any, result);
  }
}

export class EffectSystem {
  private timedEffects: TimedEffect[] = [];
  private pending: RuntimeEffect[] = [];

  addTimed(effects: TimedEffect[]) {
    this.timedEffects.push(...effects);
  }

  add(effects: RuntimeEffect[]) {
    this.pending.push(...effects);
  }

  remove(id: string) {
    this.pending = this.pending.filter(e => e.id !== id);
    this.timedEffects = this.timedEffects.filter(e => e.id !== id);
  }

  tick(): void {
    for (const effect of this.pending) {
      effect.apply();
    }
    this.pending = [];

    for (const effect of this.timedEffects) {
      effect.tick();
    }

    this.timedEffects = this.timedEffects.filter(e => !e.isExpired());
  }
}