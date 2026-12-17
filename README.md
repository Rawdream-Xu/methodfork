# MethodFork

**Start with a rough observation. Borrow a move from a paper. Find one way to prove yourself wrong.**

[**Try the interactive demo →**](https://rawdream-xu.github.io/methodfork/#en/start) · [Method library](https://rawdream-xu.github.io/methodfork/#en/manual) · [中文说明](README.zh-CN.md) · [Download](https://github.com/Rawdream-Xu/methodfork/releases/latest) · [MIT](LICENSE)

### No polished question needed

Open the demo. Try **Two methods disagree**, paste a passage or bring a Zotero CSL JSON file. You get a question, one comparison and a reason to reconsider. Choose plain language, a walkthrough or study design. Change the sentence to try a different transfer.

- **Counterexamples** · Find candidate caveats with exact text offsets. Enter group differences to see opposite signs, zeros and missing results.
- **Research directions** · Hide later publications, make a title-based guess, then reveal hits and misses. The rule abstains for sparse or tied evidence.
- **Idea history** · Save a reason, source and next test each time an idea changes. Export JSON and reopen it on the first screen.

The browser runs locally, with four curated precedents and bilingual phrase rules. It does not query your library or a hosted model. Use [the CLI and 13 MCP tools](CONNECTORS.md) for your own collection or a deeper reading with an authorised assistant. **Export before leaving the tab.** See [how the checks work](RESEARCH.md).

### More tools · Plan a small test

[![In a simulated launch, a one-line pitch determines which of two follow-up tests to run.](media/first-test.svg)](https://rawdream-xu.github.io/methodfork/#en/lab)

### Try the planner in 30 seconds

1. Open the [launch simulation](https://rawdream-xu.github.io/methodfork/#en/lab). Three explanations compete for a budget of three units.
2. Answer **Yes** to the pitch test. The next test checks setup. Undo and choose **No**. Now the planner checks whether users return after a guided trial.
3. Change the prior weight of *Setup friction* or lower the budget. See which test moves to the top.

All numbers in this example are fictional. You can inspect every assumption. The browser runs locally without sign-in, API keys, analytics or a build step. To run offline, download the release, extract it and open `docs/index.html`.

## Two ways to use it

**Start from evidence.** Open a method, change one prerequisite, and see what would change the recommendation. Export a Markdown brief or fork the method as editable JSON. An unknown gets a concrete check. A failed condition gets an alternative. All conditions passing leads to a small test and an explicit stopping rule.

| Pick a source | Decision to try |
| --- | --- |
| [Paul Graham · Start by hand](https://rawdream-xu.github.io/methodfork/#en/manual) | Should we automate onboarding? |
| [Jeff Bezos · Two-way doors](https://rawdream-xu.github.io/methodfork/#en/doors) | How much review does a reversible change need? |
| [Richard Feynman · Test a rival](https://rawdream-xu.github.io/methodfork/#en/rival) | Could a different explanation fit the same evidence? |
| [Martin Fowler · Replace in slices](https://rawdream-xu.github.io/methodfork/#en/slice) | Can we modernize one step at a time? |

Each card links a short passage to its source. The conditions, interpretations and examples are our own. No author endorsement or simulation of private reasoning is implied. Answer buttons control the rules. Your free text supplies context for the brief or optional AI prompt.

**Start from a puzzle.** Open Test planner, define competing explanations and give each candidate test a cost. Enter the probability of Yes under each explanation. The planner compares adaptive sequences, shows both possible follow-ups, flags indistinguishable explanations and checks whether halving or doubling each prior changes your first choice.

## Bring a paper, talk, post or team note

- Select **New method**. Fill in the source and your interpretation directly, or copy an extraction prompt to a model of your choice. Review its JSON before importing it. The browser itself has no hosted LLM.
- Use **Zotero or a document JSON** to match a quote locally against a single Zotero item, CSL-JSON abstract or a selected document passage. See [the connector guide](CONNECTORS.md).
- Keep the decision in the editor while comparing methods. **AI review prompt** prepares a request for competing explanations. **Test planner → Draft with your AI** can turn a custom decision into a draft model via your chosen assistant. Check every likelihood and cost before using it.
- Custom data lives in the current tab. Save JSON before closing. Example links never include your input. A saved brief, plan, or prompt may contain your data. Review it before sharing.

## CLI and MCP

Node.js 20+ is enough. No package installation is required.

```sh
git clone https://github.com/Rawdream-Xu/methodfork.git
cd methodfork
node bin/methodfork.js demo rival
node bin/methodfork.js decide doors --decision "Ship a beta?" --answers yes,unknown
node bin/methodfork.js plan launch
node bin/methodfork.js mcp
```

The last command starts a stdio MCP server and waits for a client. See [client configuration and all 13 tools](CONNECTORS.md). You can also use the self-contained [Agent Skill](skills/methodfork/SKILL.md) without running a server.

## How the planner works

For each feasible test, the solver computes both posterior distributions, weighs future choices by the probabilities of Yes and No, and continues until the remaining budget cannot buy useful information. It selects the first action with the smallest expected terminal Shannon entropy. The [implementation](docs/design.js) memoizes outcomes and handles ties.

This is a finite implementation of established [sequential Bayesian experimental design](https://proceedings.mlr.press/v139/foster21a.html). It supports 2–6 mutually exclusive, collectively exhaustive hypotheses and 1–7 single-use, binary tests. It assumes conditional independence given the hypothesis and a common cost scale. Reusing the same evidence, missing explanations or poor likelihood estimates can mislead the planner. Expected information gain does not measure real-world impact or safety.

```sh
node --test
node bench/run.js
```

The first release agrees with an independent exhaustive solver on 202 synthetic cases. Against a greedy baseline it gains more expected information on 32 and ties on 170. [Reproduce the check and read its limits](bench/README.md). There is no evidence yet that these tools improve human decisions in the field.

## Help make it better

[Submit a counterexample](https://github.com/Rawdream-Xu/methodfork/issues/new?template=method.md) or [contribute a method](CONTRIBUTING.md) that other people can test. Include a public source, a case where the idea helps and a case where it fails.

[MIT](LICENSE) covers the project code. Third-party quotations remain attributed to their sources.
