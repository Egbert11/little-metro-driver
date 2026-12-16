import { useSyncExternalStore } from 'react';
import type { GameAudio } from '../engine/audio/GameAudio';
import { Button } from './components';
import styles from './sound.module.css';

function useVolumes(audio: GameAudio) {
  return useSyncExternalStore(listener => audio.subscribe(listener), () => audio.volumes);
}

/** 静音开关，一般放在 HUD 右上角。 */
export function SoundButton({ audio }: { audio: GameAudio }) {
  const { muted } = useVolumes(audio);
  return (
    <Button variant={muted ? 'muted' : 'action'} aria-label={muted ? '打开声音' : '静音'} title={muted ? '打开声音' : '静音'}
      onClick={() => audio.setMuted(!muted)} style={{ width: 40, padding: 0 }}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
        {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11" />}
      </svg>
    </Button>
  );
}

/** 音量滑杆（总音量、音乐、音效），放在设置面板里。 */
export function VolumeSliders({ audio }: { audio: GameAudio }) {
  const volumes = useVolumes(audio);
  const rows = [['master', '总音量'], ['music', '音乐'], ['sfx', '音效']] as const;
  return (
    <div className={styles.rows}>
      {rows.map(([kind, label]) => (
        <label key={kind} className={styles.row}>
          <span>{label}</span>
          <input type="range" min={0} max={100} step={5} value={Math.round(volumes[kind] * 100)}
            onChange={event => audio.setVolume(kind, Number(event.target.value) / 100)} />
          <span className={styles.value}>{Math.round(volumes[kind] * 100)}</span>
        </label>
      ))}
    </div>
  );
}
