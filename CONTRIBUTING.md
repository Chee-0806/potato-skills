# 参与 potato-skills

感谢参与。这个仓库的质量不靠感觉，靠可复现的检查。

## 提交前必须通过

```bash
python3 scripts/validate.py       # 6 项一致性检查
python3 scripts/negative_test.py  # 负向测试必须 6/6
```

改动了 description 或新增技能时，再跑触发测试（需要模型调用）：

```bash
python3 bench/run.py trigger
```

## 新增一个技能

1. 建 `skills/potato-<name>/SKILL.md`，frontmatter 含 `name` 和 `description`。
2. description 必须写清：做什么、什么时候用、含触发短语 `/potato-<name>`。
3. 正文必须含 `## 做法` 和 `## 原始提示词` 两节。
4. 在 README 的能力表和推荐使用顺序里各加一行。
5. 在 `bench/tasks/potato-<name>.json` 加至少 2 条真实任务（带可核对的检查项），
   在 `bench/trigger/cases.json` 加至少 5 条正例和 5 条反例。
6. `marketplace.json` 升 minor 版本，README 顶部数字同步。

## 改技能内容

只能由 bench 数据驱动：先跑 `python3 bench/run.py bench --mode full` 拿到基线，
改动后重跑，同一任务的检查项通过数不能倒退。回滚用 `git revert`，不要硬重置。

## 提交

- 一个提交只做一件事，message 用中文写清改了什么、为什么。
- 不要提交 `bench/runs/` 下的原始产出。
