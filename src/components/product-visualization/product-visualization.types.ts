import type { ReactNode } from "react";

export type VisualizationMode = "auto" | "360" | "spatial";
export type AccentTone = "amber" | "emerald" | "sky";
export type EffectsVariant = "rf-waves" | "beacon-rings" | "spectrum-arc" | "none";

export interface InteractiveProductProps {
  /** Authentic product name used for accessible labels and telemetry */
  productName: string;
  /** Optional short model / frequency subtitle */
  subtitle?: string;
  /** Optional compact RF badge (e.g. "DMR · IP54" or "UHF 400–470 MHz") */
  specBadge?: string;
  /** Primary authentic product image URL */
  image: string;
  /** Optional secondary authentic view image URL */
  secondaryImage?: string;
  /** Optional authentic multi-angle sequence for genuine 360-degree canvas rotation */
  frames?: string[];
  /** Rendering mode; "auto" selects "360" if >= 4 frames exist, else "spatial" */
  mode?: VisualizationMode;
  /** Visual accent color matching product/category identity */
  accent?: AccentTone;
  /** Independent background RF visual effect */
  effects?: EffectsVariant;
  /** Enable gentle automatic idle motion / rotation */
  autoRotate?: boolean;
  /** Rotation / oscillation speed multiplier (default 1) */
  rotationSpeed?: number;
  /** Pointer horizontal drag sensitivity (default 1) */
  dragSensitivity?: number;
  /** Initial yaw / rotation angle in degrees */
  initialAngle?: number;
  /** Enable subtle floating levitation */
  floating?: boolean;
  /** Enable pointer, touch, and keyboard interaction */
  interactive?: boolean;
  /** Show compact control bar (angle, play/pause, reset, view switch) */
  showControls?: boolean;
  /** Show RF azimuth / mode telemetry pill */
  showTelemetry?: boolean;
  /** Optional link target rendered as an explicit inspect button inside the stage */
  href?: string;
  /** Optional inspect link label */
  inspectLabel?: string;
  /** Optional extra overlay slot (e.g. badges or action buttons) */
  overlay?: ReactNode;
  /** Stage sizing class */
  heightClass?: string;
  /** Additional container classes */
  className?: string;
  /** Custom accessible description */
  ariaLabel?: string;
  /** Optional callback when rotation angle changes */
  onAngleChange?: (angleDeg: number) => void;
}
