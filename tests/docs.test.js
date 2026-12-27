// Documentation drift guard: the verified DSH build is declared exactly once, in
// package.json, and the READMEs plus the peer ranges must agree with it. DSH ships
// fast, so "which version was this tested against" is the one claim that must not
// silently rot.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import semver from 'semver'

const root = new URL('..', import.meta.url)
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))
const readme = (name) => readFileSync(new URL(name, root), 'utf8')
const en = readme('README.md')
const zh = readme('README-zh.md')

const verified = pkg.dsh?.verifiedWith

test('package.json declares the verified DSH build', () => {
  assert.equal(typeof verified, 'string', 'dsh.verifiedWith must be set')
  assert.match(verified, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, 'must look like a version')
})

// The peer convention, shared with dsh-tool-drawer: every `@deepseek-ai/dsh-*` peer
// carries one arm per verified DSH line — `>=` the line's first verified release —
// each capped at the next line's start (`<x.y.z-0`) except the newest line, which
// stays open so a future DSH release that doesn't touch the seams still loads.
// All dsh peers carry the identical string.
test('every harness peer is one arm per verified line, capped but for the newest, and admits the verified build', () => {
  const peers = Object.entries(pkg.peerDependencies ?? {}).filter(([name]) =>
    /^@deepseek-ai\/dsh(-|$)/.test(name),
  )
  assert.ok(peers.length > 0, 'the plugin consumes harness services, so it declares harness peers')
  const ranges = new Set(peers.map(([, range]) => range))
  assert.equal(ranges.size, 1, 'the harness peers must move together')
  for (const [name, range] of peers) {
    const arms = range.split('||').map((part) => part.trim())
    arms.forEach((arm, index) => {
      assert.match(arm, /^>=[\d.]+(?:-[\w.]+)?(?: <[\d.]+-0)?$/, `${name} arm "${arm}" must be ">=first-verified" or ">=first-verified <next-line-0"`)
      if (index < arms.length - 1) {
        assert.ok(arm.includes(' <'), `${name} arm "${arm}" must be capped at the next line's start; only the newest line stays open`)
      }
    })
    assert.ok(
      semver.satisfies(verified, range, { includePrerelease: true }),
      `${name} (${range}) must admit the verified build ${verified}`,
    )
    // The loader's check passes includePrerelease, but npm and pnpm use the default
    // semantics, where a prerelease only matches a comparator on its own tuple. One
    // union arm per verified line is what keeps installs warning-free.
    assert.ok(
      semver.satisfies(verified, range),
      `${name} (${range}) must also admit ${verified} under npm's default semver`,
    )
  }
})

test('the browser-half peers and imports stay declared', () => {
  const peers = pkg.peerDependencies ?? {}
  for (const name of ['@deepseek-ai/dsh-client-ui-settings', '@deepseek-ai/schemastery']) {
    assert.ok(peers[name], `${name} must stay a declared peer`)
  }
})

test('both READMEs state the verified build and its status table', () => {
  const expectations = [
    ['README.md', en, ['## Which DSH versions this works with', 'Verified', 'Not supported']],
    ['README-zh.md', zh, ['## 适配哪些 DSH 版本', '已验证', '不支持']],
  ]
  for (const [file, text, markers] of expectations) {
    assert.ok(text.includes(`\`${verified}\``), `${file} must quote the verified build ${verified}`)
    for (const marker of markers) assert.ok(text.includes(marker), `${file} is missing: ${marker}`)
    assert.ok(text.includes('dsh.verifiedWith'), `${file} must point at the machine-readable field`)
    assert.ok(/\n_Last verified: |\n_最后验证：/.test(text), `${file} must carry the verification date line`)
  }
})

test('the READMEs keep the same structure', () => {
  const headings = (text) => text.split('\n').filter((l) => /^## /.test(l)).length
  assert.equal(headings(en), headings(zh), 'both READMEs must have the same top-level section count')
})
