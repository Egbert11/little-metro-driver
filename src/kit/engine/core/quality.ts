export type QualityLevel = 'low' | 'medium' | 'high';

export type QualityPreset = {
  /** 画布像素比上限；只影响 3D 画布，界面文字保持清晰。 */
  pixelRatioCap: number;
  /** 阴影贴图边长；0 表示关闭实时阴影。 */
  shadowMapSize: number;
  antialias: boolean;
  fps: number;
};

export const QUALITY_PRESETS: Record<QualityLevel, QualityPreset> = {
  low: { pixelRatioCap: 1, shadowMapSize: 0, antialias: false, fps: 30 },
  medium: { pixelRatioCap: 1.5, shadowMapSize: 1024, antialias: true, fps: 60 },
  high: { pixelRatioCap: 2, shadowMapSize: 2048, antialias: true, fps: 60 },
};
