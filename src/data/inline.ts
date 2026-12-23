export type InlinePart = { type: 'text' | 'strong' | 'code'; text: string } | { type: 'link'; text: string; href: string }

const TOKEN = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|<(https?:\/\/[^\s>]+)>/g

/** 更新日志里用到的行内 Markdown。拆成片段交给模板渲染，不产生 HTML；只认 http(s) 链接，其余原样显示。 */
export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = []
  let last = 0
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) parts.push({ type: 'text', text: text.slice(last, m.index) })
    if (m[1]) parts.push({ type: 'code', text: m[1] })
    else if (m[2]) parts.push({ type: 'strong', text: m[2].replace(/`/g, '') })
    else if (m[4]) parts.push({ type: 'link', text: m[3], href: m[4] })
    else parts.push({ type: 'link', text: m[5], href: m[5] })
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) })
  return parts
}
