# 下次开发，怎么用上这次踩过的坑？

同事修好了插件版本不一致的问题。一个月后，你要给另一个平台接入插件。你需要知道的可能只有一件事：**两个清单的版本对不上，能不能直接把数字大的那个改小？**

[Compound Engineering（CE）](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/README.md) 的做法是让解决问题的人留下必要的判断依据，让制定下一份计划的人主动查找这些依据。以下是 Potato 的中文选用指南。命令来自 Kieran Klaassen 和 Trevin Chow 共同维护的 CE 3.43.0。Claude Code 精选安装已包含 `/ce-compound` 和 `/ce-plan`。需要完整插件时可[另行安装原作](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/README.md#install)，命令前缀以宿主显示为准。

## 先看你手头有什么

| 你现在想做什么 | 从哪里开始 |
| --- | --- |
| 有个症状，还没弄清原因 | 先收集证据。未验证的猜测别写成经验 |
| 已复现、查明根因或改完代码，尚未验证修复 | 修复后重跑原失败场景，核对预期和实际结果。验证通过前先别写成经验 |
| 修复已验证，最容易丢的是当时为什么这样选 | 评估是否需要 `/ce-compound` |
| 要做新功能，想让过去的事故改变今天的计划 | 用 `/ce-plan` 检索项目经验并核对现状 |
| 想把已确认的操作存成下次能调用的技能 | `/potato-save-skill` |
| 给助手的常驻规则越写越长，想检查哪些能删 | 明确调用 `/potato-no-prose` |

## 刚解决了一个问题

CE 仓库里有一份[版本恢复记录](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/docs/solutions/workflow/release-please-version-drift-recovery.md#L83-L135)。在那个项目中，如果有人可能已经装过偏高版本，直接回退可能让用户降级。只有确认没人安装，才可以考虑只撤回误改的字段。这条取舍依赖它的发布机制。

用 [`/ce-compound`](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/skills/ce-compound/SKILL.md) 时，先问一个问题。下个人只看现在的代码、测试和文档，还会不会再做一次代价很高的调查？原作优先考虑可运行的检查、可复用的规范，再把剩下的推理留在经验记录里。已有足够证据时，可以什么都不写。

> /ce-compound 插件版本问题已修复并验证。请核对现有材料能否解释，为什么可能有人装过高版本时不能直接回退。足够就指出依据，缺什么才补什么。不要提交或发布。

完整模式可能读取相关会话历史。采集流程可以直接写入检查、规范或经验等文件。只想讨论时，用普通对话并明确只读。维护旧记录的 refresh 模式还可能删除文档或开 PR，和记录单次经验是两项不同的操作。

## 要开始另一项开发

后来团队做 Grok 适配，在[计划的 R3](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/docs/plans/2026-07-09-001-feat-grok-plugin-support-plan.md#L30-L34) 里直接引用了这份记录，要求新平台参与版本一致性检查。[回归测试](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/tests/release-metadata.test.ts#L415-L434)还验证了发现差异时不会直接覆盖原值。

> /ce-plan 要给新平台做插件适配。请查项目里相关的发布事故，对照当前的发布配置，把仍然成立的约束写成能发现回归的验收项。告诉我哪条旧经验改变了计划。只写计划，不实施。

[`/ce-plan`](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/skills/ce-plan/SKILL.md) 可能写入计划文件。默认经验目录是 `docs/solutions/`，计划目录是 `docs/plans/`。[项目配置](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/docs/guides/configuration.md)可以更改根目录。外部知识库需要单独确认访问能力。

**验收时看一条具体变化。** 假设未来有人只改了某个平台的版本，哪项检查会失败，会留下什么证据？过去记录中的版本号、数量和适用平台都要重新核对。

## 在完整流程里处于哪一步

[原作工作流](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/docs/guides/README.md)允许从已有成果开始。方向不明时可先探索，用 `/ce-brainstorm` 明确需求，`/ce-plan` 补实施与验收，`/ce-work` 执行、审查并按权限交付。解决了值得保留的问题，再用 `/ce-compound` 评估。这些步骤由用户按需启动。Router 每次只推荐一个入口，不安装、不自动串联。

中文示例由 Potato 编写。原作记录和代码能证明历史经验被后续计划引用，无法证明当时具体调用过哪些命令。
