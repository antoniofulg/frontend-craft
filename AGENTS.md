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
