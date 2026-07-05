import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BrowserRouter } from "react-router";
import type { DocumentNode } from "graphql";
import { App } from "./App";
import { CHARACTERS_QUERY } from "./graphql/queries";

const { mockUseQuery } = vi.hoisted(() => ({
  mockUseQuery: vi.fn(),
}));

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();

  return {
    ...actual,
    useQuery: mockUseQuery,
  };
});

const characters = [
  { guid: 1, name: "Aelwyn", race: 1, class: 2, gender: 0, level: 80, logout_time: 1_700_000_000 },
  { guid: 2, name: "Brakka", race: 2, class: 1, gender: 0, level: 42, logout_time: 1_700_100_000 },
];

const questTemplate = {
  ID: 100,
  LogTitle: "Defend the Crossroads",
  QuestDescription: "Help.",
  LogDescription: "Help.",
  QuestCompletionLog: null,
  MinLevel: 10,
  QuestLevel: 12,
  SuggestedGroupNum: 0,
  TimeAllowed: 0,
  RewardMoney: 0,
  RewardItem1: 0,
  RewardItem2: 0,
  RewardItem3: 0,
  RewardItem4: 0,
  RewardChoiceItemID1: 0,
  RewardChoiceItemID2: 0,
  RewardChoiceItemID3: 0,
  RewardChoiceItemID4: 0,
  RewardChoiceItemID5: 0,
  RewardChoiceItemID6: 0,
  AllowableRaces: -1,
  RequiredPlayerKills: 0,
  RequiredNpcOrGo1: 0,
  RequiredNpcOrGo2: 0,
  RequiredNpcOrGo3: 0,
  RequiredNpcOrGo4: 0,
  RequiredNpcOrGoCount1: 0,
  RequiredNpcOrGoCount2: 0,
  RequiredNpcOrGoCount3: 0,
  RequiredNpcOrGoCount4: 0,
  RequiredItemId1: 0,
  RequiredItemId2: 0,
  RequiredItemId3: 0,
  RequiredItemId4: 0,
  RequiredItemId5: 0,
  RequiredItemId6: 0,
  RequiredItemCount1: 0,
  RequiredItemCount2: 0,
  RequiredItemCount3: 0,
  RequiredItemCount4: 0,
  RequiredItemCount5: 0,
  RequiredItemCount6: 0,
  ObjectiveText1: null,
  ObjectiveText2: null,
  ObjectiveText3: null,
  ObjectiveText4: null,
};

describe("App routing", () => {
  beforeEach(() => {
    mockUseQuery.mockImplementation((query: DocumentNode) => {
      if (query === CHARACTERS_QUERY) return queryResult({ characters });

      const operationName = query.definitions[0]?.kind === "OperationDefinition"
        ? query.definitions[0].name?.value
        : undefined;

      if (operationName === "CharacterActiveQuests") return queryResult({ character_queststatus: [] });
      if (operationName === "CharacterCompletedQuests") return queryResult({ character_queststatus_rewarded: [] });
      if (operationName === "QuestCatalog") {
        return queryResult({ quest_template: [questTemplate], quest_template_addon: [] });
      }
      if (operationName === "QuestLocale") {
        return queryResult({ quest_template_locale: [] });
      }

      return queryResult({});
    });
  });

  afterEach(() => {
    cleanup();
    mockUseQuery.mockReset();
  });

  it("loads the character from the route path", () => {
    renderApp("/characters/1");

    expect(screen.getByRole("heading", { name: "Aelwyn" })).not.toBeNull();
    expect(screen.getAllByText(/Level 80 Human Paladin/)).toHaveLength(2);
  });

  it("updates the path when a character is selected", async () => {
    renderApp("/characters/1");

    fireEvent.click(screen.getByRole("button", { name: /Brakka/ }));

    await waitFor(() => {
      expect(window.location.pathname).toBe("/characters/2");
    });
  });

  it("redirects the root route to the first character", async () => {
    renderApp("/");

    await waitFor(() => {
      expect(window.location.pathname).toBe("/characters/1");
    });
  });
});

function renderApp(initialPath: string) {
  window.history.pushState({}, "", initialPath);

  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  );
}

function queryResult<TData>(data: TData) {
  return { data, loading: false, error: undefined, refetch: vi.fn() };
}
