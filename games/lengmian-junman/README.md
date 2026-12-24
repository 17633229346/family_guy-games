# 冷面俊男历险记 Demo试玩

横版闯关游戏。开局可在冷面俊男、翘不惹、萧承煦、麦给中选一人。第一关「倒悬街区」要穿过四个街区，挑战拥有两条血条的「抖动的凶鸡」。通关后进入第二关「胡萝卜营救」。

## 本地试玩

使用 Node.js 20 或更高版本，构建时需要命令行工具 `cwebp` 和 `zip`。

```sh
npm ci
npm run build
```

用浏览器打开生成的 `倒悬街区-离线试玩.html` 即可试玩。也可以在项目根目录运行 `python3 -m http.server 8765 --bind 127.0.0.1 --directory dist`，然后[从头闯关](http://127.0.0.1:8765/)或[直接挑战凶鸡](http://127.0.0.1:8765/?practice=boss)。

## 测试与发布

构建后运行 `npm test`。测试使用本机安装的 Google Chrome，覆盖战斗机制、整关通关和移动端触控。

B 站 Toy 上传使用 `junman.zip` 或 `dist/`，封面和图标分别为 `poster.jpg` 和 `icon.png`。离线试玩文件仅供本地使用。
