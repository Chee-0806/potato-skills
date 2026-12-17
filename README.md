# potato-skills · 土豆姐方法论技能包

把 [Lauren Tan（@poteto，人称「土豆姐」）](https://x.com/poteto) 的 AI 协作方法论，固化成 11 个可复用的 Agent Skill。适用于 Claude Code、magpie、Cursor，以及任何读取 `SKILL.md` 的 Agent。

> **English**: 11 reusable agent skills that turn Lauren Tan (@poteto)'s AI collaboration method into checkable workflows — router, restate, blindspots, interview, reframe, plain-first, delusional, sharpen, no-prose, no-patch, save-skill. Works with Claude Code, magpie, Cursor, and any agent that reads `SKILL.md`. Every skill ships with reproducible tasks and checkable criteria; run `python3 bench/run.py bench --mode smoke` to reproduce the skill-vs-bare-model comparison.

> 模型越来越强之后，瓶颈不再是智能体，而是你能不能把自己的意图和目标清楚地表达出来。
> —— 土豆姐（Grok Bot 工程负责人，前 Cursor / Meta / Netflix，React Compiler 核心成员）

## 11 个能力

| 技能 | 什么时候用 | 解决什么问题 |
| --- | --- | --- |
| [`/potato-router`](skills/potato-router/SKILL.md) | 拿不准现在该用哪个技能 | 用中文说处境，只推荐一条现成命令，不执行任务 |
| [`/potato-reframe`](skills/potato-reframe/SKILL.md) | 知道想要什么却叫不出名字 | 教 8–12 个专业术语、从相邻领域借词，再用新词重写需求 |
| [`/potato-restate`](skills/potato-restate/SKILL.md) | 交代有固定流程的任务 | 先复述理解再动手，拦住"我以为你懂了" |
| [`/potato-blindspots`](skills/potato-blindspots/SKILL.md) | 准备把流程自动化之前 | 一次一问，挖出没说出口的判断依据、信息来源、验收方式 |
| [`/potato-plain-first`](skills/potato-plain-first/SKILL.md) | 刚开始做、还没有稳定流程 | 先用最直接的步骤跑通，同一个错犯两次才固化成规则 |
| [`/potato-delusional`](skills/potato-delusional/SKILL.md) | 方案太保守、只改了皮毛 | 目标放大 100 倍起，替用户选定一种放大方式，配硬约束和证据地板 |
| [`/potato-sharpen`](skills/potato-sharpen/SKILL.md) | 要求写得浅、结果像模板 | 四问挖深：专家会做什么、一手材料、方法工具、外部证据；实验能定的自己跑原型，偏好类选择留给人 |
| [`/potato-no-prose`](skills/potato-no-prose/SKILL.md) | 给 AI 的规则文档越写越长、同一个错反复纠正 | 逐条分三类：能机械化的落成类型、lint、测试或 CI，只剩判断的最薄保留，盲测后剪枝 |
| [`/potato-no-patch`](skills/potato-no-patch/SKILL.md) | 流程靠临时绕过勉强运转 | 从底层结构重构，砍掉一半冗余步骤 |
| [`/potato-interview`](skills/potato-interview/SKILL.md) | 有想法但说不清 | AI 反过来采访你，把想法整理成可执行的提示词 |
| [`/potato-save-skill`](skills/potato-save-skill/SKILL.md) | 流程已经跑顺 | 把流程沉淀成标准 SKILL.md，下次一句话复用 |

每个技能都保留一节「原始提示词」，可以单独复制到任何 AI 对话里直接使用，不依赖 Agent。

## 推荐使用顺序

```
拿不准走哪步 /potato-router      → 用一句话说处境，它告诉你该走哪个
叫出名字     /potato-reframe       → 缺专业词时，先补齐术语再重写需求
想清楚目标   /potato-interview     → 把模糊想法问清楚
确认理解     /potato-restate       → 让 AI 复述，确认没跑偏
开工前补盲区 /potato-blindspots    → 一次一问，补齐判断/信息/验收
先跑通       /potato-plain-first   → 用最简单的方法做出来，记录翻车
想要量级     /potato-delusional    → 目标放大 100 倍起，配硬约束和证据地板
要挖深度     /potato-sharpen       → 四问挖深，实验定选择，偏好留给人
规则瘦身     /potato-no-prose      → 逐条分三类，能检查的落成类型/lint/测试，盲测后剪枝
该重构时     /potato-no-patch      → 拒绝创可贴，从底层重梳
沉淀复用     /potato-save-skill    → 跑顺的流程存成技能
```

## 安装

### magpie

Library → Skills → 从 GitHub 安装，填入：

```
Chee-0806/potato-skills
```

勾选 11 个 `potato-*` 技能，再在 Library → Skills 里选择要启用的 Agent。

### Claude Code

```
/plugin marketplace add Chee-0806/potato-skills
/plugin install potato-skills@potato-skills
```

### skills CLI

```bash
npx skills add Chee-0806/potato-skills
```

### 手动

```bash
git clone https://github.com/Chee-0806/potato-skills.git
cp -r potato-skills/skills/* ~/.claude/skills/
```

## 原理

土豆姐的核心方法可以概括成三条：

1. **间接提示词**：不微操过程，只给目标、完成判定标准和要看的证据；先让 AI 用自己的话复述问题。
2. **一次一问**：判断依据、信息来源、验收方式这些你觉得是常识的东西，得一条条挖出来；一次问十个问题只会稀释注意力。
3. **规则固化**：同一个错误出现第二次，就把它焊进流程（skill、lint、测试），而不是反复口头提醒。

这 11 个技能就是这三条在「接活 → 开工 → 执行 → 沉淀」四个阶段的具体落点。

## 用数据自证（bench）

每个技能都有一组真实任务和可核对的检查项（`potato-router` 是路由层，暂未纳入 bench）：同一任务分「带技能」和「裸跑」两组执行，独立评委逐项判定，再按 9 维 rubric 读评。

最近一次全量结果（2026-12-17，模型 `auto/deepseek-v4.1-flash`，API 模式执行组无文件工具，10 技能 × 2 组；9 个技能各 3 条任务，sharpen 2 条）：

| 技能 | 带技能通过 | 裸跑通过 | 对裸跑增益 | dim8 实测 |
| --- | --- | --- | --- | --- |
| potato-blindspots | 16/18 | 5/18 | 3胜0平0负 | 8.9 |
| potato-delusional | 21/21 | 0/21 | 3胜0平0负 | 10.0 |
| potato-interview | 18/18 | 7/18 | 2胜1平0负 | 10.0 |
| potato-no-patch | 12/18 | 9/18 | 2胜0平1负 | 6.7 |
| potato-no-prose | 18/18 | 6/18 | 3胜0平0负 | 10.0 |
| potato-plain-first | 18/18 | 9/18 | 3胜0平0负 | 10.0 |
| potato-reframe | 21/21 | 4/21 | 3胜0平0负 | 10.0 |
| potato-restate | 18/18 | 15/18 | 2胜1平0负 | 10.0 |
| potato-save-skill | 16/18 | 9/18 | 2胜1平0负 | 8.9 |
| potato-sharpen | 10/11 | 0/11 | 2胜0平0负 | 9.1 |

完整明细（含 9 维读评短板）见 [bench/RESULTS.md](bench/RESULTS.md)，触发测试见 [bench/trigger/RESULTS.md](bench/trigger/RESULTS.md)。`interview` 与 `restate` 各有一条任务与裸跑打平（6/6 vs 6/6），`no-patch` 有一条任务带技能少于裸跑（4/6 vs 5/6）；原始数据如实保留，这是 bench 应该发现的东西。

```bash
python3 bench/run.py bench --mode smoke   # 快速自查，5 分钟内
python3 bench/run.py bench --mode full    # 全量：所有技能的 bench 任务 × 2 组
python3 bench/run.py trigger              # 110 条触发用例，不达标退出码 1
```

> 评委是 LLM，结果有噪声；固定模型和 rubric，跨时间对比必须锁同一 judge 模型。

## 反馈与建议

用着不顺手、技能没触发，或者想加新技能：欢迎[开个 issue](https://github.com/Chee-0806/potato-skills/issues) 说一声，中文就行。

## 溯源与致谢

方法论与原始提示词来自土豆姐（Lauren Tan，@poteto）的公开分享，本仓库只做中文结构化整理与技能封装：

- [「AI 员工」养成指南（附提示词）](https://finance.sina.cn/tech/2026-11-27/detail-inkacksq7900228.d.html) —— 五步把活交给 Bot，restate / interview / blindspots 原始提示词出处
- [土豆姐最全 Grok Bot 方法论](https://lingzhanskill.com/articles/github/hyafkya9th) —— 语音倾倒、复述确认、信任阶梯
- [拆解土豆姐的 Agent 与 Lint 工程哲学](https://jia.baoyu2023.top/archives/jian-du-yi-ge-bi-ni-cong-ming-de-ren-chai-jie-tu-dou-jie-de-agent-yu-lint-gong-cheng-zhe-xue-chang-wen-shen-dian) —— 间接提示词、每次纠正写成 lint 规则
- [Grok 土豆姐的 Agent 实战经验：pstack 开源](https://www.woshipm.com/ai/6490740.html) —— 58 个 Skills、/poteto-mode 单入口、先跑通再并行
- [pstack 0.15.51：新增 /no-prose](https://github.com/cursor/plugins/pull/1422) —— 审计给 AI 看的说明文字，能检查的落成代码再删
- [All Code Is Slop (Except Mine)](https://xiaohu.ai/article/lauren-tan-all-code-is-slop/) —— 确定性工程的 7 层清单：从代码库形态到规则/提示词

提示词内容的版权归原作者所有；本仓库的整理与封装部分以 MIT 协议发布。

## License

[MIT](LICENSE)
