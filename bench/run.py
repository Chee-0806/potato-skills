#!/usr/bin/env python3
"""potato-skills bench：带技能 / 裸跑双组对照实跑 + 9 维读评 + 触发测试。

只依赖 Python 标准库。模型调用二选一：
  - 设置了 ANTHROPIC_API_KEY：直接调 Messages API（执行组没有工具）
  - 否则：调用本机 claude CLI（执行组允许读写当前目录）

用法：
  python3 bench/run.py bench --mode smoke   # 每个技能 1 条任务，目标 5 分钟内
  python3 bench/run.py bench --mode full    # 每个技能 3 条任务
  python3 bench/run.py trigger              # 触发测试，阈值不过则退出码 1
"""
import argparse
import json
import os
import random
import re
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BENCH = ROOT / "bench"

MODEL = os.environ.get("BENCH_MODEL", "claude-sonnet-5-5")
JOBS = int(os.environ.get("BENCH_JOBS", "8"))
CLI = os.environ.get("BENCH_CLI", "claude")
API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
AUTH_TOKEN = os.environ.get("ANTHROPIC_AUTH_TOKEN", "")
BASE_URL = os.environ.get("ANTHROPIC_BASE_URL", "https://api.anthropic.com").rstrip("/")
USE_API = bool(AUTH_TOKEN or API_KEY)
HAS_TOOLS = not USE_API  # API 模式不给执行组文件工具

# 9 维 rubric 权重（维度 8 由实跑换算，不由评委打）
WEIGHTS = {1: 7, 2: 12, 3: 12, 4: 6, 5: 18, 6: 4, 7: 12, 9: 6}


def call_api(prompt, timeout=300):
    import urllib.request

    body = json.dumps(
        {
            "model": MODEL,
            "max_tokens": 8192,
            "messages": [{"role": "user", "content": prompt}],
        }
    ).encode()
    headers = {"anthropic-version": "2023-06-01", "content-type": "application/json"}
    if AUTH_TOKEN:
        headers["authorization"] = f"Bearer {AUTH_TOKEN}"
    else:
        headers["x-api-key"] = API_KEY
    req = urllib.request.Request(BASE_URL + "/v1/messages", data=body, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = json.loads(resp.read())
    return "".join(block.get("text", "") for block in data.get("content", []))


def parse_stream(stdout):
    """从 claude stream-json 里提取最终文本和工具调用摘要。"""
    texts, tools = [], []
    for line in stdout.splitlines():
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            continue
        if event.get("type") == "assistant":
            for block in event.get("message", {}).get("content", []):
                if block.get("type") == "text" and block.get("text"):
                    texts.append(block["text"])
                elif block.get("type") == "tool_use":
                    args = json.dumps(block.get("input", {}), ensure_ascii=False)
                    tools.append(f"{block.get('name')}: {args[:300]}")
        elif event.get("type") == "result" and event.get("result"):
            texts.append(event["result"])
    return "\n".join(texts).strip(), tools


def call_cli(prompt, cwd, timeout=600, tools=True):
    cmd = [CLI, "-p", "--model", MODEL]
    if tools:
        cmd += ["--output-format", "stream-json", "--verbose", "--dangerously-skip-permissions"]
    proc = subprocess.run(
        cmd, input=prompt, text=True, capture_output=True, timeout=timeout, cwd=cwd
    )
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr[-2000:] or f"exit {proc.returncode}")
    return parse_stream(proc.stdout) if tools else (proc.stdout.strip(), [])


def call_model(prompt, cwd, timeout=600, tools=False):
    if USE_API:
        return call_api(prompt, timeout=timeout), []
    return call_cli(prompt, cwd, timeout=timeout, tools=tools)


def extract_json(text):
    match = re.search(r"```json\s*(.*?)\s*```", text, re.S)
    if match:
        text = match.group(1)
    start = text.find("{")
    if start == -1:
        raise ValueError(f"no JSON in judge output: {text[:300]}")
    obj, _ = json.JSONDecoder().raw_decode(text[start:])
    return obj


def excerpt(text, limit):
    """截取前 limit 字；超长时明确标注，避免评委把截断当成产出中断。"""
    if len(text) <= limit:
        return text
    return text[:limit] + "\n\n…（节选止；后续内容因长度省略，不代表产出中断）"


# ---------------------------------------------------------------- 实跑


def load_tasks(skills, mode):
    tasks = []
    for path in sorted((BENCH / "tasks").glob("potato-*.json")):
        if skills and path.stem not in skills:
            continue
        items = json.loads(path.read_text(encoding="utf-8"))
        if mode == "smoke":
            items = items[:1]
        tasks.extend(items)
    return tasks


def build_prompt(task, group):
    parts = ["你是执行任务的 agent。"]
    if task.get("files"):
        src = BENCH / "tasks" / "files" / task["files"]
        if src.exists():
            parts.append("## 任务文件")
            for path in sorted(src.rglob("*")):
                if path.is_file():
                    rel = path.relative_to(src)
                    parts.append(f"--- 文件: {rel} ---\n{path.read_text(encoding='utf-8')}")
    if not HAS_TOOLS:
        parts.append("（你无法修改文件；请给出完整产物或可直接执行的命令。）")
    if group == "s0":
        skill_md = (ROOT / "skills" / task["skill"] / "SKILL.md").read_text(encoding="utf-8")
        parts.append(f"## 技能指引（必须严格遵循）\n{skill_md}")
    parts.append(f"## 用户请求\n{task['prompt']}")
    return "\n\n".join(parts)


def run_one(task, group, run_root):
    outdir = run_root / task["skill"] / task["id"] / group
    outdir.mkdir(parents=True, exist_ok=True)
    if task.get("files"):
        src = BENCH / "tasks" / "files" / task["files"]
        if src.exists():
            shutil.copytree(src, outdir, dirs_exist_ok=True)
    started = time.time()
    answer, tool_log = call_model(build_prompt(task, group), cwd=outdir, timeout=600, tools=True)
    elapsed = time.time() - started
    (outdir / "ANSWER.md").write_text(answer, encoding="utf-8")
    meta = {"model": MODEL, "elapsed_s": round(elapsed, 1), "tools": tool_log}
    (outdir / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2))
    return {"task": task, "group": group, "answer": answer, "tools": tool_log}


def judge_checks(task, run):
    checks = "\n".join(f"{i + 1}. {c}" for i, c in enumerate(task["checks"]))
    tools = json.dumps(run["tools"], ensure_ascii=False)[:3000] if run["tools"] else "（无）"
    prompt = f"""你是独立评委。逐条判断 agent 的产出是否满足检查项，只依据产出和它做过的事，不放水、不臆测。

## 用户请求
{task["prompt"]}

## 检查项
{checks}

## agent 产出
{excerpt(run["answer"], 12000)}

## agent 调用过的工具
{tools}

只输出 JSON：{{"checks":[{{"index":1,"passed":true,"reason":"一句话"}}]}}"""
    data = extract_json(call_model(prompt, cwd=run_root_dir(), timeout=300)[0])
    passed = [bool(item.get("passed")) for item in data.get("checks", [])]
    return passed + [False] * (len(task["checks"]) - len(passed))


def run_root_dir():
    return BENCH


RUBRIC = """维度与权重：
1 Frontmatter质量(7)：name规范；description写清做什么、何时用、含触发词、关键信息在前250字符
2 工作流清晰度(12)：步骤可执行、有序号、每步有输入输出
3 失败模式编码(12)：脆弱步骤写出「如果X失败→Y」的分支和兜底；只写正向流程扣分
4 检查点设计(6)：不可逆或对外动作前有显性确认标记
5 可执行具体性(18)：有具体参数、格式、示例；软化措辞多则扣分
6 资源整合度(4)：引用正确可达
7 整体架构(12)：层次清晰、不冗余；正文≤500行
9 反例与黑名单(6)：真实踩过的坑和高风险动作有明文禁令
每个维度打 1-10 分；维度 8（实测表现）不用你打。"""


def judge_rubric(skill, samples):
    skill_md = (ROOT / "skills" / skill / "SKILL.md").read_text(encoding="utf-8")
    joined = "\n\n".join(
        f"### 样本 {i}/{len(samples)}\n{excerpt(s, 8000)}"
        for i, s in enumerate(samples, 1)
    )
    prompt = f"""你是独立评委，按 9 维 rubric 给这个技能做读评。

{RUBRIC}

## SKILL.md
{skill_md}

## 带技能执行的产出摘录（每个样本最多 8000 字，超长会标注「节选止」，节选止不代表产出中断）
{joined}

只输出 JSON：{{"1":8,"2":7,"3":6,"4":5,"5":8,"6":7,"7":7,"9":6,"notes":"最大短板一句话"}}"""
    data = extract_json(call_model(prompt, cwd=BENCH, timeout=300)[0])
    return {int(k): float(v) for k, v in data.items() if str(k).isdigit()}, data.get("notes", "")


def cmd_bench(args):
    mode = args.mode
    stamp = datetime.now().strftime("%Y%m%d-%H%M")
    run_root = BENCH / "runs" / f"{mode}-{stamp}"
    tasks = load_tasks(args.skills, mode)
    if not tasks:
        sys.exit("no tasks")
    print(f"[bench] {len(tasks)} tasks x 2 groups, model={MODEL}, jobs={JOBS}")

    runs, failures = {}, {}

    def work(task, group):
        return task["id"], group, run_one(task, group, run_root)

    with ThreadPoolExecutor(max_workers=JOBS) as pool:
        futures = [pool.submit(work, t, g) for t in tasks for g in ("s0", "x")]
        for future in as_completed(futures):
            tid, group, run = future.result()
            runs[(tid, group)] = run
            print(f"  ran {tid}/{group}")

    def judge_work(task):
        results = {}
        for group in ("s0", "x"):
            passed = judge_checks(task, runs[(task["id"], group)])
            (run_root / task["skill"] / task["id"] / group / "checks.json").write_text(
                json.dumps(passed), encoding="utf-8"
            )
            results[group] = passed
        return task["id"], results

    with ThreadPoolExecutor(max_workers=JOBS) as pool:
        for tid, results in pool.map(judge_work, tasks):
            failures[tid] = results

    by_skill = {}
    for task in tasks:
        by_skill.setdefault(task["skill"], []).append(task)

    rubric_scores = {}
    with ThreadPoolExecutor(max_workers=min(4, len(by_skill))) as pool:
        def rubric_work(skill):
            samples = [
                runs[(t["id"], "s0")]["answer"]
                for t in by_skill[skill]
            ]
            return skill, judge_rubric(skill, samples)

        for skill, result in pool.map(rubric_work, list(by_skill)):
            rubric_scores[skill] = result

    lines = [
        "# potato-skills bench results",
        "",
        f"- 日期：{datetime.now().strftime('%Y-%m-%d')}",
        f"- 模型：{MODEL}",
        f"- 模式：{mode}（{'每技能 1 条任务' if mode == 'smoke' else '每技能 3 条任务'}，带技能 s0 vs 裸跑 x）",
        f"- 后端：{'API（执行组无工具）' if USE_API else 'claude CLI（执行组可读写目录）'}",
        f"- 原始产出：`bench/runs/{mode}-{stamp}/`",
        "",
        "> 结果由 LLM 评委判定，固定模型与 rubric，仍有噪声；跨时间对比必须锁定同一 judge 模型。",
        "",
        "## 汇总",
        "",
        "| 技能 | 带技能通过 | 裸跑通过 | 对裸跑增益 | dim8 实测 | 9 维总分 | 最大短板 |",
        "| --- | --- | --- | --- | --- | --- | --- |",
    ]
    detail_rows = []
    for skill in sorted(by_skill):
        tasks_s = by_skill[skill]
        s0_pass = sum(sum(failures[t["id"]]["s0"]) for t in tasks_s)
        x_pass = sum(sum(failures[t["id"]]["x"]) for t in tasks_s)
        total = sum(len(t["checks"]) for t in tasks_s)
        wins = draws = losses = 0
        for t in tasks_s:
            a = sum(failures[t["id"]]["s0"])
            b = sum(failures[t["id"]]["x"])
            if a > b:
                wins += 1
            elif a < b:
                losses += 1
            else:
                draws += 1
        ratio = s0_pass / total if total else 0
        dim8 = round(ratio * 10, 1)
        if losses > wins + draws:
            dim8 = min(dim8, 3.0)
        elif draws + losses >= wins and not losses > wins + draws:
            if wins <= losses:
                dim8 = min(dim8, 6.0)
        scores, note = rubric_scores[skill]
        weighted = sum(scores.get(d, 0) * w for d, w in WEIGHTS.items()) / 10
        total_score = round(weighted + dim8 * 23 / 100, 1)
        short_note = (note or "-").replace("|", "｜")
        if len(short_note) > 80:
            short_note = short_note[:80] + "…"
        lines.append(
            f"| {skill} | {s0_pass}/{total} | {x_pass}/{total} | "
            f"{wins}胜{draws}平{losses}负 | {dim8} | {total_score} | {short_note} |"
        )
        for t in tasks_s:
            detail_rows.append(
                f"| {t['id']} | {sum(failures[t['id']]['s0'])}/{len(t['checks'])} | "
                f"{sum(failures[t['id']]['x'])}/{len(t['checks'])} |"
            )
    lines += ["", "## 明细", "", "| 任务 | 带技能 | 裸跑 |", "| --- | --- | --- |", *detail_rows]
    (BENCH / "RESULTS.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines[:8]))
    print(f"[bench] RESULTS.md written ({len(tasks)} tasks)")


# ---------------------------------------------------------------- 触发测试


def parse_frontmatter(text):
    match = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    fields = {}
    for line in (match.group(1) if match else "").splitlines():
        if ": " in line:
            key, value = line.split(": ", 1)
            fields[key.strip()] = value.strip().strip('"')
    return fields


def cmd_trigger(args):
    cases = json.loads((BENCH / "trigger" / "cases.json").read_text(encoding="utf-8"))
    skills = []
    for path in sorted((ROOT / "skills").glob("*/SKILL.md")):
        fm = parse_frontmatter(path.read_text(encoding="utf-8"))
        if fm.get("name"):
            skills.append((fm["name"], fm.get("description", "")))
    random.Random(42).shuffle(skills)
    listing = "\n".join(f"- {name}：{desc}" for name, desc in skills)
    print(f"[trigger] {len(cases)} cases, {len(skills)} skills, model={MODEL}")

    def ask(case):
        prompt = f"""下面是当前可用的 skill 清单（名称：说明）：
{listing}

用户说：「{case['query']}」
你会加载哪个 skill 来处理？只回答 skill 名称；觉得都不需要就回答「无」。"""
        answer = call_model(prompt, cwd=BENCH, timeout=300)[0]
        return case, answer

    results = []
    with ThreadPoolExecutor(max_workers=JOBS) as pool:
        for case, answer in pool.map(ask, cases):
            picked = next((name for name, _ in skills if name in answer), "无")
            results.append({**case, "picked": picked})

    lines = [
        "# 触发测试结果",
        "",
        f"- 日期：{datetime.now().strftime('%Y-%m-%d')}，模型：{MODEL}",
        "",
        "| 技能 | 正例命中 | 反例误触 |",
        "| --- | --- | --- |",
    ]
    failed = []
    for name, _ in sorted(skills):
        pos = [r for r in results if r["skill"] == name and r["should_trigger"]]
        neg = [r for r in results if r["skill"] == name and not r["should_trigger"]]
        hit = sum(1 for r in pos if r["picked"] == name)
        fire = sum(1 for r in neg if r["picked"] == name)
        hit_rate = hit / len(pos) if pos else 1.0
        fire_rate = fire / len(neg) if neg else 0.0
        lines.append(f"| {name} | {hit}/{len(pos)} ({hit_rate:.0%}) | {fire}/{len(neg)} ({fire_rate:.0%}) |")
        if hit_rate < 0.8 or fire_rate > 0.2:
            failed.append(name)

    (BENCH / "trigger" / "RESULTS.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    if failed:
        print(f"[trigger] FAIL: {', '.join(failed)}（正例命中 <80% 或反例误触 >20%）")
        return 1
    print("[trigger] PASS")
    return 0


def main():
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="cmd", required=True)
    bench = sub.add_parser("bench")
    bench.add_argument("--mode", choices=["smoke", "full"], default="smoke")
    bench.add_argument("--skills", nargs="*", default=None)
    sub.add_parser("trigger")
    args = parser.parse_args()
    if args.cmd == "bench":
        cmd_bench(args)
        return 0
    return cmd_trigger(args)


if __name__ == "__main__":
    sys.exit(main())
