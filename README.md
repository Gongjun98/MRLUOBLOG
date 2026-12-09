# wx-blog · 六栋301 · 为岁月留痕

从微信群「六栋301」聊天记录恢复材料整理而成的 MkDocs 站点仓库，供 Read the Docs（或任何 MkDocs 环境）构建。

**当前状态：草稿 v1，未发布（publish gate 未解除）。**

## 目录结构

| 路径 | 说明 |
|---|---|
| mkdocs.yml | 站点配置（material 主题、中文、strict、exclude_docs） |
| docs/index.md | 首页：简介 + 知情同意门槛 + 章节概览 |
| docs/blog/6dong301-v1.md | 草稿 v1 全文（原文逐字；仅去掉 Jekyll front matter、日期折入元信息行、补一条已核实的整理者注） |
| docs/appendix/svrid-records.md | 结构化记录附录（时间 / 发送者 / 内容） |
| docs/appendix/images-staged.md | 待审图片清单 |
| docs/assets/staged/ | 217 张通过魔数校验的恢复图片（未嵌入任何页面；构建时排除） |
| docs/private/ | 会员证照片（私密；构建时排除；永不发布） |
| scripts/publish.mjs | 推送脚本（需本地 scripts/publish.config.json，仓库中不存在该文件） |
| scripts/publish.config.example.json | 推送配置样例（复制后填写） |
| .readthedocs.yaml | Read the Docs v2 构建配置（ubuntu-24.04 / Python 3.12 / requirements.txt） |

## 发布门槛（publish gate）

草稿开头的「编辑说明」即为发布门槛：恢复文本**没有时间戳、没有顺序、没有发送者标注**。公开前必须：征得成员本人同意，或对人名、地名做匿名化处理。该决定属于操作者本人，仓库不做任何自动匿名化。

## 本地预览

```
python -m pip install -r requirements.txt
python -m mkdocs serve
```

然后打开 http://127.0.0.1:8000 。本地构建产物 site/ 已被 .gitignore 忽略，不会入库。

## 推送到 GitHub（由操作者执行）

1. 复制 `scripts/publish.config.example.json` 为 `scripts/publish.config.json`（已被 .gitignore 忽略），填入 remote_url 与 branch；
2. 仓库根目录运行 `node scripts/publish.mjs`——脚本会设置 HTTP_PROXY/HTTPS_PROXY=http://127.0.0.1:59060（本机直连 github.com 不可达）并执行 git remote add origin + git push；
3. 若不创建该配置文件，脚本会拒绝运行并打印等价的手动步骤。

## Read the Docs 导入

1. 在 readthedocs.org 登录（需 GitHub 连接；本机访问走代理）；
2. Add Project → 导入本 GitHub 仓库（`.readthedocs.yaml` 已就位，无需修改构建配置）；
3. 建议在 Project settings 中保持项目私有，直到发布门槛解除。

## 隐私与安全

- `docs/private/`（会员证照片）与 `docs/assets/staged/`（待审图片）通过 mkdocs.yml 的 `exclude_docs` 排除，不会出现在构建产物 site/ 中；
- 在成员同意之前，请保持 GitHub 仓库与 Read the Docs 项目均为私有。
