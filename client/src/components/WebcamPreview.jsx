function WebcamPreview({ videoRef, running, error, onStart, onStop }) {
  return (
    <div className="panel">
      <h3 style={{ marginBottom: 12 }}>Webcam</h3>
      {error && <div className="error">{error}</div>}
      <video
        ref={videoRef}
        playsInline
        muted
        style={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 10,
          background: '#000',
          transform: 'scaleX(-1)',
          display: 'block',
          marginBottom: 12,
        }}
      />
      {!running ? (
        <button className="btn" onClick={onStart}>
          Start Camera
        </button>
      ) : (
        <button className="btn danger" onClick={onStop}>
          Stop Camera
        </button>
      )}
    </div>
  );
}

export default WebcamPreview;