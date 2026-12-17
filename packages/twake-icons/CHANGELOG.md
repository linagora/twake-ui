# @linagora/twake-icons [3.5.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.4.1...@linagora/twake-icons@3.5.0) (2026-12-17)


### Features

* **twake-icons:** Publish the ESM build as one file per icon ([4c29ae9](https://github.com/linagora/twake-ui/commit/4c29ae9374da6ea6c82333711d4385eca1a365ca))

## @linagora/twake-icons [3.4.1](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.4.0...@linagora/twake-icons@3.4.1) (2026-12-14)


### Bug Fixes

* **twake-icons:** Keep mime external in the ESM build ([d4efdf9](https://github.com/linagora/twake-ui/commit/d4efdf93543068f5ea2be4ac5962f03853ede6e5))

# @linagora/twake-icons [3.4.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.3.0...@linagora/twake-icons@3.4.0) (2026-12-01)


### Features

* **twake-icons:** Add a manage accounts icon ([40ce60a](https://github.com/linagora/twake-ui/commit/40ce60a6e0f06646c6334eed10aec46f0cf84703))

# @linagora/twake-icons [3.3.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.2.3...@linagora/twake-icons@3.3.0) (2026-11-25)


### Features

* **twake-icons:** Add a single forward arrow ([efeb7b4](https://github.com/linagora/twake-ui/commit/efeb7b4d5909d32207ef2620bce8ba1b8ea45bac))

## @linagora/twake-icons [3.2.3](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.2.2...@linagora/twake-icons@3.2.3) (2026-11-25)


### Bug Fixes

* **twake-icons:** Hide an icon without a label from assistive technologies ([4991634](https://github.com/linagora/twake-ui/commit/4991634ab8d335d9405b9be8629cc966cb51b383))

## @linagora/twake-icons [3.2.2](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.2.1...@linagora/twake-icons@3.2.2) (2026-11-24)


### Bug Fixes

* Publish with npm provenance ([00b2c98](https://github.com/linagora/twake-ui/commit/00b2c98353c84dfeb3d558e784d1231619f7b237))

## @linagora/twake-icons [3.2.1](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.2.0...@linagora/twake-icons@3.2.1) (2026-11-17)


### Bug Fixes

* **twake-icons:** AddToCloud must be able to change color ([fe27df8](https://github.com/linagora/twake-ui/commit/fe27df815ae924d543fbaeaf5c0d1d7a34a481b5))

# @linagora/twake-icons [3.2.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.1.1...@linagora/twake-icons@3.2.0) (2026-11-17)


### Features

* **twake-icons:** Add the PenOutlined icon ([18e758d](https://github.com/linagora/twake-ui/commit/18e758df60e687aa38319a7476d5e536cd0144e2))

## @linagora/twake-icons [3.1.1](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.1.0...@linagora/twake-icons@3.1.1) (2026-11-16)


### Bug Fixes

* **twake-icons:** Give AssignAdmin and AssignModerator a viewBox ([a4c033a](https://github.com/linagora/twake-ui/commit/a4c033a930bd7d715a265283a3f6d618e45d88a3))
* **twake-icons:** Regenerate AddToCloud from its source ([17d5efd](https://github.com/linagora/twake-ui/commit/17d5efd69c49cbecb29533ecd941d73ba3375339))

# @linagora/twake-icons [3.1.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@3.0.0...@linagora/twake-icons@3.1.0) (2026-11-13)


### Features

* **twake-icons:** Add icon AddToCloud ([09287d4](https://github.com/linagora/twake-ui/commit/09287d4c2a29fd909dadb4813eefe250e8ff6b88))

# @linagora/twake-icons [3.0.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.17.0...@linagora/twake-icons@3.0.0) (2026-10-29)


### Bug Fixes

* **twake-icons:** Generate the Cube and Spinner props ([e15774c](https://github.com/linagora/twake-ui/commit/e15774c33a01d5addd73c827434336cfa8843763))
* **twake-icons:** Remove the root fill of the ManageSearch source ([1bffb58](https://github.com/linagora/twake-ui/commit/1bffb584ab66c2221bdd6428caefc574be82fd7d))
* **twake-icons:** Rename permission icons that shadow other icons ([fcca309](https://github.com/linagora/twake-ui/commit/fcca3091521e38d73498457dccfe35c5e38fcbec))
* **twake-icons:** Run svgo until the SVGs stop changing ([202328f](https://github.com/linagora/twake-ui/commit/202328fbf9b25cc28527dfeeddef5cd7fd504620))
* **twake-icons:** Skip animated icons in npm run svgo ([8a6b503](https://github.com/linagora/twake-ui/commit/8a6b503291f0fc3b5303fd44c434dc0b835e2298))


### BREAKING CHANGES

* **twake-icons:** Bill, Calendar, Certified, Contract, Home, Location
and Safe now render the ui icon, and Contacts the illus one. The old
permission drawings are exported as BillPermissions,
CalendarPermissions, CertifiedPermissions, ContactsPermissions,
ContractPermissions, HomePermissions, LocationPermissions and
SafePermissions, which no longer render the 16px Twake drawings.

Assisted-by: LLM

# @linagora/twake-icons [2.17.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.16.1...@linagora/twake-icons@2.17.0) (2026-10-27)


### Features

* **twake-icons:** Add editor and composer icons ([867d1e9](https://github.com/linagora/twake-ui/commit/867d1e9f18eb0c7e972dc23c9f473c4de8c5484b))
* **twake-icons:** Add mail folder icons ([d5d6065](https://github.com/linagora/twake-ui/commit/d5d6065f7b65ac1c8132b1d14b9cee9381c29f73))
* **twake-icons:** Add mail message action icons ([444fdec](https://github.com/linagora/twake-ui/commit/444fdecea6919f045066ccfd014e953a57508050))

## @linagora/twake-icons [2.16.1](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.16.0...@linagora/twake-icons@2.16.1) (2026-10-27)


### Bug Fixes

* **twake-icons:** Keep the AssistantColor star transparent ([1e045af](https://github.com/linagora/twake-ui/commit/1e045afd34e327ff42fdf4d551d38a0cf22700b3))

# @linagora/twake-icons [2.16.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.15.0...@linagora/twake-icons@2.16.0) (2026-10-21)


### Features

* **twake-icons:** Add LocationOutlined icon ([f6522fb](https://github.com/linagora/twake-ui/commit/f6522fb610c1cc6da84c8989b55eabc707dbd292))

# @linagora/twake-icons [2.15.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.14.0...@linagora/twake-icons@2.15.0) (2026-10-20)


### Features

* **twake-icons:** Add ManageSearch icon ([25fe610](https://github.com/linagora/twake-ui/commit/25fe610b3f363865dc3c022d64777f81b1461886))

# @linagora/twake-icons [2.14.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.13.2...@linagora/twake-icons@2.14.0) (2026-10-12)


### Features

* **twake-icons:** Add UserGroup icon ([df948b5](https://github.com/linagora/twake-ui/commit/df948b5b02d286c562c9a338506c7043d053ad50))

## @linagora/twake-icons [2.13.2](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.13.1...@linagora/twake-icons@2.13.2) (2026-10-08)


### Bug Fixes

* **twake-icons:** Let Expand, Narrow, Export and Article follow currentColor ([d47e75c](https://github.com/linagora/twake-ui/commit/d47e75c02f572d65687801508ffd321bdbb698e5))

## @linagora/twake-icons [2.13.1](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.13.0...@linagora/twake-icons@2.13.1) (2026-10-07)


### Bug Fixes

* **twake-icons:** Draw the Assistant icon as an outline ([ebbeb8c](https://github.com/linagora/twake-ui/commit/ebbeb8ce20af263d99aca6c4e6eb0c987dec6c7e))

# @linagora/twake-icons [2.13.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.12.0...@linagora/twake-icons@2.13.0) (2026-10-05)


### Features

* **twake-icons:** Add ContactList icon ([33e2ca7](https://github.com/linagora/twake-ui/commit/33e2ca7e8186f8535954d3961c01da5185a7df71))

# @linagora/twake-icons [2.12.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.11.1...@linagora/twake-icons@2.12.0) (2026-10-05)


### Bug Fixes

* **twake-icons:** Stop using the global JSX namespace ([2463706](https://github.com/linagora/twake-ui/commit/2463706aa3fb13b94edb1e4eb4516ec152b3ece4))


### Features

* **twake-icons:** Support React 19 ([550a098](https://github.com/linagora/twake-ui/commit/550a098fee39f15418b80b1d7097c184156b2f5d))

## @linagora/twake-icons [2.11.1](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.11.0...@linagora/twake-icons@2.11.1) (2026-10-01)


### Bug Fixes

* **twake-icons:** Keep the Ai icon star transparent ([e78eca6](https://github.com/linagora/twake-ui/commit/e78eca6069571ebef75f2e0538b6ed0f18a195e0))

# @linagora/twake-icons [2.11.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.10.0...@linagora/twake-icons@2.11.0) (2026-10-01)


### Features

* **twake-icons:** Add Twake AI logotype ([25393d1](https://github.com/linagora/twake-ui/commit/25393d12028e4136b1c76df54033495868af8fcd))

# @linagora/twake-icons [2.10.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.9.0...@linagora/twake-icons@2.10.0) (2026-08-31)


### Features

* Add restricted-workspace illustration ([#71](https://github.com/linagora/twake-ui/issues/71)) ([1fc632a](https://github.com/linagora/twake-ui/commit/1fc632aed44bbd94d2ab7b1626fd68569b8710a4))

# @linagora/twake-icons [2.9.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.8.0...@linagora/twake-icons@2.9.0) (2026-08-27)


### Features

* Add folder-outlined icon ([b3bbba6](https://github.com/linagora/twake-ui/commit/b3bbba681f25eb4d5e5886001b7695554bb1e2d3))

# @linagora/twake-icons [2.8.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.7.0...@linagora/twake-icons@2.8.0) (2026-08-26)


### Features

* **twake-icons:** Add DriveText for Drive logotype ([a8a172d](https://github.com/linagora/twake-ui/commit/a8a172decb642461d4cc6c666199b587c73e276b))
* **twake-icons:** Add Texts part for all twake suite logotypes ([580b62c](https://github.com/linagora/twake-ui/commit/580b62cd1808c3bb27448be5d13d11ef45805e48))

# @linagora/twake-icons [2.7.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.6.7...@linagora/twake-icons@2.7.0) (2026-07-21)


### Features

* Add calendar today icon ([f6c0af6](https://github.com/linagora/twake-ui/commit/f6c0af650fb2fac3d356b7a0a91da3a7d81444b0))

## @linagora/twake-icons [2.6.7](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.6.6...@linagora/twake-icons@2.6.7) (2026-07-01)


### Bug Fixes

* Allow any React component to be rendered in Icon ([d3bdaa4](https://github.com/linagora/twake-ui/commit/d3bdaa498f4b4a91ad489b678369a78345d52dba))

## @linagora/twake-icons [2.6.6](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.6.5...@linagora/twake-icons@2.6.6) (2026-06-25)


### Bug Fixes

* Missed some props on SVG Icons (Cube and Spinner) ([3f48a97](https://github.com/linagora/twake-ui/commit/3f48a97006c0aa877a18d72fd932585b845f45e1))

## @linagora/twake-icons [2.6.5](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.6.4...@linagora/twake-icons@2.6.5) (2026-06-24)


### Bug Fixes

* **twake-icons:** Bundle mime for CJS consumers ([12878f4](https://github.com/linagora/twake-ui/commit/12878f4317ce76379e73647916b52a3273a11a13))

## @linagora/twake-icons [2.6.4](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.6.3...@linagora/twake-icons@2.6.4) (2026-06-24)


### Bug Fixes

* **twake-icons:** Ensure runtime style injection survives the build ([902e6e9](https://github.com/linagora/twake-ui/commit/902e6e9bb0498438c7fc0872bb8b334211626440))

## @linagora/twake-icons [2.6.3](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.6.2...@linagora/twake-icons@2.6.3) (2026-06-24)


### Bug Fixes

* Add CJS entry point for require() compatibility ([ff452bb](https://github.com/linagora/twake-ui/commit/ff452bbf2dfa76caccd5f770cd69342e34c35a52))

## @linagora/twake-icons [2.6.2](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.6.1...@linagora/twake-icons@2.6.2) (2026-06-22)


### Bug Fixes

* **twake-icons:** Mark styles module as side effect to prevent CSS tree-shaking ([29f86c8](https://github.com/linagora/twake-ui/commit/29f86c8dd724b94161d358df99b81d06b19bdc98))

## @linagora/twake-icons [2.6.1](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.6.0...@linagora/twake-icons@2.6.1) (2026-06-22)


### Bug Fixes

* **twake-icons:** Use css class instead of inline style ([b905906](https://github.com/linagora/twake-ui/commit/b90590622d2f0370560747b1a10e65835cce56e3))

# @linagora/twake-icons [2.6.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.5.0...@linagora/twake-icons@2.6.0) (2026-06-22)


### Features

* **twake-icons:** Change TS config to target ES2019 ([3ddd5c5](https://github.com/linagora/twake-ui/commit/3ddd5c56e0cb3fadd7fd8b5ef17b9034fbbce828))

# @linagora/twake-icons [2.5.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.4.1...@linagora/twake-icons@2.5.0) (2026-06-22)


### Features

* **twake-icons:** Use exact code from cozy-ui ([cf5ae51](https://github.com/linagora/twake-ui/commit/cf5ae517a3e37006c62a10c28116ceb3ea92a670))

## @linagora/twake-icons [2.4.1](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.4.0...@linagora/twake-icons@2.4.1) (2026-06-18)


### Bug Fixes

* **twake-icons:** Changed mime library to one that works in browsers (mime/lite) ([00ce94f](https://github.com/linagora/twake-ui/commit/00ce94fd1b9d95f52e0dc480dfe2ab181420e97e))

# @linagora/twake-icons [2.4.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.3.0...@linagora/twake-icons@2.4.0) (2026-06-18)


### Features

* **twake-icons:** Added getFileTypeIcon function util ([450a8ff](https://github.com/linagora/twake-ui/commit/450a8ff80fc74ca1f6b77f8e72f4ff86094c6431))

# @linagora/twake-icons [2.3.0](https://github.com/linagora/twake-ui/compare/@linagora/twake-icons@2.2.0...@linagora/twake-icons@2.3.0) (2026-06-17)


### Features

* Add barrel check and generator ([482572c](https://github.com/linagora/twake-ui/commit/482572c9fe7dc8a63cc703abf11a2cf05997b3f7))
* **twake-icons:** Update doc ([d763a7e](https://github.com/linagora/twake-ui/commit/d763a7e9ba02af229acbe63240836169242b6a12))

# [2.2.0](https://github.com/linagora/twake-ui/compare/v2.1.0...v2.2.0) (2026-06-16)


### Features

* **twake-icons:** Inject spin keyframes in JS for bundler compatibility ([3538fb2](https://github.com/linagora/twake-ui/commit/3538fb2df18e0989e00a298c7e50336b8c0fd376))

# [2.1.0](https://github.com/linagora/twake-ui/compare/v2.0.0...v2.1.0) (2026-06-15)


### Features

* Add twake-icons package ([8468db1](https://github.com/linagora/twake-ui/commit/8468db1c31496c277e7b884444021b616063d1a4))
