# Cocos Creator migration

Read this for a Creator game source or an existing HTYF `cocos` target. Use the
shared source isolation, incremental migration, capsule avoidance, and README
delivery rules in [migration-rules.md](migration-rules.md), together with the
commands in [cli-workflow.md](cli-workflow.md#cocos-resource-builds).

## Identify and audit the source

Confirm Creator project metadata and source assets before choosing `cocos`.
Inspect `package.json.creator.version`, scenes/prefabs, TypeScript or JavaScript
components, `.meta` UUIDs, project settings, and build configuration. For older
projects, establish the version from their actual project metadata. Cache or
an HTYF `type: "game"` field alone does not identify an engine. If a repository
contains several engine projects, resolve the intended source before choosing.

Inventory startup scenes, asset bundles and remote resources, component/UUID
references, render pipeline and physics settings, animation/audio, input,
game rules and timing, saves, platform SDK calls, and error/recovery behavior.
Record representative source gameplay, viewport/input conditions, save state,
and expected outcomes so behavior can be compared after migration. Keep
unknown behavior visible in the checklist instead of inventing replacements.

## Preserve the generated target

Initialize the official `cocos` template through the verified CLI. Retain its
generated HTYF identity, `assets/scripts/htyf-sdk.ts`, `build-cocos.json`, and
Creator configuration. The current target uses **Creator 3.8.8**, Node.js
**22.13.0 or later**, and a Cocos-enabled **2.3.3 host**. Verify the selected
template and available client rather than assuming a download is compatible.
`app.json`'s `htyf.engines` describes the host requirement; the Creator version
belongs in `package.json.creator.version` and the exported resource metadata.

Move inventoried game assets into the target with their `.meta` files. Preserve
UUIDs and serialized scene, prefab, script, material, and animation references;
check collisions with template assets before replacing its demo scene. Retain
the template bridge, even when the source has similarly named SDK files. Adapt
references when relocating assets, and verify Creator resolves them. Update
`build-cocos.json`'s `scenes` and `startScene` to the actual migrated startup
scene and retain required platform export options.

For source versions other than 3.8.8, perform and record the necessary Creator
API, scene/serialization, rendering, and physics conversion in the target.
Keep the source editor project unchanged. Opening the target without errors
does not prove gameplay or resource compatibility. Unsupported native engine
plugins require a documented equivalent or an explicit capability gap; a
resource-only package cannot add native code to the installed host.

## Game-side host bridge

Use the template's relative `./htyf-sdk` import from Creator components. It is
a game-side bridge snapshot; the game does not need React Native dependencies
or an unpublished bridge package. Retain the selected template revision and
check which bridge functions it actually provides.

- Guard host-only work with `globalThis.mpCocos` so editor preview still works.
- Use `callHost(method, args)` for published host SDK methods. Requests and
  replies are JSON; native handles and function callbacks cannot cross this
  boundary. Handle rejected or timed-out calls as game errors or the source's
  documented recovery behavior.
- Use `sendToHost`/`onHostMessage` for supported JSON messages. Match responses
  to the current game session; a late response must not update a replacement
  scene or game.
- Use `onHostLifecycle`, `onAIEvent`, and `onHostLayout` when available. They
  return unsubscribe functions; release subscriptions on component destruction
  and replacement. Lifecycle values are `resume`, `pause`, and `inactive`.
- Replace source platform calls only with available equivalent capabilities.
  For ads, payments, login, and cloud callbacks, preserve their contracts and
  record missing integration. An offline demo or synthetic reward callback is
  not evidence that the production provider works.

Use the host's built-in `type: "game", engine: "cocos"` launch flow. The
presence of a native module in shared dependencies is not a reason to create a
second engine, native window, or custom game launcher inside an RN mini-app.

## Capsule layout

`onHostLayout` provides `coordinateSpace: "cocos-surface-normalized"`.
`capsule.left/top/width/height/right/bottom` are normalized relative to the
embedded game surface; `surface` describes that View in host logical window
coordinates. These are different spaces. Capsule coordinates are not physical
pixels or Creator node-local positions.

Map the normalized rectangle through the actual embedded surface and current
Creator camera/Canvas/UI parent transform, including the parent's anchor and
the difference between top-left and game coordinate origins. Account for the
active content scaling and orientation once. Avoid assuming that the design
resolution equals the live surface or multiplying by pixel ratio twice.
Recompute when live layout or the relevant game UI transform changes and
unsubscribe when the component is destroyed.

Apply the shared intersection rule only to controls that overlap the measured
capsule on both axes. Preserve non-overlapping UI and gameplay backgrounds.
Missing or invalid data clears the capsule-specific exclusion while ordinary
safe-area behavior remains. Verify rotated/letterboxed viewports and local
parent transforms; do not shift or shrink the whole scene.

## Persistence and engine switching

The host scopes Cocos `sys.localStorage` and writable files by `appid`. Keep
the generated target identity stable across incremental migrations and resource
upgrades. Preserve save formats and ownership; copying another project's
`appid` or using a host-global database does not migrate that project's saves.

Only one native game engine runs at a time, shared by Godot and Cocos. Opening
a successor releases the previous engine; returning to the covered game
creates a new engine session and reloads resources. Persist progress using the
source's save behavior. Do not equate retained host pages with an in-memory
game snapshot or claim that unsaved progress survives replacement.

## Acceptance and delivery

Build the requested iOS and Android targets separately. Archives contain root
`app.json` and the corresponding platform's Creator `data` resources, including
`main.js`, `application.js`, `jsb-adapter`, `src`, and `assets`. Keep scripts
unencrypted. Validate `src/settings.json`'s `CocosEngine` and `engine.platform`
against 3.8.8 and the requested platform. A Godot PCK, Web export, or the other
platform's resources cannot serve as a fallback.

Verify scene/asset resolution and representative gameplay against the source,
touch and simultaneous actions, rotation and capsule avoidance, background
pause/resume, close/reopen, resource upgrade with the same `appid`, different
games' save isolation, and switching between game types when supported by the
test host. Check that old asynchronous replies/subscriptions cannot affect a
new game. Record each platform/device and observed result; distinguish editor,
simulator, and physical-device evidence and mark unexecuted checks pending.

Use the final generated `app.json`, platform archives, and share QR for README
delivery. Each build writes a concrete platform `zipUrl` and QR. For a common
public configuration, reconcile it with `dist.[PLATFORM].dgz` and regenerate
the share QR from that exact public configuration. Deploying both archives
does not automatically update the last platform-specific QR. Verify URL/QR
payloads, package identity/version, and actual host add/open behavior; record
deployment and device status separately from a successful build.

Report source-to-target scene/feature mapping, Creator conversion, retained
bridge revision, platform/callback gaps, save and engine-switch evidence, and
remaining blockers. User-facing setup and command examples are maintained in
the [Cocos website guide](https://mp.dagouzhi.com/docs/cocos-workflow).
