export declare const REST_TEXT: string
export declare const REST_GAP_MS: number
export declare const REST_MAX_WAIT_MS: number
export declare const REST_VOICE_URL: string
export interface RestVoiceOptions {
  play: () => void
  isSpeaking?: () => boolean
  onSpeakingChange?: (listener: (speaking: boolean) => void) => () => void
  firstWaitMs?: number
  maxWaitMs?: number
}
export declare function scheduleRestVoice(opts: RestVoiceOptions): () => void
