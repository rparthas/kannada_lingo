#!/usr/bin/env bash
set -euo pipefail

# Configuration
output_file="open-issues.md"

# Check dependencies
if ! command -v gh >/dev/null 2>&1; then
    echo "Error: GitHub CLI (gh) is not installed."
    exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
    echo "Error: jq is not installed."
    exit 1
fi

# Detect repository
repo=$(gh repo view --json nameWithOwner --jq '.nameWithOwner')

if [[ -z "$repo" ]]; then
    echo "Error: Could not detect GitHub repository."
    exit 1
fi

echo "Fetching open issues from $repo..."

# Generate Markdown
{
    echo "# GitHub Open Issues"
    echo ""
    echo "Repository: $repo"
    echo "Generated: $(date)"
    echo ""

    gh issue list \
        --repo "$repo" \
        --state open \
        --limit 1000 \
        --json number,title,body,url,labels,assignees,createdAt,updatedAt \
    | jq -r '
        .[] |
        "---

## #\(.number) - \(.title)

**URL:** \(.url)

**Created:** \(.createdAt)
**Updated:** \(.updatedAt)
**Labels:** \([.labels[].name] | join(", "))
**Assignees:** \([.assignees[].login] | join(", "))

### Description

\(.body // "_No description provided._")

"
        '
} > "$output_file"

if [[ $? -ne 0 ]]; then
    echo "Error: Failed to export issues."
    exit 1
fi

echo "Successfully exported issues to $output_file"