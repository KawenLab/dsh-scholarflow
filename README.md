# ScholarFlow for DSH

在 DeepSeek Harness Web 的右侧栏订阅期刊、速读单篇文献，并在 ReviewLab 中对照多篇论文的证据。

ScholarFlow brings RSS and Atom reading lists, temporary paper chats and scoped comparisons into the DSH Web sidebar. It uses the host's default model when you request an answer.

## 安装

已在 DSH Web `0.2.2-rc.5` 和 `0.4.0-rc.2` 验证安装、侧栏加载和订阅刷新。已配置 DSH Web 的用户可直接从 GitHub Release 安装，随后重启对应实例。

```sh
dsh plugin --profile web add https://github.com/KawenLab/dsh-scholarflow/releases/download/v0.1.0/dsh-scholarflow-0.1.0.tgz
```

也可以[下载安装包](https://github.com/KawenLab/dsh-scholarflow/releases/download/v0.1.0/dsh-scholarflow-0.1.0.tgz)，在文件所在目录运行以下命令。

```sh
dsh plugin --profile web add ./dsh-scholarflow-0.1.0.tgz
dsh --profile web
```

首次试用也可创建独立配置。下方第一行仅在 `scholarflow` 配置尚未创建时运行，重复执行会重置同名配置。

```sh
dsh --profile scholarflow --from-default-profile web --dump-config
dsh plugin --profile scholarflow add ./dsh-scholarflow-0.1.0.tgz
dsh --profile scholarflow
```

打开右侧栏，在「开始」中选择 **ScholarFlow**。保持相同的浏览器、地址和端口即可继续使用本地专题。插件发布包包含预构建的客户端和宿主代码，安装时无需另外安装 Python 或其他文献插件。

## 第一次使用

1. 在「订阅」勾选期刊或栏目，输入以逗号分隔的优先词和排除词。可添加公开 HTTPS RSS、Atom 或从本地 OPML 合并来源。
2. 点击「更新简报」。系统按来源抓取最近条目，用 DOI 或链接归并，按优先词、来源反馈和日期排序。点「忽略」后可以在「全部候选」撤销。「感兴趣」会提高该来源的排序权重。
3. 打开「AI 导读」，点击「生成中文导读」请求模型阅读排序靠前的至多五篇。单击「问这篇」打开临时小窗，核对实际提供的原文材料。点击论文标题打开来源链接。
4. 选择或新建专题，点击「收录到专题」并确认。也可保存某条回答为摘录。关闭小窗清空临时对话。
5. 在 ReviewLab 中勾选需要比较的论文。点击「比较证据与分歧」或输入自己的问题。每轮保留来源清单。切换范围时仅续用当前选篇组合的最近两轮。

## 用公开论文试读

展开简报底部的「公开论文示例」，将两篇论文分别收录到同一专题，提问「SciBERT 在 ChemProt 的 micro-F1 是否始终高于 BioBERT？」。核对 [Beltagy 等的表 2](https://aclanthology.org/D19-1371.pdf#page=4) 与 [Gu 等的表 6](https://arxiv.org/pdf/2007.15779v6#page=14)。两组排名相反。选中其中一篇再问，检查回答是否仅使用当前范围内的材料。

## 数据与运行条件

- 本版使用订阅标题、最多 1,800 字符的订阅摘录和两篇示例的原表摘录。全文、插图与附件可通过原文链接查阅。模型回答中的 `[P1]` 等序号对应本次输入，科学判断需要回查原文。
- 单次支持 1–12 篇，每个专题保留最近 30 轮对话。主题选择和日常筛选在本地完成。模型请求使用 DSH 默认配置，可能产生相应服务费用。未配置模型时仍可订阅、筛选和收录。
- 最多订阅 12 个来源，每源保留最近一次成功返回的前 60 条，单次响应上限 3 MiB。只接受标准 HTTPS 端口的公开域名，宿主需要能解析 IPv4 地址。OPML 上限 500 KB。来源失败时提示并沿用已有缓存。
- 自动更新默认关闭。开启后，在本地时间 09:00 之后面板运行时每日检查一次，错过时在打开面板后检查。当日已有手动刷新则跳过自动刷新。失败时可手动重试。
- 订阅、反馈、专题、摘录和专题对话保存于当前浏览器站点的 `localStorage`，同一站点的其他脚本也能访问。清除站点数据会丢失本地记录。建议使用专用浏览器配置及公开文献试用。
- 宿主只在刷新时请求订阅地址，在用户点选 AI 功能时发送问题、选定材料及相关最近对话给 DSH 配置的模型。订阅地址请使用公开链接。

## 卸载与开发

退出对应的 DSH 实例后运行 `dsh plugin --profile scholarflow remove dsh-scholarflow`，将配置名换成实际安装时使用的名称。浏览器中的本地数据可通过站点存储管理。

在源码目录中运行 `npm test` 执行离线测试，运行 `npm pack --ignore-scripts` 构建安装包。源码安装可使用 `dsh plugin --profile web add link:"$PWD"`。当前目标平台为 DSH Web。
