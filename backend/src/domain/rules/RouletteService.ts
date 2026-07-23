import type { RouletteState, RouletteResult } from "shared";
import { ROULETTE_CONFIG } from "shared";

export class RouletteService {
  createState(): RouletteState {
    return { segments: ROULETTE_CONFIG.SEGMENT_COUNT };
  }

  pullTrigger(state: RouletteState): {
    result: RouletteResult;
    newState: RouletteState;
    landingIndex: number;
  } {
    const landingIndex = Math.floor(Math.random() * state.segments);
    const result: RouletteResult = landingIndex === 0 ? "SHOT" : "SAFE";

    return { result, newState: { ...state }, landingIndex };
  }
}
