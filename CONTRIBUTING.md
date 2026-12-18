# Updating the GPS site

You do not need to install anything. Everything below happens on github.com.

## The quick way: edit in the browser

1. Open the file you want to change in `_data/` (usually `objectives.yml` or `kpis.yml`).
2. Click the pencil icon (**Edit this file**).
3. Make your change. Keep the indentation exactly as it is; YAML uses spaces to know what belongs to what.
4. Scroll down, choose **Create a new branch for this commit and start a pull request**, and click **Propose changes**.
5. Fill in the pull request form: what changed and where it comes from.
6. The automatic check runs in about a minute. If it fails, open **Details** to see what to fix.
7. The GPS initiative lead reviews and merges. The site updates a minute or two after the merge.

## Common changes

### Update an activity's status

```yaml
    - name: Inventory all GPS data assets and services.
      status: done            # done | in_progress | not_started | needs_input
      note: One sentence a busy executive can read.
      evidence:
        - title: 01 One Page Inventory Report
          path: 04_GPS Inventory/01 One Page Inventory Report.docx   # path in the X-Team SharePoint library
```

- `needs_input` shows as "Status needed". Use it when nobody has reported a status yet.
- Any other status needs `evidence` or a `note` saying where it comes from.
- For a file outside the X-Team SharePoint library, use `where:` instead of `path:`, for example `where: Wyatt's GPS working files`. For a public web page use `url:`.

### Add or update a KPI

```yaml
- id: K-G2-1
  goal: G2                     # which goal it supports: G1, G2 or G3
  name: Administrator Navigator users (October)
  definition: Users of Administrator Navigator during October.
  value: 2008                  # leave empty while the measure is being set up
  unit: users
  as_of: "2026-10"             # quote dates
  compare_value: 1042          # optional
  compare_label: October 2025  # optional
  target:                      # optional
  source:
    title: X-Team meeting deck, 2026-12-15
    where: Wyatt's GPS working files
```

### Add a milestone

```yaml
- date: "2027-01-26"
  title: X-Team reviews the draft strategic plan
  source: {title: X-Team meeting minutes, path: 01_Governance/05_Meetings/...}
```

Add `upcoming: true` for something that has not happened yet. It then also appears under "Coming up" on the overview.

### After a status review

Change `as_of` in `_data/site.yml` to the review date. It shows in the footer of every page.

## Rules of the road

- No student-level data, passwords, or anything that should not be public.
- Use product names people know: Administrator Navigator and Teacher Navigator.
- Plain language. If a term needs explaining, explain it in the note.
