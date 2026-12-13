// MediaPipe hand landmark indexes
const THUMB_TIP = 4;
const INDEX_TIP = 8;
const INDEX_PIP = 6;
const MIDDLE_TIP = 12;
const MIDDLE_PIP = 10;
const RING_TIP = 16;
const RING_PIP = 14;
const PINKY_TIP = 20;
const PINKY_PIP = 18;
const WRIST = 0;
const MIDDLE_MCP = 9;

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// A finger is "up" when its tip is higher (smaller y) than its middle joint
const isUp = (lm, tip, pip) => lm[tip].y < lm[pip].y;

// Decide which gesture the hand is making.
// pinchThreshold: smaller = pinch must be tighter (depends on gesture sensitivity)
export function detectGesture(lm, pinchThreshold = 0.05) {
  const handSize = distance(lm[WRIST], lm[MIDDLE_MCP]) || 1;
  const pinchDistance = distance(lm[THUMB_TIP], lm[INDEX_TIP]) / handSize;

  const indexUp = isUp(lm, INDEX_TIP, INDEX_PIP);
  const middleUp = isUp(lm, MIDDLE_TIP, MIDDLE_PIP);
  const ringUp = isUp(lm, RING_TIP, RING_PIP);
  const pinkyUp = isUp(lm, PINKY_TIP, PINKY_PIP);

  // Pinch: thumb and index close together
  if (pinchDistance < pinchThreshold * 10) return 'pinch';

  // Fist: all four fingers folded
  if (!indexUp && !middleUp && !ringUp && !pinkyUp) return 'fist';

  // Scroll: index and middle up, ring and pinky folded
  if (indexUp && middleUp && !ringUp && !pinkyUp) return 'scroll';

  // Move: only index finger up
  if (indexUp && !middleUp && !ringUp && !pinkyUp) return 'move';

  return 'none';
}

// Smooth the cursor so it does not shake (exponential moving average)
export function smooth(previous, next, factor = 0.3) {
  if (!previous) return next;
  return {
    x: previous.x + (next.x - previous.x) * factor,
    y: previous.y + (next.y - previous.y) * factor,
  };
}