---
title: A Diagram That Does Not Parse
date: 2026-06-01T00:00:00Z
description: A post whose diagram has invalid syntax.
---

```mermaid
flowchart LR
  accTitle: Request flow
  accDescr: A request goes from the client to the server and back.
  Client --> [[[ ))) Server ---> ==
  subgraph never closed
```
