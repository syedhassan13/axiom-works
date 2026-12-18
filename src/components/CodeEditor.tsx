'use client';
import { useRef } from 'react';

/** Lightweight, dependency-free code editor: line numbers, Tab indentation, auto-indent after ':'. */
export function CodeEditor({ value, onChange, rows = 10, readOnly = false }: { value: string; onChange: (v: string) => void; rows?: number; readOnly?: boolean }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const lines = Math.max(rows, value.split('\n').length);
  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    const { selectionStart: s, selectionEnd: en } = ta;
    if (e.key === 'Tab') {
      e.preventDefault();
      onChange(value.slice(0, s) + '    ' + value.slice(en));
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 4; });
    } else if (e.key === 'Enter') {
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      const cur = value.slice(lineStart, s);
      const indent = cur.match(/^\s*/)![0] + (cur.trimEnd().endsWith(':') ? '    ' : '');
      e.preventDefault();
      onChange(value.slice(0, s) + '\n' + indent + value.slice(en));
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 1 + indent.length; });
    }
  };
  return (
    <div className="flex rounded-xl border-2 border-line bg-bg/70 overflow-hidden focus-within:border-[rgb(var(--brand))]">
      <div className="mono text-xs text-mute select-none py-3 pl-3 pr-2 text-right leading-6 bg-panel2/40" aria-hidden>
        {Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <textarea ref={ref} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} onKeyDown={onKey} spellCheck={false} aria-label="Code editor"
        rows={lines} className="mono text-sm leading-6 py-3 px-3 bg-transparent outline-none w-full resize-none text-ink" style={{ tabSize: 4 }} />
    </div>
  );
}
