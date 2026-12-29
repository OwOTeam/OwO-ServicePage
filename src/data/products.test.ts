/// <reference types="node" />
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { products, timeline, type L } from './products'
import { flows } from './flows'
import repos from './repos.json'
import { parseInline } from './inline'
import { countDownloads } from '../../scripts/count-downloads.mjs'
import { newerOf, parseNotes, pickReleases } from '../../scripts/sync-releases.mjs'
import zh from '../i18n/zh'
import en from '../i18n/en'

// 递归收集对象中的所有 L（含 zh / en 键）
function collectL(value: unknown, path: string, out: [string, L][]) {
  if (!value || typeof value !== 'object') return
  const o = value as Record<string, unknown>
  if (typeof o.zh === 'string' && typeof o.en === 'string' && Object.keys(o).length === 2) {
    out.push([path, o as L])
    return
  }
  for (const [k, v] of Object.entries(o)) collectL(v, `${path}.${k}`, out)
}

// 展平为 key 集合
function keys(o: unknown, prefix = ''): string[] {
  if (typeof o === 'string') return [prefix]
  if (Array.isArray(o)) return o.flatMap((v, i) => keys(v, `${prefix}[${i}]`))
  return Object.entries(o as object).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k))
}

describe('products data', () => {
  it('has seven products with unique ids', () => {
    expect(products.map((p) => p.id).sort()).toEqual(['agent', 'deployer', 'flight', 'host', 'identity', 'recorder', 'travelai'])
  })

  it('every localized string has non-empty zh and en', () => {
    const all: [string, L][] = []
    collectL(products, 'products', all)
    collectL(flows, 'flows', all)
    expect(all.length).toBeGreaterThan(50)
    for (const [path, l] of all) {
      expect(l.zh.trim(), `${path}.zh`).not.toBe('')
      expect(l.en.trim(), `${path}.en`).not.toBe('')
    }
  })

  it('every product has links and at least three stats', () => {
    for (const p of products) {
      expect(p.links.length, p.id).toBeGreaterThan(0)
      expect(p.stats.length, p.id).toBe(3)
      if (p.version) expect(p.version, p.id).toMatch(/^v\d/)
    }
  })

  it('records the confirmed open-source status of every product', () => {
    const status = Object.fromEntries(products.map((p) => [p.id, p.openness]))
    expect(status).toEqual({
      identity: 'closed',
      travelai: 'closed',
      recorder: 'closed',
      deployer: 'open',
      flight: 'partial',
      host: 'open',
      agent: 'open',
    })
  })

  it('every demo video ships its file and poster in both languages', () => {
    for (const p of products) {
      for (const v of p.videos ?? []) {
        const captions = Object.values(v.captions ?? {})
        for (const path of [v.src.zh, v.src.en, v.poster.zh, v.poster.en, ...captions]) {
          expect(existsSync(`public${path}`), path).toBe(true)
        }
        // 只有一种配音时，必须有英文字幕
        if (v.src.zh === v.src.en) expect(v.captions?.en, p.id).toBeTruthy()
        for (const d of [v.duration.zh, v.duration.en]) expect(d, p.id).toMatch(/^PT(\d+M)?(\d+S)?$/)
      }
    }
  })

  it('videos are listed newest first, several new ones have a short label, and older ones say which version they show', () => {
    for (const p of products) {
      const dates = (p.videos ?? []).map((v) => v.uploaded)
      expect(dates, p.id).toEqual([...dates].sort().reverse())
      const films = (p.videos ?? []).filter((v) => !v.heading)
      // 新片在前，旧的都跟在后面
      expect((p.videos ?? []).slice(0, films.length), p.id).toEqual(films)
      for (const v of films.length > 1 ? films : []) expect(v.label?.zh, p.id).toBeTruthy()
      for (const v of (p.videos ?? []).slice(films.length)) expect(v.heading?.zh, p.id).toMatch(/v\d/)
    }
  })

  it('every screenshot exists, in both languages where given', () => {
    for (const p of products) {
      for (const g of p.gallery) {
        for (const path of typeof g.src === 'string' ? [g.src] : [g.src.zh, g.src.en]) expect(existsSync(`public${path}`), path).toBe(true)
      }
    }
  })

  it('install commands name the newest release', () => {
    for (const p of products) expect(p.quickstart?.code ?? '', p.id).not.toContain('{tag}')
    const host = products.find((p) => p.id === 'host')!
    expect(host.quickstart!.code).toContain(`owo-host-${host.version}-linux-x64.tar.gz`)
  })

  it('timeline is sorted newest first', () => {
    const dates = timeline.map((p) => p.released)
    expect(dates).toEqual([...dates].sort().reverse())
  })
})

describe('releases', () => {
  it('only open or partly open products follow a repository', () => {
    const open = products.filter((p) => p.openness !== 'closed').map((p) => p.id)
    expect(Object.keys(repos).sort()).toEqual(open.sort())
  })

  it('takes version and date from the newest release', () => {
    for (const p of products) {
      if (p.openness === 'closed') {
        expect(p.releases, p.id).toBeUndefined()
        continue
      }
      expect(p.version, p.id).toBe(p.releases![0].tag)
      expect(p.released, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      for (const r of p.releases!) expect(r.url, r.tag).toContain(`https://github.com/${p.repo}/releases/`)
    }
  })

  const release = (tag_name: string, extra = {}) => ({
    tag_name,
    draft: false,
    prerelease: false,
    published_at: '2026-01-02T03:04:05Z',
    html_url: `https://github.com/o/r/releases/tag/${tag_name}`,
    body: '',
    ...extra,
  })
  const tags = (list: ReturnType<typeof release>[]) => pickReleases(list).map((r: { tag: string }) => r.tag)

  it('never shows drafts, and shows pre-releases only without a stable release', () => {
    expect(tags([release('v2.0.0', { draft: true }), release('v1.9.0-beta', { prerelease: true }), release('v1.0.0')])).toEqual(['v1.0.0'])
    expect(tags([release('v1.3.0-beta', { draft: true }), release('v1.2.0-beta', { prerelease: true })])).toEqual(['v1.2.0-beta'])
  })

  it('sorts by version number, not by text or publication date', () => {
    expect(tags([release('v0.9.0', { published_at: '2026-05-01T00:00:00Z' }), release('v0.17.0'), release('v0.10.1')])).toEqual(['v0.17.0', 'v0.10.1', 'v0.9.0'])
  })

  it('falls back to the newer of live and snapshot, so an outage never downgrades the site', () => {
    const [old, recent] = [pickReleases([release('v1.9.0')]), pickReleases([release('v1.10.0')])]
    expect(newerOf(recent, old)).toBe(recent)
    expect(newerOf(old, recent)).toBe(recent)
    expect(newerOf(undefined, old)).toBe(old)
  })

  it('adds up the packages of every published version, and nothing else', () => {
    const zip = (n: number) => ({ name: 'app.zip', download_count: n })
    const list = [
      release('v2.0.0', { assets: [zip(3), { name: 'app.exe', download_count: 2 }, { name: 'SHA256SUMS.txt', download_count: 50 }] }),
      release('v1.0.0-rc.1', { prerelease: true, assets: [zip(4)] }),
      release('v3.0.0', { draft: true, assets: [zip(100)] }),
      release('v0.9.0'),
    ]
    expect(countDownloads(list)).toBe(9)
  })

  it('every product with a public repository shows its stars', () => {
    for (const p of products) {
      if (p.openness === 'closed') expect(p.stars, p.id).toBeUndefined()
      else expect(Number.isInteger(p.stars), p.id).toBe(true)
    }
  })

  it('shows the total downloads of Win Deployer only', () => {
    expect(products.filter((p) => p.downloads !== undefined).map((p) => p.id)).toEqual(['deployer'])
    expect(products.find((p) => p.id === 'deployer')!.downloads).toBeGreaterThan(0)
  })

  it('reads the change list and leaves out empty sections and download notes', () => {
    const notes = parseNotes('## v1.0.0 — 2026-01-02\n\n> 简介\n\n### 新增\n- 无\n\n### 修复\n- **甲**：第一行\n  第二行\n- 乙\n\n---\n\n## 下载\n- 校验和')
    expect(notes).toEqual({ summary: '简介', sections: [{ kind: 'fixed', items: ['**甲**：第一行 第二行', '乙'], more: 0 }] })
  })

  it('renders inline markdown as parts and refuses other link schemes', () => {
    expect(parseInline('a **b** `c` [d](https://e.f)')).toEqual([
      { type: 'text', text: 'a ' },
      { type: 'strong', text: 'b' },
      { type: 'text', text: ' ' },
      { type: 'code', text: 'c' },
      { type: 'text', text: ' ' },
      { type: 'link', text: 'd', href: 'https://e.f' },
    ])
    expect(parseInline('[x](javascript:alert(1)) <img src=x>').every((p) => p.type === 'text')).toBe(true)
  })
})

describe('i18n messages', () => {
  it('zh and en have identical key sets', () => {
    expect(keys(en).sort()).toEqual(keys(zh).sort())
  })
})
