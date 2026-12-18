# CLI template initialization and migration commands

Read this before initializing a migration target or invoking HTYF CLI commands.
The source/target boundary and template selection are defined in
[migration-rules.md](migration-rules.md).

## Resolve a non-interactive CLI

Use `htyf --help` to check that the available CLI exposes `init`, `build`,
`debug`, `clean`, `sync-deps`, and `--project`. A bare `htyf` starts the human
menu; agents use explicit subcommands and never simulate menu keystrokes.

If the installed CLI lacks these commands, locate the current workspace's
`htyf-cli/packages/cli/src/index.mjs` (or `packages/cli/src/index.mjs` inside
that repository) and use `node /absolute/path/to/index.mjs --help`. Use that
verified entrypoint for subsequent commands. The workspace implementation may
not yet be published: do not assume `npx @htyf-mp/cli` has the same features.
When using a published version, first verify its help with
`npx --yes @htyf-mp/cli --help`. If no suitable CLI is available, report the
missing capability rather than falling back to modifying the source in place.

The examples use `htyf`; replace it with the verified local Node entrypoint or
published invocation as needed. Quote all paths. `--project` resolves before
project modules load; other relative paths are relative to that directory.
For a Cocos target, also verify help lists `cocos` and `--cocos-bin`,
`--cocos-config`, and `--cocos-data`; generic `init` support is insufficient.

When advertised in help, use `--lang en|zh-CN|zh-TW` or `HTYF_LANG` for CLI
messages, `--cli-version` for the tool version, and `doctor --json --project
"/absolute/target"` for read-only environment/configuration diagnostics.
`build --version x.y.z` sets the app resource version. Doctor does not verify
engine exports, hosting availability or device behavior. Installer language and
CLI language do not determine the user's requested report/product language.

## Generate the template, then migrate into it

Resolve the absolute source path and target first. If the user omitted the
target, it is exactly `<source>/HTYF`, with the template files directly inside
`HTYF/`, not another application directory underneath it.

For a new target:

1. Verify the destination is absent, including dangling symlinks. For an
   existing destination, follow the reuse/collision rules in migration-rules;
   do not initialize or move a new template over it.
2. Select `game` for Godot, `cocos` for Cocos Creator, `taro` for an explicitly
   requested application target, or `app` for direct RN. Choose a valid lowercase
   application name and a display name accepted by the verified CLI. The current
   CLI accepts 2–40 Unicode letters/numbers, spaces, hyphens and underscores;
   quote display names and paths that contain spaces. Derive the name
   from source metadata. Use `migrated-app` and `迁移应用` if suitable source
   names are unavailable; these names do not determine the final directory.
3. Create a fresh staging directory outside the source tree and run the CLI.
   For example, with a verified absolute source path:

   ```bash
   source_root='/absolute/path/to/source'
   target_root="$source_root/HTYF"
   staging_root=$(mktemp -d)
   htyf init --non-interactive --project "$staging_root" \
     --name migrated-app --display-name 迁移应用 --template app
   ```

   Substitute the selected template and names. The CLI downloads the official
   template and generates the target identity/configuration; this is part of
   the requested migration and requires no extra download confirmation. This
   authorization concerns the official template, not unrelated third-party
   code or changing the source checkout.
4. Continue only on exit code 0 and after inspecting the generated template.
   The CLI's `--name` cannot be `HTYF` because its name validator accepts only
   lowercase names. Move the generated `staging_root/migrated-app` directory
   itself to the resolved `target_root`, retaining its generated package name
   and HTYF identity. Recheck that the destination is absent immediately before
   moving; never merge, nest, or overwrite it. Remove only the staging directory
   created by this run. For an explicit custom target, use that exact path in
   place of `source_root/HTYF`.
5. Verify `target_root/app.json` and template-specific files: `package.json`
   for application/Taro targets; `project.godot`, `_HTYF_SDK/`, and the
   `HtyfSdk` autoload for Godot; `package.json` with `creator.version`,
   `build-cocos.json`, the initial scene, and `assets/scripts/htyf-sdk.ts` for
   Cocos. Record the CLI entrypoint/version when available,
   selected template, and a deterministic template manifest before editing.
6. Migrate source features into this generated target. Preserve template
   configuration, pinned dependencies, and SDK integration. Run dependency
   installation and build commands with the target as the working directory.
   Keep reports and migration state inside the target as well.

A failed initialization is a concrete blocker to template-based implementation;
continue read-only source inventory if useful. Do not use the source tree as an
alternate destination. On repeated migrations, reuse the recorded target and
its baseline without rerunning `init` or replacing its template/SDK.

## Build and verify without prompts

For Taro, go directly to [Taro builds](#taro-builds). The following version
override applies to direct RN and game targets.

```bash
htyf build --non-interactive --project '/absolute/source/HTYF' --version 1.0.0 --platform ios
htyf build --non-interactive --project '/absolute/source/HTYF'
htyf build --non-interactive --project '/absolute/source/HTYF' --platform android \
  --godot-bin '/absolute/path/to/godot' --godot-preset Android
```

`--version` updates `app.json`'s `htyf.version`; omit it to retain an existing
valid version. A newly initialized template may have no version, so provide
one for its first build. For Godot, use the engine version required by the
migration rules; `--godot-project` can select an internal game directory.
Godot binary resolution uses `--godot-bin`, `GODOT_EDITOR`, cache, then default,
and fails without prompting when the binary is unusable.

### Cocos resource builds

Use the [Cocos workflow](cocos-workflow.md) for source migration and acceptance.
The current template requires Node.js 22.13.0 or later and Creator 3.8.8;
check the selected template and CLI before execution.

```bash
htyf build --non-interactive --project '/absolute/source/HTYF' --platform ios
htyf build --non-interactive --project '/absolute/source/HTYF' --platform android
# Explicit editor path when automatic discovery is unavailable:
htyf build --non-interactive --project '/absolute/source/HTYF' --platform ios \
  --cocos-bin '/absolute/path/to/CocosCreator'
# Reuse a matching native export, outside the target's dist directory:
htyf build --non-interactive --project '/absolute/source/HTYF' --platform android \
  --cocos-data './build/android/data'
```

The editor is resolved through `--cocos-bin`, `COCOS_CREATOR`, then the standard
macOS Creator 3.8.8 installations under `/Applications` or `~/Applications`.
Use `--cocos-config` for an alternate build configuration. The CLI exports
unencrypted resources to `.htyf/cocos/<platform>/data`, validates engine and
platform metadata, and creates `dist/dist.<platform>.dgz`. Existing exports
must match the requested platform and Creator version. Creator's successful
export process exits with 36; the wrapping HTYF CLI still returns 0 on success.

The `htyf` object in `app.json` must contain `type: "game"` and
`engine: "cocos"`. The `engines`
field describes the host requirement, not the Creator version. For a common
public configuration, verify `dist.[PLATFORM].dgz` selects both published
archives: each build's generated `app.json` and QR use its concrete platform URL.

### Taro builds

The tested release pair is `@htyf-mp/cli@0.7.20` and
`@htyf-mp/taro-plugin-platform@0.7.14` with Taro 4.3.3. Keep the runner,
supporter and remaining HTYF Taro packages on 0.7.13 for this template.
Do not bump the entire toolchain to the plugin version. Verify the installed
versions against the target manifest and lockfile before invoking the build.
For a pinned CLI invocation use `npx --yes @htyf-mp/cli@0.7.20 --help`.

Inspect the target scripts, lockfile and installed toolchain. The current
template uses `build:htyf:mp` for unattended packaging and `build:htyf` for
the human menu. Verify that the former checks the toolchain and invokes
`taro build --type htyf --non-interactive`. If missing, look for equivalent
verified automation. If none exists, report the missing script or incompatible
plugin and continue independent checks. Never automate keystrokes or fall back
to the direct RN packager.

When verified CLI help lists `--platform both` and `dist_htyf_releases`,
prefer `htyf build --project "/absolute/source/HTYF" --platform both` for
dual releases. For one platform use `ios` or `android`. Verify each platform's
`app.json`, `manifest.json`, `dist.dgz` and `qrcode.png` under
`dist_htyf_releases/<platform>/`. Only the last build remains in `dist_htyf/`.
Do not run concurrent builds against the same target. If the second build
fails, report it separately and do not deliver an older archive as current.

Check `name`, `appid` and the HTTP(S) asset directory `assetsHost` in
`htyf.config.json` and the version in `package.json`. Keep WeChat's AppID
separate. When calling the plugin directly, verify the installed plugin supports
`both` and per-platform output before using `pnpm run build:htyf:mp --platform both`.
Check the same four files under each platform directory. Debug output stays in
`dist_htyf/` and must not be shipped. For older plugins use separate builds
from the target root:

```sh
pnpm run build:htyf:mp --platform ios
```

Check the exit status and fresh, nonempty `dist_htyf/{app.json,manifest.json,dist.dgz,qrcode.png}`.
Verify the generated identity, version and URLs. Save all four files outside
`dist_htyf/` by platform **before** running `pnpm run build:htyf:mp --platform android`
when both are required. Each successful build replaces the directory. With
`platformZip: true`, verify the shared configuration and deploy the two archives
as `dist.ios.dgz` and `dist.android.dgz` to match `dist.[PLATFORM].dgz`.
Otherwise keep separate deployment paths for different platform packages.

Only when verified CLI help advertises `build:htyf:mp`, an equivalent command
is `htyf build --project "/absolute/source/HTYF" --platform ios`. Omit
`--version`. The Taro doctor checks configuration and script presence.
It does not execute the toolchain check or validate a device.

For affected targets use `typecheck`, `build:h5` (dist/h5), `build:weapp`
(dist/weapp), `bundle:ios` and `bundle:android` (dist/ios and dist/android).
Native bundles cannot replace a release archive. The starter's
`check:platforms` asserts sample button text. Update those assertions for
migrated UI and pass only built targets, e.g. `pnpm run check:platforms h5 weapp`.
Record host interaction checks separately.

### Direct RN and game maintenance

Additional commands, only when needed for the target:

```bash
htyf sync-deps --non-interactive --project '/absolute/source/HTYF'
htyf clean build --non-interactive --project '/absolute/source/HTYF'
htyf debug --non-interactive --project '/absolute/source/HTYF'
```

`sync-deps` writes target dependency versions; install dependencies afterward
in the target and preserve branch-specific dependency rules. `clean` directly
deletes the selected target output (omitting its type selects `all`). `debug`
is a persistent service, not a finite verification command; capture its status
and manage its process when device testing needs it. Commands produce readable
logs, not a JSON protocol. Check exit code 0 for success and 1 for failure, and
record the build artifact path printed on successful packaging.

## Share QR artifacts after packaging

Inspect the verified build implementation and its actual output; installed
versions may predate share QR generation. Current workspace output is:

| Build flow | Configuration and package | Share QR | Download QR |
| --- | --- | --- | --- |
| Direct RN / CLI Web | `dist/app.json`, `dist/dist.dgz` | `dist/qrcode.png` | `dist/dist/qrcode.png` |
| Godot CLI | `dist/app.json`, `dist/dist.ios.dgz` or `dist/dist.android.dgz` | `dist/qrcode.png` | `qrcode.png` in the selected Godot output directory |
| Cocos CLI | `dist/app.json`, `dist/dist.ios.dgz` or `dist/dist.android.dgz` | `dist/qrcode.png` | `dist/dist/qrcode.png` |
| Taro platform plugin | `dist_htyf/app.json`, `dist_htyf/dist.dgz` | `dist_htyf/qrcode.png` | None in the updated plugin |

The updated CLI generates the share image after compression and prints the
share URL and terminal QR. Use the final generated `app.json`, including the
actual version, game `engine`, and platform-specific `zipUrl`, to verify its
payload.
The updated Taro plugin also generates its share image after compression and
prints the share URL and terminal QR. For older CLI/plugin versions that only
produce download images, generate a share image from the public fields of the
final built configuration using the protocol in
[the README delivery rules](migration-rules.md#target-readme-preview-sharing-and-app-usage).

For an older Taro plugin, with a configuration verified to contain only public launch fields, the
following macOS/Linux commands run from the target root:

```bash
SHARE_URL=$(node -e 'const fs = require("node:fs"); const app = JSON.parse(fs.readFileSync("dist_htyf/app.json", "utf8")); console.log("https://mp.dagouzhi.com/share?data=" + encodeURIComponent(JSON.stringify(app)))')
npx qrcode -o dist_htyf/qrcode.png "$SHARE_URL"
printf '%s\n' "$SHARE_URL"
```

Resolve a usable QR tool before unattended execution; first-time `npx` may
prompt to install it. For other flows, substitute their verified config and
output paths. Generate machine-readable codes with a QR encoder.

Copy the verified share image into a durable README asset path such as
`docs/assets/htyf-share-qr.png`; build directories may be cleaned or ignored by
Git. Keep that image in the delivered files and use a relative Markdown image
reference so repository/document previews render it. Regenerate and refresh
the copy after configuration, version, or platform changes.

Document uploading the built configuration and package to their respective
`appUrlConfig` and `zipUrl` addresses before remote use. Packaging and QR
generation do not upload those files. Follow the README delivery rules for
the English, Simplified Chinese and Traditional Chinese download, scan, add/open, and feature walkthrough and record
deployment and device verification status separately.
