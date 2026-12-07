---
description: Standard Git workflow for Family History Photos — always commit and push verified changes to GitHub.
---

# Repository Workflow Rules

- **Always commit and push after making changes:** After modifying code in this repository and verifying it passes (`npm run lint` and `npm run build`), automatically stage only the files intentionally changed for the task, commit with a clear commit message, and push to `origin main` so GitHub Pages updates automatically.
- **Protect unrelated and sensitive files:** Do not stage or commit secrets (`.env`) or unrelated untracked scratch/artifact files (such as `tutorial-video/.hyperframes/artifacts/checks/`).
