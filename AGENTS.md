# Maintaining the skill packages

Each `skills/<name>/` installs independently. Keep installed links inside that
folder. Discovery reads the single-line `name` and `description` in `SKILL.md`;
put task-specific procedures in reachable references. Keep source attribution,
license restrictions and approval boundaries with the distributed guidance.

Edit shared references in `shared/`, not their generated copies. Consumers are
listed in `shared/manifest.json`. After shared edits run `python3 scripts/sync_shared.py`.

Run `python3 -I scripts/validate_package.py --audit` for package integrity and
`npx skills add . --list` for installer discovery after metadata changes. For
behavior changes, use `evals/trigger-queries.json` or `evals/scenarios.md` with
the same inputs before and after. The validator checks fixture structure, not
model behavior. Helper tests and isolated install instructions are in README.md.

## Protect handoff fixes

Treat recurring user corrections and production handoffs as regression
protections, not model workarounds. Preserve the outcome, when the agent
applies it, and the proof required. For a new correction, capture the failure
as a realistic case in `evals/scenarios.md` without private project details.

Before deleting, softening or making a protection harder to reach, apply
[the handoff regression check](evals/scenarios.md#handoff-regression-check).
Without evidence of fewer model errors **and** no regression from the change,
keep the protection. Shorter wording with equivalent coverage is fine.
