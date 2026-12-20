import * as Device from 'expo-device';

/**
 * Simulators and emulators play silently (studio rule, Bob 2026-12-20): the agents' test runs would come out of his
 * Mac's speakers. Everything still runs, only the output volume is 0. Real devices and store builds are untouched.
 * `EXPO_PUBLIC_SIM_SOUND=1` turns the sound back on for a listening check.
 */
export const SILENT = !Device.isDevice && process.env.EXPO_PUBLIC_SIM_SOUND !== '1';
export const out = (v: number): number => (SILENT ? 0 : v);
