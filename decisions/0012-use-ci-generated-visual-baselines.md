# Generate visual regression baselines in CI and commit them

**Date:** 2026-12-24
**Status:** Proposed
**Deciders:** Saurabh Das

---

## Context and Problem Statement

`docs/testing-strategy.md` requires Playwright screenshots on every pull request, but the CI job never worked: Playwright was not a dependency and no baselines existed. Screenshots differ between operating systems, so images made on a Mac do not match CI. Where should baselines be made, and who approves changes to them?

---

## Considered Options

- CI artifact: CI makes the images in the Playwright Docker image, and a person downloads, reviews and commits them
- Manual workflow that commits: a `workflow_dispatch` job pushes new baselines to the branch
- Local Docker: each contributor makes the images in the same Docker image
- Hosted service, such as Chromatic

---

## Decision Outcome

**Chosen: CI artifact.**

For now the CI job is advisory: it reports problems but does not fail the CI workflow. Removing `continue-on-error` from the job in `.github/workflows/ci.yml` makes it block.

### Positive Consequences
- One environment makes and checks every image
- CI needs no write access, and pull requests from forks work
- Image changes are reviewed in the same pull request as the code

### Negative Consequences
- An intended visual change needs a second push
- Baselines add several megabytes to the repo, and each changed image adds a new copy to its history
- The Docker image tag and the `@playwright/test` version must change together

---

## Revisit Conditions

Reconsider if baselines pass 50 MB in git history, or if the visual job takes more than 10 minutes.
