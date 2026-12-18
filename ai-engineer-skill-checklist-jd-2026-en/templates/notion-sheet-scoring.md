# AI Engineer Self-Scoring Sheet

## Fields

| Field | Type | Notes |
| --- | --- | --- |
| Domain | Select | RAG, Agent, Eval, LLMOps, Safety, Product |
| Question | Text | Self-check question |
| Score | Number | 0, 1, 2 |
| Evidence | Text | README, trace, eval report, screenshot, code path |
| Next Action | Text | What to build or fix next |
| Done | Checkbox | Whether the gap is closed |

## Sheet formulas

Total score:

```text
=SUM(F2:F25)
```

Level:

```text
=IFS(SUM(F2:F25)<=15,"L0 tool-user stage",SUM(F2:F25)<=27,"L1 demo stage",SUM(F2:F25)<=39,"L2 ready for AI-adjacent software/data roles",SUM(F2:F25)<=48,"L3 ready to aim at AI Engineer")
```

## 30-day plan by level

| Level | First three things to fix in the next 30 days |
| --- | --- |
| L0 | Get the support-ticket agent running end to end; write a 10-question golden set; deploy a demo someone else can open. |
| L1 | Add 20 failure cases; add tracing; rewrite the README so others can reproduce the project. |
| L2 | Tailor your resume to 3 target job ads; prepare 5 full interview answers; run one cost and latency analysis. |
| L3 | Add a system design diagram; prepare your trade-offs; write down the project's data, limits and next steps. |
