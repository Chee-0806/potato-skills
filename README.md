# Potato Skills

**不知道该用哪个 Skill？用中文说说你卡在哪一步。**

把问题交给 **`/potato-router`**。它会结合你的项目，推荐一个适合当前阶段的技能，解释为什么选它，再给你一句可以直接发给助手的中文指令。如果已装技能都不合适，也能用普通对话继续。

当前源码包含 22 个中文技能，涵盖 Lauren Tan（土豆姐）的 AI 协作方法和[写作与审稿](#写作与审稿)。另附 Matt Pocock 开发流程和 Compound Engineering 项目经验复用的中文指南。专家原版技能需另行安装。

[下载 v1.9.1 技能包](https://github.com/Chee-0806/potato-skills/releases/download/v1.9.1/potato-skills-only-1.9.1.zip) · [安装](#安装) · [按问题找技能](#按问题找技能) · [读专家工作流](#读专家工作流)

## 测试都过了，能交付了吗？

假设你刚修完课程复制功能，已安装 Router 和 Verify，拿不准该让助手审查代码，还是再测一遍。直接告诉 Router 你的顾虑。

```text
/potato-router 我修好了课程复制，测试都过了。
我想确认用户打开副本后还能看到原来的视频。该用哪个技能？先别改代码。
```

**Router 的建议示例**

> 推荐 **`/potato-verify`**，按用户的实际操作验收。
>
> 这个项目中，提交后弹窗关闭只说明任务已入队。还要等后台完成，打开副本，核对视频有没有跟过来。

如果认同这个建议，就把它给出的开场话发给助手。

```text
/potato-verify 在隔离环境里，选一门主线为空、开放的 draft 分支里有一个视频的课程。
从主线页面发起复制，等任务完成后打开副本，确认只有一个视频，名称和原视频一致。
附上证据，没法验证的地方请标明。先别改代码。
```

这个例子改编自 Matt Pocock 的 [Course Video Manager](skills/potato-router/references/matt-course-video-manager.md#gap)。当时，测试工具替用户选好了草稿分支，真实的后台任务却读到了空主线。

## 安装

> **试用写作功能**　已发布的 v1.9.1 不含写作技能。只想审稿，可以单独复制 [`potato-writing-review/`](skills/potato-writing-review)。要用完整流程，把 [`skills/`](skills) 下的 `potato-writing/` 和五个 `potato-writing-*/` 文件夹并排放进助手的技能目录，再重新加载。需要中文推荐时一并更新 `potato-router/`。已有同名目录请先备份。

第一次试用，可以先装负责推荐的 Router 和负责验收的 Verify。[v1.9.1](https://github.com/Chee-0806/potato-skills/releases/tag/v1.9.1) 的 Router 已包含 Compound Engineering 推荐和中文指南，执行原版命令需另装插件。

1. [下载 v1.9.1 技能包](https://github.com/Chee-0806/potato-skills/releases/download/v1.9.1/potato-skills-only-1.9.1.zip)，解压后找到 `potato-router/` 和 `potato-verify/`。
2. 把这两个文件夹完整放进助手的技能目录（例如 Claude Code 的 `~/.claude/skills/`），保留 `references/`。重新加载后确认能看到这两个技能。
3. 打开自己的项目，输入 `/potato-router`，接着用中文说你做到了哪一步、还有什么拿不准。命令前缀以助手里显示的为准。

```text
/potato-router 我想重构这个项目，但不知道先动哪块。结合最近改动和测试，帮我选一个起点。
```

Router 在权限允许时会查看相关代码、README、CLAUDE.md 和近期提交。它只给建议，**不会替你安装技能或动手改项目**。无法确认安装情况时，它会标明状态未知。如果推荐的是尚未安装的专家原作，它会给出来源和使用前提。想沿用现有工具，就加一句「只从已装技能里选」。

<details>
<summary>其他安装方式（Claude Code、skills CLI、Magpie、Git）</summary>

### Claude Code 插件

```text
/plugin marketplace add Chee-0806/potato-skills
/plugin install potato-skills@potato-skills
```

### skills CLI

```bash
npx skills add Chee-0806/potato-skills
```

### Magpie

在 Library → Skills 中选择从 GitHub 安装，填入 `Chee-0806/potato-skills`，勾选需要的技能并为对应的 Agent 启用。

### 用 Git 获取后手动安装

以下示例只安装 Router 和 Verify。若已有同名技能，先保留自己的修改。

```bash
git clone https://github.com/Chee-0806/potato-skills.git
mkdir -p ~/.claude/skills
cp -R potato-skills/skills/potato-router potato-skills/skills/potato-verify ~/.claude/skills/
```

</details>

**从 v1.9.0 或 v1.8.0 升级**前先备份本地修改，沿用原安装方式，避免留下多个副本。

- **ZIP 或 Git** 版请用新版完整替换原位置的 `potato-router/`，保留新版的 `references/`。
- **Claude Code 插件**用户在终端依次运行 `claude plugin marketplace update potato-skills` 和 `claude plugin update potato-skills@potato-skills`。
- **skills CLI** 用户重新运行安装命令，选择原来的助手和安装范围，确认覆盖。

安装或升级后，重启助手并打开新会话，按[跨平台发布验收清单](bench/release-checklist.md)核对助手实际加载的版本，再用一条真实请求验证新功能。

## 按问题找技能

知道想解决什么时，可以直接调用对应命令。点开技能名就能看到具体做法、中文提示词和来源。

### 需求还没说清楚

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 不知道该从哪个技能开始 | [`/potato-router`](skills/potato-router/SKILL.md) | 项目原创 | 按需协作 |
| 只有个模糊的想法，希望助手一次问我一个问题 | [`/potato-interview`](skills/potato-interview/SKILL.md) | 方法提炼 | 按需协作 |
| 知道想要的效果，叫不出专业名称 | [`/potato-reframe`](skills/potato-reframe/SKILL.md) | 原版翻译 | 明确调用 |
| 已经写了要求，得到的总是泛泛而谈的回答 | [`/potato-sharpen`](skills/potato-sharpen/SKILL.md) | 原版翻译 | 明确调用 |
| 任务步骤多，想先听助手复述它打算怎么做 | [`/potato-restate`](skills/potato-restate/SKILL.md) | 方法提炼 | 按需协作 |

### 写作与审稿

有一段经历，想写成文章，可以这样开头。

```text
/potato-writing 我想写一篇项目复盘。有人开始用我的工具了，我高兴又有点怕。
先采访我，等我确认主线再写。写完帮我检查有没有替我加感悟。
```

如果你说“先问我，不用列提纲”，Router 会推荐写作采访。说“等我确认后写成稿并审读”，它会推荐总入口。

用总入口写新稿，助手在动笔这一轮读取起草和审稿方法。只要正文时，审稿意见不会附在文末。已有初稿想改时，先审原文，问清影响改法的疑点，再按你的回答改写、复核。

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 想一起写完并审稿，或先审再问再改 | [`/potato-writing`](skills/potato-writing/SKILL.md) | 项目原创 | 按需协作 |
| 只想聊聊经历、读者和口吻 | [`/potato-writing-interview`](skills/potato-writing-interview/SKILL.md) | 项目原创 | 按需协作 |
| 有口述和笔记，想选材料、排结构 | [`/potato-writing-outline`](skills/potato-writing-outline/SKILL.md) | 项目原创 | 按需协作 |
| 材料已确认，直接写一份新稿 | [`/potato-writing-write`](skills/potato-writing-write/SKILL.md) | 项目原创 | 按需协作 |
| 找出稿子里替我下的结论，只审不改 | [`/potato-writing-review`](skills/potato-writing-review/SKILL.md) | 项目原创 | 按需协作 |
| 按确认的分工改简历，或把内部记录改成客户手册 | [`/potato-writing-rewrite`](skills/potato-writing-rewrite/SKILL.md) | 项目原创 | 按需协作 |

五个环节都能单独用。在同一段对话里接着做，助手会沿用前面确认过的事实、可公开的原话和仍没想明白的地方。

```text
/potato-writing-review 简历写着“我主导改造，效率提升 40%”。
我只整理了工单，40% 是团队估算。帮我看哪里写过头了，先别改。
```

### 项目需要做决定

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 做了很多功能，怎么判断项目有没有进展？ | [`/potato-project-goals`](skills/potato-project-goals/SKILL.md) | 方法提炼 | 按需协作 |
| 速度和准确性总有冲突，以后优先保哪个？ | [`/potato-design-principles`](skills/potato-design-principles/SKILL.md) | 方法提炼 | 按需协作 |
| 这个新需求值得做吗？用什么证据判断？ | [`/potato-empirical-research`](skills/potato-empirical-research/SKILL.md) | 方法提炼 | 按需协作 |
| 如果目标提高一个数量级，做法会怎么变？ | [`/potato-delusional`](skills/potato-delusional/SKILL.md) | 社区扩展 | 明确调用 |

### 已经动手，想检查结果

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 同一类故障反复出现，每次都在加例外 | [`/potato-no-patch`](skills/potato-no-patch/SKILL.md) | 方法提炼 | 工程原则 |
| 方案越做越复杂，想知道哪些可以删掉 | [`/potato-simplify`](skills/potato-simplify/SKILL.md) | 方法提炼 | 工程原则 |
| 助手说做完了，我想逐项核对实际结果 | [`/potato-verify`](skills/potato-verify/SKILL.md) | 方法提炼 | 工程原则 |

### 想把重复工作交给 AI

| 我遇到的问题 | 用哪个技能 | 来源 | 调用方式 |
| --- | --- | --- | --- |
| 还没跑通过，想先用手头的工具试一次 | [`/potato-plain-first`](skills/potato-plain-first/SKILL.md) | 方法提炼 | 按需协作 |
| 准备交给 AI，但很多判断标准只在我脑子里 | [`/potato-blindspots`](skills/potato-blindspots/SKILL.md) | 方法提炼 | 按需协作 |
| 规则文档越写越长，助手还在犯同样的错 | [`/potato-no-prose`](skills/potato-no-prose/SKILL.md) | 方法提炼 | 明确调用 |
| 这次配合得很好，想把做法存成技能 | [`/potato-save-skill`](skills/potato-save-skill/SKILL.md) | 项目原创 | 按需协作 |

「明确调用」需要你在请求开头输入对应命令。「按需协作」可以由助手根据需求选用。「工程原则」也适用于日常开发，想专项检查时可以直接调用。

## 读专家工作流

### Lauren Tan（土豆姐，[@poteto](https://x.com/poteto)）

什么时候应该让 AI 先采访你？交给它独立处理之前，还得说清哪些判断？从 [Lauren 的文章](https://x.com/poteto/status/2123159537016533493) 和 [pstack](https://github.com/cursor/plugins/tree/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack) 可以看到这些做法的出处。[方法对照](bench/COMMUNITY.md) 说明了哪些内容来自原作、哪些是社区扩展或 Potato 自己的设计。

### Matt Pocock

同样是开发课程复制功能，如果你已经写好规格，要分几次交付，先用 `/to-tickets` 拆出能单独验收的任务。如果手里已经有一张可以开工的任务票，想一次只做这一张，可以从 `/implement` 开始。

| 想了解什么 | 中文解读 |
| --- | --- |
| 一句模糊的需求怎样变成能验收的代码？ | [从草稿试读链接看完整开发流程](skills/potato-router/references/matt-workflow.md) |
| 有了规格，还要不要追问？什么时候拆任务？ | [根据手头的材料选下一步](skills/potato-router/references/matt-guide.md) |
| 开头那个复制故障，为什么测试没发现？ | [从课程复制的规格、任务票追到代码和测试](skills/potato-router/references/matt-course-video-manager.md) |

三篇文章随 Router 一起提供，也可以直接在线阅读。要调用专家的原版命令，请分别查看 [Matt 的安装说明](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/README.md#installation-30-second-setup) 和 [pstack 的安装说明](https://github.com/cursor/plugins/tree/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack#install)。

### Compound Engineering · Kieran Klaassen 和 Trevin Chow

这次修好的故障，下次做新功能时怎样避免重犯？[从一次版本事故看经验怎样进入新计划](skills/potato-router/references/compound-engineering.md)，了解什么时候用 `/ce-compound` 保留判断，什么时候用 `/ce-plan` 把历史教训变成验收条件。

```text
/potato-router 我们在做新平台适配，想把以前发布踩过的坑变成这次的验收项。
项目里有 docs/solutions，允许写计划，先别实施。推荐一个入口。
```

### 项飙谈写作与经验

[项飙与刘博的访谈](https://m.huxiu.com/article/4838030.html?type=text)谈到，文字很流畅，读者却可能看不出写作者为什么要说这些话。举个写作练习的例子。作者只说过“上线时间还没定”，编辑希望突出担当，稿子就写成了“从那天起，我下定决心……”。这句决心需要问过作者。

Potato 据此设计了写作搭档。五个环节的具体做法由项目维护，项飙没有发布这套技能。[看方法来源](bench/COMMUNITY.md#写作与署名) · [看写作场景用例](bench/tasks/potato-writing.json)

## 验证与反馈

想知道推荐是否靠谱，可以看 [Router 的对照场景](bench/tasks/potato-router.json) 和 [版本验证记录](bench/VALIDATION.md)。如果推荐不合适，欢迎[告诉我们](https://github.com/Chee-0806/potato-skills/issues/new/choose)你当时怎么问、手里有什么材料、为什么用不上那条建议。请先去掉敏感信息。

[发布记录](https://github.com/Chee-0806/potato-skills/releases) · [评测方法](bench/README.md) · [参与贡献](CONTRIBUTING.md) · [MIT 许可证](LICENSE)
