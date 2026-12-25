# 关卡作者和 AI

先读[关卡协作指南](../docs/关卡协作.md)。命令在 games/lengmian-junman 执行。

- 开工前按[Git 提交规划](../docs/关卡协作.md#git-提交规划)核对当前分支、工作区和暂存区。新任务使用独立分支，已有任务接着做。试玩请求默认停在本地预览。按作者授权范围提交、推送或创建 PR。
- 只编辑获分配的 levels/<id>/，作者明确要求时可新建 characters/<新代号>/。保留他人修改，不改其他关卡、公共核心、平台、引擎、工作流、依赖和发布状态。接口不足时说明需要的公共能力。
- 新关用 npm run new -- <id>，已有目录用 npm run dev -- <id>。从短小可玩的战斗开始，围绕一种特色机制设计。保持草稿，新增敌人同步核对 maxKills。
- 玩家开局锁定。使用 level.character、level.run 和 level.player，保留专属、三主动、大招及成长。不能重选角色、直接改经验、绕过能量、访问父页面或写存档。每次攻击复用一个命中集合，空挥和无敌不提交。首领最终阶段才计击杀。
- 每次修改重新生成 `output/preview/<id>.html`，不要提交 output 目录。测试键盘、横屏和竖屏触控、暂停、重试、通关和资源。提交前执行 npm run scope -- <id>，如有新角色则追加其代号。核对 git diff 和 git status。告知预览文件、玩法、测试结果和未验证项。不要自行发布。

## 手机试玩交付

作者授权推送到本仓库的 `codex/level-<id>` 后，按[手机跨网络试玩](../docs/关卡协作.md#手机跨网络试玩)检查部署，无需创建 PR。推送前提醒作者页面公开。用同名关卡目录的代号替换 `<id>`，向作者返回可点击的链接。

- 试玩地址为 `https://family-guy-games.github.io/family_guy-games/preview/<id>/`
- 二维码为 `https://family-guy-games.github.io/family_guy-games/preview/<id>/qr.png`

检查本次 Level previews 部署摘要中有该关，访问页面确认返回成功且包含对应的 `registerLevel("<id>"`。部署失败、尚未完成或无法验证时，说明状态并附上 Actions 运行链接。不要把旧版本或第一关的 main 回退版本当作本次分支成果。
