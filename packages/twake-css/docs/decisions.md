# Decisions

Decisions taken on @linagora/twake-css, oldest first. Append only: a decision that changes gets a new entry that replaces the old one and cites it. Entry format: the `twake-decisions` skill of [linagora/twake-guidelines](https://github.com/linagora/twake-guidelines/blob/main/skills/twake-decisions/SKILL.md).

Categories: UX, UI, Product, Architecture, Infra, Tech.

## 2026-11-30, [UI] The contrast scheme paints avatars and ColorList colours with their own values

- Decision: `palette.json` holds the solid colour of each avatar (`Avatar`, by avatar name) and the darker variant of the ColorList colours that the contrast scheme changes (`ColorList`, by hue name), taken from the contrast frames of the Figma library; `vars.scss` exposes them as `--twake-palette-avatar-*` and `--twake-palette-colorList-*`, with the same value in every scheme.
- Decided by: swanndesign25 (design), Figma page "Themes hight contrast" of [Library Twake](https://www.figma.com/design/6Sf5ux54xWxOjwN3j7gL78/Library-Twake?node-id=19203-46588), [linagora/twake-ui#261](https://github.com/linagora/twake-ui/issues/261)
- Why: the pastel avatar gradients and most ColorList colours fall under 3:1 on white; their contrast variants reach 4.5:1, `sugarCoral` aside (4.48:1).
- Scope: the contrast scheme; Avatar and ColorList of twake-mui read these roles.

## 2026-12-01, [UI] vars.css exposes the raw Primary ramp as --twake-ramp-primary-*

- Decision: `vars.scss` exposes the 50 to 900 steps of the Primary ramp of `palette.json` as `--twake-ramp-primary-50` to `--twake-ramp-primary-900`, with the same value in every scheme; TwakeMuiThemeProvider emits them too, from `theme.ramp.primary`.
- Decided by: Crash-- (CTO), from the review of [Crash--/twake-ui#52](https://github.com/Crash--/twake-ui/pull/52)
- Why: an app that needs the Primary steps (the Docs theme, which reads them from `palette.json` at build time in [linagora/twake-docs#3](https://github.com/linagora/twake-docs/pull/3)) gets one source at runtime. The name differs from the `primary` role on purpose: the role changes with the scheme (`primary-main` is Grey 900 in contrast, Primary 400 in dark) while the ramp stays blue, and nobody should read it as following the scheme.
- Scope: all schemes; `theme.palette.primary` gains no numeric keys.
