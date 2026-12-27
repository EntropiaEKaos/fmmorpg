// A invasão legada acontece nos últimos 2 minutos de cada ciclo de 10 minutos.
// A Vigília comunitária reserva até 2 × 150 s e 10 s de margem, sem sobreposição.
export const LEGACY_CYCLE_MS=600000
export const LEGACY_START_MS=480000
export const VIGIL_PHASE_MS=150000
export const legacyInvasionAt=t=>t%LEGACY_CYCLE_MS>=LEGACY_START_MS
export const vigilWindowOpen=t=>t%LEGACY_CYCLE_MS<LEGACY_START_MS-2*VIGIL_PHASE_MS-10000
