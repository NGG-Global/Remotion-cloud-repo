/**
 * Portrait gameplay-ad format and the frame's fixed geometry.
 *
 * 9:16 because that is the placement these ads are bought for (Reels, Shorts,
 * TikTok, in-app video) and because the game itself is portrait: the footage
 * is a 1080x1920 capture of the real game, so it sits in the card at 1:1
 * aspect with no crop.
 */

export const PORTRAIT = { width: 1080, height: 1920, fps: 30 } as const;

/** Seconds to frames at the portrait format's rate. */
export const sec = (value: number): number => Math.round(value * PORTRAIT.fps);

/**
 * The game screen card. The caption band sits above it; the card stops short
 * of the bottom edge so the turn block, where the player's thumb is, never
 * touches the frame.
 */
export const CARD = {
  x: 104,
  y: 304,
  width: 872,
  height: Math.round((872 * 16) / 9),
  radius: 54,
  border: 10,
} as const;

/**
 * How far the card (and the finger with it) moves up when an ad has no
 * captions: an empty caption band reads as a gap, so the card is centred.
 */
export const UNCAPTIONED_SHIFT = Math.round(
  (PORTRAIT.height - CARD.height) / 2 - CARD.y,
);

/** The band the captions are centred in. */
export const CAPTION_BAND = { top: 34, height: 248 } as const;
