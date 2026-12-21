---
layout: layouts/about.11ty.tsx
title: About
permalink: /about/
---

# About

I'm a Staff Software Engineer at Uplisting, part of AirDNA. Uplisting makes property-management software for short-term rental hosts, and my job is technical direction across its engineering organization, which mostly means helping the team evolve how it builds software now that agents are doing more of the work alongside people.

I was six or seven when I started, on a Leading Edge with an 8088, writing FOR loops that counted up and printed the numbers down the screen. I've watched how software gets built change a few times since then, and I've been doing it professionally for a quarter century.

The first time I got to shape how a team builds was as lead engineer at DataSync, on real-time, two-way sync between business applications. I hired the team that built it and brought in test-driven development and continuous integration, and that's where I learned how much a team's habits shape what it can build.

For over a decade after that I ran my own consultancy. Most of it grew out of CRM work: I kept building DataSync's CRM product as a contractor, followed it when the business was sold, and was later brought in to build the CRM an entire call center at a health insurer ran on every day. When I went back to working on a team, at Sparkfund, it was the habits again. I set up the team's frontend testing practice, coached engineers into working that way, and took deploys from hours of manual, one-at-a-time releases to an automated pipeline, which gave the engineers that time back for product work.

At AirDNA I landed on Uplisting, and one of the first things I did was map how its sign-in worked and write a plan to bring Uplisting's customers onto the same sign-in as AirDNA's products, so one account works across both. That plan became a project spanning both companies. I led the Uplisting engineering team through it, and every Uplisting user moved over without having to do a thing. Next came the move from Heroku to AWS, planned around keeping downtime to a minimum because hosts rely on their booking software, and we were off Heroku ahead of the deadline. Along the way I introduced coding agents to the team, and before long most of the engineers were using them every day.

When Uplisting hired an engineering manager, I moved into a Staff role to focus on technical direction. A lot of that is architecture, because agents struggle with the same things new people do: code spread across a handful of repos, tests nobody trusts, and boundaries you only find by breaking them. So we're pulling our apps into one repo with one pipeline and one-button deploys, and moving into a modular monolith I designed, with boundaries you can actually see and the reasoning written down where people and agents can both find it. The goal is software the people who have to maintain it can actually maintain, with patterns clear enough that an agent or a person can follow them without carrying the whole history in their head.

The other half is how the work itself gets done. I built a workflow where agents pick up small, well-defined slices of work, plan them, write the tests and then the code, and open the merge request, while engineers stay in the loop where judgment matters: approving the plan and reviewing what comes out. It's our take on what a lot of teams are exploring as a software factory. A few engineers use it end to end, most use parts of it, and people outside engineering, from product to design to support, now ship features, UI tweaks and admin tools through it. It's spread past our team, too. A company-wide talk I gave on using structured interviews to align agents and people on intent before any code is written led engineers on both the Uplisting and AirDNA teams to adopt their own versions of it. When something gets through that shouldn't have, the fix isn't just the bug, it's the factory. None of it is mandated. It has to earn the team's trust, and we'll never get it perfect, but we can keep making it better.

I write about what we're learning [on my blog](/writing/), and the résumé version is [on LinkedIn](https://www.linkedin.com/in/michaeldmoser/).
