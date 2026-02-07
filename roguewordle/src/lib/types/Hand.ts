import type { EffectSystem, RuntimeEffect, TimedEffect } from "./EffectEngine";

export class Hand {
  cards: Card[] = [];

  constructor(cards?: Card[]) {
    if (cards) this.cards = [...cards];
  }

  
}

export class Card {
  effects: RuntimeEffect[];
  timedEffects: TimedEffect[];
  consumed: boolean;

  constructor(
    public readonly name: string,
    public readonly desc: string,
    public image: string,
    public styleClass?: string,
    effects?: RuntimeEffect[], 
    timedEffects?: TimedEffect[]
  ) {
    this.effects = effects || [];
    this.timedEffects = timedEffects || [];
    this.consumed = false;
  }

  apply(f: EffectSystem) {
    f.add(this.effects);
    f.addTimed(this.timedEffects);
  }

  consume(f: EffectSystem) {
    this.apply(f);
    this.consumed = true;
  }

  consumeNoApply() { this.consumed = true; }
}