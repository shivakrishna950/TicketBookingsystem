/** A controllable IntersectionObserver for tests: call `enter(el)` to make an element intersect. */
export function mockIntersectionObserver() {
  const observers = new Set<{ callback: IntersectionObserverCallback; targets: Set<Element>; self: IntersectionObserver }>()

  class MockIntersectionObserver {
    readonly root = null
    readonly rootMargin = ''
    readonly thresholds = []
    private entry: { callback: IntersectionObserverCallback; targets: Set<Element>; self: IntersectionObserver }
    constructor(callback: IntersectionObserverCallback) {
      this.entry = { callback, targets: new Set(), self: this as unknown as IntersectionObserver }
      observers.add(this.entry)
    }
    observe(el: Element) {
      this.entry.targets.add(el)
    }
    unobserve(el: Element) {
      this.entry.targets.delete(el)
    }
    disconnect() {
      this.entry.targets.clear()
      observers.delete(this.entry)
    }
    takeRecords() {
      return []
    }
  }

  window.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver

  return {
    /** Reports `el` as entering the viewport to every observer watching it. */
    enter(el: Element) {
      for (const o of [...observers]) {
        if (o.targets.has(el)) o.callback([{ target: el, isIntersecting: true, intersectionRatio: 1 } as unknown as IntersectionObserverEntry], o.self)
      }
    },
    observedCount: () => [...observers].reduce((n, o) => n + o.targets.size, 0),
  }
}

export function mockReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('reduce') ? reduced : false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}
