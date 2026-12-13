function VirtualCursor({ x, y, visible, pinching }) {
  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        left: x,
        top: y,
        width: pinching ? 18 : 26,
        height: pinching ? 18 : 26,
        marginLeft: pinching ? -9 : -13,
        marginTop: pinching ? -9 : -13,
        borderRadius: '50%',
        background: pinching ? '#ef4444' : 'rgba(34, 211, 238, 0.5)',
        border: '2px solid #22d3ee',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  );
}

export default VirtualCursor;