export const HEART_GOAL = 6;
export function collectHeart(current: number) {
  return Math.min(HEART_GOAL, current + 1);
}
export function hasWon(hearts: number) {
  return hearts >= HEART_GOAL;
}
export function yesScale(escapes: number) {
  return 1 + Math.min(escapes, 8) * 0.055;
}
export function escapeDuration() {
  return 3;
}
