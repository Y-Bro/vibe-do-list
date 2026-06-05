# Coordination files

These three files are how agents communicate across worktrees.

- REVIEW_QUEUE.md     → writers append entries when work is ready for review
- REVIEW_COMMENTS.md  → reviewers append findings, end with "## APPROVED <ts> <sha>"
- ESCALATIONS.md      → disputes the writer and reviewer can't resolve in one round

## Conventions
- Append-only. Never delete or rewrite history in these files.
- Every entry has an ISO timestamp.
- Reviewers reference the commit SHA they reviewed.
- Writers reference the SHA where they addressed a comment ("fixed in <sha>").
