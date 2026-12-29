# Grok Bot Setup Guide

Configure Grok Bot to connect to Aksa's Streamable HTTP MCP endpoint.

## Steps

1. Copy `examples/grok-bot.json` into your Grok Bot MCP configuration.
2. Replace the placeholder with your Personal Access Key (`aksa_pat_...`).
3. Confirm access by invoking `get_me` and `get_unread_counts`.

## Scope

Grok Bot receives 35 default tools (or 42 with `mini_apps:dev`).
