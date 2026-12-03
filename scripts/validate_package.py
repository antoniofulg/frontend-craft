#!/usr/bin/env python3
"""Check every skill's portable file contract; installer discovery validates YAML."""

import argparse
from importlib.util import module_from_spec, spec_from_file_location
from itertools import combinations
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / "skills"
SHARED = ROOT / "shared"
TRIGGER_QUERIES = ROOT / "evals" / "trigger-queries.json"
DESCRIPTION_LIMIT = 1024
DESCRIPTION_WARN_CHARS = 980
SKILL_WARN_LINES = 300
STOPWORDS = frozenset({
    "a", "an", "and", "are", "as", "at", "be", "before", "but", "by", "do",
    "does", "each", "for", "from", "has", "have", "in", "into", "is", "it",
    "its", "no", "not", "of", "on", "or", "out", "that", "the", "their",
    "them", "then", "there", "these", "they", "this", "to", "use", "using",
    "was", "we", "were", "when", "where", "which", "who", "will", "with",
    "without", "you", "your",
})
# Helper scripts a skill must ship, keyed by skill name.
REQUIRED_SCRIPTS = {
    "frontend-craft": [
        "scripts/check-contrast.mjs",
        "scripts/detect-token-drift.mjs",
        "scripts/check-redesign-parity.mjs",
    ],
    "video-craft": [
        "scripts/analyze_video.py",
    ],
}
# License notices a skill must bundle for adapted material, keyed by skill name.
REQUIRED_LICENSES = {
    "frontend-craft": [
        "anthropic-knowledge-work-plugins.txt", "compozy.txt", "coreyhaines-marketingskills.txt",
        "emilkowalski-skills.txt", "enmera-ai-design-check.txt", "mbfinotti-sales-skills.txt", "pedronauck-skills.txt",
        "revenue-centric-design.txt", "social-media-skills.txt",
    ],
    "video-craft": [
        "anthropic-knowledge-work-plugins.txt", "coreyhaines-marketingskills.txt",
        "heygen-hyperframes.txt", "mbfinotti-sales-skills.txt", "pedronauck-skills.txt",
    ],
}


def load_sync():
    # `python3 -I` drops the script directory from sys.path, so load by path.
    spec = spec_from_file_location("sync_shared", ROOT / "scripts" / "sync_shared.py")
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def owner(document, skills):
    return next((skill for skill in skills if document.is_relative_to(skill)), None)


def parse_skill_entry(entry):
    text = entry.read_text()
    line_count = len(text.splitlines())
    parts = text.split("---", 2)
    if len(parts) != 3 or parts[0].strip():
        return line_count, None
    # This package intentionally uses plain single-line name/description fields.
    fields = dict(re.findall(r"^(name|description): (.+)$", parts[1], re.M))
    return line_count, fields


def check_skill(skill):
    errors = []
    entry = skill / "SKILL.md"
    info = {"name": skill.name, "lines": 0, "description": ""}
    if not entry.is_file():
        return [f"{skill.relative_to(ROOT)}: missing skill entrypoint"], info
    line_count, fields = parse_skill_entry(entry)
    info["lines"] = line_count
    if fields is None:
        errors.append(f"{entry.relative_to(ROOT)}: must start with YAML frontmatter")
    else:
        info["description"] = fields.get("description", "")
        if fields.get("name") != skill.name:
            errors.append(f"{skill.name}: skill name must match its directory")
        if not 1 <= len(info["description"]) <= DESCRIPTION_LIMIT:
            errors.append(f"{skill.name}: description must contain 1–{DESCRIPTION_LIMIT} characters")
    for required in [skill / "LICENSE", skill / "SOURCES.md",
                     *(skill / name for name in REQUIRED_SCRIPTS.get(skill.name, [])),
                     *(skill / "licenses" / name for name in REQUIRED_LICENSES.get(skill.name, []))]:
        if not required.is_file():
            errors.append(f"Missing distribution file: {required.relative_to(ROOT)}")
    return errors, info


def check_shared(sync, skills):
    errors = []
    try:
        entries = sync.manifest()
    except (OSError, ValueError) as error:
        return [f"shared/manifest.json: {error}"]
    names = {path.name for path in SHARED.glob("*.md")}
    for name in sorted(names - set(entries)):
        errors.append(f"shared/{name}: not listed in shared/manifest.json")
    for name, consumers in sorted(entries.items()):
        if name not in names:
            errors.append(f"shared/manifest.json: missing source shared/{name}")
            continue
        for consumer in consumers:
            if SKILLS / consumer not in skills:
                errors.append(f"shared/manifest.json: unknown skill {consumer} for {name}")
    drift = False
    for source, copy in sync.copies():
        if not source.is_file() or copy.parent.parent not in skills:
            continue
        if not copy.is_file() or copy.read_text() != sync.expected(source):
            errors.append(f"{copy.relative_to(ROOT)}: differs from {source.relative_to(ROOT)}")
            drift = True
    expected_copies = {copy for _, copy in sync.copies()}
    for skill in skills:
        for copy in (skill / "references").glob("*.md"):
            if copy not in expected_copies and "Generated from shared/" in copy.read_text()[:200]:
                errors.append(f"{copy.relative_to(ROOT)}: generated copy not in shared/manifest.json")
                drift = True
    if drift:
        errors.append("run python3 scripts/sync_shared.py")
    return errors


def check_query_list(container, key, label):
    errors = []
    items = container.get(key)
    if not isinstance(items, list) or not items:
        return [f"{label}.{key}: must be a non-empty list of strings"], set(), 0
    seen = set()
    for index, item in enumerate(items):
        if not isinstance(item, str) or not item.strip():
            errors.append(f"{label}.{key}[{index}]: must be a non-empty string")
            continue
        normalized = item.strip().casefold()
        if normalized in seen:
            errors.append(f"{label}.{key}: duplicate query: {item!r}")
        else:
            seen.add(normalized)
    return errors, seen, len(items)


def check_trigger_queries(skills):
    rel = TRIGGER_QUERIES.relative_to(ROOT)
    counts = {skill.name: (0, 0) for skill in skills}
    route_stats = {"routes": 0, "should_route": 0, "should_not_route": 0}
    if not TRIGGER_QUERIES.is_file():
        return [f"Missing trigger eval file: {rel}"], counts, route_stats
    try:
        data = json.loads(TRIGGER_QUERIES.read_text())
    except (OSError, ValueError) as error:
        return [f"{rel}: invalid JSON ({error})"], counts, route_stats
    if not isinstance(data, dict):
        return [f"{rel}: top-level value must be a JSON object"], counts, route_stats

    errors = []
    for skill in skills:
        entry = data.get(skill.name)
        if not isinstance(entry, dict):
            errors.append(f"{rel}: missing object entry for skill {skill.name}")
            continue
        pos_errors, pos_seen, pos_count = check_query_list(entry, "should_trigger", f"{rel}:{skill.name}")
        neg_errors, neg_seen, neg_count = check_query_list(entry, "should_not_trigger", f"{rel}:{skill.name}")
        errors.extend(pos_errors)
        errors.extend(neg_errors)
        overlap = pos_seen & neg_seen
        if overlap:
            errors.append(f"{rel}:{skill.name}: query appears in both should_trigger and should_not_trigger")
        counts[skill.name] = (pos_count, neg_count)

    if "internal_routes" in data:
        routes = data["internal_routes"]
        if not isinstance(routes, dict) or not routes:
            errors.append(f"{rel}: internal_routes must be a non-empty object")
        else:
            refs_dir = (SKILLS / "frontend-craft" / "references").resolve()
            for filename, spec in sorted(routes.items()):
                if not isinstance(filename, str) or not filename.endswith(".md") or Path(filename).name != filename:
                    errors.append(f"{rel}: internal_routes key must be a markdown filename: {filename!r}")
                    continue
                target = (refs_dir / filename).resolve()
                if not target.is_relative_to(refs_dir) or not target.is_file():
                    errors.append(
                        f"{rel}: internal_routes reference not found: "
                        f"skills/frontend-craft/references/{filename}"
                    )
                if not isinstance(spec, dict):
                    errors.append(f"{rel}: internal_routes.{filename} must be an object")
                    continue
                pos_errors, pos_seen, pos_count = check_query_list(
                    spec, "should_route", f"{rel}:internal_routes.{filename}"
                )
                neg_errors, neg_seen, neg_count = check_query_list(
                    spec, "should_not_route", f"{rel}:internal_routes.{filename}"
                )
                errors.extend(pos_errors)
                errors.extend(neg_errors)
                if pos_seen & neg_seen:
                    errors.append(
                        f"{rel}:internal_routes.{filename}: query appears in both should_route and should_not_route"
                    )
                route_stats["routes"] += 1
                route_stats["should_route"] += pos_count
                route_stats["should_not_route"] += neg_count
    return errors, counts, route_stats


def description_tokens(text):
    return {
        token for token in re.findall(r"[a-z0-9]+", text.lower())
        if len(token) > 1 and token not in STOPWORDS
    }


def inspect():
    skills = sorted(path for path in SKILLS.iterdir() if path.is_dir()) if SKILLS.is_dir() else []
    if not skills:
        return ["No skills found under skills/"], {"skills": [], "overlaps": [], "internal_routes": {}}
    errors = []
    skill_info = {}
    for skill in skills:
        skill_errors, info = check_skill(skill)
        errors.extend(skill_errors)
        skill_info[skill.name] = info
    for required in [ROOT / "README.md", ROOT / "LICENSE"]:
        if not required.is_file():
            errors.append(f"Missing distribution file: {required.relative_to(ROOT)}")
    errors.extend(check_shared(load_sync(), skills))
    trigger_errors, trigger_counts, route_stats = check_trigger_queries(skills)
    errors.extend(trigger_errors)

    graph = {}
    documents = sorted(path for path in ROOT.rglob("*.md") if ".git" not in path.parts)
    for document in documents:
        body = document.read_text()
        home = owner(document, skills)
        shared = document.is_relative_to(SHARED)
        if (home or shared) and re.search(r"/(Users|home)/[^\s]+", body):
            errors.append(f"{document.relative_to(ROOT)}: machine-specific path")
        links = []
        for target in re.findall(r"\[[^\]\n]+\]\(([^)\s]+)\)", body):
            url = urlsplit(target)
            if url.scheme or url.netloc or not url.path:
                continue
            destination = (document.parent / unquote(url.path)).resolve()
            if not destination.is_relative_to(ROOT):
                errors.append(f"{document.relative_to(ROOT)}: link escapes repository: {target}")
            elif not destination.exists():
                errors.append(f"{document.relative_to(ROOT)}: missing link: {target}")
            elif home and not destination.is_relative_to(home):
                errors.append(f"{document.relative_to(ROOT)}: installed reference escapes skill: {target}")
            elif shared and destination.parent != SHARED:
                errors.append(f"{document.relative_to(ROOT)}: shared file may link only to shared files: {target}")
            links.append(destination)
        graph[document] = links

    audit_rows = []
    for skill in skills:
        entry = skill / "SKILL.md"
        reached, pending = set(), [entry]
        while pending:
            path = pending.pop()
            if path not in reached:
                reached.add(path)
                pending.extend(graph.get(path, []))
        refs = sorted((skill / "references").glob("*.md"))
        reachable_refs = 0
        for reference in refs:
            if reference in reached:
                reachable_refs += 1
            else:
                errors.append(f"Unreachable reference: {reference.relative_to(ROOT)}")
        info = skill_info[skill.name]
        pos_count, neg_count = trigger_counts.get(skill.name, (0, 0))
        audit_rows.append({
            "name": skill.name,
            "lines": info["lines"],
            "description": info["description"],
            "desc_chars": len(info["description"]),
            "desc_remaining": DESCRIPTION_LIMIT - len(info["description"]),
            "reachable_refs": reachable_refs,
            "total_refs": len(refs),
            "should_trigger": pos_count,
            "should_not_trigger": neg_count,
        })

    overlaps = []
    for left, right in combinations(audit_rows, 2):
        left_tokens = description_tokens(left["description"])
        right_tokens = description_tokens(right["description"])
        union = left_tokens | right_tokens
        shared_tokens = sorted(left_tokens & right_tokens)
        score = (len(shared_tokens) / len(union)) if union else 0.0
        overlaps.append({
            "left": left["name"],
            "right": right["name"],
            "jaccard": score,
            "shared_count": len(shared_tokens),
            "union_count": len(union),
            "shared_tokens": shared_tokens,
        })

    return errors, {"skills": audit_rows, "overlaps": overlaps, "internal_routes": route_stats}


def validate():
    return inspect()[0]


def format_audit(audit):
    headers = ["Skill", "SKILL.md lines", "Description chars", "Reachable refs", "Trigger queries (+ / -)"]
    rows = []
    warnings = []
    for row in audit["skills"]:
        line_cell = f"{row['lines']}"
        if row["lines"] > SKILL_WARN_LINES:
            line_cell += " (!)"
            warnings.append(
                f"WARN {row['name']}: SKILL.md has {row['lines']} lines (soft budget <= {SKILL_WARN_LINES})"
            )
        desc_cell = f"{row['desc_chars']}/{DESCRIPTION_LIMIT} ({row['desc_remaining']} left)"
        if row["desc_chars"] > DESCRIPTION_WARN_CHARS:
            desc_cell += " (!)"
            warnings.append(
                f"WARN {row['name']}: description is {row['desc_chars']}/{DESCRIPTION_LIMIT} chars "
                f"(soft budget <= {DESCRIPTION_WARN_CHARS})"
            )
        refs_cell = f"{row['reachable_refs']}/{row['total_refs']}"
        queries_cell = f"{row['should_trigger']} / {row['should_not_trigger']}"
        rows.append([row["name"], line_cell, desc_cell, refs_cell, queries_cell])

    widths = [max(len(headers[i]), *(len(r[i]) for r in rows)) for i in range(len(headers))] if rows else []
    lines = ["Skill Audit Summary", "==================="]
    if rows:
        fmt = "  ".join(f"{{:<{w}}}" for w in widths)
        lines.append(fmt.format(*headers))
        lines.append(fmt.format(*("-" * w for w in widths)))
        for row in rows:
            lines.append(fmt.format(*row))

    route_stats = audit.get("internal_routes") or {}
    if route_stats.get("routes"):
        lines.append(
            f"\nInternal route evals (frontend-craft): {route_stats['routes']} references "
            f"({route_stats['should_route']} should_route / {route_stats['should_not_route']} should_not_route)"
        )

    overlaps = audit.get("overlaps") or []
    if overlaps:
        lines.append("\nDescription Token Overlap (Jaccard, stopwords filtered)")
        lines.append("-------------------------------------------------------")
        for item in overlaps:
            shared_preview = ", ".join(item["shared_tokens"]) if item["shared_tokens"] else "(none)"
            lines.append(
                f"{item['left']} <-> {item['right']}: "
                f"{item['jaccard']:.3f} ({item['shared_count']}/{item['union_count']} tokens)"
            )
            lines.append(f"  shared: {shared_preview}")

    if warnings:
        lines.append("\nSoft Warnings")
        lines.append("-------------")
        lines.extend(warnings)

    return "\n".join(lines)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Validate skill package contracts and optionally print an audit.")
    parser.add_argument(
        "--audit",
        action="store_true",
        help="Print skill budget, reference reachability, trigger eval counts, and description overlap.",
    )
    args = parser.parse_args(argv)
    problems, audit = inspect()
    if args.audit:
        print(format_audit(audit))
        print()
    if problems:
        print("\n".join(problems), file=sys.stderr)
        raise SystemExit(1)
    print(
        "PASS: package metadata shape, local links, portable references, "
        "shared copies, distribution files and trigger eval queries"
    )


if __name__ == "__main__":
    main()
