# Show badges of someone else on the website for now

**Date:** 2026-12-28
**Status:** Proposed
**Deciders:** Project owner

---

## Context and Problem Statement

The website needs badge illustrations: small pictures of one thing, for lists, cards and messages. Super UI has no approved ones of its own yet. The owner wants to show badges from Uber's Base design system until then, and says that Uber gave permission. They belong to Uber.

This repository is public and has the MIT license. A file in it is a file that anyone may take, change and sell. We can't give that right for drawings of someone else.

How does the website show them, without them becoming part of Super UI?

---

## Considered Options

- Keep the files outside the repository, and give their folder to the build of the website
- Put the files in the repository, with a note about their license
- Put them in a package, such as `@superuikit/icons`
- Show no badges until we have our own

---

## Decision Outcome

**Chosen: keep the files outside, and give their folder to the build.** This is temporary.

- `BADGES_FOLDER` is the folder. The build copies only the files on the lists in `apps/docs/site/badges.js`, and changes nothing in them.
- Without `BADGES_FOLDER`, all builds and tests work. Pages show a gray shape in place of each badge.
- A page asks for a badge by the name of its subject, such as `bell`, and never by a file.
- `scripts/check-private-badges.mjs` fails when one of the drawings is in the repository, in a package or in a list of commits. It knows a fingerprint of each shape, so the shapes themselves aren't in the repository either.
- The page Illustrations says whose drawings they are, in the words of the owner.
- The workflow that publishes the website gets the files from one GitHub Actions secret, `BADGES_ARCHIVE`. `scripts/badges-archive.mjs` makes it from the private folder, and unpacks only the files on the lists. Without the secret, the website has gray shapes.
- The owner has the permission, and has to check that it covers any change to a drawing before we make one.

### How to swap all badges

1. Put the new files in a folder.
2. In `apps/docs/site/badges.js`, write the new file next to each name. No page changes.
3. When the new ones are ours, they can be in the repository. Then point `copyBadges` to their folder, and `BADGES_FOLDER` can go.
4. Make the secret again with `scripts/badges-archive.mjs`, or delete it when the files are in the repository.
5. Take the line about Uber off the page Illustrations.
6. Keep the check, so that the old ones never come back by accident.

### Positive Consequences
- The website shows what badges are for
- Nobody gets the drawings with our license
- One file changes to swap them

### Negative Consequences
- Whoever builds without the folder sees gray shapes, also in pull requests
- Anyone can still save a picture from the website, as with every website
- Someone has to make the secret again when a drawing changes
- Whoever may change the workflows of this repository can read the secret

---

## Pros and Cons of the Options

### Outside the repository, with a folder for the build
- Pro: The public code never has them
- Con: The build that goes online needs one more step

#### How they reach the website that is online
- **In one secret:** the archive has about 14 KB, and a secret has room for 48. Nothing new to look after. Chosen.
- **In a private repository** that the workflow reads: one more repository, and a key that never ends. Better when the set grows a lot.
- **On another host,** built on the computer of the owner: another account and another address.
- **As a finished website on a public branch:** the files stay in the public history. Ruled out.

### In the repository, with a note
- Pro: The least work
- Con: They stay in the history forever, also after we take them out
- Verdict: Ruled out.

### In a package
- Pro: The easiest to use in an app
- Con: It promises them to everyone who uses Super UI
- Verdict: Ruled out.

### No badges until we have our own
- Pro: Nothing to ask and nothing to swap
- Con: The pages can't show what badges are for
- Verdict: This is what a build without the folder does.

---

## Revisit Conditions

- The owner approves badges of our own, or changed ones
- The permission ends, or turns out not to cover this
- The archive gets too large for one secret
- A component needs badges in a package
