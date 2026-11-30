# BROTHERHOOD — Learning Operations Universe

An accessible, interactive floating command center connecting learning, code quality, incident handling, security and collaborative decision-making.

This is an **independent companion** to [BROOTHERHOOD](https://github.com/Royalpuskar/BROOTHERHOOD), not a claim that the other project repositories or their backends were merged. The original project remains untouched.

## What is implemented

- Keyboard-accessible floating cards with optional 3D pointer parallax and reduced-motion support.
- A local release-evidence workflow with SHA-256 digest verification in supported browsers.
- A threat-response exercise with explanations, not a live security detector.
- A trust-network visualizer and shortest-path exploration.
- An incident handoff board with exportable JSON and local-only persistence.
- An agent decision matrix with visible votes and configurable approval thresholds.
- Links to authentic existing BROOTHERHOOD educational experiences.

## Run locally

Serve the repository root using any static HTTP server. Example: `python3 -m http.server 4173`. Open http://localhost:4173. No build step, account, proprietary API key, or remote backend is needed.

Run JavaScript unit checks using `npm test` (Node.js 20+). Continuous integration runs the same tests.

## Limitations

The operations modules are self-contained educational prototypes. They do not represent live Qodo, Neo4j, Kiro, Cognizant, GenHacks, external AI, or incident-management service integrations. Do not portray them as sponsor integrations. Source concepts are acknowledged; sponsor eligibility and hackathon participation remain unverified.

No competition submission, registration, award, or deployment is asserted by this repository. Any event-specific AI-assisted development and pre-existing code must be disclosed when required by its official rules.

## Related work

[Original BROOTHERHOOD](https://github.com/Royalpuskar/BROOTHERHOOD) · [Release Evidence](https://github.com/Royalpuskar/release-evidence) · [Phantom Protocol](https://github.com/Royalpuskar/phantom-protocol) · [TrustGraph](https://github.com/Royalpuskar/trustgraph-relate) · [Incident Handoff Lab](https://github.com/Royalpuskar/incident-handoff-lab) · [Agent Accord](https://github.com/Royalpuskar/agent-accord)

See [SUBMISSION.md](SUBMISSION.md) for a factual demonstration script and disclosures.

## Publish this website (GitHub Pages)

This is a static website: its entrypoint is `index.html` at the repository root. **GitHub Pages must first be enabled by a repository administrator.**

1. Visit https://github.com/Royalpuskar/Brotherhood-3D/settings/pages while signed in.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose **main** and **/(root)**, then click **Save**. Leave **Custom domain** empty.
4. Check the **pages build and deployment** run at https://github.com/Royalpuskar/Brotherhood-3D/actions.
5. After a successful publication, open https://royalpuskar.github.io/Brotherhood-3D/.

The repo's workflow only validates files. Earlier automated attempts to create the Pages site failed with `Resource not accessible by integration`; committing a workflow cannot replace the admin activation step.
