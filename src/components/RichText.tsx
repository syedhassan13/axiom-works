'use client';
import katex from 'katex';
import { memo, useMemo } from 'react';

const CMDS = 'frac|dfrac|sqrt|theta|Theta|pi|times|cdot|Delta|delta|alpha|beta|gamma|Gamma|lambda|Lambda|mu|rho|sigma|Sigma|omega|Omega|tau|phi|Phi|varphi|epsilon|varepsilon|eta|vec|hat|bar|overline|mathrm|text|sin|cos|tan|cot|sec|csc|log|ln|lim|sum|prod|int|infty|pm|mp|div|leq|geq|neq|approx|propto|rightarrow|Rightarrow|leftrightarrow|Leftrightarrow|circ|ldots|cdots|binom|perp|parallel|angle|equiv|oplus|neg|land|lor|cap|cup|subset|emptyset|forall|exists|mid|le|ge|ne|to|nu|xi|psi|zeta|kappa|chi|partial|nabla|left|right|quad|qquad|degree|operatorname|boldsymbol|mathbf|underline|overrightarrow|sim|cong|therefore|because|bmod|pmod|ell|hbar|dots|vdots|lt|gt';
const CMD_RE = new RegExp(`(?<![\\\\A-Za-z])(${CMDS})(?![A-Za-z])`, 'g');
/** Authors may omit the leading backslash for common LaTeX commands inside $...$ (e.g. frac{a}{b}). */
export function fixTex(src: string): string {
  return src.replace(CMD_RE, (m) => (m === 'degree' ? '^\\circ' : '\\' + m));
}

function renderTex(src: string, display: boolean): string {
  try { return katex.renderToString(fixTex(src), { throwOnError: false, displayMode: display, strict: 'ignore', output: 'html' }); }
  catch { return src; }
}
function esc(s: string) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

export function richToHtml(text: string): string {
  const slots: string[] = [];
  let t = text.replace(/\$\$([\s\S]+?)\$\$/g, (_m, a) => { slots.push(renderTex(a, true)); return `\u0000${slots.length - 1}\u0000`; });
  t = t.replace(/\$([^$\n]+?)\$/g, (_m, a) => { slots.push(renderTex(a, false)); return `\u0000${slots.length - 1}\u0000`; });
  t = esc(t);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(?<![\w*])\*([^*\n]+)\*(?![\w*])/g, '<em>$1</em>');
  const lines = t.split('\n');
  let html = ''; let inList = false;
  for (const ln of lines) {
    if (/^\s*- /.test(ln)) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${ln.replace(/^\s*- /, '')}</li>`; }
    else { if (inList) { html += '</ul>'; inList = false; } if (ln.trim()) html += `<p>${ln}</p>`; }
  }
  if (inList) html += '</ul>';
  return html.replace(/\u0000(\d+)\u0000/g, (_m, i) => slots[Number(i)]);
}

export const RichText = memo(function RichText({ text, className = '', inline = false }: { text: string; className?: string; inline?: boolean }) {
  const html = useMemo(() => {
    const h = richToHtml(text);
    return inline ? h.replace(/^<p>/, '').replace(/<\/p>$/, '') : h;
  }, [text, inline]);
  const Tag = inline ? 'span' : 'div';
  return <Tag className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
});
