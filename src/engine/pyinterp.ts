/**
 * A small, sandboxed interpreter for the Python subset taught in the FBISE HSSC-I Computer Science book
 * (Unit 3: variables, I/O, operators, if/elif/else, loops, lists, functions, turtle graphics).
 * It never uses eval/Function: student code is tokenised, parsed and interpreted here, with a step limit,
 * so it can run safely on the main thread.
 */

export class PyError extends Error {
  constructor(public kind: string, msg: string) { super(`${kind}: ${msg}`); }
}
class PyFloat { constructor(public v: number) {} }
class PyTuple { constructor(public items: any[]) {} }
class BreakSig {}
class ContinueSig {}
class ReturnSig { constructor(public v: any) {} }

export interface TurtleSeg { x1: number; y1: number; x2: number; y2: number; color: string; width: number }
export interface RunResult { output: string; error?: string; turtle: TurtleSeg[]; steps: number }
export interface RunOptions { inputs?: string[]; maxSteps?: number; /** extra host functions exposed to the program (used by games: robot commands) */ builtins?: Record<string, (args: any[], kw: Record<string, any>) => any> }

// ---------------- tokenizer ----------------
type Tok = { t: 'NAME' | 'NUM' | 'STR' | 'FSTR' | 'OP' | 'NL' | 'IND' | 'DED' | 'EOF'; v: string; line: number };
const KEYWORDS = new Set(['if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return', 'break', 'continue', 'pass', 'and', 'or', 'not', 'True', 'False', 'None', 'import', 'from', 'as', 'is', 'lambda', 'global', 'try', 'except', 'finally', 'raise', 'del']);
const OPS3 = ['**=', '//=', '>>=', '<<='];
const OPS2 = ['**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '<<', '>>', '&=', '|=', '^=', '->'];

function tokenize(src: string): Tok[] {
  const toks: Tok[] = [];
  const lines = src.replace(/\r/g, '').replace(/\t/g, '    ').split('\n');
  const indents = [0];
  let depth = 0; // bracket depth
  let i = 0;
  let li = 0;
  const text = lines;
  while (li < text.length) {
    let line = text[li];
    const ln = li + 1;
    if (depth === 0) {
      const stripped = line.trim();
      if (stripped === '' || stripped.startsWith('#')) { li++; continue; }
      const ind = line.length - line.trimStart().length;
      if (ind > indents[indents.length - 1]) { indents.push(ind); toks.push({ t: 'IND', v: '', line: ln }); }
      else {
        while (ind < indents[indents.length - 1]) { indents.pop(); toks.push({ t: 'DED', v: '', line: ln }); }
        if (ind !== indents[indents.length - 1]) throw new PyError('IndentationError', `unindent does not match any outer indentation level (line ${ln})`);
      }
    }
    i = 0;
    while (i < line.length) {
      const c = line[i];
      if (c === ' ') { i++; continue; }
      if (c === '#') break;
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(line[i + 1] ?? ''))) {
        let j = i;
        while (j < line.length && /[0-9_]/.test(line[j])) j++;
        if (line[j] === '.') { j++; while (j < line.length && /[0-9]/.test(line[j])) j++; }
        if (/[eE]/.test(line[j] ?? '') && /[0-9+-]/.test(line[j + 1] ?? '')) { j += 2; while (j < line.length && /[0-9]/.test(line[j])) j++; }
        toks.push({ t: 'NUM', v: line.slice(i, j).replace(/_/g, ''), line: ln });
        i = j; continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        let j = i;
        while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
        const w = line.slice(i, j);
        if ((w === 'f' || w === 'F' || w === 'r' || w === 'b') && (line[j] === '"' || line[j] === "'")) {
          const q = line[j];
          let k = j + 1; let s = '';
          while (k < line.length && line[k] !== q) { if (line[k] === '\\' && w !== 'r') { s += unesc(line[k + 1]); k += 2; } else s += line[k++]; }
          if (k >= line.length) throw new PyError('SyntaxError', `unterminated string literal (line ${ln})`);
          toks.push({ t: w.toLowerCase() === 'f' ? 'FSTR' : 'STR', v: s, line: ln });
          i = k + 1; continue;
        }
        toks.push({ t: 'NAME', v: w, line: ln });
        i = j; continue;
      }
      if (c === '"' || c === "'") {
        const triple = line.startsWith(c.repeat(3), i);
        if (triple) {
          // multi-line triple-quoted strings
          let rest = line.slice(i + 3);
          let s = '';
          let cur = li;
          for (;;) {
            const e = rest.indexOf(c.repeat(3));
            if (e >= 0) { s += rest.slice(0, e); line = rest.slice(e + 3); break; }
            s += rest + '\n';
            cur++;
            if (cur >= text.length) throw new PyError('SyntaxError', 'unterminated triple-quoted string');
            rest = text[cur];
          }
          li = cur; text[li] = line; i = 0;
          toks.push({ t: 'STR', v: s, line: ln });
          continue;
        }
        let k = i + 1; let s = '';
        while (k < line.length && line[k] !== c) { if (line[k] === '\\') { s += unesc(line[k + 1]); k += 2; } else s += line[k++]; }
        if (k >= line.length) throw new PyError('SyntaxError', `unterminated string literal (line ${ln})`);
        toks.push({ t: 'STR', v: s, line: ln });
        i = k + 1; continue;
      }
      const o3 = line.slice(i, i + 3), o2 = line.slice(i, i + 2);
      if (OPS3.includes(o3)) { toks.push({ t: 'OP', v: o3, line: ln }); i += 3; continue; }
      if (OPS2.includes(o2)) { toks.push({ t: 'OP', v: o2, line: ln }); i += 2; continue; }
      if ('+-*/%()[]{}:,.=<>&|^~@;'.includes(c)) {
        if ('([{'.includes(c)) depth++;
        if (')]}'.includes(c)) depth--;
        toks.push({ t: 'OP', v: c, line: ln }); i++; continue;
      }
      throw new PyError('SyntaxError', `invalid character '${c}' (line ${ln})`);
    }
    if (depth === 0) toks.push({ t: 'NL', v: '', line: ln });
    li++;
  }
  toks.push({ t: 'NL', v: '', line: text.length });
  while (indents.length > 1) { indents.pop(); toks.push({ t: 'DED', v: '', line: text.length }); }
  toks.push({ t: 'EOF', v: '', line: text.length });
  return toks;
}
function unesc(c: string | undefined): string {
  switch (c) { case 'n': return '\n'; case 't': return '\t'; case '\\': return '\\'; case "'": return "'"; case '"': return '"'; case '0': return '\0'; default: return '\\' + (c ?? ''); }
}

// ---------------- parser ----------------
type Node = any;
class Parser {
  p = 0;
  constructor(public toks: Tok[]) {}
  get cur() { return this.toks[this.p]; }
  at(t: Tok['t'], v?: string) { const c = this.cur; return c.t === t && (v === undefined || c.v === v); }
  op(v: string) { return this.at('OP', v); }
  kw(v: string) { return this.at('NAME', v); }
  eat(t: Tok['t'], v?: string): Tok {
    if (!this.at(t, v)) throw new PyError('SyntaxError', `invalid syntax near '${this.cur.v || this.cur.t}' (line ${this.cur.line})`);
    return this.toks[this.p++];
  }
  accept(t: Tok['t'], v?: string) { if (this.at(t, v)) { this.p++; return true; } return false; }

  program(): Node[] {
    const out: Node[] = [];
    while (!this.at('EOF')) { if (this.accept('NL')) continue; out.push(...this.statement()); }
    return out;
  }
  block(): Node[] {
    this.eat('OP', ':');
    if (!this.at('NL')) { const s = this.simpleLine(); return s; }
    this.eat('NL');
    this.eat('IND');
    const out: Node[] = [];
    while (!this.at('DED') && !this.at('EOF')) { if (this.accept('NL')) continue; out.push(...this.statement()); }
    this.accept('DED');
    return out;
  }
  statement(): Node[] {
    const c = this.cur;
    const line = c.line;
    if (c.t === 'NAME') {
      switch (c.v) {
        case 'if': {
          this.p++;
          const branches: { cond: Node; body: Node[] }[] = [];
          branches.push({ cond: this.expr(), body: this.block() });
          let orelse: Node[] = [];
          while (this.kw('elif')) { this.p++; const cond = this.expr(); branches.push({ cond, body: this.block() }); }
          if (this.kw('else')) { this.p++; orelse = this.block(); }
          return [{ k: 'if', branches, orelse, line }];
        }
        case 'while': { this.p++; const cond = this.expr(); return [{ k: 'while', cond, body: this.block(), line }]; }
        case 'for': {
          this.p++;
          const target = this.targetList();
          this.eat('NAME', 'in');
          const iter = this.exprList();
          return [{ k: 'for', target, iter, body: this.block(), line }];
        }
        case 'def': {
          this.p++;
          const name = this.eat('NAME').v;
          this.eat('OP', '(');
          const params: { name: string; def?: Node }[] = [];
          while (!this.op(')')) {
            const pn = this.eat('NAME').v;
            let def: Node;
            if (this.accept('OP', '=')) def = this.expr();
            params.push({ name: pn, def });
            if (!this.accept('OP', ',')) break;
          }
          this.eat('OP', ')');
          if (this.accept('OP', '->')) this.expr();
          return [{ k: 'def', name, params, body: this.block(), line }];
        }
        case 'try': {
          this.p++;
          const body = this.block();
          const handlers: { kind?: string; name?: string; body: Node[] }[] = [];
          let fin: Node[] = [];
          while (this.kw('except')) {
            this.p++;
            let kind: string | undefined, name: string | undefined;
            if (!this.op(':')) { kind = this.eat('NAME').v; if (this.accept('NAME', 'as')) name = this.eat('NAME').v; }
            handlers.push({ kind, name, body: this.block() });
          }
          if (this.kw('finally')) { this.p++; fin = this.block(); }
          return [{ k: 'try', body, handlers, fin, line }];
        }
      }
    }
    return this.simpleLine();
  }
  simpleLine(): Node[] {
    const out: Node[] = [this.simple()];
    while (this.accept('OP', ';')) { if (this.at('NL')) break; out.push(this.simple()); }
    if (!this.at('EOF') && !this.at('DED')) this.eat('NL');
    return out;
  }
  simple(): Node {
    const c = this.cur; const line = c.line;
    if (c.t === 'NAME') {
      switch (c.v) {
        case 'pass': this.p++; return { k: 'pass', line };
        case 'break': this.p++; return { k: 'break', line };
        case 'continue': this.p++; return { k: 'continue', line };
        case 'return': { this.p++; const v = this.at('NL') ? undefined : this.exprList(); return { k: 'return', v, line }; }
        case 'global': { this.p++; this.eat('NAME'); while (this.accept('OP', ',')) this.eat('NAME'); return { k: 'pass', line }; }
        case 'raise': { this.p++; const v = this.at('NL') ? undefined : this.expr(); return { k: 'raise', v, line }; }
        case 'del': { this.p++; const t = this.expr(); return { k: 'del', t, line }; }
        case 'import': {
          this.p++; const mod = this.eat('NAME').v; let as = mod;
          if (this.accept('NAME', 'as')) as = this.eat('NAME').v;
          return { k: 'import', mod, as, line };
        }
        case 'from': {
          this.p++; const mod = this.eat('NAME').v; this.eat('NAME', 'import');
          const names: string[] = [];
          if (this.accept('OP', '*')) names.push('*'); else { names.push(this.eat('NAME').v); while (this.accept('OP', ',')) names.push(this.eat('NAME').v); }
          return { k: 'from', mod, names, line };
        }
      }
    }
    const e = this.exprList();
    if (this.at('OP')) {
      const o = this.cur.v;
      if (o === '=') {
        const targets = [e];
        let val: Node;
        while (this.accept('OP', '=')) { val = this.exprList(); if (this.op('=')) targets.push(val); }
        return { k: 'assign', targets, v: val!, line };
      }
      if (['+=', '-=', '*=', '/=', '//=', '%=', '**=', '&=', '|=', '^=', '>>=', '<<='].includes(o)) {
        this.p++; const v = this.exprList();
        return { k: 'aug', t: e, op: o.slice(0, -1), v, line };
      }
    }
    return { k: 'expr', e, line };
  }
  targetList(): Node {
    const first = this.postfix();
    if (this.op(',')) { const items = [first]; while (this.accept('OP', ',')) { if (this.kw('in')) break; items.push(this.postfix()); } return { k: 'tuple', items }; }
    return first;
  }
  exprList(): Node {
    const first = this.expr();
    if (this.op(',')) {
      const items = [first];
      while (this.accept('OP', ',')) { if (this.at('NL') || this.op('=') || this.op(')')) break; items.push(this.expr()); }
      return { k: 'tuple', items };
    }
    return first;
  }
  expr(): Node {
    if (this.kw('lambda')) {
      this.p++; const params: string[] = [];
      while (!this.op(':')) { params.push(this.eat('NAME').v); if (!this.accept('OP', ',')) break; }
      this.eat('OP', ':');
      return { k: 'lambda', params, body: this.expr() };
    }
    const e = this.orE();
    if (this.kw('if')) {
      this.p++; const cond = this.orE(); this.eat('NAME', 'else'); const other = this.expr();
      return { k: 'ternary', cond, a: e, b: other };
    }
    return e;
  }
  orE(): Node { let l = this.andE(); while (this.kw('or')) { this.p++; l = { k: 'or', l, r: this.andE() }; } return l; }
  andE(): Node { let l = this.notE(); while (this.kw('and')) { this.p++; l = { k: 'and', l, r: this.notE() }; } return l; }
  notE(): Node { if (this.kw('not')) { this.p++; return { k: 'not', e: this.notE() }; } return this.cmp(); }
  cmp(): Node {
    const first = this.bor();
    const ops: string[] = []; const rest: Node[] = [];
    for (;;) {
      let o: string | null = null;
      if (this.at('OP') && ['==', '!=', '<', '>', '<=', '>='].includes(this.cur.v)) { o = this.cur.v; this.p++; }
      else if (this.kw('in')) { o = 'in'; this.p++; }
      else if (this.kw('not') && this.toks[this.p + 1]?.v === 'in') { o = 'not in'; this.p += 2; }
      else if (this.kw('is')) { this.p++; if (this.kw('not')) { this.p++; o = 'is not'; } else o = 'is'; }
      if (!o) break;
      ops.push(o); rest.push(this.bor());
    }
    return ops.length ? { k: 'cmp', first, ops, rest } : first;
  }
  bin(next: () => Node, ops: string[]): Node {
    let l = next();
    while (this.at('OP') && ops.includes(this.cur.v)) { const o = this.cur.v; this.p++; l = { k: 'bin', op: o, l, r: next() }; }
    return l;
  }
  bor(): Node { return this.bin(() => this.bxor(), ['|']); }
  bxor(): Node { return this.bin(() => this.band(), ['^']); }
  band(): Node { return this.bin(() => this.shift(), ['&']); }
  shift(): Node { return this.bin(() => this.arith(), ['<<', '>>']); }
  arith(): Node { return this.bin(() => this.term(), ['+', '-']); }
  term(): Node { return this.bin(() => this.unary(), ['*', '/', '//', '%']); }
  unary(): Node {
    if (this.at('OP') && ['-', '+', '~'].includes(this.cur.v)) { const o = this.cur.v; this.p++; return { k: 'un', op: o, e: this.unary() }; }
    return this.power();
  }
  power(): Node {
    const b = this.postfix();
    if (this.accept('OP', '**')) return { k: 'bin', op: '**', l: b, r: this.unary() };
    return b;
  }
  postfix(): Node {
    let e = this.atom();
    for (;;) {
      if (this.op('(')) {
        this.p++; const args: Node[] = []; const kwargs: Record<string, Node> = {};
        while (!this.op(')')) {
          if (this.at('NAME') && this.toks[this.p + 1]?.v === '=' && this.toks[this.p + 1].t === 'OP') { const n = this.cur.v; this.p += 2; kwargs[n] = this.expr(); }
          else args.push(this.expr());
          if (!this.accept('OP', ',')) break;
        }
        this.eat('OP', ')'); e = { k: 'call', f: e, args, kwargs, line: this.cur.line };
      } else if (this.op('[')) {
        this.p++;
        let lo: Node, hi: Node, step: Node; let slice = false;
        if (!this.op(':')) lo = this.expr();
        if (this.accept('OP', ':')) { slice = true; if (!this.op(']') && !this.op(':')) hi = this.expr(); if (this.accept('OP', ':')) { if (!this.op(']')) step = this.expr(); } }
        this.eat('OP', ']');
        e = slice ? { k: 'slice', o: e, lo, hi, step } : { k: 'index', o: e, i: lo };
      } else if (this.op('.')) { this.p++; e = { k: 'attr', o: e, n: this.eat('NAME').v }; }
      else break;
    }
    return e;
  }
  atom(): Node {
    const c = this.cur; const line = c.line;
    if (c.t === 'NUM') { this.p++; return /[.eE]/.test(c.v) ? { k: 'const', v: new PyFloat(parseFloat(c.v)) } : { k: 'const', v: parseInt(c.v, 10) }; }
    if (c.t === 'STR') { this.p++; let s = c.v; while (this.at('STR')) s += this.toks[this.p++].v; return { k: 'const', v: s }; }
    if (c.t === 'FSTR') { this.p++; return this.fstring(c.v, line); }
    if (c.t === 'NAME') {
      if (c.v === 'True') { this.p++; return { k: 'const', v: true }; }
      if (c.v === 'False') { this.p++; return { k: 'const', v: false }; }
      if (c.v === 'None') { this.p++; return { k: 'const', v: null }; }
      if (KEYWORDS.has(c.v)) throw new PyError('SyntaxError', `invalid syntax near '${c.v}' (line ${line})`);
      this.p++; return { k: 'name', n: c.v, line };
    }
    if (this.op('(')) {
      this.p++;
      if (this.accept('OP', ')')) return { k: 'tuple', items: [] };
      const e = this.expr();
      if (this.kw('for')) { const comp = this.comp(e); this.eat('OP', ')'); return { k: 'gen', ...comp }; }
      if (this.op(',')) { const items = [e]; while (this.accept('OP', ',')) { if (this.op(')')) break; items.push(this.expr()); } this.eat('OP', ')'); return { k: 'tuple', items }; }
      this.eat('OP', ')'); return e;
    }
    if (this.op('[')) {
      this.p++; const items: Node[] = [];
      if (this.accept('OP', ']')) return { k: 'list', items };
      const e = this.expr();
      if (this.kw('for')) { const comp = this.comp(e); this.eat('OP', ']'); return { k: 'listcomp', ...comp }; }
      items.push(e);
      while (this.accept('OP', ',')) { if (this.op(']')) break; items.push(this.expr()); }
      this.eat('OP', ']'); return { k: 'list', items };
    }
    if (this.op('{')) {
      this.p++; const keys: Node[] = []; const vals: Node[] = [];
      while (!this.op('}')) { keys.push(this.expr()); this.eat('OP', ':'); vals.push(this.expr()); if (!this.accept('OP', ',')) break; }
      this.eat('OP', '}'); return { k: 'dict', keys, vals };
    }
    throw new PyError('SyntaxError', `invalid syntax near '${c.v || c.t}' (line ${line})`);
  }
  comp(elt: Node) {
    this.eat('NAME', 'for'); const target = this.targetList(); this.eat('NAME', 'in'); const iter = this.orE();
    let cond: Node;
    if (this.kw('if')) { this.p++; cond = this.orE(); }
    return { elt, target, iter, cond };
  }
  fstring(s: string, line: number): Node {
    const parts: (string | { e: Node; spec: string })[] = [];
    let i = 0; let buf = '';
    while (i < s.length) {
      if (s[i] === '{' && s[i + 1] === '{') { buf += '{'; i += 2; }
      else if (s[i] === '}' && s[i + 1] === '}') { buf += '}'; i += 2; }
      else if (s[i] === '{') {
        let j = i + 1; let d = 1;
        while (j < s.length && d > 0) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
        const inner = s.slice(i + 1, j - 1);
        let ex = inner, spec = '';
        const m = inner.match(/^(.*?)(?<![:!=<>]):([^:'"\]\)]*)$/);
        if (m && !/\[.*:.*\]/.test(inner)) { ex = m[1]; spec = m[2]; }
        if (buf) { parts.push(buf); buf = ''; }
        const sub = new Parser(tokenize(ex));
        parts.push({ e: sub.expr(), spec });
        i = j;
      } else buf += s[i++];
    }
    if (buf) parts.push(buf);
    return { k: 'fstr', parts, line };
  }
}

// ---------------- runtime ----------------
class Env { vars = new Map<string, any>(); constructor(public parent?: Env) {}
  get(n: string): any { let e: Env | undefined = this; while (e) { if (e.vars.has(n)) return e.vars.get(n); e = e.parent; } throw new PyError('NameError', `name '${n}' is not defined`); }
  set(n: string, v: any) { this.vars.set(n, v); }
}
class PyFunc { constructor(public name: string, public params: { name: string; def?: Node }[], public body: Node[], public closure: Env, public lam?: Node) {} }
class Builtin { constructor(public name: string, public fn: (args: any[], kw: Record<string, any>) => any) {} }
class Module { constructor(public name: string, public attrs: Record<string, any>) {} }

const isF = (x: any): x is PyFloat => x instanceof PyFloat;
const isNum = (x: any) => typeof x === 'number' || isF(x);
const nv = (x: any): number => (isF(x) ? x.v : typeof x === 'boolean' ? (x ? 1 : 0) : x);
const mkF = (v: number) => new PyFloat(v);

function typeName(x: any): string {
  if (x === null) return 'NoneType';
  if (typeof x === 'boolean') return 'bool';
  if (typeof x === 'number') return 'int';
  if (isF(x)) return 'float';
  if (typeof x === 'string') return 'str';
  if (Array.isArray(x)) return 'list';
  if (x instanceof PyTuple) return 'tuple';
  if (x instanceof Map) return 'dict';
  return 'object';
}
function fmtFloat(v: number): string {
  if (Number.isInteger(v) && Math.abs(v) < 1e16) return v.toFixed(1);
  if (!isFinite(v)) return isNaN(v) ? 'nan' : v > 0 ? 'inf' : '-inf';
  let s = String(v);
  if (/e/.test(s)) s = s.replace(/e([+-])(\d)$/, 'e$10$2');
  return s;
}
export function pystr(x: any): string {
  if (x === null) return 'None';
  if (x === true) return 'True';
  if (x === false) return 'False';
  if (typeof x === 'string') return x;
  if (typeof x === 'number') return String(x);
  if (isF(x)) return fmtFloat(x.v);
  return pyrepr(x);
}
export function pyrepr(x: any): string {
  if (typeof x === 'string') return x.includes("'") && !x.includes('"') ? `"${x}"` : `'${x.replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
  if (Array.isArray(x)) return '[' + x.map(pyrepr).join(', ') + ']';
  if (x instanceof PyTuple) return '(' + x.items.map(pyrepr).join(', ') + (x.items.length === 1 ? ',' : '') + ')';
  if (x instanceof Map) return '{' + [...x.entries()].map(([k, v]) => `${pyrepr(unkey(k))}: ${pyrepr(v)}`).join(', ') + '}';
  if (x instanceof PyFunc) return `<function ${x.name}>`;
  return pystr(x);
}
const key = (k: any): string => (typeof k === 'string' ? 's:' + k : 'n:' + pystr(isF(k) && Number.isInteger(k.v) ? k.v : k));
const unkey = (k: string): any => (k.startsWith('s:') ? k.slice(2) : k === 'n:True' ? true : k === 'n:False' ? false : k === 'n:None' ? null : /^n:-?\d+$/.test(k) ? parseInt(k.slice(2), 10) : mkF(parseFloat(k.slice(2))));

function truthy(x: any): boolean {
  if (x === null || x === undefined || x === false) return false;
  if (x === true) return true;
  if (typeof x === 'number') return x !== 0;
  if (isF(x)) return x.v !== 0;
  if (typeof x === 'string' || Array.isArray(x)) return x.length > 0;
  if (x instanceof PyTuple) return x.items.length > 0;
  if (x instanceof Map) return x.size > 0;
  return true;
}
function eq(a: any, b: any): boolean {
  if (isNum(a) || typeof a === 'boolean') return (isNum(b) || typeof b === 'boolean') && nv(a) === nv(b);
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((v, i) => eq(v, b[i]));
  if (a instanceof PyTuple) return b instanceof PyTuple && a.items.length === b.items.length && a.items.every((v, i) => eq(v, b.items[i]));
  return a === b;
}
function cmpv(a: any, b: any): number {
  if ((isNum(a) || typeof a === 'boolean') && (isNum(b) || typeof b === 'boolean')) return nv(a) - nv(b);
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  if (Array.isArray(a) && Array.isArray(b)) { for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = cmpv(a[i], b[i]); if (c) return c; } return a.length - b.length; }
  throw new PyError('TypeError', `'<' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`);
}
function toIter(x: any): any[] {
  if (Array.isArray(x)) return x;
  if (x instanceof PyTuple) return x.items;
  if (typeof x === 'string') return [...x];
  if (x instanceof Map) return [...x.keys()].map(unkey);
  throw new PyError('TypeError', `'${typeName(x)}' object is not iterable`);
}
function arith(op: string, a: any, b: any): any {
  if (op === '+') {
    if (typeof a === 'string' && typeof b === 'string') return a + b;
    if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
    if (a instanceof PyTuple && b instanceof PyTuple) return new PyTuple([...a.items, ...b.items]);
  }
  if (op === '*') {
    if (typeof a === 'string' && typeof b === 'number') return a.repeat(Math.max(0, b));
    if (typeof b === 'string' && typeof a === 'number') return b.repeat(Math.max(0, a));
    if (Array.isArray(a) && typeof b === 'number') { let r: any[] = []; for (let i = 0; i < b; i++) r = r.concat(a); return r; }
  }
  if (op === '%' && typeof a === 'string') return pyformat(a, b);
  if (!(isNum(a) || typeof a === 'boolean') || !(isNum(b) || typeof b === 'boolean')) {
    throw new PyError('TypeError', `unsupported operand type(s) for ${op}: '${typeName(a)}' and '${typeName(b)}'`);
  }
  const fl = isF(a) || isF(b);
  const x = nv(a), y = nv(b);
  switch (op) {
    case '+': return fl ? mkF(x + y) : x + y;
    case '-': return fl ? mkF(x - y) : x - y;
    case '*': return fl ? mkF(x * y) : x * y;
    case '/': if (y === 0) throw new PyError('ZeroDivisionError', 'division by zero'); return mkF(x / y);
    case '//': if (y === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero'); return fl ? mkF(Math.floor(x / y)) : Math.floor(x / y);
    case '%': if (y === 0) throw new PyError('ZeroDivisionError', 'integer modulo by zero'); { const m = x - Math.floor(x / y) * y; return fl ? mkF(m) : m; }
    case '**': { if (!fl && y >= 0) return Math.pow(x, y); return mkF(Math.pow(x, y)); }
    case '&': return x & y; case '|': return x | y; case '^': return x ^ y;
    case '<<': return x * Math.pow(2, y); case '>>': return Math.floor(x / Math.pow(2, y));
  }
  throw new PyError('TypeError', `bad operator ${op}`);
}
function pyformat(fmt: string, arg: any): string {
  const args = arg instanceof PyTuple ? [...arg.items] : [arg];
  let i = 0;
  return fmt.replace(/%(\.\d+)?([sdf%])/g, (_m, prec, t) => {
    if (t === '%') return '%';
    const v = args[i++];
    if (t === 's') return pystr(v);
    if (t === 'd') return String(Math.trunc(nv(v)));
    return nv(v).toFixed(prec ? parseInt(prec.slice(1), 10) : 6);
  });
}
function applySpec(v: any, spec: string): string {
  if (!spec) return pystr(v);
  const m = spec.match(/^([<>^]?)(\d*)(,?)(?:\.(\d+))?([dfsx%]?)$/);
  if (!m) return pystr(v);
  const [, al, w, comma, prec, t] = m;
  let s: string;
  if (t === 'f') s = nv(v).toFixed(prec ? parseInt(prec, 10) : 6);
  else if (t === 'd') s = String(Math.trunc(nv(v)));
  else if (t === 'x') s = nv(v).toString(16);
  else if (t === '%') s = (nv(v) * 100).toFixed(prec ? parseInt(prec, 10) : 6) + '%';
  else s = pystr(v);
  if (comma) { const [ip, fp] = s.split('.'); s = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fp ? '.' + fp : ''); }
  const width = w ? parseInt(w, 10) : 0;
  const defAl = typeof v === 'string' ? '<' : '>';
  const a = al || defAl;
  if (s.length < width) { const pad = width - s.length; s = a === '<' ? s + ' '.repeat(pad) : a === '>' ? ' '.repeat(pad) + s : ' '.repeat(Math.floor(pad / 2)) + s + ' '.repeat(Math.ceil(pad / 2)); }
  return s;
}

export function runPython(src: string, opts: RunOptions = {}): RunResult {
  const out: string[] = [];
  const turtle: TurtleSeg[] = [];
  let steps = 0;
  const maxSteps = opts.maxSteps ?? 400000;
  const inputs = [...(opts.inputs ?? [])];
  const T = { x: 0, y: 0, ang: 0, pen: true, color: 'currentColor', width: 2 };
  const tick = () => { if (++steps > maxSteps) throw new PyError('RuntimeError', 'program ran too long (possible infinite loop)'); };

  const g = new Env();
  const B = (name: string, fn: Builtin['fn']) => g.set(name, new Builtin(name, fn));
  const toInt = (v: any, base = 10): number => {
    if (typeof v === 'string') { const t = v.trim(); if (!/^[+-]?\d+$/.test(t) && base === 10) throw new PyError('ValueError', `invalid literal for int() with base 10: '${v}'`); return parseInt(t, base); }
    return Math.trunc(nv(v));
  };
  B('print', (a, kw) => { out.push(a.map(pystr).join(kw.sep !== undefined ? pystr(kw.sep) : ' ') + (kw.end !== undefined ? pystr(kw.end) : '\n')); return null; });
  B('input', (a) => { if (a[0] !== undefined) out.push(pystr(a[0])); if (!inputs.length) throw new PyError('EOFError', 'EOF when reading a line'); return inputs.shift()!; });
  B('len', (a) => { const x = a[0]; if (typeof x === 'string' || Array.isArray(x)) return x.length; if (x instanceof PyTuple) return x.items.length; if (x instanceof Map) return x.size; throw new PyError('TypeError', `object of type '${typeName(x)}' has no len()`); });
  B('range', (a) => { let s = 0, e = 0, st = 1; if (a.length === 1) e = nv(a[0]); else { s = nv(a[0]); e = nv(a[1]); if (a.length > 2) st = nv(a[2]); } if (st === 0) throw new PyError('ValueError', 'range() arg 3 must not be zero'); const r: number[] = []; for (let i = s; st > 0 ? i < e : i > e; i += st) { r.push(i); if (r.length > 1e6) throw new PyError('MemoryError', 'range too large'); } return r; });
  B('int', (a) => (a.length ? toInt(a[0], a[1] ?? 10) : 0));
  B('float', (a) => { if (!a.length) return mkF(0); if (typeof a[0] === 'string') { const t = a[0].trim(); if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) throw new PyError('ValueError', `could not convert string to float: '${a[0]}'`); return mkF(parseFloat(t)); } return mkF(nv(a[0])); });
  B('str', (a) => (a.length ? pystr(a[0]) : ''));
  B('bool', (a) => truthy(a[0]));
  B('list', (a) => (a.length ? [...toIter(a[0])] : []));
  B('tuple', (a) => new PyTuple(a.length ? [...toIter(a[0])] : []));
  B('abs', (a) => (isF(a[0]) ? mkF(Math.abs(a[0].v)) : Math.abs(nv(a[0]))));
  B('round', (a) => { const x = nv(a[0]); if (a[1] === undefined) { const r = Math.round(x); return Math.abs(x % 1) === 0.5 ? 2 * Math.round(x / 2) : r; } const f = Math.pow(10, a[1]); return mkF(Math.round(x * f) / f); });
  const ext = (fn: (xs: any[]) => any) => (a: any[], kw: Record<string, any>) => { const xs = a.length === 1 ? toIter(a[0]) : a; if (!xs.length) throw new PyError('ValueError', 'arg is an empty sequence'); return fn(xs); };
  B('min', ext((xs) => xs.reduce((m, x) => (cmpv(x, m) < 0 ? x : m))));
  B('max', ext((xs) => xs.reduce((m, x) => (cmpv(x, m) > 0 ? x : m))));
  B('sum', (a) => toIter(a[0]).reduce((s, x) => arith('+', s, x), a[1] ?? 0));
  B('sorted', (a, kw) => { const r = [...toIter(a[0])].sort(cmpv); return truthy(kw.reverse) ? r.reverse() : r; });
  B('reversed', (a) => [...toIter(a[0])].reverse());
  B('enumerate', (a) => toIter(a[0]).map((x, i) => new PyTuple([i + (a[1] ?? 0), x])));
  B('zip', (a) => { const ls = a.map(toIter); const n = Math.min(...ls.map((l) => l.length)); return Array.from({ length: n }, (_, i) => new PyTuple(ls.map((l) => l[i]))); });
  B('chr', (a) => String.fromCharCode(nv(a[0])));
  B('ord', (a) => String(a[0]).charCodeAt(0));
  B('bin', (a) => (nv(a[0]) < 0 ? '-0b' + (-nv(a[0])).toString(2) : '0b' + nv(a[0]).toString(2)));
  B('hex', (a) => '0x' + nv(a[0]).toString(16));
  B('oct', (a) => '0o' + nv(a[0]).toString(8));
  B('pow', (a) => arith('**', a[0], a[1]));
  B('divmod', (a) => new PyTuple([arith('//', a[0], a[1]), arith('%', a[0], a[1])]));
  B('type', (a) => `<class '${typeName(a[0])}'>`);
  B('isinstance', () => true);
  for (const [name, fn] of Object.entries(opts.builtins ?? {})) B(name, fn);

  const mathMod = new Module('math', {
    pi: mkF(Math.PI), e: mkF(Math.E),
    sqrt: new Builtin('sqrt', (a) => { if (nv(a[0]) < 0) throw new PyError('ValueError', 'math domain error'); return mkF(Math.sqrt(nv(a[0]))); }),
    floor: new Builtin('floor', (a) => Math.floor(nv(a[0]))), ceil: new Builtin('ceil', (a) => Math.ceil(nv(a[0]))),
    sin: new Builtin('sin', (a) => mkF(Math.sin(nv(a[0])))), cos: new Builtin('cos', (a) => mkF(Math.cos(nv(a[0])))), tan: new Builtin('tan', (a) => mkF(Math.tan(nv(a[0])))),
    pow: new Builtin('pow', (a) => mkF(Math.pow(nv(a[0]), nv(a[1])))), fabs: new Builtin('fabs', (a) => mkF(Math.abs(nv(a[0])))),
    factorial: new Builtin('factorial', (a) => { let r = 1; for (let i = 2; i <= nv(a[0]); i++) r *= i; return r; }),
    log: new Builtin('log', (a) => mkF(a[1] !== undefined ? Math.log(nv(a[0])) / Math.log(nv(a[1])) : Math.log(nv(a[0])))), log10: new Builtin('log10', (a) => mkF(Math.log10(nv(a[0])))),
    radians: new Builtin('radians', (a) => mkF((nv(a[0]) * Math.PI) / 180)), degrees: new Builtin('degrees', (a) => mkF((nv(a[0]) * 180) / Math.PI)),
  });
  const rad = (d: number) => (d * Math.PI) / 180;
  const move = (d: number) => { const nx = T.x + d * Math.cos(rad(T.ang)), ny = T.y + d * Math.sin(rad(T.ang)); if (T.pen) turtle.push({ x1: T.x, y1: T.y, x2: nx, y2: ny, color: T.color, width: T.width }); T.x = nx; T.y = ny; };
  const tfn: Record<string, Builtin> = {};
  const TB = (names: string[], fn: Builtin['fn']) => names.forEach((n) => (tfn[n] = new Builtin(n, fn)));
  TB(['forward', 'fd'], (a) => { move(nv(a[0])); return null; });
  TB(['backward', 'bk', 'back'], (a) => { move(-nv(a[0])); return null; });
  TB(['left', 'lt'], (a) => { T.ang += nv(a[0]); return null; });
  TB(['right', 'rt'], (a) => { T.ang -= nv(a[0]); return null; });
  TB(['penup', 'pu', 'up'], () => { T.pen = false; return null; });
  TB(['pendown', 'pd', 'down'], () => { T.pen = true; return null; });
  TB(['goto', 'setpos'], (a) => { const nx = nv(a[0]), ny = nv(a[1]); if (T.pen) turtle.push({ x1: T.x, y1: T.y, x2: nx, y2: ny, color: T.color, width: T.width }); T.x = nx; T.y = ny; return null; });
  TB(['color', 'pencolor'], (a) => { T.color = String(a[0]); return null; });
  TB(['pensize', 'width'], (a) => { T.width = nv(a[0]); return null; });
  TB(['circle'], (a) => { const r = nv(a[0]); const n = 36; const step = (2 * Math.PI * Math.abs(r)) / n; for (let i = 0; i < n; i++) { move(step); T.ang += (r >= 0 ? 360 : -360) / n; } return null; });
  TB(['speed', 'hideturtle', 'ht', 'showturtle', 'bgcolor', 'begin_fill', 'end_fill', 'done', 'mainloop', 'exitonclick', 'shape', 'title', 'tracer', 'update', 'setup'], () => null);
  const turtleMod = new Module('turtle', { ...tfn, Turtle: new Builtin('Turtle', () => new Module('turtleobj', tfn)), Screen: new Builtin('Screen', () => new Module('screen', tfn)) });

  // methods on builtin types
  function callMethod(o: any, n: string, a: any[], kw: Record<string, any>): any {
    if (typeof o === 'string') {
      switch (n) {
        case 'upper': return o.toUpperCase(); case 'lower': return o.toLowerCase(); case 'strip': return o.trim();
        case 'title': return o.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
        case 'capitalize': return o.charAt(0).toUpperCase() + o.slice(1).toLowerCase();
        case 'split': return (a[0] === undefined ? o.trim().split(/\s+/).filter(Boolean) : o.split(a[0]));
        case 'join': return toIter(a[0]).map((x) => { if (typeof x !== 'string') throw new PyError('TypeError', 'sequence item: expected str instance'); return x; }).join(o);
        case 'replace': return o.split(a[0]).join(a[1]);
        case 'startswith': return o.startsWith(a[0]); case 'endswith': return o.endsWith(a[0]);
        case 'find': return o.indexOf(a[0]); case 'count': return o.split(a[0]).length - 1;
        case 'isdigit': return /^\d+$/.test(o); case 'isalpha': return /^[A-Za-z]+$/.test(o);
        case 'format': { let i = 0; return o.replace(/\{(\d*)(?::([^}]*))?\}/g, (_m, idx, spec) => applySpec(a[idx === '' ? i++ : parseInt(idx, 10)], spec ?? '')); }
      }
    } else if (Array.isArray(o)) {
      switch (n) {
        case 'append': o.push(a[0]); return null;
        case 'extend': o.push(...toIter(a[0])); return null;
        case 'insert': o.splice(a[0], 0, a[1]); return null;
        case 'pop': { if (!o.length) throw new PyError('IndexError', 'pop from empty list'); const i = a[0] === undefined ? o.length - 1 : a[0] < 0 ? o.length + a[0] : a[0]; if (i < 0 || i >= o.length) throw new PyError('IndexError', 'pop index out of range'); return o.splice(i, 1)[0]; }
        case 'remove': { const i = o.findIndex((x) => eq(x, a[0])); if (i < 0) throw new PyError('ValueError', 'list.remove(x): x not in list'); o.splice(i, 1); return null; }
        case 'sort': o.sort(cmpv); if (truthy(kw.reverse)) o.reverse(); return null;
        case 'reverse': o.reverse(); return null;
        case 'index': { const i = o.findIndex((x) => eq(x, a[0])); if (i < 0) throw new PyError('ValueError', `${pyrepr(a[0])} is not in list`); return i; }
        case 'count': return o.filter((x) => eq(x, a[0])).length;
        case 'copy': return [...o];
      }
    } else if (o instanceof Map) {
      switch (n) {
        case 'get': return o.has(key(a[0])) ? o.get(key(a[0])) : a[1] ?? null;
        case 'keys': return [...o.keys()].map(unkey); case 'values': return [...o.values()];
        case 'items': return [...o.entries()].map(([k, v]) => new PyTuple([unkey(k), v]));
      }
    } else if (o instanceof PyTuple) {
      if (n === 'count') return o.items.filter((x) => eq(x, a[0])).length;
      if (n === 'index') return o.items.findIndex((x) => eq(x, a[0]));
    }
    throw new PyError('AttributeError', `'${typeName(o)}' object has no attribute '${n}'`);
  }

  function callFn(f: any, args: any[], kw: Record<string, any> = {}): any {
    tick();
    if (f instanceof Builtin) return f.fn(args, kw);
    if (f instanceof PyFunc) {
      const env = new Env(f.closure);
      const np = f.params.length;
      if (args.length > np) throw new PyError('TypeError', `${f.name}() takes ${np} positional arguments but ${args.length} were given`);
      f.params.forEach((p, i) => {
        if (i < args.length) env.set(p.name, args[i]);
        else if (p.name in kw) env.set(p.name, kw[p.name]);
        else if (p.def !== undefined) env.set(p.name, evalN(p.def, f.closure));
        else throw new PyError('TypeError', `${f.name}() missing required positional argument: '${p.name}'`);
      });
      if (f.lam) return evalN(f.lam, env);
      try { execBlock(f.body, env); } catch (e) { if (e instanceof ReturnSig) return e.v; throw e; }
      return null;
    }
    throw new PyError('TypeError', `'${typeName(f)}' object is not callable`);
  }

  function assign(t: Node, v: any, env: Env) {
    switch (t.k) {
      case 'name': env.set(t.n, v); break;
      case 'tuple': case 'list': { const vs = toIter(v); if (vs.length !== t.items.length) throw new PyError('ValueError', `not enough values to unpack (expected ${t.items.length}, got ${vs.length})`); t.items.forEach((it: Node, i: number) => assign(it, vs[i], env)); break; }
      case 'index': {
        const o = evalN(t.o, env); const i = evalN(t.i, env);
        if (Array.isArray(o)) { const n = nv(i); const idx = n < 0 ? o.length + n : n; if (idx < 0 || idx >= o.length) throw new PyError('IndexError', 'list assignment index out of range'); o[idx] = v; }
        else if (o instanceof Map) o.set(key(i), v);
        else throw new PyError('TypeError', `'${typeName(o)}' object does not support item assignment`);
        break;
      }
      default: throw new PyError('SyntaxError', 'cannot assign to expression');
    }
  }

  function evalN(n: Node, env: Env): any {
    switch (n.k) {
      case 'const': return n.v;
      case 'name': return env.get(n.n);
      case 'fstr': return n.parts.map((p: any) => (typeof p === 'string' ? p : applySpec(evalN(p.e, env), p.spec))).join('');
      case 'list': return n.items.map((x: Node) => evalN(x, env));
      case 'tuple': return new PyTuple(n.items.map((x: Node) => evalN(x, env)));
      case 'dict': { const m = new Map(); n.keys.forEach((k: Node, i: number) => m.set(key(evalN(k, env)), evalN(n.vals[i], env))); return m; }
      case 'listcomp': case 'gen': {
        const r: any[] = []; const e2 = new Env(env);
        for (const x of toIter(evalN(n.iter, env))) { tick(); assign(n.target, x, e2); if (!n.cond || truthy(evalN(n.cond, e2))) r.push(evalN(n.elt, e2)); }
        return r;
      }
      case 'lambda': return new PyFunc('<lambda>', n.params.map((p: string) => ({ name: p })), [], env, n.body);
      case 'ternary': return truthy(evalN(n.cond, env)) ? evalN(n.a, env) : evalN(n.b, env);
      case 'or': { const l = evalN(n.l, env); return truthy(l) ? l : evalN(n.r, env); }
      case 'and': { const l = evalN(n.l, env); return truthy(l) ? evalN(n.r, env) : l; }
      case 'not': return !truthy(evalN(n.e, env));
      case 'un': { const v = evalN(n.e, env); if (n.op === '-') return isF(v) ? mkF(-v.v) : -nv(v); if (n.op === '+') return v; return ~nv(v); }
      case 'bin': return arith(n.op, evalN(n.l, env), evalN(n.r, env));
      case 'cmp': {
        let l = evalN(n.first, env);
        for (let i = 0; i < n.ops.length; i++) {
          const r = evalN(n.rest[i], env); const o = n.ops[i]; let res: boolean;
          switch (o) {
            case '==': res = eq(l, r); break; case '!=': res = !eq(l, r); break;
            case '<': res = cmpv(l, r) < 0; break; case '>': res = cmpv(l, r) > 0; break;
            case '<=': res = cmpv(l, r) <= 0; break; case '>=': res = cmpv(l, r) >= 0; break;
            case 'in': res = r instanceof Map ? r.has(key(l)) : typeof r === 'string' ? r.includes(l) : toIter(r).some((x) => eq(x, l)); break;
            case 'not in': res = !(r instanceof Map ? r.has(key(l)) : typeof r === 'string' ? r.includes(l) : toIter(r).some((x) => eq(x, l))); break;
            case 'is': res = l === r; break; default: res = l !== r;
          }
          if (!res) return false; l = r;
        }
        return true;
      }
      case 'index': {
        const o = evalN(n.o, env); const i = evalN(n.i, env);
        if (o instanceof Map) { if (!o.has(key(i))) throw new PyError('KeyError', pyrepr(i)); return o.get(key(i)); }
        const arr = o instanceof PyTuple ? o.items : o;
        if (typeof arr !== 'string' && !Array.isArray(arr)) throw new PyError('TypeError', `'${typeName(o)}' object is not subscriptable`);
        if (typeof i !== 'number') throw new PyError('TypeError', 'indices must be integers');
        const idx = i < 0 ? arr.length + i : i;
        if (idx < 0 || idx >= arr.length) throw new PyError('IndexError', `${typeName(o)} index out of range`);
        return arr[idx];
      }
      case 'slice': {
        const o = evalN(n.o, env); const arr = o instanceof PyTuple ? o.items : o;
        const step = n.step ? nv(evalN(n.step, env)) : 1;
        const len = arr.length;
        const norm = (v: Node, d: number) => { if (!v) return d; let x = nv(evalN(v, env)); if (x < 0) x += len; return Math.max(step > 0 ? 0 : -1, Math.min(len, x)); };
        const lo = norm(n.lo, step > 0 ? 0 : len - 1), hi = norm(n.hi, step > 0 ? len : -1);
        const r: any[] = [];
        for (let i = lo; step > 0 ? i < hi : i > hi; i += step) r.push(arr[i]);
        return typeof o === 'string' ? r.join('') : o instanceof PyTuple ? new PyTuple(r) : r;
      }
      case 'attr': {
        const o = evalN(n.o, env);
        if (o instanceof Module) { if (n.n in o.attrs) return o.attrs[n.n]; throw new PyError('AttributeError', `module '${o.name}' has no attribute '${n.n}'`); }
        return new Builtin(n.n, (a, kw) => callMethod(o, n.n, a, kw));
      }
      case 'call': {
        const f = evalN(n.f, env);
        const args = n.args.map((x: Node) => evalN(x, env));
        const kw: Record<string, any> = {};
        for (const k of Object.keys(n.kwargs)) kw[k] = evalN(n.kwargs[k], env);
        return callFn(f, args, kw);
      }
    }
    throw new PyError('SyntaxError', `unsupported expression ${n.k}`);
  }

  function execBlock(body: Node[], env: Env) { for (const s of body) exec(s, env); }
  function exec(s: Node, env: Env) {
    tick();
    switch (s.k) {
      case 'expr': evalN(s.e, env); break;
      case 'assign': { const v = evalN(s.v, env); for (const t of s.targets) assign(t, v, env); break; }
      case 'aug': { const cur = evalN(s.t, env); const v = evalN(s.v, env); if (Array.isArray(cur) && s.op === '+') { cur.push(...toIter(v)); } else assign(s.t, arith(s.op, cur, v), env); break; }
      case 'if': { for (const b of s.branches) if (truthy(evalN(b.cond, env))) { execBlock(b.body, env); return; } execBlock(s.orelse, env); break; }
      case 'while': { try { while (truthy(evalN(s.cond, env))) { tick(); try { execBlock(s.body, env); } catch (e) { if (e instanceof ContinueSig) continue; throw e; } } } catch (e) { if (!(e instanceof BreakSig)) throw e; } break; }
      case 'for': { try { for (const x of toIter(evalN(s.iter, env))) { tick(); assign(s.target, x, env); try { execBlock(s.body, env); } catch (e) { if (e instanceof ContinueSig) continue; throw e; } } } catch (e) { if (!(e instanceof BreakSig)) throw e; } break; }
      case 'def': env.set(s.name, new PyFunc(s.name, s.params, s.body, env)); break;
      case 'return': throw new ReturnSig(s.v ? evalN(s.v, env) : null);
      case 'break': throw new BreakSig();
      case 'continue': throw new ContinueSig();
      case 'pass': break;
      case 'del': { if (s.t.k === 'index') { const o = evalN(s.t.o, env); const i = evalN(s.t.i, env); if (Array.isArray(o)) o.splice(nv(i) < 0 ? o.length + nv(i) : nv(i), 1); else if (o instanceof Map) o.delete(key(i)); } break; }
      case 'raise': { const v = s.v ? evalN(s.v, env) : 'Exception'; throw new PyError('Exception', pystr(v)); }
      case 'try': {
        try { execBlock(s.body, env); }
        catch (e) {
          if (!(e instanceof PyError)) throw e;
          const h = s.handlers.find((x: any) => !x.kind || x.kind === e.kind || x.kind === 'Exception');
          if (!h) throw e;
          if (h.name) env.set(h.name, e.message.replace(/^[A-Za-z]+: /, ''));
          execBlock(h.body, env);
        } finally { if (s.fin.length) execBlock(s.fin, env); }
        break;
      }
      case 'import': g.set(s.as, s.mod === 'math' ? mathMod : s.mod === 'turtle' ? turtleMod : (() => { throw new PyError('ModuleNotFoundError', `No module named '${s.mod}'`); })()); break;
      case 'from': {
        const m = s.mod === 'math' ? mathMod : s.mod === 'turtle' ? turtleMod : null;
        if (!m) throw new PyError('ModuleNotFoundError', `No module named '${s.mod}'`);
        for (const nm of s.names) { if (nm === '*') for (const k of Object.keys(m.attrs)) g.set(k, m.attrs[k]); else g.set(nm, m.attrs[nm]); }
        break;
      }
    }
  }

  try {
    const prog = new Parser(tokenize(src)).program();
    execBlock(prog, g);
    return { output: out.join(''), turtle, steps };
  } catch (e: any) {
    if (e instanceof PyError) return { output: out.join(''), error: e.message, turtle, steps };
    if (e instanceof ReturnSig) return { output: out.join(''), error: "SyntaxError: 'return' outside function", turtle, steps };
    if (e instanceof BreakSig || e instanceof ContinueSig) return { output: out.join(''), error: "SyntaxError: 'break' outside loop", turtle, steps };
    if (e instanceof RangeError) return { output: out.join(''), error: 'RecursionError: maximum recursion depth exceeded', turtle, steps };
    return { output: out.join(''), error: `InternalError: ${e?.message ?? e}`, turtle, steps };
  }
}
