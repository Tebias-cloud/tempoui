export {
  getAudioContext,
  isAudioContextUnlocked,
  unlockAudioContext,
  registerAudioUnlockListeners,
} from "./context"

export {
  preloadAlarmSound,
  playStepSound,
  playStepSound as playClickSound,
  playToggleSound,
  playStartSound,
  playPauseSound,
  playAlarmSound,
} from "./foley"

export {
  syncAmbientAudio,
  stopAllAmbientAudio,
  type AmbientLoopKey,
} from "./ambient"
