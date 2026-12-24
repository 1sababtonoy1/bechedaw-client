import type { Condition } from "@/lib/types"

// The same meanings the assistant gives (api/src/modules/assistant/knowledge.js).
export const conditionInfo: Record<
  Condition,
  { label: string; meaning: string }
> = {
  new: { label: "New", meaning: "Never used." },
  "like-new": {
    label: "Like new",
    meaning: "Used very little, with no visible wear.",
  },
  used: { label: "Used", meaning: "Shows normal signs of use." },
  refurbished: {
    label: "Refurbished",
    meaning: "Repaired or restored to working order.",
  },
}
