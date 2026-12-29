import os
import threading

import cv2
from scipy.interpolate import PchipInterpolator
from ultralytics import YOLO

# COCO class ID for "sports ball" (class 0 in COCO is "person").
DEFAULT_BALL_CLASS_IDS = (32,)
DEFAULT_CONF_THRESHOLD = 0.4


def _parse_class_ids(raw: str | None) -> tuple[int, ...]:
    if not raw:
        return DEFAULT_BALL_CLASS_IDS
    ids = tuple(int(part.strip()) for part in raw.split(",") if part.strip())
    return ids or DEFAULT_BALL_CLASS_IDS


class CricketBiomechanicalAnalyzer:
    def __init__(
        self,
        yolo_model_path: str = "yolov8n.pt",
        ball_class_ids: tuple[int, ...] = DEFAULT_BALL_CLASS_IDS,
        conf_threshold: float = DEFAULT_CONF_THRESHOLD,
    ):
        # Initialize ball tracking YOLO network. For custom single-class ball
        # models where ball is class 0, pass ball_class_ids=(0,) or set
        # BALL_CLASS_IDS=0.
        self.ball_detector = YOLO(yolo_model_path)
        self.ball_class_ids = tuple(ball_class_ids)
        self.conf_threshold = conf_threshold

    def track_ball_trajectory_pchip(self, video_path: str) -> list:
        """
        Run YOLO object detection to locate the ball, applying PCHIP
        interpolation strictly between the first and last detected frames.
        """
        if not os.path.exists(video_path):
            raise FileNotFoundError(f"Video file not found: {video_path}")

        cap = cv2.VideoCapture(video_path)
        frame_idx = 0
        raw_detections = []

        try:
            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break

                # Run YOLO ball object detection and pick the highest-confidence match.
                results = self.ball_detector(frame, verbose=False)
                best_conf = self.conf_threshold
                best_center = None

                for box in results[0].boxes:
                    cls_id = int(box.cls.item())
                    conf = float(box.conf.item())
                    if cls_id in self.ball_class_ids and conf > best_conf:
                        xyxy = box.xyxy.cpu().numpy()[0]
                        center_x = float((xyxy[0] + xyxy[2]) / 2.0)
                        center_y = float((xyxy[1] + xyxy[3]) / 2.0)
                        best_conf = conf
                        best_center = (center_x, center_y)

                if best_center is not None:
                    raw_detections.append((frame_idx, best_center[0], best_center[1]))
                else:
                    raw_detections.append((frame_idx, None, None))

                frame_idx += 1
        finally:
            cap.release()

        # Isolate valid frames and interpolate missing values only inside the
        # observed span — never extrapolate blindly beyond first/last detection.
        detected_frames = [f for f, x, y in raw_detections if x is not None]
        detected_x = [x for f, x, y in raw_detections if x is not None]
        detected_y = [y for f, x, y in raw_detections if x is not None]

        if len(detected_frames) > 5:
            first_frame, last_frame = detected_frames[0], detected_frames[-1]
            pchip_x = PchipInterpolator(detected_frames, detected_x, extrapolate=False)
            pchip_y = PchipInterpolator(detected_frames, detected_y, extrapolate=False)

            trajectory = []
            for f in range(frame_idx):
                if first_frame <= f <= last_frame:
                    trajectory.append((int(f), float(pchip_x(f)), float(pchip_y(f))))
                else:
                    trajectory.append((int(f), None, None))
            return trajectory

        return [(f, x, y) for f, x, y in raw_detections]


_analyzer = None
_analyzer_lock = threading.Lock()


def get_analyzer() -> CricketBiomechanicalAnalyzer:
    """Return a lazily initialized, process-wide analyzer instance."""
    global _analyzer
    if _analyzer is None:
        with _analyzer_lock:
            if _analyzer is None:
                model_path = os.environ.get("BALL_YOLO_MODEL_PATH", "yolov8n.pt").strip() or "yolov8n.pt"
                class_ids = _parse_class_ids(os.environ.get("BALL_CLASS_IDS"))
                _analyzer = CricketBiomechanicalAnalyzer(
                    yolo_model_path=model_path,
                    ball_class_ids=class_ids,
                )
    return _analyzer

