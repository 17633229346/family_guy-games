# 冷面俊男历险记 Demo试玩

[项目文件树](#项目文件树) · [本地试玩](#本地试玩) · [参与制作新关卡](#参与制作新关卡) · [开发规则](AGENTS.md)

开局选择冷面俊男、翘不惹、萧承煦或麦给，本轮中途不能换人。击败敌人升级，通关选择强化。第一关「倒悬街区」包含四个街区和两条血的凶鸡。第二关「胡萝卜营救」要投喂兔子并击败兔老大。

角色可以跨关复用，也可以自行新增。查看[角色库与原图](characters/README.md)。

[Git 提交规划](docs/关卡协作.md#git-提交规划) · [游戏设计](docs/游戏设计.md) · [战斗设计](docs/战斗设计.md) · [成长与强化](docs/成长与强化设计.md) · [海克斯试抽](playground/海克斯试抽.html)

## 项目文件树

做关卡从 `levels/` 开始，找角色原图看 `characters/`，直接试玩看 `output/`。下图列出主要文件，`output/` 下的内容由命令生成，刚下载仓库时可能看不到。

```text
lengmian-junman/
├── levels/                         # 每位作者在自己的关卡目录里开发
│   ├── AGENTS.md                   # 关卡开发规则
│   ├── upside-down-street/         # 第一关「倒悬街区」
│   └── carrot-rescue/              # 第二关「胡萝卜营救」
│       ├── level.json              # 关卡名称、顺序和发布状态
│       ├── src/                    # 地图、敌人、首领和画面
│       ├── art/                    # 图片和音效
│       └── build.mjs               # 第一关专用打包脚本
├── characters/                     # 共享角色设定、原图和配置
│   ├── lengmian-junman/            # 冷面俊男
│   ├── qiao-bu-re/                 # 翘不惹
│   ├── xiao-cheng-xu/              # 萧承煦
│   └── maigei/                     # 麦给
├── core/                           # 各关共用的游戏规则
│   ├── adventure.js                # 经验、升级和强化
│   ├── combat.js                   # 命中、能量和技能冷却
│   └── session.js                  # 传入本关状态、报告结果
├── engines/side-scroller/          # 横版操作和角色动作
├── platform/                       # 选人、存档、切关和结算
│   ├── template/                   # 创建新关卡时复制的模板
│   ├── levels.mjs                  # 发现关卡、生成预览
│   └── output.mjs                  # 统一定义生成文件的位置
├── docs/                           # 游戏设计、协作和 Git 提交指南
├── playground/                     # 独立实验原型，如海克斯试抽
├── qa/                             # 自动化测试脚本
├── output/                         # 自动生成，无需手改或提交
│   ├── preview/                    # 单关调试，每关一个 HTML
│   ├── offline/                    # 完整游戏离线版
│   ├── web/                        # 网页版入口和资源
│   ├── release/                    # B 站 Toy 上传包 junman.zip
│   └── qa/                         # 测试截图
├── build.mjs                       # 打包完整游戏
├── package.json                    # 开发命令和依赖
├── AGENTS.md                       # 项目架构与开发规则
└── README.md                       # 本文档
```

新关卡与 `upside-down-street/` 并列。创建命令会从模板生成 `level.json` 和 `game.js`，无需复制第一关的目录结构。

## 参与制作新关卡

先看[关卡协作指南](docs/关卡协作.md)，内含可复制给 AI 的提示词。用 `npm run new -- 你的英文代号` 创建独立关卡并生成试玩文件。

## 本地试玩

在 `games/lengmian-junman/` 下找到对应文件，用 Chrome 打开即可。

| 想怎么玩 | 打开哪个文件 |
| --- | --- |
| 开始或继续正式冒险 | `output/offline/冷面俊男历险记-离线版.html` |
| 单独调试第一关，自选等级、能量、无敌和无限能量 | `output/preview/upside-down-street.html` |

单关调试不会覆盖正式存档。每关都有自己的预览文件。

### 文件还没生成或刚改过代码

从仓库根目录执行 `cd games/lengmian-junman`。需要 Node.js 20+、npm 和 `cwebp`，完整构建还需要 `zip`。首次安装依赖用 `npm ci --ignore-scripts`。

| 用途 | 生成命令 | macOS 打开命令 |
| --- | --- | --- |
| 正式冒险 | `npm run build` | `open output/offline/冷面俊男历险记-离线版.html` |
| 第一关调试 | `npm run dev -- upside-down-street` | `open output/preview/upside-down-street.html` |

修改源码后重新生成，再刷新已打开的页面。

要测试网页版，请先构建，再运行 `python3 -m http.server 8765 --bind 127.0.0.1 --directory output/web`。随后可[进入游戏](http://127.0.0.1:8765/)或[直接挑战凶鸡](http://127.0.0.1:8765/?practice=boss)。直接双击 `output/web/index.html` 会导致浏览器拦截本地图片。

### 第一关的键盘操作

| 按键 | 操作 |
| --- | --- |
| A / D 或 ← / → | 左右移动 |
| 空格、W 或 ↑ | 跳跃，空中再按一次可二段跳 |
| J | 普攻，按住连击 |
| U / I / O | 飞跃冲击拳 / 按住蓄力、松开飞踢 / 顺身攻击。麦给为连刺 / 拔刀斩 / 一闪，详见[剑术](characters/maigei/README.md) |
| F | 冷面俊男回牙反击，麦给发怒后牛仔捆绑 |
| K | 100 能量释放动漫力场，麦给释放「侬撒宁啊！」 |
| Esc 或 P | 暂停、继续 |
| M | 切换静音 |

## 构建产物

以下路径相对于游戏目录。生成文件都在 `output/` 中，Git 会忽略整个目录。

| 命令 | 生成或更新 |
| --- | --- |
| `npm run new -- gravity-factory` | 创建关卡源码及 `output/preview/gravity-factory.html` |
| `npm run dev -- gravity-factory` | 只更新该关预览，不覆盖其他关卡 |
| `npm run build` | 网页版 `output/web/`、完整离线版 `output/offline/冷面俊男历险记-离线版.html` 和 `output/release/junman.zip` |
| `npm test` | 检查构建结果，截图写入 `output/qa/` |

完整版包含第一关和所有已发布关卡，当前还有第二关「胡萝卜营救」。新版离线文件首次启动时会尝试复制原游戏目录下旧版的有效存档，已有新存档优先。请使用同一浏览器和用户配置，保持项目位置不变。浏览器若隔离不同本地文件的存储，可能无法自动迁移。

## 测试与发布

构建后运行 `npm test`。测试使用本机安装的 Google Chrome，覆盖战斗机制、整关通关和移动端触控。

B 站 Toy 上传使用 `output/release/junman.zip` 或 `output/web/`，封面和图标分别为 `poster.jpg` 和 `icon.png`。离线试玩文件仅供本地使用。
