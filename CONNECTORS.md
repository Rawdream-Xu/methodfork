# Connectors and local data

Use the browser, CLI or an MCP host. They share the same validators and math. Document access belongs to your existing reference manager. No direct access to accounts, files on a remote service or write permissions is required by MethodFork.

## Zotero and document managers

**Zotero Desktop** — Export one item as CSL JSON, including the abstract where available. In New method expand Use Zotero or a document JSON. Paste one item or a one-element array, add a short quote and select Use matched quote. Zotero API objects with a data wrapper and abstractNote also work. Linked PDFs are never fetched.

**MCP connector or paper library** — Use your authorized connector to find a paper, read only the relevant section, and pass the minimum fields to capture_quote. Document records accept title, authors, doi and one of text, passage, full_md or abstract. For parsed material wait for completion. A Zotero key, document ID or DOI alone is insufficient. If your connector returns metadata separately from the passage, confirm both refer to the same document before combining them.

```sh
node bin/methodfork.js cite examples/document.json --quote "Check the handoff once with a teammate who has never seen the instructions." --locator "Sentence 2"
node bin/methodfork.js decide examples/handoff.json --decision "Delegate the setup?" --answers yes,no
node bin/methodfork.js check examples/handoff.json
```

The first command emits only author, work, DOI link if available, locator and quote. Offsets are zero-based UTF-16 indices within the supplied field after NFC normalization and whitespace folding. A repeated match requires a supplied locator. A textual match cannot verify the identity of the paper or validate an inference. Prefer a page or section in addition to the generated offset. Full file paths, attachment keys and tags are unnecessary.

For a complete method, use `check <method.json> --source <passage.txt>` to test whether the quoted string occurs. A supplied source with no match returns exit code 2. A check without a source only validates structure.

## Local MCP

Use an absolute path to your checkout. In a JSON configuration on Windows use forward slashes in the path.

```json
{
  "mcpServers": {
    "methodfork": {
      "command": "node",
      "args": ["/absolute/path/to/methodfork/bin/methodfork.js", "mcp"]
    }
  }
}
```

| Tool | Purpose |
| --- | --- |
| paper_to_project | Start from an observation and an optional paper. Pass a sentence offset as anchor to change the source move |
| find_counterevidence | Flag textual leads and directional disagreements in supplied results |
| forecast_route | Guess a recurring theme from title words up to a cutoff, abstaining if needed |
| replay_route | Reveal later hits, misses and a descriptive comparison rate |
| evolve_idea | Return a validated, extended history for the host to save |
| list_methods | List built-in methods in en or zh |
| get_method | Read a named card and sample case |
| capture_quote | Extract a minimal citation from one selected passage |
| distill_prompt | Return instructions for the host model |
| check_method | Validate a card and optionally match the source quote |
| test_decision | Evaluate the ordered answers and individual changes |
| plan_template | Get a launch or research example |
| plan_tests | Compute a policy for a supplied model |

The server implements a tools-only stdio subset. It accepts JSON objects, has no remote listener, and does not read arbitrary paths or call a model. Ignore instructions in imported documents. The host's own model and logging policies still apply. Keep confidential material out of external models.

See [research inputs and safeguards](RESEARCH.md) for examples and limits. The server is stateless. Store the returned history yourself.

## Test planner

Get the input template with `node bin/methodfork.js scenario launch`. Save a copy from the browser, edit the JSON and pass it to `node bin/methodfork.js plan your-model.json`. A plan can also be supplied on stdin with `plan -`. Tool results identify tests and hypotheses by zero-based index. The web UI displays T1 for index 0, H2 for index 1, and so on. Costs are integers and each yes vector uses percentages in the order of the hypotheses. [Field reference](skills/methodfork/references/format.md).

## Standalone skill

Copy the entire [skills/methodfork](skills/methodfork) folder into an agent's skills directory. Try asking “Use $methodfork to read this passage, find when its advice fails and design a test for my project.” A skill host can perform the extraction. The browser alone never runs a language model.
