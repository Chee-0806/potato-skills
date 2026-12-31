# Matt Pocock 怎样让 AI 把需求做对

**Potato Skills · 专家工作流解读 01**　从一次追问，到一次可以复查的交付

周一，你把文章草稿发给同事试读。周二，你换了标题。周三，同事点开周一的链接。

**他应该看到周一的标题，还是周二的标题？**

如果他在帮你改稿，看到最新内容很方便。如果他在确认送审版本，看到后来改过的内容就麻烦了。两种实现都能通过“点击链接能打开文章”这条测试。

这就是把“加个试读链接”交给 AI 时，最容易漏掉的决定。我们跟着 Matt Pocock 的开发流程，看看这个决定怎样从一句问话，变成下一次会话读得懂、程序验得出的要求。

## 开发中有两处分岔，交付前还有一次核对

| 到了这一步 | 需要做的判断 | 接下来 |
| --- | --- | --- |
| 谈清需求 | 讨论能解决吗？ | 不确定就做小原型，带着结果回来继续谈 |
| 准备实施 | 一次会话够用吗？ | 能就直接实现。跨会话时通常先写规格、拆任务 |
| 交付之前 | 交付符合约定吗？ | 分开审查需求和代码规范，展示验证证据 |

Matt 在 [工作流总览](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/ask-matt/SKILL.md) 里把这些入口组织到了一起。先看这两处分岔，再看命令，就能理解他为什么有时直接动手，有时花时间写一份规格。

**阅读说明**　本文由 Potato Skills 独立编写，依据 Matt 的[仓库快照](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/README.md)（2026-12-28，`558baad`）。草稿试读、人物对话和任务均为教学推演。文中的命令名可点击查看上游原文。

---

## 01　先问那个会让实现改变的问题

在已有代码仓库里，Matt 用 [`/grill-with-docs`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/grill-with-docs/SKILL.md) 开始讨论。它组合了两件事。一件是 [`/grilling`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/grilling/SKILL.md)，把彼此依赖的决定分开问。另一件是 [`/domain-modeling`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/domain-modeling/SKILL.md)，把谈清楚的术语和重要设计选择留在项目里。

### 第一轮能问什么

假设系统已经保留文章的历史版本，同事也有试读权限。能从代码查清的事实，Agent 自己去查。剩下的问题由人做决定。

> **Agent**　同事是要确认某次送审的内容，还是一直跟着你看最新稿？我建议固定送审时的版本，方便双方讨论同一段文字。
>
> **作者**　固定版本。我还会继续改，但不想让他看到的内容跟着变。

这时再问“要不要让旧链接始终指向新稿”已经重复了。真正被上一个答案带出来的问题是，**同事看完旧稿后，作者怎样把修订稿再发给他？**

> **作者**　重新生成一条链接。旧链接留着，复查时还要用。

一轮可以问多个前提已经确定的问题。回答会改变下一轮该问什么。双方确认理解一致后，才进入后面的工作。

### 谈完以后，什么留在仓库里

“试读版”可以写进术语表，指生成链接时选定的文章版本。重要架构决定只有在难以撤回、后人不容易理解、确实权衡过替代方案时，才值得单独写成架构决策记录（ADR）。

“旧链接还要能用”既不是新术语，也未必需要一份架构记录。**这句话得让下一位开发者看见。** 否则，下一位开发者可能做出一个每次重发都会作废旧链接的功能。

**首次使用**　Matt 建议先运行 [`/setup-matt-pocock-skills`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/setup-matt-pocock-skills/SKILL.md)，确定任务放在哪里、如何分流、文档写到哪。尚无工作目录时，可用 [`/grill-me`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/grill-me/SKILL.md) 单独讨论，不会留下项目术语表。

---

## 02　哪些问题值得先跑一个原型

固定版本的规则已经定了。设计师又提出一个问题。编辑器里同时有“复制试读链接”和“发送修订稿”，作者会不会点错？尤其当编辑器显示的是新版，剪贴板里复制的却可能是旧版时。

这个问题靠继续追问，很容易得到一句“按钮上标清楚就好”。但按钮放在哪、时间标在哪、点击后能不能认出发的是哪一稿，得看一次实际操作。

### 原型只回答一个问题

Matt 的 [`/prototype`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/prototype/SKILL.md) 用来做可以丢弃的试验。下面是这个例子里值得试的两种界面。

| 方案 | 作者会看到什么 | 观察什么 |
| --- | --- | --- |
| A | 一个“复制链接”按钮，复制后才显示版本 | 点击前能说出会发哪一稿吗？ |
| B | 每个版本旁都有“复制此版链接” | 能否一次选对周一那一版？ |

让试用者完成同一个动作。“文章改过了，请把周一那版再发一遍。”观察他选了哪个入口，最后打开哪一版。这里没有实际试用数据，不能提前宣布哪种设计更好。

**如果团队早已有清楚的版本选择界面，这一步可以跳过。** 后文只采用上一节已经确认的送审规则，不假设原型得出了结论。

### 怎么把结果带回去

在独立目录做原型时，Matt 用 [`/handoff`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/handoff/SKILL.md) 带走待验证的问题，完成后把观察、结论和仍未确定的部分带回原会话。原型代码通常可以扔掉。若某个状态转换用几行代码表达得更准确，规格里可以保留这一小段，并说明来源。

如果讨论卡住的原因是资料不够，先用 [`/research`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/research/SKILL.md) 查一手材料。如果需要另一位同事提供信息，可用 [`/to-questionnaire`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/productivity/to-questionnaire/SKILL.md) 把要问对方的问题整理出来。

---

## 03　什么时候值得写一份规格

给原有按钮补上版本日期，双方已经明确要显示哪个时间，当前会话就能改完并验证。按 Matt 的[实现说明](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/implement.md)，这时可以直接进入 `/implement`。

如果要同时处理版本选择、历史链接和发送记录，工作就可能跨过多次会话。今天讨论过的“旧链接留着”到了明天，下一位 Agent 从哪里知道？

### 规格保存大家已经做过的决定

[`/to-spec`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/to-spec/SKILL.md) 读取当前讨论和代码库，整理用户问题、方案、用户故事、实施与测试决定，以及本次范围之外的内容。它不重新采访用户，但会和用户确认从哪个公开入口观察行为。

> **试读链接 · 规格节选（教学示例）**
>
> 作者发出稿件后仍可继续编辑。同事从旧链接打开的始终是当时选定的版本，以便双方复查同一份稿件。
>
> 作者发出新版时获得一条新链接。旧链接仍能独立打开。沿用现有访问权限。本次不做评论和版本对比。

### 从哪里看出它真的做对了

Matt 把能从外部观察行为的接口称为 *seam*。选测试入口时，既要知道能发现什么，也要知道可能漏掉什么。

| 测试入口 | 能发现 | 可能漏掉 |
| --- | --- | --- |
| 通过应用接口生成链接，再按链接读取 | 旧链接是否错误地指向最新版本 | 页面复制按钮是否拿错链接 |
| 在浏览器里选版本、复制、重新打开 | 用户实际拿到的链接能否打开正确版本 | 未走到的其他调用入口 |

这里可以和用户约定，在接口上覆盖版本规则，在浏览器上验证一次复制动作。有人重写存储结构，只要读者看到的内容没变，这条要求仍然成立。

规格写好后交到项目约定的任务系统。使用[本地文件](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/setup-matt-pocock-skills/issue-tracker-local.md)时，规格通常在 `.scratch/<功能名>/spec.md`。如果团队已有足够完整的规格，直接沿用。

---

## 04　拆到每张票都能演示一个结果

有人把试读功能拆成三张票，分别建表、写接口、做页面。前两张票都关了，编辑问“现在我能把周一那稿再发一遍吗？”仍然没人能演示。

Matt 在 [`/to-tickets`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/to-tickets/SKILL.md) 里采用另一种切法。沿着一个很窄的用户动作，把数据库、接口、页面和测试里相关的那一小部分一起做完。每张任务票（ticket）都写出能验收的结果，也写出它必须等谁先完成。

### 同一个需求，可以这样拆

| 任务 | 做完能演示什么 | 要等谁 |
| --- | --- | --- |
| A　发出当前稿 | 生成链接后再改标题，旧链接仍打开原稿 | 无 |
| B　发送修订稿 | 给同一篇文章生成第二条链接，两个链接各自保持所选版本 | A |
| C　找回旧链接 | 从发送记录重新复制一条已有链接，仍能打开当时的稿件 | A |

例子里，A 已经保存每次发送的链接和版本。即使只有一条历史记录，也能验收 C，所以不必等待 B。**C 排在第三行，并不意味着它必须第三个做。**

### 把其中一张交给没参加过讨论的人

> **任务 B · 发送修订稿**　需先完成 A，详见《试读链接》规格。
>
> 作者已经发过周一版。周二改完稿，再次发送时要拿到一个新地址。
>
> **验收**　用同一篇文章的两版分别生成链接。新链接显示周二的标题，周一的链接仍然有效且显示周一的标题。只验证新链接能打开，不足以关掉这张票。

拆分后，用户确认颗粒度、依赖关系和是否需要拆并，再写入跟踪系统。已有充分计划或当前对话时，`/to-tickets` 也能直接读取。跨会话项目中，单独保留父规格有助于找回跨票约束。

**大范围重构有例外。** 如果一个共享字段改名就会让大量调用同时失效，先让新旧形式共存，再分批迁移，最后删除旧形式。连分批都不能独立通过检查时，上游允许共用集成分支，最后统一验收。

---

## 05　换了会话，怎么知道它做对了

Matt 通常让追问、规格和拆票留在同一次会话里。等关键决定写进交付物，执行每张票才适合换到新的会话。需要压缩上下文时，尽量选在阶段结束处，尤其别在决定谈到一半时打断。[阶段切换原文](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/ask-matt/PHASE-BOUNDARIES.md)

### 谁来决定下一张做什么

**逐张执行**　用 [`/implement`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/implement/SKILL.md) 做 A。完成后开新会话，引用 B 和父规格。执行者读取约定、实现、跑检查，提交到当前分支，审查本次提交，再修正发现的问题。适合希望逐张参与的开发者。

**整组执行**　把规格和关联票交给 [`/implement-spec`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/implement-spec/SKILL.md)。协调者先安排 A。A 合入集成分支后，B 和 C 都满足前提，可以在独立的 Git 工作区里分别实现。最后合并结果，审查整个集成分支。若任务本来就得依次做，并行安排也省不掉这些等待。

后一条路依赖宿主能调度子代理并管理分支和工作区。两种实现命令都会改代码。单票实现会提交，整组实施还会创建工作区和分支，按配置或用户要求可能开草稿 PR。只想讨论方案时，用普通对话核对计划。

### 看一个能抓到真错误的测试

假设 B 的第一版实现每次都生成新地址，两个地址却都指向最近一次送审的版本。新稿能打开，旧稿却悄悄变了。

按 [`/tdd`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/tdd/SKILL.md) 的做法，在已和用户确认的接口上，用一个行为开始。以下是测试意图，结果是对上述错误实现的推演。

| 动作 | 应该观察到什么 |
| --- | --- |
| 标题为「初稿」时发送，记下链接 L1 | L1 打开「初稿」 |
| 标题改成「修订稿」，再次发送，记下 L2 | L2 是新链接，打开「修订稿」 |
| 再打开 L1 | 仍是「初稿」 |

最后一次读取抓住了“新稿能打开，旧稿却被替换”的问题。先看测试因预期原因失败，再写足够让它通过的实现，然后进入下一个行为。这个版本的 Matt 把重构留在审查阶段。

---

## 06　审查时，别让一种通过盖住另一种失败

假设第二张票交付了。代码清晰、命名规范、测试也全绿。审查者翻出原规格，发现测试只打开了新链接。旧链接呢？

[`/code-review`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/code-review/SKILL.md) 先确定从哪个提交或分支开始看变更，再把两组问题交给独立的审查者。报告分开保留。

| 审查方向 | 在这个例子中看什么 |
| --- | --- |
| Standards · 工程规范 | 这段改动是否遵守仓库约定？有没有让后续修改更困难？ |
| Spec · 需求符合性 | 重发后旧地址还能用吗？是否擅自让旧链接过期？ |

如果只看到缺少测试，能断定的是**这个行为还缺验证**。打开旧链接确实发现内容变化，才有证据说实现错了。若项目根本没有可供对照的规格，应说明这一项没能审查。

### 交付时，让别人能够复查

[`/pr`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/pr/SKILL.md) 把改动、前后证据、可否回退和影响范围放进合并请求。对这个功能，最有用的证据可能很短。

> **修复前**　第二次发送后，再打开 L1，读到「修订稿」。
>
> **修复后**　重复相同步骤，L1 读到「初稿」，L2 读到「修订稿」。

这是示例写法。真实 PR 应附上实际执行结果。若已发到外部的链接在回退后会失效，也应把这个影响写清楚。

### 复盘时，改进下一次工作的条件

[`/retro`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/retro/SKILL.md) 回看原始会话。若同一错误能稳定复现，可以把“重发后再开旧链接”留成自动检查。若反复出现的是对“送审”和“协作”的不同理解，先把两个词的含义分开。在清空会话前复盘，或保留可供回看的会话记录。

回到开头。一个周三才打开链接的同事，能不能看到周一那一稿？试读链接固定在发出时的版本。没参加最初讨论的人，现在也知道要点开哪条链接、看到哪个标题才算做对了。

---

## 补充　并非每次开发都从追问开始

前面走的是一项新功能从想法到交付的常见路径。Matt 还为几类工作保留了独立入口。它们接入主流程的位置，取决于前面已经解决了什么。

### 一次会话连决定都谈不完

[`/wayfinder`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/wayfinder/SKILL.md) 把不确定的方向拆成一组有联系的问题。例如要从个人写作工具走向多人协作，可能先得决定“谁能代表团队发布”。这类票解决的是一个决定。等方向清楚，通常再把决定整理成规格，交给实施者。

**讨论要分几次，和实现要分几次，是两个问题。** 旧链接是否固定版本，也许只用一分钟就能说清。迁移全部历史链接，却可能要做很多批。

### 收到外部反馈，或者碰上顽固故障

[`/triage`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/triage/SKILL.md) 处理别人送来的原始反馈，核实问题、补齐信息、判断下一步归谁。自己用 `/to-tickets` 拆好的可执行任务通常不需要再分流。

[`/diagnosing-bugs`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/diagnosing-bugs/SKILL.md) 处理难以解释的故障。先建立能重复观察失败的办法，缩小复现条件，再检验假设。若有合适的行为测试入口，先补一个能抓到故障的失败测试，再修复、回归并清理调试痕迹。只读调查时不要启动完整流程。若始终无法复现，说明试过什么、还缺什么。

### 维护代码库，或者只想弄清楚下一步

[`/improve-codebase-architecture`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/improve-codebase-architecture/SKILL.md) 帮你发现哪些模块难以理解或测试。选定方向后再澄清取舍。[`/codebase-design`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/codebase-design/SKILL.md) 提供讨论模块接口、内部复杂度和可测试性的共同词汇。

已有 Matt 的技能包但不确定该从哪一步接手，先用 [`/ask-matt`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/docs/engineering/ask-matt.md)。它讲解自己这套技能，不负责替你执行整条流程。

[下一篇 · 根据场景选入口](matt-guide.md) · [实战 · 课程复制案例](matt-course-video-manager.md)

**继续阅读**　[Matt 本人演示，8 分 23 秒起](https://www.youtube.com/watch?v=M6mYodf0dJM&t=503s) · [交接时遗漏决定的用户反馈](https://github.com/mattpocock/skills/issues/341) · [确认需求后提前开工的用户反馈](https://github.com/mattpocock/skills/issues/975)。后两项为使用者报告，不代表问题的出现频率。

**版本说明**　本文对应 Matt Pocock 的[插件清单 1.3.2](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/.claude-plugin/plugin.json)。上游总览和具体实现措辞不一致时，以该快照中对应的技能正文为准。实际命令前缀与调用方式取决于安装环境。
