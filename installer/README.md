# Potato Skills 安装指南

| 想怎么用 | 选哪种 | 要留意什么 |
| --- | --- | --- |
| 在多个项目里用 Claude Code | [全局版](#全局安装与更新) | 直接从四个上游安装，保留已有冲突项。部分 pstack 命令还要读目录外的文件 |
| 只给当前项目装，或需要 pstack 的配套资料 | [项目版](#项目安装) | 固定上游版本，写入项目的 `.claude/`。同名文件有差异时会停止（指定的旧版升级除外） |
| 只用产品发现、Router 或写作 | [单独安装中文技能](#只装中文技能) | 产品发现请从 GitHub 安装，v1.12.1 中文包尚未收录 |

当前源码的两种精选安装都选了 [49 个用户入口](../README.md#精选清单)和 3 个流程依赖。装过其他版本的用户可以先看[怎么核对来源](#核对来源)。

## 全局安装与更新

需要 Bash、Git、Node.js 22.20+（含 npx），并能访问 GitHub 和 npm 公共包。无需登录 npm。

直接安装可以用[首页的一行命令](../README.md#安装)。想先看冲突，在没有同名文件的目录下载脚本并预览。如果已下载仓库，在仓库根目录只运行第二行。

```bash
curl -fsSL https://raw.githubusercontent.com/Chee-0806/potato-skills/main/install.sh -o install.sh
bash install.sh --dry-run
```

确认预览后，在脚本所在目录运行 `bash install.sh`，默认全局安装，也可显式加 `--global`。全新安装时，脚本分四次调用 `npx skills add`，用 `--skill` 点名，使用 `--global --agent claude-code --symlink`。

| 官方仓库 | 全局选中的目录 | 数量 |
| --- | --- | ---: |
| [Chee-0806/potato-skills](https://github.com/Chee-0806/potato-skills) | 23 个中文技能 | 23 |
| [mattpocock/skills](https://github.com/mattpocock/skills) | 15 个入口及 `grilling`，只从这里选 `tdd` | 16 |
| [cursor/plugins](https://github.com/cursor/plugins/tree/main/harness/pstack/claude-code) | 只在 pstack 的 Claude Code 子目录中选择 | 9 |
| [EveryInc/compound-engineering-plugin](https://github.com/EveryInc/compound-engineering-plugin) | `ce-plan`、`ce-compound` 及 `ce-doc-review`、`ce-bakeoff` | 4 |

**安装位置。** 在空环境成功安装全部四组后，skills CLI 将 52 个目录放到 `~/.agents/skills/`，并在 `~/.claude/skills/` 建符号链接。设置了 `CLAUDE_CONFIG_DIR` 时链接位于该目录的 `skills/` 下。中途网络出错时，已装好的组会保留，重跑只补缺项。

### 更新全局技能

用 `npx skills check -g` 查看变化。运行 `npx skills update` 选 `Global`，或直接运行 `npx skills update -g`，会更新所有受管的全局技能。只更新 Matt 这一来源可以用 `npx skills update -g --source mattpocock/skills`。上游可能改变触发条件或依赖。清单新增入口后重跑安装脚本。请勿用 `--discover` 代替重跑，它还会发现未精选的技能。

**工作流差异。** 全局安装会从各家上游获取原版，三个流程依赖也可能出现在技能列表里。遇到同名冲突，脚本保留原文件。每个技能的自动触发条件由上游决定。skills CLI 只安装技能目录，pstack 的 `/why`、`/blast-radius` 不引用 Claude Code 适配文档，其他七个入口会引用目录外的 [Claude Code 适配说明](https://github.com/cursor/plugins/blob/main/harness/pstack/claude-code/docs/harness/claude-code.md)。例如运行 `/how` 时可能找不到 `../../docs/harness/claude-code.md`。完整的 pstack 配套资料和 Agent 不随全局脚本安装。需要这些配套时可选[项目版](#项目安装)，并在新会话确认实际加载路径。

### 核对来源

假设你想用 Matt 的 `/tdd`，但以前安装过 pstack 的同名技能。在脚本所在目录运行 `bash install.sh --dry-run`。预览只查本地文件和来源记录，不下载、不改文件。

| 终端提示 | 含义 | 下一步 |
| --- | --- | --- |
| 同源跳过 | 来源记录和链接符合清单，未比对上游最新内容 | 要更新时用 `npx skills update -g tdd` |
| 保留 Magpie | 目录或链接指向 Magpie 技能库，脚本不会接管 | 到 Magpie 核对来源和分发目标，留意「链接失效」提示 |
| 待选择 | 可能存在其他来源、手动副本、同名命令或不完整的链接 | 逐项看原因。保留原版可以不处理，只有提示可替换的项才能用 `--replace` |
| 目标仓库和选中名称 | 这些是待安装的缺项 | 确认后运行 `bash install.sh` |

再用 `npx skills list -g` 查看全局安装记录。若要确认会话用的版本，在目标项目新开 Claude Code 会话，点名调用 `/tdd`，只请它说明第一步，不动代码。核对这次调用日志里的实际加载路径和技能正文。项目、插件或其他助手的同名入口可能来自另一份文件。只有回答、看不到路径或正文时，来源仍待核实。

### 单独替换

例如已有手动复制的旧 Router，想改用本仓库的版本，在脚本所在目录先预览，再确认执行。

```bash
bash install.sh --dry-run --replace potato-router
bash install.sh --replace potato-router
```

每次只处理点名的这一项，不补装其他技能。旧目录、链接和已有来源记录会备份到 `~/.agents/potato-backups/` 下的独立目录。备份中的 `agents`、`claude` 分别对应原来的两个位置。安装失败会尝试还原原目录和该技能的来源记录，随后用 `npx skills list -g` 核对来源记录。同名命令、Magpie 管理的链接和未知外部链接不能用此方式替换。

正常同源升级用 `npx skills update -g potato-router`。切换来源会影响共用该目录的其他助手。

## 项目安装

Claude Code 项目使用 Node.js 18+ 和 npm。安装器操作当前目录的 `.claude/`，在用户主目录运行时会停止。以下命令任选一种，末尾加 `--dry-run` 可预览。

**通过 npm 安装**时，在目标项目根目录执行。

```bash
npx potato-skills
```

**离线安装**时，先在有网络的电脑上运行 `npm pack potato-skills`。把得到的 `.tgz` 文件复制到目标电脑，在项目根目录使用实际的文件路径。以下以 1.11.0 版放在下载目录为例。

```bash
npx --offline --yes "file:$HOME/Downloads/potato-skills-1.11.0.tgz"
```

**从源码安装**时，需要 Git 和 GitHub 网络连接。将路径换成本仓库的实际位置。即便仅预览也会拉取固定版本的专家仓库。

```bash
npx --yes "file:../potato-skills"
```

### npm 提示找不到刚发布的版本

如果 npx 已显示新版本，确认后却报 `ETARGET`，可能是本地两份版本缓存更新时间不同。先运行 `npm view potato-skills@latest version --prefer-online` 刷新这个包的版本信息，核对 `npx potato-skills --version` 后再重试。无需清空全部 npm 缓存。

### 项目版如何确认装对了

1. 当前源码版会列出 49 个入口。已发布的 npm v1.11.0 有 48 个入口，不含 `/potato-discovery`。项目 `.claude/skills/` 另有 3 个内部依赖。`.claude/agents/` 有两个 pstack 助手，`.claude/potato-support/` 保存内部文件、清单和许可。
2. 在该项目新开 Claude Code 会话，试试 `/potato-router 已经写好规格，想拆成能独立验收的任务，只从项目已装入口中选，先别执行。` 应推荐 `/to-tickets`。手动技能未必出现在模型的自动技能列表里。
3. 也可以试 `/why 这个项目为什么选了现在的存储方案？只查证据，不改文件。` 核对实际读取的项目内 `.claude/potato-support/pstack/skills/why/SKILL.md`。核对加载来源和行为之后，才算在这台机器上验证了这个入口。
4. 首次使用 Matt 工程流程前核对项目任务系统，使用 pstack 前核对模型。需要时再主动调用 `/setup-matt-pocock-skills` 和 `/setup-pstack`。前者可能写项目配置，后者可能改用户级模型规则。安装命令不会执行它们。

### 已经装过怎么办

| 项目版操作 | 在项目根目录运行 |
| --- | --- |
| 预览安装和冲突 | `npx potato-skills --dry-run` |
| 查询本次安装器版本 | `npx potato-skills --version` |
| 从原版 v1.10.0 中文包升级 | `npx potato-skills --upgrade` |

`npx skills update -g` 不更新项目里的副本。

- 同版本重跑会保留相同文件。遇到项目内同名不同内容、链接占用目标或同名命令时，在写入前退出并提示冲突路径。请先比较本地改动。
- 项目里是原版 v1.10.0 中文包时，运行 `npx potato-skills --upgrade`。安装器核对旧 Router 的 5 个文件，全部与发布包一致才把整个目录备份到 `.claude/potato-support/backup-v1.10.0/potato-router/`，随后装入新版。可以先用 `--upgrade --dry-run` 预览。任何本地修改、其他版本、用户级安装或插件升级均不自动处理。
- 安装器只检查当前项目 `.claude/` 中相关的入口和目标目录。不会卸载或改动用户级技能、其他插件、上层目录的配置。另有同名插件时，请在新会话核对实际命令前缀和加载路径。
- 这些入口经过人工筛选和抽样验证。完整上游还包含其他分支，例如 CE 的实现阶段、pstack 的外部插件和多个模型配置。选择调用这些分支前另行检查依赖、授权和费用。

## 只装中文技能

这些方式只提供 Potato 的中文技能。插件命令的前缀以助手显示为准。

要用 [`/potato-discovery`](../skills/potato-discovery/SKILL.md)，从 GitHub 主分支安装。[中文 ZIP v1.12.1](../README.md#只装中文技能) 与 npm v1.11.0 都不含该入口。只需要它时，选择下面的 skills CLI 或手动安装方式即可。要让 Router 推荐产品发现技能，请一并使用 GitHub 主分支的 `potato-router`。

### Claude Code 插件

```text
/plugin marketplace add Chee-0806/potato-skills
/plugin install potato-skills@potato-skills
```

### skills CLI

只添加产品发现技能时，在目标项目中运行下面的命令，按提示选择助手和安装范围。

```bash
npx skills add Chee-0806/potato-skills --skill potato-discovery
```

想同时挑选多个中文技能时，运行下面的命令。

```bash
npx skills add Chee-0806/potato-skills
```

### Magpie

在 Library → Skills 中选择从 GitHub 安装，填入 `Chee-0806/potato-skills`，勾选需要的技能并为对应的 Agent 启用。

### 用 Git 获取后手动安装

下面的命令适用于目标目录里还没有这些技能的情况。若已安装，先备份本地修改，按下方升级说明处理。

```bash
git clone https://github.com/Chee-0806/potato-skills.git
mkdir -p ~/.claude/skills
cp -R potato-skills/skills/potato-discovery ~/.claude/skills/
```

新开会话后可以试试[产品经理的报销制度示例](../README.md#产品发现)。需要 Router、验收和写作技能时，可在同一目录继续执行以下命令。

```bash
cp -R potato-skills/skills/potato-router potato-skills/skills/potato-verify potato-skills/skills/potato-writing* ~/.claude/skills/
```

**从 v1.9.1 或更早版本升级**时，先备份本地修改，沿用原安装方式，避免留下多个副本。

- **ZIP 或 Git** 版请用新版完整替换原位置的 `potato-router/`，保留新版的 `references/`。如需写作，按上面的步骤添加六个写作文件夹。已试用过写作分支的用户请一并替换这六个目录。
- **Claude Code 插件**用户在终端依次运行 `claude plugin marketplace update potato-skills` 和 `claude plugin update potato-skills@potato-skills`。
- **skills CLI** 用户重新运行安装命令，选择原来的助手和安装范围，勾选 Router 及需要的写作技能，确认覆盖。

安装或升级后，新开会话按[跨平台发布验收清单](../bench/release-checklist.md)核对加载来源，再用一条真实请求验证。

## 怎么选出这些入口

我们从 [Router 的选用边界](../skills/potato-router/SKILL.md) 和此前 pstack 共存试验中选取入口。[catalog.json](catalog.json) 逐项列出推荐入口、工作流依赖和项目版固定的上游版本。上游增加技能时，精选清单不会自动扩容。

| 来源 | 公开入口 | 保留的工作流 |
| --- | ---: | --- |
| [Potato](../skills/) | 23 | 中文 Router、产品发现等 16 个协作技能、写作总入口和 5 个单步技能 |
| [Matt Pocock](https://github.com/mattpocock/skills/tree/558baad362af1352fb24c7998d758ba15ed8d581) | 15 | 从方案讨论、规格、拆票到实现、测试、审查，保留步骤间的调用 |
| [Lauren Tan · pstack](https://github.com/cursor/plugins/tree/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/harness/pstack/claude-code) | 9 | 读代码、查设计缘由、评估改动影响、比较方案和选择交付流程 |
| [Compound Engineering](https://github.com/EveryInc/compound-engineering-plugin/tree/0352f7cf2ca479365503629f964d7b67432e6375/skills) | 2 | 记录已验证的判断，下次计划时查阅历史经验 |

### 为什么有些命令没选

- 说不清想要什么时用 `potato-interview`。已有方案，想找漏洞时选 Matt 的 `grill-me` 或 `grill-with-docs`。
- 交接前想核对理解，用 `potato-restate`。`poteto-mode` 还有只读调查和实际交付等不同流程，使用前先核对模式和授权。
- 复用已跑通的步骤用 `potato-save-skill`，精简常驻规则用 `potato-no-prose`，保留经过验证的经验才用 `ce-compound`。根据历史经验做计划用 `ce-plan`，已有规格要拆票用 `to-tickets`。
- 两种清单都只选 Matt 的 `tdd`。已有的同名技能可能仍然生效，见[核对来源](#核对来源)。全局脚本不选 pstack 的同名方法和 `in-your-own-words`，项目版只将它们作为内部资料。两家的 `teach` 都不装。pstack 的 `reframe`、`sharpen`、`no-prose`，以及 CE 的 `ce-work`、`ce-noslop` 等也不装。
- 想看作者的完整导航，可以点名调用 `ask-matt` 或 `poteto-help`。原作者的导航涉及完整上游目录，其中一些命令在精选版里不可用。

### 项目版为什么还有内部文件

- Matt 的 `grilling` 供采访使用。CE 的 `ce-doc-review` 和 `ce-bakeoff` 供规划时按条件调用。这 3 项对用户隐藏，仍能通过 Claude Code 的 Skill 工具调用。
- Matt 的 `tdd`、`code-review`、`domain-modeling` 和 `codebase-design` 兼作依赖。收窄这 4 项和上述 3 个依赖的触发描述，保留原文正文。其他外部入口要求手动调用。描述只能引导模型，不能保证每种说法都不会误触发。
- pstack 的 9 个入口只负责读取配套原文。原文、配套指南、原则和内部流程保留上游的相对路径。Claude Code 适配说明使用本地命令名，两个 Agent 只供 pstack 流程调用。安装时不会执行专家脚本。

## 维护清单

先对照 Router 和对应专家的工作流修改 `catalog.json`。公开项放在 `skills`，配置和作者导航放在 `manual`，模型需调用的隐藏依赖放在 `internal` 并注明 `callers`。pstack 只供内部读取的资料列在 `references`。不要根据上游目录自动增加公开命令。

## 打包与发布

### 维护全局安装清单

调整 [catalog.json](catalog.json) 后同步修改 [install.sh](../install.sh) 顶部的四组名称。测试会对照每个来源、数量、同名冲突和重复安装。提交到 `main` 即可更新公开脚本，不用登录或发布 npm。上游技能的更新直接由 skills CLI 处理。

### 项目版走 npm

在本仓库运行 `npm run bundle`，再运行 `npm test`。打包会按清单拉取固定提交，把入口、配套文件和许可证一起写入 `installer/dist/` 下的 `.tgz` 文件。测试会在临时项目中离线安装该包。没有先打包时，离线安装测试会跳过。

根目录的 `package.json` 标记为 `private`，避免误发只有源码的目录。发布对象是经过测试的 `.tgz` 文件。发布后用全新的 npm 缓存，在空项目运行 `npx potato-skills`，再用未修改的 v1.10.0 项目测试 `npx potato-skills --upgrade`。分别核对新版 Router 的实际加载路径和推荐结果。
