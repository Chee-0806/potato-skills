<a id="start"></a>

# 一门有视频的课，为什么复制不了？

**Potato Skills · 专家工作流解读 03**　Matt Pocock 的 Course Video Manager 真实案例

在 Matt 的课程管理工具里，测试课 Tiny Course 有一个视频。可从课程主线点“复制”，后台却说找不到可以复制的内容。视频去哪儿了？

**主线是空的，视频还在草稿里。**

要解释这次失败，得回到 2026 年 12 月 16 日的一份规格。Matt 想让几个人和各自的 AI 同时编辑一门课，还能决定哪些改动可以发布。这就引出了一个新问题。有人想复制这门课时，应该给他哪一版？

## 从一条决定，读到两份代码改动

| 问题 | 在项目里看什么 | 跳转 |
| --- | --- | --- |
| 为什么允许主线为空？ | 父规格里的两条用户故事 | [02　规格](#spec) |
| 为什么不能直接关掉旧写法？ | 一张任务票的三个前置条件 | [03　拆票](#tickets) |
| 少传一个参数会怎样？ | 改视频名的命令行测试 | [04　实现](#code) |
| 旧课程的内容去哪儿了？ | 数据迁移和 30 门课的演练 | [05　交付](#migration) |
| 为什么旧测试没发现？ | 后台任务和测试的调用差异 | [06　漏测](#gap) |
| 草稿和主线都有内容，选谁？ | 修复代码和反例 | [07　修复](#fix) |
| 哪些工作可以说做完了？ | 合并记录、检查和未决项 | [08　复核](#audit) |

**版本与来源**　依据 [Course Video Manager](https://github.com/mattpocock/course-video-manager) 截至 2026 年 12 月 30 日的公开记录。开头把[缺陷票](https://github.com/mattpocock/course-video-manager/issues/3141)与[修复 PR 的验证记录](https://github.com/mattpocock/course-video-manager/pull/3142)放在一起讲。Tiny Course 是验证用课。文中区分代码、提交者报告和 GitHub 检查，未在本地重跑该项目。

文中提到的 Matt 命令都在 Potato 的精选清单中。只读案例无需安装。只装了中文包的读者，调用这些命令前需[另装 Matt 技能](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/README.md#installation-30-second-setup)。

---

<a id="spec"></a>

## 02　主线为空，恰好符合规格

打开 [父规格 #3022](https://github.com/mattpocock/course-video-manager/issues/3022)，先读开头的 Problem Statement。以前 Matt 一个人做课，所有修改都落在同一份草稿里。现在两个人一起改，一人的内容已经能发，另一人还在剪视频。两份改动混在一起，Matt 怎么只接收前一份？

### 把“可以发布什么”和“正在改什么”分开

每个人可以在自己的课程分支上继续改。准备好了，就把改动存成一个版本，发起变更请求（Change Request）。有合并权限的人查看差异，决定是否让它进入主线。发布时只取主线当前指向的版本。

| 回到 #3022 找这两条 | 对 Tiny Course 意味着什么 |
| --- | --- |
| 用户故事 20 | 主线 `main` 没有可直接编辑的草稿。任何人都不能在这里悄悄改掉待发布的内容。 |
| 用户故事 92 | 从来没提交过版本的课，第一次合并之前，主线就是空的。即使课程分支里已经有视频，也一样。 |

这里的分支、提交和变更请求都发生在**课程产品里**。后面提到的 GitHub PR，则是开发者为修改这套软件而提交的代码。

### 一次追问留下了什么？

规格末尾 Further Notes 记下了 12 月 16 日的讨论。第 15 问（Q15）留下的决定是，命令行写入课程时必须显式传 `--branch`。同一处还标出哪些旧决定已经被取代。

> 对照[工作流解读](matt-workflow.md)和[选用指南](matt-guide.md)里的 [`/grill-with-docs`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/grill-with-docs/SKILL.md) 和 [`/to-spec`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/to-spec/SKILL.md)，这里能看到的是追问留下的决定及其写进规格后的样子。公开材料没有逐句问答，也无法据此还原 Matt 调用了哪些命令。

[↑ 返回案例索引](#start)

---

<a id="tickets"></a>

## 03　关掉旧写法之前，谁得先改好？

如果今天就把主线设为只读，录制工具还在往原来的草稿写，刚录好的素材该放哪儿？如果没有把分支合回主线的入口，做完的内容又怎么发布？

[规格 #3022](https://github.com/mattpocock/course-video-manager/issues/3022) 在 Expand–contract 一节安排了顺序。先让新分支和旧草稿共存，暂时允许不传分支。再让各个客户端学会指定分支。等客户端都能传分支，才移走旧草稿，拒绝旧写法。

### 最后这一步，单独开成了 #3040

打开 [任务 #3040](https://github.com/mattpocock/course-video-manager/issues/3040)，开头能看到父规格和 Q2、Q15，拉到末尾则是三个前置任务。

| 前置任务 | 如果先把主线改成只读 |
| --- | --- |
| [#3035　审查与合并](https://github.com/mattpocock/course-video-manager/issues/3035) | 新分支能改，但改完了没有正式入口把内容送到主线。 |
| [#3037　撤销已合并的改动](https://github.com/mattpocock/course-video-manager/issues/3037) | 旧的撤销方式走不通。新方式在分支上准备反向改动，也要发起变更请求。 |
| [#3038　录制视频](https://github.com/mattpocock/course-video-manager/issues/3038) | 录制器得知道素材属于哪个分支。在主线上要先让用户建分支，再录制。 |

这三张票都比 #3040 更早关闭。有了这些前置工作，主线变成只读后，用户仍有地方录制、合并和撤销。

### 下一位实现者拿到了什么？

这张票把验收分成六项，覆盖旧数据、命令行、浏览器、发布、草稿查询和配套技能。由于涉及已有数据，票上还明确了谁来把关。提交者要在 PR 里报告迁移演练的数字，由 Matt 亲自合并。

> 对照 [`/to-tickets`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/to-tickets/SKILL.md) 读这张票，可以从末尾的依赖倒推。今天删掉旧写法，哪项操作会先用不了？

[↑ 返回案例索引](#start)

---

<a id="code"></a>

## 04　从第 15 问追到一次视频改名

[实现 PR #3140](https://github.com/mattpocock/course-video-manager/pull/3140) 改了 191 个文件。以其中一条改名测试为例。Agent 从主线读到了一个视频的 ID，想把它从 `intro.mp4` 改为 `renamed.mp4`。它没说要改哪一版，系统应该替它选吗？

### 沿着 Q15 看三种结果

[任务 #3040](https://github.com/mattpocock/course-video-manager/issues/3040) 规定，漏传分支时要拒绝写入，并告诉调用者有哪些开放分支。即使明确填了主线，也要拒绝。打开同一份命令行测试，能看到三个不同的结局。

| 调用者怎么选 | 测试具体检查了什么 |
| --- | --- |
| [省略分支](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/app/cli/cli-branch-writes.test.ts#L171-L199) | 退出码为 3，原因是 `branch-required`。返回的列表包含 `main` 和 `draft`，主线视频仍叫 `intro.mp4`。 |
| [指定 `main`](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/app/cli/cli-branch-writes.test.ts#L201-L212) | 同样退出 3，原因换成 `main-read-only`。调用者已经选了分支，只是这里不允许写。 |
| [指定 `rework`](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/app/cli/cli-branch-writes.test.ts#L119-L136) | 分支里的视频改成了 `renamed.mp4`，主线还叫 `intro.mp4`。即使用的是从主线读来的 ID，改动也没有落错地方。 |

代码里，[寻找写入目标的函数](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/services/branch-lookup.server.ts#L101-L111) 先检查有没有分支名，再由[分支查询](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/services/branch-lookup.server.ts#L49-L64)检查那里有没有可写的草稿。两个错误可以分别追到这两处。

### 为什么看视频时又能省略分支？

[读取测试](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/app/cli/cli-branch-writes.test.ts#L214-L243) 保留了一个方便的默认值。没选分支，就看主线当前版本。浏览器里，[建分支的测试](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/app/features/branch-bar/name-your-branch.browser.test.tsx#L123-L136) 也会检查建好后仍在同一门课，地址多了 `?branch=rework`。

> 改名时，系统要求你说清写到哪里。复制课程时，后台第一步恰好是**读出原课程**。它会读到哪一版？

[↑ 返回案例索引](#start)

---

<a id="migration"></a>

## 05　移走 30 份草稿，留下 25 条空主线

[迁移脚本 0092](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/db/migrations/0092_main_has_no_draft.sql#L36-L73) 给旧草稿建分支，然后修改草稿记录指向的分支 ID。原来那份草稿还在，里面的视频也不需要重新复制。

**Draft** 是可编辑的内容，**`draft`** 是接收旧内容的分支名。若这个名字已被占用，脚本另取 `main-draft`。这次演练没有遇到重名。

### Matt 合并前，PR 交出了哪些数字？

下面是 [#3140 的 Dry run 记录](https://github.com/mattpocock/course-video-manager/pull/3140)。提交者在一份已有 19 天的快照副本上演练了 30 门课，合计 30 份草稿。

| 演练里数了什么 | 结果 |
| --- | --- |
| 原来的 30 份草稿 | 28 份有差异，移到开放分支。另 2 份没有差异，移到已关闭的分支。 |
| 留在主线上的草稿 | 0 份。移走的是草稿，主线已有的提交仍然保留。 |
| 主线为空的课程 | 25 门。这是按课程再数一次，和上面的 28、2 有重叠。 |

### 怎能确定内容还在？

[迁移测试](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/db/migrations-main-has-no-draft.test.ts#L84-L156) 检查记录标识和修订号，并检查重复执行的结果。它还会[恢复旧状态再迁移](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/db/migrations-main-has-no-draft.test.ts#L186-L241)。PR 另行报告，在快照上核对 317,964 行记录的 ID 和修订号，迁移、恢复和再次迁移后，校验值都一致。

> 这 25 门课让一个问题浮了出来。旧草稿还在，默认读取的主线却可能什么也没有。发布可以等首次合并，**想先复制一份接着改的人，也得等吗？**

[↑ 返回案例索引](#start)

---

<a id="gap"></a>

## 06　测试替用户多选了一次分支

[缺陷票 #3141](https://github.com/mattpocock/course-video-manager/issues/3141) 写明，负责 #3040 的 Agent 在实现时发现了复制故障。按 12 月 28 日的记录（UTC），12:51 开出 [#3140](https://github.com/mattpocock/course-video-manager/pull/3140)，14:23 开出缺陷票，16:23 Matt 合并原改动，16:39 才有[修复 PR](https://github.com/mattpocock/course-video-manager/pull/3142)。

新票还明确写了它依赖 #3140。至于为什么决定拆成两个 PR，公开记录里没有完整的讨论。

### 同一门课，同一个复制任务，两条路径

Tiny Course 的主线为空，`draft` 分支里有一个视频。同一份数据，走两条路径会得到不同的结果。

| 从哪里进来 | 实际读到了什么 |
| --- | --- |
| [真实后台任务](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/sidecar/kinds/duplicate-course.ts#L76-L90) | 没指定分支。[默认选择](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/services/target-branch.ts#L31-L36) 是 `main`，于是[读取主线当前版本](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/services/draft-row.ts#L14-L31)。这里没有版本，[复制函数](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/services/db-course-duplicate.server.ts#L109-L124) 抛出 `NotFoundError`。 |
| [旧测试的 runJob](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/sidecar/kinds/duplicate-course.test.ts#L167-L174) | 参数里也没有分支。可它经过[测试助手 run](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/sidecar/kinds/duplicate-course.test.ts#L129-L134)，助手在外面套了一层 [onFixtureBranch](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/test-utils/fixture-branch.ts#L7-L13)，默认提供 `draft`。这条路读得到视频。 |

### 为什么第一眼很难看出来？

只对比两处传入的课程 ID 和副本名称，看起来都没选分支。差别藏在运行测试的那层助手里。它让准备草稿数据更方便，也让测试绕开了用户会碰到的空主线。

> 对照 [`/implement`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/implement/SKILL.md) 的思路，先想一想该怎样验收。假如修复后点击复制总能得到一门空课，原来的报错也消失了。哪条断言能证明那个视频真的跟了过来？

[↑ 返回案例索引](#start)

---

<a id="fix"></a>

## 07　复制成功了，还要证明复制对了

[修复草稿 #3142](https://github.com/mattpocock/course-video-manager/pull/3142) 把选择来源的规则放进复制功能专用的 [duplicateSourceOf](https://github.com/mattpocock/course-video-manager/blob/4c11f2a40cf1637fd109c6189c723e175703309b/packages/core/services/duplicate-source.server.ts#L18-L45)。普通读取仍然默认看主线。只有执行复制时，主线为空才会继续找草稿。

| 从哪儿点复制 | 这版代码会复制什么 |
| --- | --- |
| 在 `rework` 等指定分支上 | 取这个分支的工作草稿。若指定的分支不存在，[拒绝，不建副本](https://github.com/mattpocock/course-video-manager/blob/4c11f2a40cf1637fd109c6189c723e175703309b/packages/core/services/db-duplicate-course-source.test.ts#L152-L161)。 |
| 在主线上，已有提交 | 取主线当前版本。即使 `draft` 里有更新的改动，也不带过去。 |
| 在主线上，还没有提交 | 找名为 `draft` 的开放分支。若也没有可用草稿，就建空课，来源记为 `null`。 |

不传分支和显式指定 `main` 都走后两行。代码只找名为 `draft` 的分支，不会从任意一个工作分支挑内容。

### 先让测试像用户一样进来

[新的 runJob](https://github.com/mattpocock/course-video-manager/blob/4c11f2a40cf1637fd109c6189c723e175703309b/apps/local/sidecar/kinds/duplicate-course.test.ts#L169-L181) 改用[不提供默认分支的助手](https://github.com/mattpocock/course-video-manager/blob/4c11f2a40cf1637fd109c6189c723e175703309b/apps/local/sidecar/kinds/duplicate-course.test.ts#L129-L139)。[回归测试](https://github.com/mattpocock/course-video-manager/blob/4c11f2a40cf1637fd109c6189c723e175703309b/apps/local/sidecar/kinds/duplicate-course.test.ts#L349-L357) 同时检查任务成功、来源是 `draft`、视频数量是 1。即使程序悄悄建了一门空课，这个测试也会失败。

[浏览器测试](https://github.com/mattpocock/course-video-manager/blob/4c11f2a40cf1637fd109c6189c723e175703309b/apps/local/app/components/duplicate-course-modal.browser.test.tsx#L41-L69) 检查弹窗告诉用户什么、请求带了哪个分支。[命令行测试](https://github.com/mattpocock/course-video-manager/blob/4c11f2a40cf1637fd109c6189c723e175703309b/apps/local/app/cli/cli-course-duplicate.test.ts#L139-L182) 检查新命令 `cvm course duplicate` 的结果。PR 还记录了在副本上从界面和命令行复制 Tiny Course，两次都复制了 1 个视频。

> 再试一个反例。若有人把修复简化成“优先复制草稿”，上面的单视频用例仍能通过。[另一条测试](https://github.com/mattpocock/course-video-manager/blob/4c11f2a40cf1637fd109c6189c723e175703309b/packages/core/services/db-duplicate-course-source.test.ts#L122-L140) 给主线和草稿放了不同的章节，要求副本里只有主线的章节。它能抓住这种改错。

[↑ 返回案例索引](#start)

---

<a id="audit"></a>

## 08　站在审查者的位置，能签下哪几项？

截至 2026 年 12 月 30 日，[父规格 #3022](https://github.com/mattpocock/course-video-manager/issues/3022) 仍开放。[任务 #3040](https://github.com/mattpocock/course-video-manager/issues/3040) 已关闭，[PR #3140](https://github.com/mattpocock/course-video-manager/pull/3140) 已由 Matt 合并，[汇总检查](https://github.com/mattpocock/course-video-manager/actions/runs/52318722805/job/161809913601) 通过。把这张票的六项验收逐一对回去，证据的范围并不相同。

| #3040 的要求 | 公开记录能确认到哪一步 |
| --- | --- |
| 迁移旧草稿 | 有[恢复和重跑测试](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/db/migrations-main-has-no-draft.test.ts#L186-L241)。迁移后若已经写入新内容，恢复前仍要处理这些改动。 |
| 拒绝错误写入 | [命令行测试](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/app/cli/cli-branch-writes.test.ts#L171-L212) 检查两类拒绝、退出码和可选分支。 |
| 浏览器首次编辑 | [测试](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/app/features/branch-bar/name-your-branch.browser.test.tsx#L123-L137) 验证命名和跳转。尚不能据此确认用户最初那次编辑已写入新分支。 |
| 只发布主线版本 | [服务测试](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/apps/local/app/services/course-publish-service-head-commit.test.ts#L157-L174) 排除了后加的草稿修改。提交者看到旧入口已移除，因缺少 Dropbox 模拟服务，没点最终发布。 |
| 杜绝只按课程查草稿 | [自动化测试](https://github.com/mattpocock/course-video-manager/blob/d0f34ec798fd023a0ee14a2da69031c7440b3bb1/packages/core/services/draft-by-branch.test.ts#L35-L63) 验证查询条件并扫描特定写法，覆盖范围取决于匹配规则。 |
| 更新 `cvm` 技能 | PR 指向另一个仓库的 personal-wiki #1241。这一项未独立核实。 |

### 开头那个视频，最后复制成功了吗？

[修复 PR #3142](https://github.com/mattpocock/course-video-manager/pull/3142) 报告在验证环境成功了。截至本文记录时间，它仍是草稿，[#3141](https://github.com/mattpocock/course-video-manager/issues/3141) 尚未关闭。[浏览器检查](https://github.com/mattpocock/course-video-manager/actions/runs/52341035771/job/161891472974) 有 299 项通过、1 项失败，失败点是[撤销章节间移动的断言](https://github.com/mattpocock/course-video-manager/blob/4c11f2a40cf1637fd109c6189c723e175703309b/apps/local/app/features/planning-diagram/planning-tray-order-preview.browser.test.tsx#L313-L318)。单凭这条日志，无法判定失败与复制改动的因果关系。

> 下次用 [`/code-review`](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/code-review/SKILL.md) 看类似改动，可以追问一句，**测试助手替用户做了哪些选择？** 这次只差一个默认分支，测试复制的是草稿，用户读到的却是空主线。

[↑ 返回案例索引](#start)
