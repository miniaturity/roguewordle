import { Tile } from "./Tile";

export const WORD_LENGTH = 5;

export class Game {
  history: string[] = [];
  protected board: Tile[][] = [[], [], [], [], [], []];
  input: string = "";
  correctWord: string = "";

  points: number = 0;

  tileCount: { gray: number, yellow: number, green: number } = {
    gray: 0,
    yellow: 0,
    green: 0
  }
  
  appendInput(char: string): void {
    if (this.input.length !== WORD_LENGTH - 1)
      this.input += char;
  }
  
  appendHistory(word: string): void {
    if (word.length > WORD_LENGTH) return;
    this.history.push(word);
  }

  appendBoard(word: string): void {
    this.board.shift();
    this.board.push()
    this.appendHistory(word);
  }

  wordToTiles(word: string): Tile[] {
    if (word.length > WORD_LENGTH) return [];
    const track: { [key: string]: number } = {};
    const tiles: Tile[] = [];

    for (let i = 0; i < this.correctWord.length; i++) {
      track[this.correctWord[i]] = (track[this.correctWord[i]] || 0) + 1;
    }

    for (let i = 0; i < word.length; i++) {
      if (word[i] === this.correctWord[i]) {
        tiles.push(new Tile(word[i], "green"));
        track[word[i]]--;
      } else {
        tiles.push(new Tile(word[i], "gray"));
      }
    }

    for (let i = 0; i < word.length; i++) {
      if (tiles[i].color === "gray") {
        if (track[word[i]] && track[word[i]] > 0) {
          tiles[i].color = "yellow";
          track[word[i]]--;
        }
      }
    }

    let greenCount = 0, yellowCount = 0, grayCount = 0;

    tiles.forEach(tile => {
      const tileColor = tile.color;

      switch (tileColor) {
        case "green":
          greenCount++;
          break;
        case "gray":
          grayCount++;
          break;          
        default:
          yellowCount++;
          break;
      }
          
    })

    return tiles;
  }

  normalizeWord(word: string): string { 
    return word.toUpperCase().trim();
  }

  getBoard() { return this.board; }
}