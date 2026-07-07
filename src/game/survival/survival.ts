export interface SurvivalState {
  health: number;
  hunger: number;
  dayTime: number;
  elapsed: number;
}

export const DAY_LENGTH_SECONDS = 240;

export function createSurvivalState(): SurvivalState {
  return {
    health: 100,
    hunger: 100,
    dayTime: 0.24,
    elapsed: 0,
  };
}

export function tickSurvival(state: SurvivalState, deltaSeconds: number, moving: boolean): SurvivalState {
  const hungerDrain = moving ? 0.6 : 0.28;
  const hunger = Math.max(0, state.hunger - hungerDrain * deltaSeconds);
  const starving = hunger <= 0;
  const recovering = hunger > 65 && state.health < 100;
  const health = Math.max(
    0,
    Math.min(
      100,
      state.health +
        (recovering ? 0.45 * deltaSeconds : 0) -
        (starving ? 1.5 * deltaSeconds : 0),
    ),
  );
  const elapsed = state.elapsed + deltaSeconds;

  return {
    health,
    hunger,
    elapsed,
    dayTime: (state.dayTime + deltaSeconds / DAY_LENGTH_SECONDS) % 1,
  };
}

export function applyDamage(state: SurvivalState, amount: number): SurvivalState {
  return {
    ...state,
    health: Math.max(0, state.health - amount),
  };
}
