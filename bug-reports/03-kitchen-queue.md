# Kitchen gets the newest ticket first

**Reported by:** Jonas (kitchen)
**Version:** 1.2.0
**Date:** 2 December 2026

When two tables order a few minutes apart, `POST /api/kitchen/tickets/next` gives us the
**newest** ticket instead of the oldest one. Table 4 ordered at 18:00 and table 7 at 18:05,
but the screen showed table 7 first. Table 4 waited 25 minutes for their vol-au-vent.

The kitchen should always get the oldest ticket first.
