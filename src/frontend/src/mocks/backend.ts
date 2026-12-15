import { Principal } from "@icp-sdk/core/principal";
import type { backendInterface } from "../backend";

const author = Principal.fromText("2vxsx-fae");

export const mockBackend = {
  listSuggestions: async () => [
    {
      id: BigInt(1),
      createdAt: BigInt(1_700_000_000_000_000_000),
      text: "Add CSV export for wallet transactions.",
      author,
      comments: [
        {
          id: BigInt(1),
          suggestionId: BigInt(1),
          createdAt: BigInt(1_700_000_100_000_000_000),
          text: "Seconding this one.",
          author,
        },
      ],
    },
  ],
  getFavorites: async () => [],
  getAllLabels: async () => [],
  listCustomTokens: async () => [],
} satisfies Pick<
  backendInterface,
  "listSuggestions" | "getFavorites" | "getAllLabels" | "listCustomTokens"
>;
