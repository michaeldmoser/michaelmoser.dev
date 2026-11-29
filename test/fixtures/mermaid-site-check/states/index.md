---
title: A Post With A State Diagram
date: 2026-06-02T00:00:00Z
description: A post with a Mermaid state diagram.
---

Here are the states.

```mermaid
stateDiagram-v2
  accTitle: Order states
  accDescr: An order starts pending, is shipped, and then is delivered or returned.
  [*] --> Pending
  Pending --> Shipped
  Shipped --> Delivered
  Shipped --> Returned
  Delivered --> [*]
  Returned --> [*]
```
