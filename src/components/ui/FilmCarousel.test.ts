// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { products } from '@/data/products'
import FilmCarousel from './FilmCarousel.vue'
import zh from '@/i18n/zh'
import en from '@/i18n/en'

const films = products.find((p) => p.id === 'deployer')!.videos!.filter((v) => !v.heading)
const WIDTH = 300

describe('FilmCarousel', () => {
  const pause = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (run: () => void) => (run(), 1))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    window.matchMedia = vi.fn().mockReturnValue({ matches: true })
    HTMLMediaElement.prototype.pause = pause
    HTMLMediaElement.prototype.load = vi.fn()
    // jsdom 不排版：每部一样宽，挨着排
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.tagName === 'LI'
        ? Array.from(this.parentElement!.children).indexOf(this) * WIDTH
        : 0
    })
    Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number) {
      this.scrollLeft = (options as ScrollToOptions).left!
      this.dispatchEvent(new Event('scroll'))
    } as typeof Element.prototype.scrollTo
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    pause.mockClear()
  })

  const open = () =>
    mount(FilmCarousel, {
      props: { videos: films },
      global: { plugins: [createI18n({ legacy: false, locale: 'zh', messages: { zh, en } })] },
    })
  const chosen = (w: ReturnType<typeof open>) =>
    w.findAll('[data-film]').findIndex((b) => b.attributes('aria-current') === 'true')
  const reachable = (w: ReturnType<typeof open>) =>
    w.findAll('li > div').map((d) => d.attributes('inert') === undefined)

  it('has the three films of v2.1.0', () => {
    expect(films).toHaveLength(3)
  })

  it('follows a swipe, pauses the film that was left, and keeps the others out of reach', async () => {
    const w = open()
    expect(chosen(w)).toBe(0)
    expect(reachable(w)).toEqual([true, false, false])
    const track = w.find('ul')
    track.element.scrollLeft = WIDTH * 2 - 40
    await track.trigger('scroll')
    expect(chosen(w)).toBe(2)
    expect(reachable(w)).toEqual([false, false, true])
    expect(pause.mock.contexts).toContain(w.findAll('video')[0]!.element)
    expect(pause.mock.contexts).not.toContain(w.findAll('video')[2]!.element)
  })

  it('goes on with the arrows and the names, and stops at both ends', async () => {
    const w = open()
    const back = w.find(`[aria-label="${zh.product.films.prev}"]`)
    const next = w.find(`[aria-label="${zh.product.films.next}"]`)
    expect(back.attributes('disabled')).toBeDefined()
    await next.trigger('click')
    await nextTick()
    expect(chosen(w)).toBe(1)
    await w.findAll('[data-film]')[2]!.trigger('click')
    expect(chosen(w)).toBe(2)
    expect(next.attributes('disabled')).toBeDefined()
  })
})
