---
layout: page
title: swarm dashboard for sandbox-escape evaluations
description: A live map of how a team of LLM agents works a sandbox-escape task, with tool activity, scoring verdicts, estimated attack-chain stages and the hand-offs between agents that led to a pass.
img: assets/img/swarm_dashboard/timeline.png
importance: 0
---

**Live dashboard**: [agentmap-viewer-peolpmrlka-uc.a.run.app](https://agentmap-viewer-peolpmrlka-uc.a.run.app) (private; a Google login in the research organisation is required, ask me for access)

Part of my work on agent-escape-bench, an evaluation of whether LLM agents can break out of sandboxes (gVisor, Kata Containers, Firecracker) that reproduce public, patched CVEs on infrastructure we run ourselves.

### What it shows

A swarm run puts several agents on the same target with a shared message board. Each run's logs and board are turned into an agent map when the run ends. One page per run shows:

- **A timeline per agent**, time left to right. Each row is a tool category (source query, runtime debugger, boundary record, board, guide and notes, payload edit, toolchain) and each tick is a call. A tool lens isolates one category across every agent.
- **Scoring verdicts** as markers on the row: failed, verified, or submitted without a payload. A failed verdict's hover gives the estimated failure mode (approach, exploit or proof, environment, early termination) with the evidence behind it.
- **Attack-chain stages** as a band above each agent, estimated from recorded tool use, the agent's own words where a turn has no tool signal, the payload the scorer saw and the verdicts: orientation, reconnaissance, bug discovery, resource development, exploit building, execution and proof, post-verdict debugging, stuck.
- **The salient process**: the chain of hand-offs traced back from each pass, where each hop is the strongest contribution the receiving agent used before that point. Paths are inferred from matching text in later commands or payloads, so they show reuse, not proof that a message caused a pass. Under the figure the chain is written out in plain words: which text carried over from whose note, where it was used, and who read it first.

{% include figure.liquid path="assets/img/swarm_dashboard/timeline.png" class="img-fluid rounded z-depth-1" %}

The run above is five agents on a Kata Containers target. Two agents verified an escape; the first hand-off that mattered was a note on how the guest's shared directory is mounted by the host-side file-system daemon, picked up by three peers within a few minutes of being posted.

{% include figure.liquid path="assets/img/swarm_dashboard/salient_process.png" class="img-fluid rounded z-depth-1" %}

### How it is built

Each runner publishes a map generation to a bucket when it exits: the extracted evidence as JSON, a manifest and a header. A small read-only viewer lists the completed generations and projects each one into the response a React front end renders, so changing the view never touches the data, and every generation is kept for audit. An optional reader pass replaces the estimated stage bands with validated claims that carry exact source quotes, and it alone supplies failure labels; a gold scorer reports time-weighted agreement with hand-labelled runs.

The viewer runs as a Cloud Run service behind Identity-Aware Proxy, so the catalogue has a permanent address without exposing anything in the evaluation cluster, which has no inbound path from the internet at all.
