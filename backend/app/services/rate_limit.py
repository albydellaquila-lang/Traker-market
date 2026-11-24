from collections import defaultdict
from datetime import date

MAX_MESSAGES_PER_DAY = 20

# In-memory, per-process counter: resets on restart and isn't shared across
# multiple backend instances. Good enough for a single-instance demo deploy;
# a real multi-instance deployment would need a shared store (Redis) instead.
_counts: dict[str, tuple[date, int]] = defaultdict(lambda: (date.today(), 0))


def check_and_increment(client_id: str) -> tuple[bool, int]:
    """Returns (allowed, remaining_today)."""
    today = date.today()
    last_date, count = _counts[client_id]
    if last_date != today:
        count = 0
    count += 1
    _counts[client_id] = (today, count)
    remaining = max(0, MAX_MESSAGES_PER_DAY - count)
    return count <= MAX_MESSAGES_PER_DAY, remaining
