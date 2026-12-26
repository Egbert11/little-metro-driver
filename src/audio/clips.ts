const voice = (file: string): string => `${import.meta.env.BASE_URL}assets/voice/${file}`;

/** 自动整理的语音文件。 */
export function mandarinClip(line: { city?: string; name: string }, kind: 'welcome' | 'next' | 'arrive', station?: string) {
  if (line.city !== 'sh' || line.name !== '4号线') return;
  const key = kind === 'welcome' ? kind : `${kind}-${station}`;
  return voice(`sh4-v1/${encodeURIComponent(key)}.mp3`);
}

const welcome_m = voice('welcome-m.mp3');
const welcome_c = voice('welcome-c.mp3');
const welcome_e = voice('welcome-e.mp3');
const s02m = voice('s02m.mp3');
const n02m = voice('n02m.mp3');
const s02c = voice('s02c.mp3');
const n02c = voice('n02c.mp3');
const s02e = voice('s02e.mp3');
const n02e = voice('n02e.mp3');
const s03m = voice('s03m.mp3');
const n03m = voice('n03m.mp3');
const s03c = voice('s03c.mp3');
const n03c = voice('n03c.mp3');
const s03e = voice('s03e.mp3');
const n03e = voice('n03e.mp3');
const s04m = voice('s04m.mp3');
const n04m = voice('n04m.mp3');
const s04c = voice('s04c.mp3');
const n04c = voice('n04c.mp3');
const s04e = voice('s04e.mp3');
const n04e = voice('n04e.mp3');
const s05m = voice('s05m.mp3');
const n05m = voice('n05m.mp3');
const s05c = voice('s05c.mp3');
const n05c = voice('n05c.mp3');
const s05e = voice('s05e.mp3');
const n05e = voice('n05e.mp3');
const s06m = voice('s06m.mp3');
const n06m = voice('n06m.mp3');
const s06c = voice('s06c.mp3');
const n06c = voice('n06c.mp3');
const s06e = voice('s06e.mp3');
const n06e = voice('n06e.mp3');
const s07m = voice('s07m.mp3');
const n07m = voice('n07m.mp3');
const s07c = voice('s07c.mp3');
const n07c = voice('n07c.mp3');
const s07e = voice('s07e.mp3');
const n07e = voice('n07e.mp3');
const s08m = voice('s08m.mp3');
const n08m = voice('n08m.mp3');
const s08c = voice('s08c.mp3');
const n08c = voice('n08c.mp3');
const s08e = voice('s08e.mp3');
const n08e = voice('n08e.mp3');
const s09m = voice('s09m.mp3');
const n09m = voice('n09m.mp3');
const s09c = voice('s09c.mp3');
const n09c = voice('n09c.mp3');
const s09e = voice('s09e.mp3');
const n09e = voice('n09e.mp3');
const s10m = voice('s10m.mp3');
const n10m = voice('n10m.mp3');
const s10c = voice('s10c.mp3');
const n10c = voice('n10c.mp3');
const s10e = voice('s10e.mp3');
const n10e = voice('n10e.mp3');
const s11m = voice('s11m.mp3');
const n11m = voice('n11m.mp3');
const s11c = voice('s11c.mp3');
const n11c = voice('n11c.mp3');
const s11e = voice('s11e.mp3');
const n11e = voice('n11e.mp3');
const s12m = voice('s12m.mp3');
const n12m = voice('n12m.mp3');
const s12c = voice('s12c.mp3');
const n12c = voice('n12c.mp3');
const s12e = voice('s12e.mp3');
const n12e = voice('n12e.mp3');
const s13m = voice('s13m.mp3');
const n13m = voice('n13m.mp3');
const s13c = voice('s13c.mp3');
const n13c = voice('n13c.mp3');
const s13e = voice('s13e.mp3');
const n13e = voice('n13e.mp3');
const s14m = voice('s14m.mp3');
const n14m = voice('n14m.mp3');
const s14c = voice('s14c.mp3');
const n14c = voice('n14c.mp3');
const s14e = voice('s14e.mp3');
const n14e = voice('n14e.mp3');
const s15m = voice('s15m.mp3');
const n15m = voice('n15m.mp3');
const s15c = voice('s15c.mp3');
const n15c = voice('n15c.mp3');
const s15e = voice('s15e.mp3');
const n15e = voice('n15e.mp3');
const s16m = voice('s16m.mp3');
const n16m = voice('n16m.mp3');
const s16c = voice('s16c.mp3');
const n16c = voice('n16c.mp3');
const s16e = voice('s16e.mp3');
const n16e = voice('n16e.mp3');
const w_apple = voice('w-apple.mp3');
const w_banana = voice('w-banana.mp3');
const w_cat = voice('w-cat.mp3');
const w_dog = voice('w-dog.mp3');
const w_egg = voice('w-egg.mp3');
const w_fish = voice('w-fish.mp3');
const w_grapes = voice('w-grapes.mp3');
const w_horse = voice('w-horse.mp3');
const w_icecream = voice('w-icecream.mp3');
const w_juice = voice('w-juice.mp3');
const w_kite = voice('w-kite.mp3');
const w_lion = voice('w-lion.mp3');
const w_monkey = voice('w-monkey.mp3');
const w_nose = voice('w-nose.mp3');
const w_orange = voice('w-orange.mp3');
const l2_02m = voice('l2-02m.mp3');
const l2_02c = voice('l2-02c.mp3');
const l2_02e = voice('l2-02e.mp3');
const l2_03m = voice('l2-03m.mp3');
const l2_03c = voice('l2-03c.mp3');
const l2_03e = voice('l2-03e.mp3');
const l2_04m = voice('l2-04m.mp3');
const l2_04c = voice('l2-04c.mp3');
const l2_04e = voice('l2-04e.mp3');
const l2_05m = voice('l2-05m.mp3');
const l2_05c = voice('l2-05c.mp3');
const l2_05e = voice('l2-05e.mp3');
const l2_06m = voice('l2-06m.mp3');
const l2_06c = voice('l2-06c.mp3');
const l2_06e = voice('l2-06e.mp3');
const l2_07m = voice('l2-07m.mp3');
const l2_07c = voice('l2-07c.mp3');
const l2_07e = voice('l2-07e.mp3');
const l2_08m = voice('l2-08m.mp3');
const l2_08c = voice('l2-08c.mp3');
const l2_08e = voice('l2-08e.mp3');
const l2_09m = voice('l2-09m.mp3');
const l2_09c = voice('l2-09c.mp3');
const l2_09e = voice('l2-09e.mp3');
const l2_10m = voice('l2-10m.mp3');
const l2_10c = voice('l2-10c.mp3');
const l2_10e = voice('l2-10e.mp3');
const l2_11m = voice('l2-11m.mp3');
const l2_11c = voice('l2-11c.mp3');
const l2_11e = voice('l2-11e.mp3');
const l2_12m = voice('l2-12m.mp3');
const l2_12c = voice('l2-12c.mp3');
const l2_12e = voice('l2-12e.mp3');
const l2_13m = voice('l2-13m.mp3');
const l2_13c = voice('l2-13c.mp3');
const l2_13e = voice('l2-13e.mp3');
const l2_14m = voice('l2-14m.mp3');
const l2_14c = voice('l2-14c.mp3');
const l2_14e = voice('l2-14e.mp3');
const l2_15m = voice('l2-15m.mp3');
const l2_15c = voice('l2-15c.mp3');
const l2_15e = voice('l2-15e.mp3');
const l2_16m = voice('l2-16m.mp3');
const l2_16c = voice('l2-16c.mp3');
const l2_16e = voice('l2-16e.mp3');
const l2_17m = voice('l2-17m.mp3');
const l2_17c = voice('l2-17c.mp3');
const l2_17e = voice('l2-17e.mp3');
const l2_18m = voice('l2-18m.mp3');
const l2_18c = voice('l2-18c.mp3');
const l2_18e = voice('l2-18e.mp3');
const l2_19m = voice('l2-19m.mp3');
const l2_19c = voice('l2-19c.mp3');
const l2_19e = voice('l2-19e.mp3');
const l2_20m = voice('l2-20m.mp3');
const l2_20c = voice('l2-20c.mp3');
const l2_20e = voice('l2-20e.mp3');
const l2_21m = voice('l2-21m.mp3');
const l2_21c = voice('l2-21c.mp3');
const l2_21e = voice('l2-21e.mp3');
const l2_22m = voice('l2-22m.mp3');
const l2_22c = voice('l2-22c.mp3');
const l2_22e = voice('l2-22e.mp3');
const l2_23m = voice('l2-23m.mp3');
const l2_23c = voice('l2-23c.mp3');
const l2_23e = voice('l2-23e.mp3');
const l2_24m = voice('l2-24m.mp3');
const l2_24c = voice('l2-24c.mp3');
const l2_24e = voice('l2-24e.mp3');
const l3_02m = voice('l3-02m.mp3');
const l3_02c = voice('l3-02c.mp3');
const l3_02e = voice('l3-02e.mp3');
const l3_03m = voice('l3-03m.mp3');
const l3_03c = voice('l3-03c.mp3');
const l3_03e = voice('l3-03e.mp3');
const l3_04m = voice('l3-04m.mp3');
const l3_04c = voice('l3-04c.mp3');
const l3_04e = voice('l3-04e.mp3');
const l3_05m = voice('l3-05m.mp3');
const l3_05c = voice('l3-05c.mp3');
const l3_05e = voice('l3-05e.mp3');
const l3_06m = voice('l3-06m.mp3');
const l3_06c = voice('l3-06c.mp3');
const l3_06e = voice('l3-06e.mp3');
const l3_07m = voice('l3-07m.mp3');
const l3_07c = voice('l3-07c.mp3');
const l3_07e = voice('l3-07e.mp3');
const l3_08m = voice('l3-08m.mp3');
const l3_08c = voice('l3-08c.mp3');
const l3_08e = voice('l3-08e.mp3');
const l3_09m = voice('l3-09m.mp3');
const l3_09c = voice('l3-09c.mp3');
const l3_09e = voice('l3-09e.mp3');
const l3_10m = voice('l3-10m.mp3');
const l3_10c = voice('l3-10c.mp3');
const l3_10e = voice('l3-10e.mp3');
const l3_11m = voice('l3-11m.mp3');
const l3_11c = voice('l3-11c.mp3');
const l3_11e = voice('l3-11e.mp3');
const l3_12m = voice('l3-12m.mp3');
const l3_12c = voice('l3-12c.mp3');
const l3_12e = voice('l3-12e.mp3');
const l3_13m = voice('l3-13m.mp3');
const l3_13c = voice('l3-13c.mp3');
const l3_13e = voice('l3-13e.mp3');
const l3_14m = voice('l3-14m.mp3');
const l3_14c = voice('l3-14c.mp3');
const l3_14e = voice('l3-14e.mp3');
const l3_15m = voice('l3-15m.mp3');
const l3_15c = voice('l3-15c.mp3');
const l3_15e = voice('l3-15e.mp3');
const l3_16m = voice('l3-16m.mp3');
const l3_16c = voice('l3-16c.mp3');
const l3_16e = voice('l3-16e.mp3');
const l3_17m = voice('l3-17m.mp3');
const l3_17c = voice('l3-17c.mp3');
const l3_17e = voice('l3-17e.mp3');
const l3_18m = voice('l3-18m.mp3');
const l3_18c = voice('l3-18c.mp3');
const l3_18e = voice('l3-18e.mp3');
const l3_19m = voice('l3-19m.mp3');
const l3_19c = voice('l3-19c.mp3');
const l3_19e = voice('l3-19e.mp3');
const l3_20m = voice('l3-20m.mp3');
const l3_20c = voice('l3-20c.mp3');
const l3_20e = voice('l3-20e.mp3');
const l3_21m = voice('l3-21m.mp3');
const l3_21c = voice('l3-21c.mp3');
const l3_21e = voice('l3-21e.mp3');
const l3_22m = voice('l3-22m.mp3');
const l3_22c = voice('l3-22c.mp3');
const l3_22e = voice('l3-22e.mp3');
const l3_23m = voice('l3-23m.mp3');
const l3_23c = voice('l3-23c.mp3');
const l3_23e = voice('l3-23e.mp3');
const l3_24m = voice('l3-24m.mp3');
const l3_24c = voice('l3-24c.mp3');
const l3_24e = voice('l3-24e.mp3');
const l3_25m = voice('l3-25m.mp3');
const l3_25c = voice('l3-25c.mp3');
const l3_25e = voice('l3-25e.mp3');
const l3_26m = voice('l3-26m.mp3');
const l3_26c = voice('l3-26c.mp3');
const l3_26e = voice('l3-26e.mp3');
const l3_27m = voice('l3-27m.mp3');
const l3_27c = voice('l3-27c.mp3');
const l3_27e = voice('l3-27e.mp3');
const l3_28m = voice('l3-28m.mp3');
const l3_28c = voice('l3-28c.mp3');
const l3_28e = voice('l3-28e.mp3');
const l3_29m = voice('l3-29m.mp3');
const l3_29c = voice('l3-29c.mp3');
const l3_29e = voice('l3-29e.mp3');
const l3_30m = voice('l3-30m.mp3');
const l3_30c = voice('l3-30c.mp3');
const l3_30e = voice('l3-30e.mp3');
const l4_02m = voice('l4-02m.mp3');
const l4_02c = voice('l4-02c.mp3');
const l4_02e = voice('l4-02e.mp3');
const l4_03m = voice('l4-03m.mp3');
const l4_03c = voice('l4-03c.mp3');
const l4_03e = voice('l4-03e.mp3');
const l4_04m = voice('l4-04m.mp3');
const l4_04c = voice('l4-04c.mp3');
const l4_04e = voice('l4-04e.mp3');
const l4_05m = voice('l4-05m.mp3');
const l4_05c = voice('l4-05c.mp3');
const l4_05e = voice('l4-05e.mp3');
const l4_06m = voice('l4-06m.mp3');
const l4_06c = voice('l4-06c.mp3');
const l4_06e = voice('l4-06e.mp3');
const l4_07m = voice('l4-07m.mp3');
const l4_07c = voice('l4-07c.mp3');
const l4_07e = voice('l4-07e.mp3');
const l4_08m = voice('l4-08m.mp3');
const l4_08c = voice('l4-08c.mp3');
const l4_08e = voice('l4-08e.mp3');
const l4_09m = voice('l4-09m.mp3');
const l4_09c = voice('l4-09c.mp3');
const l4_09e = voice('l4-09e.mp3');
const l4_10m = voice('l4-10m.mp3');
const l4_10c = voice('l4-10c.mp3');
const l4_10e = voice('l4-10e.mp3');
const l4_11m = voice('l4-11m.mp3');
const l4_11c = voice('l4-11c.mp3');
const l4_11e = voice('l4-11e.mp3');
const l4_12m = voice('l4-12m.mp3');
const l4_12c = voice('l4-12c.mp3');
const l4_12e = voice('l4-12e.mp3');
const l4_13m = voice('l4-13m.mp3');
const l4_13c = voice('l4-13c.mp3');
const l4_13e = voice('l4-13e.mp3');
const l4_14m = voice('l4-14m.mp3');
const l4_14c = voice('l4-14c.mp3');
const l4_14e = voice('l4-14e.mp3');
const l4_15m = voice('l4-15m.mp3');
const l4_15c = voice('l4-15c.mp3');
const l4_15e = voice('l4-15e.mp3');
const l4_16m = voice('l4-16m.mp3');
const l4_16c = voice('l4-16c.mp3');
const l4_16e = voice('l4-16e.mp3');
const l4_17m = voice('l4-17m.mp3');
const l4_17c = voice('l4-17c.mp3');
const l4_17e = voice('l4-17e.mp3');
const l5_02m = voice('l5-02m.mp3');
const l5_02c = voice('l5-02c.mp3');
const l5_02e = voice('l5-02e.mp3');
const l5_03m = voice('l5-03m.mp3');
const l5_03c = voice('l5-03c.mp3');
const l5_03e = voice('l5-03e.mp3');
const l5_04m = voice('l5-04m.mp3');
const l5_04c = voice('l5-04c.mp3');
const l5_04e = voice('l5-04e.mp3');
const l5_05m = voice('l5-05m.mp3');
const l5_05c = voice('l5-05c.mp3');
const l5_05e = voice('l5-05e.mp3');
const l5_06m = voice('l5-06m.mp3');
const l5_06c = voice('l5-06c.mp3');
const l5_06e = voice('l5-06e.mp3');
const l5_07m = voice('l5-07m.mp3');
const l5_07c = voice('l5-07c.mp3');
const l5_07e = voice('l5-07e.mp3');
const l5_08m = voice('l5-08m.mp3');
const l5_08c = voice('l5-08c.mp3');
const l5_08e = voice('l5-08e.mp3');
const l5_09m = voice('l5-09m.mp3');
const l5_09c = voice('l5-09c.mp3');
const l5_09e = voice('l5-09e.mp3');
const l5_10m = voice('l5-10m.mp3');
const l5_10c = voice('l5-10c.mp3');
const l5_10e = voice('l5-10e.mp3');
const l5_11m = voice('l5-11m.mp3');
const l5_11c = voice('l5-11c.mp3');
const l5_11e = voice('l5-11e.mp3');
const l5_12m = voice('l5-12m.mp3');
const l5_12c = voice('l5-12c.mp3');
const l5_12e = voice('l5-12e.mp3');
const l5_13m = voice('l5-13m.mp3');
const l5_13c = voice('l5-13c.mp3');
const l5_13e = voice('l5-13e.mp3');
const l5_14m = voice('l5-14m.mp3');
const l5_14c = voice('l5-14c.mp3');
const l5_14e = voice('l5-14e.mp3');
const l5_15m = voice('l5-15m.mp3');
const l5_15c = voice('l5-15c.mp3');
const l5_15e = voice('l5-15e.mp3');
const l5_16m = voice('l5-16m.mp3');
const l5_16c = voice('l5-16c.mp3');
const l5_16e = voice('l5-16e.mp3');
const l5_17m = voice('l5-17m.mp3');
const l5_17c = voice('l5-17c.mp3');
const l5_17e = voice('l5-17e.mp3');
const l5_18m = voice('l5-18m.mp3');
const l5_18c = voice('l5-18c.mp3');
const l5_18e = voice('l5-18e.mp3');
const l5_19m = voice('l5-19m.mp3');
const l5_19c = voice('l5-19c.mp3');
const l5_19e = voice('l5-19e.mp3');
const l5_20m = voice('l5-20m.mp3');
const l5_20c = voice('l5-20c.mp3');
const l5_20e = voice('l5-20e.mp3');
const l5_21m = voice('l5-21m.mp3');
const l5_21c = voice('l5-21c.mp3');
const l5_21e = voice('l5-21e.mp3');
const l5_22m = voice('l5-22m.mp3');
const l5_22c = voice('l5-22c.mp3');
const l5_22e = voice('l5-22e.mp3');
const l5_23m = voice('l5-23m.mp3');
const l5_23c = voice('l5-23c.mp3');
const l5_23e = voice('l5-23e.mp3');
const l5_24m = voice('l5-24m.mp3');
const l5_24c = voice('l5-24c.mp3');
const l5_24e = voice('l5-24e.mp3');
const l6_02m = voice('l6-02m.mp3');
const l6_02c = voice('l6-02c.mp3');
const l6_02e = voice('l6-02e.mp3');
const l6_03m = voice('l6-03m.mp3');
const l6_03c = voice('l6-03c.mp3');
const l6_03e = voice('l6-03e.mp3');
const l6_04m = voice('l6-04m.mp3');
const l6_04c = voice('l6-04c.mp3');
const l6_04e = voice('l6-04e.mp3');
const l6_05m = voice('l6-05m.mp3');
const l6_05c = voice('l6-05c.mp3');
const l6_05e = voice('l6-05e.mp3');
const l6_06m = voice('l6-06m.mp3');
const l6_06c = voice('l6-06c.mp3');
const l6_06e = voice('l6-06e.mp3');
const l6_07m = voice('l6-07m.mp3');
const l6_07c = voice('l6-07c.mp3');
const l6_07e = voice('l6-07e.mp3');
const l6_08m = voice('l6-08m.mp3');
const l6_08c = voice('l6-08c.mp3');
const l6_08e = voice('l6-08e.mp3');
const l6_09m = voice('l6-09m.mp3');
const l6_09c = voice('l6-09c.mp3');
const l6_09e = voice('l6-09e.mp3');
const l6_10m = voice('l6-10m.mp3');
const l6_10c = voice('l6-10c.mp3');
const l6_10e = voice('l6-10e.mp3');
const l6_11m = voice('l6-11m.mp3');
const l6_11c = voice('l6-11c.mp3');
const l6_11e = voice('l6-11e.mp3');
const l6_12m = voice('l6-12m.mp3');
const l6_12c = voice('l6-12c.mp3');
const l6_12e = voice('l6-12e.mp3');
const l6_13m = voice('l6-13m.mp3');
const l6_13c = voice('l6-13c.mp3');
const l6_13e = voice('l6-13e.mp3');
const l6_14m = voice('l6-14m.mp3');
const l6_14c = voice('l6-14c.mp3');
const l6_14e = voice('l6-14e.mp3');
const l6_15m = voice('l6-15m.mp3');
const l6_15c = voice('l6-15c.mp3');
const l6_15e = voice('l6-15e.mp3');
const l6_16m = voice('l6-16m.mp3');
const l6_16c = voice('l6-16c.mp3');
const l6_16e = voice('l6-16e.mp3');
const l6_17m = voice('l6-17m.mp3');
const l6_17c = voice('l6-17c.mp3');
const l6_17e = voice('l6-17e.mp3');
const l6_18m = voice('l6-18m.mp3');
const l6_18c = voice('l6-18c.mp3');
const l6_18e = voice('l6-18e.mp3');
const l6_19m = voice('l6-19m.mp3');
const l6_19c = voice('l6-19c.mp3');
const l6_19e = voice('l6-19e.mp3');
const l6_20m = voice('l6-20m.mp3');
const l6_20c = voice('l6-20c.mp3');
const l6_20e = voice('l6-20e.mp3');
const l6_21m = voice('l6-21m.mp3');
const l6_21c = voice('l6-21c.mp3');
const l6_21e = voice('l6-21e.mp3');
const l6_22m = voice('l6-22m.mp3');
const l6_22c = voice('l6-22c.mp3');
const l6_22e = voice('l6-22e.mp3');
const l6_23m = voice('l6-23m.mp3');
const l6_23c = voice('l6-23c.mp3');
const l6_23e = voice('l6-23e.mp3');
const l6_24m = voice('l6-24m.mp3');
const l6_24c = voice('l6-24c.mp3');
const l6_24e = voice('l6-24e.mp3');
const l6_25m = voice('l6-25m.mp3');
const l6_25c = voice('l6-25c.mp3');
const l6_25e = voice('l6-25e.mp3');
const l6_26m = voice('l6-26m.mp3');
const l6_26c = voice('l6-26c.mp3');
const l6_26e = voice('l6-26e.mp3');
const l6_27m = voice('l6-27m.mp3');
const l6_27c = voice('l6-27c.mp3');
const l6_27e = voice('l6-27e.mp3');
const l6_28m = voice('l6-28m.mp3');
const l6_28c = voice('l6-28c.mp3');
const l6_28e = voice('l6-28e.mp3');
const l6_29m = voice('l6-29m.mp3');
const l6_29c = voice('l6-29c.mp3');
const l6_29e = voice('l6-29e.mp3');
const l6_30m = voice('l6-30m.mp3');
const l6_30c = voice('l6-30c.mp3');
const l6_30e = voice('l6-30e.mp3');
const l6_31m = voice('l6-31m.mp3');
const l6_31c = voice('l6-31c.mp3');
const l6_31e = voice('l6-31e.mp3');
const l7_02m = voice('l7-02m.mp3');
const l7_02c = voice('l7-02c.mp3');
const l7_02e = voice('l7-02e.mp3');
const l7_03m = voice('l7-03m.mp3');
const l7_03c = voice('l7-03c.mp3');
const l7_03e = voice('l7-03e.mp3');
const l7_04m = voice('l7-04m.mp3');
const l7_04c = voice('l7-04c.mp3');
const l7_04e = voice('l7-04e.mp3');
const l7_05m = voice('l7-05m.mp3');
const l7_05c = voice('l7-05c.mp3');
const l7_05e = voice('l7-05e.mp3');
const l7_06m = voice('l7-06m.mp3');
const l7_06c = voice('l7-06c.mp3');
const l7_06e = voice('l7-06e.mp3');
const l7_07m = voice('l7-07m.mp3');
const l7_07c = voice('l7-07c.mp3');
const l7_07e = voice('l7-07e.mp3');
const l7_08m = voice('l7-08m.mp3');
const l7_08c = voice('l7-08c.mp3');
const l7_08e = voice('l7-08e.mp3');
const l7_09m = voice('l7-09m.mp3');
const l7_09c = voice('l7-09c.mp3');
const l7_09e = voice('l7-09e.mp3');
const l8_02m = voice('l8-02m.mp3');
const l8_02c = voice('l8-02c.mp3');
const l8_02e = voice('l8-02e.mp3');
const l8_03m = voice('l8-03m.mp3');
const l8_03c = voice('l8-03c.mp3');
const l8_03e = voice('l8-03e.mp3');
const l8_04m = voice('l8-04m.mp3');
const l8_04c = voice('l8-04c.mp3');
const l8_04e = voice('l8-04e.mp3');
const l8_05m = voice('l8-05m.mp3');
const l8_05c = voice('l8-05c.mp3');
const l8_05e = voice('l8-05e.mp3');
const l8_06m = voice('l8-06m.mp3');
const l8_06c = voice('l8-06c.mp3');
const l8_06e = voice('l8-06e.mp3');
const l8_07m = voice('l8-07m.mp3');
const l8_07c = voice('l8-07c.mp3');
const l8_07e = voice('l8-07e.mp3');
const l8_08m = voice('l8-08m.mp3');
const l8_08c = voice('l8-08c.mp3');
const l8_08e = voice('l8-08e.mp3');
const l8_09m = voice('l8-09m.mp3');
const l8_09c = voice('l8-09c.mp3');
const l8_09e = voice('l8-09e.mp3');
const l8_10m = voice('l8-10m.mp3');
const l8_10c = voice('l8-10c.mp3');
const l8_10e = voice('l8-10e.mp3');
const l8_11m = voice('l8-11m.mp3');
const l8_11c = voice('l8-11c.mp3');
const l8_11e = voice('l8-11e.mp3');
const l8_12m = voice('l8-12m.mp3');
const l8_12c = voice('l8-12c.mp3');
const l8_12e = voice('l8-12e.mp3');
const l8_13m = voice('l8-13m.mp3');
const l8_13c = voice('l8-13c.mp3');
const l8_13e = voice('l8-13e.mp3');
const l8_14m = voice('l8-14m.mp3');
const l8_14c = voice('l8-14c.mp3');
const l8_14e = voice('l8-14e.mp3');
const l8_15m = voice('l8-15m.mp3');
const l8_15c = voice('l8-15c.mp3');
const l8_15e = voice('l8-15e.mp3');
const l8_16m = voice('l8-16m.mp3');
const l8_16c = voice('l8-16c.mp3');
const l8_16e = voice('l8-16e.mp3');
const l8_17m = voice('l8-17m.mp3');
const l8_17c = voice('l8-17c.mp3');
const l8_17e = voice('l8-17e.mp3');
const l8_18m = voice('l8-18m.mp3');
const l8_18c = voice('l8-18c.mp3');
const l8_18e = voice('l8-18e.mp3');
const l8_19m = voice('l8-19m.mp3');
const l8_19c = voice('l8-19c.mp3');
const l8_19e = voice('l8-19e.mp3');
const l8_20m = voice('l8-20m.mp3');
const l8_20c = voice('l8-20c.mp3');
const l8_20e = voice('l8-20e.mp3');
const l8_21m = voice('l8-21m.mp3');
const l8_21c = voice('l8-21c.mp3');
const l8_21e = voice('l8-21e.mp3');
const l8_22m = voice('l8-22m.mp3');
const l8_22c = voice('l8-22c.mp3');
const l8_22e = voice('l8-22e.mp3');
const l8_23m = voice('l8-23m.mp3');
const l8_23c = voice('l8-23c.mp3');
const l8_23e = voice('l8-23e.mp3');
const l8_24m = voice('l8-24m.mp3');
const l8_24c = voice('l8-24c.mp3');
const l8_24e = voice('l8-24e.mp3');
const l8_25m = voice('l8-25m.mp3');
const l8_25c = voice('l8-25c.mp3');
const l8_25e = voice('l8-25e.mp3');
const l8_26m = voice('l8-26m.mp3');
const l8_26c = voice('l8-26c.mp3');
const l8_26e = voice('l8-26e.mp3');
const l9_02m = voice('l9-02m.mp3');
const l9_02c = voice('l9-02c.mp3');
const l9_02e = voice('l9-02e.mp3');
const l9_03m = voice('l9-03m.mp3');
const l9_03c = voice('l9-03c.mp3');
const l9_03e = voice('l9-03e.mp3');
const l9_04m = voice('l9-04m.mp3');
const l9_04c = voice('l9-04c.mp3');
const l9_04e = voice('l9-04e.mp3');
const l9_05m = voice('l9-05m.mp3');
const l9_05c = voice('l9-05c.mp3');
const l9_05e = voice('l9-05e.mp3');
const l9_06m = voice('l9-06m.mp3');
const l9_06c = voice('l9-06c.mp3');
const l9_06e = voice('l9-06e.mp3');
const l9_07m = voice('l9-07m.mp3');
const l9_07c = voice('l9-07c.mp3');
const l9_07e = voice('l9-07e.mp3');
const l9_08m = voice('l9-08m.mp3');
const l9_08c = voice('l9-08c.mp3');
const l9_08e = voice('l9-08e.mp3');
const l9_09m = voice('l9-09m.mp3');
const l9_09c = voice('l9-09c.mp3');
const l9_09e = voice('l9-09e.mp3');
const l9_10m = voice('l9-10m.mp3');
const l9_10c = voice('l9-10c.mp3');
const l9_10e = voice('l9-10e.mp3');
const l10_02m = voice('l10-02m.mp3');
const l10_02c = voice('l10-02c.mp3');
const l10_02e = voice('l10-02e.mp3');
const l10_03m = voice('l10-03m.mp3');
const l10_03c = voice('l10-03c.mp3');
const l10_03e = voice('l10-03e.mp3');
const l10_04m = voice('l10-04m.mp3');
const l10_04c = voice('l10-04c.mp3');
const l10_04e = voice('l10-04e.mp3');
const l10_05m = voice('l10-05m.mp3');
const l10_05c = voice('l10-05c.mp3');
const l10_05e = voice('l10-05e.mp3');
const l10_06m = voice('l10-06m.mp3');
const l10_06c = voice('l10-06c.mp3');
const l10_06e = voice('l10-06e.mp3');
const l10_07m = voice('l10-07m.mp3');
const l10_07c = voice('l10-07c.mp3');
const l10_07e = voice('l10-07e.mp3');
const l10_08m = voice('l10-08m.mp3');
const l10_08c = voice('l10-08c.mp3');
const l10_08e = voice('l10-08e.mp3');
const l10_09m = voice('l10-09m.mp3');
const l10_09c = voice('l10-09c.mp3');
const l10_09e = voice('l10-09e.mp3');
const l11_02m = voice('l11-02m.mp3');
const l11_02c = voice('l11-02c.mp3');
const l11_02e = voice('l11-02e.mp3');
const l11_03m = voice('l11-03m.mp3');
const l11_03c = voice('l11-03c.mp3');
const l11_03e = voice('l11-03e.mp3');
const l11_04m = voice('l11-04m.mp3');
const l11_04c = voice('l11-04c.mp3');
const l11_04e = voice('l11-04e.mp3');
const l11_05m = voice('l11-05m.mp3');
const l11_05c = voice('l11-05c.mp3');
const l11_05e = voice('l11-05e.mp3');
const l11_06m = voice('l11-06m.mp3');
const l11_06c = voice('l11-06c.mp3');
const l11_06e = voice('l11-06e.mp3');
const l11_07m = voice('l11-07m.mp3');
const l11_07c = voice('l11-07c.mp3');
const l11_07e = voice('l11-07e.mp3');
const l11_08m = voice('l11-08m.mp3');
const l11_08c = voice('l11-08c.mp3');
const l11_08e = voice('l11-08e.mp3');
const l11_09m = voice('l11-09m.mp3');
const l11_09c = voice('l11-09c.mp3');
const l11_09e = voice('l11-09e.mp3');
const l11_10m = voice('l11-10m.mp3');
const l11_10c = voice('l11-10c.mp3');
const l11_10e = voice('l11-10e.mp3');
const l11_11m = voice('l11-11m.mp3');
const l11_11c = voice('l11-11c.mp3');
const l11_11e = voice('l11-11e.mp3');
const l11_12m = voice('l11-12m.mp3');
const l11_12c = voice('l11-12c.mp3');
const l11_12e = voice('l11-12e.mp3');
const l11_13m = voice('l11-13m.mp3');
const l11_13c = voice('l11-13c.mp3');
const l11_13e = voice('l11-13e.mp3');
const l11_14m = voice('l11-14m.mp3');
const l11_14c = voice('l11-14c.mp3');
const l11_14e = voice('l11-14e.mp3');
const l11_15m = voice('l11-15m.mp3');
const l11_15c = voice('l11-15c.mp3');
const l11_15e = voice('l11-15e.mp3');
const l11_16m = voice('l11-16m.mp3');
const l11_16c = voice('l11-16c.mp3');
const l11_16e = voice('l11-16e.mp3');
const l11_17m = voice('l11-17m.mp3');
const l11_17c = voice('l11-17c.mp3');
const l11_17e = voice('l11-17e.mp3');
const l11_18m = voice('l11-18m.mp3');
const l11_18c = voice('l11-18c.mp3');
const l11_18e = voice('l11-18e.mp3');
const l11_19m = voice('l11-19m.mp3');
const l11_19c = voice('l11-19c.mp3');
const l11_19e = voice('l11-19e.mp3');
const l11_20m = voice('l11-20m.mp3');
const l11_20c = voice('l11-20c.mp3');
const l11_20e = voice('l11-20e.mp3');
const l11_21m = voice('l11-21m.mp3');
const l11_21c = voice('l11-21c.mp3');
const l11_21e = voice('l11-21e.mp3');
const l11_22m = voice('l11-22m.mp3');
const l11_22c = voice('l11-22c.mp3');
const l11_22e = voice('l11-22e.mp3');
const l11_23m = voice('l11-23m.mp3');
const l11_23c = voice('l11-23c.mp3');
const l11_23e = voice('l11-23e.mp3');
const l11_24m = voice('l11-24m.mp3');
const l11_24c = voice('l11-24c.mp3');
const l11_24e = voice('l11-24e.mp3');
const l12_02m = voice('l12-02m.mp3');
const l12_02c = voice('l12-02c.mp3');
const l12_02e = voice('l12-02e.mp3');
const l12_03m = voice('l12-03m.mp3');
const l12_03c = voice('l12-03c.mp3');
const l12_03e = voice('l12-03e.mp3');
const l12_04m = voice('l12-04m.mp3');
const l12_04c = voice('l12-04c.mp3');
const l12_04e = voice('l12-04e.mp3');
const l12_05m = voice('l12-05m.mp3');
const l12_05c = voice('l12-05c.mp3');
const l12_05e = voice('l12-05e.mp3');
const l12_06m = voice('l12-06m.mp3');
const l12_06c = voice('l12-06c.mp3');
const l12_06e = voice('l12-06e.mp3');
const l12_07m = voice('l12-07m.mp3');
const l12_07c = voice('l12-07c.mp3');
const l12_07e = voice('l12-07e.mp3');
const l12_08m = voice('l12-08m.mp3');
const l12_08c = voice('l12-08c.mp3');
const l12_08e = voice('l12-08e.mp3');
const l12_09m = voice('l12-09m.mp3');
const l12_09c = voice('l12-09c.mp3');
const l12_09e = voice('l12-09e.mp3');
const l12_10m = voice('l12-10m.mp3');
const l12_10c = voice('l12-10c.mp3');
const l12_10e = voice('l12-10e.mp3');
const l13_02m = voice('l13-02m.mp3');
const l13_02c = voice('l13-02c.mp3');
const l13_02e = voice('l13-02e.mp3');
const l13_03m = voice('l13-03m.mp3');
const l13_03c = voice('l13-03c.mp3');
const l13_03e = voice('l13-03e.mp3');
const l13_04m = voice('l13-04m.mp3');
const l13_04c = voice('l13-04c.mp3');
const l13_04e = voice('l13-04e.mp3');
const l13_05m = voice('l13-05m.mp3');
const l13_05c = voice('l13-05c.mp3');
const l13_05e = voice('l13-05e.mp3');
const l13_06m = voice('l13-06m.mp3');
const l13_06c = voice('l13-06c.mp3');
const l13_06e = voice('l13-06e.mp3');
const l13_07m = voice('l13-07m.mp3');
const l13_07c = voice('l13-07c.mp3');
const l13_07e = voice('l13-07e.mp3');
const l13_08m = voice('l13-08m.mp3');
const l13_08c = voice('l13-08c.mp3');
const l13_08e = voice('l13-08e.mp3');
const l13_09m = voice('l13-09m.mp3');
const l13_09c = voice('l13-09c.mp3');
const l13_09e = voice('l13-09e.mp3');
const l13_10m = voice('l13-10m.mp3');
const l13_10c = voice('l13-10c.mp3');
const l13_10e = voice('l13-10e.mp3');
const l13_11m = voice('l13-11m.mp3');
const l13_11c = voice('l13-11c.mp3');
const l13_11e = voice('l13-11e.mp3');
const l14_02m = voice('l14-02m.mp3');
const l14_02c = voice('l14-02c.mp3');
const l14_02e = voice('l14-02e.mp3');
const l14_03m = voice('l14-03m.mp3');
const l14_03c = voice('l14-03c.mp3');
const l14_03e = voice('l14-03e.mp3');
const l14_04m = voice('l14-04m.mp3');
const l14_04c = voice('l14-04c.mp3');
const l14_04e = voice('l14-04e.mp3');
const l14_05m = voice('l14-05m.mp3');
const l14_05c = voice('l14-05c.mp3');
const l14_05e = voice('l14-05e.mp3');
const l14_06m = voice('l14-06m.mp3');
const l14_06c = voice('l14-06c.mp3');
const l14_06e = voice('l14-06e.mp3');
const l14_07m = voice('l14-07m.mp3');
const l14_07c = voice('l14-07c.mp3');
const l14_07e = voice('l14-07e.mp3');
const l14_08m = voice('l14-08m.mp3');
const l14_08c = voice('l14-08c.mp3');
const l14_08e = voice('l14-08e.mp3');
const l14_09m = voice('l14-09m.mp3');
const l14_09c = voice('l14-09c.mp3');
const l14_09e = voice('l14-09e.mp3');
const l14_10m = voice('l14-10m.mp3');
const l14_10c = voice('l14-10c.mp3');
const l14_10e = voice('l14-10e.mp3');
const l14_11m = voice('l14-11m.mp3');
const l14_11c = voice('l14-11c.mp3');
const l14_11e = voice('l14-11e.mp3');
const l14_12m = voice('l14-12m.mp3');
const l14_12c = voice('l14-12c.mp3');
const l14_12e = voice('l14-12e.mp3');
const l14_13m = voice('l14-13m.mp3');
const l14_13c = voice('l14-13c.mp3');
const l14_13e = voice('l14-13e.mp3');
const l18_02m = voice('l18-02m.mp3');
const l18_02c = voice('l18-02c.mp3');
const l18_02e = voice('l18-02e.mp3');
const l18_03m = voice('l18-03m.mp3');
const l18_03c = voice('l18-03c.mp3');
const l18_03e = voice('l18-03e.mp3');
const l18_04m = voice('l18-04m.mp3');
const l18_04c = voice('l18-04c.mp3');
const l18_04e = voice('l18-04e.mp3');
const l18_05m = voice('l18-05m.mp3');
const l18_05c = voice('l18-05c.mp3');
const l18_05e = voice('l18-05e.mp3');
const l18_06m = voice('l18-06m.mp3');
const l18_06c = voice('l18-06c.mp3');
const l18_06e = voice('l18-06e.mp3');
const l18_07m = voice('l18-07m.mp3');
const l18_07c = voice('l18-07c.mp3');
const l18_07e = voice('l18-07e.mp3');
const l18_08m = voice('l18-08m.mp3');
const l18_08c = voice('l18-08c.mp3');
const l18_08e = voice('l18-08e.mp3');
const l18_09m = voice('l18-09m.mp3');
const l18_09c = voice('l18-09c.mp3');
const l18_09e = voice('l18-09e.mp3');
const l21_02m = voice('l21-02m.mp3');
const l21_02c = voice('l21-02c.mp3');
const l21_02e = voice('l21-02e.mp3');
const l21_03m = voice('l21-03m.mp3');
const l21_03c = voice('l21-03c.mp3');
const l21_03e = voice('l21-03e.mp3');
const l21_04m = voice('l21-04m.mp3');
const l21_04c = voice('l21-04c.mp3');
const l21_04e = voice('l21-04e.mp3');
const l21_05m = voice('l21-05m.mp3');
const l21_05c = voice('l21-05c.mp3');
const l21_05e = voice('l21-05e.mp3');
const l21_06m = voice('l21-06m.mp3');
const l21_06c = voice('l21-06c.mp3');
const l21_06e = voice('l21-06e.mp3');
const l21_07m = voice('l21-07m.mp3');
const l21_07c = voice('l21-07c.mp3');
const l21_07e = voice('l21-07e.mp3');
const l21_08m = voice('l21-08m.mp3');
const l21_08c = voice('l21-08c.mp3');
const l21_08e = voice('l21-08e.mp3');
const l21_09m = voice('l21-09m.mp3');
const l21_09c = voice('l21-09c.mp3');
const l21_09e = voice('l21-09e.mp3');
const l21_10m = voice('l21-10m.mp3');
const l21_10c = voice('l21-10c.mp3');
const l21_10e = voice('l21-10e.mp3');
const l21_11m = voice('l21-11m.mp3');
const l21_11c = voice('l21-11c.mp3');
const l21_11e = voice('l21-11e.mp3');
const l21_12m = voice('l21-12m.mp3');
const l21_12c = voice('l21-12c.mp3');
const l21_12e = voice('l21-12e.mp3');
const l21_13m = voice('l21-13m.mp3');
const l21_13c = voice('l21-13c.mp3');
const l21_13e = voice('l21-13e.mp3');
const l21_14m = voice('l21-14m.mp3');
const l21_14c = voice('l21-14c.mp3');
const l21_14e = voice('l21-14e.mp3');
const l21_15m = voice('l21-15m.mp3');
const l21_15c = voice('l21-15c.mp3');
const l21_15e = voice('l21-15e.mp3');
const l21_16m = voice('l21-16m.mp3');
const l21_16c = voice('l21-16c.mp3');
const l21_16e = voice('l21-16e.mp3');
const l21_17m = voice('l21-17m.mp3');
const l21_17c = voice('l21-17c.mp3');
const l21_17e = voice('l21-17e.mp3');
const l21_18m = voice('l21-18m.mp3');
const l21_18c = voice('l21-18c.mp3');
const l21_18e = voice('l21-18e.mp3');
const l21_19m = voice('l21-19m.mp3');
const l21_19c = voice('l21-19c.mp3');
const l21_19e = voice('l21-19e.mp3');
const l21_20m = voice('l21-20m.mp3');
const l21_20c = voice('l21-20c.mp3');
const l21_20e = voice('l21-20e.mp3');
const l21_21m = voice('l21-21m.mp3');
const l21_21c = voice('l21-21c.mp3');
const l21_21e = voice('l21-21e.mp3');
const apm_02m = voice('apm-02m.mp3');
const apm_02c = voice('apm-02c.mp3');
const apm_02e = voice('apm-02e.mp3');
const apm_03m = voice('apm-03m.mp3');
const apm_03c = voice('apm-03c.mp3');
const apm_03e = voice('apm-03e.mp3');
const apm_04m = voice('apm-04m.mp3');
const apm_04c = voice('apm-04c.mp3');
const apm_04e = voice('apm-04e.mp3');
const apm_05m = voice('apm-05m.mp3');
const apm_05c = voice('apm-05c.mp3');
const apm_05e = voice('apm-05e.mp3');
const apm_06m = voice('apm-06m.mp3');
const apm_06c = voice('apm-06c.mp3');
const apm_06e = voice('apm-06e.mp3');
const apm_07m = voice('apm-07m.mp3');
const apm_07c = voice('apm-07c.mp3');
const apm_07e = voice('apm-07e.mp3');
const apm_08m = voice('apm-08m.mp3');
const apm_08c = voice('apm-08c.mp3');
const apm_08e = voice('apm-08e.mp3');
const apm_09m = voice('apm-09m.mp3');
const apm_09c = voice('apm-09c.mp3');
const apm_09e = voice('apm-09e.mp3');

export type Announcement = { m: string; c: string; e: string };
import type { LineId } from '../logic/lines';

export const WELCOME: Announcement = { m: welcome_m, c: welcome_c, e: welcome_e };

const ARRIVALS_LINE1: (Announcement | null)[] = [
  null,
  { m: s02m, c: s02c, e: s02e },
  { m: s03m, c: s03c, e: s03e },
  { m: s04m, c: s04c, e: s04e },
  { m: s05m, c: s05c, e: s05e },
  { m: s06m, c: s06c, e: s06e },
  { m: s07m, c: s07c, e: s07e },
  { m: s08m, c: s08c, e: s08e },
  { m: s09m, c: s09c, e: s09e },
  { m: s10m, c: s10c, e: s10e },
  { m: s11m, c: s11c, e: s11e },
  { m: s12m, c: s12c, e: s12e },
  { m: s13m, c: s13c, e: s13e },
  { m: s14m, c: s14c, e: s14e },
  { m: s15m, c: s15c, e: s15e },
  { m: s16m, c: s16c, e: s16e },
];

const NEXT_STOPS_LINE1: (Announcement | null)[] = [
  null,
  { m: n02m, c: n02c, e: n02e },
  { m: n03m, c: n03c, e: n03e },
  { m: n04m, c: n04c, e: n04e },
  { m: n05m, c: n05c, e: n05e },
  { m: n06m, c: n06c, e: n06e },
  { m: n07m, c: n07c, e: n07e },
  { m: n08m, c: n08c, e: n08e },
  { m: n09m, c: n09c, e: n09e },
  { m: n10m, c: n10c, e: n10e },
  { m: n11m, c: n11c, e: n11e },
  { m: n12m, c: n12c, e: n12e },
  { m: n13m, c: n13c, e: n13e },
  { m: n14m, c: n14c, e: n14e },
  { m: n15m, c: n15c, e: n15e },
  { m: n16m, c: n16c, e: n16e },
];

export const ARRIVALS_BY_LINE: Partial<Record<LineId, (Announcement | null)[]>> = {
  line1: ARRIVALS_LINE1,
  line2: [
  null,
  { m: l2_02m, c: l2_02c, e: l2_02e },
  { m: l2_03m, c: l2_03c, e: l2_03e },
  { m: l2_04m, c: l2_04c, e: l2_04e },
  { m: l2_05m, c: l2_05c, e: l2_05e },
  { m: l2_06m, c: l2_06c, e: l2_06e },
  { m: l2_07m, c: l2_07c, e: l2_07e },
  { m: l2_08m, c: l2_08c, e: l2_08e },
  { m: l2_09m, c: l2_09c, e: l2_09e },
  { m: l2_10m, c: l2_10c, e: l2_10e },
  { m: l2_11m, c: l2_11c, e: l2_11e },
  { m: l2_12m, c: l2_12c, e: l2_12e },
  { m: l2_13m, c: l2_13c, e: l2_13e },
  { m: l2_14m, c: l2_14c, e: l2_14e },
  { m: l2_15m, c: l2_15c, e: l2_15e },
  { m: l2_16m, c: l2_16c, e: l2_16e },
  { m: l2_17m, c: l2_17c, e: l2_17e },
  { m: l2_18m, c: l2_18c, e: l2_18e },
  { m: l2_19m, c: l2_19c, e: l2_19e },
  { m: l2_20m, c: l2_20c, e: l2_20e },
  { m: l2_21m, c: l2_21c, e: l2_21e },
  { m: l2_22m, c: l2_22c, e: l2_22e },
  { m: l2_23m, c: l2_23c, e: l2_23e },
  { m: l2_24m, c: l2_24c, e: l2_24e },
  ],
  line3: [
  null,
  { m: l3_02m, c: l3_02c, e: l3_02e },
  { m: l3_03m, c: l3_03c, e: l3_03e },
  { m: l3_04m, c: l3_04c, e: l3_04e },
  { m: l3_05m, c: l3_05c, e: l3_05e },
  { m: l3_06m, c: l3_06c, e: l3_06e },
  { m: l3_07m, c: l3_07c, e: l3_07e },
  { m: l3_08m, c: l3_08c, e: l3_08e },
  { m: l3_09m, c: l3_09c, e: l3_09e },
  { m: l3_10m, c: l3_10c, e: l3_10e },
  { m: l3_11m, c: l3_11c, e: l3_11e },
  { m: l3_12m, c: l3_12c, e: l3_12e },
  { m: l3_13m, c: l3_13c, e: l3_13e },
  { m: l3_14m, c: l3_14c, e: l3_14e },
  { m: l3_15m, c: l3_15c, e: l3_15e },
  { m: l3_16m, c: l3_16c, e: l3_16e },
  { m: l3_17m, c: l3_17c, e: l3_17e },
  { m: l3_18m, c: l3_18c, e: l3_18e },
  { m: l3_19m, c: l3_19c, e: l3_19e },
  { m: l3_20m, c: l3_20c, e: l3_20e },
  { m: l3_21m, c: l3_21c, e: l3_21e },
  { m: l3_22m, c: l3_22c, e: l3_22e },
  { m: l3_23m, c: l3_23c, e: l3_23e },
  { m: l3_24m, c: l3_24c, e: l3_24e },
  { m: l3_25m, c: l3_25c, e: l3_25e },
  { m: l3_26m, c: l3_26c, e: l3_26e },
  { m: l3_27m, c: l3_27c, e: l3_27e },
  { m: l3_28m, c: l3_28c, e: l3_28e },
  { m: l3_29m, c: l3_29c, e: l3_29e },
  { m: l3_30m, c: l3_30c, e: l3_30e },
  ],
  line4: [
  null,
  { m: l4_02m, c: l4_02c, e: l4_02e },
  { m: l4_03m, c: l4_03c, e: l4_03e },
  { m: l4_04m, c: l4_04c, e: l4_04e },
  { m: l4_05m, c: l4_05c, e: l4_05e },
  { m: l4_06m, c: l4_06c, e: l4_06e },
  { m: l4_07m, c: l4_07c, e: l4_07e },
  { m: l4_08m, c: l4_08c, e: l4_08e },
  { m: l4_09m, c: l4_09c, e: l4_09e },
  { m: l4_10m, c: l4_10c, e: l4_10e },
  { m: l4_11m, c: l4_11c, e: l4_11e },
  { m: l4_12m, c: l4_12c, e: l4_12e },
  { m: l4_13m, c: l4_13c, e: l4_13e },
  { m: l4_14m, c: l4_14c, e: l4_14e },
  { m: l4_15m, c: l4_15c, e: l4_15e },
  { m: l4_16m, c: l4_16c, e: l4_16e },
  { m: l4_17m, c: l4_17c, e: l4_17e },
  ],
  line5: [
  null,
  { m: l5_02m, c: l5_02c, e: l5_02e },
  { m: l5_03m, c: l5_03c, e: l5_03e },
  { m: l5_04m, c: l5_04c, e: l5_04e },
  { m: l5_05m, c: l5_05c, e: l5_05e },
  { m: l5_06m, c: l5_06c, e: l5_06e },
  { m: l5_07m, c: l5_07c, e: l5_07e },
  { m: l5_08m, c: l5_08c, e: l5_08e },
  { m: l5_09m, c: l5_09c, e: l5_09e },
  { m: l5_10m, c: l5_10c, e: l5_10e },
  { m: l5_11m, c: l5_11c, e: l5_11e },
  { m: l5_12m, c: l5_12c, e: l5_12e },
  { m: l5_13m, c: l5_13c, e: l5_13e },
  { m: l5_14m, c: l5_14c, e: l5_14e },
  { m: l5_15m, c: l5_15c, e: l5_15e },
  { m: l5_16m, c: l5_16c, e: l5_16e },
  { m: l5_17m, c: l5_17c, e: l5_17e },
  { m: l5_18m, c: l5_18c, e: l5_18e },
  { m: l5_19m, c: l5_19c, e: l5_19e },
  { m: l5_20m, c: l5_20c, e: l5_20e },
  { m: l5_21m, c: l5_21c, e: l5_21e },
  { m: l5_22m, c: l5_22c, e: l5_22e },
  { m: l5_23m, c: l5_23c, e: l5_23e },
  { m: l5_24m, c: l5_24c, e: l5_24e },
  ],
  line6: [
  null,
  { m: l6_02m, c: l6_02c, e: l6_02e },
  { m: l6_03m, c: l6_03c, e: l6_03e },
  { m: l6_04m, c: l6_04c, e: l6_04e },
  { m: l6_05m, c: l6_05c, e: l6_05e },
  { m: l6_06m, c: l6_06c, e: l6_06e },
  { m: l6_07m, c: l6_07c, e: l6_07e },
  { m: l6_08m, c: l6_08c, e: l6_08e },
  { m: l6_09m, c: l6_09c, e: l6_09e },
  { m: l6_10m, c: l6_10c, e: l6_10e },
  { m: l6_11m, c: l6_11c, e: l6_11e },
  { m: l6_12m, c: l6_12c, e: l6_12e },
  { m: l6_13m, c: l6_13c, e: l6_13e },
  { m: l6_14m, c: l6_14c, e: l6_14e },
  { m: l6_15m, c: l6_15c, e: l6_15e },
  { m: l6_16m, c: l6_16c, e: l6_16e },
  { m: l6_17m, c: l6_17c, e: l6_17e },
  { m: l6_18m, c: l6_18c, e: l6_18e },
  { m: l6_19m, c: l6_19c, e: l6_19e },
  { m: l6_20m, c: l6_20c, e: l6_20e },
  { m: l6_21m, c: l6_21c, e: l6_21e },
  { m: l6_22m, c: l6_22c, e: l6_22e },
  { m: l6_23m, c: l6_23c, e: l6_23e },
  { m: l6_24m, c: l6_24c, e: l6_24e },
  { m: l6_25m, c: l6_25c, e: l6_25e },
  { m: l6_26m, c: l6_26c, e: l6_26e },
  { m: l6_27m, c: l6_27c, e: l6_27e },
  { m: l6_28m, c: l6_28c, e: l6_28e },
  { m: l6_29m, c: l6_29c, e: l6_29e },
  { m: l6_30m, c: l6_30c, e: l6_30e },
  { m: l6_31m, c: l6_31c, e: l6_31e },
  ],
  line7: [
  null,
  { m: l7_02m, c: l7_02c, e: l7_02e },
  { m: l7_03m, c: l7_03c, e: l7_03e },
  { m: l7_04m, c: l7_04c, e: l7_04e },
  { m: l7_05m, c: l7_05c, e: l7_05e },
  { m: l7_06m, c: l7_06c, e: l7_06e },
  { m: l7_07m, c: l7_07c, e: l7_07e },
  { m: l7_08m, c: l7_08c, e: l7_08e },
  { m: l7_09m, c: l7_09c, e: l7_09e },
  ],
  line8: [
  null,
  { m: l8_02m, c: l8_02c, e: l8_02e },
  { m: l8_03m, c: l8_03c, e: l8_03e },
  { m: l8_04m, c: l8_04c, e: l8_04e },
  { m: l8_05m, c: l8_05c, e: l8_05e },
  { m: l8_06m, c: l8_06c, e: l8_06e },
  { m: l8_07m, c: l8_07c, e: l8_07e },
  { m: l8_08m, c: l8_08c, e: l8_08e },
  { m: l8_09m, c: l8_09c, e: l8_09e },
  { m: l8_10m, c: l8_10c, e: l8_10e },
  { m: l8_11m, c: l8_11c, e: l8_11e },
  { m: l8_12m, c: l8_12c, e: l8_12e },
  { m: l8_13m, c: l8_13c, e: l8_13e },
  { m: l8_14m, c: l8_14c, e: l8_14e },
  { m: l8_15m, c: l8_15c, e: l8_15e },
  { m: l8_16m, c: l8_16c, e: l8_16e },
  { m: l8_17m, c: l8_17c, e: l8_17e },
  { m: l8_18m, c: l8_18c, e: l8_18e },
  { m: l8_19m, c: l8_19c, e: l8_19e },
  { m: l8_20m, c: l8_20c, e: l8_20e },
  { m: l8_21m, c: l8_21c, e: l8_21e },
  { m: l8_22m, c: l8_22c, e: l8_22e },
  { m: l8_23m, c: l8_23c, e: l8_23e },
  { m: l8_24m, c: l8_24c, e: l8_24e },
  { m: l8_25m, c: l8_25c, e: l8_25e },
  { m: l8_26m, c: l8_26c, e: l8_26e },
  ],
  line9: [
  null,
  { m: l9_02m, c: l9_02c, e: l9_02e },
  { m: l9_03m, c: l9_03c, e: l9_03e },
  { m: l9_04m, c: l9_04c, e: l9_04e },
  { m: l9_05m, c: l9_05c, e: l9_05e },
  { m: l9_06m, c: l9_06c, e: l9_06e },
  { m: l9_07m, c: l9_07c, e: l9_07e },
  { m: l9_08m, c: l9_08c, e: l9_08e },
  { m: l9_09m, c: l9_09c, e: l9_09e },
  { m: l9_10m, c: l9_10c, e: l9_10e },
  ],
  line10: [
  null,
  { m: l10_02m, c: l10_02c, e: l10_02e },
  { m: l10_03m, c: l10_03c, e: l10_03e },
  { m: l10_04m, c: l10_04c, e: l10_04e },
  { m: l10_05m, c: l10_05c, e: l10_05e },
  { m: l10_06m, c: l10_06c, e: l10_06e },
  { m: l10_07m, c: l10_07c, e: l10_07e },
  { m: l10_08m, c: l10_08c, e: l10_08e },
  { m: l10_09m, c: l10_09c, e: l10_09e },
  ],
  line11: [
  null,
  { m: l11_02m, c: l11_02c, e: l11_02e },
  { m: l11_03m, c: l11_03c, e: l11_03e },
  { m: l11_04m, c: l11_04c, e: l11_04e },
  { m: l11_05m, c: l11_05c, e: l11_05e },
  { m: l11_06m, c: l11_06c, e: l11_06e },
  { m: l11_07m, c: l11_07c, e: l11_07e },
  { m: l11_08m, c: l11_08c, e: l11_08e },
  { m: l11_09m, c: l11_09c, e: l11_09e },
  { m: l11_10m, c: l11_10c, e: l11_10e },
  { m: l11_11m, c: l11_11c, e: l11_11e },
  { m: l11_12m, c: l11_12c, e: l11_12e },
  { m: l11_13m, c: l11_13c, e: l11_13e },
  { m: l11_14m, c: l11_14c, e: l11_14e },
  { m: l11_15m, c: l11_15c, e: l11_15e },
  { m: l11_16m, c: l11_16c, e: l11_16e },
  { m: l11_17m, c: l11_17c, e: l11_17e },
  { m: l11_18m, c: l11_18c, e: l11_18e },
  { m: l11_19m, c: l11_19c, e: l11_19e },
  { m: l11_20m, c: l11_20c, e: l11_20e },
  { m: l11_21m, c: l11_21c, e: l11_21e },
  { m: l11_22m, c: l11_22c, e: l11_22e },
  { m: l11_23m, c: l11_23c, e: l11_23e },
  { m: l11_24m, c: l11_24c, e: l11_24e },
  ],
  line12: [
  null,
  { m: l12_02m, c: l12_02c, e: l12_02e },
  { m: l12_03m, c: l12_03c, e: l12_03e },
  { m: l12_04m, c: l12_04c, e: l12_04e },
  { m: l12_05m, c: l12_05c, e: l12_05e },
  { m: l12_06m, c: l12_06c, e: l12_06e },
  { m: l12_07m, c: l12_07c, e: l12_07e },
  { m: l12_08m, c: l12_08c, e: l12_08e },
  { m: l12_09m, c: l12_09c, e: l12_09e },
  { m: l12_10m, c: l12_10c, e: l12_10e },
  ],
  line13: [
  null,
  { m: l13_02m, c: l13_02c, e: l13_02e },
  { m: l13_03m, c: l13_03c, e: l13_03e },
  { m: l13_04m, c: l13_04c, e: l13_04e },
  { m: l13_05m, c: l13_05c, e: l13_05e },
  { m: l13_06m, c: l13_06c, e: l13_06e },
  { m: l13_07m, c: l13_07c, e: l13_07e },
  { m: l13_08m, c: l13_08c, e: l13_08e },
  { m: l13_09m, c: l13_09c, e: l13_09e },
  { m: l13_10m, c: l13_10c, e: l13_10e },
  { m: l13_11m, c: l13_11c, e: l13_11e },
  ],
  line14: [
  null,
  { m: l14_02m, c: l14_02c, e: l14_02e },
  { m: l14_03m, c: l14_03c, e: l14_03e },
  { m: l14_04m, c: l14_04c, e: l14_04e },
  { m: l14_05m, c: l14_05c, e: l14_05e },
  { m: l14_06m, c: l14_06c, e: l14_06e },
  { m: l14_07m, c: l14_07c, e: l14_07e },
  { m: l14_08m, c: l14_08c, e: l14_08e },
  { m: l14_09m, c: l14_09c, e: l14_09e },
  { m: l14_10m, c: l14_10c, e: l14_10e },
  { m: l14_11m, c: l14_11c, e: l14_11e },
  { m: l14_12m, c: l14_12c, e: l14_12e },
  { m: l14_13m, c: l14_13c, e: l14_13e },
  ],
  line18: [
  null,
  { m: l18_02m, c: l18_02c, e: l18_02e },
  { m: l18_03m, c: l18_03c, e: l18_03e },
  { m: l18_04m, c: l18_04c, e: l18_04e },
  { m: l18_05m, c: l18_05c, e: l18_05e },
  { m: l18_06m, c: l18_06c, e: l18_06e },
  { m: l18_07m, c: l18_07c, e: l18_07e },
  { m: l18_08m, c: l18_08c, e: l18_08e },
  { m: l18_09m, c: l18_09c, e: l18_09e },
  ],
  line21: [
  null,
  { m: l21_02m, c: l21_02c, e: l21_02e },
  { m: l21_03m, c: l21_03c, e: l21_03e },
  { m: l21_04m, c: l21_04c, e: l21_04e },
  { m: l21_05m, c: l21_05c, e: l21_05e },
  { m: l21_06m, c: l21_06c, e: l21_06e },
  { m: l21_07m, c: l21_07c, e: l21_07e },
  { m: l21_08m, c: l21_08c, e: l21_08e },
  { m: l21_09m, c: l21_09c, e: l21_09e },
  { m: l21_10m, c: l21_10c, e: l21_10e },
  { m: l21_11m, c: l21_11c, e: l21_11e },
  { m: l21_12m, c: l21_12c, e: l21_12e },
  { m: l21_13m, c: l21_13c, e: l21_13e },
  { m: l21_14m, c: l21_14c, e: l21_14e },
  { m: l21_15m, c: l21_15c, e: l21_15e },
  { m: l21_16m, c: l21_16c, e: l21_16e },
  { m: l21_17m, c: l21_17c, e: l21_17e },
  { m: l21_18m, c: l21_18c, e: l21_18e },
  { m: l21_19m, c: l21_19c, e: l21_19e },
  { m: l21_20m, c: l21_20c, e: l21_20e },
  { m: l21_21m, c: l21_21c, e: l21_21e },
  ],
  apm: [
  null,
  { m: apm_02m, c: apm_02c, e: apm_02e },
  { m: apm_03m, c: apm_03c, e: apm_03e },
  { m: apm_04m, c: apm_04c, e: apm_04e },
  { m: apm_05m, c: apm_05c, e: apm_05e },
  { m: apm_06m, c: apm_06c, e: apm_06e },
  { m: apm_07m, c: apm_07c, e: apm_07e },
  { m: apm_08m, c: apm_08c, e: apm_08e },
  { m: apm_09m, c: apm_09c, e: apm_09e },
  ],
};

export const NEXT_STOPS_BY_LINE: Partial<Record<LineId, (Announcement | null)[]>> = {
  line1: NEXT_STOPS_LINE1,
};

export const arrivalsOf = (line: LineId): (Announcement | null)[] => ARRIVALS_BY_LINE[line] ?? [];
export const nextStopsOf = (line: LineId): (Announcement | null)[] => NEXT_STOPS_BY_LINE[line] ?? [];

export const WORD_CLIPS: string[] = [w_apple, w_banana, w_cat, w_dog, w_egg, w_fish, w_grapes, w_horse, w_icecream, w_juice, w_kite, w_lion, w_monkey, w_nose, w_orange];
