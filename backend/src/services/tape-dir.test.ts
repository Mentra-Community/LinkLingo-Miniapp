import {mkdtemp, rm} from "node:fs/promises"
import {tmpdir} from "node:os"
import {join} from "node:path"

import {afterEach, describe, expect, test} from "bun:test"

import {DirObjectStore} from "./tape-dir"
import {ObjectTape} from "./tape-store"

let root: string

afterEach(async () => {
  if (root) await rm(root, {recursive: true, force: true})
})

describe("DirObjectStore", () => {
  test("keeps a transcript on disk and reads it back through the tape", async () => {
    root = await mkdtemp(join(tmpdir(), "linklingo-tape-"))
    const tape = new ObjectTape(new DirObjectStore(root), 24 * 3_600_000)
    const now = Date.now()
    await tape.put("transcript", {id: "row-1", at: now, user: "2cf38aa8"})
    const loaded = await tape.load("transcript", now)
    expect(loaded).toEqual([{id: "row-1", at: now, user: "2cf38aa8"}])
  })
})
