---
layout: layouts/about.11ty.tsx
title: About
permalink: /about/
---

# About

I'm a Staff Software Engineer, and I live and work in Montana. Right now that work is at Uplisting, which is part of AirDNA. Uplisting makes property-management software for short-term rental hosts. My job there is less about owning a feature and more about how the whole engineering team works: setting technical direction, untangling the architecture so changes stay cheap and safe, and making delivery something the team can trust. Lately a growing share of that work is for AI agents as well as people.

I've been building software since 2002. I started out freelancing, then spent five years as lead engineer at DataSync, building real-time data sync between business applications and hiring the team that built it. That's where I learned how much a team's habits shape what it can build. After that I ran my own consultancy, MDEV Software, for about twelve years. Along the way I was the founding engineer on a backcountry trip-planning app, and built a water-user management system for an irrigation ditch company (GIS and cadastral data included, which was more fun than it sounds). After a stint at Sparkfund I joined AirDNA at the end of 2023, and moved into a Staff role on Uplisting in 2026.

## Working with agents

Most of my experimenting right now is with a Software Factory, and a lot of how I'm trying to shape where the team goes next runs through it. "Factory" makes it sound like we know everything up front, and in software we never do. The idea is that agents pick up small, well-defined slices of work, plan them, build them test-first and open the merge request, while engineers stay in the loop where judgment matters: approving the plan and reviewing what comes out. When something gets through that shouldn't have, the fix isn't just the bug, it's the factory. None of it is mandated. It has to earn the team's trust, and we'll never get it perfect, but we can keep making it better.

The other half is architecture. Agents (and new people, honestly) struggle with the same things: code spread across a handful of repos, tests nobody trusts, and boundaries you only find by breaking them. So a lot of my work is setting that direction: pulling our apps into one repo with one pipeline and one-button deploys, moving toward a modular monolith with boundaries you can actually see, and writing decisions down as ADRs so the reasoning outlives the conversation. The goal is patterns clear enough that an agent or a person can follow them without carrying the whole history in their head.

## How I work

Most of the problems I find interesting aren't purely technical. Something can be technically correct and still be the wrong call if nobody can realistically support it once it's part of the normal workflow. So a lot of my time goes to the less glamorous questions:

- Is this the root cause, or just the symptom we happened to notice first?
- What does this look like in six months, once other teams start depending on it?
- Who ends up supporting it, and will they understand what they're looking at?

I'd rather be honest about what we don't know than sound certain. "We don't know yet" is a perfectly good answer, as long as it comes with a plan for finding out. When something is on fire I try to be the calm one in the room, and when I'm giving feedback I try to be direct without making it about anyone's ego.

## What I care about

- Software that can be maintained by the people who actually have to maintain it, not just the person who wrote it.
- Tradeoffs said out loud. Most decisions are a choice between two imperfect options, and it helps to say which imperfections we picked (and why).
- Explaining why something matters, not just what happened.

## This site

This is where I write about building and running software: testing and CI, working alongside AI agents, keeping a growing codebase changeable, and the operational side of things that rarely makes it into the design doc. Some of it comes out of work at Uplisting, and some of it out of figuring things out the slow way.
