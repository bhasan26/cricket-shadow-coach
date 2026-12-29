import { useEffect, useRef, useState } from 'react';
import { createPoseDetector } from '../poseUtils';

/**
 * Attaches the MediaPipe pose detector to the live video element, keeps the
 * overlay canvas sized to the video stream, and surfaces load/runtime errors.
 */
export default function usePoseTracking(videoRef, canvasRef, cameraReady, retryToken, {
  streamKey = '',
  onResults,
  onRuntimeError,
  onReady,
} = {}) {
  const poseDetectorRef = useRef(null);
  const onResultsRef = useRef(onResults);
  const onRuntimeErrorRef = useRef(onRuntimeError);
  const onReadyRef = useRef(onReady);
  const sessionKey = cameraReady ? `${streamKey}:${retryToken}` : null;
  const [status, setStatus] = useState({ key: null, ready: false, error: '' });

  useEffect(() => {
    onResultsRef.current = onResults;
    onRuntimeErrorRef.current = onRuntimeError;
    onReadyRef.current = onReady;
  });

  useEffect(() => {
    if (!cameraReady || !videoRef.current) return;
    let mounted = true;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const syncSize = () => {
      if (canvas && video.videoWidth) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
    };
    syncSize();
    video.addEventListener('resize', syncSize);

    const detector = createPoseDetector(
      video,
      (lm, wl) => onResultsRef.current?.(lm, wl),
      {
        onError: (error) => {
          if (!mounted) return;
          setStatus({
            key: sessionKey,
            ready: false,
            error: 'Movement tracking stopped. Retry tracking before recording another attempt.',
          });
          onRuntimeErrorRef.current?.(error);
        },
      }
    );
    poseDetectorRef.current = detector;
    detector.start()
      .then(() => {
        if (!mounted) return;
        setStatus({ key: sessionKey, ready: true, error: '' });
        onReadyRef.current?.();
      })
      .catch((error) => {
        if (!mounted) return;
        setStatus({
          key: sessionKey,
          ready: false,
          error: error.message || 'Movement tracking could not load. Please retry.',
        });
      });

    return () => {
      mounted = false;
      video.removeEventListener('resize', syncSize);
      detector.destroy();
    };
  }, [videoRef, canvasRef, cameraReady, retryToken, sessionKey]);

  const current = sessionKey !== null && status.key === sessionKey;
  return {
    poseReady: current && status.ready,
    poseError: current ? status.error : '',
    clearPoseError: () => setStatus((prev) => ({ ...prev, error: '' })),
  };
}
