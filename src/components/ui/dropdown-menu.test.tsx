import assert from "node:assert/strict"
import test from "node:test"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { DropdownMenuLabel } from "./dropdown-menu"

test("DropdownMenuLabel renders without an external menu group", () => {
  assert.doesNotThrow(() => {
    renderToStaticMarkup(
      React.createElement(DropdownMenuLabel, null, "Workspaces")
    )
  })
})
