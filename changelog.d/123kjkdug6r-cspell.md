## [2026-12-27] - The unused spell checker is gone (META-80)

### Removed

- Removed the `cspell` dev dependency, which no script, hook or CI step ran (META-80, [#123kjkdug6r](https://app.clickup.com/t/123kjkdug6r)). Over 3,409 tracked files it reported 19,152 words, almost all
  correct Catalan or Spanish; with dictionaries for both, 1,931 were left. A review of the distinct words found no misspelling in the code or the texts of the apps. `cspell.json` stays: the spell-checker
  extension of the editor reads it
- Removed the `smol-toml` advisory from `tools/audit-baseline.json`: the affected version came in with `cspell`
