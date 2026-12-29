import type { Release } from '../src/data/products'

interface GithubRelease {
  tag_name: string
  draft: boolean
  prerelease: boolean
  published_at: string | null
  html_url: string
  body: string | null
}

export function compareTags(a: string, b: string): number
export function parseNotes(body: string | null): Pick<Release, 'summary' | 'sections'>
export function pickReleases(list: GithubRelease[]): Release[]
export function newerOf(live: Release[] | undefined, snapshot: Release[] | undefined): Release[] | undefined
export function sync(): Promise<void>
