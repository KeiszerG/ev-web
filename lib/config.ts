export const NOMINAL_WH = 960; // 48V × 20Ah (thesis §1)
export const SOC_LOW = 20; // push alert below
export const SOC_HIGH = 80; // push alert above
export const SOC_ADVISORY = 30; // planner prioritises nearest stations below this
export const DEFAULT_VEHICLE = "ebike-001";
export const STALE_MS = 15_000; // dongle considered offline after this
