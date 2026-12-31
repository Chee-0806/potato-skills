---
name: interrogate
description: "Use for \"interrogate\", \"adversarial review\", \"multi-model review\", \"challenge this\", \"stress test this code\", \"find blind spots\", or \"tear this apart\". Adversaries try to break a change or design, and only findings proven by a run survive."
disable-model-invocation: true
---

这是 pstack 的全局入口。跨项目使用时，始终按本技能的安装路径查找配套文件。先用 Read 读取 ${CLAUDE_SKILL_DIR}/../poteto-mode/references/pstack/docs/harness/claude-code.md，再完整读取 ${CLAUDE_SKILL_DIR}/../poteto-mode/references/pstack/skills/interrogate/SKILL.md，按原文处理用户请求。以原文目录解析相对路径。只在该 pstack 目录中查找配套技能。缺少文件时说明限制并停下，不替换成其他专家的同名技能。本包提供以下 pstack 命令。

/how、/why、/blast-radius、/arena、/interrogate、/swarm、/poteto-mode、/setup-pstack、/poteto-help
