# family_guy-games

[项目地图与开发分工](AGENTS.md)

一起开发 B 站 Toy 小游戏。每款游戏独立安装依赖、构建、测试和发布。

| 游戏 | 目录 | 发布包 | 封面 |
| --- | --- | --- | --- |
| 冷面俊男历险记 · 倒悬街区 | [lengmian-junman](games/lengmian-junman/) | `output/release/junman.zip` | `poster.jpg` |
| 乱吃东西的下场 | [bite-five](games/bite-five/) | `bite-five.zip` | `poster.png` |

## 在本地运行

准备 Node.js 20 或以上版本、npm 和 `zip`，冷面俊男还需要 `cwebp`。自动测试使用本机的 Google Chrome。

在仓库根目录运行以下命令。开发冷面俊男时将第一行改为 `cd games/lengmian-junman`，最后一行改用 `--directory output/web`。

```sh
cd games/bite-five
npm ci
npm run build
npm test
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

访问 [本地试玩](http://127.0.0.1:8765/)。上传 Toy 时只选该游戏的 ZIP 或网页目录（冷面俊男用 `output/web/`，乱吃东西的下场用 `dist/`），两款游戏使用不同的 Toy 作品。原有冷面俊男分支请先同步最新 `main`，留意源码已迁到 `games/lengmian-junman/levels/upside-down-street/src/`。

## 协作与合入

从最新的 `main` 创建分支，开发完成后向 `main` 提交 Pull Request（PR）。请在描述中写清改动和验证方式，涉及画面或手感时附上截图或试玩说明。

- **Game tests and Toy** 检查合入规则、构建、玩法、手机触控和发布包。只改一款游戏时仅运行该游戏的构建和测试。公共文件变更时检查全部游戏。失败时点开 Details 查看日志，修好后推送到原分支。
- **Review gate** 在测试通过后请求 Codex 审查。仓库内最多 4 个已有文件的小改动可自动合入，限 README、部分文档、封面和图标。冷面俊男所有关卡、角色和核心改动都需要负责人确认。
- 新增、删除、改名、角色、战斗、关卡、依赖、测试、工作流和外部 fork 等变更需要项目负责人 `17633229346` 确认。AI 没有返回明确通过结果时，也请负责人复核。
- 负责人可在他人的 PR 选择 Approve。也可以在核对内容后，将机器人给出的 `/approve 完整提交哈希` 单独发为一条新评论，适用于自己的 PR。推送新提交后要重新确认。
- 检查和审查都通过后，机器人尝试以 Squash 方式合入。若有冲突、未解决的讨论或分支落后，先处理提示，再更新分支或重新运行 Game CI。合入不会自动发布到 B 站。

## 增加游戏

新建 `games/<游戏名>/`，保留独立的 `package.json` 和锁文件。提供 `npm run build`、`npm test`、发布包和封面，并在 [qa/games.py](qa/games.py) 登记目录、包名与封面，核对包内文件规则。新项目默认需要负责人审核。
