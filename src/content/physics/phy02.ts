import { defineChapter, mcq, tf, num, fill, match, steps, step, multi, gen, mcqShuffled, fx, build, expr } from '../helpers';

const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mag = (a: number[]) => Math.hypot(a[0], a[1], a[2]);

export default defineChapter({
  id: 'phy-02', subject: 'physics', num: 2, title: 'Vectors', icon: '🧭',
  blurb: 'Resolve vectors into components and master the dot and cross products.',
  boss: { name: 'Vector Vortex', emoji: '🌪️', taunt: 'Direction matters! Can you keep up?' },
  topics: [{ id: 't1', title: '2.1 Vector resolution', ref: 'Unit 2 §2.1' }, { id: 't2', title: '2.2 Product of vectors', ref: 'Unit 2 §2.2' }],
  concepts: [
    { id: 'c-comp', topic: 't1', title: 'Rectangular components', sim: 'vector-lab', body: 'A vector $\\vec A$ in a plane can be **resolved** into two perpendicular components along $x$ and $y$:\n\n$A_x = A\\cos\\theta,\\quad A_y = A\\sin\\theta$\n\nwhere $\\theta$ is measured from the +x axis. The magnitude and direction come back from $A = \\sqrt{A_x^2 + A_y^2}$, $\\theta = \\tan^{-1}(A_y/A_x)$.\n\nUnit vectors $\\hat i, \\hat j, \\hat k$ have magnitude 1 and point along +x, +y, +z: $\\vec A = A_x\\hat i + A_y\\hat j + A_z\\hat k$ and $A = \\sqrt{A_x^2+A_y^2+A_z^2}$.', formulas: ['f-res', 'f-mag'], mistakes: ['Check which angle is given: if $\\theta$ is measured from the y-axis, the sine and cosine swap.', 'Components are scalars with a sign; they can be negative.'], tip: 'Sketch the vector and the right-angled triangle first.' },
    { id: 'c-sum', topic: 't1', title: 'Adding vectors by components', body: 'To add vectors, add their **corresponding components**: $\\vec R = \\vec A + \\vec B$ gives $R_x = A_x+B_x$, $R_y = A_y+B_y$. Then find $R = \\sqrt{R_x^2+R_y^2}$ and the direction with $\\tan^{-1}$. Subtraction: add the negative.', formulas: ['f-mag'], mistakes: ['Never add magnitudes unless the vectors are parallel.'] },
    { id: 'c-dot', topic: 't2', title: 'Scalar (dot) product', sim: 'vector-lab', body: 'The **scalar product** gives a **scalar**: $\\vec A\\cdot\\vec B = AB\\cos\\theta = A_xB_x + A_yB_y + A_zB_z$.\n\nProperties: commutative ($\\vec A\\cdot\\vec B = \\vec B\\cdot\\vec A$), distributive; $\\hat i\\cdot\\hat i = 1$, $\\hat i\\cdot\\hat j = 0$. Perpendicular vectors give 0; parallel give $AB$. Examples: work $W = \\vec F\\cdot\\vec d$, power $P = \\vec F\\cdot\\vec v$.', formulas: ['f-dot', 'f-dotc'], mistakes: ['The dot product is a number, not a vector.', 'Dot product zero means perpendicular (if both vectors are non-zero).'] },
    { id: 'c-cross', topic: 't2', title: 'Vector (cross) product', sim: 'vector-lab', body: 'The **vector product** gives a **vector** perpendicular to both: $|\\vec A\\times\\vec B| = AB\\sin\\theta$, direction by the **right-hand rule**.\n\nIn components: $\\vec A\\times\\vec B = (A_yB_z - A_zB_y)\\hat i + (A_zB_x - A_xB_z)\\hat j + (A_xB_y - A_yB_x)\\hat k$.\n\nProperties: **not commutative** ($\\vec A\\times\\vec B = -\\vec B\\times\\vec A$); $\\hat i\\times\\hat j = \\hat k$, $\\hat j \\times\\hat k = \\hat i$, $\\hat k\\times\\hat i=\\hat j$; parallel vectors give zero. The magnitude equals the **area of the parallelogram** on the two vectors. Examples: torque $\\vec\\tau = \\vec r\\times\\vec F$, magnetic force.', formulas: ['f-cross', 'f-cross2'], mistakes: ['Swapping the order flips the sign.', 'Cross product of parallel vectors is zero, whereas the dot product of perpendicular ones is zero.'] },
  ],
  formulas: [
    { id: 'f-res', name: 'Components', tex: 'A_x = A\\cos\\theta,\\ A_y = A\\sin\\theta' }, { id: 'f-mag', name: 'Magnitude', tex: 'A=\\sqrt{A_x^2+A_y^2+A_z^2}' },
    { id: 'f-dot', name: 'Dot product', tex: '\\vec A\\cdot\\vec B = AB\\cos\\theta' }, { id: 'f-dotc', name: 'Dot in components', tex: '\\vec A\\cdot\\vec B = A_xB_x + A_yB_y + A_zB_z' },
    { id: 'f-cross', name: 'Cross product magnitude', tex: '|\\vec A\\times\\vec B| = AB\\sin\\theta' }, { id: 'f-cross2', name: 'Cross product (determinant)', tex: '\\vec A\\times\\vec B = \\begin{vmatrix}\\hat i&\\hat j&\\hat k\\\\A_x&A_y&A_z\\\\B_x&B_y&B_z\\end{vmatrix}' },
  ],
  sims: ['vector-lab'], games: [],
  past: 'Frequent: properties of cross product, A·B = AxBx+AyBy+AzBz proof, area of a parallelogram from two vectors (FBISE Section B).',
  questions: [
    mcq('c-comp', 1, 'A vector of magnitude 10 units makes $30^\\circ$ with the +x axis. Its x-component is:', ['5', '8.66', '10', '17.3'], 1, '$A_x = 10\\cos30^\\circ = 8.66$.', { hints: ['$A_x = A\\cos\\theta$'] }),
    num('c-comp', 2, 'A force of 50 N acts at $37^\\circ$ above the horizontal. Find its **vertical** component.', 50 * Math.sin((37 * Math.PI) / 180), 'N', '$F_y = 50\\sin37^\\circ = 30.1$ N.', { hints: ['Vertical = sine when the angle is from the horizontal.'], tol: 0.01 }),
    num('c-comp', 2, 'A vector has components $A_x = 3$ and $A_y = 4$. Find its magnitude.', 5, 'units', '$A=\\sqrt{3^2+4^2}=5$.'),
    num('c-comp', 3, 'Find the angle (in degrees) above +x of the vector $6\\hat i + 8\\hat j$.', (Math.atan2(8, 6) * 180) / Math.PI, '°', '$\\theta=\\tan^{-1}(8/6)=53.1^\\circ$.', { tol: 0.01 }),
    num('c-comp', 3, 'Magnitude of $\\vec A = 2\\hat i - 3\\hat j + 6\\hat k$.', 7, 'units', '$\\sqrt{4+9+36} = \\sqrt{49} = 7$.'),
    match('c-comp', 1, 'Match each unit vector with its direction.', [['$\\hat i$', '+x axis'], ['$\\hat j$', '+y axis'], ['$\\hat k$', '+z axis']], 'Unit vectors have magnitude one and point along the axes.'),
    mcq('c-sum', 2, '$\\vec A = 3\\hat i + 4\\hat j$ and $\\vec B = -\\hat i + 2\\hat j$. Then $\\vec A+\\vec B$ is:', ['$2\\hat i + 6\\hat j$', '$4\\hat i + 2\\hat j$', '$2\\hat i + 2\\hat j$', '$-3\\hat i + 8\\hat j$'], 0, 'Add component by component: $(3-1)\\hat i + (4+2)\\hat j$.'),
    tf('c-sum', 1, 'The magnitude of $\\vec A+\\vec B$ always equals $A + B$.', false, 'Only when the vectors point in the same direction. In general $|\\vec A+\\vec B| \\le A+B$.', { mis: 'Vectors are added with direction taken into account.' }),
    mcq('c-dot', 1, 'The scalar product of two perpendicular vectors is:', ['maximum', 'zero', '1', 'negative'], 1, '$AB\\cos90^\\circ = 0$.'),
    num('c-dot', 2, 'Find $\\vec A\\cdot\\vec B$ for $\\vec A = 2\\hat i + 3\\hat j - \\hat k$ and $\\vec B = \\hat i - 2\\hat j + 4\\hat k$.', 2 - 6 - 4, undefined, '$2(1)+3(-2)+(-1)(4) = -8$.', { hints: ['Multiply matching components and add.'] }),
    expr('c-dot', 3, 'Show that the scalar product is commutative: simplify $\\hat i\\cdot\\hat j + \\hat j\\cdot\\hat i$ (give the number).', '0', '$\\hat i\\cdot\\hat j = 0$ and by commutativity $\\hat j\\cdot\\hat i=0$ too.', { vars: [] }),
    num('c-dot', 3, 'Two vectors of magnitude 4 and 5 have a dot product of 10. Find the angle between them (degrees).', (Math.acos(10 / 20) * 180) / Math.PI, '°', '$\\cos\\theta = 10/20 = 0.5\\Rightarrow\\theta = 60^\\circ$.'),
    mcq('c-dot', 2, 'A force $\\vec F$ moves an object through displacement $\\vec d$. The work done is:', ['$\\vec F\\times\\vec d$', '$\\vec F\\cdot\\vec d$', '$F+d$', '$F/d$'], 1, 'Work is a scalar: $W = \\vec F\\cdot\\vec d = Fd\\cos\\theta$.'),
    mcq('c-cross', 1, 'The cross product of two parallel vectors is:', ['maximum', 'zero', 'a scalar', 'unity'], 1, '$AB\\sin0^\\circ = 0$.', { src: 'FBISE style' }),
    tf('c-cross', 2, '$\\vec A\\times\\vec B = \\vec B\\times\\vec A$.', false, 'The cross product is anti-commutative: $\\vec A\\times\\vec B = -\\vec B\\times\\vec A$.'),
    mcq('c-cross', 2, '$\\hat i \\times \\hat j$ equals:', ['$\\hat k$', '$-\\hat k$', '0', '1'], 0, 'Right-hand rule: x × y = z.'),
    num('c-cross', 3, 'Find the area of the parallelogram whose adjacent sides are $\\vec A = \\hat i + 6\\hat j + 2\\hat k$ and $\\vec B = 7\\hat i + \\hat j + 5\\hat k$ (in square units).', mag(cross([1, 6, 2], [7, 1, 5])), 'sq. units', '$\\vec A\\times\\vec B = (30-2)\\hat i + (14-5)\\hat j + (1-42)\\hat k = 28\\hat i + 9\\hat j - 41\\hat k$; magnitude $\\sqrt{784+81+1681} = 50.5$.', { src: 'FBISE Physics HSSC-I pattern', hints: ['Area = |A × B|.'] }),
    multi('c-cross', 3, 'Which statements about the cross product are TRUE?', ['The result is a vector', 'It is perpendicular to both vectors', 'It is commutative', 'Its magnitude is $AB\\sin\\theta$'], [0, 1, 3], 'Anti-commutative, so "commutative" is false.'),
    steps('c-cross', 3, 'The dot and cross product magnitudes of two vectors are 6 and 8. Find the angle between them.', [
      step.num('Divide', 'Use $\\tan\\theta = \\dfrac{|\\vec A\\times\\vec B|}{\\vec A\\cdot\\vec B}$. Compute the ratio.', 8 / 6, undefined, '$8/6 = 1.333$.', 0.01),
      step.num('Invert', 'Find $\\theta$ in degrees.', (Math.atan(8 / 6) * 180) / Math.PI, '°', '$\\theta = \\tan^{-1}(1.333) = 53.1^\\circ$.', 0.01),
    ], 'Dividing $AB\\sin\\theta$ by $AB\\cos\\theta$ cancels the unknown magnitudes.'),
    build('c-dotc', 2, 'Build the component form of the dot product.', ['A_xB_x', '+', 'A_yB_y', '+', 'A_zB_z', '-'], ['A_xB_x', '+', 'A_yB_y', '+', 'A_zB_z'], 'Multiply like components and add.', { extra: [] }),
  ].map((q) => ((q as any).concept === 'c-dotc' ? { ...q, concept: 'c-dot' } : q)),
  generators: [
    gen('c-comp', 2, (r) => { const A = r.int(5, 60), t = r.pick([20, 25, 30, 35, 40, 53, 60]); const x = r.pick(['x', 'y']); const v = x === 'x' ? A * Math.cos((t * Math.PI) / 180) : A * Math.sin((t * Math.PI) / 180);
      return num('c-comp', 2, `A vector of magnitude ${A} makes ${t}° with the +x axis. Find its ${x}-component.`, v, 'units', `A_${x} = ${A}${x === 'x' ? 'cos' : 'sin'}${t}° = ${fx(v)}.`, { hints: ['A_x = A cos θ; A_y = A sin θ.'] }); }),
    gen('c-comp', 3, (r) => { const a = r.int(-9, 9) || 3, b = r.int(-9, 9) || 4, c = r.int(1, 9); const m = Math.hypot(a, b, c);
      return num('c-comp', 3, `Find the magnitude of $\\vec A = ${a}\\hat i ${b < 0 ? '-' : '+'} ${Math.abs(b)}\\hat j + ${c}\\hat k$.`, m, 'units', `√(${a}² + ${b}² + ${c}²) = √${a * a + b * b + c * c} = ${fx(m)}.`); }),
    gen('c-dot', 2, (r) => { const a = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)], b = [r.int(-5, 5), r.int(-5, 5), r.int(-5, 5)]; const s = (v: number[]) => `${v[0]}\\hat i ${v[1] < 0 ? '-' : '+'} ${Math.abs(v[1])}\\hat j ${v[2] < 0 ? '-' : '+'} ${Math.abs(v[2])}\\hat k`;
      return num('c-dot', 2, `Find $\\vec A\\cdot\\vec B$ for $\\vec A = ${s(a)}$ and $\\vec B = ${s(b)}$.`, dot(a, b), undefined, `${a[0]}(${b[0]}) + ${a[1]}(${b[1]}) + ${a[2]}(${b[2]}) = ${dot(a, b)}.`, { abs: 0.01, hints: ['Multiply matching components, then add.'] }); }),
    gen('c-cross', 3, (r) => { let a = [r.int(-4, 5), r.int(-4, 5), r.int(-4, 5)], b = [r.int(-4, 5), r.int(-4, 5), r.int(-4, 5)]; const c = cross(a, b); if (mag(c) < 1) { a = [1, 2, 3]; b = [3, 1, 2]; } const cc = cross(a, b); const s = (v: number[]) => `${v[0]}\\hat i ${v[1] < 0 ? '-' : '+'} ${Math.abs(v[1])}\\hat j ${v[2] < 0 ? '-' : '+'} ${Math.abs(v[2])}\\hat k`;
      return num('c-cross', 3, `Two adjacent sides of a parallelogram are $\\vec A = ${s(a)}$ and $\\vec B = ${s(b)}$. Find its area.`, mag(cc), 'sq. units', `A×B = (${cc[0]}, ${cc[1]}, ${cc[2]}); |A×B| = ${fx(mag(cc))}.`, { hints: ['Area = |A × B|', 'Use the determinant to find A × B first.'] }); }),
    gen('c-dot', 3, (r) => { const A = r.int(2, 9), B = r.int(2, 9), t = r.pick([30, 45, 60, 120, 135]); const d = A * B * Math.cos((t * Math.PI) / 180);
      return num('c-dot', 3, `Vectors of magnitudes ${A} and ${B} have an angle of ${t}° between them. Find $\\vec A\\cdot\\vec B$.`, d, undefined, `${A}×${B}×cos${t}° = ${fx(d)}.`, { abs: 0.02 }); }),
    gen('c-cross', 2, (r) => { const A = r.int(2, 9), B = r.int(2, 9), t = r.pick([30, 45, 60, 90, 120]); const d = A * B * Math.sin((t * Math.PI) / 180);
      return num('c-cross', 2, `Vectors of magnitudes ${A} and ${B} have ${t}° between them. Find $|\\vec A\\times\\vec B|$.`, d, undefined, `${A}×${B}×sin${t}° = ${fx(d)}.`, { abs: 0.02 }); }),
  ],
});
