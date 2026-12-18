# GPS Executive Resource Site

An interactive, one-page site for the GPS (Growing Pathways for Students) X-Team and SCDE
leadership. It starts with the charter's three strategic goals and drills down to the Year 1
objectives, the activities and deliverables under each, their status, and the measures (KPIs)
that show progress on each goal.

## How the site is organized

| Level | What it is | File |
|---|---|---|
| Charter | Mission, vision, purpose, principles, roles | `_data/charter.yml` |
| Goals | The charter's three strategic goals and what success means | `_data/goals.yml` |
| Objectives | The six Year 1 objectives from the charter appendix, each linked to the goals it supports | `_data/objectives.yml` |
| Activities & deliverables | Listed under each objective, each with a status, a note, and evidence | `_data/objectives.yml` |
| KPIs | Measures attached to each goal, each with a source and date | `_data/kpis.yml` |
| Milestones | Dated decisions and upcoming events | `_data/milestones.yml` |
| Settings | Title, Year 1 dates, last review date | `_data/site.yml` |

All content lives in those YAML files. `index.html` and `assets/` only display it, so updating the
site never means touching HTML.

## The publishing rule

**Nothing goes on the site unless it has been checked.** In practice:

- Every change comes in as a pull request and is reviewed by the GPS initiative lead (see `.github/CODEOWNERS`).
- Every status other than "Status needed" points to evidence (a document, meeting minutes, or report).
- Every KPI number has a source and an `as_of` date.
- An automatic check (`scripts/validate.py`) runs on every pull request and blocks changes that break these rules.

How to propose a change is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Hosting

The site runs on GitHub Pages with no build tools: Pages reads `index.html` and the `_data` files
directly. To turn it on: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root**.

Note that a GitHub Pages site on a free plan is public to anyone with the link.

## A one-file copy

`python scripts/build_standalone.py` writes `dist/gps-site.html`, a single file with everything
inside it. It works offline and can be emailed or saved to SharePoint and downloaded. Every pull
request also produces this file as a download under the "Check site data" run.
