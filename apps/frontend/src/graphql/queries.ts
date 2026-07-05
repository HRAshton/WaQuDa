import { gql } from "@apollo/client";

export const CHARACTERS_QUERY = gql`
  query Characters {
    characters(limit: 5000, order_by: { name: asc }) {
      guid
      name
      race
      class
      gender
      level
      logout_time
    }
  }
`;

const questFields = `
  ID
  LogTitle
  QuestDescription
  LogDescription
  QuestCompletionLog
  MinLevel
  QuestLevel
  SuggestedGroupNum
  TimeAllowed
  RewardMoney
  RewardItem1
  RewardItem2
  RewardItem3
  RewardItem4
  RewardChoiceItemID1
  RewardChoiceItemID2
  RewardChoiceItemID3
  RewardChoiceItemID4
  RewardChoiceItemID5
  RewardChoiceItemID6
  AllowableRaces
  RequiredPlayerKills
  RequiredNpcOrGo1
  RequiredNpcOrGo2
  RequiredNpcOrGo3
  RequiredNpcOrGo4
  RequiredNpcOrGoCount1
  RequiredNpcOrGoCount2
  RequiredNpcOrGoCount3
  RequiredNpcOrGoCount4
  RequiredItemId1
  RequiredItemId2
  RequiredItemId3
  RequiredItemId4
  RequiredItemId5
  RequiredItemId6
  RequiredItemCount1
  RequiredItemCount2
  RequiredItemCount3
  RequiredItemCount4
  RequiredItemCount5
  RequiredItemCount6
  ObjectiveText1
  ObjectiveText2
  ObjectiveText3
  ObjectiveText4
`;

export function activeQuestsQuery(guid: number) {
  return gql`
    query CharacterActiveQuests {
      character_queststatus(
        limit: 5000
        where: { guid: { _eq: ${guid} } }
        order_by: { quest: asc }
      ) {
        guid
        quest
        status
        timer
        explored
        playercount
        mobcount1
        mobcount2
        mobcount3
        mobcount4
        itemcount1
        itemcount2
        itemcount3
        itemcount4
        itemcount5
        itemcount6
      }
    }
  `;
}

export function completedQuestsQuery(guid: number) {
  return gql`
    query CharacterCompletedQuests {
      character_queststatus_rewarded(
        limit: 50000
        where: { guid: { _eq: ${guid} } }
        order_by: { quest: asc }
      ) {
        guid
        quest
        active
      }
    }
  `;
}

export const QUEST_CATALOG_QUERY = gql`
  query QuestCatalog {
    quest_template(limit: 50000, order_by: { ID: asc }) {
      ${questFields}
    }
    quest_template_addon(limit: 50000, order_by: { ID: asc }) {
      ID
      PrevQuestID
      NextQuestID
      ExclusiveGroup
      AllowableClasses
      MaxLevel
    }
  }
`;

export function questLocaleQuery(locale: string) {
  const safeLocale = JSON.stringify(locale);

  return gql`
    query QuestLocale {
      quest_template_locale(
        limit: 50000
        where: { locale: { _eq: ${safeLocale} } }
        order_by: { ID: asc }
      ) {
        ID
        locale
        Title
        Details
        Objectives
        EndText
        CompletedText
        ObjectiveText1
        ObjectiveText2
        ObjectiveText3
        ObjectiveText4
      }
    }
  `;
}
