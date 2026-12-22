# Repo rules (read first, every chat) - Use-Case-Dashboard

## Purpose and home
- Master copy of the AI Use Case Radar kit SOURCES: app/, agents/, prompts/, schema/, skill/, optional/, START-HERE.html, VERSION and CHANGELOG.md.
- This repository is PUBLIC and shared with colleagues: everything in it must be fit for anyone to read.
- Distribution: one fixed-name zip (AI-Use-Case-Radar-kit.zip) built from this repository by Publish-RadarKit.ps1. No tags, no releases; only the latest version is distributed and older versions live in the Git history.
- Git mode C: changes reach main only with Sam's OK.

## Never in this repository
- Use cases, run results, customer names or customer data, or designs made for a real customer.
- Instance files (radar.config.ts, customer logos, brand assets; see .gitignore).
- Secrets, personal paths, personal email addresses or internal Microsoft links.

## Way of working
- Every kit change bumps VERSION and adds a CHANGELOG entry in the same change.
- Update the in-app story ("Inside the Radar") whenever behaviour changes.
- Specialist (SE) opinions come only from the eight Copilot Studio SE agents the kit names; never imitate them.
- Test every page and key interaction with the mouse before a publish.
- Label claims FACT or ASSUMPTION. Same failure twice: stop and report. Never weaken a check.
