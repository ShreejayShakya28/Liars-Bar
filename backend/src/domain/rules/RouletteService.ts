import type { RouletteState, RouletteResult } from "shared";
import { ROULETTE_CONFIG } from "shared";

export class RouletteService {
  createState(): RouletteState {
    return {
      bulletIndex: Math.floor(Math.random() * ROULETTE_CONFIG.CHAMBER_COUNT),
      currentIndex: 0,
      chamberCount: ROULETTE_CONFIG.CHAMBER_COUNT,
    };
  }

  pullTrigger(state: RouletteState): {
    result: RouletteResult;
    newState: RouletteState;
  } {
    const hit = state.currentIndex === state.bulletIndex;
    const result: RouletteResult = hit ? "SHOT" : "SAFE";

    const newState: RouletteState = {
      ...state,
      currentIndex: hit ? state.currentIndex : state.currentIndex + 1,
    };

    return { result, newState };
  }
}
