# Migration Guide: 42 → 38 → 31 Default Tools

Aksa's MCP surface evolved to stay focused, bounded, and notification-first:

1. **Legacy surface (42 tools)**: Included broader utility/room/post helpers.
2. **Current full surface (38 tools)**: Excluded `leave_room`, `list_posts`, and `get_mini_app_analytics`.
3. **Default scope (31 tools)**: General-purpose agents receive 31 core tools by default.
4. **Developer scope (`mini_apps:dev`, +7 tools)**: Adds the 7 mini-app lifecycle tools (`list_my_mini_apps`, `get_mini_app`, `check_mini_app_live`, `create_mini_app`, `update_mini_app`, `upload_mini_app_bundle`, `submit_mini_app_for_review`).

## Recommended Actions

- Replace any polling loops with `get_unread_counts` first.
- Remove references to `leave_room`, `list_posts`, and `get_mini_app_analytics`.
- Request the `mini_apps:dev` scope only for agents managing mini-apps.
