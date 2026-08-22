# Lab 2 — People-Centric Tech & Collaboration
**Mapping How Roles and People Evolve Over Time**
*Powered by Setel*

---

## Problem Statement

Organisations are always in motion. Roles are created, renamed, split, and merged; reporting lines shift; headcount grows and shrinks. And as the structure changes, people will also grow and move through it — joining, being promoted, transferring between departments, changing managers. All of this happens continuously, but the record of it is rarely kept in one place. It's scattered across HR systems, spreadsheets, letters, and org charts that are out of date the moment they're drawn.

The result is that a simple question becomes surprisingly hard to answer. How has this role changed over the last three years? What's this person's journey been since they joined? The information exists — but reconstructing it means manually piecing together fragments from multiple records, and the full picture is almost never visible at a glance.

These two questions — how a role evolves, and how a person moves — are really two views of the same story. A person occupies a role at a point in time; as roles change and people move, the two histories weave together and map onto one another. Seeing each clearly, and seeing how they connect, is the challenge.

Done well, this is deeply people-centric: it gives individuals an honest, clear picture of their own growth and story within a company, and gives HR and leaders a true understanding of how their organisation has actually evolved, rather than a snapshot that's already outdated.

---

## The Challenge

Build a solution that reconstructs and visualises organisational change over time; letting someone trace both how a role has evolved and how a person has moved through the organisation, and how those two journeys connect.

To ground your build, work from this scenario:

> An HR team is preparing for a review and needs to show how one department has evolved over the past few years — which roles changed, how reporting lines shifted, and how a handful of key people progressed through it. Right now, that means digging through scattered records and rebuilding the picture by hand. They need a way to see it clearly, quickly, and accurately.

---

## What Your Solution Should Do

A strong solution brings together two connected views:

- **The role view** — Show how a position has evolved over time: title changes, redesignations, reporting-line shifts, and headcount changes, laid out as a clear, ordered history.
- **The people view** — Show how an individual has moved through the organisation: promotions, transfers, department changes, and shifts in who they report to, laid out as a clear trajectory.
- **The connection** — Let the user move between the two and see where they intersect: who held a role at a given time, and how a person's move relates to a change in the structure around them. **This is the heart of the challenge** — not two separate trackers, but one view of a shared history.

You're free to approach this as an interactive timeline, an org-map that plays through time, a searchable history, or anything else, as long as it makes change over time genuinely easy to see and understand.

---

## Key Requirements

Your solution should:

1. Accept organisational data from at least one structured or unstructured source (e.g. a spreadsheet of role and movement records).
2. Reconstruct and present the history of a role over time — the key changes, in order.
3. Reconstruct and present the journey of a person over time.
4. Show how the two views connect (for example, a person occupying a role at a given point).
5. Present the history clearly and intuitively — a timeline, visual, or interactive view.
6. Handle incomplete or inconsistent records gracefully — flagging gaps rather than breaking.

---

## Working With Data

You're free to use any data you like — mock HR records you create yourselves, or sample organisational data.

---

## Success Criteria

Solutions will be judged on:

| Criterion | Description |
|---|---|
| **Relevance** | How clearly the solution addresses the real problem of scattered organisational history. |
| **Clarity of the history** | How well change over time is made visible and understandable. |
| **Connecting the two views** | How well the role and person journeys map onto one another. |
| **Handling messy data** | How gracefully it deals with gaps and inconsistencies. |
| **Usability** | How quickly a non-expert could understand and use it. |
| **Feasibility and business value** | Whether it could realistically help an organisation. |
