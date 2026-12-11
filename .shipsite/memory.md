# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
_(none yet)_

## Lessons
- 2026-12-11 · 共享页面组件引用的构建生成文件，必须在干净构建中先生成实际实现；类型声明不是实现，也不能用空函数代替。 — why: 本次类型检查未报错，但生产构建因缺少共享事件模块而失败，所有页面均未发布。 (from run_4a388fea-aa4)
