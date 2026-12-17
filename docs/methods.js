/* Only short, attributed anchors are quotes. All checks and actions are MethodFork examples. */
(function (root) {
  'use strict';
  function make(meta, en, zh) {
    const local = v => {
      const [title, rule, move, test, stop, pairs, decision, limit, answers] = v;
      const checks = pairs.map(([ask, verify, fallback]) => ({ask, verify, fallback}));
      return { card:{version:1, ...meta, title, rule, move, test, stop, checks}, example:{decision, limit, answers} };
    };
    return { en:local(en), zh:local(zh) };
  }
  const methods = {
    manual: make({
      author:'Paul Graham', work:"Do Things That Don’t Scale", locator:'Recruit',
      url:'https://paulgraham.com/ds.html', quote:"You can't wait for users to come to you. You have to go out and get them."
    }, [
      'Start by hand',
      'When the first users are reachable, direct observation can expose friction before you invest in automation.',
      'Walk one willing person through the task. Stay quiet until they ask for help.',
      'Watch three first attempts. Record the first point of confusion, then try one small fix with the next person.',
      'If each person struggles with a different goal, narrow the audience before automating.',
      [
        ['Can you reach a few intended users directly?', 'Find one community where intended users already discuss this task. Check its rules for feedback requests.', 'Use existing support questions to identify a reachable audience before planning a live trial.'],
        ['Can someone try the task safely without new tooling?', 'Rehearse the task with disposable example data. Check what access a volunteer would need.', 'Build a small, safe mock-up before inviting anyone to try the real workflow.']
      ],
      'Should I automate onboarding for my open-source project?', 'One weekend, no marketing budget.', ['yes','unknown']
    ], [
      '先手动做一次',
      '能接触到首批用户时，先观察他们在什么地方卡住，再决定哪些步骤值得自动化。',
      '陪一位自愿参加的用户从头做一次任务，在对方求助之前先观察。',
      '看三位用户第一次上手，记录各自首次卡住的位置。只改一处，请下一位用户再试。',
      '如果三个人的目标都不一样，先缩小用户范围，暂停自动化。',
      [
        ['能直接接触到几位目标用户吗？','找一个已有同类问题讨论的社区，确认那里是否允许征集反馈。','从已有的求助记录中找出能接触到的用户，再安排试用。'],
        ['无需新增工具，用户就能安全地试一次吗？','先用模拟数据自己走一遍，确认试用者需要哪些访问权限。','先做一个安全的小样，再邀请用户体验实际流程。']
      ],
      '我的开源项目需要先做自动化新手引导吗？','只有一个周末，没有推广预算。',['yes','unknown']
    ]),
    doors: make({
      author:'Jeff Bezos', work:'2016 Letter to Shareholders', locator:'High-Velocity Decision Making',
      url:'https://www.aboutamazon.com/news/company-news/2016-letter-to-shareholders',
      quote:'Many decisions are reversible, two-way doors.'
    }, [
      'Two-way doors',
      'A decision can move faster when the consequences are limited and the team can restore the prior state.',
      'Run a small, time-limited trial. Name the person who can reverse it and agree on a review time.',
      'Compare the trial with the previous approach on one useful outcome and one sign of harm.',
      'If the cost of reversal exceeds the agreed budget, stop and review before expanding.',
      [
        ['Can you actually undo the change?', 'Demonstrate the return path on a copy, including time and resources needed.', 'Preserve the current option. Explore the change in a simulation before committing.'],
        ['Is the downside contained for everyone affected?', 'Ask who else could bear a cost and whether they have a way to opt out.', 'Limit the decision to an isolated prototype and seek review from those exposed to the risk.']
      ],
      'Should our team switch to a four-day meeting schedule?', 'Two teams share the same calendar.', ['yes','no']
    ], [
      '可逆的决策',
      '影响范围有限、确实能恢复原状的决策，可以采用更轻量的决策流程。',
      '安排小范围限时试用，明确谁能恢复原状，并约定复盘时间。',
      '和原做法比较一个收益指标和一个负面信号。',
      '如果恢复成本超出约定预算，暂停扩展并复盘。',
      [
        ['真的能撤销这项改变吗？','在副本上演练一次恢复操作，记录时间和资源。','保留原方案，先在模拟情景中评估变化。'],
        ['所有受影响者的损失都能控制吗？','列出还可能由谁承担代价，以及他们能否退出。','只做隔离的原型，请承担风险的人参与评估。']
      ],
      '我们要把团队会议集中到每周四天吗？','两个团队共用同一份日程。',['yes','no']
    ]),
    rival: make({
      author:'Richard Feynman', work:'Cargo Cult Science', locator:'Caltech commencement address · 1974',
      url:'https://calteches.library.caltech.edu/51/2/CargoCult.htm',
      quote:'you should report everything that you think might make it invalid'
    }, [
      'Test a rival',
      'Make the strongest alternative explanation visible, then look for an observation that separates it from your preferred story.',
      'Write down the two predictions before checking a case that could separate them.',
      'Use the same measure on comparable cases. Include an example where the preferred explanation predicts no change.',
      'If both explanations predict the same outcome, leave the claim open and report the ambiguity.',
      [
        ['Have you named a plausible competing explanation?', 'Ask what else changed at the same time. Write the strongest rival claim in one sentence.', 'Describe the observation without assigning a cause. Invite a critic to offer a competing explanation.'],
        ['Do the two explanations predict different observations?', 'Write what you would expect under each explanation, holding the surrounding conditions fixed.', 'Look for a new comparison where the explanations disagree. Withhold a causal conclusion.']
      ],
      'Did our new tutorial improve completion, or did users change?', 'We have two weeks of aggregate results.', ['yes','unknown']
    ], [
      '检验另一种解释',
      '写下最有力的替代解释，找到一项能区分它和原解释的观察。',
      '在查看新案例前，分别写下两种解释会预测什么。',
      '在可比情境中使用同一指标，同时保留一个按原假设不应变化的对照。',
      '两种解释都能预测同一结果时，保留问题并报告歧义。',
      [
        ['已提出一种可信的竞争解释吗？','列出同期还发生了什么，用一句话写下最有力的替代解释。','先描述观察，不归因。请持不同观点的人给出另一种解释。'],
        ['两种解释能预测出不同的观察结果吗？','固定周围条件，分别写下两种解释的预期结果。','寻找两种解释预测不一致的新对照，暂缓下因果结论。']
      ],
      '完成率提高是因为新教程更好，还是用户构成变了？','目前只有两周的汇总结果。',['yes','unknown']
    ]),
    slice: make({
      author:'Martin Fowler', work:'Strangler Fig', locator:'22 August 2024 · modernization',
      url:'https://martinfowler.com/bliki/StranglerFigApplication.html',
      quote:'The alternative that my colleagues and I prefer, is to do a gradual process of modernization.'
    }, [
      'Replace in slices',
      'Replace a large system one bounded behavior at a time, while the original continues to serve everything else.',
      'Pick one low-risk behavior with a clear boundary. Keep the original available while checking the replacement.',
      'Try the same examples in both versions. Compare outputs, effort and failures before moving the next piece.',
      'If the new boundary spreads errors into unrelated work, pause the migration and restore the old path.',
      [
        ['Can one piece change independently?', 'Draw where inputs enter and outputs leave. Identify a piece with a single owner.', 'Introduce a stable interface before splitting the current workflow.'],
        ['Can both versions be compared safely?', 'Run both on copied examples and check for unintended side effects.', 'Create a reference set with known outputs before replacing anything.']
      ],
      'Can we replace our spreadsheet workflow without a big rewrite?', 'One maintainer, weekly releases.', ['yes','yes']
    ], [
      '分步替换',
      '将大系统的替换拆成一个个边界清晰的行为，其余工作继续走原流程。',
      '选一项低风险、边界清楚的功能。验证新流程时保留旧流程。',
      '用相同示例分别跑新旧流程，对比结果、成本和错误，再决定是否迁移下一项。',
      '如果新边界把错误传到了无关环节，暂停迁移并恢复原路径。',
      [
        ['其中一部分能独立改变吗？','画出输入和输出的边界，找出由一人负责的独立部分。','先建立稳定的接口，再拆分原有流程。'],
        ['能安全地比较新旧两个版本吗？','在副本上运行两种版本，检查是否有意外影响。','用有已知输出的例子建立对照集，之后再做替换。']
      ],
      '我们能逐步替换现有的表格工作流吗？','只有一名维护者，每周都要交付。',['yes','yes']
    ])
  };
  if (typeof module === 'object' && module.exports) module.exports = methods;
  else root.MethodForkLibrary = methods;
})(globalThis);
