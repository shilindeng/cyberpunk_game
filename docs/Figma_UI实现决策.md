# 斗地主 Web UI 实现决策

## 1. 范围与当前结论

本文件用于把 Figma 设计稿翻译成可落地的 React + Vite + TypeScript UI 决策。

本次通过 Figma MCP 已直接读取的节点：

- `01_主视觉风格` `1:2`
- `02_扑克牌花色` `1:131`
- `07_游戏大厅主界面` `1:633`
- `08_游戏结束结算` `1:544`

补充说明：

- `07_游戏大厅主界面` 从实际结构看更接近“对战桌面主界面”，不是传统大厅列表页。
- `03_登录`、`04_登录成功主界面`、`05_用户信息和设置`、`06_游戏模式选择` 本轮没有直接抓到节点结构。
- 原因是当前 Figma MCP starter 额度已触顶，后续需要在额度恢复后继续读取，或者你直接补这 4 个 frame 的精确链接/导出图。

即便如此，`01 / 02 / 07 / 08` 已经足够把全局 token、卡牌资产规范、战斗桌面结构和结算页结构定下来，剩余 4 个页面可以按同一系统实现。

## 2. 总体实现策略

目标技术栈确定为 `Web / React + Vite + TypeScript`。

建议的前端实现策略：

- 样式方案使用 `CSS Variables + CSS Modules`
- 全局 token 放在 `src/styles/tokens.css`
- 每个页面一个 `Page.tsx + Page.module.css`
- 通用组件放在 `src/components/ui`
- 游戏专用组件放在 `src/components/game`
- 资产统一落到 `public/assets` 或 `src/assets`

不建议直接照搬 Figma MCP 输出的 Tailwind 代码，原因：

- 当前仓库没有现成 Tailwind 体系
- 这是游戏 UI，很多效果依赖稳定的 token、分层和动画，不适合堆工具类
- 后续你还要继续补大厅、登录、设置页，先建一套 token 和组件层更稳

## 3. 设计系统翻译

### 3.1 基准画布

- 设计基准宽度：`390px`
- 主界面高度基准：`884px`
- 典型布局结构：`顶部栏 + 中间内容区 + 底部栏`
- 移动端优先，桌面端建议使用 `max-width: 430px` 居中容器

### 3.2 颜色 Token

基于 Figma 提炼出的核心色值：

- `--bg-base: #101E22`
- `--bg-deep: #0F172A`
- `--bg-panel: rgba(16, 30, 34, 0.8)`
- `--bg-panel-strong: rgba(16, 30, 34, 0.9)`
- `--bg-panel-soft: rgba(16, 30, 34, 0.4)`
- `--cyan: #0DB9F2`
- `--cyan-soft: rgba(13, 185, 242, 0.2)`
- `--cyan-border: rgba(13, 185, 242, 0.4)`
- `--pink: #F20D6B`
- `--pink-soft: rgba(242, 13, 107, 0.2)`
- `--gold: #FFF200`
- `--text-main: #CBD5E1`
- `--text-muted: #94A3B8`
- `--text-dim: #64748B`
- `--danger: rgba(248, 113, 113, 0.8)`

视觉规则：

- 青色负责“主交互、高亮、胜利、当前页签、当前出牌者”
- 品红负责“地主、红色牌、关键对抗态”
- 金色负责“王牌、徽章、奖励层级”
- 背景永远不是纯黑，始终保留蓝绿偏冷底色

### 3.3 字体 Token

Figma 中实际出现了三类字体系：

- `Space Grotesk`：07 和 08 的主要 UI 字体
- `Orbitron`：01 中的科技标签、副标题
- `Bungee`：01 中卡牌 rank 和强视觉标题

实现建议：

- 页面主字体：`"Space Grotesk", "Noto Sans SC", sans-serif`
- 科技标签字体：`"Orbitron", "Noto Sans SC", sans-serif`
- 品牌/视觉标题字体：`"Bungee", "Noto Sans SC", sans-serif`

中文界面不要全量使用 `Orbitron` 或 `Bungee`，它们更适合英文标题和短标签。

### 3.4 圆角、边框、发光

- 小按钮/小面板：`4px`
- 卡牌与中型容器：`8px`
- 头像框与大面板：`12px`
- 特殊环形徽章：`9999px`

光效规则：

- 青色主 glow：`0 0 15px rgba(13,185,242,.4)`
- 品红主 glow：`0 0 15px rgba(242,13,107,.4)`
- 大标题 glow：`0 0 20px rgba(13,185,242,.5), 0 0 10px rgba(13,185,242,.8)`
- 表层 panel 都带弱描边，不使用纯色块

### 3.5 背景系统

根据 07/08，可归纳出统一背景层级：

1. 底层径向渐变背景
2. 中层极淡网格/扫描线
3. 局部青色雾带或弧形场域线
4. 玻璃态内容面板

实现建议：

- 背景用 CSS 多层 `background-image`
- 网格和扫描线尽量用 CSS，而不是大图
- 战斗桌面的大弧线建议用单独装饰层组件 `ArenaField`

## 4. 卡牌资产与实现决策

### 4.1 卡牌视觉规范

来自 `01` 和 `02` 的统一结论：

- 卡牌底为深色半透明面
- 红牌主色用品红红系，不用传统鲜红
- 黑牌在最终游戏态里也被翻译成青色能量牌
- 卡牌边缘带霓虹描边和外发光
- 卡牌内部图形不是传统纸牌印刷，而是科技图标/角色图/战术徽记

这意味着运行时卡牌不是“写实扑克牌”，而是“赛博战术卡”。

### 4.2 资产分层

建议把卡牌拆成 4 层资源：

- `rank`：A/K/Q/J/10 等文字
- `suit`：花色 SVG
- `face-illustration`：J/Q/K/Joker 角色图
- `card-shell`：通用卡框、内阴影、外 glow

目录建议：

- `public/assets/cards/suits/`
- `public/assets/cards/faces/`
- `public/assets/cards/frames/`
- `public/assets/cards/backs/`

### 4.3 组件化方式

核心卡牌组件不要做成一张图片，建议做成组合组件：

```tsx
<GameCard
  rank="Q"
  suit="heart"
  tone="pink"
  selected
  illustration="queen-neon"
/>
```

这样能支持：

- 手牌选中上浮
- 手牌扇形旋转
- 弃牌堆叠
- 地主底牌翻开
- AI 出牌动画

### 4.4 花色颜色决策

运行时建议用这套映射：

- `spade` -> `cyan`
- `club` -> `cyan`
- `heart` -> `pink`
- `diamond` -> `pink`
- `joker-big` -> `gold + cyan`
- `joker-small` -> `cyan + violet`

理由：这套映射和 07 的战斗桌面风格一致，比 01 里更偏展示稿的紫/黄搭配更适合实战 UI。

### 4.5 手牌布局规则

根据 07：

- 普通手牌高度一致
- 左右侧牌有不同旋转角
- 中间选中牌上浮
- 选中牌边框更亮，阴影更强

实现建议：

- 使用 `transform: rotate(...) translateY(...)`
- 手牌 fan 不做 canvas，直接 DOM 即可
- 牌序变化用 `transform` 过渡，不改绝对定位策略

## 5. 页面级 UI 决策

### 5.1 01 主视觉风格

用途不是业务页，而是视觉母板。

应提炼成这些项目级规则：

- 所有页面共用同一套赛博底色
- 所有重要组件都要有“描边 + glow + blur”
- 卡牌不是写实纸牌，而是赛博能量牌
- 标题和子标题要有清晰的层级区分

不建议把 01 当成实际页面实现。

### 5.2 02 扑克牌花色

用途是资产规格页。

实现时应落为：

- 花色 SVG 资源
- J/K/Joker 插画资源
- 可复用的卡牌面板模板
- 扑克牌测试页或 Storybook 示例

建议单独做一个开发页：

- `/dev/cards`

用于验证：

- 各花色渲染
- 各 rank 对齐
- 手牌扇形
- glow 在不同背景下的可读性

### 5.3 07 对战桌面主界面

虽然 frame 名叫“游戏大厅主界面”，但结构上是实战桌面。

核心布局：

- 顶部状态栏
- 中部战场区
- 左右上对手席位
- 顶部中间底牌区
- 中央弃牌区
- 底部操作区
- 最底部自己信息栏
- 再下一层底部导航

实现决策：

- 战斗信息与系统导航不要混在一层 state
- 中央牌桌区域单独做 `GameArena`
- 自己手牌区单独做 `HandZone`
- 对手席位单独做 `OpponentSeat`
- 顶部 header 与底部 nav 都是共享壳层，不属于战斗逻辑组件

### 5.4 08 游戏结束结算

结算页结构已经很完整，可直接实现。

关键层级：

- 顶栏
- 结果标题 `VICTORY`
- 结果列表面板
- 操作按钮区
- 全局底部导航

实现决策：

- 胜利/失败只切换一组语义 token，不要做两套页面
- 第一名行做强化高亮，并带地主徽记
- 第二、三名复用同一个 `ResultRow` 组件
- 页面底部 CTA 必须固定在稳定可点击区域，不能跟随内容滚动

## 6. 组件拆解树

### 6.1 App 级组件树

```text
App
├─ AppShell
├─ Routes
│  ├─ LoginPage
│  ├─ MainLobbyPage
│  ├─ ProfileSettingsPage
│  ├─ ModeSelectModal
│  ├─ GameTablePage
│  └─ ResultPage
├─ OverlayHost
└─ AssetPreloadLayer
```

### 6.2 基础 UI 组件

```text
ui/
├─ NeonPanel
├─ NeonButton
├─ IconButton
├─ TopBar
├─ BottomNav
├─ StatBadge
├─ GlowTitle
├─ AvatarFrame
├─ CounterPill
├─ DataChip
└─ SegmentedGlowTabs
```

### 6.3 游戏组件

```text
game/
├─ GameArena
├─ ArenaField
├─ OpponentSeat
├─ PlayerSeat
├─ KittyCards
├─ DiscardPile
├─ TurnTimerRing
├─ ActionBar
├─ CardFan
├─ GameCard
├─ CardBack
├─ CardSuitIcon
├─ CardFaceArt
├─ LandlordBadge
├─ ResultBoard
└─ ResultRow
```

### 6.4 GameTablePage 组件树

```text
GameTablePage
├─ TopBar
├─ GameArena
│  ├─ ArenaField
│  ├─ OpponentSeat (left)
│  ├─ OpponentSeat (right)
│  ├─ KittyCards
│  ├─ DiscardPile
│  └─ TurnTimerRing
├─ MyInteractionArea
│  ├─ ActionBar
│  ├─ CardFan
│  └─ PlayerSeatSummary
└─ BottomNav
```

### 6.5 ResultPage 组件树

```text
ResultPage
├─ TopBar
├─ GlowTitle
├─ ResultBoard
│  ├─ ResultBoardHeader
│  ├─ ResultRow (winner)
│  ├─ ResultRow
│  └─ ResultRow
├─ ResultActions
│  ├─ NeonButton(primary)
│  └─ NeonButton(secondary)
└─ BottomNav
```

### 6.6 03-06 推导组件树

下面 4 个页面组件树当前是根据设计书和现有 token 推导，待额度恢复后再用 Figma 精修。

```text
LoginPage
├─ AnimatedBackground
├─ BrandLogo
├─ LoginCard
│  ├─ GlowTitle
│  ├─ OAuthButton
│  └─ GuestEntryLink
└─ LegalLinks
```

```text
MainLobbyPage
├─ TopBar
├─ ProfileSummaryCard
├─ MainEntryGrid
│  ├─ SoloTrainingEntry
│  └─ RankedArenaEntry
├─ QuickActions
└─ BottomNav
```

```text
ProfileSettingsPage
├─ TopBar
├─ ProfileHeroCard
├─ StatsPanel
├─ AvatarGrid
└─ SaveBar
```

```text
ModeSelectModal
├─ ModalShell
├─ MatchmakingOption
├─ SoloOption
└─ CloseButton
```

## 7. 状态说明

### 7.1 全局状态

```ts
type AppState = {
  route: "login" | "lobby" | "profile" | "mode-select" | "game" | "result";
  authMode: "guest" | "google";
  profile: PlayerProfile | null;
  wallet: WalletState;
  settings: UISettings;
};
```

### 7.2 对战状态

```ts
type MatchPhase = "waiting" | "dealing" | "bidding" | "playing" | "settling";

type GameState = {
  roomId: string;
  phase: MatchPhase;
  landlordSeat: 0 | 1 | 2 | null;
  currentTurnSeat: 0 | 1 | 2 | null;
  turnCountdown: number;
  kittyCards: CardModel[];
  discardPile: PlayedGroup[];
  seats: SeatState[];
  myHand: CardModel[];
  selectedCardIds: string[];
  availableActions: Array<"pass" | "play" | "hint">;
};
```

### 7.3 结算状态

```ts
type ResultState = {
  outcome: "victory" | "defeat";
  ranking: ResultRowModel[];
  rewardDelta: number;
  canReplay: boolean;
};
```

### 7.4 页面本地状态

`GameTablePage` 需要的本地 UI 状态：

- 当前 hover 的手牌
- 已选择手牌
- 操作按钮禁用态
- 出牌动画中的锁定态
- 倒计时警告态

`ResultPage` 需要的本地 UI 状态：

- 首次进场动画是否已播放
- CTA 是否可点击
- 结果列表是否按顺序 reveal

`LoginPage` 需要的本地 UI 状态：

- Google 登录中
- 游客进入中
- 错误提示展示

`ProfileSettingsPage` 需要的本地 UI 状态：

- 当前选中头像
- 是否有未保存修改
- 保存请求中

### 7.5 UI 与游戏逻辑分层

必须分开这两层：

- `domain/game`：斗地主规则、牌型、回合、结算
- `ui/game`：高亮、选牌、动画、弹层、计时环

不要在 React 组件里直接写牌型判断逻辑。

## 8. 页面路由建议

```text
/login
/lobby
/profile
/game
/result
```

模态不单独做页面时：

- `mode-select` 作为 lobby 的局部 overlay

如果希望地址可分享：

- `/lobby?modal=mode-select`

## 9. 动效建议

保持克制，不要到处闪。

必须保留的动效：

- 顶部标题和主 CTA 的轻微 glow 呼吸
- 当前倒计时环形描边推进
- 选中手牌上浮
- 结算页标题 bloom
- 结果列表逐条淡入

建议避免：

- 整屏频闪
- 持续高速 glitch
- 过重粒子效果

## 10. 资源落地建议

Figma MCP 返回的图片 URL 只有短期有效，不应直接作为正式运行时资源。

应在真正开始写代码前，把这些资源固定到仓库：

- 卡牌花色 SVG
- J / Q / K / Joker 插图
- 头像图
- 奖杯、菜单、按钮、徽章 icon

建议命名：

- `card-suit-spade-cyan.svg`
- `card-face-jack-industrial.png`
- `avatar-opponent-01.png`
- `icon-rank.svg`

## 11. 建议的目录结构

```text
src/
├─ app/
├─ pages/
│  ├─ LoginPage/
│  ├─ MainLobbyPage/
│  ├─ ProfileSettingsPage/
│  ├─ GameTablePage/
│  └─ ResultPage/
├─ components/
│  ├─ ui/
│  └─ game/
├─ domain/
│  ├─ auth/
│  ├─ profile/
│  └─ game/
├─ styles/
│  ├─ tokens.css
│  ├─ globals.css
│  └─ animations.css
├─ assets/
└─ types/
```

## 12. 下一步建议

按优先级建议这样落地：

1. 建项目骨架和 token 系统
2. 先实现 `GameTablePage`
3. 再实现 `ResultPage`
4. 把 `GameCard / CardFan / OpponentSeat / NeonButton` 抽成复用组件
5. 等 Figma 额度恢复后，补抓 `03-06`，完成登录、大厅、设置、模式选择

## 13. 还需要你补充的内容

如果你要我继续做下一步代码落地，优先给我下面任一项：

- `03_登录`、`04_登录成功主界面`、`05_用户信息和设置`、`06_游戏模式选择` 的精确 Figma 链接
- 或者这 4 个 frame 的截图导出图

如果你不想等额度恢复，也可以直接让我开始：

- 初始化 `React + Vite + TS` 项目骨架
- 落 `GameTablePage`
- 落 `ResultPage`
- 顺手把 token 系统和基础组件搭好

## 14. 用户已提供的 Figma 节点链接

用户后续补充了以下 layer 链接：

- `01_主视觉风格` -> `1:2`
- `02_扑克牌花色` -> `1:131`
- `03_登录` -> `1:226`
- `04_登录成功主界面` -> `1:254`
- `05_用户信息和设置` -> `1:343`
- `06_游戏模式选择` -> `1:462`
- `07_游戏大厅主界面` -> 用户已确认为 `1:633`
- `08_游戏结束结算` -> 用户提供为 `1:544`

此前用户曾把 `07` 与 `08` 同时指向 `1:544`，这与 metadata 结果冲突；现已更正。

根据本轮前面成功读取到的整页 metadata：

- `08_游戏结束结算` 的 frame id 是 `1:544`
- `07_游戏大厅主界面` 的 frame id 是 `1:633`

因此后续继续实现时，应以这组映射为准：

- `07_游戏大厅主界面` -> `1:633`
- `08_游戏结束结算` -> `1:544`

## 15. 当前阻塞

当前 Figma MCP 报错为 starter expert seat 配额触顶，导致：

- 无法继续读取 `03 / 04 / 05 / 06`
- 无法重新核验 `07 / 08`
- 无法继续补截图和结构化上下文

因此本文件现阶段的实现决策仍主要基于：

- `01_主视觉风格`
- `02_扑克牌花色`
- `07_游戏大厅主界面`
- `08_游戏结束结算`

待 Figma MCP 配额恢复后，应优先继续读取：

1. `1:226`
2. `1:254`
3. `1:343`
4. `1:462`
