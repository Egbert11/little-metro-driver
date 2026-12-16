import { useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import styles from './components.module.css';

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

/** HUD 根层：铺满画面、默认不挡鼠标，只有里面的控件接收点击。 */
export function Hud({ children }: { children: ReactNode }) {
  return <div className={styles.hud}>{children}</div>;
}

export type CornerPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top' | 'bottom';

/** 把 HUD 元素贴到画面角落或上下居中，自动留边距并纵向堆叠。 */
export function Corner({ at, children, style }: { at: CornerPosition; children: ReactNode; style?: CSSProperties }) {
  return <div className={cx(styles.corner, styles[at])} style={style}>{children}</div>;
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'action' | 'muted' | 'danger';
  selected?: boolean;
  icon?: ReactNode;
};

export function Button({ variant = 'action', selected, icon, className, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button {...props} type={type} className={cx(styles.button, variant !== 'action' && styles[variant], selected && styles.selected, className)}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </button>
  );
}

export type PanelProps = {
  title?: ReactNode;
  /** 标题栏右侧的额外内容（关闭按钮之前）。 */
  actions?: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
  width?: number | string;
  children: ReactNode;
  style?: CSSProperties;
  /** 内容超出时在面板内部滚动，标题栏和底栏不动。默认开启。 */
  scroll?: boolean;
};

/** 面板外框：标题栏 + 内容 + 底栏。业务只往里放内容。 */
export function Panel({ title, actions, footer, onClose, width = 360, children, style, scroll = true }: PanelProps) {
  return (
    <section className={styles.panel} style={{ width, maxWidth: '100%', ...style }}>
      {(title !== undefined || actions || onClose) && (
        <header className={styles['panel-header']}>
          <strong className={styles['panel-title']}>{title}</strong>
          {actions}
          {onClose && <button type="button" className={cx(styles.button, styles.close)} aria-label="关闭" onClick={onClose}>×</button>}
        </header>
      )}
      <div className={cx(styles['panel-body'], scroll && styles.scroll)}>{children}</div>
      {footer && <footer className={styles['panel-footer']}>{footer}</footer>}
    </section>
  );
}

/** 居中弹窗：半透明遮罩 + 面板。Esc 关闭；点遮罩是否关闭由 dismissOnBackdrop 决定。 */
export function Dialog({ open, onClose, dismissOnBackdrop = true, ...panel }: PanelProps & { open: boolean; dismissOnBackdrop?: boolean }) {
  useEffect(() => {
    if (!open || !onClose) return;
    const onKey = (event: KeyboardEvent) => { if (event.code === 'Escape') { event.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className={styles.overlay} onPointerDown={event => { if (dismissOnBackdrop && event.target === event.currentTarget) onClose?.(); }}>
      <Panel {...panel} onClose={onClose} />
    </div>
  );
}

/** 独立滚动区：内容多时在区域内滚动，不撑破面板。 */
export function ScrollArea({ maxHeight, children, style }: { maxHeight?: number | string; children: ReactNode; style?: CSSProperties }) {
  return <div className={styles.scroll} style={{ maxHeight, ...style }}>{children}</div>;
}

export function Tabs<T extends string>({ value, options, onChange }: {
  value: T; options: readonly { value: T; label: ReactNode }[]; onChange: (value: T) => void;
}) {
  return (
    <div className={styles.tabs} role="tablist">
      {options.map(option => (
        <button key={option.value} type="button" role="tab" aria-selected={option.value === value}
          className={styles.tab} onClick={() => onChange(option.value)}>{option.label}</button>
      ))}
    </div>
  );
}

export type BadgeTone = 'neutral' | 'positive' | 'info' | 'rare' | 'treasure';

/** 文字标签：颜色 + 文字同时表达等级，不只靠颜色区分。 */
export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={cx(styles.badge, styles[tone])}>{children}</span>;
}

/** HUD 数值胶囊，例如「贝壳 12」。 */
export function Stat({ label, value, icon }: { label?: ReactNode; value: ReactNode; icon?: ReactNode }) {
  return (
    <div className={styles.stat}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {label !== undefined && <span className={styles['stat-label']}>{label}</span>}
      <span className={styles['stat-value']}>{value}</span>
    </div>
  );
}

/** 进度条/血条，value 取 0–1。 */
export function Bar({ value, color = '#7fae6e', width }: { value: number; color?: string; width?: number | string }) {
  const percent = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className={styles.bar} style={{ width }} role="progressbar" aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}>
      <div className={styles['bar-fill']} style={{ width: `${percent}%`, backgroundColor: color }} />
    </div>
  );
}

/** 按键提示，例如 <KeyHint keys={['E']}>捡起</KeyHint>。 */
export function KeyHint({ keys, children }: { keys: readonly string[]; children: ReactNode }) {
  return (
    <span className={styles.hint}>
      {keys.map(key => <kbd key={key} className={styles.key}>{key}</kbd>)}
      {children}
    </span>
  );
}

type Toast = { id: number; text: ReactNode };

/** 顶部自动消失的提示。用法：const toast = useToasts(); toast.show('获得贝壳'); 渲染 {toast.view}。 */
export function useToasts(durationMs = 1800) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const show = useCallback((text: ReactNode) => {
    const id = nextId.current++;
    setToasts(list => [...list.slice(-3), { id, text }]);
    setTimeout(() => setToasts(list => list.filter(toast => toast.id !== id)), durationMs);
  }, [durationMs]);
  const view = (
    <div className={styles.toasts} aria-live="polite">
      {toasts.map(toast => <div key={toast.id} className={styles.toast}>{toast.text}</div>)}
    </div>
  );
  return { show, view };
}

export function ErrorScreen({ message, detail }: { message: string; detail?: string }) {
  return (
    <div className={styles.error}>
      <Panel title="游戏出错了" width={520}>
        <p>{message}</p>
        {detail && <pre>{detail}</pre>}
        <p style={{ color: 'var(--ui-muted)', fontSize: 13 }}>把这个画面告诉 AI，它会修好。</p>
      </Panel>
    </div>
  );
}
