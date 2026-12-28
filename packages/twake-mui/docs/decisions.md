# Decisions

Decisions taken on @linagora/twake-mui, oldest first. Append only: a decision that changes gets a new entry that replaces the old one and cites it. Entry format: the `twake-decisions` skill of [linagora/twake-guidelines](https://github.com/linagora/twake-guidelines/blob/main/skills/twake-decisions/SKILL.md).

Categories: UX, UI, Product, Architecture, Infra, Tech.

## 2026-11-23, [UI] The chosen tab of a segmented control is in the primary colour

- Decision: in `Tabs` `segmented`, the chosen tab takes the colour of a chosen standard or `narrowed` tab (`primary.main`) on its raised pill, instead of `text.primary`; a disabled chosen tab greys like the other disabled tabs.
- Decided by: Crash-- (CTO), 2026-11-23, from the vacation choice of Twake Mail ([Crash--/twake-mail-frontend#1123](https://github.com/Crash--/twake-mail-frontend/pull/1123)), whose Figma marks the choice in blue.
- Why: the segmented control was the only tab look that did not show the choice in the primary colour.
- Scope: `Tabs`.

## 2026-11-25, [Tech] The published ESM loads in Node

- Decision: the package compiles with the `nodenext` module resolution, so every relative import names its `.js` file (`./folder/index.js` for a folder) and JSON, `palette.json` of `@linagora/twake-css` included, is imported `with { type: 'json' }`. The images of `InstallFlagshipAppDialog` are data URIs in modules: a module that imports a PNG does not load in Node, and `new URL(…, import.meta.url)` breaks the Jest of the apps that still transform the package to CommonJS. `import('@linagora/twake-mui')` works in plain Node.
- Decided by: Crash-- (CTO), 2026-11-25, [linagora/twake-ui#274](https://github.com/linagora/twake-ui/issues/274)
- Why: Node refuses an ES module import without its extension, so each app and each package built on twake-mui had to transform it in its tests.
- Scope: the build output of the package, `InstallFlagshipAppDialog`.

## 2026-11-26, [Architecture] VirtualizedTable exports its default virtuoso components, not its row

- Decision: the package exports the default `components` of `VirtualizedTable` as `virtualizedTableComponents`, so an app replaces one of them (`{ ...virtualizedTableComponents, Scroller, TableRow }`) without rewriting the others; the row of the table is not exported, a custom row renders the `TableRow` of MUI, styled by the `new` and `disabled` classes of the theme.
- Decided by: JF-Cozy (front-end developer), 2026-11-26, [linagora/twake-drive#4660](https://github.com/linagora/twake-drive/issues/4660)
- Why: the `components` prop replaces the whole default set, and the default row sets its own `selected` and `className` and takes no `ref`, so a drag and drop row cannot build on it.
- Scope: `VirtualizedTable`.

## 2026-11-30, [UI] Components adapt to the contrast scheme, light and dark unchanged

- Decision: under the contrast scheme only (`theme.applyStyles('contrast', …)`): the active sidebar item gets a 1px `border.main` outline (none in the mobile bottom navigation); the search field shows a `border.main` border at rest; the switch outlines its thumb and track, in `border.main` when unchecked and in its colour when checked, its unchecked track filled with `text.primary` at `action.focusOpacity`; a default chip draws its delete icon, and its icon unless the icon sets its own colour, in `primary.main`; a named avatar takes its solid `avatar` role instead of its gradient; a ColorList colour, and the group avatar of that colour, shows its `colorList` variant when it has one.
- Decided by: swanndesign25 (design), Figma page "Themes hight contrast" of [Library Twake](https://www.figma.com/design/6Sf5ux54xWxOjwN3j7gL78/Library-Twake?node-id=19203-46588) and, for the chips, [review comment](https://github.com/linagora/twake-ui/pull/259#issuecomment-7038043861); list of components in [linagora/twake-ui#261](https://github.com/linagora/twake-ui/issues/261)
- Why: in contrast, these components marked their state or their edges with tints too pale to read.
- Scope: NavItem, SearchBar, Switch, Chip, Avatar, ColorList, MemberGroupAvatar; twake-css (`avatar` and `colorList` roles).

## 2026-11-30, [Architecture] ColorList hands out the light colour in every scheme

- Decision: ColorList keeps the colour list of its code (20 colours, custom colour button, no "clear" button) and returns the light hexadecimal value whatever the scheme; the contrast scheme only changes the colour it shows.
- Decided by: Camille Moussu (front-end developer), 2026-11-30, while working on [linagora/twake-ui#261](https://github.com/linagora/twake-ui/issues/261): the code is the reference for the light colours, the existing ColorList is reused.
- Why: apps store the chosen value (the colour of a Drive folder), so one colour must keep one value across schemes.
- Scope: ColorList.

## 2026-11-30, [UI] Table rules take the divider colour in the contrast scheme

- Decision: the contrast scheme sets `palette.TableCell.border` to its divider colour (Grey 600) instead of the value MUI derives from `divider`.
- Decided by: agent (session of [linagora/twake-ui#261](https://github.com/linagora/twake-ui/issues/261)), after Camille Moussu (front-end developer) found the rules of VirtualizedTable unreadable on 2026-11-30; to be confirmed by swanndesign25 (design).
- Why: MUI lightens `divider` by 88 %, which gives `#F1F1F2` in contrast, paler than in light.
- Scope: every MUI `TableCell`, VirtualizedTable included.

## 2026-11-30, [UI] Pending: contrast variants of two ColorList colours

- Options: give `#91CEF6` (1.7:1 on white) and `#2D83FF` (3.62:1, the Drive folder colour) a darker variant in the contrast scheme, or keep them as they are. The Figma library has no variant for them, as its light list differs from the code there.
- To decide: swanndesign25 (design).
- Scope: ColorList, MemberGroupAvatar (its default colour is `#2D83FF`).

## 2026-11-30, [Tech] twake-mui requires @linagora/twake-css 1.4.0 or later

- Decision: the `@linagora/twake-css` peer dependency of twake-mui is `>=1.4.0`, the first version that ships the `Avatar` and `ColorList` ramps; the change is released as a major version.
- Decided by: JF-Cozy (front-end developer), [review comment](https://github.com/linagora/twake-ui/pull/290#discussion_r4737735632)
- Why: with an older twake-css the `avatar` and `colorList` roles are empty, MUI emits no variable for them, and every named Avatar and ColorList throws at render, in every scheme.
- Scope: the peer dependencies of the package; apps upgrade twake-css together with twake-mui.

## 2026-11-27, [UX] A cut list text shows in full on hover

- Decision: when the primary or secondary text of `ListItemText` is cut, hovering it shows the whole text as the native title; a text that fits gets no title.
- Decided by: Crash-- (CTO), 2026-11-27, from the reading menu of Twake Mail ([Crash--/twake-mail-frontend#1208](https://github.com/Crash--/twake-mail-frontend/issues/1208))
- Why: a cut label, in a menu capped at 320 px for example, could not be read in full anywhere. A native title rather than the `Tooltip` of twake-mui: it costs nothing on a long list, where a `Tooltip` per row would mount a component each.
- Scope: desktop with a pointer; touch, keyboard focus and disabled rows show no title. `ListItemText`, and the menus and lists that render it.

## 2026-11-27, [Tech] Menu and Popover follow the size of their content

- Decision: the package exports its own `Menu` and `Popover`, the ones of MUI placed again (`updatePosition`) each time their paper changes size, and its components use them.
- Decided by: Crash-- (CTO), 2026-11-27, from the reading menu of Twake Mail ([Crash--/twake-mail-frontend#1208](https://github.com/Crash--/twake-mail-frontend/issues/1208))
- Why: MUI places a popover when it opens or renders, so a label that grows afterwards without a render (a page translated by the browser) pushes a menu opened near the right edge past the screen.
- Scope: `Menu`, `Popover`, and `ActionsMenu`, `EditBadge`, `ContactPopover` that render them. Not `Select` nor `TextField` `select`: MUI opens its own `Menu` inside them, so covering them would take a twake-mui wrapper of each.

## 2026-12-10, [Architecture] Any dialog can be moved

- Decision: `Dialog` takes a `draggable` prop, off by default, and every dialog of the package takes it too. On desktop, a press on its `DialogTitle` or on a `DialogDragHandle` moves it, inside the window, and nothing else does: a dialog without a title needs a handle. A dialog on mobile or in full screen does not move, and turning `draggable` off puts it back in place. The buttons, links and fields of a title keep their click, the arrow keys stay with the fields (no keyboard drag), and the move cursor is the only visual of the handle.
- Decided by: Camille Moussu (front-end developer), 2026-12-10, [#298](https://github.com/linagora/twake-ui/pull/298)
- Why: Calendar built its own draggable paper, and the Twake guidelines forbid each app rebuilding a component; the composer of Twake Mail, in an iframe, needs a handle of the host, since the page never gets the pointer events of an iframe.
- Scope: `Dialog`, `DialogDragHandle`, and every dialog built on `Dialog` (`Dialogs`, `SpotModal`, `NestedSelectResponsive`, `ConfirmDialogProvider`).

## 2026-12-15, [Architecture] IntentDialog gets the intent function from the app

- Decision: `IntentDialog` takes `create`, the `create` of an `Intents` of cozy-interapp built by the app (`new Intents({ client })` or `new Intents({ fetch })`), as the `create` prop of `IntentDialogOpener` in cozy-ui-plus; twake-mui does not depend on cozy-interapp nor on cozy-client.
- Decided by: Crash-- (CTO), 2026-12-15, [linagora/twake-ui#309](https://github.com/linagora/twake-ui/pull/309)
- Why: each app already builds its `Intents` its own way (cozy-client in Mail, the `fetchJSON` of twake-sdk in Contacts and Chat), and a dependency would tie every app of twake-mui to one cozy-interapp version.
- Scope: `IntentDialog`; the apps bring cozy-interapp 0.24.1 or later.

## 2026-12-15, [UX] How an intent dialog waits, fails and closes

- Decision: `IntentDialog` waits 30 seconds for the service to call `notifyReadyToUse`, then fails. It does not check beforehand whether an app serves the intent: the stack decides, and a failure offers a retry and, when the app gives one, a link to the page of the service in a new tab, opened by the click itself. `hideCross` and `showCross` of the service say whether closing is allowed: no close button, no Escape and no click beside the dialog while it is not.
- Decided by: Crash-- (CTO), 2026-12-15, [linagora/twake-ui#309](https://github.com/linagora/twake-ui/pull/309)
- Why: a service that never says it is ready (app missing, signed out, unreachable) would leave the dialog loading, and a check by the front would duplicate what the stack knows.
- Scope: `IntentDialog`; the services it frames must call `notifyReadyToUse`.

## 2026-12-17, [Architecture] A dialog can stay docked while the page is used

- Decision: `DockedDialog` is a non-modal dialog docked at the bottom right of the window: no backdrop, no `aria-hidden` on the page, no focus trap, no Escape; only its own close button closes it. It sits under the modals (`zIndex.drawer`), goes full screen on mobile, and takes `size` and `draggable` like `Dialog`. In TwakeSpace it takes only its own box on the overlay.
- Decided by: Camille Moussu (front-end developer), 2026-12-17, [#307](https://github.com/linagora/twake-ui/pull/307)
- Why: the composer of Twake Mail, opened from Calendar and Contacts, must stay open while the user keeps working in the app, and the modals of the app must still open over it.
- Scope: `DockedDialog`.

## 2026-12-17, [UX] A moved dialog stays where it was put

- Decision: when a moved `draggable` dialog grows, shrinks, or the window is resized, it stays where it was put and moves only as far as needed to stay inside the window. It never goes back to the centre or to its initial place.
- Decided by: Camille Moussu (front-end developer), 2026-12-17, [#310](https://github.com/linagora/twake-ui/pull/310), after testing the event dialogs of Calendar ([linagora/twake-calendar-frontend#2330](https://github.com/linagora/twake-calendar-frontend/pull/2330)): a moved dialog left the window when its form grew.
- Why: the user chose where the dialog sits; a jump back to the centre would undo that choice.
- Scope: `Dialog` and every dialog built on it, desktop.

## 2026-12-28, [Architecture] Widget is a container, the app owns its content

- Decision: `Widget` draws the header, the move mode and the confirmation of a removal; its content comes from the app, and so does the `action` of the header, a button that opens the app in a new tab or anything else. Dragging its corner in move mode resizes it step by step on a `grid` (columns of 247px, gaps of 19px and rows of 24px by default). It has 4 sizes, 1 to 4 columns, from `minSpan`; its height goes from the one of its content, measured at the new width, to `maxHeight`. The height of a size is set as a `min-height`, so that a widget whose content grows does too; a content that should scroll says from which height. `moving` and `size` can be controlled.
- Decided by: the requests for the component, 2026-12-28, for the confirmation and a resize that behave as in the [Twake UX prototype](https://claude.ai/artifact/MuGeRYCUvVXz6zffbVi5uf), a customizable button in the header, 4 sizes, and a smallest height that comes from the content; agent (session of the component) for the props, to be confirmed.
- Why: the settings, the data and the filters belong to the app. A widget cut below its content would hide a part of it.
- Scope: `Widget`.

## 2026-12-28, [Architecture] A board places the widgets, the app keeps their order

- Decision: `WidgetBoard` places the widgets, each on the highest free spot of 1 to 4 columns, and lets them be dragged to be reordered; it needs no drag library. The app owns the order and the sizes, that it gets once a widget is dropped or resized. Move mode is shared by the widgets of a board; a widget out of a board is only resized.
- Decided by: the request, 2026-12-28, for a move mode that moves and resizes as in the [Twake UX prototype](https://claude.ai/artifact/MuGeRYCUvVXz6zffbVi5uf); agent (session of the component) for the props, to be confirmed.
- Why: a widget cannot be moved without moving the others, so this belongs to a board.
- Scope: `WidgetBoard`, `Widget`.

## 2026-12-28, [Architecture] The menu of a widget has no option of its own

- Decision: the app passes all the options of the menu as `options`, taking `WidgetMoveOption`, `WidgetManageOption` and `WidgetRemoveOption` from the library and wrapping the others in `WidgetOption`; they reach the widget through a context, and there is no menu without them. "Manage" only calls its `onClick`.
- Decided by: the request, 2026-12-28, for a menu without default options, with the common ones exported and a wrapper for the custom ones; agent (session of the component) for the props, to be confirmed.
- Why: the options change from an app to another, and so does their order.
- Scope: `Widget`, `WidgetOption` and the options built on it.

## 2026-12-28, [Architecture] The manage dialog of a widget is only a frame

- Decision: `WidgetManageDialog` is not tied to `Widget`: the app renders it. It draws the title, the buttons, the form and the preview. The app passes its fields as `children` and a `Widget` as `preview`, and keeps the settings being edited in one state that both read; the dialog knows nothing of the settings.
- Decided by: the requests, 2026-12-28, for a manage dialog that is not tied to the widget, with the fields left to the app; agent (session of the component) for the props, to be confirmed.
- Why: an app may manage a widget its own way, with more or fewer fields than the [Twake UX prototype](https://claude.ai/artifact/MuGeRYCUvVXz6zffbVi5uf). A state shared through React needs no contract between the fields and the preview.
- Scope: `WidgetManageDialog`.
