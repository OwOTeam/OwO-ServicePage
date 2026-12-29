import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import type { Product } from '@/data/products'

const product = { id: 'deployer', repo: 'o/r', stars: 68, downloads: 836 } as Product
const closed = { id: 'identity' } as Product

// 每个用例重新加载模块，相当于重新打开网站
async function open(p: Product = product) {
  vi.resetModules()
  const { useStars, useDownloads } = await import('./useGithubCounts')
  const Probe = defineComponent({
    setup() {
      const [stars, downloads] = [useStars(() => p), useDownloads(() => p)]
      return () => h('p', `${stars.value}/${downloads.value}`)
    },
  })
  const page = mount(Probe)
  const first = page.text()
  await flushPromises()
  return { first, then: page.text() }
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const answer = async (url: string) =>
  url.includes('/releases') ? json([{ draft: false, assets: [{ name: 'a.zip', download_count: 900 }] }]) : json({ stargazers_count: 70 })

describe('live GitHub counts', () => {
  const fetch = vi.fn()
  beforeEach(() => {
    localStorage.clear()
    fetch.mockReset()
    vi.stubGlobal('fetch', fetch)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('shows the built-in numbers first and then the live ones', async () => {
    fetch.mockImplementation(answer)
    expect(await open()).toEqual({ first: '68/836', then: '70/900' })
  })

  it('keeps the built-in numbers when GitHub is unreachable, over the limit or odd', async () => {
    for (const bad of [() => Promise.reject(new Error('offline')), async () => json({}, 403), async () => json({})]) {
      fetch.mockImplementation(bad)
      expect((await open()).then).toBe('68/836')
    }
    expect(localStorage.getItem('owo-github')).toBeNull()
  })

  it('asks again only after an hour', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    fetch.mockImplementation(answer)
    await open()
    expect(fetch).toHaveBeenCalledTimes(2)
    expect((await open()).then).toBe('70/900')
    expect(fetch).toHaveBeenCalledTimes(2)
    vi.setSystemTime(Date.now() + 61 * 60 * 1000)
    await open()
    expect(fetch).toHaveBeenCalledTimes(4)
  })

  it('never asks for closed products', async () => {
    expect((await open(closed)).then).toBe('undefined/undefined')
    expect(fetch).not.toHaveBeenCalled()
  })
})
