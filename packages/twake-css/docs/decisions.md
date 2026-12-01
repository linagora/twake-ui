# Decisions

Decisions taken on @linagora/twake-css, oldest first. Append only: a decision that changes gets a new entry that replaces the old one and cites it. Entry format: the `twake-decisions` skill of [linagora/twake-guidelines](https://github.com/linagora/twake-guidelines/blob/main/skills/twake-decisions/SKILL.md).

Categories: UX, UI, Product, Architecture, Infra, Tech.

## 2026-11-30, [UI] The contrast scheme paints avatars and ColorList colours with their own values

- Decision: `palette.json` holds the solid colour of each avatar (`Avatar`, by avatar name) and the darker variant of the ColorList colours that the contrast scheme changes (`ColorList`, by hue name), taken from the contrast frames of the Figma library; `vars.scss` exposes them as `--twake-palette-avatar-*` and `--twake-palette-colorList-*`, with the same value in every scheme.
- Decided by: swanndesign25 (design), Figma page "Themes hight contrast" of [Library Twake](https://www.figma.com/design/6Sf5ux54xWxOjwN3j7gL78/Library-Twake?node-id=19203-46588), [linagora/twake-ui#261](https://github.com/linagora/twake-ui/issues/261)
- Why: the pastel avatar gradients and most ColorList colours fall under 3:1 on white; their contrast variants reach 4.5:1, `sugarCoral` aside (4.48:1).
- Scope: the contrast scheme; Avatar and ColorList of twake-mui read these roles.
