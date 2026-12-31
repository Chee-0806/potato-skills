<a id="start"></a>

# Matt Pocock 的技能，从哪一步开始？

**Potato Skills · 专家工作流解读 02**　按手头的任务选择入口

同事发来一份规格，说“照这个做”。你需要重新问一轮需求吗？有了规格，能不能直接用 `/implement-spec`？

计划已明确，一次能做完且允许提交，用 `/implement`。跨会话又没拆票，先 `/to-tickets`。规格和任务依赖都齐了，想整组交给 Agent，才考虑 `/implement-spec`。

**安装范围**　Potato 的全局版和项目版都选了 Matt 的 15 个入口。标有「需另装」的命令不在精选清单里，使用前请看 [Matt 的安装说明](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/README.md#installation-30-second-setup)。只装 Potato 中文包时，文中的 Matt 命令都需另装。

## 选一句最像你现在的话

| 我现在的处境 | 下一步想得到什么 | 跳转 |
| --- | --- | --- |
| 想做个功能，规则还没定 | 把要人拍板的选择问清楚 | [02　澄清方向](#decide) |
| 讨论了半天，还是定不下来 | 查资料、问对人或跑原型 | [03　补齐依据](#evidence) |
| 已有结论、计划或规格 | 判断要写规格、拆票还是直接做 | [04　整理交接](#spec) |
| 已有可执行任务 | 选单次实现、整组调度或测试先行 | [05　开始实现](#build) |
| 收到反馈、遇到故障或性能变差 | 分清反馈分流与根因诊断 | [06　处理故障](#bug) |
| 想让 AI 看看代码 | 选审查、架构分析、PR 说明或复盘 | [07　检查改动](#review) |
| 会话太长，或者中途冒出另一件事 | 确定保留、清空或带走哪些内容 | [08　切换会话](#context) |

### 仍然选不准，先用 Matt 自带的导航

> `/ask-matt` 我有一份旧规格，最近又改了两条关键规则。想让同事接手开发。我该从哪里开始？只推荐下一步，说明理由。

[`/ask-matt`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/ask-matt.md) 只推荐 Matt 这套技能中的入口，不会替你调用下一条命令，也不检查本机是否装齐。第一次在仓库里用工程流程，先看 [`/setup-matt-pocock-skills`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/setup-matt-pocock-skills/SKILL.md)，确认任务系统、标签和文档位置。

**使用说明**　开场话由 Potato 编写，沿用[上一篇](matt-workflow.md)的虚构试读场景。请把示例中的票号和分支换成自己的。命令前缀以宿主为准。

---

<a id="decide"></a>

## 02　有了想法，哪些选择还没定？

有些功能要做一个月，规则却能在今天谈清。选择追问方式时，先估计讨论本身需要几次会话。

### 没有项目目录，想请人挑战一下想法

用 [`/grill-me`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/grill-me/SKILL.md)。你带来一个想法，Agent 会拆开彼此依赖的选择，分轮追问。结果留在对话里，适合还在评估方向时用。

> `/grill-me` 我想让作者发链接给同事看草稿。先帮我分清“一起改稿”和“确认某一版”各自需要我决定什么。

### 已经在仓库里，想把一个功能讲清楚

用 [`/grill-with-docs`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/grill-with-docs.md)。它把追问和项目术语整理放在一起。明确的术语会记进术语表，少数难撤回、有真实取舍、缺少背景就难以理解的决定，适合写成架构决策记录。这个入口可能会写项目文档。

> `/grill-with-docs` 结合现有文章版本功能，和我确认试读链接应该指向哪一版。可以整理术语。谈清后停下来，不开始实现。

### 规则彼此牵连，一次连问题都列不完

用 [`/wayfinder`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/wayfinder.md)（需另装）。例如要把个人写作工具改成多人协作系统，发布权限、版本归属、旧内容迁移互相影响。把待定事项记录在任务系统中，逐个决定。

> `/wayfinder` 我们要支持多人编辑。先梳理哪些决定会影响后续选择，从最先需要拍板的一项开始。当前只做规划。

**如果只剩一个词没说清**　比如“版本”有时指自动保存记录，有时指作者主动送出的稿件，直接用 [`/domain-modeling`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/domain-modeling/SKILL.md)。

关键决定已齐，去 [04　整理交接](#spec)。知道要问什么、自己答不了，去 [03　补齐依据](#evidence)。

[↑ 返回场景索引](#start)

---

<a id="evidence"></a>

## 03　继续问我，我也答不上来

“旧链接现在指向哪一稿”可以查代码。“是否允许撤回送审稿”得问编辑部。

| 卡住的问题 | 先做什么 |
| --- | --- |
| 现在的链接究竟读取哪个版本？ | 让 Agent 查当前代码、测试或运行结果 |
| 上游接口是否承诺保留旧版本？ | [`/research`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/research/SKILL.md)（需另装）查一手材料 |
| 编辑部允许撤回已经送审的版本吗？ | [`/to-questionnaire`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/to-questionnaire/SKILL.md)（需另装）整理给负责人确认的问题 |
| 两种按钮排法，哪种更不容易发错版本？ | [`/prototype`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/prototype/SKILL.md)（需另装）做一次性原型 |

### 查资料、问同事和跑原型

**查资料**　Matt 的研究技能会委派调查，并把带出处的结论写成项目里的 Markdown。只想读一段现有代码时，直接提问就够了。

> `/research` 查我们当前使用的存储服务和版本配置。哪些条件下历史版本会消失？请把文档承诺和本项目现状分开，留下出处。

**问同事**　告诉 Agent 问卷要交给谁、需要对方决定什么。先拟好问题，拿到答复后再继续设计。

> `/to-questionnaire` 要问编辑负责人，重发修订稿后旧链接是否保留。请给出两个具体情形让对方判断，先给我看草稿。

**跑原型**　先说清楚要观察的动作。原型能让人试用，做出来本身还不能证明哪种交互更好。

> `/prototype` 在独立目录里用假数据做两种版本选择界面。我要让同事试着找回周一发过的稿件，观察他能否选对。不要接生产系统。

**带回主线**　结果改变了需求，回到 [02　澄清方向](#decide)。已能决定，去 [04　整理交接](#spec)。如果唯一问题是没听懂上一段回答，用 [`/wait-what`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/wait-what/SKILL.md)（需另装）请 Agent 换种说法。

[↑ 返回场景索引](#start)

---

<a id="spec"></a>

## 04　已经谈妥了，还要再写一份规格吗？

**设想接手的人看不到这段聊天。他只看你给的材料，能说清哪些行为不能变吗？** 如果这次就能做完，并且决定都在眼前，沿用这段对话即可。

### 情形 A　刚谈妥，改动很小

只需在复制按钮旁显示版本时间，格式和时区都已经确定。直接用 [`/implement`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/implement.md)。说明计划在当前会话里，免得执行者去找不存在的规格文件。它会提交改动，先检查当前分支。

> `/implement` 计划就在上面的对话里。只在复制按钮旁显示我们确认的版本时间，沿用约定的格式。别改链接行为。

### 情形 B　结论散在对话里，工作要分几次做

用 [`/to-spec`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/to-spec.md) 把用户问题、行为决定、范围和测试入口放到一起。它会确认从哪里验证行为，随后把规格写入配置好的任务系统。如果“重发后能否打开旧稿”还没定，先回 [02](#decide) 解决这项取舍。

> `/to-spec` 把刚才确定的试读规则整理成规格。请保留“重发后旧链接仍有效”，并和我确认从哪里验证这一条。

### 情形 C　已有完整规格，工作仍要分几次做

用 [`/to-tickets`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/to-tickets.md) 把规格拆成可以逐个验证的任务票。确认票的大小、哪些票互相阻塞，确认后再发布。它也能直接读充分的计划或当前对话。跨多张票都要遵守的约束，值得在共同规格中保留。

> `/to-tickets` 依据规格 #120 拆任务。每张写出能独立演示的结果、验收条件和必须先完成的票。先给我看依赖关系。

**容易选错**　只有规格，还没有关联任务时，直接调用 `/implement-spec` 会缺少安排先后顺序的依据。已经有票，翻到 [05　开始实现](#build)。

[↑ 返回场景索引](#start)

---

<a id="build"></a>

## 05　手里已经有票，先用哪条命令？

**先看前置任务，再看谁负责安排工作。** 假设试读功能有一份规格 #120，下面有三张票。

| 任务票 | 必须先做完 | 当前状态 |
| --- | --- | --- |
| #121　发出第一版，编辑后旧链接仍指向原稿 | 无 | 已完成 |
| #122　重发修订版，两个链接各自保持版本 | #121 | 可开工 |
| #123　从历史记录找回旧链接 | #121 | 可开工 |

在这个例子里，第一张票已保存发送记录。找回旧链接并不依赖重新发送，所以 #123 不必等 #122。若真实项目的记录要由 #122 才能生成，先修正依赖关系再开工。

### 我要自己控制每次的范围

选 [`/implement`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/implement/SKILL.md)。在目标分支上每次只处理一张就绪票，完成后再看下一张。它会做测试、提交到当前分支，并审查这次会话的改动。

> `/implement` 本轮只做 #122。请连同父规格 #120 一起读，验收时同时打开新旧两个链接。

### 让 Agent 按依赖调度整组工作

选 [`/implement-spec`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/implement-spec.md)。需要规格、已关联的任务和正确的依赖，以及能运行后台子代理、管理独立 Git 工作区的环境。若项目通过 PR 关闭工单，或用户要求开 PR，首次合并后还会创建草稿 PR。每张就绪票分开做，合到集成分支后再整体审查。依赖写漏时，原本应该等待的工作可能同时开工。

> `/implement-spec` 按规格 #120 和关联任务实施。#121 已完成，请核对依赖，安排余下的工作并在集成分支上统一审查。

**要按行为逐步开发？** 用 [`/tdd`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/tdd/SKILL.md)。每轮先写一个失败测试，再写最少的实现让它通过。若只要测试，用普通对话要求看到预期失败后停下。若只是想知道当前哪张票能做，直接让 Agent 读票列依赖即可，无需启动实现。

[↑ 返回场景索引](#start)

---

<a id="bug"></a>

## 06　同样一句“链接错了”，三种入口

### 收到外部反馈，事实还不清楚

反馈里只有“昨天发的打不开”。可能是链接失效，也可能是访问者换了账号。用 [`/triage`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/triage.md)（需另装）查看原始报告，核对现状，判断应补信息、交给人还是交给 Agent。它依赖已配置的任务系统和标签。

> `/triage` 看一下外部反馈 #204。先判断缺什么复现条件，给我建议和理由。暂不改标签，也不要回复报告人。

自己通过 `/to-tickets` 生成的任务已经过拆分和确认，通常可以跳过这次分流。

### 症状具体，允许定位并修复

“同一账号、同一篇文章，第二次发送后，第一条链接偶尔显示新标题。”用 [`/diagnosing-bugs`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/diagnosing-bugs.md)。先建立能区分成功和失败的复现方法，缩小范围，再检验原因。原版可能添加调试代码，后续还会修复、回归验证并清理调试痕迹。

> `/diagnosing-bugs` 在隔离分支里用测试数据复现重发后旧链接串版的问题。先证明能复现，再定位原因、修复并验证旧链接。复现不了就说明还缺哪些条件。

**如果这轮只读**，直接用普通对话，避免启动包含写入的流程。

> 只读检查旧链接和新链接分别怎样找到文章版本。列出代码依据、还没验证的假设和建议的复现步骤，不要改文件或提交。

### 已有明确的修复票

根因已确认，票里还写明了验收条件和前置任务。要完成整张票，走 [`/implement`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/implement.md)。若根因仍是一句猜测，先验证假设。

**换成性能问题也一样。** “同一批数据的预览从 200 毫秒变成 2 秒”有前后基线，可以诊断。只问“整个项目哪里最慢”，先确定具体操作和测量范围，别把猜测当成回退证据。

[↑ 返回场景索引](#start)

---

<a id="review"></a>

## 07　“帮我看看代码”，到底要看什么？

审查一个分支和找出整个仓库最值得重构的模块，需要的材料不同。

| 要看的对象 | 入口 | 应该拿到的结果 |
| --- | --- | --- |
| 某次提交以来的改动 | [`/code-review`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/code-review.md) | 分开报告工程规范与需求符合性 |
| 整个仓库，尚不清楚从哪里改 | [`/improve-codebase-architecture`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/improve-codebase-architecture.md) | 临时目录中的 HTML 报告，列出候选位置和理由 |
| 已锁定的一个模块 | [`/codebase-design`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/codebase-design.md) | 讨论接口暴露什么、隐藏什么、从哪里测试 |
| 已审查的改动，需要写合并请求正文 | [`/pr`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/pr.md)（需另装）| 变更摘要、前后证据、回退风险 |
| 刚完成、仍保留上下文的一次开发过程 | [`/retro`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/retro.md)（需另装）| 下次能减少同类失误的环境改进建议 |

### 旧链接的要求漏了，怎么审查和复盘

> `/code-review` 对照 main 的共同祖先和规格 #120 审查本分支。特别检查是否遗漏“旧链接仍有效”。只列发现，不修改。

审查时要给出比较基准和原始规格。没有规格时，规范审查仍能继续，需求是否满足则缺少依据。若已经看到具体故障，想知道为何发生，转到 [06　处理故障](#bug)。

> `/retro` 回看本次会话。我们讨论过旧链接，但它怎么从任务票和测试里消失了？引用当时的记录，建议下次从哪里防止遗漏。

复盘要用到当时的讨论记录。只看代码，很难知道旧链接的要求在哪一步丢了。

**容易混淆**　Matt 的 `/code-review` 与有些宿主的同名审查命令用途不同。调用前看说明里是否明确分别核对 Standards 和 Spec。

[↑ 返回场景索引](#start)

---

<a id="context"></a>

## 08　做到一半，要不要开新会话？

如果“重发后旧链接仍有效”只在对话里出现，换会话前先把这条约束写进规格或任务票。

### 到了阶段交界处，按顺序判断

| 遇到的情况 | 选择 |
| --- | --- |
| 下一步需要刚才的原话，或窗口足够完成下一步 | 留在原会话。追问、写规格和拆票通常连着做 |
| 新任务完全用不到旧内容 | 清空上下文。逐票实现时先检查新票和父规格能否独立说明要求 |
| 要换工具、换目录、交给同事，或中途分出一条支线 | 用 [`/handoff`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/handoff/SKILL.md) 写一份可带走的交接说明 |
| 任务边界清楚，可以独立完成并带回结果 | 宿主支持时，可交给子代理，保留原讨论 |
| 仍需部分旧信息，当前窗口又放不下后续工作 | 到阶段边界再压缩，明确下一段工作必须保留什么 |

以上顺序来自 Matt 的[会话切换说明](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/ask-matt/PHASE-BOUNDARIES.md)。清空和压缩属于宿主功能，命令名称可能不同。

### 例子　你想查一个新问题，但不想丢掉主线

拆票时突然发现，旧文章从未保存过历史版本。你想单独调查影响范围，手头这轮仍要完成新文章的试读规格。

> `/handoff` 给另一个会话写交接说明，只调查旧文章缺少版本记录的范围。引用现有规格和已知证据，标清未知项。原会话继续拆新文章的任务。

交接文件默认写入系统临时目录。长期要保留的结论应回到项目的正式记录中。若缺失的事实直接决定当前规格是否成立，就先等结果，别把未决问题写成既定承诺。

[上一篇 · 完整流程](matt-workflow.md) · [下一篇 · 课程复制案例](matt-course-video-manager.md)

**版本与来源**　本文依据 Matt Pocock [插件清单 1.3.2](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/.claude-plugin/plugin.json) 和 [`/ask-matt` 上游路线](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/ask-matt/SKILL.md) 所在的 2026-12-28 快照。中文场景、票号和示例均为 Potato 独立编写，未在真实仓库执行。

[↑ 返回场景索引](#start)
