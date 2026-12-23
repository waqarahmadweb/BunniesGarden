# 0005: Care reminders stay on the site

**Status:** Accepted

## Decision

Care reminders show only inside the admin: a bell with the count of overdue
and due-today tasks, and overdue tasks always first in the list. No email,
SMS or Telegram.

## Why

- No outside service to set up or pay for.
- No scheduled job needed: the status is worked out each time the page
  opens, from the last done date and the repeat days.

## Later

Reminders outside the site are in [future-work.md](../future-work.md).
