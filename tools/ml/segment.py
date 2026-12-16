"""
Subject masks with SAM 2 (Segment Anything Model 2), for 2.5D parallax on
stills and for isolating a subject in footage.

Run through `npm run cutout` (tools/cutout.mjs) or `npm run track`
(tools/track.mjs), which call this script inside the .cache/ml/sam2
environment. Inference is local; the checkpoints are Meta's official SAM 2.1
releases (huggingface.co/facebook, Apache-2.0), loaded through Hugging Face
transformers.

Prompts are what SAM needs to know which object you mean, in pixels of the
source image or frame:
  --point x,y      a point on the subject (repeat for more)
  --neg x,y        a point that is NOT the subject (repeat for more)
  --box x1,y1,x2,y2  a box around the subject
A box plus one point is the most reliable combination for a person.

cutout <image> --out <dir>
  subject.png  the source with everything but the subject transparent,
               at full size, so it sits exactly over the plate
  plate.png    the source with the subject painted out (OpenCV inpainting),
               to sit behind subject.png. Inpainting fills a few dozen pixels
               convincingly, enough for a parallax move; it does not
               reconstruct a large hidden area, so keep the move small.
  mask.png     the matte, white = subject
  preview.jpg  the matte over the image with the prompts marked, for checking
  cutout.json  sizes, prompts, score, the subject's bounding box

track --frames <dir of 000001.png...> --rgba <dir> [--masks <dir>] [prompts on the first frame]
  Writes each frame as RGBA with the subject's matte as alpha (and, with
  --masks, the matte alone as grayscale). The alpha is merged here rather than
  in ffmpeg because the ffmpeg Remotion ships has no alphamerge filter.
  SAM 2 runs in streaming mode, one frame at a time, so memory use does not
  grow with clip length.
"""

from __future__ import annotations

import argparse
import glob
import json
import os
import sys
import time

import numpy as np
from PIL import Image, ImageDraw

MODELS = {
    "tiny": "facebook/sam2.1-hiera-tiny",
    "small": "facebook/sam2.1-hiera-small",
    "base-plus": "facebook/sam2.1-hiera-base-plus",
    "large": "facebook/sam2.1-hiera-large",
}


def parse_xy(s: str, n: int) -> list[float]:
    vals = [float(v) for v in s.split(",")]
    if len(vals) != n:
        raise argparse.ArgumentTypeError(f"expected {n} comma-separated numbers, got {s!r}")
    return vals


def add_prompt_args(p: argparse.ArgumentParser) -> None:
    p.add_argument("--point", action="append", default=[], type=lambda s: parse_xy(s, 2))
    p.add_argument("--neg", action="append", default=[], type=lambda s: parse_xy(s, 2))
    p.add_argument("--box", default=None, type=lambda s: parse_xy(s, 4))
    p.add_argument("--model", default=None, choices=list(MODELS))
    p.add_argument("--device", default="auto", choices=["auto", "cpu", "cuda"])


def pick_device(name: str) -> str:
    import torch

    if name == "auto":
        return "cuda" if torch.cuda.is_available() else "cpu"
    return name


def prompts(args) -> tuple[list | None, list | None, list | None]:
    """Prompt lists in the nesting transformers expects: [image][object][point]."""
    pts = [*args.point, *args.neg]
    labels = [1] * len(args.point) + [0] * len(args.neg)
    if not pts and not args.box:
        sys.exit("Give SAM at least one --point or a --box on the subject.")
    points = [[pts]] if pts else None
    point_labels = [[labels]] if pts else None
    boxes = [[args.box]] if args.box else None
    return points, point_labels, boxes


# ---------------------------------------------------------------------------
# Mask clean-up
# ---------------------------------------------------------------------------


def clean_mask(mask: np.ndarray, keep_points: list[list[float]], min_area_frac: float = 0.002) -> np.ndarray:
    """
    Keeps the connected regions that hold a positive point (or, with none, the
    largest region) and fills holes smaller than a fraction of the image.
    SAM's raw mask often carries specks elsewhere in the frame that would show
    up as floating fragments once the subject moves against the plate.
    """
    import cv2

    m = (mask > 0).astype(np.uint8)
    h, w = m.shape
    n, labels, stats, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    if n <= 1:
        return m
    keep = set()
    for x, y in keep_points:
        xi, yi = int(round(x)), int(round(y))
        if 0 <= xi < w and 0 <= yi < h and labels[yi, xi] > 0:
            keep.add(labels[yi, xi])
    if not keep:
        keep = {1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))}
    # Large separate regions (a second figure the prompts cover, say) stay too.
    min_area = min_area_frac * h * w
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] >= 20 * min_area:
            keep.add(i)
    m = np.isin(labels, list(keep)).astype(np.uint8)

    inv = 1 - m
    n, labels, stats, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
    for i in range(1, n):
        x, y, bw, bh, area = stats[i]
        touches_edge = x == 0 or y == 0 or x + bw >= w or y + bh >= h
        if not touches_edge and area < min_area:
            m[labels == i] = 1
    return m


def match_grain(plate: np.ndarray, source: np.ndarray, hole: np.ndarray) -> np.ndarray:
    """
    Inpainting returns a smooth fill, which reads as a soft patch on a grainy
    archive photo the moment parallax uncovers it. Measures the grain in a ring
    around the hole and adds matching noise inside it. The noise is seeded, so
    re-running the tool on the same input gives the same plate.
    """
    import cv2

    src = source.astype(np.float32)
    grain = src - cv2.GaussianBlur(src, (0, 0), 1.5)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))
    ring = (cv2.dilate(hole, k) > 0) & (hole == 0)
    if ring.sum() < 50:
        return plate
    sigma = float(grain[ring].std())
    rng = np.random.default_rng(0)
    noise = rng.normal(0.0, sigma, hole.shape).astype(np.float32)
    # Film grain has some size; a slight blur keeps it from looking digital.
    noise = cv2.GaussianBlur(noise, (0, 0), 0.6) * 1.6
    soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 2.0)[:, :, None]
    out = plate.astype(np.float32) + noise[:, :, None] * soft
    return np.clip(out, 0, 255).astype(np.uint8)


def feathered_alpha(mask: np.ndarray, feather_px: float) -> np.ndarray:
    import cv2

    a = mask.astype(np.float32)
    if feather_px > 0:
        k = int(max(3, round(feather_px * 3)) | 1)
        a = cv2.GaussianBlur(a, (k, k), feather_px)
    return (np.clip(a, 0, 1) * 255).astype(np.uint8)


# ---------------------------------------------------------------------------
# cutout
# ---------------------------------------------------------------------------


def cmd_cutout(args) -> None:
    import cv2
    import torch
    from transformers import Sam2Model, Sam2Processor

    device = pick_device(args.device)
    model_key = args.model or "large"
    os.makedirs(args.out, exist_ok=True)

    image = Image.open(args.image).convert("RGB")
    w, h = image.size
    points, point_labels, boxes = prompts(args)

    t0 = time.time()
    print(f"Loading {MODELS[model_key]} on {device}...")
    model = Sam2Model.from_pretrained(MODELS[model_key]).to(device).eval()
    processor = Sam2Processor.from_pretrained(MODELS[model_key])

    inputs = processor(
        images=image,
        input_points=points,
        input_labels=point_labels,
        input_boxes=boxes,
        return_tensors="pt",
    ).to(device)
    # One point is ambiguous (a shirt, the person, the group): ask for three
    # candidate masks and keep the one SAM scores highest. With a box or
    # several points the prompt is specific enough for a single mask.
    multimask = boxes is None and len(args.point) + len(args.neg) == 1
    with torch.inference_mode():
        outputs = model(**inputs, multimask_output=multimask)
    masks = processor.post_process_masks(outputs.pred_masks.cpu(), inputs["original_sizes"])[0][0]
    scores = outputs.iou_scores[0, 0].float().cpu().numpy()
    best = int(np.argmax(scores))
    raw = masks[best].numpy().astype(np.uint8)
    print(f"  mask in {time.time() - t0:.1f}s, SAM's own quality estimate {scores[best]:.2f}")

    mask = clean_mask(raw, args.point)
    alpha = feathered_alpha(mask, args.feather)

    rgb = np.array(image)
    Image.fromarray(np.dstack([rgb, alpha])).save(os.path.join(args.out, "subject.png"), optimize=True)
    Image.fromarray(mask * 255).save(os.path.join(args.out, "mask.png"), optimize=True)

    # Plate: paint the subject out, growing the hole first so the subject's
    # edge pixels (and any halo) do not survive into the fill.
    grow = max(3, int(round(args.plate_grow * max(w, h))))
    hole = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1)))
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    plate = cv2.inpaint(bgr, hole * 255, max(3, grow), cv2.INPAINT_TELEA)
    plate = match_grain(plate, bgr, hole)
    cv2.imwrite(os.path.join(args.out, "plate.png"), plate)

    ys, xs = np.nonzero(mask)
    bbox = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None

    preview = image.copy()
    tint = Image.new("RGB", image.size, (255, 64, 32))
    preview = Image.composite(Image.blend(preview, tint, 0.45), preview, Image.fromarray(mask * 255))
    draw = ImageDraw.Draw(preview)
    r = max(4, round(max(w, h) / 160))
    for x, y in args.point:
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(40, 220, 90), outline=(0, 0, 0), width=2)
    for x, y in args.neg:
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(230, 40, 40), outline=(0, 0, 0), width=2)
    if args.box:
        draw.rectangle(args.box, outline=(40, 160, 255), width=max(2, r // 2))
    preview.save(os.path.join(args.out, "preview.jpg"), quality=88)

    meta = {
        "version": 1,
        "source": args.source or args.image,
        "width": w,
        "height": h,
        "model": MODELS[model_key],
        "score": round(float(scores[best]), 3),
        "prompts": {"point": args.point, "neg": args.neg, "box": args.box},
        "bbox": bbox,
        "coverage": round(float(mask.mean()), 4),
        "plateGrowPx": grow,
    }
    with open(os.path.join(args.out, "cutout.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(f"Wrote subject.png, plate.png, mask.png, preview.jpg and cutout.json to {args.out}")
    print(f"  subject covers {meta['coverage']:.1%} of the frame, bbox {bbox}")
    if scores[best] < 0.7:
        print("  ! Low score: check preview.jpg; add a --box or a --neg point if the mask is wrong.")


# ---------------------------------------------------------------------------
# track
# ---------------------------------------------------------------------------


def cmd_track(args) -> None:
    import torch
    from transformers import Sam2VideoModel, Sam2VideoProcessor

    device = pick_device(args.device)
    model_key = args.model or ("large" if device == "cuda" else "tiny")
    frames = sorted(glob.glob(os.path.join(args.frames, "*.png")))
    if not frames:
        sys.exit(f"No PNG frames in {args.frames}")
    os.makedirs(args.rgba, exist_ok=True)
    if args.masks:
        os.makedirs(args.masks, exist_ok=True)
    points, point_labels, boxes = prompts(args)

    print(f"Loading {MODELS[model_key]} on {device}...")
    dtype = torch.bfloat16 if device == "cuda" else torch.float32
    model = Sam2VideoModel.from_pretrained(MODELS[model_key]).to(device, dtype=dtype).eval()
    processor = Sam2VideoProcessor.from_pretrained(MODELS[model_key])
    session = processor.init_video_session(inference_device=device, dtype=dtype)

    t0 = time.time()
    lost = 0
    for i, path in enumerate(frames):
        frame = Image.open(path).convert("RGB")
        inputs = processor(images=frame, device=device, return_tensors="pt")
        if i == 0:
            processor.add_inputs_to_inference_session(
                inference_session=session,
                frame_idx=0,
                obj_ids=1,
                input_points=points,
                input_labels=point_labels,
                input_boxes=boxes,
                original_size=inputs.original_sizes[0],
            )
        with torch.inference_mode():
            out = model(inference_session=session, frame=inputs.pixel_values[0].to(dtype))
        masks = processor.post_process_masks([out.pred_masks.float()], original_sizes=inputs.original_sizes, binarize=True)[0]
        mask = masks[0, 0].cpu().numpy().astype(np.uint8)
        if i == 0:
            mask = clean_mask(mask, args.point)
        if mask.sum() == 0:
            lost += 1
        alpha = feathered_alpha(mask, args.feather)
        name = os.path.basename(path)
        Image.fromarray(np.dstack([np.array(frame), alpha])).save(os.path.join(args.rgba, name), compress_level=1)
        if args.masks:
            Image.fromarray(alpha).save(os.path.join(args.masks, name))
        if i % 10 == 0 or i == len(frames) - 1:
            rate = (i + 1) / max(1e-6, time.time() - t0)
            print(f"\r  frame {i + 1}/{len(frames)} ({rate:.2f} fps)", end="", flush=True)
    print(f"\nTracked {len(frames)} frames in {time.time() - t0:.0f}s.")
    if lost:
        print(f"  ! The subject was lost (empty mask) on {lost} frame(s). Check the matte; a box prompt often holds better.")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)

    c = sub.add_parser("cutout")
    c.add_argument("image")
    c.add_argument("--out", required=True)
    c.add_argument("--source", default="")
    c.add_argument("--feather", type=float, default=1.2, help="edge softness in pixels")
    c.add_argument("--plate-grow", type=float, default=0.006, help="hole growth, fraction of the long side")
    add_prompt_args(c)

    t = sub.add_parser("track")
    t.add_argument("--frames", required=True)
    t.add_argument("--rgba", required=True)
    t.add_argument("--masks", default=None)
    t.add_argument("--feather", type=float, default=1.0)
    add_prompt_args(t)

    args = p.parse_args()
    {"cutout": cmd_cutout, "track": cmd_track}[args.cmd](args)


if __name__ == "__main__":
    main()
