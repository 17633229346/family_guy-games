# 倒悬街区

第一关由公共选人页面启动，在独立沙箱运行，保留原来的 Canvas 和 `?practice=boss`、`?practice=2` 至 `?practice=6`。本关的 `build.mjs` 负责拼接脚本和转换图片，公共构建脚本负责选关及发布。新关卡请使用 [关卡协作指南](../../docs/关卡协作.md) 中的模板。

| 文件 | 职责 |
| --- | --- |
| src/index.html | 画布、横竖屏和资源初始化 |
| src/battle.js、src/enemies.js、src/boss.js | 战斗、敌人数值、首领 |
| src/hud.js、src/scene.js、src/sound.js | 界面、绘制和音效。输入和角色动作见 ../../engines/side-scroller/ |
| art/ | 图片及声音素材 |

在 games/lengmian-junman 运行 `npm run preview -- upside-down-street`，打开游戏目录下的 `output/preview/upside-down-street.html` 即可单独试玩。需要 Node.js 20+ 和 cwebp。检查与其他关卡的衔接时，运行 `npm run build` 和 `npm test`。
