# firehorse-cli

The commands for [Firehorse](https://firehorse.design), the agent-first CSS design system: check a draft against the rules, audit a site, find the component for a kind of data, build a theme, export images and write structured data.

## Run

Run any command without installing anything first:

```sh
npx firehorse-cli check draft.html
npx firehorse-cli audit https://your-site.com
```

Or add the commands to your project, and each command runs by its own name:

```sh
npm i -D firehorse-cli
npx firehorse-check draft.html
```

`npx firehorse-cli` with no command lists the commands.

## Commands

| Command | What the command does |
| --- | --- |
| `firehorse-check draft.html` | Checks markup or CSS against the RIIG rules before you commit, with an exact fix for each finding. Exits 1 on any error |
| `firehorse-audit <file, folder or URL>` | Lists the parts of a page or site that use Firehorse, the parts that don't, and the fixes |
| `firehorse-match <semantic type>` | Finds the components that can show a kind of data, such as `price` or `entity_reference` |
| `firehorse-theme theme.json` | Builds a theme from one file and rejects any color that fails contrast |
| `firehorse-schema page.html` | Writes (`--write`) and validates Schema.org structured data |
| `firehorse-export page.html` | Saves every canvas on a page as a PNG. Needs Playwright: `npm i -D playwright` |

Every command reads its data (the components, tokens and rules) from the `firehorse` package, which installs with it.

## Versions

`firehorse-cli` ships with `firehorse` from one release and shares its version. The MCP server for agents is the [`firehorse-mcp`](https://www.npmjs.com/package/firehorse-mcp) package.

MIT licensed. Source and issues: [github.com/rascode/firehorse](https://github.com/rascode/firehorse).
