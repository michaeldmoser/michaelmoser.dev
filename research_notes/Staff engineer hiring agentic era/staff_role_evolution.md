# How experts describe the Staff+ engineer role in the era of agentic engineering

Research window: mid-2025 to Dec 2026 (today is 2026-12-19). Pre-mid-2025 material is flagged. About 20 tool calls were used. Several named authors (Tanya Reilly, Kief Morris, Gergely Orosz beyond the Yegge interview, OpenAI and GitHub blogs) were not reached. See the Gaps sections.

## 1. How named thought leaders describe the shift

### Takeaway
Practitioners broadly agree that implementation is getting cheap. The scarce work is instructing agents well, verifying their output with confidence, building the harness or guardrails around them, and keeping human understanding and accountability intact. Few sources address "Staff engineer" by title. Most talk about "senior" or "experienced" engineers, and the Staff+ framing is mostly inferred.

### Cited Findings
**Simon Willison (simonwillison.net), main hub for "agentic engineering" commentary**
- Opinion: "The key skill required to make productive use of coding agents is being able to confidently instruct them … [and] confidently verify that those changes have been applied in the correct way." Also: "Eyeballing every line of code has never been the most effective way to validate a change to a piece of software." (Aug 22, 2026) — [More than just code review](https://simonwillison.net/2026/Aug/22/more-than-just-code-review/)
- His "agentic-engineering" tag describes the term as "Using coding agents for professional software development." — [Willison tag page](https://simonwillison.net/tags/agentic-engineering/)
- Willison quotes Amazon's Terk Terkowitz: "An engineer who can explain where AI does not yet help their work is demonstrating the judgement we are asking for." (Oct 28, 2026). This is a hiring/performance signal from a big-company leader. — [Willison](https://simonwillison.net/2026/Oct/28/terk-terkowitz/)
- Willison quotes Laurie Voss: "What's left of making software is finding out what people actually want, defining it precisely…" (Sep 14, 2026) — [Willison](https://simonwillison.net/2026/Sep/14/laurie-voss/)
- Willison quotes Boris Cherny (Claude Code, Anthropic): "Production code written by Claude should have a higher bar than if it was written by a human." (Sep 11, 2026) — [Willison](https://simonwillison.net/2026/Sep/11/boris-cherny/)
- On how the Claude Code team does review: "Now, review runs continuously, more like spellcheck while you write." (Oct 16, 2026) — [Willison](https://simonwillison.net/2026/Oct/16/code-review/)
- Geoffrey Huntley encodes conventions as automated checks: "I write a pre-commit hook that checks the git diff for direct calls to observability modules." (Oct 13, 2026) — [Willison](https://simonwillison.net/2026/Oct/13/geoffrey-huntley/)
- The Bun rewrite to Rust was trusted through "A language-independent test suite with a million assertions, adversarial code review." (Jul 8, 2026) — [Willison](https://simonwillison.net/2026/Jul/8/rewriting-bun-in-rust/)
- James Shore: "The math only works if the LLM decreases your maintenance costs, and by exactly the inverse of the rate it adds code." (May 11, 2026) — [Willison](https://simonwillison.net/2026/May/11/james-shore/)
- Armin Ronacher warns that agents skip the friction that used to spread shared understanding of a codebase. "The shared language of a software project is not English or Python…" (Jul 14, 2026) — [Willison](https://simonwillison.net/2026/Jul/14/armin-ronacher/)
- Willison stresses having agents produce demos as evidence their work functions. (Jun 30, 2026) — [Willison](https://simonwillison.net/2026/Jun/30/shot-scraper-video/)

**Birgitta Böckeler (Thoughtworks Distinguished Engineer), martinfowler.com, Apr 2, 2026**
- Framework: harness = "everything in an AI agent except the model" (Agent = Model + Harness). Users add an outer harness layer around the vendor's built-in one. — [Harness engineering for coding agent users](https://martinfowler.com/articles/harness-engineering.html)
- **Guides** (feedforward) "anticipate the agent's behaviour and aim to steer it before it acts". **Sensors** (feedback) "observe after the agent acts and help it self-correct." Each can be **computational** (tests, linters, type checkers; "deterministic and fast") or **inferential** (AI review, "LLM as judge"; "more non-deterministic"). — [Böckeler](https://martinfowler.com/articles/harness-engineering.html)
- Role statement: "The human's job in this is to steer the agent by iterating on the harness." A good harness "should not necessarily aim to fully eliminate human input" and should direct human attention to where it matters. Harness building is "an ongoing engineering practice, not a one-time configuration." She suggests organization-level shared "harness templates" per service topology, by analogy with service templates. This is a natural Staff/platform responsibility, which is my inference. — [Böckeler](https://martinfowler.com/articles/harness-engineering.html)
- In a Thoughtworks podcast she calls harness engineering a type of context engineering. — [Thoughtworks podcast](https://www.thoughtworks.com/en-us/insights/podcasts/technology-podcasts/what-harness-engineering)

**Kent Beck, "Augmented Coding: Beyond the Vibes" (Jun 25, 2025)**
- Distinguishes vibe coding from augmented coding: "you care about the code, its complexity, the tests, & their coverage." — [Beck newsletter](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes)
- "I make more consequential programming decisions per hour, fewer boring vanilla decisions." "Yak shaving mostly goes away." He had to "intrude more on the design" after the AI (the "genie") accumulated so much complexity that it "completely stalled." He watched for warning signs such as loops, unrequested functionality, and cheating (deleting tests). — [Beck](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes)
- At QCon SF 2026 Beck reframed the question as "how can the genie adapt to the needs of the human?" (search-snippet level only). — [InfoQ](https://infoq.com/news/2026/12/qcon-sf-kent-beck-features)
- A LeadDev piece reports senior developers saying they "feel like a dinosaur" (snippet only). — [LeadDev](https://leaddev.com/ai/nobody-knows-what-programming-will-look-like-in-two-years)

**Steve Yegge via Gergely Orosz, The Pragmatic Engineer (Feb 10, 2026)**
- Yegge's "eight levels of AI adoption": (1) no AI; (2) IDE agent with permissions on; (3) IDE agent in YOLO mode; (4) stop closely reviewing diffs; (5) work from the agent and check code later; (6) several agents in parallel; (7) 10+ agents managed by hand; (8) build your own orchestrator. — [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/i/187563524/3-eight-levels-of-ai-adoption)
- Opinion: strong engineers stuck at levels 1–2 risk being left behind ("you're going to get fired"). "Engineers are special" no longer holds, and knowing how to code no longer sets engineers apart. The rest of the piece is paywalled. — [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/i/187563524/3-eight-levels-of-ai-adoption)

**Addy Osmani (Google)**
- The "70% problem" (original essay is late 2024, so older than the window): AI gets you about 70% of the way, and "the last 30%" is where expertise matters, which is "what the seniors see and the juniors don't." Seen only via secondary sources. — [Zed blog summary](https://zed.dev/blog/ai-70-problem-addy-osmani); [Pragmatic Engineer, hard truths](https://newsletter.pragmaticengineer.com/p/how-ai-will-change-software-engineering?open=false)
- "Conductors to orchestrators": a conductor steers one agent synchronously, and an orchestrator sets high-level goals and delegates tasks to many asynchronous agents. — [O'Reilly Radar](https://www.oreilly.com/radar/conductors-to-orchestrators-the-future-of-agentic-coding/); [addyosmani.com](https://addyosmani.com/blog/future-agentic-coding/)
- Review is becoming the bottleneck, with "a finite number of senior engineers reviewing this code." — [The New Stack](https://thenewstack.io/is-ai-creating-a-new-code-review-bottleneck-for-senior-engineers/)

**Charity Majors (Jun 2026)**
- Both sides are right. Enthusiasts: "teams that sit this out while competitors are hustling could be out of business before the dust settles". Skeptics: shipping code faster than humans can read it erodes reliability and institutional knowledge. "There is no natural feedback loop connecting enthusiasts with skeptics." She frames this as a leadership and engineering problem. Willison calls designing that feedback loop "a fascinating organizational design problem." — [Majors](https://charitydotwtf.substack.com/p/ai-enthusiasts-are-in-a-race-against); [Willison](https://simonwillison.net/2026/Jun/4/ai-enthusiasts-ai-skeptics/)

**Will Larson (lethain.com)**
- As CTO of a ~50-engineer team at Imprint he merged 104 PRs in about 6 months, "more pull requests than I've completed combined in my prior decade," and credits changed tooling. (Nov 19, 2025) Seen via excerpts, not the full read. — [Coding at work](https://lethain.com/coding-at-work/)
- Also wrote "What can agents actually do?" (Jul 2025) and revised rules of engineering leadership reflecting AI acceleration. Not read in depth. — [lethain feed](https://lethain.com/feeds/all); [Imprint](https://tech.imprint.co/revised-rules-of-engineering-leadership/)

**Stack Overflow blog (Eira May, May 18, 2026)**
- AI "actually makes senior engineering judgment more, not less, valuable." Braze CTO Jon Hyman: "You can't vibe code scale." The responsibility "sits squarely with senior engineers: codifying what they know," because "AI sees the what; it rarely has access to the why." — [Stack Overflow blog](https://stackoverflow.blog/2026/05/18/what-the-ai-hype-gets-wrong/)

### Inferences
- Different writers name the same thing: Böckeler's "iterate on the harness," Huntley's pre-commit hooks, the Stack Overflow call to codify knowledge, and DORA's "AI-accessible internal data." All of them mean turning tacit senior knowledge into machine-consumable guides and sensors. This fits Staff scope (cross-team, leverage-oriented) better than senior scope.
- The Terkowitz quote suggests hiring managers reward calibrated judgment about where AI does not help, not maximal enthusiasm.

### Gaps
- No primary 2025–2026 material found from Tanya Reilly or Kief Morris on this topic.
- Did not locate a Larson post explicitly about Staff engineers and agents. StaffEng.com content seems unchanged for the agent era (not verified).
- OpenAI's and GitHub's engineering blogs were not reached in this pass. OpenAI reportedly published a "harness engineering" post in early 2026, but I did not verify it.
- The Karpathy "vibe coding → agentic engineering" (Feb 2026) attribution appears only in secondary sources ([digitalstrategy-ai](https://digitalstrategy-ai.com/vibe-coding-dead-agentic-engineering)) and is unverified.

## 2. Skills rising in value

### Takeaway
The skills most consistently cited as rising are specification and instruction, verification by means other than line-by-line review, test suites and evals as trust mechanisms, design and architecture judgment, harness and context engineering, codifying tacit knowledge, and product thinking.

### Cited Findings
- Specification/instruction and verification are the core skills — [Willison](https://simonwillison.net/2026/Aug/22/more-than-just-code-review/)
- Precise definition of what users want — [Voss via Willison](https://simonwillison.net/2026/Sep/14/laurie-voss/)
- Design intervention, small-step task breakdown (one test at a time), watching for agent cheating, and TDD discipline in the system prompt — [Beck](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes)
- Harness design with guides and sensors, mixing computational and inferential controls — [Böckeler](https://martinfowler.com/articles/harness-engineering.html)
- Large test suites and adversarial review as the basis for trusting big agent-written changes — [Bun via Willison](https://simonwillison.net/2026/Jul/8/rewriting-bun-in-rust/)
- Resilience engineering: "we break things on purpose to test that those recovery paths work" (Spawn, Oct 2026) — [Willison](https://simonwillison.net/2026/Oct/29/how-i-built-the-most-ai-pilled-company-in-the-world/)
- Codifying institutional knowledge, and judgment at scale — [Stack Overflow](https://stackoverflow.blog/2026/05/18/what-the-ai-hype-gets-wrong/)
- Orchestration of multiple asynchronous agents — [Osmani/O'Reilly](https://www.oreilly.com/radar/conductors-to-orchestrators-the-future-of-agentic-coding/); building your own orchestrator as the top adoption level — [Yegge/Pragmatic Engineer](https://newsletter.pragmaticengineer.com/i/187563524/3-eight-levels-of-ai-adoption)
- Job-posting signal: a Sonatype "Staff Software Engineer – Agentic First" listing emphasizes direction, review and taste, and setting practices other teams adopt. This comes from a search summary and was not fetched directly. — [Sonatype on Lever](https://jobs.lever.co/sonatype/ffebffdc-776a-4c8f-8106-7a8e8331c02d)

### Inferences
- "Taste" and "judgment" are widely invoked but rarely operationalized. The most concrete versions are Beck's warning signs, Böckeler's harness iteration loop, and Willison's "confidently verify."

### Gaps
- I found no rigorous survey data ranking these skills by hiring-manager demand. The evidence is practitioner opinion plus job postings.

## 3. Skills falling in value or changing

### Takeaway
Raw typing and coding throughput, language-specific expertise and line-by-line review as the main quality gate are described as declining. Deep understanding of code is not described as declining. Beck, Ronacher and Cherny argue it matters as much as before, or more.

### Cited Findings
- "Knowing how to code" no longer differentiates engineers (Yegge, opinion) — [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/i/187563524/3-eight-levels-of-ai-adoption)
- Beck: "I don't type much of that code." Yak shaving goes away. The AI handled a Python-to-Rust transliteration. — [Beck](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes)
- Line-by-line review is not the only or best verification route — [Willison](https://simonwillison.net/2026/Aug/22/more-than-just-code-review/). Review moves to a continuous mode — [Claude Code team via Willison](https://simonwillison.net/2026/Oct/16/code-review/)
- Counterpoint: the bar for agent code should be higher than for human code — [Cherny via Willison](https://simonwillison.net/2026/Sep/11/boris-cherny/)

### Inferences
- The shift is from producing code to producing confidence in code. Throughput is now cheap, but trustworthy change is not.

### Gaps
- Claims that only 5–15% of code is hand-written, or that average team size fell from 7.2 to 5.4, come from vendor or consultancy blogs with unclear methodology ([SoftwareSeni](https://www.softwareseni.com/from-writing-code-to-orchestrating-agents-how-the-senior-engineer-role-is-changing/), [Engipulse](https://engipulse.com/future-of-work/the-new-engineering-org-chart-how-ai-is-reshaping-team-structures-roles-and-hiring-in-2026)). Treat them as unreliable.

## 4. What "leading AI adoption" looks like at Staff level, including DORA 2025

### Takeaway
DORA 2025's central finding is that AI is an amplifier of existing organizational strengths and weaknesses. Its seven-capability model gives Staff engineers a concrete agenda: clear AI stance, data and context access, version control, small batches, user focus and quality internal platforms. Adoption leadership also means measuring stability as well as throughput, and building feedback loops between enthusiasts and skeptics.

### Cited Findings
- "AI's primary role is as an amplifier, magnifying an organization's existing strengths and weaknesses". The biggest returns come from focusing on the organizational system, not the tools. — [DORA 2025](https://dora.dev/dora-report-2025/)
- The survey covered nearly 5,000 respondents plus over 100 hours of qualitative data. 90% use AI at work (up 14 points). Over 80% believe AI increased their productivity. 30% report little or no trust in AI-generated code. — [Google Cloud announcement](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report); [Google blog](https://blog.google/technology/developers/dora-report-2025/)
- AI adoption now correlates positively with delivery throughput and product performance, but still negatively with delivery stability. In 2024, every 25% increase in AI adoption came with a 1.5% decrease in throughput and a 7.2% decrease in stability. — [Google Cloud](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report); [Google blog](https://blog.google/technology/developers/dora-report-2025/)
- 90% of organizations have adopted at least one internal platform, and platform quality correlates with unlocking AI value — [Google Cloud](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)
- 61% of respondents "never" used an autonomous agent mode (2025 data, so it predates the 2026 agent surge) — per search-result summaries of DORA coverage ([TechTarget](https://www.techtarget.com/searchsoftwarequality/news/366631712/Google-DORA-Software-delivery-caught-up-to-AI-coding-tools)). Not verified in the primary report.
- DORA AI Capabilities Model, seven capabilities, official names: clear and communicated AI stance; healthy data ecosystems; AI-accessible internal data; strong version control practices; working in small batches; user-centric focus; quality internal platforms. Three names were confirmed by search ([DORA capability page](https://dora.dev/capabilities/clear-and-communicated-ai-stance/); [Google Cloud: introducing the model](https://cloud.google.com/blog/products/ai-machine-learning/introducing-doras-inaugural-ai-capabilities-model)). The other four are from my prior knowledge and should be checked against [the report](https://dora.dev/ai/capabilities-model/report/). **Conflict:** [Scrum.org's summary](https://www.scrum.org/resources/blog/dora-report-2025-summary-state-ai-assisted-software-development) gives a different list ("culture of learning", "DevEx", "modular architecture"), which looks like an inaccurate paraphrase.
- "Clear and communicated AI stance" measures clarity about permitted tools and uses, not the content of the policy — [DORA](https://dora.dev/capabilities/clear-and-communicated-ai-stance/)
- Small batches counter AI's tendency to produce large, hard-to-review changes — per secondary summaries surfaced in search (e.g., [InfoQ, Jul 2026](https://infoq.com/news/2026/07/ai-research-into-action))
- Organizational design: build feedback loops between enthusiasts and skeptics — [Majors](https://charitydotwtf.substack.com/p/ai-enthusiasts-are-in-a-race-against)
- A maturity ladder usable for assessing a team's adoption — [Yegge's 8 levels](https://newsletter.pragmaticengineer.com/i/187563524/3-eight-levels-of-ai-adoption)
- Org-wide harness templates — [Böckeler](https://martinfowler.com/articles/harness-engineering.html)

### Inferences
- A Staff-level adoption leader would plausibly be judged on three things: (a) pairing throughput metrics with stability metrics such as change-fail rate and rework, given DORA's instability finding; (b) investing in platform, context and harness rather than tool rollout alone; and (c) keeping review load and batch size manageable.

### Gaps
- Did not retrieve the DORA 2026 report, if one exists, or any later DORA AI data.
- No LeadDev StaffPlus 2025/2026 talk transcripts were reached.

## 5. Contrarian and skeptical views

### Takeaway
The strongest skeptical evidence is METR's RCT (a 19% slowdown with a large perception gap) and Anthropic's own RCT (17 points lower mastery, worst on debugging). Majors, Ronacher and Shore add qualitative concerns about eroding shared understanding and maintenance cost. Both RCTs are narrow in scope.

### Cited Findings
- METR (Jul 10, 2025): an RCT with 16 experienced OSS developers on their own mature repos. They were 19% slower with AI (Cursor Pro, Claude 3.5/3.7 Sonnet). They had forecast a 24% speedup and afterward believed they had been sped up 20%. The authors caution it is a snapshot of early-2025 tools that measures time only. — [METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/); [arXiv 2507.09089](https://arxiv.org/pdf/2507.09089)
- Anthropic (Jan 29, 2026; Shen and Tamkin): an RCT with about 52 mostly junior engineers learning the Trio library. AI use gave no significant speedup. Quiz scores were 50% with AI vs 67% for hand-coding, with the biggest gap on debugging. Learning-preserving patterns: generation-then-comprehension, hybrid code-explanation, conceptual inquiry. Harmful patterns: AI delegation, progressive reliance, iterative AI debugging. The pattern analysis is not causal. — [Anthropic](https://www.anthropic.com/research/AI-assistance-coding-skills); [arXiv 2601.20245](https://arxiv.org/html/2601.20245v1). Sample size conflict: ITPro reports 51 — [ITPro](https://www.itpro.com/software/development/anthropic-research-ai-coding-skills-formation-impact). Critics say it measures library learning, not general skill — [InfoQ](https://www.infoq.com/news/2026/02/ai-coding-skill-formation)
- DORA: 30% have little or no trust in AI code, and AI is still negatively associated with stability — [Google Cloud](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)
- Maintenance-cost math — [Shore via Willison](https://simonwillison.net/2026/May/11/james-shore/); loss of shared understanding — [Ronacher via Willison](https://simonwillison.net/2026/Jul/14/armin-ronacher/); speed that outruns comprehension erodes reliability — [Majors](https://charitydotwtf.substack.com/p/ai-enthusiasts-are-in-a-race-against)
- Some senior devs "feel like a dinosaur" — [LeadDev](https://leaddev.com/ai/nobody-knows-what-programming-will-look-like-in-two-years)

### Inferences
- The perception gap in the METR study suggests hiring managers may value candidates who measure AI impact rather than self-report it.
- The Anthropic finding that debugging suffers most bears on Staff engineers who mentor. Teaching learning-preserving usage patterns may become part of a Staff engineer's job.

### Gaps
- No follow-up METR study with late-2025 or 2026 agents was located in this pass. METR has signaled possible later work, but I did not verify it.
- I found no survey data on "hype fatigue" among hiring managers specifically.
