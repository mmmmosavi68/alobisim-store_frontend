import ProductStage from "./ProductStage";
import type { InteractiveProductProps } from "./product-visualization.types";

/**
 * Reusable Interactive 3D Product Presentation Component.
 * Automatically adapts between genuine multi-angle 360-degree Canvas rotation
 * (when >= 4 authentic angles exist) and honest, physically damped Spatial 3D
 * presentation (when 1 authentic studio view is available).
 */
export default function InteractiveProduct(props: InteractiveProductProps) {
  return <ProductStage {...props} />;
}

export type {
  InteractiveProductProps,
  VisualizationMode,
  AccentTone,
  EffectsVariant,
} from "./product-visualization.types";
