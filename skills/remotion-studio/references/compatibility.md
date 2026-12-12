# Compatibility and install locations

The skill is a standard folder with `SKILL.md` (YAML frontmatter `name` + `description`). `install.sh` copies it to the right place.

| Agent | Project scope | Global scope | Status |
|---|---|---|---|
| Claude Code | `.claude/skills/remotion-studio/` | `~/.claude/skills/remotion-studio/` | standard |
| Antigravity (IDE/CLI) | `.agents/skills/remotion-studio/` | `~/.gemini/config/skills/remotion-studio/` (IDE); CLI may use `~/.gemini/antigravity-cli/skills/` | per public docs; verify on your version |
| OpenCode | `.opencode/skills/remotion-studio/` (also reads `.claude/skills/`) | `~/.config/opencode/skills/remotion-studio/` | verify on your version |
| Hermes Agent | n/a | `~/.hermes/skills/remotion-studio/` | verify on your version |
| Anything else | copy the folder anywhere and tell the agent: "read /path/remotion-studio/SKILL.md and follow it" | | works via `AGENTS.md` |

Use a custom path with `bash install.sh --path /some/dir`.

## Agent differences to handle
- No native skill loading: the agent must be told to read `SKILL.md` first; `AGENTS.md` at the skill root does this for agents that read it.
- No shell or network (chat-only agents): the pipeline cannot run; give the user the commands instead.
- Tool names differ (Bash vs run_command); the scripts are plain `bash`/`python3`/`node` and need no agent-specific tools.
- MCP: ElevenLabs MCP is optional. Playwright MCP can replace `capture_website.mjs` if the agent has it, but the script is the default because its output format is known.
