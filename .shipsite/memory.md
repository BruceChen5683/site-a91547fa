# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
- 2026-12-11 · 患者可见的网站只提供英文，直接面向欧美患者。 — owner's words: "只提供英文版，面向的是欧美患者用户" (from dijiang:turn_74fc03ba33d74984a6a4)

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
- 2026-12-12 · QA keeps finding: product-readiness: no executable capability surface — why: it blocked 4 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 4×] (from run_8091f045-60c-infra-qa)
- 2026-12-12 · QA keeps finding: product-readiness: the tool route / renders no interactive control at all (measured on the exported page, not on the contract); the exported page must carry a working tool surface a visitor can operate  — why: it blocked 4 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 4×] (from run_8091f045-60c-infra-qa)
- 2026-12-12 · QA keeps finding: real-use-blocked:booking-finder: 合法输入下主按钮被置灰、拦死: the main button "Choose a city first" stayed greyed out 120.3 s after its inputs was loaded, with nothing working, in Chromium — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_ddc0271e-137-infra-qa)

## Lessons
- 2026-12-11 · 共享页面组件引用的构建生成文件，必须在干净构建中先生成实际实现；类型声明不是实现，也不能用空函数代替。 — why: 本次类型检查未报错，但生产构建因缺少共享事件模块而失败，所有页面均未发布。 (from run_4a388fea-aa4)
