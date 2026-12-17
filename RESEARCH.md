# From a paper to a testable idea

[Guided demo](https://rawdream-xu.github.io/methodfork/#en/start) · [中文入口](https://rawdream-xu.github.io/methodfork/#zh/start) · [MCP](CONNECTORS.md)

Say what you have noticed. For instance, a high survey score goes with a poor test score. The example inspired by [Deslauriers and colleagues](https://doi.org/10.1073/pnas.1821936116) suggests checking perceived and measured learning separately. A user studying a product could compare satisfaction and task completion in the same people. This is a proposed transfer, with no claim about the authors' intention.

Other curated moves include checking inclusion and estimates when [analysts disagree](https://doi.org/10.1177/2515245917747646), separating [cell sources behind a mixed signal](https://doi.org/10.1016/j.cell.2017.10.044) and checking [co-varying programs in tissue](https://doi.org/10.1016/j.cell.2021.08.003). The inclusion check is our application. A paper’s words, a curated precedent, and a proposed next step appear separately.

## Bring a collection

Use a JSON array or a wrapper with a papers array. Use distinct string IDs, a DOI when known, and an explicit list of profile IDs for each paper. The browser also accepts Zotero CSL JSON, maps issued dates, and leaves profile membership to you. Select a single author’s collection if you have no profile IDs. Read the underlying paper before attributing an idea. The app cannot determine which coauthor proposed it.

```json
[
  {"id":"1","year":2018,"title":"Spatial patterns","experts":["A"],"text":"We compared nearby locations."},
  {"id":"2","year":2019,"title":"Spatial design","experts":["A"]},
  {"id":"3","year":2022,"title":"A longitudinal trial","experts":["A"]}
]
```

These records are fictional. The browser accepts files up to 5 MB with up to 1,000 records. The CLI accepts a single JSON object up to 500,000 UTF-16 code units. The MCP server accepts up to 1,000,000 per line. Send title metadata for replay. For text screening, split large sets by DOI and combine the leads in the host. Never include tokens, attachment paths, or identifying records.

## Run locally

```sh
node bin/methodfork.js research examples/research.json
node --test
```

Each CLI input uses an action and its arguments in one object. For MCP omit action. For JavaScript call the corresponding export from `docs/research.js`.

| CLI action | MCP tool | Input and interpretation |
| --- | --- | --- |
| distill | paper_to_project | Optional topic, lang (en or zh), level (plain, practice, technical), paper with text, route (auto, choices, mix, location or measure), focus, outcome. Select a different sentence with its integer start in bridge.sentences. |
| challenge | find_counterevidence | A claim, optional papers, terms and signed comparisons. See [the example](examples/research.json). Use null for a missing value. |
| predict | forecast_route | Supply papers, an inclusive integer cutoff year and an optional expert profile ID. Save this result before examining later titles. |
| replay | replay_route | Same fields with the later set included. Compare forecast to the saved result. |
| journal | evolve_idea | Send history and optionally entry. Persist the returned history array. The first status must be proposed. |

```json
{"action":"journal","history":[],"entry":{"at":"2025-02-01","status":"proposed","idea":"Check confidence against performance","reason":"They might disagree","evidence":"10.1073/pnas.1821936116","test":"Compare both for the same people"}}
```

Later states include challenged, revised, parked, rejected and tested. A recorded test does not imply confirmation. The API appends a linked version and validates event order. Exported files remain editable. The browser keeps no permanent copy. Reloading removes unsaved edits.

### What can go wrong?

- A bilingual dictionary and sentence cues identify leads. Each candidate needs a topical match in the same sentence as a caveat. Only the strongest matched sentence per DOI is kept, with a title or ID fallback. Offsets refer to the original unnormalised field in UTF-16 units. Spans can split abbreviations. Negation, translation, incomplete abstracts and mismatched outcomes all require human review. No hit is inconclusive.
- Direction checks compare signs only. They cannot measure uncertainty or correct confounding. A phrase describing a different endpoint is a false lead even if the words match.
- The historical baseline uses six fixed title themes. Each paper can count once per theme. Missing dates and missing titles are excluded. Duplicate DOI records retain the earliest eligible year. Without a DOI, titles are compared after punctuation and whitespace removal. Two mentions and a unique leader are needed. Later recurrence is the fraction of held-out titles tagged with that theme. The comparison rate uses other supplied post-cutoff records outside the same profile when available. Selection, overlapping authors, changing vocabulary and indexed versions can bias both. The five-paper illustration is hand-selected.
- The guided screen uses deterministic rules. The prompt can be copied to an authorised model for interpretation. Check any extracted sentence and the study design before reusing the method.

### 中文速查

题名回测只检查词表里的主题是否再次出现。早期至少命中两篇且没有并列时才给出方向。换一个截止年、作者范围或纳入标准，结果可能变化。候选反例要核实人群、对照和终点。只有方向不同还不能说明哪个结论正确。记录想法时，请保留原始依据、为什么改变和下一次如何检验。
