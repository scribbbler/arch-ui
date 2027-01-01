# @superuikit/mcp-server

Lets an AI agent ask about Super UI, such as "which props does Button have?". It uses MCP, a common way for agents to use tools.

**Not on npm yet.** It works from a copy of this project only.

## Start it

Run `pnpm install` in the top folder. Then add this to the MCP settings of your agent, with your own folder:

```json
{
  "mcpServers": {
    "super-ui": {
      "command": "pnpm",
      "args": [
        "--silent",
        "--dir",
        "/your/folder/super-ui/packages/mcp-server",
        "exec",
        "tsx",
        "/your/folder/super-ui/packages/mcp-server/src/index.ts"
      ]
    }
  }
}
```

## What it can answer

| Tool | What it does |
|------|--------------|
| `find_component`, `list_components` | Finds components by name or by an everyday word |
| `get_component` | Gives the props, sizes and rules of one component |
| `list_tokens`, `get_token`, `get_token_alias_chain` | Finds colors, spaces and other values |
| `get_pattern` | Shows how parts work together |
| `validate_usage` | Checks code for one component at a time |
| `list_deprecated` | Lists what is going away |

## License

MIT
