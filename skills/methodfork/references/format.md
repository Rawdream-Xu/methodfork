# Portable formats

Use a single JSON object without fences when the user requests importable output. Replace all placeholders. The two formats are distinct.

## Method

```json
{
  "version": 1,
  "title": "A descriptive title",
  "author": "Actual author or organization",
  "work": "Source title",
  "url": "",
  "locator": "Section, page or timestamp",
  "quote": "Short exact passage",
  "rule": "Your bounded interpretation",
  "move": "What to do if all checks pass",
  "test": "The smallest meaningful comparison",
  "stop": "A result that would stop or change the plan",
  "checks": [
    {"ask":"Does this condition hold?", "verify":"Resolve the unknown", "fallback":"An alternative when false"}
  ]
}
```

Use a public HTTPS link or the empty string. Keep one to four requirements. Use original wording only for the short quote. Uploads and data writes always remain separate from analysis.

## Test plan

```json
{
  "version": 1,
  "decision": "Is low adoption driven primarily by awareness or setup?",
  "budget": 2,
  "hypotheses": [
    {"name": "Awareness", "weight": 1},
    {"name": "Setup", "weight": 1}
  ],
  "tests": [
    {"name": "Do four of five invited users finish setup?", "cost": 1, "yes": [85, 15]}
  ],
  "history": []
}
```

The numbers above are fictional. Prior weights range from 0.001 to 100. Costs and budget are whole units between 1 and 100. Each yes vector contains percentages in the order of hypotheses. For a recorded observation use an object like `{"test":0,"yes":true}`. Test indices are zero-based and cannot repeat. Keep history empty until the user explicitly supplies results or requests a simulation.
