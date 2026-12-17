# What this check establishes

Run `node bench/run.js` with Node 20 or later. There is no training data or model call.

Each case defines a small finite world. The production planner maximizes expected entropy reduction by updating normalized probabilities and caching the remaining choices. An independent reference solver enumerates all affordable binary decision trees and minimizes the sum of entropy contributions from unnormalized leaf masses. It checks both the value and the selected first action. The tolerance is 1e-9 bits.

The fixtures are two deliberately constructed examples plus 200 pseudo-random synthetic models with seed 1729, two to six hypotheses, two to five tests, budgets of two to five units and sometimes a previous observation. In the v0.1 run, the adaptive policy beat the greedy information-per-cost baseline in 32 cases and tied in 170. The greedy baseline reselects after each outcome. It optimizes its next step only. The optimal policy includes the greedy policy among its feasible choices, so matching or exceeding it is an expected mathematical property.

## Limits

This is a regression check. The examples use invented probabilities. No users, published expert decisions or real treatment outcomes were evaluated. The test cannot measure quality of extraction, originality of an idea, real-world calibration or whether an expert would agree.

## A prospective evaluation

Before collecting results, freeze a set of new decision tasks across several domains and reserve independent authors and source dates. Give each participant the same source and budget. Randomize a plain-source condition, an ordinary summary and this tool. Have reviewers blinded to the condition score quote support, recognition of failed assumptions, feasibility, and whether the proposed test separates competing explanations. Record participant-level outcomes and time. Retain ties, inconclusive cases and negative outcomes. Publish the task materials only with consent. This study has not been run.
