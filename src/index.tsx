'use client';

import {
  createContext, forwardRef, useContext, useEffect, useId, useRef,
  type ComponentPropsWithoutRef, type HTMLAttributes, type KeyboardEvent, type ReactNode,
} from 'react';

function cx(base: string, className?: string) {
  return className ? `${base} ${className}` : base;
}

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';
export type ControlSize = 'sm' | 'md' | 'lg';
export type Space = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16;
export type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: ButtonVariant;
  size?: ControlSize;
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, type = 'button', size = 'md', variant = 'primary', loading, disabled, children, ...props }, ref,
) {
  return <button {...props} ref={ref} className={cx('wds-button', className)} type={type} data-size={size}
    data-variant={variant} disabled={disabled || loading} aria-busy={loading || undefined}>
    {loading && <span className="wds-spinner" aria-hidden="true" />}
    {children}
  </button>;
});

export type IconButtonProps = Omit<ButtonProps, 'aria-label' | 'children'> & { label: string; children: ReactNode };
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, children, className, loading, variant = 'quiet', ...props }, ref,
) {
  return <Button {...props} ref={ref} className={cx('wds-icon-button', className)} variant={variant}
    aria-label={label} loading={loading}>{!loading && <span aria-hidden="true">{children}</span>}</Button>;
});

type FieldContext = { id: string; descriptionId?: string; invalid: boolean; required: boolean };
const FieldIds = createContext<FieldContext | null>(null);

export type FieldProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  label: string; hint?: string; error?: string; required?: boolean; children: ReactNode;
};
export function Field({ id, label, hint, error, required = false, className, children, ...props }: FieldProps) {
  const generated = useId();
  const inputId = id ?? `wds-field-${generated}`;
  const descriptionId = [hint && `${inputId}-hint`, error && `${inputId}-error`].filter(Boolean).join(' ') || undefined;
  return <FieldIds.Provider value={{ id: inputId, descriptionId, invalid: Boolean(error), required }}>
    <div {...props} className={cx('wds-field', className)}>
      <label htmlFor={inputId}>{label}{required && <span className="wds-field-marker" aria-hidden="true"> *</span>}</label>
      {children}
      {hint && <div id={`${inputId}-hint`} className="wds-hint">{hint}</div>}
      {error && <div id={`${inputId}-error`} className="wds-field-error">{error}</div>}
    </div>
  </FieldIds.Provider>;
}

function useControl(props: { id?: string; required?: boolean; 'aria-describedby'?: string; 'aria-invalid'?: ComponentPropsWithoutRef<'input'>['aria-invalid'] }) {
  const field = useContext(FieldIds);
  return {
    id: field?.id ?? props.id,
    required: props.required ?? field?.required,
    'aria-describedby': [props['aria-describedby'], field?.descriptionId].filter(Boolean).join(' ') || undefined,
    'aria-invalid': props['aria-invalid'] ?? (field?.invalid || undefined),
  };
}

export const TextInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'>>(function TextInput(
  { className, ...props }, ref,
) {
  return <input {...props} {...useControl(props)} ref={ref} className={cx('wds-control', className)} />;
});
export const TextArea = forwardRef<HTMLTextAreaElement, ComponentPropsWithoutRef<'textarea'>>(function TextArea(
  { className, rows = 3, ...props }, ref,
) {
  return <textarea {...props} {...useControl(props)} ref={ref} rows={rows} className={cx('wds-control', className)} />;
});
export const Select = forwardRef<HTMLSelectElement, ComponentPropsWithoutRef<'select'>>(function Select(
  { className, children, ...props }, ref,
) {
  return <select {...props} {...useControl(props)} ref={ref} className={cx('wds-control', className)}>{children}</select>;
});

export type ChoiceProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'children'> & { label: string };
export function Checkbox({ label, className, ...props }: ChoiceProps) {
  return <label className={cx('wds-choice', className)}><input {...props} type="checkbox" /><span>{label}</span></label>;
}
export function Radio({ label, className, ...props }: ChoiceProps) {
  return <label className={cx('wds-choice', className)}><input {...props} type="radio" /><span>{label}</span></label>;
}
export function Switch({ label, className, ...props }: ChoiceProps) {
  return <label className={cx('wds-choice wds-switch', className)}>
    <input {...props} type="checkbox" role="switch" /><span className="wds-switch-track" aria-hidden="true" /><span>{label}</span>
  </label>;
}

export function Badge({ tone = 'neutral', className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return <span {...props} className={cx('wds-badge', className)} data-tone={tone} />;
}

export type InlineNoticeProps = HTMLAttributes<HTMLDivElement> & {
  tone?: Tone; heading?: string; announce?: 'polite' | 'assertive';
};
export function InlineNotice({ tone = 'info', heading, announce, className, children, ...props }: InlineNoticeProps) {
  return <div {...props} className={cx('wds-notice', className)} data-tone={tone}
    role={announce ? (announce === 'assertive' ? 'alert' : 'status') : props.role}>
    {heading && <strong>{heading}</strong>}
    {children && <div>{children}</div>}
  </div>;
}

export type StatusPanelProps = HTMLAttributes<HTMLDivElement> & {
  kind: 'loading' | 'empty' | 'error' | 'success'; heading: string; action?: ReactNode;
};
export function StatusPanel({ kind, heading, action, className, children, ...props }: StatusPanelProps) {
  return <div {...props} className={cx('wds-status', className)} data-kind={kind}>
    <div role={kind === 'error' ? 'alert' : 'status'}>
      <span className="wds-status-symbol" aria-hidden="true">
        {kind === 'loading' ? <span className="wds-spinner" /> : { empty: '–', error: '!', success: '✓' }[kind]}
      </span>
      <strong>{heading}</strong>
      {children && <div className="wds-status-copy">{children}</div>}
    </div>
    {action}
  </div>;
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} className={cx('wds-skeleton', className)} aria-hidden="true" />;
}

export type ProgressProps = Omit<ComponentPropsWithoutRef<'progress'>, 'aria-label'> & { label: string };
export function Progress({ label, className, max = 100, ...props }: ProgressProps) {
  return <progress {...props} className={cx('wds-progress', className)} aria-label={label} max={max} />;
}

export type DialogProps = {
  open: boolean;
  onDismiss: () => void;
  title: string;
  description?: string;
  closeLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
};
export function Dialog({ open, onDismiss, title, description, closeLabel = 'Close', children, footer }: DialogProps) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return <dialog ref={ref} className="wds-dialog" aria-labelledby={`${id}-title`}
    aria-describedby={description ? `${id}-description` : undefined}
    onCancel={(event) => { event.preventDefault(); onDismiss(); }}
    onClose={() => { if (open && !ref.current?.open) onDismiss(); }}>
    <header className="wds-dialog-header">
      <div><h2 id={`${id}-title`}>{title}</h2>{description && <p id={`${id}-description`}>{description}</p>}</div>
      <IconButton label={closeLabel} onClick={onDismiss}>×</IconButton>
    </header>
    <div className="wds-dialog-body">{children}</div>
    {footer && <footer className="wds-dialog-footer">{footer}</footer>}
  </dialog>;
}

export type TabItem = { id: string; label: string; content: ReactNode; disabled?: boolean };
export type TabsProps = { label: string; items: readonly TabItem[]; value: string; onChange: (value: string) => void };
export function Tabs({ label, items, value, onChange }: TabsProps) {
  const group = useId();
  const enabled = items.filter(item => !item.disabled);
  const current = enabled.some(item => item.id === value) ? value : enabled[0]?.id;
  function navigate(event: KeyboardEvent<HTMLButtonElement>, from: string) {
    const position = enabled.findIndex(item => item.id === from);
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const next = {
      ArrowRight: (position + (rtl ? -1 : 1) + enabled.length) % enabled.length,
      ArrowLeft: (position + (rtl ? 1 : -1) + enabled.length) % enabled.length,
      Home: 0,
      End: enabled.length - 1,
    }[event.key];
    if (next === undefined || !enabled[next]) return;
    event.preventDefault();
    const target = enabled[next].id;
    event.currentTarget.ownerDocument.getElementById(`${group}-tab-${target}`)?.focus();
    onChange(target);
  }
  return <div className="wds-tabs">
    <div className="wds-tab-list" role="tablist" aria-label={label}>
      {items.map(item => <button key={item.id} type="button" role="tab" id={`${group}-tab-${item.id}`}
        aria-controls={`${group}-panel-${item.id}`} aria-selected={item.id === current}
        tabIndex={item.id === current ? 0 : -1} disabled={item.disabled}
        onClick={() => onChange(item.id)} onKeyDown={event => navigate(event, item.id)}>{item.label}</button>)}
    </div>
    {items.map(item => <div key={item.id} role="tabpanel" className="wds-tab-panel" id={`${group}-panel-${item.id}`}
      aria-labelledby={`${group}-tab-${item.id}`} hidden={item.id !== current} tabIndex={0}>{item.content}</div>)}
  </div>;
}

type LayoutProps = HTMLAttributes<HTMLDivElement> & { gap?: Space };
export function Stack({ gap = 4, className, ...props }: LayoutProps) {
  return <div {...props} className={cx('wds-stack', className)} data-gap={gap} />;
}
export function Inline({ gap = 3, className, ...props }: LayoutProps) {
  return <div {...props} className={cx('wds-inline', className)} data-gap={gap} />;
}
export function Grid({ gap = 4, className, ...props }: LayoutProps) {
  return <div {...props} className={cx('wds-grid', className)} data-gap={gap} />;
}
export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cx('wds-container', className)} />;
}
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cx('wds-card', className)} />;
}
export function Disclosure({ summary, className, children, ...props }: Omit<ComponentPropsWithoutRef<'details'>, 'children'> & {
  summary: string; children: ReactNode;
}) {
  return <details {...props} className={cx('wds-disclosure', className)}><summary>{summary}</summary><div>{children}</div></details>;
}
export function DataTable({ className, caption, children, ...props }: ComponentPropsWithoutRef<'table'> & { caption: string }) {
  return <div className="wds-table-scroll" tabIndex={0} role="region" aria-label={caption}>
    <table {...props} className={cx('wds-table', className)}><caption>{caption}</caption>{children}</table>
  </div>;
}
