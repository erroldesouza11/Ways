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

## If Sensitive Data Is Spotted
Flag it immediately and stop. Do not proceed with any git
operation until the file is removed from staging.