import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { GameHandle } from '@kit/app/game';
import { stationDone, type GameEvent, type World } from '../logic/world';
import { GAME_NAMES, type GameKind } from '../logic/minigames';
import { WORD_CLIPS } from '../audio/clips';
import { WORDS } from '../logic/lines';
import css from './hud.module.css';

const rnd = (n: number) => Math.floor(Math.random() * n);
const shuffle = <T,>(arr: T[]): T[] => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = <T,>(arr: T[], n: number): T[] => shuffle(arr).slice(0, n);

const EMOJIS = ['🍎', '🍌', '🐱', '🐶', '🐟', '🍇', '🐴', '⭐', '🚇', '🌻', '🍓', '🐰', '🦆', '🍊', '🌵', '🚗', '🎈', '🐸'];
const SHAPES = ['🔴', '🟡', '🔵', '🟢', '🟣', '🟠', '⭐', '❤️'];

function Shell({ game, kind, children }: { game: GameHandle<World, GameEvent>; kind: GameKind; children: ReactNode }) {
  const station = game.world.station;
  return (
    <div className={css.mgBack}>
      <div className={css.mgPanel}>
        <div className={css.mgHead}>
          <span className={css.mgTag}>到站任务</span>
          <b>{GAME_NAMES[kind]}</b>
          <span className={css.mgStation}>{station === 0 ? '西塱' : ''}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function Options<T>({ options, right, onPick, render }: { options: T[]; right: T; onPick: (ok: boolean) => void; render: (v: T) => ReactNode }) {
  const [wrong, setWrong] = useState<T[]>([]);
  const [good, setGood] = useState(false);
  return (
    <div className={css.mgOptions}>
      {options.map((v, i) => (
        <button key={i} disabled={good} className={css.mgOption} data-wrong={wrong.includes(v) || undefined} data-right={good && v === right || undefined}
          onClick={() => {
            if (v === right) { setGood(true); onPick(true); }
            else { onPick(false); setWrong(w => [...w, v]); setTimeout(() => setWrong(w => w.filter(x => x !== v)), 500); }
          }}>{render(v)}</button>
      ))}
    </div>
  );
}

function useRounds(total: number, onDone: () => void): [number, () => void] {
  const [round, setRound] = useState(0);
  return [round, () => { if (round + 1 >= total) onDone(); else setRound(round + 1); }];
}

function RoundDots({ round, total }: { round: number; total: number }) {
  return <div className={css.mgDots}>{Array.from({ length: total }, (_, i) => <i key={i} data-on={i < round || undefined} />)}</div>;
}

/** 翻牌记忆：3 对卡片，翻开一样的就消掉 */
function MemoryGame({ onDone }: { onDone: () => void }) {
  const emojis = useMemo(() => pick(EMOJIS, 3), []);
  const cards = useMemo(() => shuffle(emojis.flatMap((e, i) => [{ id: i * 2, e }, { id: i * 2 + 1, e }])), [emojis]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [peek, setPeek] = useState(true);
  useEffect(() => { const t = setTimeout(() => setPeek(false), 2800); return () => clearTimeout(t); }, []);
  useEffect(() => { if (matched.length === 3) setTimeout(onDone, 500); }, [matched, onDone]);
  const flip = (id: number) => {
    if (peek || open.length === 2) return;
    const card = cards[id];
    if (open.includes(id) || matched.includes(card.e)) return;
    const next = [...open, id];
    setOpen(next);
    if (next.length === 2) {
      const [a, b] = next;
      if (cards[a].e === cards[b].e) setTimeout(() => { setMatched(m => [...m, cards[a].e]); setOpen([]); }, 350);
      else setTimeout(() => setOpen([]), 900);
    }
  };
  return (
    <>
      <p className={css.mgTip}>记住位置，找出 3 对一样的卡片！</p>
      <div className={css.mgMemory}>
        {cards.map((card, id) => {
          const show = peek || open.includes(id) || matched.includes(card.e);
          return (
            <button key={id} className={css.mgCard} data-open={show || undefined} data-matched={matched.includes(card.e) || undefined} onClick={() => flip(id)}>
              {show ? card.e : '❔'}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** 找规律：看看接下来是什么 */
function SequenceGame({ onDone }: { onDone: () => void }) {
  const [round, nextRound] = useRounds(2, onDone);
  const q = useMemo(() => {
    const kinds = ['AB', 'AB', 'AABB', 'ABC'];
    const kind = kinds[Math.min(round, 1) === 0 ? rnd(2) : 2 + rnd(2)];
    const set = pick(SHAPES, kind === 'ABC' ? 3 : 2);
    const unit = kind === 'ABC' ? set : kind === 'AABB' ? [set[0], set[0], set[1], set[1]] : [set[0], set[1]];
    const seq = Array.from({ length: 5 }, (_, i) => unit[i % unit.length]);
    const answer = unit[5 % unit.length];
    const options = shuffle([answer, ...pick(SHAPES.filter(s => s !== answer), 3)]);
    return { seq, answer, options, key: round };
  }, [round]);
  return (
    <div key={q.key}>
      <p className={css.mgTip}>找规律，最后一个应该是什么？</p>
      <RoundDots round={round} total={2} />
      <div className={css.mgSeq}>
        {q.seq.map((s, i) => <span key={i}>{s}</span>)}
        <span className={css.mgQuestion}>？</span>
      </div>
      <Options options={q.options} right={q.answer} onPick={ok => ok && nextRound()} render={v => v} />
    </div>
  );
}

/** 数一数：图里有几个？ */
function CountGame({ onDone }: { onDone: () => void }) {
  const [round, nextRound] = useRounds(2, onDone);
  const q = useMemo(() => {
    const e = pick(EMOJIS, 1)[0];
    const n = 2 + rnd(8);
    const others = new Set([n]);
    while (others.size < 3) { const v = n + (rnd(5) - 2); if (v > 0 && v <= 10) others.add(v); }
    const options = shuffle([...others]);
    return { e, n, options, key: round };
  }, [round]);
  return (
    <div key={q.key}>
      <p className={css.mgTip}>数一数，下面有几个 {q.e}？</p>
      <RoundDots round={round} total={2} />
      <div className={css.mgCount}>{Array.from({ length: q.n }, (_, i) => <span key={i}>{q.e}</span>)}</div>
      <Options options={q.options} right={q.n} onPick={ok => ok && nextRound()} render={v => <b className={css.mgNum}>{v}</b>} />
    </div>
  );
}

/** 拼拼图：缺了一块，找出来 */
function PieceGame({ onDone }: { onDone: () => void }) {
  const q = useMemo(() => {
    const draw = (kind: number, color: string): HTMLCanvasElement => {
      const c = document.createElement('canvas'); c.width = 300; c.height = 200;
      const g = c.getContext('2d')!;
      g.fillStyle = '#a9dcf2'; g.fillRect(0, 0, 300, 200);
      g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(255, 40, 26, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#9cc77a'; g.fillRect(0, 150, 300, 50);
      g.fillStyle = '#6f9e5b'; for (const x of [30, 90, 250]) { g.beginPath(); g.arc(x, 150, 16, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = color;
      if (kind === 0) { // 地铁
        g.fillRect(60, 70, 180, 60); g.fillStyle = '#26303d'; g.fillRect(60, 118, 180, 12);
        g.fillStyle = '#26303d'; for (const x of [75, 115, 155, 195]) g.fillRect(x, 82, 30, 24);
        g.fillStyle = '#444'; g.beginPath(); g.arc(95, 136, 12, 0, Math.PI * 2); g.arc(205, 136, 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(66, 100, 8, 0, Math.PI * 2); g.fill();
      } else if (kind === 1) { // 巴士
        g.fillRect(70, 80, 160, 56); g.fillStyle = '#26303d'; for (const x of [82, 122, 162, 202]) g.fillRect(x, 90, 28, 22);
        g.fillStyle = '#444'; g.beginPath(); g.arc(105, 140, 13, 0, Math.PI * 2); g.arc(195, 140, 13, 0, Math.PI * 2); g.fill();
      } else { // 轮船
        g.fillStyle = color; g.beginPath(); g.moveTo(70, 120); g.lineTo(230, 120); g.lineTo(205, 150); g.lineTo(95, 150); g.fill();
        g.fillStyle = '#fff'; g.fillRect(120, 90, 60, 30);
        g.fillStyle = '#6fb6d9'; g.fillRect(0, 150, 300, 50);
      }
      g.fillStyle = '#e2574c'; for (const x of [130, 165]) { g.beginPath(); g.arc(x, 168, 7, 0, Math.PI * 2); g.fill(); }
      return c;
    };
    const kinds: [number, string][] = [[0, '#f3c623'], [0, '#e2574c'], [1, '#4f86c6'], [2, '#5cae5c']];
    const main = draw(kinds[0][0], kinds[0][1]);
    const missing = rnd(6);
    const crop = (src: HTMLCanvasElement, i: number) => {
      const c = document.createElement('canvas'); c.width = 100; c.height = 100;
      c.getContext('2d')!.drawImage(src, (i % 3) * 100, Math.floor(i / 3) * 100, 100, 100, 0, 0, 100, 100);
      return c.toDataURL();
    };
    const tiles = Array.from({ length: 6 }, (_, i) => crop(main, i));
    const decoys = pick([1, 2, 3], 3).map(k => crop(draw(kinds[k][0], kinds[k][1]), missing));
    const options = shuffle([tiles[missing], ...decoys]);
    return { tiles, missing, options, right: tiles[missing] };
  }, []);
  return (
    <div>
      <p className={css.mgTip}>图画缺了一块，找出正确的那一块！</p>
      <div className={css.mgPieceBoard}>
        {q.tiles.map((t, i) => i === q.missing
          ? <div key={i} className={css.mgPieceHole}>？</div>
          : <img key={i} src={t} alt="" />)}
      </div>
      <Options options={q.options} right={q.right} onPick={ok => ok && onDone()} render={v => <img src={v} alt="" className={css.mgPieceOption} />} />
    </div>
  );
}

/** 找茬：两边有 2 处不一样 */
function DifferenceGame({ onDone }: { onDone: () => void }) {
  const q = useMemo(() => {
    const base = pick(EMOJIS, 6);
    const spots = base.map((e, i) => ({ e, x: 8 + (i % 3) * 30, y: i < 3 ? 14 : 58 }));
    const diffs = pick([0, 1, 2, 3, 4, 5], 2);
    const right = spots.map((s, i) => {
      if (!diffs.includes(i)) return { ...s, diff: false };
      const alt = pick(EMOJIS.filter(e => e !== s.e), 1)[0];
      return { ...s, e: alt, diff: true };
    });
    return { spots, right, diffs };
  }, []);
  const [found, setFound] = useState<number[]>([]);
  const [wrongAt, setWrongAt] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => { if (found.length === 2) setTimeout(onDone, 600); }, [found, onDone]);
  const click = (side: 'left' | 'right', ev: React.MouseEvent<HTMLDivElement>) => {
    const box = ev.currentTarget.getBoundingClientRect();
    const x = ((ev.clientX - box.left) / box.width) * 100, y = ((ev.clientY - box.top) / box.height) * 100;
    const items = side === 'left' ? q.spots.map((s, i) => ({ ...s, diff: q.diffs.includes(i) })) : q.right;
    const hit = items.findIndex(s => s.diff && Math.abs(s.x + 10 - x) < 12 && Math.abs(s.y + 14 - y) < 16);
    if (hit >= 0 && !found.includes(hit)) setFound(f => [...f, hit]);
    else { setWrongAt({ x, y }); setTimeout(() => setWrongAt(null), 500); }
  };
  const scene = (items: { e: string; x: number; y: number; diff?: boolean }[], side: 'left' | 'right') => (
    <div className={css.mgScene} onClick={ev => click(side, ev)}>
      {items.map((s, i) => (
        <span key={i} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
          {s.e}
          {s.diff && found.includes(i) && <i className={css.mgMark}>✔</i>}
        </span>
      ))}
      {wrongAt && side && <i className={css.mgMiss} style={{ left: `${wrongAt.x}%`, top: `${wrongAt.y}%` }}>✖</i>}
    </div>
  );
  return (
    <div>
      <p className={css.mgTip}>两张图有 2 处不一样，点出来！</p>
      <div className={css.mgDiffRow}>{scene(q.spots.map((s, i) => ({ ...s, diff: q.diffs.includes(i) })), 'left')}{scene(q.right, 'right')}</div>
      <p className={css.mgTip}>已找到 {found.length} / 2</p>
    </div>
  );
}

/** 英语单词：听一听，找出听到的那个 */
function WordGame({ audio, onDone }: { audio: GameHandle<World, GameEvent>['engine']['audio']; onDone: () => void }) {
  const [round, nextRound] = useRounds(2, onDone);
  const player = useRef<HTMLAudioElement | null>(null);
  const q = useMemo(() => {
    const index = rnd(WORDS.length);
    const others = pick(WORDS.map((_, i) => i).filter(i => i !== index), 3);
    return { index, options: shuffle([index, ...others]), key: round };
  }, [round]);
  const play = () => {
    player.current?.pause();
    const a = new Audio(WORD_CLIPS[q.index]);
    a.volume = audio.volumes.muted ? 0 : audio.volumes.master;
    player.current = a;
    void a.play().catch(() => {});
  };
  useEffect(() => { const t = setTimeout(play, 400); return () => { clearTimeout(t); player.current?.pause(); }; }, [q]);
  return (
    <div key={q.key}>
      <p className={css.mgTip}>听一听，找出你听到的单词！</p>
      <RoundDots round={round} total={2} />
      <button className={css.mgSpeaker} onClick={play}>🔊 再听一遍</button>
      <Options options={q.options} right={q.index} onPick={ok => ok && nextRound()}
        render={v => <span className={css.mgWordOpt}>{WORDS[v].emoji}<small>{WORDS[v].zh}</small></span>} />
    </div>
  );
}

/** 加减法：数一数，算一算 */
function MathGame({ onDone }: { onDone: () => void }) {
  const [round, nextRound] = useRounds(2, onDone);
  const q = useMemo(() => {
    const sub = round === 1;
    const a = 2 + rnd(8), b = 1 + rnd(sub ? a - 1 : Math.min(10 - a, 9));
    const answer = sub ? a - b : a + b;
    const emoji = pick(['🍎', '🍌', '🍓', '🐟', '⭐', '🎈'], 1)[0];
    const others = new Set([answer]);
    while (others.size < 3) { const v = answer + (rnd(5) - 2); if (v >= 0 && v <= 10) others.add(v); }
    return { sub, a, b, answer, emoji, options: shuffle([...others]), key: round };
  }, [round]);
  return (
    <div key={q.key}>
      <p className={css.mgTip}>算一算，等于几？</p>
      <RoundDots round={round} total={2} />
      <div className={css.mgMathScene}>
        <span>{Array.from({ length: q.a }, (_, i) => <i key={i} className={q.sub && i >= q.a - q.b ? css.mgCross : undefined}>{q.emoji}</i>)}</span>
        <b className={css.mgOp}>{q.sub ? '−' : '+'}</b>
        <span>{Array.from({ length: q.b }, (_, i) => <i key={i}>{q.emoji}</i>)}</span>
      </div>
      <div className={css.mgFormula}>{q.a} {q.sub ? '−' : '+'} {q.b} = ？</div>
      <Options options={q.options} right={q.answer} onPick={ok => ok && nextRound()} render={v => <b className={css.mgNum}>{v}</b>} />
    </div>
  );
}

/** 认识汉字：看图选汉字 */
const HANZI: { e: string; c: string; p: string }[] = [
  { e: '🍎', c: '苹果', p: 'píng guǒ' }, { e: '🍌', c: '香蕉', p: 'xiāng jiāo' }, { e: '🍊', c: '橙子', p: 'chéng zi' },
  { e: '🐱', c: '猫', p: 'māo' }, { e: '🐶', c: '狗', p: 'gǒu' }, { e: '🐟', c: '鱼', p: 'yú' }, { e: '🐴', c: '马', p: 'mǎ' },
  { e: '🦁', c: '狮', p: 'shī' }, { e: '🐵', c: '猴', p: 'hóu' }, { e: '🐦', c: '鸟', p: 'niǎo' }, { e: '🐰', c: '兔', p: 'tù' },
  { e: '🌞', c: '日', p: 'rì' }, { e: '🌙', c: '月', p: 'yuè' }, { e: '⭐', c: '星', p: 'xīng' },
  { e: '⛰️', c: '山', p: 'shān' }, { e: '💧', c: '水', p: 'shuǐ' }, { e: '🔥', c: '火', p: 'huǒ' },
  { e: '🌸', c: '花', p: 'huā' }, { e: '🌳', c: '树', p: 'shù' }, { e: '🚗', c: '车', p: 'chē' },
  { e: '🚪', c: '门', p: 'mén' }, { e: '👦', c: '人', p: 'rén' }, { e: '⬆️', c: '上', p: 'shàng' }, { e: '⬇️', c: '下', p: 'xià' },
];
function HanziGame({ onDone }: { onDone: () => void }) {
  const [round, nextRound] = useRounds(2, onDone);
  const [learned, setLearned] = useState<string | null>(null);
  const q = useMemo(() => {
    const index = rnd(HANZI.length);
    const others = pick(HANZI.map((_, i) => i).filter(i => i !== index), 3);
    return { index, options: shuffle([index, ...others]), key: round };
  }, [round]);
  const item = HANZI[q.index];
  return (
    <div key={q.key}>
      <p className={css.mgTip}>这个图画是哪个汉字？</p>
      <RoundDots round={round} total={2} />
      <div className={css.mgHanziPic}>{item.e}</div>
      {learned && <div className={css.mgLearn}>「{learned.split('|')[0]}」 {learned.split('|')[1]}</div>}
      <Options options={q.options} right={q.index}
        onPick={ok => { if (ok) { setLearned(`${item.c}|${item.p}`); setTimeout(nextRound, 900); } }}
        render={v => <b className={css.mgHanzi}>{HANZI[v].c}</b>} />
    </div>
  );
}

/** 到站任务面板：到站下车前先完成任务 */
export function MinigamePanel({ game, onClose }: { game: GameHandle<World, GameEvent>; onClose: () => void }) {
  const world = game.world;
  const kind = world.game as GameKind;
  const done = () => { game.act((w, emit) => stationDone(w, emit)); onClose(); };
  if (!kind || !GAME_NAMES[kind]) return null;
  return (
    <Shell game={game} kind={kind}>
      {kind === 'memory' && <MemoryGame onDone={done} />}
      {kind === 'sequence' && <SequenceGame onDone={done} />}
      {kind === 'count' && <CountGame onDone={done} />}
      {kind === 'piece' && <PieceGame onDone={done} />}
      {kind === 'difference' && <DifferenceGame onDone={done} />}
      {kind === 'word' && <WordGame audio={game.engine.audio} onDone={done} />}
      {kind === 'math' && <MathGame onDone={done} />}
      {kind === 'hanzi' && <HanziGame onDone={done} />}
    </Shell>
  );
}
