import { defineChapter, mcq, tf, num, match, steps, step, multi, gen, fx, order, sort, fill } from '../helpers';
const G = 9.8;
const dr = (d: number) => (d * Math.PI) / 180;

export default defineChapter({
  id: 'phy-03', subject: 'physics', num: 3, title: 'Translatory Motion', icon: '🏎️',
  blurb: 'Equations of motion, free fall, projectiles, momentum and collisions.',
  boss: { name: 'Momentum Titan', emoji: '🗿', taunt: 'I never stop moving. Can you calculate my impact?' },
  topics: [{ id: 't1', title: '3.1 Equations of motion', ref: 'Unit 3 §3.1' }, { id: 't2', title: '3.2 Projectile motion', ref: 'Unit 3 §3.2' }, { id: 't3', title: '3.3 Momentum & its conservation', ref: 'Unit 3 §3.3' }, { id: 't4', title: '3.4 Elastic and inelastic collisions', ref: 'Unit 3 §3.4' }],
  concepts: [
    { id: 'c-eq', topic: 't1', title: 'Equations of uniformly accelerated motion', sim: 'motion-graph', body: 'For **constant acceleration** along a line:\n\n$v_f = v_i + at$,  $s = v_i t + \\tfrac12 at^2$,  $2as = v_f^2 - v_i^2$.\n\nChoose the equation that contains the three known quantities and the one you want — it avoids solving simultaneous equations. The area under a $v$–$t$ graph is the displacement; its slope is the acceleration.', formulas: ['f-v', 'f-s', 'f-v2'], mistakes: ['These equations only hold for **constant** acceleration.', 'Convert to m/s before using them (km/h ÷ 3.6).', 'Deceleration means $a$ is negative when velocity is positive.'], tip: 'Write the five symbols $s, u, v, a, t$ and mark which three you know.' },
    { id: 'c-fall', topic: 't1', title: 'Free-fall motion', body: 'Near Earth\'s surface every freely falling body has the same downward acceleration $g = 9.8\\ \\text{m s}^{-2}$ (air resistance neglected). Use the same equations with $a = \\pm g$. Dropped from rest from height $h$: $t=\\sqrt{2h/g}$ and impact speed $v=\\sqrt{2gh}$. At the top of a throw the velocity is zero but the acceleration is still $g$.', formulas: ['f-fall'], mistakes: ['Mass does not affect free-fall acceleration.', 'At the highest point, velocity = 0 but acceleration ≠ 0.'] },
    { id: 'c-proj', topic: 't2', title: 'Projectile motion', sim: 'projectile-lab', body: 'A projectile has independent motions: **horizontal** at constant velocity ($a_x=0$) and **vertical** with $a_y=-g$. For launch speed $v_0$ at angle $\\theta$:\n\n- Time of flight $T = \\dfrac{2v_0\\sin\\theta}{g}$\n- Maximum height $H = \\dfrac{v_0^2\\sin^2\\theta}{2g}$\n- Range $R = \\dfrac{v_0^2\\sin2\\theta}{g}$\n\nRange is maximum at $45^\\circ$, and complementary angles ($\\theta$ and $90^\\circ-\\theta$) give the same range. At $45^\\circ$ the range is $R_{max}=v_0^2/g$, which equals 4 times the height reached.', formulas: ['f-T', 'f-H', 'f-R'], mistakes: ['The horizontal velocity of an ideal projectile never changes.', 'At the top, $v_y=0$ but $v_x\\ne0$, so the speed is not zero.', 'Air resistance reduces range and makes the path non-parabolic.'] },
    { id: 'c-mom', topic: 't3', title: 'Momentum and its conservation', body: '**Momentum** $\\vec p = m\\vec v$ (a vector, kg m s⁻¹). Newton\'s second law: $\\vec F = \\Delta\\vec p/\\Delta t$ and **impulse** $\\vec F\\Delta t=\\Delta\\vec p$. In a **closed (isolated) system** — no net external force — total momentum is **conserved**: $m_1v_1+m_2v_2 = m_1v_1\'+m_2v_2\'$.', formulas: ['f-p', 'f-cons'], mistakes: ['Momentum is conserved only if the net external force is zero.', 'Momentum is a vector — direction (signs) matters.'] },
    { id: 'c-coll', topic: 't4', title: 'Elastic and inelastic collisions', sim: 'collision-lab', body: 'In **all** collisions of an isolated system momentum is conserved.\n\n- **Elastic**: kinetic energy is also conserved; the relative speed of approach equals the relative speed of separation ($v_1-v_2 = v_2\'-v_1\'$).\n- **Inelastic**: kinetic energy is lost (to heat, sound, deformation). **Perfectly inelastic**: the bodies stick together: $v\'=\\dfrac{m_1v_1+m_2v_2}{m_1+m_2}$.\n\nFor an elastic collision with the second body initially at rest: $v_1\'=\\dfrac{m_1-m_2}{m_1+m_2}v_1$, $v_2\'=\\dfrac{2m_1}{m_1+m_2}v_1$.', formulas: ['f-stick', 'f-el1'], mistakes: ['"Inelastic" does not mean momentum is lost — only kinetic energy.', 'Equal masses in a head-on elastic collision exchange velocities.'] },
  ],
  formulas: [
    { id: 'f-v', name: 'First equation', tex: 'v_f = v_i + at' }, { id: 'f-s', name: 'Second equation', tex: 's = v_i t + \\tfrac12 a t^2' }, { id: 'f-v2', name: 'Third equation', tex: '2as = v_f^2 - v_i^2' },
    { id: 'f-fall', name: 'Free fall from rest', tex: 'h=\\tfrac12 g t^2,\\quad v=\\sqrt{2gh}' },
    { id: 'f-T', name: 'Time of flight', tex: 'T=\\frac{2v_0\\sin\\theta}{g}' }, { id: 'f-H', name: 'Maximum height', tex: 'H=\\frac{v_0^2\\sin^2\\theta}{2g}' }, { id: 'f-R', name: 'Range', tex: 'R=\\frac{v_0^2\\sin2\\theta}{g}' },
    { id: 'f-p', name: 'Momentum & impulse', tex: 'p=mv,\\quad F\\Delta t = \\Delta p' }, { id: 'f-cons', name: 'Conservation of momentum', tex: 'm_1v_1+m_2v_2=m_1v_1\'+m_2v_2\'' },
    { id: 'f-stick', name: 'Perfectly inelastic', tex: 'v\'=\\frac{m_1v_1+m_2v_2}{m_1+m_2}' }, { id: 'f-el1', name: 'Elastic, target at rest', tex: 'v_1\'=\\frac{m_1-m_2}{m_1+m_2}v_1,\\ v_2\'=\\frac{2m_1}{m_1+m_2}v_1' },
  ],
  sims: ['motion-graph', 'projectile-lab', 'collision-lab'], games: [],
  past: 'Common: s = ut + ½at² numericals (e.g. car accelerating from rest to 60 m/s in 5 s), time of flight depends on vertical component, elastic vs inelastic collisions, conservation of momentum, muzzle-velocity gun problems.',
  questions: [
    num('c-eq', 2, 'A car accelerates uniformly from rest to 60 m/s in 5 s. What distance does it cover?', 150, 'm', '$s = \\tfrac12(u+v)t = \\tfrac12(0+60)(5) = 150$ m.', { src: 'FBISE Physics HSSC-I paper pattern', hints: ['$a = 12\\ \\text{m/s}^2$ first, or use average velocity.'] }),
    num('c-eq', 1, 'A cyclist speeds up from 4 m/s to 10 m/s in 3 s. Find the acceleration.', 2, 'm/s²', '$a=(10-4)/3 = 2$.'),
    steps('c-eq', 3, 'On dry concrete a car decelerates at 7.00 m/s². It travels at 30 m/s. Find the stopping distance.', [
      step.choice('Pick the equation', 'Known: $v_i, v_f=0, a$. Unknown: $s$. Which equation?', ['$v_f=v_i+at$', '$2as=v_f^2-v_i^2$', '$s=v_it+\\tfrac12at^2$'], 1, 'It has no time, exactly what we need.'),
      step.num('Substitute', 'With $a=-7$, compute $v_f^2 - v_i^2$.', -900, 'm²/s²', '$0 - 30^2 = -900$.'),
      step.num('Solve', 'Find $s = \\dfrac{-900}{2(-7)}$.', 900 / 14, 'm', '$s = 64.3$ m.'),
    ], 'Stopping distance grows with the *square* of speed — double the speed, quadruple the distance.', { ref: 'Unit 3 numerical 3.1' }),
    mcq('c-eq', 2, 'The area under a velocity–time graph represents:', ['acceleration', 'displacement', 'momentum', 'force'], 1, '$\\int v\\,dt = s$.'),
    mcq('c-eq', 3, 'Which equation of motion does NOT contain time?', ['$v=u+at$', '$s=ut+\\tfrac12at^2$', '$v^2=u^2+2as$', 'None of them'], 2, '$v^2=u^2+2as$ links $v,u,a,s$ only.'),
    tf('c-eq', 2, 'The equations of motion can be used for a body whose acceleration changes with time.', false, 'They are derived for constant acceleration.'),
    num('c-fall', 1, 'A stone is dropped from a 20 m high cliff. Find the time to hit the ground. ($g=9.8$)', Math.sqrt((2 * 20) / G), 's', '$t=\\sqrt{2h/g}=\\sqrt{40/9.8}=2.02$ s.'),
    num('c-fall', 2, 'A ball is thrown up at 14.7 m/s. How high does it rise?', (14.7 * 14.7) / (2 * G), 'm', '$H = v^2/2g = 216.09/19.6 = 11.0$ m.'),
    mcq('c-fall', 2, 'At the highest point of a vertically thrown ball:', ['$v=0, a=0$', '$v=0, a=g$ downward', '$v=g, a=0$', '$v$ maximum'], 1, 'Velocity changes sign there, but gravity still acts.', { mis: 'Zero velocity ≠ zero acceleration.' }),
    mcq('c-proj', 1, 'Time of flight of a projectile depends on:', ['mass', 'horizontal velocity', 'vertical component of velocity', 'range only'], 2, '$T = 2v_y/g$.', { src: 'FBISE Physics HSSC-I paper pattern' }),
    num('c-proj', 2, 'A ball is launched at 20 m/s at $30^\\circ$. Find its range ($g=9.8$).', (400 * Math.sin(dr(60))) / G, 'm', '$R=v^2\\sin2\\theta/g = 400\\sin60^\\circ/9.8 = 35.3$ m.'),
    mcq('c-proj', 2, 'For a given speed, the range of a projectile is maximum when the angle of projection is:', ['$30^\\circ$', '$45^\\circ$', '$60^\\circ$', '$90^\\circ$'], 1, '$\\sin2\\theta=1$ at $45^\\circ$.'),
    mcq('c-proj', 3, 'Two projectiles are launched with the same speed at $30^\\circ$ and $60^\\circ$. Their ranges are:', ['equal', 'larger for $30^\\circ$', 'larger for $60^\\circ$', 'zero'], 0, 'Complementary angles give equal ranges: $\\sin60^\\circ=\\sin120^\\circ$.'),
    multi('c-proj', 3, 'At the **top** of a projectile\'s path (no air resistance):', ['$v_y = 0$', '$v_x = 0$', 'acceleration is $g$ downward', 'speed is minimum'], [0, 2, 3], '$v_x$ is constant and non-zero, so speed is minimum but not zero.'),
    num('c-proj', 3, 'At what angle of projection (degrees) is the range equal to **4 times** the maximum height?', (Math.atan(1) * 180) / Math.PI, '°', '$R=4H\\Rightarrow \\dfrac{2\\sin\\theta\\cos\\theta}{g}=\\dfrac{4\\sin^2\\theta}{2g}\\Rightarrow\\tan\\theta=1$, so $\\theta=45^\\circ$ gives $R_{max}=4H$.', { ref: 'Review question 3.11' }),
    num('c-mom', 1, 'Find the momentum of a 1200 kg car moving at 15 m/s.', 18000, 'kg m/s', '$p=mv=18000$.'),
    num('c-mom', 2, 'A 5 kg shell leaves a 2.4 m gun barrel at 700 m/s. Find the average acceleration inside the barrel (assume uniform).', (700 * 700) / (2 * 2.4), 'm/s²', '$a=v^2/2s=490000/4.8 = 1.02\\times10^5$ m/s².', { src: 'FBISE Physics HSSC-I paper pattern', tol: 0.01 }),
    num('c-mom', 3, 'For that shell: find the time to come out of the barrel (s).', 700 / ((700 * 700) / (2 * 2.4)), 's', '$t = v/a = 700/102083 = 6.86\\times10^{-3}$ s.', { src: 'FBISE Physics HSSC-I paper pattern', tol: 0.02 }),
    tf('c-mom', 2, 'The momentum of a system is conserved even when a net external force acts.', false, 'Conservation requires zero net external force.'),
    mcq('c-coll', 1, 'In an inelastic collision:', ['momentum is not conserved', 'kinetic energy is conserved', 'momentum is conserved but kinetic energy is not', 'both are lost'], 2, 'Momentum is conserved in all isolated collisions.'),
    num('c-coll', 2, 'A 2 kg cart at 3 m/s hits a 1 kg cart at rest and they stick. Find the common speed.', 2, 'm/s', '$v=(2\\times3+0)/3=2$ m/s.'),
    num('c-coll', 3, 'A 3 kg ball at 4 m/s hits a stationary 1 kg ball elastically. Find the 1 kg ball\'s speed afterwards.', (2 * 3 * 4) / 4, 'm/s', '$v_2\'=\\dfrac{2m_1}{m_1+m_2}v_1=\\dfrac{6}{4}\\times4=6$ m/s.'),
    match('c-coll', 2, 'Match the collision type to its property.', [['Elastic', 'KE conserved'], ['Inelastic', 'KE lost'], ['Perfectly inelastic', 'Bodies stick together'], ['Any isolated collision', 'Momentum conserved']], 'Momentum conservation is universal; KE depends on the type.'),
    order('c-proj', 2, 'Order the steps for solving a projectile problem.', ['Resolve $v_0$ into $v_{0x}$ and $v_{0y}$', 'Find time of flight from the vertical motion', 'Find range using $x = v_{0x}t$', 'State the answer with units'], 'Treat the two perpendicular motions independently.'),
    sort('c-eq', 1, 'Classify each as **vector** or **scalar**.', ['Vector', 'Scalar'], [['displacement', 0], ['distance', 1], ['velocity', 0], ['speed', 1], ['momentum', 0], ['time', 1]], 'Quantities with direction are vectors.'),
  ],
  generators: [
    gen('c-eq', 2, (r) => { const u = r.int(0, 12), a = r.int(2, 6), t = r.int(3, 10); const s = u * t + 0.5 * a * t * t;
      return num('c-eq', 2, `A body starts with ${u} m/s and accelerates uniformly at ${a} m/s² for ${t} s. Find the distance travelled.`, s, 'm', `s = ut + ½at² = ${u}×${t} + ½×${a}×${t}² = ${fx(s)} m.`, { hints: ['Use s = ut + ½at².'] }); }),
    gen('c-eq', 2, (r) => { const u = r.int(5, 25), a = r.int(2, 5), s = r.int(20, 120); const v = Math.sqrt(u * u + 2 * a * s);
      return num('c-eq', 2, `A car moving at ${u} m/s accelerates at ${a} m/s² over ${s} m. Find its final speed.`, v, 'm/s', `v² = u² + 2as = ${u * u} + ${2 * a * s} = ${fx(u * u + 2 * a * s)} ⇒ v = ${fx(v)} m/s.`, { hints: ['No time given → v² = u² + 2as.'] }); }),
    gen('c-eq', 3, (r) => { const v = r.int(15, 40), a = r.int(3, 8); const s = (v * v) / (2 * a);
      return num('c-eq', 3, `A train moving at ${v} m/s brakes with a uniform deceleration of ${a} m/s². How far does it travel before stopping?`, s, 'm', `0 = v² − 2as ⇒ s = v²/2a = ${v * v}/${2 * a} = ${fx(s)} m.`); }),
    gen('c-fall', 2, (r) => { const h = r.int(5, 80); const t = Math.sqrt((2 * h) / G);
      return num('c-fall', 2, `A coin is dropped from a height of ${h} m. Find the time to reach the ground (g = 9.8 m/s²).`, t, 's', `t = √(2h/g) = √(${2 * h}/9.8) = ${fx(t)} s.`); }),
    gen('c-proj', 3, (r) => { const v = r.int(10, 50), t = r.pick([15, 30, 37, 45, 53, 60]); const R = (v * v * Math.sin(dr(2 * t))) / G, H = (v * v * Math.sin(dr(t)) ** 2) / (2 * G), T = (2 * v * Math.sin(dr(t))) / G; const w = r.pick(['range', 'maximum height', 'time of flight'] as const);
      const ans = w === 'range' ? R : w === 'maximum height' ? H : T;
      return num('c-proj', 3, `A projectile is launched at ${v} m/s at ${t}° above the horizontal (g = 9.8 m/s²). Find its ${w}.`, ans, w === 'time of flight' ? 's' : 'm', `R = ${fx(R)} m, H = ${fx(H)} m, T = ${fx(T)} s ⇒ ${w} = ${fx(ans)}.`, { hints: ['Use the formulas for T, H and R.'] }); }),
    gen('c-coll', 2, (r) => { const m1 = r.int(1, 6), m2 = r.int(1, 6), v1 = r.int(2, 10), v2 = r.int(-6, 4); const v = (m1 * v1 + m2 * v2) / (m1 + m2);
      return num('c-coll', 2, `Two bodies stick together after colliding: ${m1} kg at ${v1} m/s and ${m2} kg at ${v2} m/s (same line, + direction). Find the common velocity.`, v, 'm/s', `v = (${m1}×${v1} + ${m2}×${v2})/${m1 + m2} = ${fx(v)} m/s.`, { abs: 0.02 }); }),
    gen('c-coll', 3, (r) => { const m1 = r.int(2, 8), m2 = r.int(1, 5), v1 = r.int(3, 12); const v = ((m1 - m2) / (m1 + m2)) * v1; const w = ((2 * m1) / (m1 + m2)) * v1;
      return num('c-coll', 3, `A ${m1} kg ball moving at ${v1} m/s collides elastically head-on with a stationary ${m2} kg ball. Find the speed of the ${m2} kg ball after the collision.`, w, 'm/s', `v₂' = 2m₁v₁/(m₁+m₂) = ${fx(w)} m/s (and v₁' = ${fx(v)} m/s).`, { hints: ['Elastic collision with the target at rest.'] }); }),
  ],
});
