# How Staff/Senior SWE Interview and Evaluation Processes Changed Because of AI Coding Agents

Research date: 2026-12-19. Source-quality legend: **[Primary]** = company or platform's own publication; **[Secondary]** = journalism or newsletter reporting; **[Prep/vendor]** = interview-prep site or vendor marketing (treat cautiously); **[Anecdote]** = individual reports. Material older than late 2025 is flagged **(older)**.

A general caveat: almost no company publishes Staff-specific (L6/E6+) AI-interview criteria. The published rubrics (Canva, Craft, Meta via prep sites, Google via BI) apply to all levels or target junior/mid. Staff-specific expectations below are mostly inferred or come from hiring-guide opinion pieces.

## 1. Which companies allow or require AI tools in coding interviews, and how are those rounds scored?

### Takeaway
A clear split has emerged. Canva, Shopify, Craft, Coinbase (unverified), and many startups require or encourage AI. Meta (pilot since Oct 2025) and Google (pilot reported ~May 2026, junior/mid) now run "AI-assisted" rounds alongside traditional ones. Anthropic's default policy still bans AI in live interviews and take-homes, with explicit exceptions, though at least one Anthropic hiring manager has dropped coding interviews entirely. Where rubrics are published, they score problem-solving, ownership/understanding of the code, verification, and communication, not "AI skill" in isolation.

### Cited Findings
**Canva (requires AI)**
- **(older, June 2025)** Canva's engineering blog ("Yes, you can use AI in our interviews. In fact, we insist") announced that backend, ML, and frontend candidates are expected to use tools like Copilot, Cursor, and Claude. A new "AI-Assisted Coding" round replaced the Computer Science Fundamentals screen. The rationale was that AI trivially solves traditional questions and covert use was hard to detect. — [Canva Engineering Blog](https://canva.dev/blog/engineering/yes-you-can-use-ai-in-our-interviews); [The Register](https://www.theregister.com/2025/06/11/canva_coding_assistant_job_interviews/) [Primary/Secondary]
- Canva follow-up (Oct 20, 2025, Karl Hörnlund): the format is plan, then develop with AI in the candidate's own environment, then discuss. It scores three dimensions: (1) engineering problem-solving (decomposing ambiguity, scope/prioritization, edge cases, business context); (2) technical depth and ownership (understanding the code, spotting issues, explaining architecture, production standards); (3) AI collaboration effectiveness (using AI for suitable tasks while keeping control, critically evaluating and iterating on output). Quotes: "We're assessing your engineering capabilities enhanced by AI collaboration, not your AI skills in isolation." And: "If your interviewer asks you a question, tell us what you think before getting help from AI." No level-specific criteria. — [Canva Engineering Blog, "AI interview success"](https://www.canva.dev/blog/engineering/ai-interview-success/) [Primary]

**Meta (AI-assisted pilot round)**
- 404 Media reported that Meta told employees it would let some coding candidates use an AI assistant during interviews. — [404 Media](https://www.404media.co/meta-is-going-to-let-job-candidates-use-ai-during-coding-tests/) [Secondary]
- Per interviewing.io (written by an ex-Meta author, not official Meta guidance): the pilot began October 2025. It replaces one of two onsite coding rounds with a 60-minute CoderPad session that has a built-in AI chat. The task is a multi-file project to iterate on, with shell scripting, debugging, code comprehension, and boilerplate, instead of two algorithm problems. Listed models include GPT-4o mini, GPT-5, Claude Sonnet 4/4.5, Claude Haiku 3.5/4.5, Gemini 2.5 Pro, and Llama 4 Maverick, but the author warns to "expect a rather underpowered model." AI use is officially "optional and will have no bearing on the outcome," which the author says is "not entirely true." Interviewers evaluate "how well you leverage the AI to produce a great solution," and they watch "to ensure you're not using the tool as a crutch." The article expects expansion to all SWE roles in 2026. — [interviewing.io](https://interviewing.io/blog/how-to-use-ai-in-meta-s-ai-assisted-coding-interview-with-real-prompts-and-examples) [Prep/vendor]
- Prep guides commonly cite four criteria: problem solving, code quality, verification, and communication. I could not confirm this against Meta. — [Prepfully](https://prepfully.com/interview-guides/meta-ai-assisted-coding-interview.md); [dglearning Substack](https://dglearning.substack.com/p/inside-metas-new-ai-enabled-coding) [Prep/vendor]
- CoderPad frames Meta's move as "AI in the interview is not cheating, it is the job." — [CoderPad blog](https://coderpad.io/blog/hiring-developers/ai-in-the-interview-is-not-cheating-it-is-the-job-according-to-meta/) [Vendor]
- In parallel, Meta extended cheating detection to nearly all interview types. Most interviews require full-screen share and no background filters. — [interviewing.io survey post](https://interviewing.io/blog/how-is-ai-changing-interview-processes-not-much-and-a-whole-lot) [Secondary]

**Google (AI-assisted pilot, junior/mid)**
- Business Insider reported on an internal Google document describing a "human-led, AI-assisted" pilot round. Candidates read, debug, and optimize an existing codebase with Gemini as the approved assistant, per a Google spokesperson. The pilot targets junior and mid-level roles on select US teams. The "Googleyness and Leadership" round adds a technical design conversation about the candidate's prior work. Interviewers assess "AI fluency, including prompt engineering, output validation, and debugging skills." Candidates who leaned heavily on AI without showing their own understanding got negative feedback. — [Northeastern Careers summary of BI reporting, May 13, 2026](https://careers.northeastern.edu/blog/2026/05/13/googles-ai-assisted-coding-interview-2026-guide/); [Exponent](https://www.tryexponent.com/blog/google-ai-coding-interview) [Secondary]
- **(older, 2025)** Google also piloted a return to in-person SWE interviews (two virtual rounds, then three to four in person) as an anti-cheating measure. — [interviewing.io](https://interviewing.io/blog/how-is-ai-changing-interview-processes-not-much-and-a-whole-lot) [Secondary]

**Shopify (encourages AI; coding interview for directors and above)**
- **(older, July 2025)** On The Pragmatic Engineer podcast, Farhan Thawar said Shopify allows and encourages AI copilots in interviews. He also said Shopify added a coding interview for every director-and-above hire, so leaders show they still understand how code works. — [The Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/how-ai-is-changing-software-engineering?open=false) [Primary interview]
- Prep sites describe a "bring your own everything" format: the candidate's own IDE and AI assistant. Round counts conflict across sources. — [Hello Interview](https://www.hellointerview.com/blog/shopify-ai-enabled-coding); [algo.monster](https://algo.monster/ai-coding-interview/shopify) [Prep/vendor]
- A Staff-level Shopify tech-screen rejection report exists. — [LeetCode Discuss](https://leetcode.com/discuss/post/8409372/shopify-tech-screening-staff-level-rejec-hwr2/) [Anecdote; not read in full]

**Anthropic (default ban with exceptions; one manager dropped coding interviews)**
- The official candidate guidance (last updated July 2025) says complete take-homes and live interviews without Claude "unless we indicate otherwise." Claude is allowed for researching Anthropic, practicing, and refining application materials. — [Anthropic candidate AI guidance](https://www.anthropic.com/candidate-ai-guidance) [Primary]
- Jan 2026: Tristan Hume's engineering post on the performance-engineering take-home explicitly permits AI, and Anthropic keeps revising the test so Claude can't simply solve it. — [Anthropic Engineering](https://anthropic.com/engineering/AI-resistant-technical-evaluations); [TechCrunch, Jan 22, 2026](https://techcrunch.com/2026/01/22/anthropic-has-to-keep-revising-its-technical-interview-test-so-you-cant-cheat-on-it-with-claude) [Primary/Secondary]
- Oct 27, 2026: Felix Rieseberg, an Anthropic engineering manager (Claude Desktop/Cowork), wrote "Hunger beats tenure: Advice for junior engineers." He said he dropped coding interviews because Claude outperforms humans at them, so they no longer provide signal. He has not settled on a replacement and looks for small prototypes in applications that show "taste, empathy, and principled thinking." Coverage notes this applies to his team, not company-wide. Anthropic's general process still lists live coding. — [The Next Web](https://thenextweb.com/news/anthropic-felix-rieseberg-coding-interview-claude); [TechSpot](https://techspot.com/news/114391-anthropic-manager-drops-coding-interviews-after-realizing-claude.html); [The Pragmatic Engineer, Oct 30, 2026 (paywalled)](https://newsletter.pragmaticengineer.com/p/the-pulse-anthropic-kills-the-coding) [Secondary; original blog not retrieved]. The Pragmatic Engineer headline ("Anthropic kills the coding interview") overstates the scope relative to other coverage.

**Craft (requires AI, startup)**
- Feb 3, 2026, Craft's "How we hire in 2026": the application must include personal projects built with AI. The screen discusses those projects. The 60–90 minute technical discussion works a real problem with AI tools available. Craft watches "what you accept, question, and validate," whether you recognize when the AI is wrong, how you break problems into agent-friendly chunks, and where your intuition operates at a higher abstraction. Craft provides AI credits to junior candidates. No level-specific criteria. — [Craft blog](https://www.craft.do/blog/craft-hiring) [Primary]

**Others**
- Amazon formally added AI usage to SDE and SDM role expectations (reported Oct 2026). This is a performance expectation, not necessarily an interview change. — [The Pragmatic Engineer, Oct 30, 2026](https://newsletter.pragmaticengineer.com/p/the-pulse-anthropic-kills-the-coding) [Secondary]
- **(older, 2025)** Microsoft uses more complex problems and deeper follow-ups to expose LLM weaknesses. Amazon uses modified problems and focuses on concepts. Roblox avoids chatbot-solvable questions. Apple uses more "real-world" questions. One engineer said all Coinbase coding rounds are AI-assisted, but this is unverified. — [interviewing.io](https://interviewing.io/blog/how-is-ai-changing-interview-processes-not-much-and-a-whole-lot) [Secondary/Anecdote]
- More startups are adding a main-loop round where candidates must use AI tools while sharing their screen. — [The Pragmatic Engineer, The Pulse #146](https://newsletter.pragmaticengineer.com/p/the-pulse-146) [Secondary]

### Inferences
- The published rubrics (Canva, Meta via prep, Google via BI, Craft) converge on one formula: fundamentals plus ownership plus verification plus communication, with AI as a multiplier. "AI skill" is rarely scored on its own.
- Big Tech's AI rounds replace one round. They do not remove algorithmic screens, and they run alongside stronger anti-cheating measures. Startups go further.
- Staff candidates at Big Tech still face traditional system design and behavioral loops. The AI-assisted round is an additional data point, not the Staff bar itself.

### Gaps
- No official Meta or Google rubric was found. Meta's level coverage (E6/E7?) is unknown.
- Rieseberg's original post and any formal Anthropic replacement process were not retrieved.
- No published outcome data (pass rates, prediction quality) exists for any AI-assisted round.

## 2. How do Staff-level loops assess AI fluency?

### Takeaway
Formats reported in 2026: codebase-comprehension and debugging rounds with an AI (Google, Meta), projects done in the candidate's own AI-configured environment (Canva, Shopify), portfolio or "walk me through what you built with AI" discussions (Craft, Rieseberg), live screen-shared agent use (startups, Karat NextGen, HackerRank agent mode), and design conversations about past work (Google G&L change). I found no documented Big Tech round specifically for "reviewing AI-generated PRs" or "system design with LLM components" at Staff level. Those formats appear in hiring-guide opinion pieces.

### Cited Findings
- Karat NextGen (launched Dec 2025): "human-led, AI-enabled." Candidates work on complex projects with a built-in AI assistant while a live interviewer probes reasoning, trade-offs, and judgment. The interviewer sees how the candidate reached the solution and how they used AI. — [Business Wire, Dec 10, 2025](https://www.businesswire.com/news/home/20251210685922/en); [Karat engineering interview trends 2026](https://karat.com/engineering-interview-trends-2026/) [Primary/vendor]
- HackerRank's 2026 docs describe AI-assisted interviews in an IDE with inline completion, file-aware chat, Plan Mode, and Agent Mode. An Aug 2026 "AI Fluency Evaluation" distinguishes strategic AI use from overreliance by analyzing AI interactions plus IDE activity. — reported in [bigtechdream Substack](https://bigtechdream.substack.com/p/how-ai-assisted-coding-interviews) / search summaries [Secondary; HackerRank primary docs not fetched]
- Google adds a technical design conversation about the candidate's prior engineering work to the Googleyness and Leadership round. — [Northeastern summary of BI](https://careers.northeastern.edu/blog/2026/05/13/googles-ai-assisted-coding-interview-2026-guide/) [Secondary]
- Craft requires AI-built personal projects and discusses "how did you approach the collaboration." — [Craft](https://www.craft.do/blog/craft-hiring) [Primary]
- Hiring-guide opinion (not documented process): "an engineer who can't fluently use Claude Code, Copilot, or Codex is not a staff engineer in 2026." Staff candidates should define how agents are orchestrated, not just use one. Recommended loops mix AI-allowed and AI-banned rounds against a written rubric, and probe for concrete examples of AI use on shipped features. — [sublimecoding](https://sublimecoding.com/blog/how-id-hire-a-staff-engineer-at-an-ai-startup); [developertoolkit.ai](https://developertoolkit.ai/en/org/hiring/); [codersera](https://codersera.com/blog/hiring-ai-native-engineers-2026-claude-code-cursor/) [Opinion/vendor]
- One playbook says to treat agent fluency as baseline and hire for "verification, review-bot supervision, parallel orchestration and spend judgment." — [codersera](https://codersera.com/blog/hiring-ai-native-engineers-2026-claude-code-cursor/) [Vendor]. Spend is becoming a real concern: incident.io cut AI spend from $4,500 to $1,600 per developer per month. — [Pragmatic Engineer, Oct 30, 2026](https://newsletter.pragmaticengineer.com/p/the-pulse-anthropic-kills-the-coding) [Secondary]
- Staff AI job postings ask for "demonstrated experience building agentic AI workflows, designing multi-step agent systems" and for using assistants like Codex CLI and Claude Code "responsibly to augment—not replace—engineering rigor." — [Teal job listing](https://www.tealhq.com/job/staff-ai-engineer_7ea1ae823fcf268c40e395b9e6c7bae1767a6) [Primary, job posting]
- **(older, 2025)** Codility: "most see AI skills as an additional loop in their interview process, rather than a replacement at every stage." — [interviewing.io](https://interviewing.io/blog/how-is-ai-changing-interview-processes-not-much-and-a-whole-lot) [Secondary]

### Inferences
- For Staff candidates, the most valuable thing to prepare is a deep walkthrough of a real system or workflow they built with agents: decisions, verification approach, failures, and costs. That serves the Google-style "prior work design" round, the Craft and Rieseberg prototype review, and startup screen-shares at once.
- "Show us your setup" is not a documented formal round anywhere I found. It shows up implicitly in BYO-environment formats (Canva, Shopify).

### Gaps
- No documented Staff-specific rounds for "review this AI-generated PR" or "design a system with LLM components" from a named company were found.
- No evidence on how take-homes completed with agents are scored at Staff level, apart from Anthropic's AI-permitted performance take-home.

## 3. Green flags vs. red flags around AI use

### Takeaway
Across every source, the green flag is staying in control: deciding before prompting, delegating well-scoped subtasks, critically reviewing and testing output, catching AI mistakes, and explaining every line. The red flags are hands-off delegation, accepting output you can't explain, optimizing for feature count, and showing off the tool instead of solving the problem. CoderPad says the strongest single signal when AI is allowed is whether the candidate catches and fixes AI mistakes.

### Cited Findings
- Canva's named anti-patterns: **"AI Showcase"** (demonstrating tool features instead of solving the task), **"Feature Marathon"** (rapidly accepting output to maximize features), and **"Hands-Off"** (using AI as a complete solution generator). The positive pattern: "The most successful candidates stay actively engaged, critically reviewing and refining everything that gets generated." — [Canva](https://www.canva.dev/blog/engineering/ai-interview-success/) [Primary]
- Meta-round green flags (interviewing.io): delegating well-defined subtasks while keeping design decisions; "Successful candidates always critically reviewed and improved AI-generated code, rather than just copy-pasting it"; narrating reasoning before and after prompting; specific prompts with context; testing edge cases the AI missed; simplifying convoluted AI output. Red flags: blindly following suggestions, letting AI do the whole design or large unreviewed multi-file changes, vague prompts, using AI for trivial code, wasting time tuning prompts. — [interviewing.io](https://interviewing.io/blog/how-to-use-ai-in-meta-s-ai-assisted-coding-interview-with-real-prompts-and-examples) [Prep]
- Google: heavy AI reliance without demonstrated understanding drew negative feedback. Output validation and debugging are scored. — [Northeastern/BI](https://careers.northeastern.edu/blog/2026/05/13/googles-ai-assisted-coding-interview-2026-guide/) [Secondary]
- Craft: recognizing when the AI is wrong, and chunking work into agent-friendly pieces. — [Craft](https://www.craft.do/blog/craft-hiring) [Primary]
- CoderPad (2026): the strongest signal when AI is allowed is catching and fixing AI mistakes. — via search summary of [CoderPad State of Tech Hiring 2026](https://coderpad.io/survey-reports/coderpad-state-of-tech-hiring-2026/) [Vendor; primary not fetched]
- Hiring-guide opinion: flag candidates who use AI for everything; probe for concrete shipped examples. — [developertoolkit.ai](https://developertoolkit.ai/en/org/hiring/); [beon.tech](https://beon.tech/blog/agentic-coding-evaluate-engineers/) [Opinion/vendor]
- Karat: interviews should assess "judgment, adaptability, and AI fluency," with less weight on clean coding, syntax, and DS&A. — [Karat](https://karat.com/engineering-interview-trends-2026/) [Vendor]

### Inferences
- The more specialized "agentic depth" signals (evals, context engineering, custom tooling, multi-agent orchestration, spend judgment) appear in opinion and vendor guides and Staff job postings, not in published company rubrics. Even so, they are the natural way for a Staff candidate to show "verification" and "ownership" at system scale instead of function scale.
- "Knowing when not to use AI" is explicitly rewarded (Meta prep: don't use AI for trivial code; Canva: think before asking AI).

### Gaps
- No published rubric names evals, context engineering, or custom agent tooling as a scored item.

## 4. How do hiring managers weigh public evidence (portfolios, blogs, OSS, AI-workflow writing)?

### Takeaway
Evidence is thin but trending up. Craft makes AI-built projects mandatory at application. Anthropic's Rieseberg now screens for small prototypes. Google evaluates design depth on prior work. I found no reliable data showing that blogs or writing about AI workflows specifically move Staff decisions. Referrals still dominate in a tight senior market.

### Cited Findings
- Craft: sharing personal AI-built projects is "a must," but polished portfolios aren't required. — [Craft](https://www.craft.do/blog/craft-hiring) [Primary]
- Rieseberg looks for small prototypes showing "taste, empathy, and principled thinking." This advice is aimed at junior engineers. — [The Next Web](https://thenextweb.com/news/anthropic-felix-rieseberg-coding-interview-claude) [Secondary]
- Senior AI/ML candidates are often evaluated on GitHub repos, technical writeups, and production case studies, reviewed alongside resumes. — [fonzi.ai](https://fonzi.ai/blog/portfolio-for-engineer) [Vendor; unverified statistics on that site]
- Pragmatic Engineer (July 2026, more than 50 hiring managers and job seekers): hiring managers say highly skilled senior+ talent is hard to recruit, while experienced applicants often hear nothing back. Referrals matter a lot. — [The Pragmatic Engineer, Tech jobs market 2026 pt 3](https://newsletter.pragmaticengineer.com/p/tech-jobs-market-in-2026-part-3-hiring) [Secondary; partially paywalled]

### Inferences
- For Staff candidates, public artifacts probably work best as referral and inbound fuel, and as material for the "walk me through what you built" round. They don't replace the loop. Writing that shows cross-team decisions, verification approach, and outcomes fits Staff scope better than tool tutorials.

### Gaps
- No survey quantifies how much weight hiring managers give blogs or AI-workflow writing at Staff level.

## 5. Interview platform data (Karat, interviewing.io, HackerRank, CoderPad) on AI in interviews and cheating

### Takeaway
Policy is fragmented. About 60% of organizations still ban AI in interviews (Karat), yet leaders think most candidates use it anyway. Cheating suspicion is high (81% of FAANG interviewers), and platforms are pivoting to "human-led, AI-enabled" formats. All figures come from vendors with a stake in the outcome.

### Cited Findings
- **Karat (Jan 2026 page; 400 engineering leaders in US, India, China):** 62% prohibit AI in technical interviews. Leaders estimate "over half of candidates use AI despite being instructed not to." 71% say AI makes skills harder to assess. 68% of Chinese companies allow AI in live interviews vs. 38% in the US. Leaders estimate AI raises productivity 34%. 73% say strong engineers are worth at least 3x their compensation. — [Karat](https://karat.com/engineering-interview-trends-2026/) [Vendor primary]
- **interviewing.io survey (2025, older; 67 interviewers, 52 FAANG):** 81% of FAANG interviewers suspected AI cheating, and about one-third had caught someone. Only 11% said their company uses detection software, nearly all at Meta. 75% believe AI lets weaker candidates pass. None of the 52 FAANG respondents said their company had moved away from algorithmic questions. 58% changed the kind of questions they ask. 67% of startup respondents said AI had meaningfully changed their process, vs. 0% at FAANG and FAANG-adjacent companies. 20–30% of CoderPad customers actively use AI-enabled interviews (35,000+ run at that time). — [interviewing.io](https://interviewing.io/blog/how-is-ai-changing-interview-processes-not-much-and-a-whole-lot) [Platform primary]. Note: some secondary sources report n=63.
- CoderPad CEO Amanda Richardson: "We're seeing the very fast death of the algorithmic take-home." And: open-book interviews are "making interviews harder and impossible to do without AI." — [interviewing.io](https://interviewing.io/blog/how-is-ai-changing-interview-processes-not-much-and-a-whole-lot) [Secondary]
- **CoderPad State of Tech Hiring 2026 (650+ respondents, 9th annual):** 82% of developers find GenAI useful (up from 76%). Reported AI-in-interview policy: 34% not allowed, 29% allowed with constraints, 17% allowed broadly, 20% case by case. CoderPad cites 50,000–60,000 AI-enabled interviews run; the two figures conflict. — [CoderPad report](https://coderpad.io/survey-reports/coderpad-state-of-tech-hiring-2026/); [CoderPad blog](https://coderpad.io/blog/hiring-developers/new-research-the-2026-state-of-tech-hiring-what-ai-means-for-developers-and-hiring-teams/) [Vendor; policy breakdown from secondary summary, not verified in the PDF]
- Karat (62% ban) and CoderPad (34% ban) disagree, likely because of different samples and question wording. — noted in [bigtechdream Substack](https://bigtechdream.substack.com/p/how-ai-assisted-coding-interviews) [Secondary]
- Fabric's study of 19,368 interviews found 38.5% of candidates showed signs of AI cheating, rising to 48% in technical roles. A Blind survey found about 20% of US workers admitted secretly using AI in interviews. — via secondary write-ups ([Business Insider](https://www.businessinsider.nl/cheating-on-tech-interviews-is-soaring-managers-dont-know-what-to-do/), [softwareseni](https://www.softwareseni.com/how-ai-tools-broke-technical-interviews-the-mechanics-and-scale-of-interview-cheating)) [Secondary; primaries not verified]
- Pragmatic Engineer: 31% of Big Tech interviewers have caught a candidate cheating. This is the same interviewing.io data. — [The Pulse #146](https://newsletter.pragmaticengineer.com/p/the-pulse-146) [Secondary]

### Inferences
- The industry's response splits two ways: lock down (in-person rounds, detection, screen share at Meta and Google) or open up (AI-required rounds). Many large companies are doing both at once. Candidates should expect AI to be banned in some rounds and expected in others within a single loop.

### Gaps
- HackerRank's primary 2026 reports and AI Fluency Evaluation docs were not fetched. No HackerRank statistics are verified here.
- No platform breaks out data by seniority (Staff vs. others).
