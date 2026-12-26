# 共享角色库

每个目录对应一位角色，目录名就是稳定代号。运行 `npm run character` 查看完整名单，无需维护公共登记表。

| 初始角色 | 代号 | 专属能力 | 参考图 |
| --- | --- | --- | --- |
| [冷面俊男](lengmian-junman/README.md) | `lengmian-junman` | 回牙 | [原图](lengmian-junman/reference.png) |
| [翘不惹](qiao-bu-re/README.md) | `qiao-bu-re` | 花愈 | [原图](qiao-bu-re/reference.png) |
| [萧承煦](xiao-cheng-xu/README.md) | `xiao-cheng-xu` | 蓄压 | [原图](xiao-cheng-xu/reference.png) |
| [麦给](maigei/README.md) | `maigei` | 剑心 | [原图](maigei/reference.png) |

前三张原图均为 1536 × 1024。共同画风为暖米色纸纹、粗黑手绘轮廓、复古印刷颗粒和夸张的漫画表情。四个人都戴眼镜，注意区分镜框、发型和服装。各档案的左右均按看图者视角描述。

## 新增与复用

- **复用角色**。阅读该目录的 README 和参考图，选取最容易辨认的特征。画风、动作、服装变化和本关能力写在自己的关卡目录。
- **新增角色**。在游戏根目录执行 `npm run character -- mirror-keeper 守镜人`，填写生成的档案。可以先写文字，之后再补同目录的 `reference.png`。其他作者可以直接引用这个代号。
- **组合角色**。例如守镜人创建后，在本关 level.json 中写 `"characters": ["qiao-bu-re", "mirror-keeper"]`。没有角色的关卡可以用空数组。

角色库供作者和 AI 查阅。预览和构建会检查引用的档案是否存在。原图不会自动打包，需要在游戏里展示的立绘、精灵或模型由各关按自己的风格制作，放进该关的资源目录。正式版开局锁定玩家。新增档案可以作为 NPC 或剧情角色使用。可玩角色需由维护者接入公共名单、技能和各关表现，并验证三种操作场景。

四名可玩角色各自的 `skills.json` 与 `character.json` 同目录，由构建器随档案注入沙箱。拳脚角色共享 [fist.json](fist.json)，三种玩法的原数值分开保存。仅供展示的角色无需技能文件。详见[公共战斗设计](../docs/战斗设计.md)。
