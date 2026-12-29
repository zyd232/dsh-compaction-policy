# dsh-compaction-policy

English | [中文](README-zh.md)

**Stop DeepSeek Harness from condensing your conversation too early — and put the
trigger where you want it.**

DSH automatically condenses older history when a conversation grows. On a lot of
models it starts much earlier than "80% full", and then it does it again a few
steps later. This plugin gives you that decision back: it does not edit any
config file, it adjusts the running compaction engine.

## Is this for you?

Probably yes if any of these sound familiar:

- Your model's context window is smaller than roughly **330,000 tokens** (most
  local models, many hosted models).
- DSH condenses the conversation while the context ring still looks half empty.
- Right after a condensation the ring climbs back to the same place within a few
  steps, so it happens over and over.

If you only ever use very large windows (e.g. 1M), the built-in behaviour is
already near 90% on DSH 0.4+ and you most likely don't need this.

## Why it happens

Before each step DSH checks how large the next request would be and compares it
to this trigger:

```
trigger = min(window × 0.9, window − 32768)                    (DSH 0.4+)
trigger = min(window × 0.8, window − output reserve − 65536)  (0.2/0.3)
```

- **window** — the model's context window as DSH knows it.
- **output reserve** — how many tokens the request asks the provider to keep free
  for the answer. Only 0.2/0.3 deduct it; DSH 0.4 stopped subtracting it.
- **32768 / 65536** — the safety margin DSH sets aside (0.4 default 32768 with
  ratio 0.9; 0.2/0.3 used 65536 with ratio 0.8).

The subtraction term is the catch: once the window is below about 330,000 it is
the tighter of the two limits, so it becomes the real trigger:

| Context window | Where DSH 0.4+ actually triggers | Where 80% would be |
|---|---|---|
| 128k | ~98k (75%) | 102k |
| 150k | ~117k (78%) | 120k |
| 256k | ~229k (87.5%) | 205k |
| 1M | ~944k (90%) | 800k |

On very small windows (roughly up to 33k) the margin swallows the whole window:
DSH then refuses to configure proactive compaction at all and only reacts
*after* a request is rejected for being too long — which throws away far more
history than a planned condensation would. (0.2/0.3 reached that point at
roughly 65k.)

## Why editing a config file doesn't help

In DSH 0.2 the compaction policy lives inside each *agent preset*, and a preset is
addressed as one whole definition: neither a profile config file nor a plugin's
own config layer can change a single field of it. The only way to write it to disk
is to replace the preset body — which pins your preset and stops it from picking
up DSH updates.

So this plugin doesn't touch any file. It changes the behaviour of the compaction
engine while DSH runs.

## What it does

- Below **your** trigger it answers "nothing to do", so DSH's own check never runs.
- At or above it, the decision goes straight back to DSH — identical to the stock
  behaviour.
- Emergency recovery after an over-long request and the manual `/compact` command
  are never touched.
- If anything inside the plugin goes wrong, it steps aside and DSH behaves exactly
  as if the plugin weren't installed.

## Which DSH versions this works with

Each row pairs a DSH version range — the arms `@deepseek-ai/dsh-*` peers and `engines.dsh` carry — with the plugin releases verified inside it. Older lines are capped at the next line's start (`<x.y.z-0`), so versions outside the verified lines are visibly excluded — npm/pnpm warns at install and DSH reports `incompatible-version` at startup. The newest line stays open, so a future DSH release that doesn't touch the seams still loads; a changed seam makes the plugin step aside instead of breaking your session. The machine-readable form is in `package.json`, with the tested build recorded in `dsh.verifiedWith`. If it does nothing on your build, nothing breaks — check that **Settings** lists **Compaction policy**, then open an issue with `dsh --version`.

| DSH version range | Plugin version | Notes |
|---|---|---|
| `>=0.4.0-rc.1` | 0.2.0 – 0.2.1 | ✅ Verified |
| `>=0.3.0-rc.1 <0.4.0-0` | 0.1.9 – 0.1.11 | ✅ Verified |
| `>=0.2.2-rc.1 <0.3.0-0` | 0.1.6 – 0.1.8 | ✅ Verified |
| `>=0.2.1-rc.2 <0.2.2-0` | 0.1.5 | ✅ Verified |
| `>=0.2.0-rc.2 <0.2.1-0` | 0.1.0 – 0.1.4 | ✅ Verified |
| `<0.2.0-rc.2` | — | ❌ Not supported (0.2 line only) |

_Last verified: DSH `0.4.0-rc.2` (previously `0.4.0-rc.1`, `0.3.0-rc.4`, `0.3.0-rc.1`, `0.2.2-rc.5`, `0.2.2-rc.3`, `0.2.2-rc.1` and `0.2.1-rc.3`)._

## Install

```powershell
dsh plugin --profile <your profile> add github:zyd232/dsh-compaction-policy
```

Use the profile you actually run — `desktop` for the desktop app, `web` for
`dsh web`, or your own profile name. Then **restart DSH**: plugin rows are only
read at startup, so without a restart nothing changes.

You do **not** need to start a new conversation. Existing conversations are picked
up on their next step.

To remove it again:

```powershell
dsh plugin --profile <your profile> remove dsh-compaction-policy
```

## Where the settings are

Open **Settings** and look at the left sidebar: you will find a **Compaction
policy** entry alongside the built-in sections. The same panel also renders on the
Plugins page: open the **dsh-compaction-policy** bundle and its **Settings** tab.
The panel follows DSH's language
(**Settings → General → Language**) and defaults to English; Chinese is included.

Everything there is saved to DSH's normal settings document and applies
immediately — no restart needed. Each field also has a **restore default** button
that removes your override.

## Settings

| Field | Default | What it means |
|---|---|---|
| Enable | on | Turn the plugin off to get DSH's stock behaviour back. |
| Routes | `*` | Which routes it governs: `provider` or `provider/model`, comma or space separated. `*` = every route. |
| Trigger ratio | `0.8` | Condense once the context reaches this share of the window. `0.8` = 80%; DSH 0.4+'s own default is `0.9`. |
| Output reserve (tokens) | `24576` | The margin kept free for the model's answer. DSH 0.4+'s own value is `32768` (0.2/0.3: `65536`); this is the knob that fixes the early trigger. |

## Choosing values

General rule first, examples second.

- **Trigger ratio** — leave it at `0.8` unless you want extra safety. On a very
  small window some people prefer `0.7`.
- **Output reserve** — set it to the longest answer you realistically expect, plus
  a little slack. `16384`–`32768` covers most chat and coding work; a model that
  writes very long files may want more. Too small a reserve risks a request being
  rejected because the answer had nowhere to go.
- **Routes** — narrow it when you only want some providers affected. For example
  `llama-cpp` (only local models served by llama.cpp), `ollama`, `openai`, or
  `ollama/*` to spell out every model of that provider.

With the default reserve of 24,576 the trigger becomes a clean 80% of the window
for every window above roughly 123k, and stays proportional below that.

## How to tell it's working

Compaction is recorded in the session log. If you want numbers instead of a
feeling, take the request size immediately before a compaction and divide it by
the model's window: it should now land near your trigger ratio instead of the old
~50% mark.

Visually, the context ring should keep growing past the point where it used to
drop.

## Limitations

- **It moves the trigger only.** How much history a condensation keeps and how
  long the summary may be still come from DSH's compaction backend.
- **Very small windows stay unsolvable.** If the window cannot hold the request
  itself (the fixed system prompt plus tool schemas), no policy helps. DSH's
  backend refuses to configure proactive compaction for such a route, and this
  plugin deliberately leaves that alone instead of retrying forever.
- **Switching the model is out of reach.** When you switch the routed provider or
  model mid-conversation, DSH checks the destination's pressure on a path that
  calls the compaction backend directly instead of the per-step entry this plugin
  wraps. That one keeps DSH's own threshold, and if it cannot get the history
  below it the switch itself fails with `MODEL_SWITCH_COMPACTION_FAILED`.
- **It uses DSH internals.** It finds the running compaction engine through DSH's
  service API (`agentPresets.serviceFor(…, 'compaction')`) and wraps its
  `compactIfNeeded` method. If a future DSH renames that service or changes that
  signature, the plugin needs an update — until then it simply does nothing rather
  than misbehave.
- **Languages.** The panel and this document ship in English and Chinese and
  follow DSH's language setting; more languages are welcome as contributions.
- **Compatibility.** Every `@deepseek-ai/dsh-*` peer carries one arm per verified
  line — `>=` the line's first verified release — each capped at the next line's start
  (`<x.y.z-0`) except the newest line, which stays open
  (`>=0.2.0-rc.2 <0.2.1-0 || … || >=0.3.0-rc.1 <0.4.0-0 || >=0.4.0-rc.1`). Older and
  between-line versions are visibly excluded — npm/pnpm warns at install and DSH
  reports `incompatible-version` at startup — while a future DSH release that doesn't
  touch the seams still loads instead of being rejected outright.
