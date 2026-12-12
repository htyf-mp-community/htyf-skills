# HTYF migration rules

Use this guide when moving an existing project into an HTYF direct React Native
application, Taro multi-end application, or Godot/Cocos game target, or when
completing a partially migrated feature.

## Objective

Reproduce every user-visible feature and required behavior from the source
project in the `htyf` target. Preserve navigation, state, data flows, loading,
empty/error states, permissions, assets, and platform interactions. A screen
that merely renders is not complete if its interactions or edge cases differ.

## Source and target boundary

Resolve the source from the user's request and workspace. An explicit target
path takes precedence; when none is specified, the target is exactly
`<source>/HTYF`. Keep the existing source code, configuration, lockfiles, and
assets unchanged. Create the template and all migrated code, dependencies,
reports, and `.htyf-migration/` state inside the target. In-place migration
requires an explicit user request; merely opening the source as the current
workspace does not authorize rewriting it.

If the target already exists, inspect its template/configuration and recorded
source identity. Reuse a verified existing HTYF migration target and reconcile
its baseline; a missing baseline requires a full inventory. If the directory
contains unrelated content, is a symlink, or its identity is uncertain, leave
it intact and ask for the target choice. Never reinitialize or replace an
existing target automatically.

When the target is inside the source, exclude the entire target subtree from
source inventories, copies, searches, hashes, and Git baseline/delta analysis.
Also exclude generated dependency/build/cache directories. Copy individual
inventoried source features into the target; never recursively copy the source
root into its own `HTYF/`. Repeated migrations reuse the same target and do not
create `HTYF/HTYF`. Verify that original source files remain unchanged, accounting
for user changes already present at the start.

## Project type and template source

Determine the source project type before choosing a template. Treat a readable
`project.godot` as the primary Godot signal. Confirm it by inspecting the
configured main scene and supporting `.gd`, `.tscn`, `.tres`, or `addons/`
content when available. A generated `.godot/` cache directory by itself is not
enough to classify a project. Identify Cocos Creator from `package.json`'s
`creator.version` together with Creator scenes, scripts, asset `.meta` files,
and project settings. Older Creator projects may need their project metadata
inspected to establish the engine and source version. Generated caches alone
are insufficient. `app.json` with `type: "game"` or `engine: "cocos"` is
supporting evidence, not a replacement for inspecting the actual source. When
the signals conflict or the project contains multiple runtimes, ask the user
which part is the migration input instead of guessing.

After classification, select exactly one matching CLI template:

- Direct React Native application: `--template app`, sourced from
  `packages/cli/_apps_temp_`.
- Application project explicitly requesting Taro: `--template taro`, sourced
  from `htyf-cli/packages/cli/_taro_temp_`. This explicit choice overrides `app`.
- Godot game: `--template game`, sourced from `packages/cli/_godot_temp_`.
  Preserve its Godot project structure and game packaging setup.
- Cocos Creator game: `--template cocos`, sourced from
  `packages/cli/_cocos_temp_`. Follow [the Cocos workflow](cocos-workflow.md)
  for Creator 3.8.8, asset references, host bridge, and native resource exports.

For a new target, follow [the CLI workflow](cli-workflow.md) to verify a
non-interactive CLI, download/generate the matching official template, and
place its files directly in the resolved target root before implementation.
The migration request authorizes this official template initialization;
proceed without asking again whether to download it. The CLI may clone the
official repository internally and retain only the selected template. Inspect
local template code when useful, but use the CLI initialization workflow to
create the target configuration and identity. On incremental migrations,
retain the existing target rather than downloading a replacement over it.

Record the detected project type, evidence, selected template path, and
template revision or deterministic manifest in the migration checklist and
`.htyf-migration/source-state.json`. A later incremental migration must retain
the same target type unless the user explicitly requests a conversion.

## User-selected Taro target

Use this branch for an application project when the user explicitly selects
the Taro template. Treat `htyf-cli/packages/cli/_taro_temp_`, its pinned Taro and `@htyf-mp/*`
versions, platform plugin, Taro configuration, routing, APIs, build scripts,
and platform-file resolution as the target architecture. Preserve multi-end
behavior where it is in scope.

Before implementing this branch, read the current official
[Taro React Native development notes](https://docs.taro.zone/docs/react-native-remind)
and follow the guidance applicable to the template's pinned Taro version. Use
Taro components and APIs, Taro application/page configuration, and the
template's `.htyf`, `.rn`, `.ios`, and `.android` file-resolution conventions.
Adapt styles to the React Native/Yoga subset: prefer Flex layout, make the
intended axis explicit, use supported class selectors or inline style
overrides, and use HTYF-specific files or conditional compilation for platform
differences. Verify selectors, units, positioning, borders, shadows, background
images, overflow, and shorthand properties against the current Taro guide
rather than assuming browser CSS support.

Normalize migrated HTYF-specific business code to the HTYF platform identity:

- Rename source or generated `.rn.*` business files that exist for the HTYF
  target to their `.htyf.*` equivalents, including script and style files such
  as `index.rn.tsx` to `index.htyf.tsx` and `index.rn.scss` to
  `index.htyf.scss`. Update imports only when they explicitly include the
  platform suffix; ordinary extensionless imports remain unchanged so the
  template resolver selects `.htyf` first.
- Move Taro application and page configuration intended for the HTYF target
  from the `rn` adaptation field to the corresponding `htyf` field. Preserve
  supported option values and re-verify navigation, window, and page behavior
  through the HTYF build.
- Use a shared `.rn.*` implementation only when it intentionally serves more
  than the HTYF target and no HTYF-specific behavior is required. Record that
  sharing decision in the migration checklist; new HTYF-only adaptations use
  `.htyf.*`.

Do not perform a blind repository-wide `rn` to `htyf` text replacement. Keep
React Native package names, runtime concepts, and low-level compatibility
settings required by `htyf-cli/packages/cli/_taro_temp_`. In particular, preserve transformer values
such as `postcss.pxtransform.config.platform: 'rn'` when the template requires
them to prevent `px` from being converted as mini-program `rpx`. The selected
template and its comments are the source of truth for these internal settings.

The direct React Native application sections below do not govern the Taro
branch. In particular, retain Taro routing instead of rebuilding the app with a
direct `NavigationContainer`; retain the template's storage abstraction and
dependency graph instead of enforcing the direct-RN MMKV/AsyncStorage rule or
native-package allowlist; and implement overlays, platform APIs, and lifecycle
through Taro and the HTYF Taro plugin rather than direct RN presentation APIs.
Do not add or remove a dependency solely to satisfy a direct React Native rule.
When a Taro capability gap remains, use the template's platform-specific file
mechanism and document the divergence; ask before changing `ios/` or `android/`
source.

Build and test at least the HTYF target with the template's Taro scripts. When
the requested migration preserves other Taro targets, also build or test each
affected target. Treat compilation warnings about unsupported styles or APIs as
migration findings, not cosmetic noise.

## Cocos Creator game target

For a Creator source, use `cocos` and read [cocos-workflow.md](cocos-workflow.md).
The direct RN navigation, persistence, native-dependency, and overlay rules do
not govern the game. Preserve the template's game-side bridge, use Creator
3.8.8 platform resources, and verify in a Cocos-enabled host. Inventory source
scenes and gameplay before porting; editor preview or a valid archive alone
does not establish target-host compatibility or feature parity.

## Godot game target and HTYF SDK

For a Godot source, use the game branch of this guide. The React Native-only
navigation, persistence, dependency, native-source, and overlay sections below
do not apply unless the user explicitly requests a separate React Native host
change. Inventory scenes, scripts, resources, input mappings, autoloads,
rendering settings, save data, platform calls, and export/package settings.

### Godot source-audit gate

Analyze the source before initializing a new target or editing an existing
target implementation. The source project is the canonical product
specification. Migration work may begin only after the audit accounts for the
following with file, scene, symbol, configuration, or runtime evidence:

- Project structure and runtime entry points: Godot version, main scene,
  autoloads, scene transitions, project settings, rendering/stretch modes,
  input mappings, export presets, and build/package scripts.
- Complete resource graph: scenes, scripts, resources, shaders, materials,
  textures, sprites, fonts, audio, video, animations, tile sets, localization,
  data files, save schemas, imports, addons, licenses, and externally generated
  assets. Record missing, corrupt, dynamically addressed, or license-uncertain
  resources explicitly.
- UI baseline: every screen, HUD, menu, dialog, overlay, state, text string,
  layout constraint, anchor, draw order, visual asset, font, color, animation,
  transition, feedback state, and supported viewport/orientation. Run the
  source with its compatible engine when possible and capture reproducible
  screenshots or video plus the navigation/action path for each state.
- Gameplay contract: game loop, player and entity state machines, controls,
  physics and collision behavior, camera behavior, spawn logic, scoring,
  win/loss conditions, progression, economy, cooldowns, timing, RNG and seeds,
  difficulty, pause/resume, save/load, reset, and edge cases. Record constants
  and formulas from source code or data rather than estimating them from play.
- External behavior: network services, authentication, social/share APIs,
  payments, ads and rewards, rankings, analytics, cloud saves, permissions,
  platform lifecycle, and failure/offline behavior, including every caller and
  the data contract it expects.
- Verification surface: existing tests, debug tools, deterministic scenarios,
  reference saves, known input sequences, expected outputs, and gaps that make
  a source behavior unobservable.

Write the audit to `<target>/.htyf-migration/source-inventory.md` for an
existing verified target. For a new target, stage it outside the target until
the official template is initialized, then place it at that path. Include a
source-to-target mapping row for every inventoried item. If a runtime state,
rule, or resource cannot be established from available evidence, mark it
`unknown` with the exact missing evidence; do not invent the value, replace the
asset, or silently omit the item. Ask for source evidence only when that
unknown blocks faithful implementation; otherwise continue with independent
stages and keep the item open.

### Godot difficulty and staged plan

Create `<target>/.htyf-migration/migration-plan.md` from the inventory before
implementation. For a new target, stage the plan beside the inventory and move
both into the initialized target. Classify each feature or system as `low`,
`medium`, `high`, or `blocked`, citing the factors that determine the rating:
engine/API conversion, scene and resource coupling, custom shaders or physics,
unsupported plugins/native code, platform-service dependencies, data/save
conversion, UI/aspect-ratio complexity, and availability of deterministic
verification. The overall difficulty is the highest critical-path rating; a
high rating never authorizes reducing scope or changing behavior.

Divide the work into dependency-ordered stages. Each stage must name its source
items, target files/systems, prerequisites, platform adaptations, verification
method, and binary exit criterion. Use these stage boundaries when applicable:

1. Godot 4.7 project foundation, retained `_HTYF_SDK`, settings, autoloads,
   InputMap, and resource import/conversion.
2. Shared systems and data contracts, including state machines, persistence,
   deterministic timing/RNG, and platform adapter boundaries.
3. Scene-by-scene UI and content, with visual-state and navigation parity.
4. Gameplay vertical slices, preserving source rules, constants, physics,
   feedback, audio, and failure/success states.
5. External integrations, packaging, host constraints, and documented manual
   callback work.
6. Full regression, source/target comparison, PCK export, and target-host
   acceptance.

Adapt the number of stages to the actual dependency graph, but keep every
inventory item in exactly one owning stage and list cross-stage dependencies.
Do not start a dependent stage until its prerequisites meet their exit
criteria. Update the plan as evidence changes; retain open and blocked items
instead of relabeling them complete.

### Godot fidelity contract

Treat 1:1 observable parity as the migration target. Reproduce the source UI,
gameplay, rules, content, and resources exactly at the observable level.
Preserve wording, layout relationships, art and audio,
animation and transition timing, controls and feedback, numeric constants,
physics, collision layers and masks, RNG behavior, progression, rewards,
difficulty, save semantics, and error/offline outcomes. Reuse compatible source
assets and data; when conversion is required, record the source path, target
path, conversion, and a hash or other deterministic identity check.

Changes required by Godot 4.7 or the HTYF host must be the smallest local
adaptation that preserves source semantics. Record each adaptation and its
parity evidence in the inventory. Refactoring is allowed only when the target
architecture requires it and observable behavior remains equivalent. Visual
refreshes, balance changes, new convenience behavior, substituted assets,
rewritten rules, merged states, and guessed fallbacks require a separate
explicit user request; they are not migration work. When exact parity is
impossible, keep the affected item open or blocked and state the difference
instead of choosing a new design.

### Godot 1:1 parity baseline and evidence

Before target implementation, create a reproducible source baseline under
`<target>/.htyf-migration/evidence/source/`; for a new target, capture it in a
temporary working directory and move it into the target after template
initialization. Record the exact source revision, Godot version, platform,
viewport and stretch configuration, locale, input device, settings, RNG seed,
save data, starting scene/state, action sequence, and capture point for every
case. A baseline is complete only when another developer can reproduce each
captured state without guessing.

Capture evidence appropriate to each inventoried item:

- UI and rendering: lossless screenshots for every meaningful screen and state
  at each supported reference viewport, plus navigation, focus, pressed,
  disabled, loading, empty, error, pause, success, and failure states. Record
  node/control bounds, anchors, margins, draw order, text, font and size,
  colors, opacity, transforms, animation durations, and transition triggers.
- Gameplay: deterministic input traces with frame or timestamp boundaries and
  expected state snapshots. Include positions, velocities, physics/collision
  events, health/resources, scores, timers, cooldowns, spawn/despawn, camera,
  RNG results, progression, rewards, win/loss, pause/resume, and reset.
- Resources: a manifest mapping every used source asset or data file to its
  target path. Store cryptographic hashes for directly reused files. For a
  converted resource, record the conversion tool/version/options, output hash,
  import settings, and a content-level visual, audio, or data comparison.
- Audio and animation: asset identity, trigger condition, start offset, volume,
  pitch, loop behavior, priority, blend, duration, and interruption behavior.
- Persistence and integrations: canonical save fixtures, serialized values,
  migration behavior, request/callback traces, cancellation, offline behavior,
  errors, and user-visible state transitions.

After implementation, reproduce each source case in the target under matching
conditions and store the corresponding evidence under
`<target>/.htyf-migration/evidence/target/`. Maintain
`<target>/.htyf-migration/parity-report.md` with one row per inventory item:
source evidence, target evidence, comparison method, declared tolerance,
result, platform adaptation, and blocker. Results are only `pass`, `blocked`,
or `pending`; do not use subjective labels such as close enough.

Use direct comparison wherever the output can be deterministic: file hashes,
structured state diffs, numeric traces, decoded save data, event order, and
pixel or perceptual image diffs. Declare any tolerance before inspecting the
target result and keep it limited to unavoidable cross-engine/platform
rasterization, floating-point, audio-device, or frame-scheduling variance.
Tolerance never permits different text, missing assets, altered geometry,
changed rules or constants, different event ordering, lost states, or changed
success/failure outcomes. An unexplained difference fails parity.

Internal code and scene topology may differ when Godot 4.7 or the HTYF host
requires it, but public signals, data contracts, state transitions, rendered
output, controls, timing, content, and gameplay outcomes must match. Preserve
source node names and paths when scripts, animations, save data, or tooling
observe them; otherwise internal reorganization still requires parity evidence.
Complete migration only when every inventory item passes or is explicitly
blocked/pending with the missing evidence or manual integration named.

### Godot third-party and manual callbacks

For source-platform integrations that cannot be completed automatically in the
HTYF host, such as WeChat login/share/payment, rewarded ads, rankings, cloud
saves, analytics, or proprietary SDK calls, preserve the integration boundary
for later manual work:

- Define a real signal, callable, adapter, or injected service at the nearest
  source-equivalent boundary. Preserve the source trigger, parameters, result
  shape, asynchronous ordering, cancellation, errors, and caller-visible state.
- Keep the surrounding UI and game-state transitions faithful. Until the
  callback is connected, return an explicit unavailable/pending/error outcome;
  never fake success, grant a reward, advance progression, fabricate user data,
  or silently skip a rule that depended on the integration.
- Add `TODO(htyf-manual)` at the boundary and record the source API and callers,
  required credentials/configuration, data and privacy expectations, callback
  contract, current user-visible behavior, manual implementation steps, and
  acceptance criteria in `docs/htyf-migration-gaps.md`.
- Include the callback in tests with a controllable fake that exercises source
  success, cancellation, and failure semantics. A test fake is verification
  infrastructure, not a production fallback.

Such an item may be reported as structurally migrated with manual integration
pending, but the external feature remains incomplete and the final report must
name it. Continue all independent migration stages rather than changing game
rules to conceal the pending integration.

The Godot migration target is **Godot 4.7**. Keep the target
`project.godot` compatible with 4.7 and verify that `config/features` contains
`"4.7"`. Inspect and record the source Godot version before editing. When the
source uses another version, migrate its scenes, resources, scripts, shaders,
project settings, and APIs to Godot 4.7 semantics; do not silently retain
syntax or serialized formats that only work in an older or newer engine.
Perform project import, conversion, editor checks, PCK export, plugin checks,
and automated tests with Godot 4.7. Do not open or resave the migrated target
with another Godot version because that may rewrite project resources.

The selected game template's `packages/cli/_godot_temp_/_HTYF_SDK` directory is
the Red Sugar Cloud Service (红糖云服) integration SDK and is platform-owned
code. Keep the entire directory and the template's `project.godot` autoload
entry that registers `HtyfSdk`. Use the selected template version as the source
of truth: migrate game scenes, scripts, and assets around it, and never replace
it with a same-named directory from the source or delete, rename, or casually
edit its files. If the source already contains `_HTYF_SDK`, compare and report
the differences; ask before carrying any source SDK customization forward.
Record the retained SDK revision or manifest so a re-migration does not
silently overwrite it.

Use `HtyfSdk` APIs for supported host capabilities. Do not duplicate its RN
bridge or bypass it with source-platform APIs. Confirm that the autoload and
every referenced SDK resource resolve when the project opens and after the game
package is built.

### Godot AI editor tooling

The official game template includes a pinned release of
[Godot AI](https://github.com/hi-godot/godot-ai) at
`addons/godot_ai/`. Treat it as template-owned, editor-only development tooling,
separate from both gameplay code and `_HTYF_SDK`. Retain the template's pinned
version, license, integration document, enabled editor-plugin entry, and export
exclusions. If the source also contains `addons/godot_ai`, compare versions and
custom tools, keep the template release by default, and record any source
customization that still requires an explicit merge; never overlay two plugin
trees or replace the pinned release with a source snapshot.

Use Godot AI as the preferred editor-aware migration assistant when a live
compatible Godot editor, `uv`/`uvx`, and an attached MCP client are available.
It may inspect scenes and resources, modify the target through Godot-aware
operations, run game/test scenarios, capture screenshots and other evidence,
and read editor/runtime errors. It does not replace source inventory,
deterministic parity evidence, version-control review, or target-host
acceptance. If it is unavailable, continue with Godot CLI/editor and
filesystem workflows and report the missing development-tool capability; do
not classify the game feature itself as blocked.

#### Godot AI-assisted migration loop

Follow this loop for every planned Godot migration stage when Godot AI is
available:

1. Preserve the source boundary. Do not install, enable, update, or configure
   Godot AI inside the source project unless the user explicitly authorizes
   that separate source mutation. When the source already has a working Godot
   AI integration, it may be used for read-only inspection and baseline
   capture. Perform all migration edits in the target template.
2. Probe capability before relying on it. Record the target Godot version,
   pinned Godot AI version, plugin status, `uv`/`uvx` availability, MCP
   attachment, and usable tool categories. Begin with read-only operations:
   inspect project settings, scene trees, node properties, resource links,
   autoloads, inputs, logs, and reproducible source/target runs. Use the tool
   catalog exposed by the installed release instead of assuming unstable tool
   names or arguments.
3. Select exactly one item or vertical slice from the approved migration plan.
   Re-open its source evidence and source-to-target mapping before editing.
   Use Godot AI where it provides editor-aware value, including scene-node and
   property edits, signals, resources, materials, animations, UI, script
   parsing/reload, scenario execution, screenshots, and error collection.
   Reviewable filesystem edits remain valid for text files and large
   mechanical changes; Godot AI is a tool, not a mandatory exclusive editor.
4. Save the target, immediately inspect its version-control diff, and discard
   or correct any unrelated editor metadata, project settings, scene rewrites,
   MCP-client configuration, or generated files. Resolve new parse, import,
   editor, and runtime errors before starting the next slice. Never accept a
   broad automated rewrite or autofix without tracing every changed artifact
   to the current migration item.
5. Run the slice with the recorded viewport, inputs, seed/save state, and
   timing. Compare UI, gameplay, rules, content, resources, audio, and state
   transitions with the source baseline. Store the same screenshots, logs,
   metrics, or replay evidence required by the general parity rules. Mark the
   item complete only after its target diff and parity evidence pass review.
6. Record which inventory items Godot AI inspected, changed, executed, and
   verified, plus its version and any fallback used. A Godot AI mutation is
   accepted only when the intended diff is understood, the relevant scene
   opens and runs without new errors, and the migration checklist links it to
   reproducible parity evidence.

Godot AI must not infer missing requirements or invent gameplay, rules, UI,
assets, values, timing, or content. Unknown source behavior remains an unknown
to investigate or a documented blocker. Do not use plugin self-update or MCP
client configuration commands to change user/global configuration during a
migration unless the user separately authorizes that change. Never let Godot
AI edit the pinned `addons/godot_ai` tree or `_HTYF_SDK`. Third-party platform
functions that cannot yet be migrated, such as WeChat-only APIs, must retain a
documented callback/adapter boundary for later manual implementation; do not
replace them with guessed behavior.

Godot AI must remain outside the shipped game. Gameplay scripts, scenes,
autoloads, resources, and tests may not depend on `addons/godot_ai/`. Preserve
the Android and iOS export filters that exclude `addons/godot_ai/**`, and keep
the plugin enabled during headless export so its export hook can strip the
editor-only `_mcp_game_helper` autoload from exported project settings. After
export, inspect the PCK/ZIP and confirm that it contains neither the plugin tree
nor `_mcp_game_helper`. Record the pinned version/archive digest and this
runtime-boundary result in the migration checklist and completion report.

### Godot plugin compatibility limits

The target host embeds Godot 4.7 and loads a PCK. Only scripts and resources
compatible with Godot 4.7 and the target platform are supported; exporting a
PCK does not make native dependencies compatible.

| Dependency type | Support rule |
| --- | --- |
| Pure GDScript plugin | Supported after engine-version and target-platform compatibility verification. |
| Editor-only plugin | May be used during development; exported content must not depend on unsupported runtime capabilities. |
| C++ GDExtension | Unsupported. |
| Custom C++ engine module | Unsupported. |
| Android or iOS native plugin | Unsupported. |

Before migration, inspect `addons/`, `.gdextension` descriptors, native library
files, platform plugins, and custom engine modules. Inspect plugin code,
configuration, runtime references, and transitive dependencies rather than
inferring compatibility from a directory name. Record each dependency's type,
affected features, and compatibility evidence in the migration checklist.
Repeat this audit for dependency changes during incremental migrations.

Replace unsupported dependencies with equivalent GDScript, Godot built-in
functionality, or the existing host SDK. Do not work around these restrictions
by modifying the host native project, integrating native libraries, or
recompiling the engine. If no equivalent replacement is possible, record the
blocker and affected features in `docs/htyf-migration-gaps.md` and annotate the
integration boundary in code. Do not silently remove features, provide empty
implementations, or declare the migration complete while these blockers remain.

Compatibility acceptance must run in the target host with its embedded Godot
4.7 engine loading the migrated PCK. Exercise affected features and record host/engine
versions, target platform, PCK identity, test steps, and results. Editor success
or successful PCK export alone is not compatibility evidence. If the target
host is unavailable, report acceptance as pending; do not claim compatibility
or migration completion.

### Godot mobile interaction and virtual controls

Treat phones and tablets with touch as the primary Godot target. Before moving
gameplay code, inventory every keyboard, mouse, gamepad, hover, right-click,
drag, pointer-lock, shortcut, and text-entry interaction. Map each interaction
to a usable touch equivalent while preserving optional physical keyboard and
gamepad support through shared InputMap actions. Gameplay code should consume
actions or semantic input vectors rather than hardcoded key codes or direct
references to the virtual-control UI.

When continuous keyboard movement has no usable touch equivalent, evaluate a
virtual joystick. Use on-screen buttons for discrete actions such as jump,
attack, pause, or interact; use direct manipulation, swipe, tap, or a second
stick only when those controls fit the source interaction. A virtual joystick
does not replace text input, accessibility actions, pointer-accurate selection,
or every keyboard shortcut. Select the smallest touch adaptation that preserves
the source action semantics, timing, precision, simultaneous-input behavior,
and difficulty. When no faithful touch mapping is available, keep the item
blocked for user or device-specific resolution instead of simplifying or
redesigning the interaction.

Prefer a small in-project implementation with Godot 4.7 `Control`, touch input,
and InputMap APIs when it satisfies the behavior. Before introducing an open
source joystick, inspect all repository files and transitive dependencies and
confirm that the selected revision contains only compatible GDScript and
resources, has an acceptable license, supports Godot 4.7, has no
GDExtension/native/runtime editor dependency, and works with the target
renderer and embedded host. Record the source URL, license, pinned commit or
release, copied files, local changes, and compatibility evidence. Obtain user
permission before downloading third-party code.

One candidate to evaluate, not an automatic dependency, is the MIT-licensed
[Virtual Joystick for Godot 4](https://godotengine.org/asset-library/asset/1718)
with source at
[MarcoFazioRandom/Virtual-Joystick-Godot](https://github.com/MarcoFazioRandom/Virtual-Joystick-Godot).
Its public repository currently exposes GDScript, scenes, textures, and editor
plugin configuration and supports fixed, dynamic, and following joystick
modes, dead zones, InputMap actions, and touch visibility. Reinspect the exact
revision at migration time; the listing or repository description alone is not
proof of Godot 4.7 host compatibility.

Design virtual controls for mobile ergonomics:

- Keep controls inside safe areas and outside the capsule, system gestures,
  cutouts, and critical gameplay UI. Reflow them for phone/tablet sizes,
  aspect-ratio changes, and both supported orientations.
- Size touch targets for reliable thumb use, provide adjustable dead and clamp
  zones, avoid accidental activation, and retain analog magnitude when the
  source movement supports it.
- Support simultaneous touches so movement and action buttons work together.
  Give each touch identifier clear ownership, release all input on touch cancel,
  focus loss, pause, scene change, and control removal, and prevent stuck input.
- Make controls legible without obscuring gameplay. Provide visual pressed and
  direction feedback, and expose configurable placement, handedness, scale, and
  opacity when the game benefits from them.
- Display touch controls based on the active input context without removing
  keyboard/gamepad mappings. Switching input methods must not duplicate actions
  or leave stale movement vectors.

Verify the final controls on physical target-host devices, not only with mouse
touch emulation. Test multi-touch movement plus actions, dead-zone boundaries,
slow and full-speed movement, rapid direction changes, touch cancellation,
pause/resume, scene transitions, input-method switching, safe-area/capsule
avoidance, rotation, representative aspect ratios, and sustained thumb use.

## Workflow

1. Inventory the source project by feature: routes, screens, components,
   stores, services, assets, permissions, native capabilities, and tests.
   Record every item in a migration checklist before editing the target.
2. Inspect the target's existing architecture and dependencies. Reuse its
   state, styling, request, navigation, persistence, and test conventions unless
   the selected branch below explicitly replaces them.
3. Map each source capability to the selected target branch. For a direct React
   Native application, map it to an allowed native module, first exhausting a
   pure TypeScript/JavaScript implementation and existing modules. For Taro,
   use Taro APIs, components, configuration, and platform files. For Godot,
   prefer GDScript/Godot APIs and the retained `HtyfSdk` integration. For Cocos,
   use Creator APIs and the retained `assets/scripts/htyf-sdk.ts` bridge.
4. Migrate in vertical slices. For each route, finish UI, interactions, data,
   error handling, permissions, and tests before marking it complete.
5. Compare the source and target feature-by-feature. Resolve every checklist
   item, type error, relevant test failure, and unsupported dependency before
   reporting completion.

## Incremental re-migration

Treat migration as repeatable synchronization, not a one-time copy. After each
successful migration, create or update `.htyf-migration/source-state.json` in
the target and commit it with the migrated code. Record the source repository
identity and path, branch, migrated Git commit, whether source working-tree
changes were included, a deterministic manifest for non-Git or uncommitted
source files, migration time, and the completed or blocked feature mapping.

At the start of every later migration, read that state before editing. Compare
the recorded baseline with the source's current checked-out commit and working
tree. For Git sources, inspect commits and file changes across the baseline
range, including additions, modifications, deletions, renames, dependency and
configuration changes, plus current uncommitted source changes. For a non-Git
source or missing commit, compare the stored manifest with a fresh deterministic
manifest. If no trustworthy baseline exists, rebuild the full source inventory
instead of assuming that unchanged-looking files were already migrated.

Translate the source delta into feature-level changes and bring every relevant
update into the HTYF target. Reconcile it with existing direct React Native
adapters, Taro platform adaptations, or Godot/Cocos SDK integration, tests,
manual fixes, and HTYF-specific behavior; do not replace the target tree
wholesale, cross target-branch boundaries, overwrite `_HTYF_SDK` or the retained
Cocos bridge, or restore source APIs that earlier migration rules replaced. Handle
source deletions and renames explicitly, removing obsolete target behavior only
after confirming that no HTYF-specific consumer still needs it.

The current source checkout is the input boundary. Inspect remote/upstream
status when available, but obtain permission before fetching, pulling, switching
branches, or otherwise changing the source checkout. If a newer upstream
revision is known but unavailable locally, report the exact revision gap rather
than claiming the target is current.

Update `source-state.json` to the new baseline only after the delta is migrated
and verified. Keep the previous baseline when work fails or remains incomplete,
and report the pending source commits/files so the next run resumes from the
last verified state.

## Complete code documentation

Leave the migrated target maintainable by a developer who has not seen the
source project. Preserve source comments that remain accurate, rewrite comments
whose assumptions changed during migration, and remove comments that no longer
describe the code. Follow the target repository's comment language; when it has
no established convention, follow the project’s established language, or the user’s explicit preference; use concise English comments when neither is defined.

Document every migrated or modified exported component, hook, service, adapter,
store, utility, type, and configuration entry with JSDoc/TSDoc when its contract
is not already fully expressed by an established interface. In Godot scripts,
use GDScript documentation comments for public classes, methods, signals,
autoload APIs, exported properties, and resource contracts. State its purpose,
parameters, return value, thrown errors, side effects, lifecycle or cleanup
requirements, and platform limitations that callers must understand. Include
units and coordinate spaces for dimensions, pixels, logical points, durations,
offsets, and persisted values.

Add nearby implementation comments for decisions that are not obvious from the
code, including source-to-HTYF behavior mappings, JavaScript replacements for
native features, React Navigation transitions, MMKV namespaces and key
ownership, async ordering, race prevention, fallback paths, capsule geometry,
safe-area calculations, bottom-sheet sizing, gesture interaction, and security
or compatibility tradeoffs. Explain why the constraint exists and what must
remain true; avoid comments that merely restate the next line.

Use actionable annotations for unfinished work. `TODO(htyf-native)` continues
to identify deferred native work, and other TODO/FIXME comments must include a
concrete missing outcome plus a link or path to the relevant migration-gap or
tracking document. Do not hide incomplete behavior behind vague comments,
commented-out code, or empty catch blocks.

Before completion, review every changed source file and ensure its public
contracts and non-obvious invariants are documented, examples and identifiers
still match the implementation, and no stale source-platform comment survives.
Documentation completeness is part of the migration checklist, not optional
cleanup after implementation.

## React Native application navigation and persistence

Use `@react-navigation` for all application routing. Build the route hierarchy
with `NavigationContainer` and the appropriate React Navigation stack, tab, or
drawer navigators. Preserve route parameters, nested navigation, deep links,
screen focus behavior, header behavior, and Android hardware-back semantics
from the source. Replace routing APIs from the source or template instead of
maintaining a second router alongside React Navigation. React Navigation
features must also comply with the in-tree overlay rule below.

Use `react-native-mmkv` for persistent key-value data. Create and export an
explicit MMKV storage instance from one storage module, with a stable ID unique
to the migrated application, such as one derived from its HTYF app ID or package
identity. Add a feature or account suffix only when separate namespaces are
required. The ID must remain stable across launches and must not share the
library's unnamed/default storage space with another application. Route-state
persistence, when required, must use this MMKV instance through an adapter.

`@react-native-async-storage/async-storage` is prohibited: remove it from the
target dependencies and replace direct imports, wrappers, adapters, and
transitive application usage with the dedicated MMKV storage module. Before
completion, search runtime code and local wrappers for AsyncStorage imports and
verify that every persistent key is owned by the intended MMKV namespace.

## React Native application native dependency allowlist

The target runs React Native `0.86.3`. Native packages may only be selected
from this list, using the version already pinned by the target project:

- Core/platform: Expo 57 modules, `@callstack/repack`,
  `react-native-config`, `react-native-device-info`, `react-native-localize`,
  `react-native-permissions`, `react-native-safe-area-context`,
  `react-native-screens`, `react-native-restart`, and
  `react-native-edge-to-edge`.
- UI/layout: `@lodev09/react-native-true-sheet`,
  `@gorhom/bottom-sheet`,
  `@react-native-community/blur`, `@react-native-community/checkbox`,
  `@react-native-community/datetimepicker`,
  `@react-native-community/slider`, `@react-native-masked-view/masked-view`,
  `@react-native-picker/picker`,
  `@react-native-segmented-control/segmented-control`,
  `react-native-avoid-softinput`, `react-native-enriched-html`,
  `react-native-enriched-markdown`, `react-native-gesture-handler`,
  `react-native-keyboard-controller`, `react-native-linear-gradient`,
  `react-native-pager-view`, `react-native-reanimated`, `react-native-svg`,
  `react-native-vector-icons`, `react-native-worklets`, and
  `react-native-worklets-core`.
- Images/camera: `react-native-fast-image`,
  `@react-native-camera-roll/camera-roll`, `expo-camera`,
  `expo-image-manipulator`, `expo-image-picker`, `react-native-camera-kit`,
  `react-native-image-code-scanner`, `react-native-image-colors`,
  `react-native-image-picker`, `react-native-qr-kit`, and
  `react-native-view-shot`.
- Files/network/storage: `@dr.pogodin/react-native-fs`,
  `@kesha-antonov/react-native-background-downloader`,
  `@react-native-documents/picker`, `@react-native-documents/viewer`,
  `@react-native-community/netinfo`, `expo-asset`, `expo-document-picker`,
  `expo-file-system`, `react-native-blob-util`, `react-native-file-access`,
  `react-native-mmkv`, and the `react-native-nitro-*` packages already pinned
  in the target.
- Media/realtime: `expo-audio`, `expo-video`, `lottie-react-native`,
  `react-airplay`, `react-native-agora`, `react-native-audio-api`,
  `react-native-media-toolkit`, `react-native-track-player`,
  `react-native-video`, `react-native-vlc-media-player`,
  `react-native-volume-manager`, `react-native-webrtc`, and
  `react-native-webview`.
- Device/background: `@boterop/react-native-background-timer`,
  `@sayem314/react-native-keep-awake`, `expo-brightness`, `expo-keep-awake`,
  `expo-location`, `expo-sensors`, `react-native-background-actions`,
  `react-native-ble-manager`, `react-native-orientation-locker`, and
  `react-native-wifi-reborn`.
- Graphics/runtime/AI: `@htyf-mp/react-native-godot`, `@htyf-mp/react-native-cocos`,
  `@shopify/react-native-skia`, `llama.rn`, `whisper.rn`,
  `react-native-get-random-values`, `react-native-quick-base64`,
  `react-native-quick-crypto`, `react-native-quickjs-sandbox`,
  `react-native-webgpu`, and `react-native-worklets-core`.
- System/business: `@react-native-clipboard/clipboard`, `expo-clipboard`,
  `expo-constants`, `expo-crypto`, `expo-font`, `expo-linking`,
  `expo-system-ui`, `jcore-react-native`, `jpush-react-native`,
  `react-native-global-exception-handler`, `react-native-google-mobile-ads`,
  `react-native-iap`, `react-native-share`, `react-native-splash-view`, and
  `react-native-teleport`.

Treat the target `package.json` as the source of truth for exact versions. If a
needed native capability is absent from both this list and the target, stop and
report the capability gap instead of silently installing a replacement.

## React Native application native source boundary

Keep migration changes in TypeScript/JavaScript and supported configuration.
When a feature appears to require changes under `ios/` or `android/`, first
investigate whether the same outcome is possible with JavaScript, React Native
APIs, the HTYF JS SDK, or an already allowed and configured native module.

If no viable JavaScript-level solution exists, defer that feature for manual
native work. Leave the `ios/` and `android/` source unchanged, keep the rest of
the migration moving, and expose a safe unavailable or reduced-functionality
state where the missing feature would otherwise fail or mislead the user.

Record every deferred native feature in both places:

- Add a concise `TODO(htyf-native)` comment at the nearest JavaScript
  integration boundary. State what is unavailable and point to the migration
  gap document; do not leave commented-out native code or a fake success path.
- Create or update `docs/htyf-migration-gaps.md` in the target. Record the
  source feature, user impact, JavaScript approaches evaluated, why they were
  insufficient, the likely iOS/Android work, the current fallback, and a
  concrete manual verification criterion.

Classify these items as documented native blockers in the migration checklist
and completion report. They are not completed features, even when a fallback
keeps the application stable.

## React Native application in-tree overlays only

Render dialogs, sheets, menus, popovers, loading masks, and other overlays
inside the HTYF application or page React tree. Implement them with an
in-tree container, absolute positioning, `zIndex`/`elevation`, safe-area
insets, and explicit back-button and accessibility behavior.

Bottom sheets may use `@gorhom/bottom-sheet`, including its `BottomSheet` and
`BottomSheetModal` APIs. Place `BottomSheetModalProvider` inside the HTYF
application root so its portal remains owned by that React tree. Configure
safe-area insets, keyboard behavior, backdrop dismissal, gesture conflicts,
snap points, accessibility focus, and Android hardware-back dismissal for the
migrated interaction. This allowance applies only to `@gorhom/bottom-sheet`;
it does not permit wrapping the sheet with React Native `Modal` or
`FullWindowOverlay`.

For scrollable sheet content, use the package's coordinated scrollables such
as `BottomSheetScrollView`, `BottomSheetFlatList`, or
`BottomSheetSectionList`. Reserve `BottomSheetView` for content that genuinely
fits without scrolling. Ensure the scroll content's bottom padding includes
the bottom safe-area inset, the measured height of any fixed footer or action
bar, and visible spacing after the final item. A `bottomInset` on the sheet does
not replace this content padding. When a footer overlays the scroll area,
measure or otherwise derive its actual height instead of hardcoding a device
height.

Choose snap points or dynamic sizing that leave a real scroll viewport, and
recalculate for orientation, font scaling, keyboard state, and changing
content. At every supported snap point, the final item and its actions must be
scrollable completely above the safe area, footer, keyboard, and sheet edge;
reaching the maximum scroll offset while content remains clipped is a layout
failure.

Do not import, render, wrap, or indirectly rely on React Native `Modal`,
`react-native-screens`' `FullWindowOverlay`, or equivalent components that
create a native window, full-window overlay, or presentation layer outside the
HTYF page root. A package being present in the native dependency allowlist does
not permit these APIs. When migrating a source component that uses one, replace
its presentation mechanism while preserving dismissal, focus, backdrop,
stacking, animation, and hardware-back behavior.

Before reporting completion, search the migrated source and its local wrappers
for `Modal`, `FullWindowOverlay`, and equivalent native overlay APIs. Every
match must be removed from runtime UI code or demonstrated to be unrelated.

## Local capsule avoidance (mini-programs and mini-games)

This rule applies to every migration target: direct React Native applications,
Taro mini-programs, and Godot/Cocos mini-games. The capsule rectangle identifies a
local occlusion area, not a full-width header row or a global safe-area inset.
Keep important text and interactive controls visible and usable around that
rectangle. Backgrounds, maps, gameplay scenery, and nonessential decoration may
continue underneath it.

### Per-element layout

Obtain the actual capsule rectangle from the target SDK and compare it with each
relevant UI element in the same coordinate space. A small optional safety gap
around the capsule (for example 8–12 logical points, converted when needed) is
allowed. Adjust only elements whose visible bounds or touch targets intersect
that rectangle on **both axes**:

```text
blocked = capsule expanded by safetyGap
intersects = element.left < blocked.right && element.right > blocked.left
          && element.top < blocked.bottom && element.bottom > blocked.top
```

For an intersection, use the smallest suitable local adjustment: reposition the
control, constrain or wrap the overlapping text, or move its directly related
UI group. Preserve touch targets equivalent to at least 44 x 44 logical points.
A header's affected title/actions may fit to the capsule's left; this is a local
layout choice, not a rule for every element at the same height.

- Elements outside the intersection keep their original layout, including
  content on the same row to the capsule's left or right and content below it.
- Preserve available space across the page and game viewport. Do not reserve an
  empty toolbar row, pad the entire screen by `capsule.bottom`, apply a global
  right inset, or shrink/shift the whole scene to avoid this one rectangle.
- System safe areas and gesture areas remain separate platform constraints;
  the capsule does not enlarge them into a top strip or right-side region.
- When layout is pending, hidden, missing, or invalid, use no capsule-specific
  exclusion. Preserve normal system-safe-area handling and update when valid
  SDK data arrives; do not invent capsule bounds or infer window size from the
  capsule's right edge plus an assumed margin.

### Target SDK coordinates and updates

Direct React Native applications use `@htyf-mp/js-sdk`'s
`jssdk.getMenuButtonBoundingClientRect()`. Taro targets use the capsule API
exposed through Taro or the HTYF Taro plugin, with adaptation kept in Taro
component/layout code. Follow the installed API's coordinate contract: HTYF RN
window coordinates are logical points, not physical pixels. Convert to the UI
parent's local coordinates when needed. Only apply pixel-ratio conversion to
an API explicitly documented to return physical pixels; do not guess units
from whether a rectangle appears to fit the window. Validate finite, positive
sizes and refresh from live SDK layout on orientation, window, or safe-area
changes. Avoid device-model tables and fixed header geometry.

Cocos games use `onHostLayout` from the template's `htyf-sdk.ts`. Its capsule
rectangle is normalized to the embedded game surface, while `surface` uses
host logical window coordinates. Follow the [Cocos layout contract](cocos-workflow.md#capsule-layout)
to map into the actual Creator UI parent and refresh on layout changes.

Godot games use the template's `_HTYF_SDK` to perform the conversion. Prefer
`HtyfSdk.watch_menu_button_rect(callback, ui_parent)` when available: it returns
the UI parent's local rectangle, immediately reports readiness, and tracks
host layout and parent/render transforms. Omit `ui_parent` for root viewport
coordinates. Apply results only when `ready` is true, clear the exclusion when
false, and call the returned unsubscribe Callable when leaving the scene. Pass
the layout parent, not the control being moved, to avoid a feedback loop.

For one-time reads use `get_menu_button_rect_for_control(ui_parent)` or
`get_menu_button_rect_for_viewport()` with its automatic defaults. The SDK owns
RN View offsets, physical/logical scaling, Godot stretch, and letterbox offsets;
the migrating game owns only rectangle intersection and local UI placement.
Do not add a second conversion, manually select contain/cover for the live
viewport, or assume a template resolution equals the host size. Rotated parents
receive an axis-aligned bounding box. SubViewport layouts require an explicit
supported host mapping rather than assuming the root viewport's coordinates.

Check the installed SDK's capabilities. For an older SDK without subscription,
use its available viewport-conversion API and refresh on layout changes, or
update through the official SDK/template workflow. Do not recreate coordinate
inference in the game or modify generated SDK internals to patch a migration.
Confirm that the target host provides the required measured-layout bridge.

## Required tests

Add unit tests for the pure coordinate and avoidance helpers, plus component or
layout tests where practical. At minimum cover:

1. SDK logical coordinates remain unchanged on both 1x and 3x displays.
2. Explicitly documented physical-pixel APIs are converted once, when used.
3. Missing or invalid capsule data and safe-area fallback.
4. Actually overlapping controls avoid the capsule while retaining 44 pt targets.
5. A long title truncating or wrapping without entering the capsule rectangle.
6. Non-overlapping UI on the same row and below the capsule keeps its layout;
   backgrounds/maps can extend underneath it. No full-width row, global right
   inset, or whole-scene shrinking is introduced.
7. Dimension/orientation changes recalculating the layout.
8. For direct React Native applications, React Navigation route parameters and
   hardware-back behavior for migrated route flows.
9. For direct React Native applications, MMKV namespace isolation, persistence
   across instance recreation, and the storage adapter used by application
   code.
10. For direct React Native applications, bottom-sheet opening, snap points,
    backdrop and hardware-back dismissal, keyboard interaction, and safe-area
    layout when a bottom sheet is used.
    Include content longer than the viewport and verify the final item is fully
    visible and actionable at maximum scroll for every supported snap point.
11. For a repeated migration, tests covering each changed source behavior and
    regression tests for the target adaptations touched while merging the
    source delta.
12. For Godot, detection from `project.godot`, main-scene and autoload resource
    resolution, target `config/features` value `"4.7"`, retention of the
    template `_HTYF_SDK`, and successful loading of the `HtyfSdk` autoload.
    Verify that every source-inventory item owns a migration-plan stage and
    every stage exit criterion has evidence. Compare captured source and target
    UI states and deterministic gameplay scenarios, including rules, constants,
    timing, physics, RNG, save/load, win/loss, progression, audio, and error
    outcomes. Treat unexplained differences and `unknown` items as open work.
    Verify every parity-report row links reproducible source and target evidence
    and uses a predeclared comparison tolerance. Exercise all supported
    reference viewports and source-defined UI/gameplay states; a single happy
    path or editor screenshot is insufficient evidence of 1:1 parity.
    Verify the template's pinned Godot AI plugin loads in Godot 4.7 when its
    local prerequisites are available, and that headless export still succeeds
    without starting its MCP server. Inspect the exported PCK/ZIP for absence of
    `addons/godot_ai/` and `_mcp_game_helper`; runtime dependence on either is a
    release blocker.
    Import, test, and export using Godot 4.7. Test capsule conversion at the
    actual viewport/stretch mode, asynchronous readiness, orientation and
    parent-transform changes, invalid data fallback, and unsubscribe cleanup.
    Verify local avoidance for overlapping controls and unchanged layout for
    non-overlapping controls on the same row and elsewhere. Audit plugin
    compatibility and verify
    the migrated PCK in the Godot 4.7 target host as required by the Godot
    plugin compatibility limits above; packaging verification alone is
    insufficient. For keyboard- or mouse-driven gameplay, verify the mobile
    touch mapping and any virtual joystick/buttons on physical target devices,
    including multi-touch, cancellation, input switching, safe areas, rotation,
    and representative aspect ratios.
13. For a user-selected Taro target, the HTYF Taro build, Taro route and page
    lifecycle behavior, `.htyf.*` platform-file selection, `htyf` application
    and page configuration, supported-style conversion, and every affected
    additional Taro target. Confirm extensionless imports resolve the HTYF file,
    required low-level `rn` compatibility values remain intact, and no direct
    React Native application adapter or dependency policy was imposed on the
    Taro branch.
14. For Cocos, follow the [Cocos acceptance checks](cocos-workflow.md#acceptance-and-delivery):
    Creator version/platform validation, asset UUID resolution, retained bridge,
    local capsule avoidance, lifecycle and subscription cleanup, scoped saves,
    and close/reopen or Godot/Cocos switching in the target host. Verify the
    requested platforms separately and record device evidence or pending checks.

## Target README: preview, sharing, and App usage

For every target type and every full or incremental migration, create or update
`<target>/README.md` with equivalent English, Simplified Chinese and Traditional
Chinese instructions. Keep all three in one file or link dedicated
`README.zh-CN.md` and `README.zh-TW.md` versions from its opening. Keep feature
descriptions and availability status equivalent across languages on every update.
Follow [the internationalization guide](internationalization.md). Immediately after the project
title and a short summary, place a localized
`## Preview, Share and Use` / `## 预览、分享与使用` / `## 預覽、分享與使用` section in each version, before installation, development,
architecture, and migration history. Keep the source README unchanged and
preserve useful target documentation below this opening section.

Derive the guide from the final target configuration and actual build output:
direct RN, Godot, and Cocos use `app.json`'s `htyf` object; Taro uses
`htyf.config.json`, `package.json`, and the generated HTYF `app.json`. Reconcile
the app name, `appid`, type, engine, version, `appUrlConfig`, `zipUrl`, and any Taro
`assetsHost`-derived URLs. Replace template demo identities and addresses with
the target's configured values; missing project-specific values are delivery
gaps, not an invitation to invent working URLs.

The opening section must contain:

1. **Preview:** a clickable project preview/share entry with its availability
   status. Describe whether it opens a share landing page, runs a verified H5
   preview, or requires the 红糖云服 App. For local preview, include the actual
   target command and device/network prerequisites; label development-service
   links as temporary. Include the main migrated features and a short path to
   try them, using actual page/action names.
2. **Sharing:** a copyable clickable share URL generated from the target's
   public HTYF configuration using the current host's supported protocol.
   Verify the installed CLI/host implementation before generating it. The
   current single-app protocol is
   `https://mp.dagouzhi.com/share?data=` followed by
   `encodeURIComponent(JSON.stringify(publicAppConfig))`; its parsed data must
   include the target `appid` and `appUrlConfig`, plus the public launch fields
   required by the current host. Exclude secrets and local-only configuration.
3. **QR image:** generate and embed a real QR code for that same share URL,
   saved in a durable target path such as `docs/assets/htyf-share-qr.png` and
   referenced relatively from the README. Put the clickable share link beside
   it. Follow [the build-specific share QR workflow](cli-workflow.md#share-qr-artifacts-after-packaging)
   to reuse the updated CLI's `dist/qrcode.png` or Taro's
   `dist_htyf/qrcode.png`, or generate a share image for older tool versions. Verify its payload before copying it into the durable
   README asset path. The CLI package-internal `qrcode.png` and older Taro output encode download URLs; use the verified
   share-page QR for this section. Include the actual regeneration command and
   refresh the displayed image on every release. Deliver the image file with
   the README so it renders without relying on an ignored build directory.
4. **Add and use:** include [红糖云服官网](https://mp.dagouzhi.com) in the
   opening guide. Provide numbered steps to visit that official site, follow
   its download entry to install/open 红糖云服 App, open its scan/add entry, scan this README's
   QR code, allow camera access when requested, wait for the project to be
   added and loaded, and try the documented core features. Explain how to share
   the link or QR image with another user so they can follow the same process.
   Use current host UI labels, and document same-device link/image handling
   only when the host actually supports it.
   Explain that the generated configuration and resource package must first
   be uploaded to `appUrlConfig` and `zipUrl`, and show the actual artifact
   paths for the selected template and platform.

When configuration, hosting, or device access is unavailable, keep this section
at the top and identify the exact missing fields, deployment steps, or pending
device checks. Label configured but unpublished links/QR codes as unavailable
until deployed; do not present demo URLs or placeholders as usable previews.
Do not claim that packaging alone publishes the app or verifies scanning.

Before delivery, verify the README image exists, decode the QR to confirm it
matches the share link, decode the share data to check target identity and URLs,
and check configured remote configuration/package availability when possible.
Record an App scan/add/open result or explicitly mark it pending. On incremental
migration, refresh affected links, QR images, version details, and feature steps
from the updated configuration so the opening guide stays current.

## Completion report

Report the source and target absolute paths, whether the default `HTYF/`
location was used, source-preservation verification, CLI initialization command,
detected project type and evidence, user template choice when any,
selected template and revision or manifest,
migrated feature checklist, required source-to-target platform adaptations and
their parity evidence, source
baseline and delta applied, retained `_HTYF_SDK` revision for Godot or native
modules used for direct React Native, Taro targets verified, and verification
commands with their results.
For Cocos, include the source Creator version, 3.8.8 conversion work, bridge
revision, scene/asset mapping, platform archive paths and public configuration,
external capability gaps, save/engine-switch results, and pending device checks.
Include the target README and QR image paths, preview/share availability, and
link, QR-payload, and App scan/add/open verification results or concrete gaps.
For Godot, also report the source version, Godot 4.7 conversion work, dependency
compatibility audit, replacements, unresolved blockers, and Godot 4.7
target-host acceptance evidence. Link the source inventory and staged plan,
the parity report and evidence directories, report per-stage exit results and
every non-passing parity row, and list every
`TODO(htyf-manual)` callback with its contract and manual acceptance status.
Also report the source-to-mobile input map,
virtual-control implementation or evaluated joystick candidates, third-party
source/license/revision when used, and physical-device results. Godot migrations
with unsupported dependency blockers or pending host acceptance remain
incomplete.
Migration is complete only when every inventoried feature is implemented or
explicitly identified as blocked with a concrete reason and the recorded source
baseline matches the last verified input.
