/**
 * Haptic Feedback utilities for Motiongrounds
 * Leverages the Navigator Vibration API on supported mobile devices
 */

const HAPTICS_STORAGE_KEY = 'motiongrounds_haptics_enabled';

// Pattern definitions (durations in milliseconds: [vibrate, pause, vibrate...])
export const HAPTIC_PATTERNS = {
  /** Double punch pulse when joining a ride queue or committing */
  JOIN_RIDE: [40, 50, 40],
  /** Crisp tactile bump when clicking or scanning a QR spot */
  QR_SPOT_CLICK: [30, 40, 25],
  /** Light click for general touch interactions */
  LIGHT_TAP: 15,
  /** Success fanfare pulse */
  SUCCESS: [45, 30, 45],
  /** Warning or cancellation pulse */
  WARNING: [50, 30, 50],
} as const;

export function isHapticsSupported(): boolean {
  return typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'vibrate' in navigator;
}

export function isHapticsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = localStorage.getItem(HAPTICS_STORAGE_KEY);
    return stored === null ? true : stored === 'true';
  } catch {
    return true;
  }
}

export function setHapticsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HAPTICS_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

/**
 * Triggers a vibration pattern if supported and enabled.
 * Returns true if navigator.vibrate executed successfully.
 */
export function triggerHaptic(pattern: number | number[] = HAPTIC_PATTERNS.LIGHT_TAP): boolean {
  if (!isHapticsSupported() || !isHapticsEnabled()) {
    return false;
  }

  try {
    return navigator.vibrate(pattern);
  } catch (err) {
    // Silently handle devices that throw or restrict vibration
    return false;
  }
}

/**
 * Haptic feedback triggered when a user joins a ride queue
 */
export function hapticJoinRide(): boolean {
  return triggerHaptic(HAPTIC_PATTERNS.JOIN_RIDE);
}

/**
 * Haptic feedback triggered when a user clicks or scans a campus spot QR code
 */
export function hapticQRSpotClick(): boolean {
  return triggerHaptic(HAPTIC_PATTERNS.QR_SPOT_CLICK);
}

/**
 * Light tap feedback for interactive controls
 */
export function hapticTap(): boolean {
  return triggerHaptic(HAPTIC_PATTERNS.LIGHT_TAP);
}

/**
 * Success feedback
 */
export function hapticSuccess(): boolean {
  return triggerHaptic(HAPTIC_PATTERNS.SUCCESS);
}
