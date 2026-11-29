---
title: A Post With A Sequence Diagram
date: 2026-06-03T00:00:00Z
description: A post with a Mermaid sequence diagram.
---

Here is the sequence.

```mermaid
sequenceDiagram
  accTitle: Login sequence
  accDescr: A browser asks the server to log in and the server checks the database.
  participant Browser
  participant Server
  participant Database
  Browser->>Server: Log in
  Server->>Database: Look up user
  Database-->>Server: User record
  Note right of Server: Checks the password
  Server-->>Browser: Session cookie
```
