import { useEffect, useRef, useState } from 'react';

/**
 * Manages the webcam MediaStream lifecycle for a given facingMode and retry token.
 */
export default function useCameraStream(videoRef, facingMode, retryToken, { onCameraError } = {}) {
  const streamRef = useRef(null);
  const onCameraErrorRef = useRef(onCameraError);
  const sessionKey = `${facingMode}:${retryToken}`;
  const [status, setStatus] = useState({ key: null, ready: false, error: false });

  useEffect(() => {
    onCameraErrorRef.current = onCameraError;
  });

  useEffect(() => {
    let mounted = true;
    const startCamera = async () => {
      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: { ideal: facingMode } },
          audio: false,
        });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            if (mounted) setStatus({ key: sessionKey, ready: true, error: false });
          };
        }
      } catch {
        if (mounted) {
          setStatus({ key: sessionKey, ready: false, error: true });
          onCameraErrorRef.current?.();
        }
      }
    };
    startCamera();
    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [videoRef, facingMode, retryToken, sessionKey]);

  const current = status.key === sessionKey;
  return {
    cameraReady: current && status.ready,
    cameraError: current && status.error,
    streamKey: sessionKey,
  };
}
