import { expect, test } from "bun:test"
import { convertCircuitJsonToKiCadPcb, convertKiCadPcbToCircuitJson } from "lib"

test("export a circular SMD pad with its diameter and footprint offset", () => {
  const board = convertCircuitJsonToKiCadPcb([
    {
      type: "pcb_component",
      pcb_component_id: "component1",
      source_component_id: "source1",
      center: { x: 10, y: 20 },
      width: 3,
      height: 3,
      rotation: 0,
      layer: "bottom",
    },
    {
      type: "pcb_smtpad",
      pcb_component_id: "component1",
      pcb_smtpad_id: "pad1",
      x: 11,
      y: 18,
      radius: 0.4,
      layer: "bottom",
      shape: "circle",
      port_hints: ["1"],
    },
  ])

  expect(board.footprints[0].pads).toMatchObject([
    {
      number: "1",
      type: "smd",
      shape: "circle",
      at: [1, 2],
      size: [0.8, 0.8],
      layers: ["B.Cu"],
    },
  ])
})

test("import a circular KiCad pad as copper with the correct radius", () => {
  const board = convertCircuitJsonToKiCadPcb([])
  board.footprints.push({
    footprint: "TestPoint",
    uuid: "c674bcfd-651f-406b-b331-fcfb3fa13021",
    at: { x: 10, y: 20 },
    layer: "F.Cu",
    pads: [
      {
        number: "1",
        type: "smd",
        shape: "circle",
        at: [1, 2],
        size: [0.8, 0.8],
        layers: ["F.Cu", "F.Mask", "F.Paste"],
      },
    ],
  })

  expect(convertKiCadPcbToCircuitJson(board)).toMatchObject([
    {
      type: "pcb_smtpad",
      shape: "circle",
      x: 11,
      y: -22,
      radius: 0.4,
      layer: "top",
      port_hints: ["1"],
    },
  ])
})
