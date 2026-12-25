# /// script
# requires-python = "==3.10.*"
# dependencies = [
#   "ffmpeg-python==0.2.0",
#   "imageio==2.34.2",
#   "imageio-ffmpeg==0.5.1",
#   "numpy==1.26.4",
#   "onnxruntime==1.18.0",
#   "opencv-python-headless==4.10.0.84",
#   "pykalman==0.9.7",
#   "pyyaml==6.0.1",
#   "rich==13.7.1",
#   "scipy==1.13.1",
#   "torch==2.3.0",
#   "tyro==0.8.5",
# ]
# ///
"""Runs LivePortrait's inference.py with a face detector NGG may use.

Called by tools/liveportrait.mjs, from inside the LivePortrait checkout.

LivePortrait finds the face with InsightFace, whose models are licensed for
non-commercial research only; its LICENSE says to replace them for commercial
work. This module takes the place of LivePortrait's InsightFace wrapper before
anything imports it, and answers the same calls with OpenCV's YuNet (MIT). The
InsightFace models are never downloaded.

The swap is small because the detector only has to find the face. LivePortrait's
own landmark model then works out the exact points.
"""

import runpy
import sys
import types

import cv2
import numpy as np
import torch

DETECTOR = "pretrained_weights/yunet/face_detection_yunet_2023mar.onnx"
LANDMARKS = "pretrained_weights/liveportrait/landmark.onnx"

# YuNet is trained on faces up to about 300 px, so big pictures are shrunk.
DETECT_SIZE = 640

# Where LivePortrait reads the eyes and mouth in a 106-point face layout.
LEFT_EYE = [33, 35, 40, 39]
RIGHT_EYE = [87, 89, 94, 93]


class Face(dict):
    @property
    def landmark_2d_106(self):
        return self["landmarks"]


class YuNetFaces:
    """Stands in for LivePortrait's FaceAnalysisDIY."""

    def __init__(self, **_):
        # Importable only once inference.py has put LivePortrait on the path.
        from src.utils.human_landmark_runner import LandmarkRunner

        self.detector = cv2.FaceDetectorYN.create(DETECTOR, "", (320, 320), 0.6)
        self.landmarks = LandmarkRunner(ckpt_path=LANDMARKS, onnx_provider="cpu")

    def prepare(self, **_):
        pass

    def warmup(self):
        pass

    def get(self, img_bgr, direction="large-small", **_):
        if direction != "large-small":
            raise NotImplementedError("Only the largest face can be animated.")
        height, width = img_bgr.shape[:2]
        scale = min(1, DETECT_SIZE / max(height, width))
        small = cv2.resize(img_bgr, None, fx=scale, fy=scale)
        self.detector.setInputSize((small.shape[1], small.shape[0]))
        _, found = self.detector.detect(small)
        if found is None:
            return []
        img_rgb = np.ascontiguousarray(img_bgr[..., ::-1])
        found = sorted(found, key=lambda f: f[2] * f[3], reverse=True)
        return [self.refine(img_rgb, f[:14] / scale) for f in found]

    def refine(self, img_rgb, found):
        x, y, w, h = found[:4]
        eye_l, eye_r, _, mouth_l, mouth_r = found[4:].reshape(5, 2)

        # A rough face in the 106-point layout: real eyes and mouth, and the
        # corners of the box, from the brows down, for its extent.
        top = y + h * 0.2
        corners = [(x, top), (x + w, top), (x + w, y + h), (x, y + h)]
        points = np.resize(np.array(corners, dtype=np.float32), (106, 2))
        points[LEFT_EYE], points[RIGHT_EYE] = eye_l, eye_r
        points[52], points[61] = mouth_l, mouth_r

        # The second pass starts from a well-framed face, so it settles.
        for _ in range(2):
            points = self.landmarks.run(img_rgb, points)
        return Face(bbox=np.array([x, y, x + w, y + h]), landmarks=points)


replacement = types.ModuleType("src.utils.face_analysis_diy")
replacement.FaceAnalysisDIY = YuNetFaces
sys.modules["src.utils.face_analysis_diy"] = replacement

if not (torch.cuda.is_available() or torch.backends.mps.is_available()):
    print("No GPU found. Running on the CPU, which is slow.")
    sys.argv += ["--flag-force-cpu", "--no-flag-use-half-precision"]

sys.path.insert(0, ".")
sys.argv[0] = "inference.py"
runpy.run_path("inference.py", run_name="__main__")
