'use client';
import { RobotMission } from './RobotAcademy';

const BASIC = ['l1', 'l2', 'l3'], SENSE = ['l4', 'l5'];
export const RobotBasics = () => <RobotMission levelIds={BASIC} />;
export const RobotSensors = () => <RobotMission levelIds={SENSE} />;
