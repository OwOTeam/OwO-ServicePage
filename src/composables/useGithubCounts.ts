import { computed, onMounted, reactive, watch } from 'vue'
import type { Product } from '@/data/products'
import { countDownloads, type ReleaseAssets } from '../../scripts/count-downloads.mjs'

// 页面打开后向 GitHub 查最新的 star 数和下载量；查到之前、查不到时，都用构建时写进页面的数字。
// 不带登录时 GitHub 每个 IP 每小时只给 60 次，所以结果在浏览器里存一小时。

const KEY = 'owo-github'
const HOUR = 60 * 60 * 1000

type Stored = Record<string, { value: number; at: number }>

const live = reactive<Record<string, number>>({})
/** 每个数字每次打开网站只查一次，失败了也不反复试 */
const asked = new Set<string>()

function readStored(): Stored {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

async function github<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${path}`, {
    headers: { Accept: 'application/vnd.github+json' },
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

const fetchStars = async (repo: string) => (await github<{ stargazers_count: number }>(repo)).stargazers_count

async function fetchDownloads(repo: string) {
  const list: ReleaseAssets[] = []
  for (let page = 1; ; page++) {
    const batch = await github<ReleaseAssets[]>(`${repo}/releases?per_page=100&page=${page}`)
    list.push(...batch)
    if (batch.length < 100) return countDownloads(list)
  }
}

async function refresh(key: string, load: () => Promise<number>) {
  if (asked.has(key)) return
  asked.add(key)
  const stored = readStored()[key]
  const age = Date.now() - (stored?.at ?? 0)
  if (Number.isInteger(stored?.value) && age >= 0 && age < HOUR) {
    live[key] = stored.value
    return
  }
  try {
    const value = await load()
    if (!Number.isInteger(value)) return
    live[key] = value
    localStorage.setItem(KEY, JSON.stringify({ ...readStored(), [key]: { value, at: Date.now() } }))
  } catch {
    /* 连不上、超过次数或存储不可用：继续显示已有的数字 */
  }
}

/** 产品的 star 数；内置数据里没有的产品（闭源）不查 */
export function useStars(product: () => Product | undefined) {
  return useCount(product, 'stars', fetchStars)
}

/** 产品的累计下载次数；数据较大，只在产品页用 */
export function useDownloads(product: () => Product | undefined) {
  return useCount(product, 'downloads', fetchDownloads)
}

function useCount(product: () => Product | undefined, field: 'stars' | 'downloads', load: (repo: string) => Promise<number>) {
  const ask = () => {
    const p = product()
    const repo = p?.repo
    if (p?.[field] !== undefined && repo) void refresh(`${field}:${p.id}`, () => load(repo))
  }
  // 预渲染时不查；从一个产品页跳到另一个时组件会复用，所以也跟着产品变
  onMounted(ask)
  watch(() => product()?.id, ask)
  return computed(() => {
    const p = product()
    return p && (live[`${field}:${p.id}`] ?? p[field])
  })
}
