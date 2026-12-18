'use client';
import { PHYSICS_SIMS } from './physics';
import { PHYSICS_SIMS_2, VectorLab } from './physics2';
import { MATH_SIMS } from './math';
import { CS_SIMS } from './cs';
export const SIM_COMPONENTS: Record<string, () => React.ReactNode> = { ...PHYSICS_SIMS, ...PHYSICS_SIMS_2, ...MATH_SIMS, ...CS_SIMS };
void VectorLab;
