---
name: potato-sharpen
description: 挖深要求。用户输入 /potato-sharpen，或要求写得太浅、结果一眼是通用套路时使用。先问领域专家会做哪些你没要求的事，再按四问改写提示词。
---

# /potato-sharpen 要更深版本，不是更大版本

放大体量归 /potato-delusional，这里只加纵深。

## 做法

1. 先说清这条要求默认会得到什么：通用、表面、谁都能交的版本。
2. 逐条写出四问，每问落到具体名字，不许写「更专业一点」：
   - 这个领域的顶尖专家在这里会做哪些我没要求的事
   - 他们会从什么最原始的材料入手，而不是别人已经替我消化过的
   - 他们会用哪些具体的方法和工具
   - 除了你或我之外，什么能证明结果是对的：测试、数据、实物、第三方
3. 按四问改写提示词，四样都要进去。
4. 把选择分两类：
   - 能用实验定：要求 agent 先做小原型跑一遍，按观察结果推荐一个
   - 实验定不了（产品取向、口味、取舍）：列出来交给我决定，不许替我选
5. 改写完停下，把提示词给我看，问要不要执行。

## 边界

- 原型只用来判决一个选择，能一次跑通就不搭脚手架，跑完不进主流程（对应 /potato-plain-first）。
- 想法说不清先用 /potato-interview；说清了但要求浅，才用这里。
- 和 /potato-delusional 串行：先放大体量，再挖纵深，不要各改一版。

## 原始提示词

> I want a deeper version of this task, not a bigger one. Before rewriting it, do four things: say what a top professional in this field would do here that I'm not asking for; name the rawest material they would start from instead of what has already been digested for me; name the specific methods and tools they would use; say what, other than you or me, would show the result is right. Then rewrite my prompt to ask for exactly that. Have the rewritten prompt ask the agent to prototype any choice an experiment can settle and recommend an option based on what it observed. Leave product or preference choices that no experiment can settle for me to make.

中文版：

> 我要的是这个任务的更深版本，不是更大版本。改写之前先做四件事：说出这个领域的顶尖专家在这里会做哪些我没要求的事；说出他们会从什么最原始的材料入手，而不是别人已经替我消化过的；说出他们会用哪些具体方法和工具；说出除了你或我之外，什么能证明结果是对的。然后按这个改写我的提示词。让改写后的提示词要求 agent 对能用实验判决的选择做原型验证并按观察结果推荐一项，无法用实验判决的产品或偏好选择留给我决定。
