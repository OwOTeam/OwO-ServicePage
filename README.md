# OwO! 产品矩阵门户（service-page）

OwO Team 的产品门户站，集中展示七个产品：

| 产品 | 说明 |
|---|---|
| OwO! Identity | 自托管多租户企业身份提供商（OIDC / OAuth 2.0 / SAML 2.0） |
| OwO! TravelAI | 离线优先的智能旅行助手（Android） |
| OwO! Recorder | 本地优先的课堂录音与学习助手（网页 + 本机算力客户端） |
| OwO! Win Deployer | 一条命令复刻 Windows 开发环境 |
| OwO! FlightAssistant | MSFS / X-Plane 飞行数据中间件 |
| OwO! Host | 宿主机与 VMware Workstation 虚拟机管理面板 |
| OwO! Git Agent | 先演练再动手的 Git 客户端，也看得见 AI 智能体在做什么 |

站点支持中文 / 英文、浅色 / 深色 / 跟随系统，每个路由在构建时预渲染为静态 HTML。

## 技术栈

Vue 3.5 · TypeScript · Vite 7 · Tailwind CSS v4 · vue-router · vue-i18n · @unhead/vue · vite-ssg · Vitest

## 开发

```bash
npm install
npm run dev        # 本地开发，访问 http://localhost:5173/
npm run lint       # ESLint
npm test           # 数据与 i18n 一致性测试
npm run build      # 类型检查 + 预渲染构建，产物在 dist/
npm run preview    # 预览构建结果
```

要求 Node `^20.19` 或 `>=22.12`。

## 内容维护

产品内容只有一个数据源：[`src/data/products.ts`](src/data/products.ts)。首页卡片、详情页、许可页和版本时间线都由它生成，每条文案都带 `zh` / `en` 两种语言，测试会检查两者均不为空。

界面文案在 [`src/i18n/`](src/i18n)，`en.ts` 的结构必须与 `zh.ts` 完全一致（同样由测试检查）。

更新某个产品时：

1. 开源与部分开源的产品：版本号、日期和更新日志自动来自 GitHub Release，不用手改（见下方“版本自动更新”）。闭源产品仍在 `products.ts` 中手动修改 `version`、`released`。`status` 和功能描述都在 `products.ts` 中修改。
2. 每个产品的 `openness`（开源 / 闭源）由作者确认：目前 Win Deployer、Host 与 Git Agent（AGPL-3.0）开源；FlightAssistant 为部分开源（中间件闭源，内置 Web 前端开源）；Identity、TravelAI、Recorder 闭源。授权细节只写已确认的事实，不要编造许可证；闭源项目不放 GitHub 仓库链接。
3. 没有真实截图的产品用 [`src/data/flows.ts`](src/data/flows.ts) 的示意图，不要伪造界面截图。
4. 演示视频写在 `videos` 里，新的在前。介绍当前版本的可以有几部，页面上左右滑动切换，每部用 `label` 写切换按钮上的几个字。留着旧视频时，用 `heading` 写明它是哪个版本之前的，它会排在新片下面（测试会检查）。

## 版本自动更新

[`src/data/repos.json`](src/data/repos.json) 列出要跟随的公开仓库；闭源产品不要加进来（测试会检查）。[`scripts/sync-releases.mjs`](scripts/sync-releases.mjs) 读取它们的 Release，把最近 3 个版本的标签、日期和更新日志写入 `src/data/releases.json`：

- 草稿一律忽略；有正式版时只看正式版，没有才用预览版。
- 只取 Release 说明中第一条分隔线（`---`）之前的分类列表（新增 / 调整 / 修复 / 删除，或 Added / Changed / Fixed / Removed），写着“无”的分类不显示。每类最多显示 6 条，其余链接到 GitHub。
- 每个公开仓库的 star 数写入 `src/data/github.json`，显示在首页卡片和产品页的标签里。
- star 数和下载量在页面打开后由浏览器直接向 GitHub 查最新的（[`useGithubCounts.ts`](src/composables/useGithubCounts.ts)），结果存一小时；查不到时显示 `github.json` 里的数字。所以它们变了不会触发部署。
- Win Deployer 另外把所有版本（含预览版）的安装包下载次数加起来，写入同一个文件，显示在产品页顶部。要给别的产品也显示，把 id 加进脚本里的 `COUNT_DOWNLOADS`。
- 获取失败时沿用线上或快照中较新的数据，不影响构建。

安装命令里的 `{tag}` 会换成最新 release 的标签。部署工作流每次都会先同步；另外每小时的第 23 分检查一次，只有 Release 有变化才重新部署。想立即更新，在 Actions 里手动运行 **Deploy to GitHub Pages**。仓库里的 `releases.json` 和 `github.json` 只是快照，本地可用 `npm run releases` 刷新。

> 公开仓库连续 60 天没有提交时，GitHub 会停用定时任务，需要到 Actions 页面重新启用。

## 目录结构

```
src/
  data/         products.ts（内容）、releases.json 和 github.json（自动生成）、flows.ts（示意图数据）
  i18n/         zh.ts、en.ts
  pages/        Home、Product、About、Legal、NotFound
  layouts/      SiteHeader、SiteFooter
  components/   ui/、sections/、diagram/
  composables/  useTheme、useLocale、useGithubCounts
  styles/       main.css（Tailwind 主题令牌与全局样式）
public/img/     各产品截图与图标
public/video/   演示视频、封面与字幕
```

## 部署

推送到 `main` 后，[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 会执行 lint、测试与构建，并通过 `peaceiris/actions-gh-pages` 把 `dist` 推送到 `gh-pages` 分支。仓库 Settings → Pages 的 Source 保持为 **Deploy from a branch → gh-pages**。

站点通过自定义域名 **https://service.owoserver.com** 部署在根路径：`vite.config.ts` 的 `base` 为 `/`，`public/CNAME` 会随构建产物发布。需要在 DNS 中把 `service` 以 CNAME 指向 `<GitHub 用户名>.github.io`，并在仓库 Settings → Pages 中填入该自定义域名并启用 HTTPS。

> 如果改回 `github.io/service-page/` 子路径访问，需要把 `base` 改回 `/service-page/`，否则资源与路由会 404。

构建会额外生成 `404.html`（GitHub Pages 的未匹配路由页）和 `sitemap.xml`。

## SEO

- 规范域名在 [`src/data/site.ts`](src/data/site.ts)，改域名时只改这一处，并同步 `public/CNAME` 与 `public/robots.txt`。
- [`src/composables/useSeo.ts`](src/composables/useSeo.ts) 为每个页面统一输出 canonical、Open Graph、Twitter Card 与 JSON-LD（首页：Organization / WebSite / ItemList；产品页：SoftwareApplication / BreadcrumbList）。
- 分享图为 `public/og.png`（1200×630），TravelAI 使用自己的 `social.png`。
- 目前语言不体现在 URL 中，预渲染 HTML 为中文，因此暂不输出 hreflang。
