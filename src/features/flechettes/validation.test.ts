import { describe, expect, it } from "vitest";
import { dartsInput, newGameInput } from "./validation";

describe("newGameInput", () => {
  it("accepte une partie classique", () => {
    const parsed = newGameInput.parse({
      players: [" Alice ", "Bob"],
      startScore: "501",
      doubleOut: true,
    });
    expect(parsed).toEqual({ players: ["Alice", "Bob"], startScore: 501, doubleOut: true });
  });

  it("refuse un joueur sans nom", () => {
    expect(
      newGameInput.safeParse({ players: ["  "], startScore: 301, doubleOut: true }).success,
    ).toBe(false);
  });

  it("refuse plus de 8 joueurs", () => {
    const players = Array.from({ length: 9 }, (_, i) => `J${i}`);
    expect(newGameInput.safeParse({ players, startScore: 301, doubleOut: true }).success).toBe(
      false,
    );
  });
});

describe("dartsInput", () => {
  it("refuse un triple bull ou un secteur inexistant", () => {
    expect(dartsInput.safeParse([{ segment: 25, multiplier: 3 }]).success).toBe(false);
    expect(dartsInput.safeParse([{ segment: 21, multiplier: 1 }]).success).toBe(false);
    expect(dartsInput.safeParse([{ segment: 20, multiplier: 3 }]).success).toBe(true);
  });
});
