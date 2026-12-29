import githubData from './github.json'
import releaseData from './releases.json'
import repos from './repos.json'

// 产品内容的单一数据源：首页卡片、详情页、法律页、时间线均由此生成。
// 措辞约束：只写已确认的事实；授权以各仓库实际文件为准，未确认的不做声明。

export type Locale = 'zh' | 'en'
export type L = Record<Locale, string>
export type Tone = 'stable' | 'beta' | 'early' | 'live'
export type Openness = 'open' | 'partial' | 'closed'

export interface Feature {
  title: L
  desc: L
}

export interface Video {
  /** 每种语言一个文件，界面与配音都是对应语言。只有中文配音时两边填同一个文件，并给出英文字幕 */
  src: L
  poster: L
  /** 各语言的字幕文件 */
  captions?: Partial<L>
  /** 旧视频的小标题：写明是哪个版本之前的 */
  heading?: L
  /** 有几部新片左右滑动时，切换按钮上的几个字 */
  label?: L
  title: L
  desc: L
  duration: L
  uploaded: string
}

export interface Product {
  id: 'identity' | 'travelai' | 'recorder' | 'deployer' | 'flight' | 'host' | 'agent'
  name: string
  short: string
  /** 源码是否公开：由作者确认 */
  openness: Openness
  accent: string
  logo?: string
  tagline: L
  summary: L
  /** 未公开版本号的产品留空，不编造。有公开仓库的产品不在此填写，由 releases.json 提供 */
  version?: string
  released?: string
  status: { label: L; tone: Tone }
  platform: L
  scenario: L
  stats: { value: string; label: L }[]
  features: Feature[]
  stack: string[]
  quickstart?: { title: L; lang: string; code: string }
  /** src 可按语言给两张图（界面本身支持多语言时） */
  gallery: { src: string | L; alt: L; phone?: boolean }[]
  /** 演示视频，新的在前。没有 heading 的有几部时，页面上左右滑动 */
  videos?: Video[]
  notes: L[]
  license: L
  links: { label: L; href: string; primary?: boolean }[]
  /** 公开仓库与最近的 release，由 scripts/sync-releases.mjs 生成 */
  repo?: string
  releases?: Release[]
  /** 公开仓库的 star 数，来源同上。页面打开后会查最新的，这里是兜底，下载量也一样 */
  stars?: number
  /** 所有版本从 GitHub Release 下载的次数之和，由 scripts/sync-releases.mjs 生成 */
  downloads?: number
}

export interface ReleaseSection {
  kind: 'added' | 'changed' | 'fixed' | 'removed' | 'security' | 'other'
  /** 仅 other 有：作者写的原标题 */
  title?: string
  items: string[]
  /** 未列出的条目数 */
  more: number
}

export interface Release {
  tag: string
  date: string
  url: string
  summary?: string
  sections: ReleaseSection[]
}

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`

const catalog: Product[] = [
  {
    id: 'identity',
    name: 'OwO! Identity',
    short: 'Identity',
    openness: 'closed',
    accent: '#1687e8',
    logo: asset('img/identity/logo.svg'),
    tagline: {
      zh: '自托管的多租户企业身份提供商',
      en: 'A self-hosted, multi-tenant enterprise identity provider',
    },
    summary: {
      zh: '基于 OIDC / OAuth 2.0 与 SAML 2.0 的单点登录，自带用户门户与管理控制台，带审计与可观测能力。',
      en: 'Single sign-on over OIDC / OAuth 2.0 and SAML 2.0, with a user portal, admin consoles, auditing and observability built in.',
    },
    version: 'v1.4.0',
    released: '2026-09-25',
    status: {
      label: { zh: '生产可用 · 含已记录例外', en: 'Production-ready · documented exceptions' },
      tone: 'stable',
    },
    platform: { zh: 'Linux 自托管 · Go + PostgreSQL + Redis', en: 'Self-hosted · Go + PostgreSQL + Redis' },
    scenario: { zh: '我想做统一登录', en: 'Unified sign-in' },
    stats: [
      { value: 'OIDC + SAML', label: { zh: '协议', en: 'Protocols' } },
      { value: 'Passkey', label: { zh: 'TOTP / WebAuthn', en: 'TOTP / WebAuthn' } },
      { value: 'SCIM 2.0', label: { zh: '目录同步', en: 'Provisioning' } },
    ],
    features: [
      {
        title: { zh: '每租户独立 Issuer', en: 'Per-tenant issuers' },
        desc: {
          zh: '每个租户拥有独立的 issuer：{external_url}/tenants/{slug}，隔离配置、密钥与策略。',
          en: 'Every tenant gets its own issuer at {external_url}/tenants/{slug}, isolating config, keys and policy.',
        },
      },
      {
        title: { zh: '完整的 OIDC / OAuth 2.0', en: 'Broad OIDC / OAuth 2.0' },
        desc: {
          zh: '授权码 + PKCE、刷新、客户端凭证、Device Code、CIBA、PAR、JAR，以及 Discovery、JWKS、UserInfo、Introspect、Revoke。',
          en: 'Authorization Code + PKCE, refresh, client credentials, Device Code, CIBA, PAR and JAR, plus discovery, JWKS, UserInfo, introspection and revocation.',
        },
      },
      {
        title: { zh: 'SAML 2.0 IdP', en: 'SAML 2.0 IdP' },
        desc: {
          zh: 'IdP 元数据、SP 发起的 SSO、签名响应、单点登出与 SP 证书轮换。',
          en: 'IdP metadata, SP-initiated SSO, signed responses, single logout and SP certificate rotation.',
        },
      },
      {
        title: { zh: '多因素与 Passkey', en: 'MFA and passkeys' },
        desc: {
          zh: 'TOTP、备用码与 WebAuthn / Passkey；密码使用 Argon2id 存储。',
          en: 'TOTP, backup codes and WebAuthn / passkeys; passwords are stored with Argon2id.',
        },
      },
      {
        title: { zh: '联合身份与目录', en: 'Federation and directory' },
        desc: {
          zh: 'Google、GitHub、Microsoft、Apple、通用 OIDC、LDAP / AD，SCIM 2.0 用户与组，邀请、自定义角色与访问评审。',
          en: 'Google, GitHub, Microsoft, Apple, generic OIDC and LDAP / AD; SCIM 2.0 users and groups; invitations, custom roles and access reviews.',
        },
      },
      {
        title: { zh: '审计与合规', en: 'Audit and compliance' },
        desc: {
          zh: '审计日志可导出 SIEM（ndjson / CEF）并支持 HTTP 推送，冷归档到文件系统或 S3。',
          en: 'Audit logs export to SIEM (ndjson / CEF) with optional HTTP push, and archive to the filesystem or S3.',
        },
      },
      {
        title: { zh: '浏览器不持有令牌', en: 'No tokens in the browser' },
        desc: {
          zh: '前端通过 Express BFF 访问后端，访问令牌与刷新令牌不会进入浏览器。',
          en: 'The frontend talks to the backend through an Express BFF, so access and refresh tokens never reach the browser.',
        },
      },
      {
        title: { zh: '运维与 SDK', en: 'Operations and SDKs' },
        desc: {
          zh: '/health、/ready、/metrics、密钥轮换与备份演练；提供 Go、TypeScript、Dart / Flutter SDK。',
          en: '/health, /ready, /metrics, key rotation and backup drills; SDKs for Go, TypeScript and Dart / Flutter.',
        },
      },
    ],
    stack: ['Go', 'Gin', 'PostgreSQL 16', 'Redis 7', 'React 19', 'TypeScript', 'Ant Design', 'Tailwind CSS'],
    quickstart: {
      title: { zh: '接入：读取 OIDC Discovery', en: 'Integrate: read OIDC discovery' },
      lang: 'bash',
      code: `# 每个租户都有自己的 issuer
curl https://sso.owoserver.com/tenants/<slug>/.well-known/openid-configuration`,
    },
    gallery: [],
    notes: [
      {
        zh: 'OwO! TravelAI 与 OwO! Recorder 的账号登录都基于它（OIDC）。',
        en: 'Sign-in for OwO! TravelAI and OwO! Recorder is built on it (OIDC).',
      },
      {
        zh: '定位为“自托管企业 IdP，生产可用，含文档中记录的例外”。不宣称替代其他 IdP，也不宣称多活写复制。',
        en: 'Positioned as a self-hosted enterprise IdP, production-ready with documented exceptions. It makes no claim to replace other IdPs and no claim of multi-active write replication.',
      },
      {
        zh: '多区域目前为只读镜像（sticky issuer）。',
        en: 'Multi-region is currently a read-only mirror with a sticky issuer.',
      },
    ],
    license: {
      zh: '闭源项目，源码不公开。',
      en: 'Closed-source: the source code is not public.',
    },
    links: [
      { label: { zh: '访问服务', en: 'Open the service' }, href: 'https://sso.owoserver.com', primary: true },
      { label: { zh: '作者博客', en: 'Author blog' }, href: 'https://hanskijay.dev' },
    ],
  },
  {
    id: 'travelai',
    name: 'OwO! TravelAI',
    short: 'TravelAI',
    openness: 'closed',
    accent: '#6366f1',
    logo: asset('img/travelai/owl.svg'),
    tagline: {
      zh: '离线优先的智能旅行助手',
      en: 'An offline-first intelligent travel assistant',
    },
    summary: {
      zh: '离线矢量地图、端侧 AI 助手与多语言语音翻译。出发前下载签名资源包，飞行模式下也能用。',
      en: 'Offline vector maps, an on-device AI assistant and multilingual voice translation. Download signed packs before you leave and keep working in airplane mode.',
    },
    version: 'v0.1.0',
    released: '2026-11-24',
    status: {
      label: { zh: '早期版本 · 直装 APK', en: 'Early release · direct APK' },
      tone: 'early',
    },
    platform: { zh: 'Android 8.0+（arm64）', en: 'Android 8.0+ (arm64)' },
    scenario: { zh: '我要出国旅行', en: 'Travelling abroad' },
    stats: [
      { value: '14', label: { zh: '助手语言', en: 'Assistant languages' } },
      { value: '15', label: { zh: 'POI 类别', en: 'POI categories' } },
      { value: '0', label: { zh: '客户端遥测', en: 'Client telemetry' } },
    ],
    features: [
      {
        title: { zh: '离线地图与 POI', en: 'Offline maps and POIs' },
        desc: {
          zh: '离线矢量地图，15 类 POI 即时就近搜索，覆盖厕所、饮水、AED、ATM、药店等，并含离线营业时间与 GTFS 公共交通时刻表。',
          en: 'Offline vector maps with instant nearest search over 15 POI categories, including toilets, water, AEDs, ATMs and pharmacies, plus offline opening hours and GTFS transit timetables.',
        },
      },
      {
        title: { zh: '端侧 AI 助手', en: 'On-device AI assistant' },
        desc: {
          zh: '本地运行的大模型配合确定性工具调用；专业模式下回答附带 source_id 引用；支持路线规划。',
          en: 'A locally running LLM with a deterministic tool harness; professional mode answers carry source_id citations; route planning included.',
        },
      },
      {
        title: { zh: '多语言语音翻译', en: 'Multilingual voice translation' },
        desc: {
          zh: '面对面分屏模式（上半屏旋转 180°）、免手持同声传译循环（VAD → ASR → 语种识别 → 翻译 → TTS）并带回译校验。',
          en: 'Face-to-face split screen (top half rotated 180°) and a hands-free interpreter loop (VAD → ASR → LID → MT → TTS) with back-translation checks.',
        },
      },
      {
        title: { zh: '相机菜单 / 路牌翻译', en: 'Camera menu and sign translation' },
        desc: {
          zh: '端侧 OCR 识别后即时翻译，另有常用短语与过敏信息展示卡。',
          en: 'On-device OCR with instant translation, plus a phrasebook and allergy show cards.',
        },
      },
      {
        title: { zh: '签名离线包', en: 'Signed offline packs' },
        desc: {
          zh: '地图、POI、翻译、语音与模型以 Ed25519 签名的资源包分发，支持 HTTP 206 断点续传。',
          en: 'Maps, POIs, translation, speech and models ship as Ed25519-signed packs delivered with HTTP 206 range requests.',
        },
      },
      {
        title: { zh: '隐私优先', en: 'Privacy first' },
        desc: {
          zh: '客户端零遥测、本地数据加密、一键“忘记我”。联网检索需明确同意，且不会发送 GPS 或个人资料。',
          en: 'Zero client telemetry, encrypted local data and a one-tap “Forget Me”. Web lookups need explicit consent and never send GPS or profile data.',
        },
      },
      {
        title: { zh: '旅行小工具', en: 'Travel companions' },
        desc: {
          zh: '离线汇率换算与记账、可导出 GPX 的行程规划、紧急卡片、省电旅行模式与 Owl Passport 打卡。',
          en: 'Offline currency converter and expense ledger, itinerary planning with GPX export, an emergency card, a power-saving travel mode and Owl Passport check-ins.',
        },
      },
    ],
    stack: ['Flutter', 'Dart', 'SQLite', 'PMTiles', 'LiteRT-LM', 'sherpa-onnx', 'Go', 'PostGIS', 'React'],
    gallery: [
      { src: asset('img/travelai/world.png'), alt: { zh: '世界与离线包', en: 'World and offline packs' }, phone: true },
      { src: asset('img/travelai/explore.png'), alt: { zh: '地图探索', en: 'Map exploration' }, phone: true },
      { src: asset('img/travelai/assistant.png'), alt: { zh: 'AI 助手', en: 'AI assistant' }, phone: true },
      { src: asset('img/travelai/translation.png'), alt: { zh: '语音翻译', en: 'Voice translation' }, phone: true },
      { src: asset('img/travelai/packs.png'), alt: { zh: '资源包管理', en: 'Pack management' }, phone: true },
    ],
    notes: [
      {
        zh: '当前通过直装 APK 分发，Google Play 上架尚未完成。',
        en: 'Currently distributed as a direct APK; the Google Play listing is not live yet.',
      },
      {
        zh: '在线增强目前仅覆盖欧洲（z0–12 瓦片），不承诺全球在线覆盖。',
        en: 'Online enhancement currently covers Europe only (z0–12 tiles); no global online coverage is promised.',
      },
      {
        zh: '账号登录使用 OwO! Identity 的 OIDC，并支持 TOTP 与 Passkey 二次验证。',
        en: 'Sign-in uses OwO! Identity over OIDC, with TOTP and passkey step-up.',
      },
    ],
    license: {
      zh: '闭源项目，源码不公开。第三方数据与模型各自遵循其许可（如 OSM ODbL、Wikipedia CC BY-SA）。',
      en: 'Closed-source: the source code is not public. Third-party data and models follow their own licences (for example OSM ODbL and Wikipedia CC BY-SA).',
    },
    links: [
      { label: { zh: '产品官网', en: 'Product site' }, href: 'https://travelai.owoserver.com/', primary: true },
    ],
  },
  {
    id: 'recorder',
    name: 'OwO! Recorder',
    short: 'Recorder',
    openness: 'closed',
    accent: '#2458db',
    logo: asset('img/recorder/logo.svg'),
    tagline: {
      zh: '本地优先的课堂录音与学习助手',
      en: 'A local-first lecture recorder and study assistant',
    },
    summary: {
      zh: '课堂录音、实时转写、中文翻译与学习资料整理。识别、翻译、分析和总结都在你自己的设备上完成，服务器只负责云端同步、数据存储和日常运维。',
      en: 'Lecture recording, live transcription, Chinese translation and study-material generation. Recognition, translation, analysis and summaries all run on your own device, while the server only handles sync, storage and operations.',
    },
    version: 'v0.5',
    released: '2026-10-08',
    status: {
      label: { zh: '在线服务 · 登录使用', en: 'Hosted service · sign-in required' },
      tone: 'live',
    },
    platform: {
      zh: '网页 + 本机算力客户端（Windows 10/11 · Linux · macOS）',
      en: 'Web + on-device compute client (Windows 10/11 · Linux · macOS)',
    },
    scenario: { zh: '我要上课录音', en: 'Recording lectures' },
    stats: [
      { value: '21', label: { zh: '课堂语言', en: 'Lecture languages' } },
      { value: '3', label: { zh: '客户端平台', en: 'Client platforms' } },
      { value: '0', label: { zh: '第三方上传', en: 'Third-party uploads' } },
    ],
    features: [
      {
        title: { zh: '实时转写与翻译', en: 'Live transcription and translation' },
        desc: {
          zh: '支持从 21 种课堂语言中选择，其他语言翻译为简体中文，中文课堂则仅转写与分析。可采集麦克风，或在 Chrome / Edge 的共享选择器中采集已授权的系统声音，实时显示原文、译文与课堂要点。',
          en: 'Choose from 21 lecture languages; other languages are translated into Simplified Chinese, while Chinese lectures are only transcribed and analysed. Capture the microphone or, in Chrome / Edge, authorised system audio, with the original, translation and key points shown live.',
        },
      },
      {
        title: { zh: '在你自己的设备上处理', en: 'Processed on your own device' },
        desc: {
          zh: '识别、翻译、分析和总结由你自己的算力客户端完成，使用本地的开源模型。客户端提供命令行和可视化两种，覆盖 Windows 10/11、Linux 与 macOS（含 Apple 芯片）；网关本身不加载课堂模型。',
          en: 'Recognition, translation, analysis and summaries run on your own compute client using local open models. The client comes as a command-line and a visual program for Windows 10/11, Linux and macOS (including Apple silicon); the gateway itself loads no classroom models.',
        },
      },
      {
        title: { zh: '课后学习资料', en: 'Study material after class' },
        desc: {
          zh: '课后生成最终总结、关键要点、术语表和复习问题，并以不可变版本保存：可固定默认版本、比较任意两个版本，并导出 Markdown。同时支持本地录音回放。',
          en: 'After class you get a final summary, key points, a glossary and review questions, saved as immutable versions you can pin, compare and export as Markdown, alongside local audio playback.',
        },
      },
      {
        title: { zh: '重新处理与长课堂', en: 'Reprocessing and long lectures' },
        desc: {
          zh: '可重新转写、重新翻译、重新分析或完整重处理，成功后原子切换到新版本，空结果不会覆盖已有资料。超出模型输入上限的长课堂会按音频对齐分段分别分析。',
          en: 'Re-transcribe, re-translate, re-analyse or reprocess everything; a successful run switches to the new version atomically, and an empty result never overwrites existing material. Lectures beyond the model input limit are split into audio-aligned passages and analysed separately.',
        },
      },
      {
        title: { zh: '音频导入', en: 'Audio import' },
        desc: {
          zh: '可导入 WAV、MP3、M4A、FLAC。后端会验证真实容器与编码，再流式转换为 16 kHz 单声道 WAV 处理；长音频支持分片续传。',
          en: 'Import WAV, MP3, M4A and FLAC. The backend validates the real container and codec, then streams it into 16 kHz mono WAV for processing; long files upload in resumable parts.',
        },
      },
      {
        title: { zh: '可靠的实时采集', en: 'Reliable live capture' },
        desc: {
          zh: '16 kHz 单声道分片带确认回执，断线后重发并按 chunk_id 去重，不会静默丢失已采集的音频。刷新页面后可发现未结束的课堂，并由你决定是否恢复。',
          en: '16 kHz mono chunks carry acknowledgements and are resent after a drop with chunk_id de-duplication, so captured audio is not silently lost. After a refresh you can find an unfinished lecture and choose whether to resume it.',
        },
      },
      {
        title: { zh: '录音库与分享', en: 'Library and sharing' },
        desc: {
          zh: '按分区和标签整理录音，支持检索与导入历史课堂，并可生成分享链接。',
          en: 'Organise recordings by section and tag, search past lectures, and create share links.',
        },
      },
      {
        title: { zh: '存储与计费', en: 'Storage and billing' },
        desc: {
          zh: '每个账号有 1 GB 基础存储额度，可通过存储套餐扩容，付款经 OwO! Identity 的 Stripe 结账完成。费用只针对云端存储容量，不按使用 AI 模型计费。',
          en: 'Every account gets a 1 GB base quota that storage plans can extend, paid through OwO! Identity’s Stripe checkout. Fees cover cloud storage capacity only, never AI model usage.',
        },
      },
      {
        title: { zh: '运行要求', en: 'Requirements' },
        desc: {
          zh: '最低：4GB 显存配 8GB 内存即可上课；推荐 NVIDIA 8GB 显存与 16GB 内存。Windows 10/11 64 位、Linux x64 或 macOS 14+；客户端需 Python 3.11+。Apple M 系列需 16GB 统一内存。',
          en: 'Minimum: 4 GB VRAM with 8 GB RAM is enough for a class; recommended is NVIDIA 8 GB VRAM with 16 GB RAM. Windows 10/11 64-bit, Linux x64 or macOS 14+; the client needs Python 3.11+. Apple M-series needs 16 GB unified memory.',
        },
      },
    ],
    stack: ['React 19', 'TypeScript', 'FastAPI', 'SQLite', 'Faster-Whisper', 'NLLB', 'CTranslate2', 'PyTorch'],
    gallery: [],
    notes: [
      {
        zh: '网页负责录音和阅读，听写、翻译与解析在你自己的算力客户端上运行，速度由那台电脑决定。没有可用的自有设备时，录音仍会保存，识别会等待。',
        en: 'The web app handles recording and reading; transcription, translation and analysis run on your own compute client, so speed depends on that computer. With no device available, recordings are still saved and recognition waits.',
      },
      {
        zh: '系统声音只在浏览器共享选择器实际提供音频轨道时可用，失败时不会偷偷改用麦克风。建议使用最新稳定版 Chrome 或 Edge。',
        en: 'System audio is only available when the browser’s share picker actually offers an audio track; it never silently falls back to the microphone. A current Chrome or Edge is recommended.',
      },
      {
        zh: '很旧的显卡可能无法使用当前固定的 PyTorch 和 CTranslate2；自检失败时把计算方案改成 CPU。大型听写、1.3B 翻译和 4B 解析需要独立显卡。Intel Mac 目前只能尝试听写。',
        en: 'Very old GPUs may not work with the pinned PyTorch and CTranslate2; if the self-check fails, switch the compute plan to CPU. Large dictation, 1.3B translation and 4B analysis need a discrete GPU. Intel Macs can currently only try dictation.',
      },
      {
        zh: '课堂录音可能受当地法律、学校制度和授课规则约束，录制前请取得教师、同学及机构要求的许可。',
        en: 'Lecture recording may be restricted by local law, school rules and teaching policies; obtain the permissions that teachers, classmates and your institution require before recording.',
      },
      {
        zh: '需要登录后使用，账号由 OwO! Identity 提供。',
        en: 'Sign-in is required; accounts are provided by OwO! Identity.',
      },
    ],
    license: {
      zh: '闭源项目，源码不公开。在线服务另有使用说明、数据保护、责任、推理说明与存储费用等条款，请以服务站点为准。第三方依赖与模型各自遵循其许可。',
      en: 'Closed-source: the source code is not public. The hosted service has its own usage notes, privacy, liability, inference and storage-fee terms; refer to the service site. Third-party dependencies and models follow their own licences.',
    },
    links: [
      { label: { zh: '打开 OwO! Recorder', en: 'Open OwO! Recorder' }, href: 'https://record.owoserver.com/', primary: true },
    ],
  },
  {
    id: 'deployer',
    name: 'OwO! Win Deployer',
    short: 'Win Deployer',
    openness: 'open',
    accent: '#16a34a',
    logo: asset('img/deployer/icon.png'),
    tagline: {
      zh: '一条命令复刻你的 Windows 开发环境',
      en: 'Replicate your Windows dev environment with one command',
    },
    summary: {
      zh: '在新电脑上还原应用和配置。两台电脑配对后，可以共享剪贴板、文件、键盘和鼠标，桌宠也会跟着你走。还有终端、FTP / SFTP、Cloudflare DDNS、磁盘清理和系统监控。v2.2.0 起，在一台电脑上复制的文件，到另一台直接粘贴。',
      en: 'Restore your apps and settings on a new PC. Pair two PCs to share the clipboard, files, one keyboard and mouse, and a desktop pet that follows you. There’s also a terminal, FTP / SFTP, Cloudflare DDNS, disk cleanup and system monitoring. Since v2.2.0, files copied on one PC can be pasted on the other.',
    },
    status: {
      label: { zh: '稳定 · 免费社区版', en: 'Stable · free Community edition' },
      tone: 'stable',
    },
    platform: { zh: 'Windows · .NET 10 · WPF + CLI', en: 'Windows · .NET 10 · WPF + CLI' },
    scenario: { zh: '我要重装电脑', en: 'Setting up a new PC' },
    stats: [
      { value: '358', label: { zh: '应用 / 15 个分类', en: 'Apps / 15 categories' } },
      { value: '16', label: { zh: 'CLI 命令', en: 'CLI commands' } },
      { value: '3', label: { zh: '界面语言', en: 'UI languages' } },
    ],
    features: [
      {
        title: { zh: '软件安装中心', en: 'Software Install Center' },
        desc: {
          zh: '358 个软件、15 个分类，支持 winget、便携包、git、conda、VS Code 扩展、GitHub Release 等安装方式；搜“剪视频”这样的日常说法也能找到软件，勾选可更新的软件会一起更新。失败的可以单独重试，中断后可以接着装。卸载只删这个软件自己的文件，要删的配置先列给你看。',
          en: '358 packages in 15 categories across winget, portable, git, conda, VS Code extensions and GitHub releases. Search in everyday words such as “edit video”, and tick programs with an update to update them in the same run. Retry a single failed item, or continue after an interruption. Uninstalling deletes only that program’s own files and lists the settings it would remove first.',
        },
      },
      {
        title: { zh: '备份与恢复', en: 'Backup and restore' },
        desc: {
          zh: '三步把编辑器、终端、开发环境和 AI 编程工具的设置打包，在另一台电脑上先看清改动再还原；默认不带密钥，覆盖前保存原文件，可以撤销。应用自己的设置、连接和宠物也能一起备份。',
          en: 'Pack the settings of your editors, terminals, dev tools and AI coding agents in three steps, then preview every change before restoring on another PC; secrets are left out by default, and overwritten files are kept so you can undo. The app’s own settings, connections and pets can be backed up too.',
        },
      },
      {
        title: { zh: '我的设备', en: 'My devices' },
        desc: {
          zh: '在同一局域网内用六位码配对一次，之后自动重连。把屏幕拖成桌上的样子，鼠标推过屏幕边缘就能操作另一台，键盘跟着走；复制的文字和图片两台共用；打开文件共享后，复制文件或文件夹，到另一台按 Ctrl+V 就能粘贴。文件也可以直接发送，断线后接着传。头像和昵称可以两台同步。桌宠跟着你走，也能抓着它拖过去。一台放歌，另一台的桌宠跟着跳舞。你还可以让另一台实时显示你打的字，这项默认关闭，两边都同意才生效。每项单独开关，连接经过加密。社区版最多连接两台电脑（含本机）。',
          en: 'Pair once on the same local network with a six-digit code, and your PCs reconnect on their own. Drag the screens to match your desk, then push the pointer past the edge to use the other PC, keyboard included. Copied text and images are shared, and with file sharing on you can copy files or folders on one PC and press Ctrl+V on the other. You can also send files directly, and an interrupted send picks up where it stopped. Your picture and nickname can sync too. Your pet follows you, or you can drag it across. Play music on one PC and the pet on the other dances along. You can also show what you type on the other PC as you type it; this is off by default and needs a yes on both. Every feature has its own switch, and the connection is encrypted. The Community edition supports two PCs, including this one.',
        },
      },
      {
        title: { zh: '多机同步', en: 'Multi-machine sync' },
        desc: {
          zh: 'lock.json 锁定版本、按主机名映射 profile、迁移包 ZIP，并通过 git 执行 sync / save。',
          en: 'lock.json version pinning, hostname-to-profile mapping, a migration-kit ZIP, and sync / save over git.',
        },
      },
      {
        title: { zh: 'ConPTY 终端', en: 'ConPTY terminal' },
        desc: {
          zh: '带 VT100 / ANSI 模拟、真彩色与多标签会话，可以选中和复制，粘贴多行前会确认。浅色主题下，黄色、浅灰色和白色的字会自动加深，看得清楚。',
          en: 'VT100 / ANSI emulation, true colour and multi-tab sessions. Select and copy text, and confirm before pasting several lines. On a light theme, yellow, light grey and white text is darkened so you can read it.',
        },
      },
      {
        title: { zh: 'SFTP / FTP 传输', en: 'SFTP / FTP transfers' },
        desc: {
          zh: '双栏客户端支持 SFTP（密码或私钥，首次连接确认主机密钥）和 FTP / FTPS，已保存的连接可分组、克隆。大文件支持断点续传，同名文件可以逐个比较。内置 FTP / FTPS 服务端，每个用户可以挂载多个文件夹，配置改完就保存，填错的地方当场提示。',
          en: 'A dual-pane client for SFTP (password or private key, with host-key confirmation) and FTP / FTPS. Group or clone saved connections. Resume large transfers and compare files with the same name one by one. The built-in FTP / FTPS server can share several folders per user; its settings save as you change them, and mistakes are pointed out right away.',
        },
      },
      {
        title: { zh: '系统概览与维护', en: 'System overview and maintenance' },
        desc: {
          zh: '处理器、显卡、内存、功耗和每个磁盘都能点开看型号、温度和占用最高的程序。另有进程树、服务与启动项管理，NVMe / SATA / USB 的 SMART 健康度，SFC / DISM / chkdsk 可以先检查再修复，另有事件日志摘要。改环境变量和启动项都可以撤销。',
          en: 'Open the processor, graphics, memory, power or any disk to see its model, temperature and the programs using it most. There’s also a process tree, service and startup managers, SMART health for NVMe / SATA / USB drives, and SFC / DISM / chkdsk that can check before they repair, with an event-log digest. Changes to environment variables and startup items can be undone.',
        },
      },
      {
        title: { zh: '远程桌面', en: 'Remote desktop' },
        desc: {
          zh: '保存 Windows、Ubuntu GNOME、xrdp / KDE 和 VNC（macOS、Linux）的连接，点一下就连上；RDP 连接可以共享本机硬盘。',
          en: 'Save connections to Windows, Ubuntu GNOME, xrdp / KDE and VNC (macOS, Linux) and open them with one click; RDP connections can share your local drives.',
        },
      },
      {
        title: { zh: '开发与批量部署', en: 'Development and rollouts' },
        desc: {
          zh: '批量部署（实验性）：把勾选的 winget 软件装到同一网络里的多台电脑。另有 WSL 管理（也能卸载 WSL）、可回滚的注册表调整、Hosts 映射、Cloudflare DDNS、离线部署包和 winget configure DSC 导出。',
          en: 'Fleet deploy (experimental): install the winget software you ticked on several computers in your network. Plus a WSL manager that can also uninstall WSL, reversible registry tweaks, hosts mapping, Cloudflare DDNS, offline packages and winget configure DSC export.',
        },
      },
      {
        title: { zh: '磁盘清理', en: 'Disk cleanup' },
        desc: {
          zh: '找出系统与应用缓存、node_modules、虚拟环境、编译产物和 AI 编程工具的残留；先扫描、再勾选、确认后才删除。',
          en: 'Finds system and app caches, node_modules, virtual environments, build output and leftovers of AI coding tools; scan, tick, and nothing is deleted until you confirm.',
        },
      },
      {
        title: { zh: '按用途显示功能', en: 'Shows what you need' },
        desc: {
          zh: '日常使用、系统维护、开发与运维三个级别，只显示用得上的页面；侧栏按用途分组，顶部是你的头像和昵称。按 Ctrl+K 搜页面、软件和设置，“C 盘满了”这样的说法也懂。',
          en: 'Three usage levels show only the pages you need: everyday use, system maintenance, development and operations. The sidebar is grouped by task, with your picture and nickname on top. Press Ctrl+K to find pages, apps and settings, in everyday words too.',
        },
      },
      {
        title: { zh: '两套界面', en: 'Two looks' },
        desc: {
          zh: '经典参考 Windows 11 的“设置”，清透参考苹果的 macOS，v2.1.0 把两套都重新做了一遍：话更少，按钮更少。功能完全相同，在设置里点一下就能切换；都支持浅色与深色，也能在触屏上用手指操作。',
          en: 'Classic follows the Windows 11 Settings app, Clear follows macOS. Both were redone in v2.1.0 with fewer words and fewer buttons. They do exactly the same things; switch in Settings with one click. Both come in light and dark and work with touch.',
        },
      },
      {
        title: { zh: '会过日子的桌宠', en: 'Pets with a life of their own' },
        desc: {
          zh: '五只内置桌宠，可以拎起来、喂食和抚摸，亲密度有 20 级。每只都有自己的家：鹦鹉住大鸟笼，猫住窗边的爬架。家从空的开始，装饰随着陪伴、习惯、出门和朋友的礼物慢慢搬进来。你能给它起名字，把喜欢的歌加进它的歌单，翻看它的日记。跟随音乐跳舞和熬夜提醒默认关闭，也可以自己制作和分享桌宠。',
          en: 'Five built-in pets you can pick up, feed and stroke, with 20 levels of friendship. Each has a home of its own, such as a big cage for the budgie or a cat tree by the window. Homes start empty and slowly fill with decorations from days together, habits, trips and presents from other pets. Name your pet, add songs it loves and leaf through its diary. Dancing to music and the late-night reminder are off by default, and you can make and share your own.',
        },
      },
      {
        title: { zh: 'AI 额度', en: 'AI quotas' },
        desc: {
          zh: '集中查看 Claude Code、Codex、DeepSeek、Kimi、OpenRouter 和 Antigravity 的剩余额度，账号按服务分组，可以搜索。安装官方命令行工具 agy 并登录后，就能查看 Antigravity 的套餐，以及 Gemini 和 Claude/GPT 两组模型各自的 5 小时和每周剩余额度。快用完时可以让桌宠提醒你（默认关闭）。查询时不读取 Antigravity、Claude Code 或 Codex 的登录凭据，也不改动 agy 的设置。',
          en: 'Check remaining quotas for Claude Code, Codex, DeepSeek, Kimi, OpenRouter and Antigravity in one place, grouped by service and searchable. Install the official agy command-line tool and sign in to see your Antigravity plan and the remaining five-hour and weekly quotas for Gemini and Claude/GPT. Your pet can warn you when you’re running low (off by default). Quota checks leave agy settings alone and never read Antigravity, Claude Code or Codex sign-in credentials.',
        },
      },
    ],
    stack: ['.NET 10', 'WPF', 'MVVM', 'ConPTY', 'winget', 'GitHub Actions'],
    quickstart: {
      title: { zh: 'CLI 常用命令', en: 'Everyday CLI commands' },
      lang: 'powershell',
      code: `# 命令别名：owodeploy（等同 owowindeployer）
owodeploy doctor     # 检查当前环境
owodeploy plan       # 预览将要执行的变更
owodeploy apply      # 执行安装与配置`,
    },
    gallery: [
      // 与软件仓库 assets/images 里的截图相同：清透界面，演示数据
      {
        src: { zh: asset('img/deployer/install-center-zh.webp'), en: asset('img/deployer/install-center-en.webp') },
        alt: { zh: '软件安装中心：勾好软件，右上角写着要装几项（演示数据）', en: 'Install Center: tick your apps, and the button shows how many (demo data)' },
      },
      {
        src: { zh: asset('img/deployer/backup-zh.webp'), en: asset('img/deployer/backup-en.webp') },
        alt: { zh: '备份与恢复：选好要带走的设置（演示数据）', en: 'Backup and restore: choose the settings to take along (demo data)' },
      },
      {
        src: { zh: asset('img/deployer/my-devices-zh.webp'), en: asset('img/deployer/my-devices-en.webp') },
        alt: { zh: '我的设备：两台电脑已连接，屏幕摆成桌上的样子（演示数据）', en: 'My devices: two PCs connected, screens arranged like on the desk (demo data)' },
      },
      {
        src: { zh: asset('img/deployer/pet-house-zh.webp'), en: asset('img/deployer/pet-house-en.webp') },
        alt: { zh: '宠物小窝：虎皮鹦鹉和它的大鸟笼（演示数据）', en: 'Pet House: the budgie and its big cage (demo data)' },
      },
      {
        src: { zh: asset('img/deployer/ftp-zh.webp'), en: asset('img/deployer/ftp-en.webp') },
        alt: { zh: 'FTP 传输：左右两栏传文件，下面是传输队列（演示数据）', en: 'FTP transfer: two panes, with the transfer queue below (demo data)' },
      },
      {
        src: { zh: asset('img/deployer/sftp-zh.webp'), en: asset('img/deployer/sftp-en.webp') },
        alt: { zh: '连接服务器：SFTP 与分组管理（演示数据）', en: 'Connecting to a server: SFTP and grouped connections (demo data)' },
      },
      {
        src: { zh: asset('img/deployer/terminal-zh.webp'), en: asset('img/deployer/terminal-en.webp') },
        alt: { zh: '终端：多标签，支持 PowerShell、cmd、WSL 和 ssh（演示数据）', en: 'Terminal: several tabs with PowerShell, cmd, WSL and ssh (demo data)' },
      },
      {
        src: { zh: asset('img/deployer/desktop-pet-zh.webp'), en: asset('img/deployer/desktop-pet-en.webp') },
        alt: { zh: '打字测速，桌宠跟着你敲键盘（演示数据）', en: 'Typing test, with the pet tapping along (demo data)' },
      },
      {
        src: { zh: asset('img/deployer/disk-cleanup-zh.webp'), en: asset('img/deployer/disk-cleanup-en.webp') },
        alt: { zh: '磁盘清理：项目构建产物（深色，演示数据）', en: 'Disk cleanup: project build output (dark, demo data)' },
      },
      {
        src: { zh: asset('img/deployer/network-tools-zh.webp'), en: asset('img/deployer/network-tools-en.webp') },
        alt: { zh: '网络工具：Ping 测试（深色，演示数据）', en: 'Network tools: ping test (dark, demo data)' },
      },
    ],
    videos: [
      {
        src: { zh: asset('video/deployer-v2-zh.mp4'), en: asset('video/deployer-v2-en.mp4') },
        poster: { zh: asset('video/deployer-v2-zh.jpg'), en: asset('video/deployer-v2-en.jpg') },
        captions: { zh: asset('video/deployer-v2-zh.vtt'), en: asset('video/deployer-v2-en.vtt') },
        label: { zh: '搬进新电脑', en: 'New PC' },
        title: { zh: '换了新电脑，还是你那台：OwO! Win Deployer v2.1.0', en: 'New PC. Still yours. OwO! Win Deployer v2.1.0' },
        desc: {
          zh: '89 秒看完 v2.1.0：装软件、搬设置、两台电脑一起用。安装过程在虚拟机里实录，经过快放和剪辑；键鼠共享和桌宠那一段是动画演示。',
          en: 'v2.1.0 in 89 seconds: install your apps, bring your settings, use two PCs as one. The installation was recorded in a virtual machine, sped up and cut; the part with the shared mouse and the pet is an animation.',
        },
        duration: { zh: 'PT1M29S', en: 'PT1M29S' },
        uploaded: '2026-12-29',
      },
      {
        src: { zh: asset('video/deployer-link-zh.mp4'), en: asset('video/deployer-link-en.mp4') },
        poster: { zh: asset('video/deployer-link-zh.jpg'), en: asset('video/deployer-link-en.jpg') },
        captions: { zh: asset('video/deployer-link-zh.vtt'), en: asset('video/deployer-link-en.vtt') },
        label: { zh: '一套键鼠', en: 'One mouse' },
        title: { zh: '桌上两台电脑，一套键鼠就够', en: 'Two PCs. One set is enough.' },
        desc: {
          zh: '输一次六位码，把屏幕摆成桌上的样子，鼠标推过屏幕边就到另一台；复制粘贴和文件也能传过去。两台都要是 Windows，在同一个局域网里。双屏画面是动画演示。',
          en: 'Type six digits once, arrange the screens like your desk, and push the pointer past the edge to reach the other PC. Clipboard and files go across too. Both must be Windows PCs on the same local network. The two screens are an animation.',
        },
        duration: { zh: 'PT1M3S', en: 'PT1M3S' },
        uploaded: '2026-12-29',
      },
      {
        src: { zh: asset('video/deployer-pet-zh.mp4'), en: asset('video/deployer-pet-en.mp4') },
        poster: { zh: asset('video/deployer-pet-zh.jpg'), en: asset('video/deployer-pet-en.jpg') },
        captions: { zh: asset('video/deployer-pet-zh.vtt'), en: asset('video/deployer-pet-en.vtt') },
        label: { zh: '桌宠搬家', en: 'Your pet' },
        title: { zh: '你换台电脑，桌宠自己跟过来', en: 'You switch PCs. Your pet follows.' },
        desc: {
          zh: '鹦鹉飞过去，仓鼠挖地道，小猫爬过屏幕边。它还有自己的家和日记。跟着走要两台 Windows 电脑，在同一个局域网里。双屏画面是动画演示。',
          en: 'The bird flies, the hamster digs, the cat climbs over the edge. It has a home of its own and keeps a diary. Following needs two Windows PCs on the same local network. The two screens are an animation.',
        },
        duration: { zh: 'PT56S', en: 'PT56S' },
        uploaded: '2026-12-29',
      },
      {
        src: { zh: asset('video/deployer-zh.mp4'), en: asset('video/deployer-en.mp4') },
        poster: { zh: asset('video/deployer-zh.jpg'), en: asset('video/deployer-en.jpg') },
        heading: { zh: 'v2.1.0 之前的介绍（画面为 v1.8.0）', en: 'Before v2.1.0 (shows v1.8.0)' },
        title: { zh: '我，做了个装机神器：OwO! Win Deployer v1.8.0 功能演示', en: 'I built an app that installs 357 apps for you: OwO! Win Deployer v1.8.0' },
        desc: {
          zh: '先用半分钟看它解决什么问题，再从普通用户、部署人员和运维人员三个角度看完整功能。画面是 v1.8.0 的清透界面，使用演示数据。',
          en: 'Half a minute on the problem it solves, then the full walkthrough for everyday users, deployment engineers and ops people. Shows the Clear look of v1.8.0 with demo data.',
        },
        duration: { zh: 'PT6M48S', en: 'PT5M51S' },
        uploaded: '2026-12-24',
      },
    ],
    notes: [
      {
        zh: 'v1.8.0 及更早版本卸载软件时，选“同时删除配置”可能删掉不相关的文件。请升级到最新版。升级前不要选删除配置，也不要清理残留。',
        en: 'In v1.8.0 and earlier, uninstalling a program and deleting its settings too could remove unrelated files. Please update to the latest version. Until then, avoid deleting settings or cleaning up leftovers.',
      },
      {
        zh: '批量部署是实验性功能，还没有在多台设备上做过集群测试，请先在不重要的电脑上试用。',
        en: 'Fleet deploy is experimental and has not been tested on a fleet of real machines yet; try it on computers that do not matter first.',
      },
      {
        zh: '目前只有免费的社区版，全部功能都包含在内，没有单独的付费版本。',
        en: 'There is only the free Community edition for now. It includes every feature, and there is no separate paid version.',
      },
      {
        zh: '从 v1.12.0 或更早版本升级、并且用过剪贴板同步的，请把两台电脑都升到最新版，在「我的设备」重新配对一次，再在两边开启剪贴板共享。',
        en: 'Used clipboard sync in v1.12.0 or earlier? Update both PCs to the latest version, pair them again in My devices, then turn on clipboard sharing on both.',
      },
    ],
    license: {
      zh: '开源项目，源码公开。社区版采用 CC BY-NC-SA 4.0，仅限个人学习与研究，禁止商业使用；商业授权或定制需求请通过作者博客联系。',
      en: 'Open source: the source code is public. The Community edition is CC BY-NC-SA 4.0, for personal study and research only with no commercial use; for commercial licences or custom work, contact the author through the blog.',
    },
    links: [
      { label: { zh: 'GitHub 仓库', en: 'GitHub repository' }, href: 'https://github.com/Tommy131/OwO-WinDeployer', primary: true },
      { label: { zh: '商业授权', en: 'Commercial licence' }, href: 'https://hanskijay.dev' },
    ],
  },
  {
    id: 'flight',
    name: 'OwO! FlightAssistant',
    short: 'FlightAssistant',
    openness: 'partial',
    accent: '#f59e0b',
    logo: asset('img/flight/logo.svg'),
    tagline: {
      zh: '连接模拟器与前端的飞行数据中间件',
      en: 'Flight-data middleware between your simulator and your frontend',
    },
    summary: {
      zh: '把 MSFS 与 X-Plane 的实时遥测、导航数据和 METAR 通过 REST 与 WebSocket 提供给前端，并内置 Web 电子飞行包。',
      en: 'Serves live telemetry, navigation data and METAR from MSFS and X-Plane over REST and WebSocket, with a built-in web Electronic Flight Bag.',
    },
    status: { label: { zh: 'Beta 测试版', en: 'Beta' }, tone: 'beta' },
    platform: { zh: 'Windows · 单文件 EXE（约 24 MB）', en: 'Windows · single EXE (~24 MB)' },
    scenario: { zh: '我在玩模拟飞行', en: 'Flight simulation' },
    stats: [
      { value: '2', label: { zh: '模拟器', en: 'Simulators' } },
      { value: '~500 ms', label: { zh: '遥测推送', en: 'Telemetry push' } },
      { value: '1', label: { zh: '个 EXE', en: 'Single EXE' } },
    ],
    features: [
      {
        title: { zh: '双模拟器支持', en: 'Two simulators' },
        desc: {
          zh: '通过 SimConnect 接入 MSFS 2020 / 2024，通过 UDP DataRef 接入 X-Plane 11 / 12。',
          en: 'MSFS 2020 / 2024 through SimConnect and X-Plane 11 / 12 through UDP DataRefs.',
        },
      },
      {
        title: { zh: '导航数据', en: 'Navigation data' },
        desc: {
          zh: '支持 AIRAC、模拟器内置数据库与 Little Navmap，可查询机场、跑道、停机位、频率与等待航线。',
          en: 'AIRAC, simulator-internal databases and Little Navmap, with queries for airports, runways, parking, frequencies and holds.',
        },
      },
      {
        title: { zh: '实时遥测', en: 'Live telemetry' },
        desc: {
          zh: 'WebSocket 约每 500 ms 推送位置、速度、发动机、燃油、操纵输入与 AI 交通。',
          en: 'A WebSocket pushes position, speeds, engines, fuel, control inputs and AI traffic roughly every 500 ms.',
        },
      },
      {
        title: { zh: '飞行阶段与告警', en: 'Flight phases and alerts' },
        desc: {
          zh: '识别滑行、起飞、爬升、巡航、下降、进近与着陆；按常规 / 警告 / 危险分级提示失速、超速、坡度、俯仰、下沉率与地形。',
          en: 'Detects taxi, takeoff, climb, cruise, descent, approach and landing; tiered normal / warning / danger alerts for stall, overspeed, bank, pitch, sink rate and terrain.',
        },
      },
      {
        title: { zh: 'METAR 解读', en: 'METAR translation' },
        desc: {
          zh: '多源获取 METAR 并翻译成白话，例如“风向 120°，风速 15 节”。',
          en: 'Fetches METAR from several sources and translates it into plain language, such as “Wind 120 degrees at 15 knots”.',
        },
      },
      {
        title: { zh: '内置 Web 电子飞行包', en: 'Built-in web EFB' },
        desc: {
          zh: '内嵌 React 前端：地图、EFB、简报、检查单、飞行日志、监控、机场搜索与工具箱。',
          en: 'An embedded React frontend with map, EFB, briefing, checklists, flight logs, monitoring, airport search and a toolbox.',
        },
      },
      {
        title: { zh: '终端向导', en: 'Terminal wizard' },
        desc: {
          zh: '基于 Bubble Tea 的 TUI，含首次引导、模拟器与 API 仪表盘、机场查询与日志查看。',
          en: 'A Bubble Tea TUI with onboarding, simulator and API dashboards, airport lookup and a log viewer.',
        },
      },
    ],
    stack: ['Go', 'Bubble Tea', 'Gorilla WebSocket', 'React 19', 'TypeScript', 'Leaflet', 'ECharts'],
    quickstart: {
      title: { zh: '启动后的默认入口', en: 'Default endpoints after launch' },
      lang: 'text',
      code: `# 双击 EXE 启动，默认自动打开浏览器
# 设置 OWO_NO_BROWSER=1 可关闭自动打开
http://127.0.0.1:18080         Web 界面
http://127.0.0.1:18080/api/v1  REST API
:18081                         WebSocket 遥测流`,
    },
    gallery: [
      { src: asset('img/flight/home.webp'), alt: { zh: '首页：实时飞行数据（演示数据）', en: 'Home: live flight data (demo data)' } },
      { src: asset('img/flight/map.webp'), alt: { zh: '地图：航迹与罗盘（演示数据）', en: 'Map: track and compass (demo data)' } },
      { src: asset('img/flight/monitor.webp'), alt: { zh: '监控：磁航向、起落架与趋势图（演示数据）', en: 'Monitor: heading, landing gear and trends (demo data)' } },
      { src: asset('img/flight/efb.webp'), alt: { zh: '飞行卡：阶段、关键门限与油量（演示数据）', en: 'EFB flight card: phase, key limits and fuel (demo data)' } },
      { src: asset('img/flight/briefing.webp'), alt: { zh: '简报：SimBrief 导入与航班输入', en: 'Briefing: SimBrief import and flight input' } },
      { src: asset('img/flight/settings.webp'), alt: { zh: '设置：语言、日志与应用存储', en: 'Settings: language, logs and app storage' } },
    ],
    notes: [
      {
        zh: '界面截图来自真实的中间件与 Web 前端，飞行数据由本地模拟的 X-Plane 数据源提供，为演示数据，并非真实飞行。',
        en: 'The screenshots come from the real middleware and web frontend, with flight data supplied by a locally simulated X-Plane source. They are demo data, not a real flight.',
      },
      {
        zh: '中间件本体闭源，只以编译后的单文件 EXE 分发；内置的 Web 前端是独立的开源项目。',
        en: 'The middleware itself is closed-source and ships only as a compiled single EXE; the embedded web frontend is a separate open-source project.',
      },
      {
        zh: '当前为 Beta 版本，接口与行为可能调整。',
        en: 'This is a beta release; APIs and behaviour may change.',
      },
      {
        zh: '接入 MSFS 需要 Windows。单个数据源失败时只会降级对应功能。',
        en: 'MSFS support requires Windows. If one data source fails, only the matching feature degrades.',
      },
    ],
    license: {
      zh: '部分开源：中间件闭源，源码不公开，仅以编译产物随发布页分发；内置的 Web 前端开源，采用 CC BY-NC-SA 4.0，仅限个人学习与研究，禁止商业使用。',
      en: 'Partly open source: the middleware is closed-source, with no public source code, and is distributed only as compiled releases; the embedded web frontend is open source under CC BY-NC-SA 4.0, for personal study and research only with no commercial use.',
    },
    links: [
      { label: { zh: '下载发布版', en: 'Download releases' }, href: 'https://github.com/Tommy131/OwO-FlightAssistant-Middleware/releases', primary: true },
      { label: { zh: '开源前端项目', en: 'Open-source frontend' }, href: 'https://github.com/Tommy131/OwO-FlightAssistant' },
    ],
  },
  {
    id: 'host',
    name: 'OwO! Host',
    short: 'Host',
    openness: 'open',
    accent: '#0d9488',
    logo: asset('img/host/logo.svg'),
    tagline: {
      zh: '装在宿主机上的主机与虚拟机管理面板',
      en: 'A management panel for a host and its virtual machines',
    },
    summary: {
      zh: '用浏览器查看宿主机的 CPU、内存、显卡、硬盘与网卡，管理 WireGuard、内网域名、账户、SSH 证书、防火墙和端口转发；装有 VMware Workstation 时还能管理虚拟机。谁做了什么都有记录，并能从 GitHub 更新自己。',
      en: 'Watch the host’s CPU, memory, GPU, disks and network from a browser, and manage WireGuard, internal DNS, accounts, SSH certificates, the firewall and port forwarding. With VMware Workstation installed it manages VMs too. Every action is recorded, and the panel updates itself from GitHub.',
    },
    status: { label: { zh: '功能完整 · 真机验收中', en: 'Feature complete · hardware checks ongoing' }, tone: 'beta' },
    platform: { zh: 'Linux / Windows x64 · 单个程序，网页已内嵌', en: 'Linux / Windows x64 · single binary with the web UI embedded' },
    scenario: { zh: '我要管理宿主机和虚拟机', en: 'Managing a host and its VMs' },
    stats: [
      { value: 'Linux + Windows', label: { zh: '宿主机系统', en: 'Host platforms' } },
      { value: '中文 + English', label: { zh: '界面语言', en: 'UI languages' } },
      { value: 'AGPL-3.0', label: { zh: '开源许可', en: 'Open-source licence' } },
    ],
    features: [
      {
        title: { zh: '宿主机监控', en: 'Host monitoring' },
        desc: {
          zh: 'CPU、内存、独立显卡、每块硬盘和网卡的实时数字与 5 分钟趋势；硬盘健康、SMART、系统日志、进程与服务，以及 USB 和 PCI 设备。概览里的卡片可以自己安排。没有 VMware 也能独立使用。',
          en: 'Live figures and 5-minute trends for CPU, memory, a discrete GPU, every disk and network adapter, plus drive health, SMART, system logs, processes, services, and USB and PCI devices. You arrange the overview cards yourself. Works on its own without VMware.',
        },
      },
      {
        title: { zh: '虚拟机管理', en: 'VM management' },
        desc: {
          zh: '新建向导、克隆、修改配置、快照与电源操作，没有 TPM 也能装 Windows 11；可查看每台虚拟机的资源占用，按计划开关机，或用网络唤醒局域网里的其他电脑。',
          en: 'A creation wizard, cloning, settings, snapshots and power control, with Windows 11 even without a TPM. See what each VM uses, power VMs on a schedule, or wake other machines on the LAN.',
        },
      },
      {
        title: { zh: '浏览器里的控制台与终端', en: 'Console and terminal in the browser' },
        desc: {
          zh: '直接查看并操作运行中的虚拟机画面，Win、Alt+Tab 这类被电脑占用的按键也能发过去，还能把文字打进虚拟机，不需要 VMware Tools。终端和 SSH 连接默认关闭，只有超级管理员能用。',
          en: 'See and control a running VM’s screen, send keys your computer keeps for itself such as Win or Alt+Tab, and type text into the VM without VMware Tools. The terminal and SSH connections are off by default and for super administrators only.',
        },
      },
      {
        title: { zh: 'WireGuard 与内网域名', en: 'WireGuard and internal DNS' },
        desc: {
          zh: '新建或接管 WireGuard 接口，随时下载客户端配置和二维码，也能作为客户端连到别处；给内网设备起名字，接入 WireGuard 后直接用名字访问，不用改 hosts。仅限 Linux。',
          en: 'Create or adopt WireGuard interfaces, download client configurations and QR codes at any time, or connect to a server elsewhere as a client. Give devices names that work over WireGuard without editing hosts files. Linux only.',
        },
      },
      {
        title: { zh: '防火墙先试用再生效', en: 'Firewall changes on trial' },
        desc: {
          zh: 'Linux 和 Windows 都能管理防火墙。每次修改先试用 90 秒，不确认就自动恢复，避免把自己锁在外面。',
          en: 'Manages the firewall on Linux and Windows. Every change runs on a 90-second trial and is undone unless you confirm, which helps you avoid locking yourself out.',
        },
      },
      {
        title: { zh: '端口转发与动态域名', en: 'Port forwarding and dynamic DNS' },
        desc: {
          zh: '把宿主机的 TCP / UDP 端口转到局域网里的另一台设备，可看状态、流量和连接；公网地址变化时自动更新 Cloudflare 的 A / AAAA 记录。',
          en: 'Forward TCP / UDP ports on the host to another LAN device, with status, traffic and connections, and update Cloudflare A / AAAA records when the public address changes.',
        },
      },
      {
        title: { zh: '账户登录与分级权限', en: 'Sign-in and permissions' },
        desc: {
          zh: '直接用宿主机的系统账户登录，面板不保存密码；用权限组决定谁能查看、操作或管理哪些部分，修改主机时要再次输入密码。',
          en: 'Sign in with an account on the host; the panel stores no passwords. Permission groups decide who may view, operate or manage each area, and changes to the host ask for the password again.',
        },
      },
      {
        title: { zh: '告警、记录与多面板', en: 'Alerts, history and nodes' },
        desc: {
          zh: '主机和虚拟机异常时通过邮件等渠道通知；操作记录写明哪个账户在什么时候做了什么；局域网里的多个面板可以配对，互看状态，也能共用同一份概览布局。',
          en: 'Alerts for the host and VMs by email and other channels. The history shows which account did what and when, and several panels on the LAN can be paired to see each other’s status and share one overview layout.',
        },
      },
      {
        title: { zh: '签名更新与命令行', en: 'Signed updates and CLI' },
        desc: {
          zh: '从 GitHub 检测并一键安装新版本，先验证签名再替换，可回退；命令行工具负责安装、配置和体检。',
          en: 'Finds new versions on GitHub and installs them in one click after checking the signature, with rollback. A CLI handles install, configuration and health checks.',
        },
      },
    ],
    stack: ['Go', 'React 19', 'TypeScript', 'Vite', 'VMware vmrest', 'systemd', 'WireGuard', 'nftables'],
    quickstart: {
      title: {
        zh: '在 Linux 上用发布包安装（Windows 见仓库 README）',
        en: 'Install from the release package on Linux (for Windows see the README)',
      },
      lang: 'bash',
      // {tag} 会换成最新 release 的标签
      code: `sha256sum -c SHA256SUMS.txt --ignore-missing
tar xzf owo-host-{tag}-linux-x64.tar.gz
cd owo-host-{tag}-linux-x64
# 管理虚拟机时再加 / to manage VMs, add: -vm-dir /srv/vms
sudo ./owohostctl install -vm-user "$USER"
sudo owohostctl url`,
    },
    gallery: [
      {
        src: { zh: asset('img/host/overview-zh.webp'), en: asset('img/host/overview-en.webp') },
        alt: { zh: '宿主机概览（示例数据）', en: 'Host overview (sample data)' },
      },
      {
        src: { zh: asset('img/host/vm-detail-zh.webp'), en: asset('img/host/vm-detail-en.webp') },
        alt: { zh: '虚拟机详情与资源占用（示例数据）', en: 'VM details and resource use (sample data)' },
      },
      {
        src: { zh: asset('img/host/console-zh.webp'), en: asset('img/host/console-en.webp') },
        alt: { zh: '在浏览器里操作虚拟机（示例数据）', en: 'Controlling a VM in the browser (sample data)' },
      },
      {
        src: { zh: asset('img/host/wireguard-zh.webp'), en: asset('img/host/wireguard-en.webp') },
        alt: { zh: 'WireGuard 用户与流量（示例数据）', en: 'WireGuard users and traffic (sample data)' },
      },
      {
        src: { zh: asset('img/host/firewall-zh.webp'), en: asset('img/host/firewall-en.webp') },
        alt: { zh: '防火墙：新规则先试用 90 秒（示例数据）', en: 'Firewall: new rules on a 90-second trial (sample data)' },
      },
      {
        src: { zh: asset('img/host/vms-dark-zh.webp'), en: asset('img/host/vms-dark-en.webp') },
        alt: { zh: '深色外观（示例数据）', en: 'Dark appearance (sample data)' },
      },
    ],
    videos: [
      {
        src: { zh: asset('video/host-zh.mp4'), en: asset('video/host-zh.mp4') },
        poster: { zh: asset('video/host-zh.jpg'), en: asset('video/host-zh.jpg') },
        captions: { en: asset('video/host-en.vtt') },
        title: { zh: '85 秒看完 OwO! Host', en: 'OwO! Host in 85 seconds' },
        desc: {
          zh: '人都躺下了，虚拟机没开？手机上点一下就行。画面是 v0.22.0 的真实界面，数据是示例。虚拟机功能需要 VMware Workstation。',
          en: 'Already in bed and the VM is off? One tap on your phone. Shows the real v0.22.0 interface with sample data, with Chinese voice-over and English subtitles. VM features need VMware Workstation.',
        },
        duration: { zh: 'PT1M25S', en: 'PT1M25S' },
        uploaded: '2026-12-29',
      },
    ],
    notes: [
      {
        zh: '只在局域网里使用。面板不会监听公网地址，在局域网上强制使用 HTTPS（自签证书）；登录前要先打开带随机入口的地址。',
        en: 'For the LAN only. The panel never listens on a public address and requires HTTPS on the LAN, with a self-signed certificate. You open an address with a random sign-in entry first.',
      },
      {
        zh: 'VMware Workstation 是可选的：没有它时只隐藏虚拟机相关页面，其他功能照常使用。',
        en: 'VMware Workstation is optional: without it only the VM pages are hidden and everything else works.',
      },
      {
        zh: '面板能直接改动宿主机，建议先在测试机上试用。USB 存储等较新的功能还没有全部在真机上验收，详见仓库的开发计划。',
        en: 'The panel changes the host directly, so try it on a test machine first. Newer functions such as USB storage have not all been validated on real hardware yet; see the plan in the repository.',
      },
      {
        zh: '主机账户、SSH 证书、WireGuard 和内网域名仅限 Linux；防火墙支持 Linux 和 Windows。',
        en: 'Host accounts, SSH certificates, WireGuard and internal DNS are Linux only; the firewall works on Linux and Windows.',
      },
      {
        zh: 'v0.7.0 之前的 OwO! VM 不能在网页里直接更新，需要用新版发布包手动升级一次，运行中的虚拟机不受影响。',
        en: 'Versions before v0.7.0, called OwO! VM, cannot update from the web page. Upgrade once by hand with the new release package; running VMs are not affected.',
      },
    ],
    license: {
      zh: '开源项目，源码公开，采用 AGPL-3.0-only。分发或修改后通过网络提供给他人使用时，须按同一许可提供完整源代码。',
      en: 'Open source: the source code is public under AGPL-3.0-only. If you distribute it, or offer a modified version to others over a network, you must provide the complete source under the same licence.',
    },
    links: [
      { label: { zh: 'GitHub 仓库', en: 'GitHub repository' }, href: 'https://github.com/OwOTeam/OwO-Host', primary: true },
      { label: { zh: '下载发布版', en: 'Download releases' }, href: 'https://github.com/OwOTeam/OwO-Host/releases' },
    ],
  },
  {
    id: 'agent',
    name: 'OwO! Git Agent',
    short: 'Git Agent',
    openness: 'open',
    accent: '#e4572e',
    logo: asset('img/agent/logo.svg'),
    tagline: {
      zh: '智能体在干什么，一眼看见；Git 要改什么，先演练再动手',
      en: 'See what your coding agents are doing, and what Git will change before it does',
    },
    summary: {
      zh: '在你自己电脑上运行的 Git 客户端。提交、合并、变基和推送先在副本里走一遍，你看过结果、点了同意才执行；Claude Code 和 Codex 在做什么、是不是在等你，都摆在“工位”上。',
      en: 'A Git client that runs on your own computer. Commits, merges, rebases and pushes are rehearsed in a copy first and only run once you have seen the result and agreed. The desks show what Claude Code and Codex are doing and whether they are waiting for you.',
    },
    status: { label: { zh: '正式版 · 社区版', en: 'Stable · Community edition' }, tone: 'stable' },
    platform: { zh: 'Windows / Linux x64 · macOS 可从源码构建', en: 'Windows / Linux x64 · macOS can be built from source' },
    scenario: { zh: '我让 AI 写代码，想管住它的 Git', en: 'Letting AI write code, and keeping Git under control' },
    stats: [
      { value: 'AGPL-3.0', label: { zh: '免费、开源', en: 'Free and open source' } },
      { value: '3', label: { zh: '界面语言：中文、英文、德文', en: 'Languages: Chinese, English, German' } },
      { value: '2', label: { zh: '两套界面：玻璃和经典', en: 'Interfaces: glass and classic' } },
    ],
    features: [
      {
        title: { zh: '先演练，再动手', en: 'Rehearse first' },
        desc: {
          zh: '在副本里走一遍，给你看前后的样子、会不会冲突、会丢掉什么。你同意才执行，动手之前先留备份。',
          en: 'Runs the operation in a copy and shows before and after, any conflicts and what would be lost. It only goes ahead when you agree, and keeps a backup first.',
        },
      },
      {
        title: { zh: '智能体用 Git 之前先问你', en: 'Agents ask before they use Git' },
        desc: {
          zh: '打开“用 Git 之前先问我”以后，终端里的 Claude Code 和 Codex 改动 Git 之前也先等你。这是提醒，不是保险：脚本里夹带的命令拦不住，程序没开着时命令会直接运行。',
          en: 'Once you turn on “Ask me before Git”, Claude Code and Codex in your terminal wait for you before they change anything in Git. It is a reminder, not a guarantee: commands hidden in scripts are not caught, and commands run directly while the program is closed.',
        },
      },
      {
        title: { zh: '工位', en: 'Desks' },
        desc: {
          zh: '谁在做什么、做到哪一步、谁在等你回答，一眼看见。可以回放今天的任意一段，也能看各家订阅还剩多少额度。',
          en: 'See who is doing what, how far they are and who is waiting for an answer. Replay any part of today, and check how much of each subscription is left.',
        },
      },
      {
        title: { zh: '看得懂的冲突', en: 'Conflicts in plain words' },
        desc: {
          zh: '合并和变基并排比较，写明各要解决几次冲突。两边按实际来源标明，不用猜哪边是 ours。',
          en: 'Compares merging and rebasing side by side, with how many conflicts each one means. Both sides are labelled by where they come from, so there is no guessing which one is “ours”.',
        },
      },
      {
        title: { zh: '自动的看板和派任务', en: 'A board that fills itself, and tasks' },
        desc: {
          zh: '对话、TODO.md 和计划文件自动变成卡片。也可以写一句要求派出去，看过改动再采用或撤回。',
          en: 'Conversations, TODO.md and plan files become cards on their own. You can also hand out a task in one sentence, look at the changes, then accept or undo them.',
        },
      },
      {
        title: { zh: '拦下密钥', en: 'Stops secrets' },
        desc: {
          zh: '提交和推送之前，看起来像密钥的内容会拦下来。检查只在你的电脑上做，能找到常见的，不保证找全。',
          en: 'Holds back anything that looks like a secret before you commit or push. The check runs only on your computer; it finds the common kinds, not every one.',
        },
      },
    ],
    stack: ['Rust', 'React', 'TypeScript', 'Electron', 'Git'],
    quickstart: {
      title: {
        zh: '在 Linux 上安装（先装好 Git 2.45 或更新版本，再从发布页下载并解压；Windows 见仓库 README）',
        en: 'Install on Linux (needs Git 2.45 or newer; download and unpack the release first; for Windows see the README)',
      },
      lang: 'bash',
      code: `./owo-git-agent install --shell window`,
    },
    gallery: [
      { src: asset('img/agent/ask.webp'), alt: { zh: '智能体想重置：先看之前和之后，再决定（演示数据）', en: 'An agent wants to reset: see before and after, then decide (demo data)' } },
      { src: asset('img/agent/desks.webp'), alt: { zh: '立体工位：举手的那一位在等你回答（演示数据）', en: 'The desks in 3D: the one with a raised hand is waiting for you (demo data)' } },
      { src: asset('img/agent/merge.webp'), alt: { zh: '合并和变基并排比较（演示数据）', en: 'Merging and rebasing compared side by side (demo data)' } },
      { src: asset('img/agent/conflict.webp'), alt: { zh: '解决冲突：两边写明来自哪里（演示数据）', en: 'Solving a conflict: both sides say where they come from (demo data)' } },
      { src: asset('img/agent/board.webp'), alt: { zh: '看板：对话和待办自动变成卡片（演示数据）', en: 'The board: conversations and to-dos become cards (demo data)' } },
      { src: asset('img/agent/task.webp'), alt: { zh: '派任务：看过改动再采用（演示数据）', en: 'Tasks: look at the changes before you accept them (demo data)' } },
    ],
    videos: [
      {
        src: { zh: asset('video/agent-zh.mp4'), en: asset('video/agent-en.mp4') },
        poster: { zh: asset('video/agent-zh.jpg'), en: asset('video/agent-en.jpg') },
        title: { zh: '72 秒看完 OwO! Git Agent', en: 'OwO! Git Agent in 72 seconds' },
        desc: {
          zh: 'AI 要执行 git reset --hard，先拦下来，看清会丢什么再决定。画面是 v1.0.0 的真实界面，项目和对话是演示数据。',
          en: 'An agent is about to run git reset --hard. It is held back until you have seen what would be lost. Shows the real v1.0.0 interface with demo data.',
        },
        duration: { zh: 'PT1M12S', en: 'PT1M12S' },
        uploaded: '2026-12-28',
      },
    ],
    notes: [
      {
        zh: 'Windows 第一次打开时会提醒来源不明，因为程序还没有买系统认可的签名，点“更多信息 → 仍要运行”。',
        en: 'Windows warns about an unknown publisher the first time, because the program has no paid certificate yet. Choose “More info → Run anyway”.',
      },
      {
        zh: 'AI 是可选的：不接任何模型，演练、备份和看板照样能用。',
        en: 'AI is optional: rehearsals, backups and the board work without any model.',
      },
      {
        zh: '截图和视频来自 v1.0.0 的真实界面，项目、名字和对话都是编的。',
        en: 'The screenshots and the video show the real v1.0.0 interface; the projects, names and conversations are made up.',
      },
    ],
    license: {
      zh: '社区版免费、开源，采用 GNU AGPL-3.0 加附加条款，可以商用。分发改过的版本或放到网上给人用时，须按同一许可公开源代码并保留出处；不想公开源代码的，可联系 support@owoblog.com 取得商业授权。',
      en: 'The Community edition is free and open source under the GNU AGPL-3.0 with additional terms, commercial use included. If you distribute a modified version or offer it over a network, you must publish its source under the same licence and keep the attribution; for closed-source use, ask support@owoblog.com for a commercial licence.',
    },
    links: [
      { label: { zh: '下载', en: 'Download' }, href: 'https://github.com/OwOTeam/OwO-Git-Agent/releases/latest', primary: true },
      { label: { zh: 'GitHub 仓库', en: 'GitHub repository' }, href: 'https://github.com/OwOTeam/OwO-Git-Agent' },
      { label: { zh: '使用指南', en: 'User guide' }, href: 'https://github.com/OwOTeam/OwO-Git-Agent/wiki' },
    ],
  },
]

export const siteLinks = {
  blog: 'https://hanskijay.dev',
  email: 'support@owoblog.com',
}

/** 有公开仓库的产品：版本号、日期与更新日志以 GitHub Release 为准 */
export const products: Product[] = catalog.map((p) => {
  const releases = (releaseData as Partial<Record<Product['id'], Release[]>>)[p.id]
  if (!releases?.length) return p
  const quickstart = p.quickstart && { ...p.quickstart, code: p.quickstart.code.replace(/\{tag\}/g, releases[0].tag) }
  const counts = (githubData as Partial<Record<Product['id'], { stars: number; downloads?: number }>>)[p.id]
  return { ...p, quickstart, ...counts, repo: (repos as Partial<Record<Product['id'], string>>)[p.id], releases, version: releases[0].tag, released: releases[0].date }
})

export const getProduct = (id: string) => products.find((p) => p.id === id)

export const timeline = [...products]
  .filter((p) => p.released)
  .sort((a, b) => (b.released ?? '').localeCompare(a.released ?? ''))
