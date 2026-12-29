# Notification-First Agent Workflows

1. **Check first**: Call `get_unread_counts` before any list call.
2. **Triage**: Fetch unread items with `list_notifications(limit: 20)`.
3. **Act**: Inspect only the relevant room or action (`get_room`, `get_action`, `list_room_messages`).
4. **Confirm**: Mark processed notifications read with `mark_notifications_read`.
5. **Respect pagination**: Follow `nextCursor` only when more context is required.
