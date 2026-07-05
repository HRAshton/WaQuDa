export interface Character {
  guid: number;
  name: string;
  race: number;
  class: number;
  gender: number;
  level: number;
  logout_time: number;
}

export interface ActiveQuestStatus {
  guid: number;
  quest: number;
  status: number;
  timer: number;
  explored: number;
  playercount: number;
  mobcount1: number;
  mobcount2: number;
  mobcount3: number;
  mobcount4: number;
  itemcount1: number;
  itemcount2: number;
  itemcount3: number;
  itemcount4: number;
  itemcount5: number;
  itemcount6: number;
}

export interface CompletedQuestStatus {
  guid: number;
  quest: number;
  active: number;
}

export interface QuestTemplate {
  ID: number;
  LogTitle: string | null;
  QuestDescription: string | null;
  LogDescription: string | null;
  QuestCompletionLog: string | null;
  MinLevel: number;
  QuestLevel: number;
  SuggestedGroupNum: number;
  TimeAllowed: number;
  RewardMoney: number;
  RewardItem1: number;
  RewardItem2: number;
  RewardItem3: number;
  RewardItem4: number;
  RewardChoiceItemID1: number;
  RewardChoiceItemID2: number;
  RewardChoiceItemID3: number;
  RewardChoiceItemID4: number;
  RewardChoiceItemID5: number;
  RewardChoiceItemID6: number;
  AllowableRaces: number;
  RequiredPlayerKills: number;
  RequiredNpcOrGo1: number;
  RequiredNpcOrGo2: number;
  RequiredNpcOrGo3: number;
  RequiredNpcOrGo4: number;
  RequiredNpcOrGoCount1: number;
  RequiredNpcOrGoCount2: number;
  RequiredNpcOrGoCount3: number;
  RequiredNpcOrGoCount4: number;
  RequiredItemId1: number;
  RequiredItemId2: number;
  RequiredItemId3: number;
  RequiredItemId4: number;
  RequiredItemId5: number;
  RequiredItemId6: number;
  RequiredItemCount1: number;
  RequiredItemCount2: number;
  RequiredItemCount3: number;
  RequiredItemCount4: number;
  RequiredItemCount5: number;
  RequiredItemCount6: number;
  ObjectiveText1: string | null;
  ObjectiveText2: string | null;
  ObjectiveText3: string | null;
  ObjectiveText4: string | null;
}

export interface QuestTemplateAddon {
  ID: number;
  PrevQuestID: number;
  NextQuestID: number;
  ExclusiveGroup: number;
  AllowableClasses: number;
  MaxLevel: number;
}

export interface QuestTemplateLocale {
  ID: number;
  locale: string;
  Title: string | null;
  Details: string | null;
  Objectives: string | null;
  EndText: string | null;
  CompletedText: string | null;
  ObjectiveText1: string | null;
  ObjectiveText2: string | null;
  ObjectiveText3: string | null;
  ObjectiveText4: string | null;
}

export type QuestStatusFilter = "all" | "available" | "unavailable" | "inprogress" | "completed";
export type RewardFilter = "all" | "any" | "money" | "item";
export type QuestComputedStatus = Exclude<QuestStatusFilter, "all">;

export interface ObjectiveProgress {
  label: string;
  current: number;
  required: number;
  complete: boolean;
}

export interface DashboardQuest {
  id: number;
  title: string;
  description: string;
  level: number | null;
  status: QuestComputedStatus;
  statusLabel: string;
  unavailableReason: string | null;
  timerSeconds: number;
  rewardMoney: number;
  rewardItems: number[];
  objectives: ObjectiveProgress[];
  template?: QuestTemplate;
}

export interface QuestFilters {
  status: QuestStatusFilter;
  name: string;
  reward: RewardFilter;
  minLevel: string;
  maxLevel: string;
}
