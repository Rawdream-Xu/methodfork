# MethodFork

**说说你遇到的现象，借用一篇论文的思路，找到下一步可以做的比较。**

[**打开中文演示**](https://rawdream-xu.github.io/methodfork/#zh/start) · [方法库](https://rawdream-xu.github.io/methodfork/#zh/manual) · [English](README.md) · [下载离线版](https://github.com/Rawdream-Xu/methodfork/releases/latest)

## 不知道怎么提问也能开始

点「两个方法结果相反」，看看别的研究者遇到这个问题时做了什么。也可以粘贴自己的摘要，选择一句原文，换个角度再试。可以选「用大白话」「带我做一遍」或「看研究设计」，无需填写学历。

1. **找反例**。用导入的摘要寻找值得复读的句子，也可以填入各组差值，查看反向、为零和缺测的结果。
2. **回看研究方向**。先隐藏后期论文，按早期题名猜一个方向，再揭晓猜中和漏掉的文章。证据不足会放弃判断。
3. **记录想法的变化**。每次保留改动原因、依据和下一步。离开网页前导出 JSON，下次可在首页重新导入。

网页用四篇示范研究与中英文词表在本地运行，可以读取 Zotero 导出的 CSL JSON。页面不会主动联网查文献，也无法还原专家的私人想法。可通过 [MCP 接口](CONNECTORS.md) 把授权的材料交给你选择的助手深入阅读。参见[方法和局限](RESEARCH.md)。

## 更多工具 · 用 30 秒试试验证规划

假设一个开源项目用的人很少。你有 3 个单位的预算，想区分曝光不足、上手困难和需求较弱。

1. 打开[验证规划](https://rawdream-xu.github.io/methodfork/#zh/lab)。示例中先看一句话介绍能否让人愿意试用。
2. 点「是」，下一步变成测试独立安装。撤销再点「否」，下一步变成看引导试用后用户是否回来。
3. 改变预算或先验权重，查看推荐顺序和敏感性。所有示例概率都是假设，可自行调整。

## 两种入口

**我有一篇值得学的文章。** 在方法库选择[先手动做一次](https://rawdream-xu.github.io/methodfork/#zh/manual)、[可逆的决策](https://rawdream-xu.github.io/methodfork/#zh/doors)、[检验另一种解释](https://rawdream-xu.github.io/methodfork/#zh/rival)或[分步替换](https://rawdream-xu.github.io/methodfork/#zh/slice)。试着改变一个条件。条件未满足时看替代方案，信息不足时看如何核实，全部满足时看小测试和停止条件。

**我有一个没想明白的问题。** 在验证规划里给竞争解释设定先验权重，填写各项测试的成本和条件概率。规划器考虑两种可能的测试结果以及后续还能做什么，标出哪些解释仍然分不开。可以导出可复用的计划 JSON。

如果从自己的材料开始，选择「新建方法」。可以手填、从单条 Zotero 或文档 JSON 提取引文，也可以复制提示词到你选择的模型，再将结果导入。支持导出方法 JSON 和 Markdown 简报。使用「用 AI 起草」时请核对模型提出的解释、概率与成本。

浏览器无账号、无密钥、无内置模型调用。输入留在当前标签页，关闭前请保存。示例链接不包含个人输入。主动复制的提示词、简报和计划可能包含自己的数据。引句匹配只核对文字是否出现，仍要复核原文语境、作者身份和推论。预置方法的适用条件和建议由项目编写者提出。

## 如何运行

解压发行包后直接双击 `docs/index.html`。命令行和 MCP 需要 Node.js 20 或更高版本，不需安装 npm 依赖。

```sh
git clone https://github.com/Rawdream-Xu/methodfork.git
cd methodfork
node bin/methodfork.js demo rival --lang zh
node bin/methodfork.js decide doors --decision "是否开放试用？" --answers yes,unknown --lang zh
node bin/methodfork.js plan launch --lang zh
node bin/methodfork.js mcp
```

最后一条命令通过标准输入输出等待 MCP 客户端。详见[13 个工具与数据接口](CONNECTORS.md)和[可独立使用的 Agent Skill](skills/methodfork/SKILL.md)。

## 能力边界

规划器使用[序贯贝叶斯实验设计](https://proceedings.mlr.press/v139/foster21a.html)的思路，优化有限预算下的预期信息增益。当前支持 2–6 种互斥且覆盖可能情况的解释，以及 1–7 项只能做一次的二元测试。要求给定解释后各次观察独立。成本单位需要一致。缺失解释、重复计入同一证据或不合理的条件概率都会误导结果。

运行 `node --test` 和 `node bench/run.js` 可以复核计算。在 202 个合成场景中，结果与独立穷举一致。相比每一步最大化即时信息量与成本之比的贪心基线，32 个场景更好，170 个持平。该结果只验证有限模型的计算，没有验证真实决策收益。[测试方法与限制](bench/README.md)

欢迎[提交一条反例](https://github.com/Rawdream-Xu/methodfork/issues/new?template=method.md)，说明一条建议在什么情况下会失效。请勿上传非公开文献、私人笔记或真实参与者资料。

代码采用 [MIT 许可](LICENSE)。第三方引句保留原始来源。
