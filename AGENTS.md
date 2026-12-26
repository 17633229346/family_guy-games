# family_guy-games · 项目地图

仓库里有两款独立发布的 B 站 Toy 游戏。先选游戏，再进入对应目录执行 npm 命令。每款游戏各自维护依赖、锁文件、构建脚本、测试和发布包。

| 我要做什么 | 从这里开始 |
| --- | --- |
| 了解冷面俊男的架构与运行流程 | [冷面俊男历险记 · 架构图](games/lengmian-junman/AGENTS.md) |
| 维护四人技能、动作及跨关规则 | [公共战斗设计](games/lengmian-junman/docs/战斗设计.md) · [共享执行器](games/lengmian-junman/core/skills.js) |
| 用 AI 开发一关 | [关卡作者规则](games/lengmian-junman/levels/AGENTS.md) · [协作指南和提示词](games/lengmian-junman/docs/关卡协作.md) |
| 手机开发调试、单关试玩、完整游戏 | [操作流程](games/lengmian-junman/docs/关卡协作.md#手机跨网络试玩) · [Pages 工作流](.github/workflows/level-preview.yml) · [开发分支](.github/level_preview.py) · [主分支](.github/main-previews.mjs) |
| 修改乱吃东西的下场 | [游戏说明](games/bite-five/README.md) · [源码](games/bite-five/src/) |
| 本地运行、提交 PR 或发布 | [仓库说明](README.md) |

冷面俊男关卡开发统一使用 `level/<关卡代号>`，一关一分支、单关 PR。开工、提交和送审步骤见[Git 提交规划](games/lengmian-junman/docs/关卡协作.md#git-提交规划)。

## 目录和责任

```text
family_guy-games/
├── games/
│   ├── lengmian-junman/     冷面俊男历险记 → output/release/junman.zip
│   └── bite-five/           乱吃东西的下场 → bite-five.zip
├── qa/
│   ├── games.py             按改动路径选择游戏，验证构建和发布包
│   └── review.test.cjs      审核规则测试
└── .github/
    ├── workflows/           游戏检查、审查事件和合入流程
    └── review.cjs           判断哪些改动需要负责人确认
```

- 修改前阅读目标目录及其上级的 AGENTS.md。单款游戏的改动留在对应目录，保留其他作者的工作。
- 冷面俊男按关卡分工。乱吃东西的下场以 [src/game.js](games/bite-five/src/game.js) 为玩法入口，由 [build.mjs](games/bite-five/build.mjs) 构建、[check.mjs](games/bite-five/check.mjs) 测试。
- 仓库公共文件发生变化时，CI 会检查两款游戏。涉及公共目录、构建入口或审核流程的变更，同步更新本页导航和相关游戏的 AGENTS.md。

## Code Review Rules

- 用中文说明问题，指出文件、触发步骤和可观察的影响。重点检查会导致卡关、误伤、重复结算或白屏的回归。
- 检查空挥、空中无敌、攻击命中去重、力场耗能、暂停以及重战。凶鸡的两条血应分别结算，首条归零时不计击杀。
- 修改输入和画面时，同时检查键盘、横屏触控和竖屏旋转坐标。确认新资源在 Toy 子目录及离线版都能加载。
- 检查发布包、依赖及工作流的变动。禁止在持有写权限的任务中执行 PR 提供的代码或下载其产物。
