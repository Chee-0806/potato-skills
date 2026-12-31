"""在隔离的 Claude Code 项目中验证写作总入口是否真的读过审稿方法。"""

import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile


REQUIRED = {"potato-writing-write", "potato-writing-review"}
SKILLS = Path(__file__).resolve().parents[1] / "skills"
INTERVIEW = "我想发篇文章，写我做开源一边盼人用、一边又怕收到消息的事。先采访我。"
DRAFT = (
    "第一次收到反馈，我点开就合上了。里面是给我的感谢信。我没想好回什么。"
    "写给我的朋友看，就写到这，用第一人称，别编原因。确认了，请写完自查，只给正文。"
)
DIRECT = (
    "写个发给朋友的短文。第一回做公开分享，我提前背了好久。台下第一个提问我就答不上来。"
    "到这里为止。第一人称，直接出正文。"
)


def verified_reads(events, directory):
    """只认匹配项目内文件路径、调用 ID 和完整文件内容的成功 Read。"""
    pending = {}
    loaded = set()
    for item in events:
        if item.get("type") == "tool_use" and item.get("name") == "Read":
            path = Path(item["input"]["file_path"])
            if not path.is_absolute():
                path = directory.parent.parent / path
            for name in REQUIRED:
                target = directory / name / "SKILL.md"
                if path.resolve() == target.resolve():
                    pending[item["id"]] = target
        if item.get("type") == "tool_result":
            target = pending.pop(item["tool_use_id"], None)
            content = item.get("content")
            if target and not item.get("is_error") and isinstance(content, str):
                text = re.sub(r"^ *\d+\t", "", content, flags=re.MULTILINE)
                if target.read_text(encoding="utf-8").strip() == text.strip():
                    loaded.add(target.parent.name)
    return loaded


def session_events(lines):
    events = []
    for line in lines:
        doc = json.loads(line)
        content = doc.get("message", {}).get("content")
        if doc.get("type") in ("assistant", "user") and isinstance(content, list):
            events.extend(content)
    return events


def run(messages):
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp).resolve()
        home, work = base / "home", base / "work"
        home.mkdir()
        directory = work / ".claude" / "skills"
        for skill in SKILLS.glob("potato-writing*"):
            shutil.copytree(skill, directory / skill.name)
        env = {
            k: v
            for k, v in os.environ.items()
            if k
            in (
                "PATH",
                "LANG",
                "TERM",
                "TMPDIR",
                "LC_ALL",
                "NO_PROXY",
                "HTTP_PROXY",
                "HTTPS_PROXY",
            )
            or k.startswith("ANTHROPIC_")
        }
        env.update(
            HOME=str(home),
            CLAUDE_CONFIG_DIR=str(home / ".claude"),
            CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC="1",
            DISABLE_AUTOUPDATER="1",
        )
        command = [
            "claude",
            "-p",
            "--output-format",
            "json",
            "--model",
            os.getenv("BENCH_MODEL", "sonnet"),
            "--tools",
            "Read",
            "--allowedTools",
            "Read(./**)",
            "--permission-mode",
            "dontAsk",
            "--strict-mcp-config",
            "--mcp-config",
            '{"mcpServers":{}}',
        ]
        session = None
        cursor = 0
        for index, message in enumerate(messages):
            result = subprocess.run(
                command + (["--resume", session] if session else []),
                input=message if session else "/potato-writing " + message,
                cwd=work,
                env=env,
                capture_output=True,
                text=True,
                timeout=180,
                check=True,
            )
            reply = json.loads(result.stdout)
            if reply.get("is_error") or (session and session != reply["session_id"]):
                raise RuntimeError("请求失败或会话未接续")
            session = reply["session_id"]
            (log,) = (home / ".claude/projects").glob(f"*/{session}.jsonl")
            lines = log.read_text(encoding="utf-8").splitlines()
            events = session_events(lines[cursor:])
            cursor = len(lines)
            if index == 0:
                body = (
                    (directory / "potato-writing/SKILL.md")
                    .read_text(encoding="utf-8")
                    .split("---\n", 2)[2]
                    .strip()
                )
                if not any(body in event.get("text", "") for event in events):
                    raise RuntimeError("无法确认总入口展开")
            loaded = verified_reads(events, directory)
            expected = REQUIRED if index == len(messages) - 1 else set()
            print(
                session,
                list(reply["modelUsage"]),
                sorted(loaded),
                reply["result"],
                flush=True,
            )
            if loaded != expected:
                raise RuntimeError(
                    f"第 {index + 1} 轮加载记录不符，预期 {sorted(expected)}"
                )


if __name__ == "__main__":
    run([INTERVIEW, DRAFT])
    run([DIRECT])
