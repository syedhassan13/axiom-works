import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, matrix, sort } from '../helpers';

export default defineChapter({
  id: 'mat-02', subject: 'math', num: 2, title: 'Matrices and Determinants', icon: '🔢',
  blurb: 'Matrix algebra, determinants, inverses, rank and solving linear systems.',
  boss: { name: 'The Matrix Golem', emoji: '🗿', taunt: 'Multiply me in the wrong order and I shall crumble… you!' },
  topics: [
    { id: 't1', title: '2.1 Types of matrices', ref: 'Unit 2 §2.1' },
    { id: 't2', title: '2.2 Algebra of matrices', ref: 'Unit 2 §2.2' },
    { id: 't3', title: '2.3 Determinants & inverse', ref: 'Unit 2 §2.3–2.4' },
    { id: 't4', title: '2.4 Solving linear systems', ref: 'Unit 2 §2.5–2.7' },
  ],
  concepts: [
    { id: 'c-types', topic: 't1', title: 'Order and types of matrices', sim: 'matrix-lab',
      body: 'A matrix with $m$ rows and $n$ columns has **order** $m\\times n$. Special types: **square** ($m=n$), **diagonal**, **scalar**, **identity** $I$, **zero** matrix, **symmetric** ($A^T=A$) and **skew-symmetric** ($A^T=-A$).' },
    { id: 'c-alg', topic: 't2', title: 'Addition, scalar and matrix multiplication', formulas: ['f-prod'], sim: 'matrix-lab',
      body: 'Add or subtract matrices of the **same order** entry by entry. Multiply by a scalar entry by entry.\n\n$AB$ exists only if the **number of columns of $A$ = number of rows of $B$**. Entry $(AB)_{ij}$ is row $i$ of $A$ dotted with column $j$ of $B$.\n\nMatrix multiplication is **not commutative** in general: $AB\\ne BA$.',
      mistakes: ['Multiplying entries position by position — that is *not* matrix multiplication.'] },
    { id: 'c-det', topic: 't3', title: 'Determinants', formulas: ['f-det2', 'f-det3'], sim: 'matrix-lab',
      body: 'For $A=\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}$, $\\det A = ad-bc$. For $3\\times3$ expand along a row using **cofactors** with the sign pattern $+,-,+$. A matrix is **singular** when $\\det A=0$.' },
    { id: 'c-inv', topic: 't3', title: 'Adjoint and inverse', formulas: ['f-inv2', 'f-adj'], sim: 'matrix-lab',
      body: 'A square matrix has an inverse iff it is non-singular. $A^{-1}=\\dfrac{\\operatorname{adj}A}{\\det A}$. For a $2\\times2$ matrix swap the diagonal, negate the off-diagonal entries and divide by the determinant. Also $(AB)^{-1}=B^{-1}A^{-1}$.' },
    { id: 'c-sys', topic: 't4', title: 'Solving linear systems', formulas: ['f-sol'], sim: 'matrix-lab',
      body: 'Write $AX=B$. If $\\det A\\ne0$ then $X=A^{-1}B$ (a unique solution). Alternatively use **Cramer\'s rule** or row-reduce the augmented matrix. If $\\det A=0$ the system has no solution or infinitely many.' },
  ],
  formulas: [
    { id: 'f-prod', name: 'Matrix product', tex: '(AB)_{ij}=\\sum_k a_{ik}b_{kj}' },
    { id: 'f-det2', name: '2×2 determinant', tex: '\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc' },
    { id: 'f-det3', name: '3×3 expansion', tex: '\\det A=a_{11}C_{11}+a_{12}C_{12}+a_{13}C_{13}' },
    { id: 'f-inv2', name: '2×2 inverse', tex: 'A^{-1}=\\frac{1}{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}' },
    { id: 'f-adj', name: 'Inverse via adjoint', tex: 'A^{-1}=\\frac{\\operatorname{adj}A}{|A|}' },
    { id: 'f-sol', name: 'Solution of AX=B', tex: 'X=A^{-1}B' },
  ],
  sims: ['matrix-lab'], games: [],
  past: 'FBISE emphasis: find A^{-1} for a 2×2 / 3×3 matrix, verify (AB)^T = B^T A^T, solve a 3-variable system by matrices or Cramer\'s rule, determinant properties.',
  questions: [
    mcq('c-types', 1, 'A matrix with 3 rows and 4 columns has order:', ['$4\\times3$', '$3\\times4$', '$12$', '$3\\times3$'], 1, 'Order is rows × columns.'),
    match('c-types', 1, 'Match the matrix type with its property.', [['Symmetric', '$A^T=A$'], ['Skew-symmetric', '$A^T=-A$'], ['Identity', '$AI=A$'], ['Singular', '$\\det A=0$']], 'Memorise the defining equations.'),
    tf('c-types', 2, 'A skew-symmetric matrix has all diagonal entries equal to zero.', true, '$a_{ii}=-a_{ii}$ ⇒ $a_{ii}=0$.'),
    matrix('c-alg', 1, 'Compute $\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}+\\begin{pmatrix}5&6\\\\7&8\\end{pmatrix}$.', [[6, 8], [10, 12]], 'Add entry by entry.'),
    matrix('c-alg', 2, 'Compute $\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$.', [[2, 1], [4, 3]], 'Right-multiplying by this swap matrix swaps the columns.'),
    matrix('c-alg', 2, 'Find $2A - B$ with $A=\\begin{pmatrix}1&0\\\\2&3\\end{pmatrix}$, $B=\\begin{pmatrix}1&1\\\\1&1\\end{pmatrix}$.', [[1, -1], [3, 5]], '$2A=\\begin{pmatrix}2&0\\\\4&6\\end{pmatrix}$ then subtract $B$.'),
    mcq('c-alg', 2, 'If $A$ is $2\\times3$ and $B$ is $3\\times4$, then $AB$ has order:', ['$2\\times4$', '$3\\times3$', '$4\\times2$', 'undefined'], 0, 'Inner dimensions match (3); the result is outer dimensions $2\\times4$.'),
    tf('c-alg', 2, 'For all square matrices, $AB = BA$.', false, 'Matrix multiplication is not commutative.', { mis: 'Matrix products are order-dependent.' }),
    mcq('c-alg', 3, '$(AB)^T =$', ['$A^TB^T$', '$B^TA^T$', '$AB$', '$BA$'], 1, 'The transpose reverses the order of the product.', { src: 'FBISE Mathematics HSSC-I pattern' }),
    num('c-det', 1, 'Find $\\begin{vmatrix}3&1\\\\2&4\\end{vmatrix}$.', 10, undefined, '$3\\cdot4-1\\cdot2=10$.'),
    num('c-det', 2, 'Find $\\begin{vmatrix}1&2&3\\\\0&4&5\\\\0&0&6\\end{vmatrix}$.', 24, undefined, 'For a triangular matrix the determinant is the product of the diagonal: $1\\cdot4\\cdot6=24$.'),
    steps('c-det', 3, 'Evaluate $\\begin{vmatrix}2&0&1\\\\1&3&2\\\\0&1&1\\end{vmatrix}$.', [
      step.num('First cofactor', '$2\\begin{vmatrix}3&2\\\\1&1\\end{vmatrix}=$?', 2, undefined, '$2(3-2)=2$.'),
      step.num('Second term', 'The middle term is $-0\\cdot(\\dots)=$?', 0, undefined, 'It is multiplied by 0.'),
      step.num('Third cofactor', '$+1\\begin{vmatrix}1&3\\\\0&1\\end{vmatrix}=$?', 1, undefined, '$1\\cdot1-3\\cdot0=1$.'),
      step.num('Total', 'Sum the three terms.', 3, undefined, '$2+0+1=3$.'),
    ], 'Expand along a row or column containing zeros to save work.'),
    mcq('c-det', 2, 'If two rows of a determinant are identical, its value is:', ['1', '0', '−1', 'depends'], 1, 'Swapping the identical rows changes the sign but not the matrix ⇒ $D=-D$ ⇒ $D=0$.'),
    tf('c-det', 2, 'Interchanging two rows of a determinant multiplies its value by −1.', true, 'A basic property of determinants.'),
    num('c-det', 3, 'If $\\det A = 5$ for a $3\\times3$ matrix, what is $\\det(2A)$?', 40, undefined, '$\\det(kA)=k^n\\det A=8\\cdot5=40$.'),
    matrix('c-inv', 2, 'Find $A^{-1}$ for $A=\\begin{pmatrix}2&1\\\\1&1\\end{pmatrix}$.', [[1, -1], [-1, 2]], '$\\det=1$, so $A^{-1}=\\begin{pmatrix}1&-1\\\\-1&2\\end{pmatrix}$.'),
    mcq('c-inv', 1, 'A matrix is singular when:', ['$\\det A=1$', '$\\det A=0$', '$A=I$', '$A$ is symmetric'], 1, 'Singular means non-invertible: $\\det A=0$.'),
    mcq('c-inv', 3, '$(AB)^{-1}=$', ['$A^{-1}B^{-1}$', '$B^{-1}A^{-1}$', '$BA$', '$(BA)^{-1}$'], 1, 'Reverse the order, like socks and shoes.'),
    steps('c-sys', 3, 'Solve $x + y = 5,\\ x - y = 1$ using matrices.', [
      step.num('Determinant', '$\\det\\begin{pmatrix}1&1\\\\1&-1\\end{pmatrix}=$?', -2, undefined, '$-1-1=-2$.'),
      step.num('x', 'Using Cramer: $x = \\dfrac{\\begin{vmatrix}5&1\\\\1&-1\\end{vmatrix}}{-2}=$?', 3, undefined, '$\\dfrac{-5-1}{-2}=3$.'),
      step.num('y', 'And $y=$?', 2, undefined, '$y=5-3=2$.'),
    ], 'Cramer\'s rule needs a non-zero determinant.'),
    mcq('c-sys', 2, 'If $\\det A=0$ for the coefficient matrix of $AX=B$, the system:', ['has a unique solution', 'has no unique solution', 'always has infinitely many solutions', 'is homogeneous'], 1, 'No unique solution: it has either none or infinitely many.'),
    multi('c-sys', 3, 'Which methods can solve $AX=B$ when $\\det A\\ne0$?', ['$X=A^{-1}B$', 'Cramer\'s rule', 'Row reduction of $[A|B]$', 'Dividing $B$ by $A$ entrywise'], [0, 1, 2], 'There is no entrywise division of matrices.'),
    order('c-sys', 3, 'Order the steps to solve a linear system by the inverse method.', ['Write the system as $AX=B$', 'Compute $\\det A\\ne0$', 'Find $A^{-1}$', 'Compute $X=A^{-1}B$'], 'Check the determinant before inverting.'),
    steps('c-inv', 4, 'Find $x$ if $A=\\begin{pmatrix}x&2\\\\3&4\\end{pmatrix}$ is singular.', [
      step.num('Determinant', 'Write $\\det A$ in terms of $x$: $4x-6$. Set it to 0 and find $x$.', 1.5, undefined, '$4x=6$, $x=1.5$.'),
      step.choice('Meaning', 'At that $x$ the matrix is…', ['invertible', 'singular', 'identity'], 1, 'det = 0 ⇒ singular.'),
    ], 'Singular matrices have a zero determinant.'),
  ],
  generators: [
    gen('c-det', 1, (r) => { const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9), d = r.int(1, 9); const v = a * d - b * c;
      return num('c-det', 1, `Find $\\begin{vmatrix}${a}&${b}\\\\${c}&${d}\\end{vmatrix}$.`, v, undefined, `${a}×${d} − ${b}×${c} = ${v}.`); }),
    gen('c-alg', 2, (r) => { const m = [0, 0, 0, 0].map(() => r.int(1, 5)), n = [0, 0, 0, 0].map(() => r.int(1, 5));
      const p = [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3]];
      return matrix('c-alg', 2, `Multiply $\\begin{pmatrix}${m[0]}&${m[1]}\\\\${m[2]}&${m[3]}\\end{pmatrix}\\begin{pmatrix}${n[0]}&${n[1]}\\\\${n[2]}&${n[3]}\\end{pmatrix}$.`, [[p[0], p[1]], [p[2], p[3]]], 'Row × column for each entry.'); }),
    gen('c-inv', 2, (r) => { const k = r.int(2, 5); const a = r.int(2, 7), b = r.int(1, 4), c = r.int(1, 4); const d = (1 + b * c) / a; // not integer, so instead pick det 1 families
      void d; void k; const p = r.int(1, 4), q = r.int(1, 4); // A = [[1,p],[q,1+pq]] has det 1
      const A = [[1, p], [q, 1 + p * q]]; return matrix('c-inv', 2, `The matrix $A=\\begin{pmatrix}1&${p}\\\\${q}&${1 + p * q}\\end{pmatrix}$ has determinant 1. Find $A^{-1}$.`, [[A[1][1], -p], [-q, 1]], 'Swap the diagonal, negate the off-diagonal; $\\det=1$.'); }),
    gen('c-sys', 3, (r) => { const x = r.int(1, 6), y = r.int(1, 6), a = r.int(1, 4), b = r.int(1, 4), c = r.int(1, 4), d = r.int(1, 4); const det = a * d - b * c;
      if (det === 0) return num('c-sys', 2, `Solve $x+y=${x + y},\\ x-y=${x - y}$. Find $x$.`, x, undefined, `Adding: $2x=${2 * x}$.`);
      return num('c-sys', 3, `Solve $${a}x+${b}y=${a * x + b * y}$ and $${c}x+${d}y=${c * x + d * y}$. Find $x$.`, x, undefined, `By Cramer: $x=(${a * x + b * y}\\cdot${d}-${b}\\cdot${c * x + d * y})/${det}=${x}$.`); }),
    gen('c-det', 3, (r) => { const a = r.int(1, 5), b = r.int(1, 5), c = r.int(1, 5); const d = a * b * c;
      return num('c-det', 3, `Find $\\begin{vmatrix}${a}&7&2\\\\0&${b}&9\\\\0&0&${c}\\end{vmatrix}$.`, d, undefined, `Upper triangular: product of diagonal $=${a}\\cdot${b}\\cdot${c}=${d}$.`); }),
  ],
});
