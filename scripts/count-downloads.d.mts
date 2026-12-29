export interface ReleaseAssets {
  draft: boolean
  assets?: { name: string; download_count: number }[]
}

export function countDownloads(list: ReleaseAssets[]): number
