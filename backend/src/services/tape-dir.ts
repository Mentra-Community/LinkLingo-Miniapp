import {mkdir, readdir, readFile, rm, writeFile} from "node:fs/promises"
import {dirname, join} from "node:path"

import type {ObjectListOptions, ObjectStore} from "./tape-store"

/**
 * Tape on a local disk. Used on the Hetzner box so transcripts stay on that
 * machine instead of the Mentra S3 bucket.
 */
export class DirObjectStore implements ObjectStore {
  constructor(private readonly root: string) {}

  async put(key: string, body: string): Promise<void> {
    const path = this.path(key)
    await mkdir(dirname(path), {recursive: true})
    await writeFile(path, body)
  }

  async get(key: string): Promise<string | null> {
    try {
      return await readFile(this.path(key), "utf8")
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null
      throw error
    }
  }

  async list(prefix: string, options: ObjectListOptions = {}): Promise<string[]> {
    const keys: string[] = []
    await this.walk(this.root, "", keys)
    return keys
      .filter((key) => key.startsWith(prefix))
      .filter((key) => !options.startAfter || key > options.startAfter)
      .filter((key) => !options.before || key < options.before)
      .sort()
  }

  async delete(keys: string[]): Promise<void> {
    await Promise.all(keys.map((key) => rm(this.path(key), {force: true})))
  }

  private path(key: string): string {
    if (key.startsWith("/") || key.split("/").includes("..")) throw new Error("refusing tape key")
    return join(this.root, key)
  }

  private async walk(dir: string, prefix: string, out: string[]): Promise<void> {
    let entries
    try {
      entries = await readdir(dir, {withFileTypes: true})
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return
      throw error
    }
    for (const entry of entries) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name
      if (entry.isDirectory()) await this.walk(join(dir, entry.name), rel, out)
      else out.push(rel)
    }
  }
}
