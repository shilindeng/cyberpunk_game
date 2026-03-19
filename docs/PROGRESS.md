# 项目进度

最后更新：2026-03-18

## 当前定位

当前项目已经从“静态高保真页面”推进到“可玩原型 + 基础斗地主规则骨架”。

技术栈：

- React
- Vite
- TypeScript
- React Router

设计来源：

- `assert_html/03-08.html`
- Figma 结构与设计决策文档见 [Figma_UI实现决策.md](D:/vibe-coding/cyberpunk_game/docs/Figma_UI实现决策.md)

## 已完成

### 前端基础

- [x] 初始化 `React + Vite + TS`
- [x] 配置多页面路由
- [x] 建立全局视觉样式和基础 token
- [x] 抽离共享组件：
  - `TopBar`
  - `BottomNav`
  - `NeonButton`
  - `GameCard`
  - `OpponentSeat`

### 页面

- [x] 登录页 `/login`
- [x] 主界面 `/lobby`
- [x] 个人信息页 `/profile`
- [x] 模式选择页 `/mode-select`
- [x] 对战页 `/game`
- [x] 结算页 `/result`

### 原型交互

- [x] 登录进入大厅
- [x] 模式选择创建对局
- [x] 对战页选牌
- [x] 提示功能
- [x] 过牌功能
- [x] 出牌功能
- [x] AI 自动出牌
- [x] 结算页跳转
- [x] 结算页再来一局
- [x] 头像选择同步到大厅/对局/结算

### 游戏规则骨架

- [x] 54 张牌牌组模型
- [x] 洗牌
- [x] 发牌
- [x] 地主底牌单独保留，待叫地主结束后并入地主手牌
- [x] 牌面排序
- [x] 基础牌型识别：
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
- [x] 基础牌型比较
- [x] AI 根据当前桌面牌型寻找可出牌
- [x] 叫地主阶段
- [x] 地主归属动态确定
- [x] 对局阶段切分：
  - `bidding`
  - `playing`
  - `finished`

### 资源

- [x] 大部分外部图片已本地化到 `public/assets/images`
- [x] `src/data/assets.ts` 已切换到本地资源路径
- [x] 原 `mode-backdrop` 外链 404，当前临时复用了本地背景图

## 当前还没完成

### 斗地主规则

- [ ] 玩家座位随机首叫
- [ ] 更完整的顺子/连对/三顺 AI 选择策略
- [ ] 回合中“连续两家过牌后重置牌权”的完整 UI 反馈
- [ ] 记分与倍数规则
- [ ] 春天/反春判断

### 原型交互

- [ ] 选中牌上浮动画进一步优化
- [ ] 出牌动画
- [ ] AI 出牌动画
- [ ] 结算数据和本局过程更强绑定
- [ ] 模式页区分 `online` / `solo` 的更多行为差异

### 工程整理

- [ ] 清理模板残留资源：
  - `src/assets/react.svg`
  - `src/assets/vite.svg`
  - `src/assets/hero.png`
- [ ] 清理临时目录 `app-temp/`
- [ ] 清理构建产物 `dist/`
- [ ] 把原型状态和规则层进一步拆分，减少 `PrototypeContext` 体积

## 当前推荐的下一步

优先级建议：

1. 把 `PrototypeContext` 拆分成：
   - `domain/game`
   - `prototype/game-engine`
   - `ui/game`
2. 做更合理的 AI 叫分与出牌策略
3. 补全牌权切换与倍数/结算规则
4. 清理无关模板文件与临时目录

## 已验证

- [x] `npm run build`

## 当前本地查看方式

开发服务器曾在本线程用过：

- `http://127.0.0.1:4174`

但后续接手时不要假设端口一定还是这个，建议重新执行：

```powershell
npm run dev -- --host 127.0.0.1 --port 4174
```
