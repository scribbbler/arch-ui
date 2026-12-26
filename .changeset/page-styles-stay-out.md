---
"@superuikit/components": minor
---

**Breaking:** the styles of your page for `h3`, `p`, `ul`, `a` and other elements don't change our components anymore. Before, `h3 { color: brown }` also colored the heading of a `MessageCard`. If you changed a component this way on purpose, use its `className`.

This holds for rules with elements only, such as `h3` or `a:hover`. A rule with a class, such as `.article h3`, still wins.
