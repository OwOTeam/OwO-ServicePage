// 定时任务用：线上的提交、release 数据、star 数与下载量都和当前一致时，向 GITHUB_OUTPUT 写入 current=true，跳过部署。
// 读取失败一律按“需要部署”处理。
import { createHash } from 'node:crypto'
import { appendFileSync, readFileSync } from 'node:fs'

const url = process.env.LIVE_BUILD_URL ?? 'https://service.owoserver.com/build.json'
const releases = createHash('sha256').update(readFileSync('src/data/releases.json')).update(readFileSync('src/data/github.json')).digest('hex')
let live = {}
try {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  if (res.ok) live = await res.json()
} catch {
  /* 按需要部署处理 */
}
const current = live.commit === process.env.GITHUB_SHA && live.releases === releases
console.log(current ? 'Live site is current, nothing to deploy.' : 'Live site is out of date, deploying.')
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `current=${current}\n`)
