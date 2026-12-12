// Loaded before anything imports react-dom (see setupFiles in vite.config.ts).
// jsdom has no AnimationEvent, so React would listen for the old "webkitAnimationEnd" name instead of
// "animationend". A minimal stand-in lets tests fire real animationend events.
if (typeof window.AnimationEvent === 'undefined') {
  class AnimationEventPolyfill extends Event {
    animationName: string
    constructor(type: string, init: AnimationEventInit = {}) {
      super(type, init)
      this.animationName = init.animationName ?? ''
    }
  }
  window.AnimationEvent = AnimationEventPolyfill as unknown as typeof AnimationEvent
}
