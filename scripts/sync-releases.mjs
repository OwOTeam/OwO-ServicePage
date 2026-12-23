// 从 GitHub Release 获取公开仓库的版本与更新日志，写入 src/data/releases.json。
// 仓库清单在 src/data/repos.json；闭源产品不在其中。
// 某个仓库获取失败时沿用已有数据并给出警告，不让构建失败：先用线上正在展示的，再用仓库里的快照。
// 快照可能比线上旧，直接用它会让官网退回旧版本。
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

const path = (p) => fileURLToPath(new URL(`../src/data/${p}`, import.meta.url))

/** 每个产品保留的版本数、每个分类保留的条目数（其余只给出数量，完整内容在 GitHub） */
const KEEP_RELEASES = 3
const KEEP_ITEMS = 6
/** 作者按本地日期写更新日志，按 UTC 会差一天 */
const TIME_ZONE = 'Europe/Berlin'

const KINDS = {
  added: /^(新增|added|new|features?)$/i,
  changed: /^(调整|变更|更改|changed|improved)$/i,
  fixed: /^(修复|fixed|bug fixes)$/i,
  removed: /^(删除|移除|removed)$/i,
  security: /^(安全|security)$/i,
}
const NOTHING = /^(无|none|n\/a)[。.]?$/i

const day = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date(iso))

/** v1.2.4-beta → [1, 2, 4] */
const numbers = (tag) => (tag.match(/\d+(?:\.\d+)*/)?.[0] ?? '0').split('.').map(Number)
export function compareTags(a, b) {
  const [x, y] = [numbers(a), numbers(b)]
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0)
  }
  return 0
}

/** 只取更新日志部分：版本标题之后、第一条分隔线（下载说明、校验和等）之前 */
export function parseNotes(body) {
  const sections = []
  let current
  let item
  let summary = ''
  for (const raw of (body ?? '').replace(/\r/g, '').split('\n')) {
    const line = raw.trimEnd()
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      if (sections.length || summary) break
      continue
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/)
    if (heading) {
      const title = heading[2].trim()
      if (/^v?\d+\.\d+/i.test(title)) continue
      if (heading[1].length < 3 && sections.length) break
      const kind = Object.keys(KINDS).find((k) => KINDS[k].test(title))
      current = { kind: kind ?? 'other', title, items: [] }
      sections.push(current)
      item = undefined
      continue
    }
    const bullet = line.match(/^\s*[-*]\s+(.+)$/)
    if (bullet && current) {
      item = current.items.push(bullet[1].trim()) - 1
    } else if (!line.trim()) {
      item = undefined
    } else if (current && item !== undefined) {
      current.items[item] += ` ${line.trim()}`
    } else if (!current && line.startsWith('>')) {
      summary += (summary ? ' ' : '') + line.replace(/^>\s?/, '').trim()
    }
  }
  return {
    ...(summary ? { summary } : {}),
    sections: sections
      .map((s) => ({ ...s, items: s.items.filter((i) => !NOTHING.test(i)) }))
      .filter((s) => s.items.length)
      .map((s) => ({
        kind: s.kind,
        ...(s.kind === 'other' ? { title: s.title } : {}),
        items: s.items.slice(0, KEEP_ITEMS),
        more: Math.max(0, s.items.length - KEEP_ITEMS),
      })),
  }
}

/** 草稿一律忽略；有正式版时只看正式版，否则用预览版 */
export function pickReleases(list) {
  const published = list.filter((r) => !r.draft && r.published_at && /^v\d/.test(r.tag_name))
  const stable = published.filter((r) => !r.prerelease)
  return (stable.length ? stable : published)
    .sort((a, b) => compareTags(b.tag_name, a.tag_name) || b.published_at.localeCompare(a.published_at))
    .slice(0, KEEP_RELEASES)
    .map((r) => ({ tag: r.tag_name, date: day(r.published_at), url: r.html_url, ...parseNotes(r.body) }))
}

async function fetchReleases(repo) {
  const token = process.env.GITHUB_TOKEN
  const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=30`, {
    headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const releases = pickReleases(await res.json())
  if (!releases.length) throw new Error('no published release')
  return releases
}

const LIVE = 'https://service.owoserver.com/releases.json'

/** 线上与快照中较新的一份 */
export function newerOf(live, snapshot) {
  if (!live?.[0]?.tag) return snapshot
  if (!snapshot?.[0]?.tag) return live
  return compareTags(live[0].tag, snapshot[0].tag) >= 0 ? live : snapshot
}

async function fetchLive() {
  try {
    const res = await fetch(LIVE, { signal: AbortSignal.timeout(20_000) })
    return res.ok ? await res.json() : {}
  } catch {
    return {}
  }
}

export async function sync() {
  const repos = JSON.parse(readFileSync(path('repos.json'), 'utf8'))
  let previous = {}
  try {
    previous = JSON.parse(readFileSync(path('releases.json'), 'utf8'))
  } catch {
    /* 首次运行还没有快照 */
  }
  const next = {}
  let live
  for (const [id, repo] of Object.entries(repos)) {
    try {
      next[id] = await fetchReleases(repo)
      console.log(`${id}: ${next[id][0].tag} (${next[id][0].date})`)
    } catch (e) {
      live ??= await fetchLive()
      next[id] = newerOf(live[id], previous[id])
      if (!next[id]) throw new Error(`${id}: ${e.message}, and there is no earlier data to fall back on`)
      console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : 'warning: '}${id}: ${e.message}; keeping ${next[id][0].tag}`)
    }
  }
  writeFileSync(path('releases.json'), JSON.stringify(next, null, 2) + '\n')
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await sync()
