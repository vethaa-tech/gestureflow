import { useCallback, useEffect, useRef, useState } from 'react';
// Custom hook: starts the webcam, runs MediaPipe Hands, and reports landmarks.
// onResults is called for every video frame with the 21 landmarks (or null if no hand).
export default function useHandTracking(onResults) {
  const videoRef = useRef(null);
  const cameraRef = useRef(null);
  const handsRef = useRef(null);
  const callbackRef = useRef(onResults);

  const [running, setRunning] = useState(false);
  const [handDetected, setHandDetected] = useState(false);
  const [error, setError] = useState('');

  // Always keep the latest callback without restarting the camera
  useEffect(() => {
    callbackRef.current = onResults;
  }, [onResults]);

  const stop = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
    if (handsRef.current) {
      handsRef.current.close();
      handsRef.current = null;
    }
    const video = videoRef.current;
    if (video && video.srcObject) {
      video.srcObject.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    }
    setRunning(false);
    setHandDetected(false);
  }, []);

  const start = useCallback(async () => {
    setError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Camera is not supported in this browser.');
      return;
    }

    try {
      // Ask for camera permission first so we can show a clear error
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();

      const hands = new window.Hands({
        locateFile: (file) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.6,
      });
      hands.onResults((results) => {
        const landmarks =
          results.multiHandLandmarks && results.multiHandLandmarks.length > 0
            ? results.multiHandLandmarks[0]
            : null;
        setHandDetected(Boolean(landmarks));
        callbackRef.current(landmarks);
      });
      handsRef.current = hands;

      const camera = new window.Camera(video, {
        onFrame: async () => {
          if (handsRef.current) {
            await handsRef.current.send({ image: video });
          }
        },
        width: 640,
        height: 480,
      });
      cameraRef.current = camera;
      await camera.start();
      setRunning(true);
    } catch (err) {
      if (err.name === 'NotAllowedError') {
        setError('Camera permission denied. Allow camera access and try again.');
      } else if (err.name === 'NotFoundError') {
        setError('No camera found on this device.');
      } else {
        setError(`Could not start camera: ${err.message}`);
      }
      stop();
    }
  }, [stop]);

  // Clean up when the component is removed
  useEffect(() => stop, [stop]);

  return { videoRef, running, handDetected, error, start, stop };
}