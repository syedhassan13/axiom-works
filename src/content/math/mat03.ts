import { defineChapter, mcq, tf, num, fill, steps, step, multi, gen, fx, order, match, set, sort, expr } from '../helpers';

const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const tex = (v: number[]) => `${v[0]}\\mathbf i${v[1] < 0 ? '-' : '+'}${Math.abs(v[1])}\\mathbf j${v[2] < 0 ? '-' : '+'}${Math.abs(v[2])}\\mathbf k`;

export default defineChapter({
  id: 'mat-03', subject: 'math', num: 3, title: 'Vectors', icon: '🧭',
  blurb: 'Vectors in plane and space, dot and cross products, triple product and applications.',
  boss: { name: 'Vector Dragon', emoji: '🐉', taunt: 'My breath has both magnitude AND direction!' },
  topics: [
    { id: 't1', title: '3.1 Vectors in plane & space', ref: 'Unit 3 §3.1–3.2' },
    { id: 't2', title: '3.2 Properties of vector algebra', ref: 'Unit 3 §3.3–3.4' },
    { id: 't3', title: '3.3 Dot product', ref: 'Unit 3 §3.5' },
    { id: 't4', title: '3.4 Cross product & triple product', ref: 'Unit 3 §3.6–3.7' },
    { id: 't5', title: '3.5 Applications', ref: 'Unit 3 §3.8' },
  ],
  concepts: [
    { id: 'c-basic', topic: 't1', title: 'Magnitude, unit vectors and direction', formulas: ['f-mag'], sim: 'vector-lab',
      body: 'A vector $\\vec v = x\\mathbf i + y\\mathbf j + z\\mathbf k$ has **magnitude** $|\\vec v|=\\sqrt{x^2+y^2+z^2}$. A **unit vector** has magnitude 1: $\\hat v=\\vec v/|\\vec v|$. The **position vector** of $P(x,y,z)$ is $\\overrightarrow{OP}$, and $\\overrightarrow{AB}=\\vec B-\\vec A$ (head minus tail).' },
    { id: 'c-alg', topic: 't2', title: 'Vector addition and scalar multiplication', sim: 'vector-lab',
      body: 'Vectors add component by component (triangle/parallelogram law). Addition is **commutative and associative**; scalar multiplication distributes. $-\\vec v$ has the same magnitude and opposite direction. Two vectors are **parallel** iff one is a scalar multiple of the other.' },
    { id: 'c-dot', topic: 't3', title: 'Scalar (dot) product', formulas: ['f-dot', 'f-ang'], sim: 'vector-lab',
      body: '$\\vec a\\cdot\\vec b = |\\vec a||\\vec b|\\cos\\theta = a_1b_1+a_2b_2+a_3b_3$. The result is a **scalar**. If $\\vec a\\cdot\\vec b=0$ (and neither is zero) the vectors are **perpendicular**. $\\mathbf i\\cdot\\mathbf i=1$, $\\mathbf i\\cdot\\mathbf j=0$. Work done $W=\\vec F\\cdot\\vec d$.',
      mistakes: ['Calling the dot product a vector. It is a number.'] },
    { id: 'c-cross', topic: 't4', title: 'Vector (cross) product', formulas: ['f-cross', 'f-area'], sim: 'vector-lab',
      body: '$\\vec a\\times\\vec b = |\\vec a||\\vec b|\\sin\\theta\\,\\hat n$ is a **vector** perpendicular to both. Use the determinant $\\begin{vmatrix}\\mathbf i&\\mathbf j&\\mathbf k\\\\a_1&a_2&a_3\\\\b_1&b_2&b_3\\end{vmatrix}$. It is **anti-commutative**: $\\vec a\\times\\vec b=-\\vec b\\times\\vec a$. $|\\vec a\\times\\vec b|$ is the area of the parallelogram.' },
    { id: 'c-triple', topic: 't4', title: 'Scalar triple product', formulas: ['f-triple'],
      body: '$[\\vec a\\ \\vec b\\ \\vec c]=\\vec a\\cdot(\\vec b\\times\\vec c)$ equals the determinant of the three vectors\' components. Its absolute value is the **volume of the parallelepiped**; if it is zero the vectors are **coplanar**.' },
    { id: 'c-app', topic: 't5', title: 'Applications of vectors', formulas: ['f-work', 'f-torque'],
      body: '**Work** $W=\\vec F\\cdot\\vec d$; **torque** $\\vec\\tau=\\vec r\\times\\vec F$; area of a triangle with sides $\\vec a,\\vec b$ is $\\tfrac12|\\vec a\\times\\vec b|$; the projection of $\\vec a$ on $\\vec b$ is $\\dfrac{\\vec a\\cdot\\vec b}{|\\vec b|}$.' },
  ],
  formulas: [
    { id: 'f-mag', name: 'Magnitude', tex: '|\\vec v|=\\sqrt{x^2+y^2+z^2}' },
    { id: 'f-dot', name: 'Dot product', tex: '\\vec a\\cdot\\vec b=|\\vec a||\\vec b|\\cos\\theta' },
    { id: 'f-ang', name: 'Angle between vectors', tex: '\\cos\\theta=\\frac{\\vec a\\cdot\\vec b}{|\\vec a||\\vec b|}' },
    { id: 'f-cross', name: 'Cross product magnitude', tex: '|\\vec a\\times\\vec b|=|\\vec a||\\vec b|\\sin\\theta' },
    { id: 'f-area', name: 'Parallelogram area', tex: '\\text{Area}=|\\vec a\\times\\vec b|' },
    { id: 'f-triple', name: 'Triple product', tex: '[\\vec a\\ \\vec b\\ \\vec c]=\\vec a\\cdot(\\vec b\\times\\vec c)' },
    { id: 'f-work', name: 'Work', tex: 'W=\\vec F\\cdot\\vec d' },
    { id: 'f-torque', name: 'Torque', tex: '\\vec\\tau=\\vec r\\times\\vec F' },
  ],
  sims: ['vector-lab'], games: [],
  past: 'FBISE emphasis: unit vector in a given direction, angle between two vectors, area of a triangle/parallelogram by cross product, work done by a force, coplanarity via the triple product.',
  questions: [
    num('c-basic', 1, 'Find $|3\\mathbf i+4\\mathbf j|$.', 5, undefined, '$\\sqrt{9+16}=5$.'),
    num('c-basic', 2, 'Find $|2\\mathbf i-3\\mathbf j+6\\mathbf k|$.', 7, undefined, '$\\sqrt{4+9+36}=7$.'),
    mcq('c-basic', 1, 'A unit vector has magnitude:', ['0', '1', '−1', 'any positive number'], 1, 'By definition.'),
    steps('c-basic', 2, 'Find the unit vector along $\\vec v=2\\mathbf i-2\\mathbf j+\\mathbf k$.', [
      step.num('Magnitude', '$|\\vec v|=$?', 3, undefined, '$\\sqrt{4+4+1}=3$.'),
      step.num('x-component', 'The $\\mathbf i$ component of $\\hat v$ is…', 2 / 3, undefined, '$2/3\\approx0.667$.'),
      step.num('y-component', 'The $\\mathbf j$ component is…', -2 / 3, undefined, '$-2/3$.'),
    ], 'Divide each component by the magnitude.'),
    num('c-basic', 2, 'If $A(1,2,3)$ and $B(4,6,15)$, find $|\\overrightarrow{AB}|$.', 13, undefined, '$\\overrightarrow{AB}=3\\mathbf i+4\\mathbf j+12\\mathbf k$; magnitude $\\sqrt{9+16+144}=13$.'),
    mcq('c-alg', 1, '$(\\mathbf i+2\\mathbf j)+(3\\mathbf i-\\mathbf j)=$', ['$4\\mathbf i+\\mathbf j$', '$2\\mathbf i+3\\mathbf j$', '$4\\mathbf i+3\\mathbf j$', '$-2\\mathbf i+3\\mathbf j$'], 0, 'Add components.'),
    tf('c-alg', 2, 'Vector addition is commutative.', true, '$\\vec a+\\vec b=\\vec b+\\vec a$.'),
    num('c-alg', 2, 'For what value of $k$ is $2\\mathbf i+3\\mathbf j$ parallel to $4\\mathbf i+k\\mathbf j$?', 6, undefined, 'Parallel ⇒ $4/2 = k/3$ ⇒ $k=6$.'),
    num('c-dot', 1, 'Find $(2\\mathbf i+3\\mathbf j)\\cdot(4\\mathbf i-\\mathbf j)$.', 5, undefined, '$8-3=5$.'),
    num('c-dot', 2, 'Find $k$ so that $\\mathbf i+k\\mathbf j$ is perpendicular to $3\\mathbf i-6\\mathbf j$.', 0.5, undefined, '$3-6k=0$ ⇒ $k=1/2$.'),
    mcq('c-dot', 2, 'The dot product of two perpendicular vectors is:', ['1', '−1', '0', 'undefined'], 2, '$\\cos90^\\circ=0$.'),
    num('c-dot', 3, 'Find the angle (degrees) between $\\mathbf i+\\mathbf j$ and $\\mathbf j$.', 45, '°', '$\\cos\\theta=\\dfrac{1}{\\sqrt2\\cdot1}$ ⇒ $\\theta=45^\\circ$.'),
    tf('c-dot', 1, 'The scalar product of two vectors is a vector.', false, 'It is a scalar (a number).'),
    steps('c-cross', 3, 'Compute $(\\mathbf i+2\\mathbf j+3\\mathbf k)\\times(4\\mathbf i+5\\mathbf j+6\\mathbf k)$.', [
      step.num('i-component', '$a_2b_3-a_3b_2=$?', -3, undefined, '$12-15=-3$.'),
      step.num('j-component', '$a_3b_1-a_1b_3=$?', 6, undefined, '$12-6=6$.'),
      step.num('k-component', '$a_1b_2-a_2b_1=$?', -3, undefined, '$5-8=-3$.'),
    ], 'The result $-3\\mathbf i+6\\mathbf j-3\\mathbf k$ is perpendicular to both vectors.'),
    mcq('c-cross', 1, '$\\mathbf i\\times\\mathbf j=$', ['$\\mathbf k$', '$-\\mathbf k$', '$0$', '$1$'], 0, 'Right-hand rule.'),
    mcq('c-cross', 2, '$\\vec a\\times\\vec b$ and $\\vec b\\times\\vec a$ are:', ['equal', 'opposite', 'perpendicular', 'both zero'], 1, 'Cross product is anti-commutative.'),
    num('c-cross', 2, 'Find the area of the parallelogram with sides $2\\mathbf i$ and $3\\mathbf j$.', 6, 'sq. units', '$|2\\mathbf i\\times3\\mathbf j|=6$.'),
    num('c-triple', 3, 'Find $[\\mathbf i\\ \\mathbf j\\ \\mathbf k]$.', 1, undefined, '$\\mathbf i\\cdot(\\mathbf j\\times\\mathbf k)=\\mathbf i\\cdot\\mathbf i=1$.'),
    mcq('c-triple', 3, 'Three vectors are coplanar when their scalar triple product is:', ['1', '0', '−1', 'maximum'], 1, 'Zero volume parallelepiped ⇒ same plane.'),
    num('c-app', 2, 'A force $\\vec F=3\\mathbf i+4\\mathbf j$ N moves a body by $\\vec d=2\\mathbf i+\\mathbf j$ m. Find the work done.', 10, 'J', '$W=\\vec F\\cdot\\vec d=6+4=10$ J.'),
    num('c-app', 3, 'Area of the triangle with sides $\\vec a=\\mathbf i+\\mathbf j$, $\\vec b=\\mathbf i-\\mathbf j$ (as vectors from one vertex).', 1, 'sq. units', '$\\tfrac12|\\vec a\\times\\vec b|=\\tfrac12|-2\\mathbf k|=1$.'),
    match('c-cross', 2, 'Match product with its type.', [['Dot product', 'scalar'], ['Cross product', 'vector'], ['Triple product', 'scalar volume'], ['Unit vector', 'magnitude 1']], 'Dot→scalar; cross→vector.'),
    order('c-app', 3, 'Order the steps to find the angle between two vectors.', ['Compute $\\vec a\\cdot\\vec b$', 'Compute $|\\vec a|$ and $|\\vec b|$', 'Divide to get $\\cos\\theta$', 'Take $\\cos^{-1}$'], 'Dot, magnitudes, ratio, inverse cosine.'),
    steps('c-triple', 4, 'Find $k$ so that $\\mathbf i+2\\mathbf j+3\\mathbf k$, $2\\mathbf i+\\mathbf j+k\\mathbf k$ and $\\mathbf i+\\mathbf j+\\mathbf k$ are coplanar.', [
      step.choice('Expand', 'Expanding $\\begin{vmatrix}1&2&3\\\\2&1&k\\\\1&1&1\\end{vmatrix}$ along row 1 gives…', ['$k$', '$k-1$', '$2k$'], 0, '$1(1-k)-2(2-k)+3(2-1)=k$.'),
      step.num('Answer', 'So $k=$?', 0, undefined, 'Coplanar iff the triple product is zero ⇒ $k=0$.'),
    ], 'Coplanar ⇔ triple product 0.'),
  ],
  generators: [
    gen('c-basic', 1, (r) => { const t = r.pick([[3, 4, 0, 5], [6, 8, 0, 10], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9]]); const [a, b, c, m] = t;
      return num('c-basic', 1, `Find $|${tex([a, b, c])}|$.`, m, undefined, `$\\sqrt{${a * a}+${b * b}+${c * c}}=${m}$.`); }),
    gen('c-dot', 2, (r) => { const a = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)], b = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)]; const d = dot(a, b);
      return num('c-dot', 2, `Find $(${tex(a)})\\cdot(${tex(b)})$.`, d, undefined, `$${a[0]}(${b[0]})+${a[1]}(${b[1]})+${a[2]}(${b[2]}) = ${d}$.`); }),
    gen('c-cross', 3, (r) => { const a = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)], b = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; const c = cross(a, b); const k = r.int(0, 2); const nm = ['i', 'j', 'k'][k];
      return num('c-cross', 3, `For $\\vec a=${tex(a)}$ and $\\vec b=${tex(b)}$, find the $\\mathbf ${nm}$-component of $\\vec a\\times\\vec b$.`, c[k], undefined, `Use the determinant expansion: $\\vec a\\times\\vec b=${tex(c)}$.`); }),
    gen('c-app', 2, (r) => { const F = [r.int(1, 8), r.int(1, 8), r.int(0, 5)], d = [r.int(1, 6), r.int(1, 6), r.int(0, 5)]; const W = dot(F, d);
      return num('c-app', 2, `A force $${tex(F)}$ N displaces a body by $${tex(d)}$ m. Find the work done.`, W, 'J', `$W=\\vec F\\cdot\\vec d=${W}$ J.`); }),
    gen('c-alg', 2, (r) => { const p = r.int(1, 5), q = r.int(1, 5), k = r.int(2, 4);
      return num('c-alg', 2, `If $\\vec a=${p}\\mathbf i+${q}\\mathbf j$, find the $\\mathbf j$-component of $${k}\\vec a - \\mathbf j$.`, k * q - 1, undefined, `$${k}(${q}) - 1 = ${k * q - 1}$.`); }),
    gen('c-dot', 3, (r) => { const k = r.int(2, 9), m = r.int(2, 9); // a = i + k j ; b = m i + n j perpendicular => m + k n = 0 -> n = -m/k, choose m multiple of k
      const mm = k * m; return num('c-dot', 3, `Find $n$ so that $\\mathbf i+${k}\\mathbf j$ is perpendicular to $${mm}\\mathbf i+n\\mathbf j$.`, -m, undefined, `$${mm}+${k}n=0$ ⇒ $n=${-m}$.`); }),
  ],
});
void fx; void fill; void multi; void set; void sort; void expr; void tf;
