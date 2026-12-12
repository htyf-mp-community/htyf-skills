# Language and internationalization

Use this guide for every full, partial and incremental HTYF migration.
The supported delivery languages are English (`en`), Simplified Chinese
(`zh-CN`) and Traditional Chinese (`zh-TW`).

## Communication and discovery

Follow the user's explicit language choice. Otherwise use the language of their
request. Ask only when the ambiguity changes the requested result. Keep reports,
checklists, blockers and instructions in that language. The English canonical
rules apply equally to requests written in Simplified or Traditional Chinese.
Do not rename `$htyf-migration`, commands, paths, SDK APIs or configuration keys
when translating instructions.

## Product UI

Inventory the source project's locales, translations, language preference and
fallback behavior before editing the target. Preserve its supported languages.
For a request to internationalize the target, supply English, Simplified Chinese
and Traditional Chinese and retain any additional source languages.

Keep user-visible strings in message catalogs. Include navigation, buttons,
forms, validation, permission explanations, loading, empty and error states,
accessibility labels and sharing instructions. Use stable message identifiers
and interpolate values; do not concatenate translated sentence fragments.
Never translate user data, project identifiers, filenames or serialized QR data.
Do not assume the three languages have the same line length or word order.

Use an explicit language preference before system/browser detection. Persist
user choice when appropriate. Recognize `zh-Hant`, `zh-TW` and `zh-HK` as
Traditional Chinese; recognize `zh-Hans` and `zh-CN` as Simplified Chinese.
Use English when the requested environment language is unsupported. Format
numbers, dates and times with the active locale and an explicit time zone when
required by the product. Set HTML `lang` and localize page metadata on Web.

## Documentation and CLI

Deliver equivalent English, Simplified Chinese and Traditional Chinese target
instructions. A root README can link to `README.zh-CN.md` and `README.zh-TW.md`;
keep the preview/share/use guide accessible at the beginning of every version.
Refresh all three versions together when identity, version, URLs or workflows
change. Use `--lang en`, `--lang zh-CN` or `--lang zh-TW` with CLI versions whose
`--help` advertises the option; `HTYF_LANG` is the environment preference.
Older releases may lack this capability: inspect the installed help first.

## Verification

For every supported locale, verify catalog key and interpolation parity, switch
language on the same screen, reload the saved preference, and exercise a primary
flow plus validation, empty/error states and sharing. Test Unicode display names
and paths, long English labels, Chinese line wrapping, narrow viewports and
keyboard/screen-reader labels. Keep executable examples identical apart from
quoted human display names and explicit language flags. Record actual checks
and unverified device behavior separately; translation files alone are not
proof that the target UI works in that language.
