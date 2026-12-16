declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}

declare module '*.css';

/** 图片、模型、音频文件：import 得到可直接使用的地址（构建时内嵌进单文件预览）。 */
declare module '*.png' { const url: string; export default url; }
declare module '*.jpg' { const url: string; export default url; }
declare module '*.jpeg' { const url: string; export default url; }
declare module '*.webp' { const url: string; export default url; }
declare module '*.svg' { const url: string; export default url; }
declare module '*.glb' { const url: string; export default url; }
declare module '*.mp3' { const url: string; export default url; }
declare module '*.ogg' { const url: string; export default url; }
declare module '*.wav' { const url: string; export default url; }
