# 0001 — Record architecture decisions

- Status: accepted
- Date: 2026-07-02

## Context

The web app crossed 790 commits and ~85k LOC with its architectural decisions
living only in commit messages and code comments. That works while one head
holds the context; it fails on handover, on "why is this like this?" questions
months later, and whenever a change would silently violate a constraint the
code can't express (e.g. "the sitemap must never load all places into memory").

## Decision

Keep Architecture Decision Records in `web/docs/adr/`, MADR-lite format
(Context / Decision / Consequences), numbered `NNNN-slug.md`. A decision that
constrains future work lands **with** an ADR; reversals supersede instead of
editing history. The changelog (`CHANGELOG.md`, generated) records *what*
changed; ADRs record *why* the load-bearing choices hold.

## Consequences

- New constraints get a citable home; reviews can link an ADR instead of
  re-arguing it.
- Backfilled ADRs (0002–0006) are snapshots of already-proven decisions — they
  cite the embodying commits rather than re-deriving the debate.
- Cost: a few minutes per architectural change; no tooling, no gate. If the
  directory rots, ADR-0001 has failed and should be revisited.
