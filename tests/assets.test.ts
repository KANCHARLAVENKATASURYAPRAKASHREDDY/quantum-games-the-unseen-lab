import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import lines from '../src/lines.json'
it('bundles each voice cue as local playable media', () => {
  const clips = Object.values(lines)
  expect(new Set(clips).size).toBe(clips.length)
  for (const clip of clips) {
    const file = readFileSync('public' + clip)
    expect(file.subarray(0, 3).toString()).toEqual('ID3')
    expect(file.length).toBeGreaterThan(4000)
  }
  for (const basis of ['X', 'Z'])
    for (const sign of ['positive', 'negative'])
      for (const prefix of [
        'The same record again. ',
        'On the new axis, I get ',
        'My apparatus records ',
      ]) {
        expect(Object.keys(lines)).toContain(prefix + sign + ' ' + basis + '.')
      }
})
