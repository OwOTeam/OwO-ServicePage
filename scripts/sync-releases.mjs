// 从 GitHub Release 获取公开仓库的版本与更新日志，写入 src/data/releases.json；
// 各仓库的 star 数，以及要显示的累计下载次数，写入 src/data/github.json。
// 仓库清单在 src/data/repos.json；闭源产品不在其中。
// 某个仓库获取失败时沿用已有数据并给出警告，不让构建失败：先用线上正在展示的，再用仓库里的快照。
// 快照可能比线上旧，直接用它会让官网退回旧版本。
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

const path = (p) => fileURLToPath(new URL(`../src/data/${p}`, import.meta.url))

/** 每个产品保留的版本数、每个分类保留的条目数（其余只给出数量，完整内容在 GitHub） */
const KEEP_RELEASES = 3
const KEEP_ITEMS = 6
/** 页面上显示累计下载量的产品 */
const COUNT_DOWNLOADS = ['deployer']
/** 只数安装包，不数校验和之类的附件 */
const PACKAGE = /\.(zip|exe|msi)$/i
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

/** 所有已发布版本（含预览版）的安装包下载次数之和 */
export function countDownloads(list) {
  return list
    .filter((r) => !r.draft)
    .flatMap((r) => r.assets ?? [])
    .filter((a) => PACKAGE.test(a.name))
    .reduce((sum, a) => sum + a.download_count, 0)
}

async function github(url) {
  const token = process.env.GITHUB_TOKEN
  const res = await fetch(`https://api.github.com/repos/${url}`, {
    headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

/** 全部版本，每页 100 个 */
async function fetchReleases(repo) {
  const list = []
  for (let page = 1; ; page++) {
    const batch = await github(`${repo}/releases?per_page=100&page=${page}`)
    list.push(...batch)
    if (batch.length < 100) break
  }
  const releases = pickReleases(list)
  if (!releases.length) throw new Error('no published release')
  return { releases, downloads: countDownloads(list), stars: (await github(repo)).stargazers_count }
}

const LIVE = 'https://service.owoserver.com'

/** 线上与快照中较新的一份 */
export function newerOf(live, snapshot) {
  if (!live?.[0]?.tag) return snapshot
  if (!snapshot?.[0]?.tag) return live
  return compareTags(live[0].tag, snapshot[0].tag) >= 0 ? live : snapshot
}

async function fetchLive(file) {
  try {
    const res = await fetch(`${LIVE}/${file}`, { signal: AbortSignal.timeout(20_000) })
    return res.ok ? await res.json() : {}
  } catch {
    return {}
  }
}

export async function sync() {
  const read = (file) => {
    try {
      return JSON.parse(readFileSync(path(file), 'utf8'))
    } catch {
      return {} // 首次运行还没有快照
    }
  }
  const repos = JSON.parse(readFileSync(path('repos.json'), 'utf8'))
  const previous = read('releases.json')
  const previousCounts = read('github.json')
  const next = {}
  const counts = {}
  let live
  let liveCounts
  for (const [id, repo] of Object.entries(repos)) {
    try {
      const found = await fetchReleases(repo)
      next[id] = found.releases
      counts[id] = { stars: found.stars, ...(COUNT_DOWNLOADS.includes(id) ? { downloads: found.downloads } : {}) }
      console.log(`${id}: ${next[id][0].tag} (${next[id][0].date})`)
    } catch (e) {
      live ??= await fetchLive('releases.json')
      next[id] = newerOf(live[id], previous[id])
      if (!next[id]) throw new Error(`${id}: ${e.message}, and there is no earlier data to fall back on`)
      // 线上的每小时更新，比快照新
      liveCounts ??= await fetchLive('github.json')
      const known = liveCounts[id] ?? previousCounts[id]
      if (known) counts[id] = known
      console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : 'warning: '}${id}: ${e.message}; keeping ${next[id][0].tag}`)
    }
  }
  writeFileSync(path('releases.json'), JSON.stringify(next, null, 2) + '\n')
  writeFileSync(path('github.json'), JSON.stringify(counts, null, 2) + '\n')
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await sync()
