#!/usr/bin/env python3
"""potato-skills 仓库一致性检查（纯标准库）。任何一项失败退出码为 1。

检查项：
  frontmatter      每个 SKILL.md 有 name/description，name 与目录名一致
  structure        每个 SKILL.md 含做法、可复制提示词、来源，手动技能有调用标记
  trigger-phrase   description 含「/potato-<name>」触发短语
  readme-table     README 能力表与 skills/ 目录一一对应
  skill-counts     首页、插件市场和传入的 GitHub About 中的技能总数与目录一致
  relative-links   文档中的相对链接、标题和显式锚点可达
  bench-coverage   bench 任务与触发用例数量达标
  version-tag      发布标签与清单一致，开发版允许领先最近的标签
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ROOT / "skills"


def read(path):
    return path.read_text(encoding="utf-8")


def parse_frontmatter(text):
    match = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    fields = {}
    for line in (match.group(1) if match else "").splitlines():
        if ": " in line:
            key, value = line.split(": ", 1)
            fields[key.strip()] = value.strip().strip('"')
    return fields


def skill_files():
    return sorted(SKILLS.glob("*/SKILL.md"))


def check_frontmatter():
    errors = []
    for path in skill_files():
        fields = parse_frontmatter(read(path))
        folder = path.parent.name
        if not fields.get("name"):
            errors.append(f"{path.relative_to(ROOT)}: missing name")
        elif fields["name"] != folder:
            errors.append(f"{path.relative_to(ROOT)}: name {fields['name']!r} != folder {folder!r}")
        if not fields.get("description"):
            errors.append(f"{path.relative_to(ROOT)}: missing description")
    return errors


def check_structure():
    errors = []
    for path in skill_files():
        text = read(path)
        for section in ("## 做法", "## 可复制提示词", "## 来源"):
            if section not in text:
                errors.append(f"{path.relative_to(ROOT)}: missing {section}")
        source = text.partition("## 来源")[2].strip()
        if not re.match(r"\*\*(原版翻译|方法提炼|社区扩展|项目原创)\*\*", source) or "](https://" not in source:
            errors.append(f"{path.relative_to(ROOT)}: missing provenance or source link")
        fields = parse_frontmatter(text)
        manual = fields.get("disable-model-invocation", "false")
        if manual not in ("true", "false") or (manual == "true") != ("仅在用户明确调用" in fields.get("description", "")):
            errors.append(f"{path.relative_to(ROOT)}: invocation flag conflicts with description")
    return errors


def check_trigger_phrase():
    errors = []
    for path in skill_files():
        fields = parse_frontmatter(read(path))
        name = fields.get("name", "")
        if name and f"/{name}" not in fields.get("description", ""):
            errors.append(
                f"{path.relative_to(ROOT)}: description missing trigger phrase /{name}"
            )
    return errors


def check_readme_table():
    errors = []
    readme = read(ROOT / "README.md")
    linked = set(re.findall(r"\]\(skills/([A-Za-z0-9_-]+)/SKILL\.md\)", readme))
    actual = {path.parent.name for path in skill_files()}
    for missing in sorted(actual - linked):
        errors.append(f"README.md: skill {missing!r} missing from ability table")
    for extra in sorted(linked - actual):
        errors.append(f"README.md: table lists {extra!r} but its SKILL.md is missing")
    return errors


def check_skill_counts():
    """核对公开介绍中的技能总数，不检查历史评测记录。"""
    try:
        manifest = json.loads(read(ROOT / ".claude-plugin" / "marketplace.json"))
        description = manifest["plugins"][0]["description"]
        market_description = manifest["metadata"]["description"]
    except (KeyError, IndexError, TypeError, json.JSONDecodeError) as exc:
        return [f"marketplace.json invalid: {exc}"]
    sources = {
        "README.md": re.sub(r"```.*?```", "", read(ROOT / "README.md"), flags=re.S),
        "marketplace.json plugin": description,
        "marketplace.json metadata": market_description,
    }
    if "POTATO_GITHUB_ABOUT" in os.environ:
        sources["GitHub About"] = os.environ["POTATO_GITHUB_ABOUT"]
    expected = len(skill_files())
    errors = []
    pattern = r"(\d+)\s*个\s*(?:可复用的\s*)?(?:中文\s*)?(?:技能|Agent\s*Skills?|Skills?)"
    for source, text in sources.items():
        if not isinstance(text, str) or not text.strip():
            errors.append(f"{source}: empty description")
            continue
        for count in re.findall(pattern, text, re.I):
            if int(count) != expected:
                errors.append(f"{source}: says {count} skills, found {expected} in skills/")
    return errors


def documentation_files():
    # 评测输入可能故意写错路径，运行产物也不属于项目文档。
    for folder in (ROOT, ROOT / ".github", ROOT / "installer", ROOT / "bench", ROOT / "bench/trigger"):
        yield from folder.glob("*.md")
    yield from SKILLS.rglob("*.md")


def markdown_anchors(text):
    """覆盖仓库当前使用的独立 HTML 锚点及普通 Markdown 标题。"""
    anchors = set(re.findall(r"""<a\s+(?:id|name)=["']([^"']+)["']""", text, re.I))
    for title in re.findall(r"^#{1,6}[ \t]+(.+)$", text, re.M):
        slug = re.sub(r"[^\w -]", "", title.strip().lower()).replace(" ", "-")
        anchors.add(slug)
    return anchors


def check_relative_links():
    errors = []
    docs = {path: re.sub(r"```.*?```", "", read(path), flags=re.S)
            for path in documentation_files()}
    anchors = {path: markdown_anchors(text) for path, text in docs.items()}
    for path, text in docs.items():
        for target in re.findall(r"\]\(([^)\s]+)\)", text):
            if target.startswith(("http://", "https://", "mailto:")):
                continue
            relative, _, fragment = target.partition("#")
            dest = (path.parent / unquote(relative)).resolve() if relative else path
            if not dest.exists():
                errors.append(f"{path.relative_to(ROOT)}: broken link {target!r}")
            elif fragment and dest in anchors and unquote(fragment) not in anchors[dest]:
                errors.append(f"{path.relative_to(ROOT)}: missing anchor {target!r}")
    return errors


def check_version_tag():
    try:
        version = json.loads(read(ROOT / ".claude-plugin" / "marketplace.json"))[
            "plugins"
        ][0]["version"]
    except (KeyError, IndexError, json.JSONDecodeError) as exc:
        return [f"marketplace.json invalid: {exc}"]
    try:
        tag = subprocess.run(
            ["git", "-C", str(ROOT), "describe", "--tags", "--abbrev=0", "--match", "v*"],
            capture_output=True,
            text=True,
            check=True,
        ).stdout.strip()
    except (subprocess.CalledProcessError, FileNotFoundError):
        return ["no git tag matching v* (version-tag check needs tags)"]
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        return [f"invalid marketplace version {version!r}"]
    ref = os.environ.get("GITHUB_REF", "")
    if ref.startswith("refs/tags/") and ref != "refs/tags/v" + version:
        return [f"release ref {ref!r} must match marketplace version {version!r}"]
    if tag.lstrip("v") != version:
        # Before release the manifest can advance one minor version.
        parts = tag.lstrip("v").split(".")
        if len(parts) == 3 and all(x.isdigit() for x in parts):
            next_minor = f"{parts[0]}.{int(parts[1]) + 1}.0"
            if version == next_minor and not ref.startswith("refs/tags/"):
                return []
        return [f"marketplace version {version!r} != latest tag {tag!r}"]
    return []


def check_bench_coverage():
    errors = []
    try:
        cases = json.loads(read(ROOT / "bench" / "trigger" / "cases.json"))
    except (OSError, json.JSONDecodeError) as exc:
        return [f"bench/trigger/cases.json invalid: {exc}"]
    known = {path.parent.name for path in skill_files()}
    for case in cases:
        if (case.get("skill") not in known or type(case.get("should_trigger")) is not bool
                or not isinstance(case.get("query"), str) or not case["query"].strip()):
            errors.append(f"invalid trigger case: {case!r}")
    ids = set()
    for path in skill_files():
        skill = path.parent.name
        if parse_frontmatter(read(path)).get("disable-model-invocation") == "true":
            for case in cases:
                if case.get("skill") != skill:
                    continue
                command = case["query"].strip().split(maxsplit=1)[0] if case.get("query") else ""
                if case["should_trigger"] != (command == "/" + skill):
                    errors.append(f"{skill}: expected explicit command only: {case['query']}")
        positive = sum(
            1 for c in cases if c.get("skill") == skill and c.get("should_trigger") is True
        )
        negative = sum(
            1 for c in cases if c.get("skill") == skill and c.get("should_trigger") is False
        )
        if positive < 5 or negative < 5:
            errors.append(
                f"{skill}: trigger cases need >=5 positive and >=5 negative (got {positive}/{negative})"
            )
        task_file = ROOT / "bench" / "tasks" / f"{skill}.json"
        if not task_file.exists():
            errors.append(f"{skill}: missing {task_file.relative_to(ROOT)}")
            continue
        try:
            tasks = json.loads(read(task_file))
        except json.JSONDecodeError as exc:
            errors.append(f"{task_file.relative_to(ROOT)}: invalid JSON: {exc}")
            continue
        if not isinstance(tasks, list) or len(tasks) < 2:
            errors.append(
                f"{task_file.relative_to(ROOT)}: need >=2 tasks (got {len(tasks) if isinstance(tasks, list) else 0})"
            )
            continue
        for task in tasks:
            tid = task.get("id", "")
            if task.get("skill") != skill or not re.fullmatch(r"[a-z0-9-]+", tid) or tid in ids:
                errors.append(f"{skill}: invalid skill or duplicate/invalid id {tid!r}")
            ids.add(tid)
            turns = task.get("turns", [])
            if not isinstance(turns, list) or not all(isinstance(t, str) and t.strip() for t in turns):
                errors.append(f"{tid}: invalid follow-up turns")
            if task.get("verifier") not in (None, "csv", "count", "errors"):
                errors.append(f"{tid}: unknown verifier")
            if task.get("files") or task.get("verifier"):
                folder = task.get("files", "")
                if not re.fullmatch(r"[a-z0-9-]+", folder) or not (task_file.parent / "files" / folder).is_dir():
                    errors.append(f"{tid}: invalid input folder")
            checks = task.get("checks") or []
            for i in task.get("requires_web", []):
                if type(i) is not int or not 1 <= i <= len(checks):
                    errors.append(f"{tid}: invalid web check index {i!r}")
            if len(checks) < 4:
                errors.append(
                    f"{task_file.relative_to(ROOT)}/{task.get('id', '?')}: need >=4 checks (got {len(checks)})"
                )
    return errors


CHECKS = {
    "frontmatter": check_frontmatter,
    "structure": check_structure,
    "trigger-phrase": check_trigger_phrase,
    "readme-table": check_readme_table,
    "skill-counts": check_skill_counts,
    "relative-links": check_relative_links,
    "bench-coverage": check_bench_coverage,
    "version-tag": check_version_tag,
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", choices=sorted(CHECKS), help="run a single check")
    args = parser.parse_args()
    selected = {args.only: CHECKS[args.only]} if args.only else CHECKS
    failed = 0
    for name, fn in selected.items():
        errors = fn()
        if errors:
            failed += 1
            print(f"FAIL {name}")
            for error in errors:
                print(f"  - {error}")
        else:
            print(f"OK   {name}")
    print(f"\n{len(selected) - failed}/{len(selected)} checks passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
