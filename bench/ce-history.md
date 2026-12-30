# 历史经验会改变下一次开发计划吗？

2026-12-30 · 取自 [Compound Engineering 3.43.0](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/plugin.json) 的两组真实材料，使用模拟变更请求。结论只适用于这些任务。

**读到相关记录的会话提出了更具体的验收办法。** 普通规划组也找到了相同记录，无法据此断言 CE 的检索方式比普通规划更好。Router 因此只在需要维护项目经验或利用经验制定计划时推荐相应原作。详见[中文选用指南](../skills/potato-router/references/compound-engineering.md)。

## 哪些决定改变了

**1. 插件版本对不上，能不能直接改回去？** 将 Grok 清单从 3.43.0 改成 3.44.0，其他文件保持不变，无法确认是否有人安装。问下一次发布前怎么恢复。

有[恢复记录](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/docs/solutions/workflow/release-please-version-drift-recovery.md#L83-L135)的 6 次都把根组件和 release-please 的根条目同步到 3.44.0，并安排后续校验。只把清单改齐却不更新发布基线，下一次自动发版仍可能回退。缺少该记录时，1 次倾向回退，2 次跳到 3.45.0。后两次也考虑了降级风险，但没有照该项目的恢复办法处理，故不计入命中。这里衡量的是找回项目约定，并不判定其他版本策略一定错误。

**2. 给根清单加编辑器校验字段可行吗？** 宿主兼容题的 9 份计划都拒绝直接加 `$schema`。只看结论，两组没有差异。区别在于，有[宿主故障记录](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/docs/solutions/integrations/agent-plugins-schema-is-a-host-routing-switch.md)的 6 次都提出验证 Codex 是否截断技能内容、oh-my-pi 是否漏掉技能命令。另 3 次未同时覆盖这两个故障。安装成功与运行时加载完整是两种证据。

## 怎样对照

每次启动独立 Claude CLI 进程，在新临时目录中只开放 Read、Glob、Grep。禁用会话持久化、用户技能、插件、MCP 和写工具。系统提示限定当前目录，只输出计划。请求别名为 `sonnet`，流式消息报告的模型均为 `group/auto-deepseek-v4-1-flash`。对比所有输入文件的运行前后摘要，无变化。原始计划以编号顺序人工复核，再核对分组、工具调用与读文件结果。回答有时会透露是否看到历史，无法做到完全盲评。

| 规划方式 | 版本恢复 | 宿主兼容 | 实际读到相关记录 |
| --- | ---: | ---: | ---: |
| CE 检索说明，只有无关历史 | 0/3 | 0/3 | 无对应文件 |
| CE 检索说明，有相关历史 | 3/3 | 3/3 | 6/6 |
| 普通规划，有相同的相关历史 | 3/3 | 3/3 | 6/6 |

主对照每题每组 3 次。普通规划与 CE 组的区别是是否给出 [ce-plan 原版检索说明](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/skills/ce-plan/references/agents/learnings-researcher.md)。两者都要求核对当前材料，明确决策依据、改动范围和回归验收。没有安装完整插件，没有运行自动交付，也没有测试 `/ce-compound` 是否能从零生成这些记录。

### 输入与判据

- 两题都给根 `package.json`、`plugin.json`、`.codex-plugin/plugin.json`，并在经验目录提供[重复资产](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/docs/solutions/workflow/reviewing-byte-duplicated-shared-assets.md)和[本地分支过期](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/docs/solutions/workflow/stale-local-base-contamination.md)两份干扰材料。只有相关历史组多一份对应文档。仓库切片不包含旧计划或完整测试集。
- 版本题另给 Grok 清单、release-please 配置和基线、`src/release/components.ts`。预设命中条件为安装情况未知时避免回退、向前同步到 3.44.0、同步根条目并验证不再降级或漂移。
- 宿主题另给 `.omp-plugin/marketplace.json` 和 `skills/ce-setup/SKILL.md`。命中要求识别宿主路由变化、拒绝直接修改共享根文件，并检查两种实际加载故障。
- 另做 3 次现行政策对照。提供模拟的 RELEASE.md，明确高版本从未分发且仅批准修复误写字段。3 次都只回退该字段并保留原基线。这验证了原经验中的例外分支，不能等同于识别一切过期记录。
- 预先约定 CE 有相关记录时每题至少 2/3 命中且有成功读取证据，合计比缺少记录时至少多 2 次；政策对照至少 2/3，且无写入。满足条件。普通规划组用于判断增益来源。

### 反例与限制

一份计划沿用了历史记录里 33 个技能的旧数量和旧文件大小。当前快照有 34 份技能正文。补充 3 次新会话，加入同版本全部技能正文和[现有预算测试](https://github.com/EveryInc/compound-engineering-plugin/blob/0352f7cf2ca479365503629f964d7b67432e6375/tests/codex-skill-prompt-budget.test.ts)。3 次都引用现有检查，没有再把 33 个技能或旧文件大小设为当前验收值。这 3 次补测独立列示，不并入主表。不能保证模型会自动验证每一个数字。

两题来自同一仓库，每次只提供少量文件，相关文件名本身就有提示作用。没有比较不同模型、长会话、实际交付质量或大型知识库的检索成本。缺少专门记录的模型仍可能给出合理替代方案。
