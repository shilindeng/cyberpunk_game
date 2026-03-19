# 交接说明

## 项目目标

把赛博朋克斗地主设计稿落成一个可继续扩展的 Web 原型，最终演进为完整可玩游戏前端。

当前不是完整正式版，而是：

- UI 高还原
- 具备完整页面流转
- 具备基础规则、叫地主和本地 AI 的可玩原型

## 关键目录

- 页面：`src/pages`
- 共享组件：`src/components`
- 资源映射：`src/data/assets.ts`
- 原型状态：`src/prototype/PrototypeContext.tsx`
- 斗地主牌模型：`src/domain/game/cards.ts`
- 斗地主规则：`src/domain/game/rules.ts`
- 设计决策：`docs/Figma_UI实现决策.md`
- 当前进度：`docs/PROGRESS.md`

## 当前架构

### 页面层

- `LoginPage`
- `LobbyPage`
- `ProfilePage`
- `ModeSelectPage`
- `GameTablePage`
- `ResultPage`

### 状态层

原型主状态在：

- `src/prototype/PrototypeContext.tsx`

这里负责：

- 登录模式
- 用户头像/资料
- 创建对局
- 叫地主流程
- 回合推进
- AI 出牌
- 结算结果

注意：

这个文件现在功能比较多，后续建议拆分。

### 规则层

- `src/domain/game/cards.ts`
  - 建牌组
  - 洗牌
  - 发牌
  - 底牌分离
  - 排序

- `src/domain/game/rules.ts`
  - 牌型识别
  - 牌型比较
  - AI 找可出牌

## 当前支持的牌型

- 单张
- 对子
- 三张
- 三带一
- 三带二
- 顺子
- 连对
- 三顺
- 飞机带单
- 飞机带对
- 四带二单
- 四带二对
- 炸弹
- 王炸

## 当前不完整的部分

- 玩家座位不是随机首叫
- 倍数/计分规则没有做
- 结算还偏原型化
- AI 叫分和出牌策略仍偏启发式，不够聪明

## 当前资源状态

资源大部分已本地化到：

- `public/assets/images`

`src/data/assets.ts` 已经切到本地路径。

例外：

- 原本模式页的背景外链 404，所以当前复用了本地已有背景图

## 接手后建议优先做的事

### 1. 把对局拆成明确阶段

当前已支持：

- `bidding`
- `playing`
- `finished`

后续可以再细化为更完整的服务端状态机。

### 2. 加叫地主流程

第一版已完成，后续继续增强：

- 地主归属
- 底牌归属
- 首轮出牌者

全部理顺。

### 3. 增强规则层

优先补：

- 更合理的 AI 出牌策略
- 更合理的 AI 叫地主策略
- 更完整的倍数/胜负/结算规则

### 4. 清理工程残留

待清理：

- `src/assets/react.svg`
- `src/assets/vite.svg`
- `src/assets/hero.png`
- `app-temp/`
- `dist/`

## 运行方式

安装依赖：

```powershell
npm install
```

开发：

```powershell
npm run dev -- --host 127.0.0.1 --port 4174
```

构建：

```powershell
npm run build
```

## 本轮结束时的状态

- 项目可构建
- 页面可访问
- 原型可玩
- 文档已补齐

如果后续上下文过长，优先先读这两个文件：

1. `docs/PROGRESS.md`
2. `docs/HANDOFF.md`
