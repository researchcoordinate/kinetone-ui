export interface PlusFx { x: number; y: number; life: number; gold: boolean }
export interface MilestoneFx { n: number; life: number }
export interface JuiceConfetti {
  x: number; y: number; vx: number; vy: number; rot: number; spin: number; flip: number; color: number; life: number
}
export interface Juice {
  every: number
  pluses: PlusFx[]
  milestone: MilestoneFx | null
  confetti: JuiceConfetti[]
  streak: number
  sinceHit: number
}
export interface JuiceHit { x?: number; y?: number; gold?: boolean; count: number; rand?: () => number }
export interface JuiceHitResult { streak: number; milestone: number | null }
export interface DrawJuiceOptions {
  w: number
  h: number
  unit?: number
  font?: string
  unitLabel?: string
  plusDy?: number
  milestoneY?: number
}
export declare const PLUS_TEXT: string
export declare const PLUS_FX_SEC: number
export declare const STREAK_GAP_SEC: number
export declare const MILESTONE_EVERY: number
export declare const MILESTONE_FX_SEC: number
export declare const MILESTONE_Y: number
export declare const JUICE_FONT: string
export declare const LAST_SEC: number
export declare function createJuice(opts?: { every?: number }): Juice
export declare function juiceHit(j: Juice, hit: JuiceHit): JuiceHitResult
export declare function stepJuice(j: Juice, dt: number): void
export declare function drawJuice(ctx: CanvasRenderingContext2D, j: Juice, opts: DrawJuiceOptions): void
export declare function playStreakNote(ac: AudioContext | null | undefined, streak: number): void
export declare function playMilestone(ac: AudioContext | null | undefined): void
