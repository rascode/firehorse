# firehorse-mcp

The MCP server for [Firehorse](https://firehorse.design), the agent-first CSS design system. Connect the server, and your agent looks up real Firehorse components, tokens and rules instead of inventing markup.

## Connect

In Claude Code, run:

```sh
claude mcp add firehorse -- npx -y firehorse-mcp
```

Other MCP clients (Claude Desktop, Cursor and the rest) start the same command:

```json
{
  "mcpServers": {
    "firehorse": { "command": "npx", "args": ["-y", "firehorse-mcp"] }
  }
}
```

The server runs over stdio and makes no network calls. Everything the server answers comes from the `firehorse` package, which installs with it.

## Tools

| Tool | What the tool returns |
| --- | --- |
| `list_families` | Every public component family, with its stable ID, section and page |
| `search_components` | The components that match a name, a class or an ID |
| `get_component` | The exact markup, classes and settings for any ID, such as `CHP-1.3` |
| `get_tokens` | The design tokens with their values, light and dark |
| `list_themes` | The built-in themes |
| `get_theme` | One theme, such as `mustang` |
| `get_rules` | The rules an agent follows when building with Firehorse |
| `compose_page` | A starter page that links Firehorse and stacks the components you name |
| `match_component` | The components that can show a semantic type, such as a price or a date, ranked |
| `check` | A review of a draft (markup or CSS) before you commit it, with an exact fix for each finding |

## Versions

`firehorse-mcp` ships with `firehorse` from one release and shares its version. The commands for people (check, audit, match, theme, export and schema) are the [`firehorse-cli`](https://www.npmjs.com/package/firehorse-cli) package.

MIT licensed. Source and issues: [github.com/rascode/firehorse](https://github.com/rascode/firehorse).
