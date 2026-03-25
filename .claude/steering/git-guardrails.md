---
inclusion: auto
description: Mandatory git operation safety rules and sensitive file protections
---

# Git Guardrails — Mandatory

## AI Must Never Do Autonomously
- Run git push, git commit or git add without explicit developer approval
- Read, log or output contents of .env or wp-config.php
- Suggest bypassing or overriding .gitignore rules
- Create, delete or force-push branches
- Modify anything inside .git/

## Before Any Git Operation
Always show the full git diff and wait for explicit developer
approval before proceeding. List every file that will be staged
and confirm none are in .gitignore.

## Sensitive Files — Always Off-Limits
- wp-config.php
- .env / .env.*
- *.key / *.pem / *.p12
- Any file containing passwords, tokens or API keys
- .claude/mcp.json — contains Figma API key, must never be committed

## figma-cache/ — Commit With Awareness
- figma-cache/ may be committed to Git to share cached design data across the team
- Before staging, confirm the repo is private — Figma JSON contains proprietary design data
- Never commit figma-cache/ to a public repository
- If in doubt, add figma-cache/ to .gitignore and share via internal file share instead

## If Sensitive Data Is Spotted
Flag it immediately and stop. Do not proceed with any git
operation until the file is removed from staging.