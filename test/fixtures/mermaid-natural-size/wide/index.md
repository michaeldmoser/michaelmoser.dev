---
title: A Post With A Wide Diagram
date: 2026-06-01T00:00:00Z
description: A post with a wide Mermaid flowchart.
---

Here is the pipeline.

```mermaid
flowchart LR
  accTitle: Delivery pipeline
  accDescr: A change moves through ten stages from commit to production.
  A[Commit the change] --> B[Run the unit tests] --> C[Build the container image] --> D[Scan the dependencies] --> E[Deploy to staging] --> F[Run the smoke tests] --> G[Request an approval] --> H[Deploy to production] --> I[Verify the rollout] --> J[Notify the team]
```
