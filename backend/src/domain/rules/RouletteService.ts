import type { RouletteState, RouletteResult } from "shared";
import { ROULETTE_CONFIG } from "shared";

export class RouletteService {
  createState(): RouletteState {
    return {
      segments: ROULETTE_CONFIG.SEGMENT_COUNT,
      deathSegments: 1,
    };
  }

  pullTrigger(state: RouletteState): {
    result: RouletteResult;
    newState: RouletteState;
    landingIndex: number;
  } {
    const landingIndex = Math.floor(Math.random() * state.segments);
    const hit = landingIndex < state.deathSegments;
    const result: RouletteResult = hit ? "SHOT" : "SAFE";

    const newState: RouletteState = {
      ...state,
      deathSegments: hit ? state.deathSegments : state.deathSegments + 1,
    };

    return { result, newState, landingIndex };
  }
}
