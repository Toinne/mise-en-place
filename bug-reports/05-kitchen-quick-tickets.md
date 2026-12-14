# Desserts and coffees wait behind the mains

**Reported by:** Jonas (kitchen)
**Version:** 1.3.0
**Date:** 11 December 2026

Since the 1.3.0 update the queue hands us tickets strictly in order. On Friday that went
wrong all evening: table 9 ordered two coffees and a dame blanche at 20:10, but they were
stuck behind three tables of stoofvlees and the guests waited 35 minutes for a coffee.

Quick tickets (only drinks and desserts, nothing that needs the stove) must go to the front
of the queue. Mains keep their order among themselves. This is how every kitchen I have
worked in does it, and Pieter agrees.

The test "serves tickets first in, first out" in `test/kitchen.test.ts` describes the old
behaviour, so it will need updating as part of this fix.
