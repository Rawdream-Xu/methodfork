# Contributing

The most useful contribution is a counterexample. Pick an existing method, show a case where it fails, and describe how the checks should change. Use a fictional or public case.

## Add a method

1. Find a primary source. Record the author, work, link and specific locator. Use a short attributable excerpt you may share. Separate the author's words from your interpretation.
2. Try [the editor](https://rawdream-xu.github.io/methodfork/) and download JSON. Include one scenario that passes, one that fails and one with missing evidence. A contributor should be able to explain why the recommendation changes.
3. For a built-in example, provide equivalent English and Chinese entries in [the library](docs/methods.js), a distinct icon in [the interface](docs/app.js) and tests. Other languages and JSON-only examples are welcome in issues.
4. Run `node --test` and `node bench/run.js`. Open `docs/index.html` and try a smaller screen. Include a test for any bug fixed.

For planner changes, compare against the independent exhaustive solver. Publish ties and counterexamples. If changing assumptions, document what is no longer comparable.

Never include a personal library export, private source material or real participant data in issues, logs, examples or pull requests. Contributions to project code are under MIT. Keep third-party sources attributed and within their own terms.
