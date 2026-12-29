// 构建时的同步脚本和浏览器里的实时查询共用，两边算法一致

/** 只数安装包，不数校验和之类的附件 */
const PACKAGE = /\.(zip|exe|msi)$/i

/** 所有已发布版本（含预览版）的安装包下载次数之和 */
export function countDownloads(list) {
  return list
    .filter((r) => !r.draft)
    .flatMap((r) => r.assets ?? [])
    .filter((a) => PACKAGE.test(a.name))
    .reduce((sum, a) => sum + a.download_count, 0)
}
