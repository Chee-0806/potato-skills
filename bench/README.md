# bench：用数据证明技能有用

对照实跑：同一个任务，一组带技能、一组裸跑，独立评委按检查项判定，再按 9 维 rubric 读评。

## 跑之前

- Python 3.10+，无第三方依赖。
- 模型调用二选一：
  - 本机装了 Claude Code CLI：直接可用。
  - 或设置 `ANTHROPIC_API_KEY`（执行组将没有文件工具）。
- 可选环境变量：`BENCH_MODEL`（默认 `claude-sonnet-5-5`）、`BENCH_JOBS`（默认 8）。

## 命令

```bash
python3 bench/run.py bench --mode smoke   # 每技能 1 条任务，目标 5 分钟内
python3 bench/run.py bench --mode full    # 每技能 3 条任务，48 组
python3 bench/run.py trigger              # 触发测试（100 条），不达标退出码 1
```

结果写入 `bench/RESULTS.md` 和 `bench/trigger/RESULTS.md`；原始产出在 `bench/runs/`（已 gitignore）。

## 目录

```
bench/
  run.py              编排与判分
  tasks/              26 条任务（8 技能各 3 条 + sharpen 2 条），带可核对的检查项
  tasks/files/        任务需要的输入文件
  trigger/cases.json  100 条触发测试（每技能 5 正 5 反）
  RESULTS.md          最近一次实跑结果（提交进仓库）
```

## 诚实边界

- 评委是 LLM，结果有噪声；固定模型和 rubric，跨时间对比必须锁同一 judge 模型。
- smoke 只用于快速自查，结论以 full 为准。
- 这个 bench 测的是「技能是否让 agent 更按步骤办事」，不测「技能是否有商业价值」。
