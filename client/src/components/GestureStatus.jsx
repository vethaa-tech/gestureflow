const labels = {
  move: 'Move (index finger)',
  pinch: 'Pinch (click / drag)',
  scroll: 'Scroll (two fingers)',
  fist: 'Fist (paused)',
  none: 'No gesture',
};

function GestureStatus({ gesture, handDetected, running }) {
  return (
    <div className="status-row">
      <span className={`badge ${running ? 'ok' : 'bad'}`}>
        Camera: {running ? 'On' : 'Off'}
      </span>
      <span className={`badge ${handDetected ? 'ok' : 'bad'}`}>
        Hand: {handDetected ? 'Detected' : 'Not detected'}
      </span>
      <span className="badge">Gesture: {labels[gesture] || labels.none}</span>
    </div>
  );
}

export default GestureStatus;