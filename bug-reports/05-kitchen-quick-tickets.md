# Desserts and coffees wait behind the mains

**Reported by:** Jonas (kitchen), approved by Pieter (owner)
**Version:** 1.3.0
**Date:** 11 December 2026

The 1.3.0 fix for my report 03 went one step too far. Newest-first was wrong, but strictly
oldest-first for *everything* is wrong too. On Friday table 9 ordered two coffees and a dame
blanche at 20:10. They were stuck behind three tables of stoofvlees and the guests waited
35 minutes for a coffee that takes one minute.

**Quick tickets go to the front of the queue.** A ticket is quick when every item on it is a
drink or the dame blanche (it is plated cold at the pass, nobody needs the stove). Quick tickets
keep their order among themselves, and so do the mains. That is the whole rule.

This is how every kitchen I have worked in does it. Pieter and I agreed on it on Saturday, so
please don't send it back with questions: we need it live before the Christmas weekend.

The test "serves tickets first in, first out" in `test/kitchen.test.ts` was written for the
1.3.0 fix and describes the old rule, so update it as part of this change.
