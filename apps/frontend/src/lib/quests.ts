import type {
  ActiveQuestStatus,
  Character,
  CompletedQuestStatus,
  DashboardQuest,
  ObjectiveProgress,
  QuestComputedStatus,
  QuestFilters,
  QuestTemplate,
  QuestTemplateAddon,
  QuestTemplateLocale,
} from "./types";

export function questTitle(
  template: QuestTemplate | undefined,
  questId: number,
  locale?: QuestTemplateLocale,
): string {
  return locale?.Title?.trim() || template?.LogTitle?.trim() || `Quest #${questId}`;
}

export function questDescription(
  template: QuestTemplate | undefined,
  locale?: QuestTemplateLocale,
): string {
  return (
    locale?.Objectives?.trim() ||
    locale?.Details?.trim() ||
    locale?.CompletedText?.trim() ||
    locale?.EndText?.trim() ||
    template?.LogDescription?.trim() ||
    template?.QuestDescription?.trim() ||
    template?.QuestCompletionLog?.trim() ||
    "No quest text is available from the world database."
  );
}

export function buildQuestCatalog(input: {
  character: Character;
  templates: QuestTemplate[];
  addons: QuestTemplateAddon[];
  locales: QuestTemplateLocale[];
  activeStatuses: ActiveQuestStatus[];
  completedStatuses: CompletedQuestStatus[];
}): DashboardQuest[] {
  const addonById = new Map(input.addons.map((addon) => [addon.ID, addon]));
  const localeById = new Map(input.locales.map((locale) => [locale.ID, locale]));
  const activeById = new Map(input.activeStatuses.map((status) => [status.quest, status]));
  const completedIds = new Set(input.completedStatuses.map((status) => status.quest));

  return input.templates
    .flatMap((template): DashboardQuest[] => {
      const addon = addonById.get(template.ID);
      const locale = localeById.get(template.ID);
      const activeStatus = activeById.get(template.ID);
      const completed = completedIds.has(template.ID);
      const eligibility = computeEligibility(input.character, template, addon, completedIds);

      if (!eligibility.classRaceEligible) {
        return [];
      }

      const status = computeStatus({ active: Boolean(activeStatus), completed, available: eligibility.available });

      const quest: DashboardQuest = {
        id: template.ID,
        title: questTitle(template, template.ID, locale),
        description: questDescription(template, locale),
        level: questLevel(template),
        status,
        statusLabel: statusLabel(status),
        unavailableReason: status === "unavailable" ? eligibility.reason : null,
        timerSeconds: activeStatus?.timer || template.TimeAllowed || 0,
        rewardMoney: template.RewardMoney,
        rewardItems: rewardItems(template),
        objectives: activeStatus ? buildObjectiveProgress(activeStatus, template, locale) : [],
        template,
      };

      return [quest];
    })
    .sort((left, right) => {
      const levelDiff = (left.level ?? 0) - (right.level ?? 0);
      return levelDiff || left.title.localeCompare(right.title) || left.id - right.id;
    });
}

export function filterQuests(quests: DashboardQuest[], filters: QuestFilters): DashboardQuest[] {
  const query = filters.name.trim().toLocaleLowerCase();
  const minLevel = parseOptionalNumber(filters.minLevel);
  const maxLevel = parseOptionalNumber(filters.maxLevel);

  return quests.filter((quest) => {
    if (filters.status !== "all" && quest.status !== filters.status) {
      return false;
    }

    if (query && !`${quest.title} ${quest.id}`.toLocaleLowerCase().includes(query)) {
      return false;
    }

    if (filters.reward === "any" && !hasAnyReward(quest)) {
      return false;
    }

    if (filters.reward === "money" && quest.rewardMoney <= 0) {
      return false;
    }

    if (filters.reward === "item" && quest.rewardItems.length === 0) {
      return false;
    }

    if (minLevel !== null && (quest.level ?? 0) < minLevel) {
      return false;
    }

    if (maxLevel !== null && (quest.level ?? 0) > maxLevel) {
      return false;
    }

    return true;
  });
}

export function countByStatus(quests: DashboardQuest[]): Record<QuestComputedStatus, number> {
  return quests.reduce(
    (counts, quest) => {
      counts[quest.status] += 1;
      return counts;
    },
    { available: 0, unavailable: 0, inprogress: 0, completed: 0 },
  );
}

export function buildObjectiveProgress(
  status: ActiveQuestStatus,
  template: QuestTemplate | undefined,
  locale?: QuestTemplateLocale,
): ObjectiveProgress[] {
  if (!template) {
    return [];
  }

  const objectives: ObjectiveProgress[] = [];

  for (const index of [1, 2, 3, 4] as const) {
    const required = template[`RequiredNpcOrGoCount${index}`];
    const target = template[`RequiredNpcOrGo${index}`];
    const current = status[`mobcount${index}`];
    const localizedText = locale?.[`ObjectiveText${index}`]?.trim();

    if (required > 0) {
      objectives.push({
        label: localizedText || template[`ObjectiveText${index}`]?.trim() || `Creature/GameObject ${target}`,
        current,
        required,
        complete: current >= required,
      });
    }
  }

  for (const index of [1, 2, 3, 4, 5, 6] as const) {
    const required = template[`RequiredItemCount${index}`];
    const itemId = template[`RequiredItemId${index}`];
    const current = status[`itemcount${index}`];

    if (required > 0) {
      objectives.push({
        label: `Item ${itemId}`,
        current,
        required,
        complete: current >= required,
      });
    }
  }

  if (template.RequiredPlayerKills > 0) {
    objectives.push({
      label: "Player kills",
      current: status.playercount,
      required: template.RequiredPlayerKills,
      complete: status.playercount >= template.RequiredPlayerKills,
    });
  }

  if (status.explored > 0) {
    objectives.push({
      label: "Explore area",
      current: status.explored,
      required: 1,
      complete: status.explored >= 1,
    });
  }

  return objectives;
}

function computeEligibility(
  character: Character,
  template: QuestTemplate,
  addon: QuestTemplateAddon | undefined,
  completedIds: Set<number>,
): { classRaceEligible: boolean; available: boolean; reason: string } {
  if (!maskAllows(template.AllowableRaces, character.race)) {
    return { classRaceEligible: false, available: false, reason: "Race restricted" };
  }

  if (addon && !maskAllows(addon.AllowableClasses, character.class)) {
    return { classRaceEligible: false, available: false, reason: "Class restricted" };
  }

  const reasons: string[] = [];

  if (template.MinLevel > character.level) {
    reasons.push(`requires level ${template.MinLevel}`);
  }

  if (addon?.MaxLevel && addon.MaxLevel > 0 && character.level > addon.MaxLevel) {
    reasons.push(`above max level ${addon.MaxLevel}`);
  }

  if (addon?.PrevQuestID && addon.PrevQuestID > 0 && !completedIds.has(addon.PrevQuestID)) {
    reasons.push(`requires quest #${addon.PrevQuestID}`);
  }

  return {
    classRaceEligible: true,
    available: reasons.length === 0,
    reason: reasons.join(", ") || "Not currently available",
  };
}

function computeStatus(input: { active: boolean; completed: boolean; available: boolean }): QuestComputedStatus {
  if (input.active) {
    return "inprogress";
  }

  if (input.completed) {
    return "completed";
  }

  return input.available ? "available" : "unavailable";
}

function statusLabel(status: QuestComputedStatus): string {
  const labels: Record<QuestComputedStatus, string> = {
    available: "Available",
    unavailable: "Unavailable",
    inprogress: "In progress",
    completed: "Completed",
  };

  return labels[status];
}

function maskAllows(mask: number, id: number): boolean {
  if (mask === -1 || mask === 0) {
    return true;
  }

  return (mask & (1 << (id - 1))) !== 0;
}

function questLevel(template: QuestTemplate | undefined): number | null {
  if (!template) {
    return null;
  }

  return template.QuestLevel || template.MinLevel || null;
}

function rewardItems(template: QuestTemplate): number[] {
  return [
    template.RewardItem1,
    template.RewardItem2,
    template.RewardItem3,
    template.RewardItem4,
    template.RewardChoiceItemID1,
    template.RewardChoiceItemID2,
    template.RewardChoiceItemID3,
    template.RewardChoiceItemID4,
    template.RewardChoiceItemID5,
    template.RewardChoiceItemID6,
  ].filter((itemId) => itemId > 0);
}

function hasAnyReward(quest: DashboardQuest): boolean {
  return quest.rewardMoney > 0 || quest.rewardItems.length > 0;
}

function parseOptionalNumber(value: string): number | null {
  if (!value.trim()) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}




