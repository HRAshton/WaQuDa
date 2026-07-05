import { describe, expect, it } from "vitest";
import { buildObjectiveProgress, buildQuestCatalog, filterQuests } from "./quests";
import type { ActiveQuestStatus, Character, QuestTemplate } from "./types";

const character: Character = {
  guid: 1,
  name: "Aelwyn",
  race: 1,
  class: 2,
  gender: 0,
  level: 80,
  logout_time: 1_700_000_000,
};

const activeStatus: ActiveQuestStatus = {
  guid: 1,
  quest: 100,
  status: 1,
  timer: 0,
  explored: 0,
  playercount: 0,
  mobcount1: 2,
  mobcount2: 0,
  mobcount3: 0,
  mobcount4: 0,
  itemcount1: 1,
  itemcount2: 0,
  itemcount3: 0,
  itemcount4: 0,
  itemcount5: 0,
  itemcount6: 0,
};

const template: QuestTemplate = {
  ID: 100,
  LogTitle: "Defend the Crossroads",
  QuestDescription: "Help the defenders.",
  LogDescription: "Defend the Crossroads.",
  QuestCompletionLog: null,
  MinLevel: 10,
  QuestLevel: 12,
  SuggestedGroupNum: 0,
  TimeAllowed: 1200,
  RewardMoney: 50,
  RewardItem1: 0,
  RewardItem2: 0,
  RewardItem3: 0,
  RewardItem4: 0,
  RewardChoiceItemID1: 300,
  RewardChoiceItemID2: 0,
  RewardChoiceItemID3: 0,
  RewardChoiceItemID4: 0,
  RewardChoiceItemID5: 0,
  RewardChoiceItemID6: 0,
  AllowableRaces: -1,
  RequiredPlayerKills: 0,
  RequiredNpcOrGo1: 101,
  RequiredNpcOrGo2: 0,
  RequiredNpcOrGo3: 0,
  RequiredNpcOrGo4: 0,
  RequiredNpcOrGoCount1: 4,
  RequiredNpcOrGoCount2: 0,
  RequiredNpcOrGoCount3: 0,
  RequiredNpcOrGoCount4: 0,
  RequiredItemId1: 200,
  RequiredItemId2: 0,
  RequiredItemId3: 0,
  RequiredItemId4: 0,
  RequiredItemId5: 0,
  RequiredItemId6: 0,
  RequiredItemCount1: 2,
  RequiredItemCount2: 0,
  RequiredItemCount3: 0,
  RequiredItemCount4: 0,
  RequiredItemCount5: 0,
  RequiredItemCount6: 0,
  ObjectiveText1: "Invaders slain",
  ObjectiveText2: null,
  ObjectiveText3: null,
  ObjectiveText4: null,
};

describe("quest helpers", () => {
  it("builds an in-progress quest from status and metadata", () => {
    const [quest] = buildQuestCatalog({
      character,
      templates: [template],
      addons: [],
      locales: [],
      activeStatuses: [activeStatus],
      completedStatuses: [],
    });

    expect(quest).toMatchObject({
      id: 100,
      title: "Defend the Crossroads",
      level: 12,
      status: "inprogress",
      timerSeconds: 1200,
      rewardMoney: 50,
      rewardItems: [300],
    });
  });

  it("uses localized title and text when available", () => {
    const [quest] = buildQuestCatalog({
      character,
      templates: [template],
      addons: [],
      locales: [{
        ID: 100,
        locale: "deDE",
        Title: "Verteidigt das Wegekreuz",
        Details: "Lokalisierte Details",
        Objectives: "Lokalisierte Ziele",
        EndText: null,
        CompletedText: null,
        ObjectiveText1: "Eindringlinge besiegt",
        ObjectiveText2: null,
        ObjectiveText3: null,
        ObjectiveText4: null,
      }],
      activeStatuses: [],
      completedStatuses: [],
    });

    expect(quest.title).toBe("Verteidigt das Wegekreuz");
    expect(quest.description).toBe("Lokalisierte Ziele");
  });

  it("builds objective progress from mob and item counters", () => {
    const objectives = buildObjectiveProgress(activeStatus, template);

    expect(objectives).toEqual([
      { label: "Invaders slain", current: 2, required: 4, complete: false },
      { label: "Item 200", current: 1, required: 2, complete: false },
    ]);
  });

  it("filters by status, name, reward, and level", () => {
    const quests = buildQuestCatalog({
      character,
      templates: [template],
      addons: [],
      locales: [],
      activeStatuses: [],
      completedStatuses: [],
    });

    expect(
      filterQuests(quests, {
        status: "available",
        name: "crossroads",
        reward: "item",
        minLevel: "10",
        maxLevel: "20",
      }),
    ).toHaveLength(1);
  });
});
