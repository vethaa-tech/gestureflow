import { useCallback, useEffect, useRef, useState } from 'react';
import useHandTracking from '../hooks/useHandTracking';
import { detectGesture, smooth } from '../utils/gestures';
import { createSession, endSession, recordGesture, getSettings } from '../services/api';
import WebcamPreview from '../components/WebcamPreview';
import GestureStatus from '../components/GestureStatus';
import VirtualCursor from '../components/VirtualCursor';

const CLICK_COOLDOWN = 600; // ms between two clicks
const HOLD_MS = 500; // pinch held longer than this = drag
const BOX_SIZE = 90;

function VirtualMouse() {
  const [gesture, setGesture] = useState('none');
  const [cursor, setCursor] = useState({ x: 0, y: 0, visible: false, pinching: false });
  const [counts, setCounts] = useState({ clicks: 0, scrolls: 0, drags: 0 });
  const [demoClicks, setDemoClicks] = useState(0);
  const [boxPos, setBoxPos] = useState({ x: 20, y: 20 });
  const [apiError, setApiError] = useState('');

  const sessionIdRef = useRef(null);
  const countsRef = useRef({ click: 0, scroll: 0, drag: 0 });
  const usageRef = useRef({ move: 0, click: 0, scroll: 0, drag: 0, pause: 0 });
  const settingsRef = useRef({ cursorSensitivity: 5, gestureSensitivity: 5 });

  const prevCursorRef = useRef(null);
  const lastGestureRef = useRef('none');
  const pinchDownRef = useRef(false);
  const pinchStartRef = useRef(0);
  const pinchPosRef = useRef({ x: 0, y: 0 });
  const lastClickRef = useRef(0);
  const draggingRef = useRef(false);
  const lastScrollYRef = useRef(null);

  const scrollAreaRef = useRef(null);
  const dragAreaRef = useRef(null);
  const dragBoxRef = useRef(null);

  // Load saved sensitivity settings from the backend
  useEffect(() => {
    getSettings()
      .then((data) => {
        settingsRef.current = {
          cursorSensitivity: data.cursorSensitivity,
          gestureSensitivity: data.gestureSensitivity,
        };
      })
      .catch(() => {});
  }, []);

  const syncCounts = () => {
    const c = countsRef.current;
    setCounts({ clicks: c.click, scrolls: c.scroll, drags: c.drag });
  };

  // Save one activity to MongoDB (does not block the UI)
  const logActivity = (gestureType, action) => {
    if (!sessionIdRef.current) return;
    recordGesture({ sessionId: sessionIdRef.current, gestureType, action }).catch((err) =>
      setApiError(err.message)
    );
  };

  const finishSession = useCallback(() => {
    const id = sessionIdRef.current;
    if (!id) return;
    sessionIdRef.current = null;
    endSession(id, {
      clickCount: countsRef.current.click,
      scrollCount: countsRef.current.scroll,
      dragCount: countsRef.current.drag,
      gestureUsage: usageRef.current,
    }).catch((err) => setApiError(err.message));
  }, []);

  const doClick = (x, y) => {
    const now = Date.now();
    if (now - lastClickRef.current < CLICK_COOLDOWN) return;
    lastClickRef.current = now;
    const el = document.elementFromPoint(x, y);
    if (el) el.click();
    countsRef.current.click += 1;
    usageRef.current.click += 1;
    syncCounts();
    logActivity('click', 'Left click');
  };

  const insideBox = (x, y) => {
    const box = dragBoxRef.current;
    if (!box) return false;
    const r = box.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  const moveBox = (x, y) => {
    const area = dragAreaRef.current;
    if (!area) return;
    const r = area.getBoundingClientRect();
    const nx = Math.min(Math.max(x - r.left - BOX_SIZE / 2, 0), r.width - BOX_SIZE);
    const ny = Math.min(Math.max(y - r.top - BOX_SIZE / 2, 0), r.height - BOX_SIZE);
    setBoxPos({ x: nx, y: ny });
  };

  const handleResults = (lm) => {
    // No hand in the frame
    if (!lm) {
      setCursor((c) => ({ ...c, visible: false, pinching: false }));
      setGesture('none');
      lastGestureRef.current = 'none';
      pinchDownRef.current = false;
      draggingRef.current = false;
      lastScrollYRef.current = null;
      return;
    }

    const s = settingsRef.current;
    const g = detectGesture(lm, (0.30 + s.gestureSensitivity * 0.02) / 10);
    const now = Date.now();

    // Count gesture usage when the gesture changes
    if (g !== lastGestureRef.current) {
      if (g === 'move') usageRef.current.move += 1;
      if (g === 'fist') usageRef.current.pause += 1;
      if (g === 'scroll') {
        usageRef.current.scroll += 1;
        countsRef.current.scroll += 1;
        syncCounts();
        logActivity('scroll', 'Scroll started');
      }
      lastGestureRef.current = g;
    }
    setGesture(g);

    // Cursor movement (index fingertip, mirrored like a mirror image)
    if (g === 'move' || g === 'pinch') {
      const factor = 0.7 + s.cursorSensitivity * 0.1;
      const rawX = Math.min(Math.max(0.5 + (1 - lm[8].x - 0.5) * factor, 0), 1);
      const rawY = Math.min(Math.max(0.5 + (lm[8].y - 0.5) * factor, 0), 1);
      const target = { x: rawX * window.innerWidth, y: rawY * window.innerHeight };
      const smoothed = smooth(prevCursorRef.current, target, 0.3);
      prevCursorRef.current = smoothed;
      setCursor({ x: smoothed.x, y: smoothed.y, visible: true, pinching: g === 'pinch' });
      if (draggingRef.current) moveBox(smoothed.x, smoothed.y);
    } else {
      setCursor((c) => ({ ...c, pinching: false }));
    }

    // Scrolling (two fingers): scroll the practice list
    if (g === 'scroll') {
      const y = lm[8].y;
      if (lastScrollYRef.current !== null && scrollAreaRef.current) {
        const delta = y - lastScrollYRef.current;
        if (Math.abs(delta) > 0.002) {
  const area = scrollAreaRef.current;
  const p = prevCursorRef.current;
  if (p && area.contains(document.elementFromPoint(p.x, p.y))) {
    area.scrollTop += delta * 1200;
  } else {
    window.scrollBy(0, delta * 2000);
  }
}
      }
      lastScrollYRef.current = y;
    } else {
      lastScrollYRef.current = null;
    }

    // Pinch = click (short) or drag (hold)
    const pos = prevCursorRef.current || { x: 0, y: 0 };
    if (g === 'pinch') {
      if (!pinchDownRef.current) {
        pinchDownRef.current = true;
        pinchStartRef.current = now;
        pinchPosRef.current = { x: pos.x, y: pos.y };
        draggingRef.current = false;
      } else if (!draggingRef.current && now - pinchStartRef.current >= HOLD_MS) {
        if (insideBox(pinchPosRef.current.x, pinchPosRef.current.y)) {
          draggingRef.current = true;
        }
      }
    } else if (pinchDownRef.current) {
      pinchDownRef.current = false;
      if (draggingRef.current) {
        draggingRef.current = false;
        countsRef.current.drag += 1;
        usageRef.current.drag += 1;
        syncCounts();
        logActivity('drag', 'Drag and drop');
      } else if (now - pinchStartRef.current < HOLD_MS) {
        doClick(pinchPosRef.current.x, pinchPosRef.current.y);
      }
    }
    // Fist = pause: nothing else happens
  };

  const { videoRef, running, handDetected, error, start, stop } = useHandTracking(handleResults);

  // Start a session when the camera turns on, end it when the camera turns off
  useEffect(() => {
    if (running && !sessionIdRef.current) {
      countsRef.current = { click: 0, scroll: 0, drag: 0 };
      usageRef.current = { move: 0, click: 0, scroll: 0, drag: 0, pause: 0 };
      syncCounts();
      createSession()
        .then((session) => {
          sessionIdRef.current = session._id;
        })
        .catch((err) => setApiError(err.message));
    }
    if (!running) {
      finishSession();
      setCursor((c) => ({ ...c, visible: false }));
      setGesture('none');
    }
  }, [running, finishSession]);

  // End the session if the user leaves this page
  useEffect(() => finishSession, [finishSession]);

  return (
    <div>
      <h2 className="page-title">Virtual Mouse</h2>
      {apiError && <div className="error">{apiError}</div>}

      <WebcamPreview
        videoRef={videoRef}
        running={running}
        error={error}
        onStart={start}
        onStop={stop}
      />
      <GestureStatus gesture={gesture} handDetected={handDetected} running={running} />

      <div className="cards">
        <div className="card">
          <div className="label">Clicks (this session)</div>
          <div className="value">{counts.clicks}</div>
        </div>
        <div className="card">
          <div className="label">Scrolls</div>
          <div className="value">{counts.scrolls}</div>
        </div>
        <div className="card">
          <div className="label">Drags</div>
          <div className="value">{counts.drags}</div>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ marginBottom: 12 }}>Practice: Click</h3>
        <button className="btn" onClick={() => setDemoClicks((n) => n + 1)}>
          Click me with a pinch
        </button>
        <span style={{ marginLeft: 14 }}>Button clicked: {demoClicks} times</span>
      </div>

      <div className="panel">
        <h3 style={{ marginBottom: 12 }}>Practice: Scroll (two fingers up)</h3>
        <div
          ref={scrollAreaRef}
          style={{
            height: 160,
            overflowY: 'auto',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: 10,
          }}
        >
          {Array.from({ length: 30 }, (_, i) => (
            <p key={i} className="muted" style={{ padding: '6px 0' }}>
              Scroll item {i + 1}
            </p>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3 style={{ marginBottom: 12 }}>Practice: Drag (pinch and hold on the box)</h3>
        <div
          ref={dragAreaRef}
          style={{
            position: 'relative',
            height: 220,
            border: '1px dashed var(--border)',
            borderRadius: 8,
          }}
        >
          <div
            ref={dragBoxRef}
            style={{
              position: 'absolute',
              left: boxPos.x,
              top: boxPos.y,
              width: BOX_SIZE,
              height: BOX_SIZE,
              background: 'var(--accent)',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            Drag me
          </div>
        </div>
      </div>

      <VirtualCursor x={cursor.x} y={cursor.y} visible={cursor.visible} pinching={cursor.pinching} />
    </div>
  );
}

export default VirtualMouse;