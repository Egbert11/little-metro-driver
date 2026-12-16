export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type SaveEnvelope<T> = { version: number; savedAt: number; data: T };

export type SaveOptions<T> = {
  /** 游戏 ID，作为存档键的一部分；所有本地预览共用一个 file:// 来源，必须靠它隔开。 */
  gameId: string;
  /** 当前存档版本。只有旧数据无法安全解释时才 +1。 */
  version: number;
  /** 旧版本存档 → 当前结构；返回 null 表示无法转换。 */
  migrate?: (data: unknown, fromVersion: number) => T | null;
  /** 默认 localStorage；测试里传 memoryStorage()。 */
  storage?: StorageLike;
};

export type SaveStatus = 'empty' | 'loaded' | 'migrated' | 'unreadable' | 'newer';

/** 浏览器不可用时的内存存储，也给 Node 测试用。 */
export function memoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: key => map.get(key) ?? null,
    setItem: (key, value) => { map.set(key, String(value)); },
    removeItem: key => { map.delete(key); },
  };
}

function defaultStorage(): StorageLike {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch { /* 隐私模式等拒绝访问时退回内存 */ }
  return memoryStorage();
}

/**
 * 本地存档：一个游戏一个存档槽，数据为可 JSON 序列化的纯数据。
 * - 读到旧版本：先原样备份，再尝试 migrate；转换失败不加载，也不删除原存档。
 * - 读到更新版本（比如回退了游戏版本）：不加载，并且拒绝覆盖，避免毁掉新存档。
 */
export class SaveStore<T> {
  readonly key: string;
  status: SaveStatus = 'empty';
  private readonly options: SaveOptions<T>;
  private readonly storage: StorageLike;

  constructor(options: SaveOptions<T>) {
    this.options = options;
    this.storage = options.storage ?? defaultStorage();
    this.key = `proto-save:${options.gameId}`;
  }

  load(): T | null {
    const raw = this.storage.getItem(this.key);
    if (raw === null) { this.status = 'empty'; return null; }
    let envelope: SaveEnvelope<unknown>;
    try {
      envelope = JSON.parse(raw);
      if (typeof envelope?.version !== 'number') throw new Error('缺少版本号');
    } catch {
      this.backup(raw, 'broken');
      this.status = 'unreadable';
      return null;
    }
    if (envelope.version === this.options.version) { this.status = 'loaded'; return envelope.data as T; }
    if (envelope.version > this.options.version) { this.status = 'newer'; return null; }
    this.backup(raw, `v${envelope.version}`);
    const migrated = this.options.migrate?.(envelope.data, envelope.version) ?? null;
    this.status = migrated === null ? 'unreadable' : 'migrated';
    return migrated;
  }

  save(data: T): boolean {
    if (this.status === 'newer') return false;
    const envelope: SaveEnvelope<T> = { version: this.options.version, savedAt: Date.now(), data };
    try {
      this.storage.setItem(this.key, JSON.stringify(envelope));
      if (this.status === 'empty') this.status = 'loaded';
      return true;
    } catch {
      return false;
    }
  }

  /** 删除存档（"重新开始"）。备份不删。 */
  clear(): void {
    this.storage.removeItem(this.key);
    this.status = 'empty';
  }

  private backup(raw: string, tag: string): void {
    try { this.storage.setItem(`${this.key}:backup:${tag}`, raw); } catch { /* 空间不足时放弃备份 */ }
  }
}
