import {describe, expect, test} from "bun:test"

import {linkLingoAllowed} from "./owner"

describe("linkLingoAllowed", () => {
  test("allows Lorenzo's known sign-ins", () => {
    expect(linkLingoAllowed("loriamistadi75@gmail.com")).toBe(true)
    expect(linkLingoAllowed("mu_01M2JJVEVTR0DJJD5Z6AN3GTM2")).toBe(true)
    expect(linkLingoAllowed("mu_01M39K8SBXZ038VZCEXS5WYS3D")).toBe(true)
  })

  test("refuses every other account, including a missing one", () => {
    expect(linkLingoAllowed("evapierro76@gmail.com")).toBe(false)
    expect(linkLingoAllowed("someone-else")).toBe(false)
    expect(linkLingoAllowed("")).toBe(false)
    expect(linkLingoAllowed(undefined)).toBe(false)
  })
})
