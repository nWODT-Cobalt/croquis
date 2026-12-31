# Working on Croquis

- Read README.md for the app overview and PRODUCT.md for requirements and current status. Keep both up to date when decisions or implementation change. Treat proposals and backlog ideas as unapproved.
- Work directly on main for now. Keep the repo small and updates concise. Defer pull request workflows, CI and deployment until requested.
- Prioritize phone use, drawing feel, privacy and offline operation. Keep assets local and avoid unnecessary dependencies.
- Check the behavior affected by each change and report any limits on device testing.
- For Codex previews, open http://localhost:8173/#preview in the in-app browser. If the server is stopped, run `python3 -m http.server 8173 --bind 127.0.0.1 --directory public` from the repo root first.
- Reload the same Codex preview tab before replying at the end of each interaction. Keep the tab open so its test drawing and undo history survive the reload.
