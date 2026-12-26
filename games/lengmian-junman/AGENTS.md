# 冷面俊男历险记 · 开发指南

[仓库地图](../../AGENTS.md) · [试玩与操作](README.md#本地试玩) · [关卡协作指南](docs/关卡协作.md) · [Git 提交规划](docs/关卡协作.md#git-提交规划)

玩家选定一名角色，带着等级、生命和强化连续闯关。每位作者负责一关，可以自由设计画风、地图、敌人和机关。选人、成长、存档和结算由游戏统一处理。

## 从哪里开始

| 想做什么 | 看哪里 |
| --- | --- |
| 新建或修改关卡 | 先读[关卡作者规则](levels/AGENTS.md)，再进入自己的 `levels/<关卡代号>/` |
| 查角色原图或新增角色 | [共享角色库](characters/README.md)。新增档案不会自动成为可玩角色 |
| 了解游戏规则 | [游戏设计](docs/游戏设计.md) · [战斗设计](docs/战斗设计.md) · [成长与强化](docs/成长与强化设计.md) |
| 找已有实现 | [倒悬街区](levels/upside-down-street/README.md)是第一关，新关从 [公共模板](platform/template/) 开始 |

## 目录分工

```text
levels/        每关一个文件夹，放玩法、配置和素材
characters/    每个角色一个文件夹，放设定、原图和 skills.json 技能定义
core/          skills.js 执行招式，turns.js 适配回合，combat.js 结算命中与成长
engines/       处理特定玩法的操作和动作，目前支持横版
platform/      负责选人、存档、加载关卡和结算，提供新关模板
docs/          游戏设计与协作流程
playground/    独立试玩的实验原型
qa/            自动化测试
build.mjs      打包完整游戏
output/        自动生成的试玩文件、发布包和测试截图
```

## 关卡如何衔接

1. [平台](platform/host.js)读取存档或开始新冒险。本轮角色锁定，每次只加载一关。
2. 新关默认调用 level.skills.turns(level)，实时关通过 level.skills.realtime(io) 绑定场景。参考[执行接口](docs/战斗设计.md)。新关通过[公共接口](platform/frame.html)读取玩家状态、提交命中和报告胜负。多阶段首领用 `level.boss(...各条血量)` 创建，整场复用同一对象。关卡临时能力只在本关生效。
3. 平台校验结果并结算一次。领取强化后按关卡 ID 记录进度，跳过已领奖的关卡。进入下一关时能量清零。重试从入关状态恢复，开发调试、单关试玩和练习均不写正式存档。其他标签页已更新存档时，旧页面停止写入并提示重新加载。

## 开发与提交

关卡开发分支固定为 `level/<关卡代号>`，例如 `level/gravity-factory` 对应 `levels/gravity-factory/`。推送该分支会公开调试页面。其他任务的分支命名不受此规则约束。

在 `games/lengmian-junman/` 执行命令，把 `gravity-factory` 换成自己的关卡代号。

| 步骤 | 命令 |
| --- | --- |
| 首次创建草稿 | `npm run new -- gravity-factory` |
| 修改后重新生成单关预览 | `npm run dev -- gravity-factory` |
| 手机跨网络试玩 | [开发调试、合入后单关试玩、完整游戏](docs/关卡协作.md#手机跨网络试玩) |
| 查看共享角色 | `npm run character` |
| 提交前检查是否改到了其他目录 | `npm run scope -- gravity-factory` |
| 完整构建与测试 | `npm ci --ignore-scripts` → `npm run build` → `npm test` |

- 开工前读目标目录的 AGENTS.md。关卡任务只改分配的目录和明确要求新增的角色档案。不要引用其他关卡的代码、直接写存档或手改 `output/`。
- 公共接口由维护者单独修改，交负责人审核。修改核心、引擎、打包或第一关时运行完整构建和测试，检查首领两阶段、命中去重、跨关成长、重复结算、键盘与横竖屏触控。
- 目录或公共接口变化时更新本页和协作指南。启动方式、按键及生成文件位置维护在 [README](README.md)。
