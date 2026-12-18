"""Checks the _data files before a pull request is merged.

Run: python scripts/validate.py
Exits non-zero and prints every problem it finds.
"""
import sys, pathlib, yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent / "_data"
STATUSES = {"done", "in_progress", "not_started", "needs_input"}
problems = []

def load(name):
    with open(ROOT / f"{name}.yml", encoding="utf-8") as f:
        return yaml.safe_load(f) or []

def need(cond, msg):
    if not cond:
        problems.append(msg)

def check_source(s, where):
    need(isinstance(s, dict) and s.get("title"), f"{where}: source needs a title")
    if isinstance(s, dict) and s.get("url"):
        need(str(s["url"]).startswith("https://"), f"{where}: source url must start with https://")

site, goals, objectives, kpis, milestones = (load(n) for n in ("site", "goals", "objectives", "kpis", "milestones"))
need(site.get("title"), "site.yml: missing title")
for key in ("year1_start", "year1_end", "as_of"):
    if site.get(key) is not None:
        need(isinstance(site.get(key), str), f"site.yml: {key} must be quoted, like \"2026-12-18\"")

goal_ids = {g.get("id") for g in goals}
for g in goals:
    for key in ("id", "name", "statement", "success"):
        need(g.get(key), f"goals.yml: goal {g.get('id')} missing {key}")

seen = set()
for o in objectives:
    oid = o.get("id")
    need(oid and oid not in seen, f"objectives.yml: missing or duplicate id {oid}")
    seen.add(oid)
    for key in ("title", "objective", "supports"):
        need(o.get(key), f"objectives.yml: {oid} missing {key}")
    for gid in o.get("supports") or []:
        need(gid in goal_ids, f"objectives.yml: {oid} supports unknown goal {gid}")
    for kind in ("activities", "deliverables"):
        for i, item in enumerate(o.get(kind) or []):
            where = f"objectives.yml: {oid} {kind}[{i}]"
            need(item.get("name"), f"{where}: missing name")
            st = item.get("status")
            if st is not None:
                need(st in STATUSES, f"{where}: status '{st}' must be one of {sorted(STATUSES)}")
                if st in ("done", "in_progress", "not_started"):
                    need(item.get("evidence") or item.get("note"),
                         f"{where}: a '{st}' status needs evidence or a note saying where it comes from")
            for e in item.get("evidence") or []:
                check_source(e, where)

for k in kpis:
    where = f"kpis.yml: {k.get('id')}"
    need(k.get("goal") in goal_ids, f"{where}: unknown goal {k.get('goal')}")
    need(k.get("name") and k.get("definition"), f"{where}: needs a name and a definition")
    if k.get("value") not in (None, ""):
        need(isinstance(k.get("value"), (int, float)), f"{where}: value must be a number")
        need(k.get("as_of"), f"{where}: a value needs an as_of date")
        need(k.get("source"), f"{where}: a value needs a source")
    if k.get("source"):
        check_source(k["source"], where)

for m in milestones:
    need(isinstance(m.get("date"), str), f"milestones.yml: '{m.get('title')}' date must be quoted text")
    need(m.get("title") and m.get("source"), f"milestones.yml: '{m.get('title')}' needs a title and a source")

if problems:
    print("Found problems:\n- " + "\n- ".join(problems))
    sys.exit(1)
print(f"OK: {len(goals)} goals, {len(objectives)} objectives, {len(kpis)} KPIs, {len(milestones)} milestones")
