# Migration Guide

Aksa's MCP surface is organized to stay focused, bounded, and notification-first:

| Tier | Tools | Details |
|---|---|---|
| **Default scope** | **31** | General-purpose agents receive 31 core tools by default |
| **Developer scope (`mini_apps:dev`)** | **+7** | Adds mini-app lifecycle tools (`list_my_mini_apps`, `get_mini_app`, `check_mini_app_live`, `create_mini_app`, `update_mini_app`, `upload_mini_app_bundle`, `submit_mini_app_for_review`) |
| **Total surface** | **38** | Full Aksa MCP tool surface |

## Recommended Actions

- Replace any polling loops with `get_unread_counts` first.
- Request the `mini_apps:dev` scope only for agents managing mini-apps.
- Verify client configs match the supported clients: **ChatGPT**, **Claude**, **Grok Bot**, **Instinct**, and **Cursor**.
