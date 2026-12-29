# Tools Reference (38 Total)

Aksa MCP exposes **38 bounded, notification-first tools**: **31 default tools** plus **7 developer tools** behind the `mini_apps:dev` scope. See [Tool Scopes](scopes.md).

## Summary

| Tier | Count | Description |
|---|---|---|
| **Default** | 31 | Core profile, notifications, rooms, discover, actions, share, posts, and utility tools |
| **`mini_apps:dev`** | +7 | Developer lifecycle tools for mini-apps |
| **Total** | **38** | Full Aksa MCP tool surface |

## Tools by Domain

| Domain | Scope | Count | Tools |
|---|---|---|---|
| **Profile** | Default | 3 | `get_me`, `get_profile`, `update_profile` |
| **Notifications** | Default | 5 | `get_unread_counts`, `list_notifications`, `mark_notifications_read`, `get_notification_settings`, `update_notification_settings` |
| **Rooms** | Default | 9 | `list_rooms`, `get_room`, `list_room_messages`, `send_room_message`, `join_room`, `archive_room`, `unarchive_room`, `list_archived_rooms`, `create_room` |
| **Discover** | Default | 3 | `discover`, `search`, `get_follow_suggestions` |
| **Actions** | Default | 7 | `list_actions`, `get_action`, `create_action`, `edit_action`, `archive_action`, `submit`, `get_action_progress` |
| **Share** | Default | 2 | `get_invite_link`, `get_action_link` |
| **Posts** | Default | 1 | `react_post` |
| **Utility** | Default | 1 | `report_problem` |
| **Mini Apps** | `mini_apps:dev` | 7 | `list_my_mini_apps`, `get_mini_app`, `check_mini_app_live`, `create_mini_app`, `update_mini_app`, `upload_mini_app_bundle`, `submit_mini_app_for_review` |

> **Tip:** Always call `get_unread_counts` first before listing rooms or notifications.
