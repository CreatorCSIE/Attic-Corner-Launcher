/**
 * Attic 自带的 legacyfix 挂载决策表（quirk 矩阵是数据）。
 * 真实 betacraft `.info` 不含 agentMount——本表在 runtime 装配时并入 VersionJson.betacraft，
 * 区间判定仍走 launch.filterAgentMounts（versionOrder 来自版本清单缓存）。
 * 形态判定事实：legacyfix README——Vanilla/ModLoader/Forge ≤1.3 → javaagent；
 * Forge 1.4 → coremod；Forge ≥1.5 / Fabric 系 → mod。jar 本体统一落
 * `<root>/legacyfix/legacyfix-<版本>.jar`（数据供给面从 fork GitHub Release 下载，path 相对数据根）。
 * 文件名钉版 = 显式升级通道：旧版构件名不同 → `ensureLegacyfix` 的「存在即复用」自然失配
 * 重下新版；且与 Release asset 名精确同名，命中构件匹配主支（非 legacyfix* 前缀兜底）。
 * 钉版 `26.12-attic.10`（2026-12-19 换代，同 release 挂 fullscreen/gamemodeswitch/quitgame/
 * **skin64**、texturepack 五枚 addon jar）= fork（CreatorCSIE/legacyfix-attic）构件要点：基 = 上游 26.12
 * （c0.0.15a 非 5565 端口补丁/DemoPatch/Infdev visualizer 重实现全在），attic 增量 =
 * DeAwt setLocation 源码化（启动器层二进制补丁退役）、AddonLoader + `-Dlf.addons=` 外部
 * addon 机制（同 release 挂 `legacyfix-addon-{fullscreen,gamemodeswitch,quitgame}-<版本>.jar`）、
 * c0.24 s3 死链 patch、addon 生命周期两趟修复（pre 趟不再清空 loaded，postAppletInit 型
 * addon 如 gamemodeswitch 自此真正执行——26.10-attic.6 实机证伪的缺陷）。
 * 历史钉版 `26.11-attic.10`（基 = 上游 26.11）各增量见下方分段注记（attic.2→attic.10），
 * 26.12-attic.1 = 基换代 + skin64 addon，attic.2~10 = 增量修复迭代（基 = 上游 26.12 不变，
 * 增量语义延续）。
 * attic.2→attic.6 = fullscreen addon 修复迭代（attic.4 退化：仅 `-Dlf.deawt.disable=true`
 * 下有效 = addon×DeAWT 冲突）。
 * attic.7/8（2026-11-07 紧急钉两连）= F1 退役后实机回归的修复：① **proxy 兜底**——legacy
 * S3 资源下载改由本地 assets 供（14e1fe5；c0.24 声音此前实为启动器 F1 预置顶着的假绿，
 * F1 砍掉即暴露 s3 双协议 patch 未覆盖该链路；attic.8 续修 ac2ed94 = classic 声音下载
 * 落到真实资产对象，首修未竟全功）；② **LaunchWrapper 注入闸门**——按
 * `sun.java.command` 判定游戏是否真走 Launch（6b440a1：classpath 上躺一个 launchwrapper
 * jar 不再短路整条直接补丁矩阵，此前 Patcher/addons/重定义全跳、游戏裸奔）。
 * 同版并落 fullscreen 终局结论（a8196b2/86725af）：DeAWT 下 agent 侧 AWT 全屏不可达 =
 * 设计使然，addon 在该路径静默 no-op，全屏归启动器侧职责。
 * attic.9（d5d4854）= c0.24-dev assetIndex 例外拆除——启动器已直传 `-Dlf.assetIndex`，
 * fork 侧硬编码让位。attic.10（09537dc）= **CtClass 池头插输入字节**，保上游
 * `-javaagent` 织入存活：此前 legacyfix 重建被 patch 类时吞掉第三方 agent（如 ASM
 * ClassFileTransformer 观测层）的织入产物 = MCWorldAgent 交接案卷定罪的本因，
 * 观测层 agent 自此前置/后置位皆可生效（规范用法仍 = 尾注入，见 attic-cli --jvm-arg）。
 * infdev-windowfix（独立 javaagent 仓 CreatorCSIE/infdev-0627-deawt-fix，构件名钉版）=
 * 受害集 {inf-20100627, inf-20100629} 在 legacyfix attic.10 下的窗口/鼠标症状修复（抓鼠锁死 /
 * ✕ 关窗进程不自退 / 拉伸 resize 无反应 / ESC 菜单光标不释放）。**单版本钉两条**（appliesFrom=
 * appliesTo）：受害集是实机扫界钉死的两个孤立版本、非区间，形态与 legacyfix 三条区间条目不同。
 * **必须排三条 legacyfix 条目之后**：数组顺序即注入序（launch.ts javaagent 展开按挂载序迭代），
 * 尾注入依赖 attic.10 CtClass 池头插保证第三方 agent 织入存活（MCWorldAgent 同链验证）。
 * 构件要点：指纹自门控按 legacyfix 补丁后字节形态定义——非受害版逐项判决 + 直通，双保险
 * （挂载未钉 + 门控不中）。0.0.13 = 案结版（§3o 实机全绿）：jar 397156B，
 * sha256 25ef556b05a6122ba2910db0f100359d917c0ef36bc3a19926f522d892b48015，
 * 落 `<root>/windowfix/`（ensureInfdevWindowfix 直链下载，钉版指纹表见 betacraft.ts）。
 * LegacyMCLocalization（独立 javaagent 仓 CreatorCSIE/LegacyMCLocalization，钉版 v0.2.8 =
 * **fat jar 单构件**（ASM 内嵌，双构件时代 ≤0.1.2 的 asm-9.7.jar 外部件退役，本地残留
 * 由落位链清扫）；v0.1.1 = 字形层取证遥测收进 diag=on 默认静默，修 v0.1.0 游戏日志泄漏调试行）=
 * 远古带（Classic→Beta + 1.0.0-rc）运行期中文本地化 agent——只翻 MC 组件文案（ASM 形状分析
 * 识别 FontRenderer，三渲染 Profile），零改游戏文件、未命中原样英文，与 legacyfix 共存实测通过。
 * **排表尾（windowfix 之后）**：同为尾注入链第三方 agent（attic.10 CtClass 池头插保织入存活）。
 * 区间上界 `1.0.0-rc2-1656` = BC 清单实存 rc 尾件（release 说明支持面 Classic→Beta/RC，
 * 1.0 正式版起不在面内）。形态 = **双构件**（B 方案）：agent jar manifest `Boot-Class-Path:
 * asm-9.7.jar` 按同目录解析 → `localization/l10n-agent-<版本>.jar` + `localization/asm-9.7.jar`
 * 并排落位（ensureL10nAgent 钉版指纹表双件校验，禁入 bin 库池）。agent 参数走 AgentMount.args
 * 通道：`lang=<代码>,mode=zh`（mode=zh = 翻译腿启用；语言代码 = 实例档案 l10nLang 手动覆盖键 >
 * 界面语言映射 l10nLangFromSettings（zh-CN→zh_CN、zh-TW/HK/Hant→zh_TW）；**English 门控 = 不挂载**
 * ——用户裁决 2026-12-10：en 界面 + 显式开也不塞 zh，手填代码强制覆盖才挂；手填非法值回落
 * zh_CN 带诊断；合法集 [A-Za-z0-9_-]{2,16}，繁体 zh_TW）；v0.1.2 起 `uni=force` 追加腿 =
 * 实例档案 l10nUni 勾选（Unicode 强制字形，缺省不传 = 上游按语言自动判：zh 关/非 zh 开）。
 * 开关 = 实例档案 l10n 键三态（缺键 = 语言挂钩缺省：界面语言 zh* 开 / en 关，宿主
 * defaultL10nEnabled 解析 settings.language；显式 false = 逃生门，windowFix 同型分档）。
 */

import type { AgentMount } from '@attic/core-spec';

/** infdev-windowfix 挂载的 quirk 标识（quirks 表 / 装配过滤 / 落位下载分派共用的唯一事实源）。 */
export const INFDEV_WINDOWFIX_QUIRK = 'infdev-windowfix';

/** LegacyMCLocalization 挂载的 quirk 标识（同上，args 注入 / 开关过滤 / 落位下载分派共用）。 */
export const L10N_QUIRK = 'l10n';

/**
 * 边界 id 均取 betacraft 清单实存值：`c0.0.13a`/`1.4`/`1.7.10` 不在清单，
 * 分别以 `c0.0.13a`（缺省 → 区间头=fail-open，pre-classic 的 Applet 容器本就需要挂载）、
 * `1.4-pre`、`1.5.2`（v0 范围上限）表达。
 */
export const DEFAULT_AGENT_MOUNTS: AgentMount[] = [
  {
    form: 'javaagent',
    path: 'legacyfix/legacyfix-26.12-attic.10.jar',
    appliesFrom: 'c0.0.13a',
    appliesTo: '1.3.2',
    quirk: 'legacyfix',
  },
  {
    form: 'coremod',
    path: 'legacyfix/legacyfix-26.12-attic.10.jar',
    appliesFrom: '1.4-pre',
    appliesTo: '1.4.7',
    quirk: 'legacyfix',
  },
  {
    form: 'mod',
    path: 'legacyfix/legacyfix-26.12-attic.10.jar',
    appliesFrom: '1.5',
    appliesTo: '1.5.2',
    quirk: 'legacyfix',
  },
  // infdev-windowfix 两条单版本钉条目：位置 = 注入序（尾注入，必须排 legacyfix 之后，见头注）。
  {
    form: 'javaagent',
    path: 'windowfix/infdev-windowfix-0.0.13.jar',
    appliesFrom: 'inf-20100627',
    appliesTo: 'inf-20100627',
    quirk: INFDEV_WINDOWFIX_QUIRK,
  },
  {
    form: 'javaagent',
    path: 'windowfix/infdev-windowfix-0.0.13.jar',
    appliesFrom: 'inf-20100629',
    appliesTo: 'inf-20100629',
    quirk: INFDEV_WINDOWFIX_QUIRK,
  },
  // LegacyMCLocalization 表尾条目：args 由拼装器按实例 l10nLang 注入（lang=<代码>,mode=zh，见 launch.ts）。
  {
    form: 'javaagent',
    path: 'localization/l10n-agent-0.2.8.jar',
    appliesFrom: 'c0.0.13a',
    appliesTo: '1.0.0-rc2-1656',
    quirk: L10N_QUIRK,
  },
];
