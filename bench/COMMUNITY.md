# 方法与实现对照

Potato Skills 独立维护。技能表中的「原版翻译」保留上游工作流程，「方法提炼」将公开的方法写成独立中文技能，「社区扩展」来自社区提案，「项目原创」由本项目设计。每份 SKILL.md 末尾列出具体来源。

## 项目决策与开发流程

### Teresa Torres 的持续产品发现

[potato-discovery](../skills/potato-discovery/SKILL.md)从 Teresa Torres 的[机会解决方案树](https://www.producttalk.org/opportunity-solution-trees/)提炼出选择用户问题、比较解法和检验假设的步骤。[她与 Vistaly 的实践](https://www.producttalk.org/behind-the-scenes-ai-osts/)强调由人校正跨访谈归纳。Potato 要求指出每个问题依赖哪份记录，撤回材料时重看相关决定。

[Paweł Huryn 的社区实现](https://github.com/phuryn/pm-skills/blob/9af7bfd0bc47fdad43c2eaa7a43cd13918e7aaef/pm-product-discovery/skills/opportunity-solution-tree/SKILL.md)要求提取 3–7 个机会。Potato 独立编写中文流程，不设机会数量下限，不分发该实现。[评测题](tasks/potato-discovery.json)覆盖有材料、无材料和更正记录的场景。

### Lauren Tan 的三个项目问题

根据 [Lauren Tan 的公开说明](https://x.com/poteto/status/2137630422595231887)，Potato Skills 独立编写了以下三个技能。操作步骤和中文示例由本项目设计。

| 问题 | 技能 | 在开发中怎么用 |
| --- | --- | --- |
| 怎样算成功？ | [project-goals](../skills/potato-project-goals/SKILL.md) | 列出项目及各部分的成功标准，检查近期工作是否有助于达成它们 |
| 出现冲突时优先保什么？ | [design-principles](../skills/potato-design-principles/SKILL.md) | 从反复出现的决策里提炼原则，再用具体取舍检验 |
| 凭什么相信这个方案？ | [empirical-research](../skills/potato-empirical-research/SKILL.md) | 对照项目目标与原则，寻找能支持或推翻方案的证据 |

### 从中文问题找到 Matt Pocock 的原版技能

[Router](../skills/potato-router/SKILL.md) 参考 [Matt 的工作流](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/ask-matt/SKILL.md) 区分讨论、规格、拆票与交付。例如，已有规格、需要分次完成但还没拆票，先用 `/to-tickets`。如果已经有一张就绪票，只打算做这一张，则考虑 `/implement`。[两种精选安装](../installer/README.md)都选了这两个命令。只装中文包时，需另装对应原作。

例如，Matt 的 [diagnosing-bugs](https://github.com/mattpocock/skills/blob/558baad362af1352fb24c7998d758ba15ed8d581/skills/engineering/diagnosing-bugs/SKILL.md) 会从复现走到修复和验证。用户只允许读代码时，Router 可以直接给一句只读排查请求。[对照题](tasks/potato-router.json)分别检查只读排查与授权修复。

如何根据项目约定、用户限制和可用技能做出选择，由 Potato Skills 维护。随 Router 提供的[工作流解读](../skills/potato-router/references/matt-workflow.md)和[选用指南](../skills/potato-router/references/matt-guide.md)使用教学示例。[课程复制案例](../skills/potato-router/references/matt-course-video-manager.md)依据真实规格、工单、PR 和测试，不能从交付记录推断作者实际调用了哪些命令。

### Compound Engineering 的项目经验

[CE 原作](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/docs/guides/README.md)分别用 [ce-compound](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/skills/ce-compound/SKILL.md) 评估已验证的经验和 [ce-plan](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/skills/ce-plan/SKILL.md) 规划下一项任务。Potato 提供[中文选用说明](../skills/potato-router/references/compound-engineering.md)。两种精选安装都选了这两个入口和两个规划依赖。只装中文包或要使用 CE 的其他流程时，需另装相应原作。只需保存步骤或审计文字时仍使用现有 Potato 入口。[独立会话对照](ce-history.md)检验了相关记录对计划的影响。

### pstack 的只读调查

Lauren 的 `/poteto-mode` 有多种流程，其中 [Investigation](https://github.com/cursor/plugins/blob/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills/poteto-mode/playbooks/investigation.md) 只读代码，交付带出处的解释或建议。不能仅凭安装列表里的技能名推断每次都会修改代码或提交 PR。使用前核对所装版本和具体流程。

## 写作与署名

[写作搭档](../skills/potato-writing/SKILL.md)为项目原创。项飙在[与刘博的访谈](https://m.huxiu.com/article/4838030.html?type=text)和[与后浪的对谈](https://www.thepaper.cn/newsDetail_forward_31271753)里讨论写作怎样让个人经验、思考和表达互相校准。我们把这个观察用在两处。起草前让作者有机会修正编辑的理解，审稿时检查一句话是否替作者多下了结论。不要用固定句式推断文章出自人还是 AI。

采访和提纲确认参考 [Stacy Ennis 的代笔流程](https://stacyennis.com/hiring-a-ghostwriter/)和 [byline-skill 的访谈方法](https://github.com/linjiejim/byline-skill/blob/7f4aa73bf1d0e941ce8faf0df5bd6d7cb66626f3/references/interview-method.md)。场景分流、复核顺序、简历贡献归属与手册操作条件由 Potato 设计。[采访](../skills/potato-writing-interview/SKILL.md)、[提纲](../skills/potato-writing-outline/SKILL.md)、[起草](../skills/potato-writing-write/SKILL.md)、[审读](../skills/potato-writing-review/SKILL.md)和[改写](../skills/potato-writing-rewrite/SKILL.md)可独立使用，也可由总入口按需串联。

[写作用例](tasks/potato-writing.json)是构造的场景。重点看助手是否在该停时停下、收到更正后能否清除旧假设，以及是否保住署名者能负责的事实。文风是否合适仍由作者判断。

## v1.7.0 的方法与评测来源

以下是 2026-12-18 的审阅记录。

### 1. 作者的工作方法

Lauren Tan 的 [Automate Anything with Grok Bot](https://x.com/poteto/status/2123159537016533493) 在本次审阅中通过[署名全文镜像](https://nitter.cf/poteto/article/2123159537016533493)核对。目标不清时采访，准备接管时复述，自动化前再用实例推演判断边界。分别对应 interview、restate、blindspots。用户已经说明的内容直接沿用，采访结束取决于用户是否认可目标。项目增加可复制的提示词和提前收尾时的草案。

### 2. 已合并的 pstack

比对[固定版本 aa9d1df](https://github.com/cursor/plugins/tree/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills)，按各技能用途保留不同要求。

| 技能 | 采用的依据和本地边界 |
| --- | --- |
| reframe | [#1324](https://github.com/cursor/plugins/pull/1324) 的 8–12 个术语、真实链接与 2–3 个相邻领域是显式调用时的核心内容。[#1326](https://github.com/cursor/plugins/pull/1326) 要求遇到歧义先辨别问题。普通问词无需启动该流程。 |
| sharpen | 保留专家、一手材料、具体方法、外部证据四问。用户可以单独深化方案。 |
| no-prose | 依据 [#1422](https://github.com/cursor/plugins/pull/1422)，先证明新检查能拦违规，再删重复文字。剩余内容不足以做盲测时提前结束。阈值是预设示例，计算方向固定为完整中位数减精简中位数。 |
| no-patch | 追到首个错误决策，查同类入口，先想清整体设计再分步交付最小充分改动。 |
| plain-first | 先试通，关注反复纠正的同一要求。无关报错不因次数自动变成永久规则。 |
| router、save-skill | 参考 poteto-help 的求助分流和 automate-me 的工作习惯提炼。跨包映射、五栏模板是本项目设计。 |
| verify、simplify | 将 prove-it-works 和 subtract-before-you-add 改编成独立复核与精简命令。直接验收、降低冗余同样适用于普通任务。20% 只作预算练习。 |

### 3. 社区提案

[作者挑战性提示示例](https://x.com/poteto/status/2126754224843473374) 通过 [issue #1376](https://github.com/cursor/plugins/issues/1376) 的引文和[社区归档](https://poteto.fyi/en/prompts/)交叉核对。提案由 mateolafalce 发起。potato-delusional 借鉴提案，放大用户指定方向，并用约束和验证证据守住边界。100 倍是示例，必须改变做法才算有挑战。

### 4. 评测工具的适用范围

[pstack 的评测流程](https://github.com/cursor/plugins/blob/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills/poteto-mode/playbooks/eval.md) 建议先做确定性检查，再对主观项进行独立盲评。仓库支持结果块检查和可选评委适配器。默认同后端打分，不声称完成了跨供应商盲评。下面的资料仅用于设计测量手段，不能据此改变作者规定的操作步骤。

| 对照 | 采用的做法 | 在本项目中的边界 |
| --- | --- | --- |
| [Agent Skills 触发指南](https://agentskills.io/skill-creation/optimizing-descriptions) | 加入措辞相近但意图不同的反例。例如「查 bug」与「选查 bug 的技能」 | 名称选择是代理指标，不能等同客户端真的加载了技能 |
| [Anthropic 的开源 skill-creator](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) 和 [Agent Skills 输出评测指南](https://agentskills.io/skill-creation/evaluating-skills) | 保存带技能与裸跑的输出、判定证据、耗时和 token | 两者有共同方法来源。不能把它们当作独立实验证据 |
| [SkillsBench 论文](https://arxiv.org/abs/2602.12670) 和 [社区实现](https://github.com/benchflow-ai/skillsbench) | 用程序验证交付结果，按需组合小技能，负收益也报告 | 论文研究其他任务和模型，其平均提升不能外推给本仓库 |
| [Anthropic 多轮 Agent 评测](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) | 同一任务可重复，保留轨迹，区分过程和结果 | 固定用户补充便于对照，不能模拟真实用户的所有分支 |

### 历史探索样本（调整手动调用边界之前）

在同一批 7 题里对照原版和新版描述。直接查错、选排查技能、反复添加例外、采访、补词这五题两版均符合预期。另两题是按原要求验收和最小范围设计，原版返回无，新版选中新增技能。三个 CLI 别名回报的执行模型均为 `auto/deepseek-v4.1-flash[1m]`。这些探索样本存在新增类别优势和批内提示，不能据此认定旧技能准确率提升或跨模型有效。
