---
name: htyf-migration
description: Migrate existing mini-programs, applications, Taro projects, and Godot or Cocos Creator games into matching HTYF templates. Use for full or partial migrations, incremental source synchronization, host SDK adaptation, target-host verification, and English / 简体中文 / 繁體中文 internationalization. Also use for 项目迁移、增量同步、專案遷移與增量同步。
---

# HTYF Migration

Migrate the source project into the requested `htyf` target. Preserve every
user-visible feature and required behavior, including routes, state, data,
assets, permissions, loading, empty and error states, and platform interaction.

## Execute

1. Resolve the source and target paths. When the user omits the target, use
   `<source>/HTYF` and keep existing source files unchanged. Identify engine
   projects first: Godot uses `game`, Cocos Creator uses `cocos`. For application
   projects, use an explicitly selected `taro` target, otherwise direct RN `app`.
2. Read [the language and internationalization guide](references/internationalization.md),
   then [the migration rules](references/migration-rules.md) completely and
   [the CLI workflow](references/cli-workflow.md) before initializing or
   modifying the target. These references govern source isolation, target
   setup, platform adaptation, tests, and acceptance. For Cocos, also read
   [the Cocos workflow](references/cocos-workflow.md) for Creator compatibility,
   asset identity, bridge integration, resource exports, and game switching.
3. Read any recorded source baseline, compare it with the current source, then
   inventory the full source or its verified delta by feature and create a
   checkable migration list. For Godot, complete the rules' source-audit gate,
   evidence-based difficulty assessment, reproducible parity baseline, and
   staged migration plan before initializing or editing target implementation.
   For Cocos, audit the source Creator version, scenes and asset UUIDs, platform
   calls, save data, and representative gameplay before editing the target.
   Treat source UI, gameplay, rules, timing, content, and resources as the
   canonical specification; record unknowns instead of inferring or redesigning
   them.
4. For a new target, invoke the CLI non-interactively to download/generate the
   matching official template and place it at the target root. Migrate into
   that template. For a verified existing target, reuse it and follow the
   incremental workflow. For Godot, verify the template's pinned Godot AI
   integration and probe whether its editor/MCP workflow is available. Keep
   the source project read-only: do not install or enable Godot AI in the
   source unless the user explicitly authorizes that separate mutation. For
   Cocos, retain the generated `assets/scripts/htyf-sdk.ts`, target identity,
   and Creator 3.8.8 export configuration; preserve source asset references.
5. Implement the recorded stages as vertical slices in the target using its
   existing architecture. Complete each slice's source-to-target mapping, UI,
   interactions, data, permissions, error handling, platform SDK integration,
   code documentation, and tests before marking it migrated. Preserve exact
   source behavior except for documented, minimum platform adaptations. Apply
   the shared local capsule-avoidance rule in the migration rules to both
   mini-program and mini-game UI. When Godot AI is available, follow the
   rules' Godot AI-assisted migration loop for editor-aware inspection,
   implementation, execution, and evidence capture. Start with read-only
   inspection, operate on one planned slice at a time, and review the target
   diff after every mutation. Fall back to Godot CLI/editor and reviewable
   filesystem edits when Godot AI is unavailable or unsuitable.
6. Compare source and target against every inventory item. For Godot, reproduce
   the baseline under the same viewport, input sequence, seed/save state, and
   timing conditions, then record pass, blocked, or an evidenced minimum
   platform adaptation for every item. Run verification proportional to the
   changed code and resolve every relevant failure. For Taro, follow the
   [release compatibility and unattended build steps](references/cli-workflow.md#taro-builds).
   Verify both platform directories when building with `--platform both`. For Cocos, include
   per-platform resource validation and target-host checks of touch input,
   layout, game switching, save persistence, and stale callback isolation.
7. Create or refresh equivalent English, Simplified Chinese and Traditional Chinese
   target documentation and its opening preview, sharing, and 红糖云服
   App QR-code add/use guide from the final HTYF configuration, following the
   migration rules' README delivery requirements and the CLI workflow's
   build-specific share QR steps. Deliver a durable, embedded share image and
   verify links and QR content.
8. Report the completed mapping, required platform adaptations and their parity
   evidence, native modules used, verification commands and results, and
   concrete blockers.

Migration is complete only when every inventoried feature is implemented or
explicitly identified as blocked with a concrete reason.
