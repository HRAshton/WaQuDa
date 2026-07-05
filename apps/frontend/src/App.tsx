import { useQuery } from "@apollo/client";
import { useState } from "react";
import { Navigate, Route, Routes, useParams } from "react-router";
import { CharacterPicker } from "./components/CharacterPicker";
import { EmptyState } from "./components/EmptyState";
import { ErrorPanel } from "./components/ErrorPanel";
import { Loading } from "./components/Loading";
import { QuestList } from "./components/QuestList";
import {
  CHARACTERS_QUERY,
  QUEST_CATALOG_QUERY,
  activeQuestsQuery,
  completedQuestsQuery,
  questLocaleQuery,
} from "./graphql/queries";
import { formatClass, formatLogoutTime, formatRace } from "./lib/azerothCore";
import { buildQuestCatalog, countByStatus, filterQuests } from "./lib/quests";
import type {
  ActiveQuestStatus,
  Character,
  CompletedQuestStatus,
  QuestFilters,
  QuestTemplate,
  QuestTemplateAddon,
  QuestTemplateLocale,
  RewardFilter,
  QuestStatusFilter,
} from "./lib/types";

const localeOptions = ["enUS", "deDE", "esES", "esMX", "frFR", "koKR", "ruRU", "zhCN", "zhTW"];

interface CharactersResult {
  characters: Character[];
}

interface ActiveQuestResult {
  character_queststatus: ActiveQuestStatus[];
}

interface CompletedQuestResult {
  character_queststatus_rewarded: CompletedQuestStatus[];
}

interface QuestCatalogResult {
  quest_template: QuestTemplate[];
  quest_template_addon: QuestTemplateAddon[];
}

interface QuestLocaleResult {
  quest_template_locale: QuestTemplateLocale[];
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<CharacterRedirect />} />
      <Route path="/characters/:characterGuid" element={<QuestDashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function CharacterRedirect() {
  const { data, loading, error, refetch } = useQuery<CharactersResult>(CHARACTERS_QUERY);

  if (loading) {
    return <PageShell main={<Loading />} />;
  }

  if (error) {
    return <PageShell main={<ErrorPanel message={error.message} onRetry={() => void refetch()} />} />;
  }

  const firstCharacter = data?.characters[0];

  if (!firstCharacter) {
    return <PageShell main={<EmptyState title="No characters found" message="The characters database returned no rows." />} />;
  }

  return <Navigate to={`/characters/${firstCharacter.guid}`} replace />;
}

function QuestDashboard() {
  const params = useParams();
  const selectedGuid = Number(params.characterGuid);
  const validGuid = Number.isInteger(selectedGuid) && selectedGuid > 0;
  const [locale, setLocale] = useState("enUS");
  const [filters, setFilters] = useState<QuestFilters>({
    status: "all",
    name: "",
    reward: "all",
    minLevel: "",
    maxLevel: "",
  });

  const charactersQuery = useQuery<CharactersResult>(CHARACTERS_QUERY);
  const activeQuery = useQuery<ActiveQuestResult>(activeQuestsQuery(selectedGuid), { skip: !validGuid });
  const completedQuery = useQuery<CompletedQuestResult>(completedQuestsQuery(selectedGuid), { skip: !validGuid });
  const questCatalogQuery = useQuery<QuestCatalogResult>(QUEST_CATALOG_QUERY, { skip: !validGuid });
  const localeQuery = useQuery<QuestLocaleResult>(questLocaleQuery(locale), { skip: !validGuid });

  const characters = charactersQuery.data?.characters ?? [];
  const selectedCharacter = characters.find((character) => character.guid === selectedGuid);
  const selectedGuidOrNull = validGuid ? selectedGuid : null;

  if (charactersQuery.loading) {
    return <PageShell main={<Loading />} />;
  }

  if (charactersQuery.error) {
    return <PageShell main={<ErrorPanel message={charactersQuery.error.message} onRetry={() => void charactersQuery.refetch()} />} />;
  }

  const sidebar = <CharacterPicker characters={characters} selectedGuid={selectedGuidOrNull} />;

  if (characters.length === 0) {
    return <PageShell sidebar={sidebar} main={<EmptyState title="No characters found" message="The characters database returned no rows." />} />;
  }

  if (!validGuid || !selectedCharacter) {
    return <PageShell sidebar={sidebar} main={<EmptyState title="Character not found" message="Pick a character from the list to load a quest dashboard." />} />;
  }

  const questError = activeQuery.error ?? completedQuery.error ?? questCatalogQuery.error ?? localeQuery.error;
  const questLoading = activeQuery.loading || completedQuery.loading || questCatalogQuery.loading || localeQuery.loading;

  if (questError) {
    return (
      <PageShell
        sidebar={sidebar}
        main={<ErrorPanel message={questError.message} onRetry={() => {
          void activeQuery.refetch();
          void completedQuery.refetch();
          void questCatalogQuery.refetch();
          void localeQuery.refetch();
        }} />}
      />
    );
  }

  if (questLoading) {
    return <PageShell sidebar={sidebar} main={<Loading />} />;
  }

  const allQuests = buildQuestCatalog({
    character: selectedCharacter,
    templates: questCatalogQuery.data?.quest_template ?? [],
    addons: questCatalogQuery.data?.quest_template_addon ?? [],
    locales: localeQuery.data?.quest_template_locale ?? [],
    activeStatuses: activeQuery.data?.character_queststatus ?? [],
    completedStatuses: completedQuery.data?.character_queststatus_rewarded ?? [],
  });
  const visibleQuests = filterQuests(allQuests, filters);
  const statusCounts = countByStatus(allQuests);
  const activeCount = activeQuery.data?.character_queststatus.length ?? 0;
  const completedCount = completedQuery.data?.character_queststatus_rewarded.length ?? 0;

  return (
    <PageShell
      sidebar={sidebar}
      main={
        <main className="dashboard">
          <section className="character-summary">
            <div>
              <p className="eyebrow">Quest dashboard</p>
              <h1>{selectedCharacter.name}</h1>
              <p>Level {selectedCharacter.level} {formatRace(selectedCharacter.race)} {formatClass(selectedCharacter.class)}</p>
            </div>
            <dl>
              <div>
                <dt>Last logout</dt>
                <dd>{formatLogoutTime(selectedCharacter.logout_time)}</dd>
              </div>
              <div>
                <dt>GUID</dt>
                <dd>{selectedCharacter.guid}</dd>
              </div>
            </dl>
          </section>

          <section className="stats-grid" aria-label="Quest statistics">
            <Stat label="Available" value={statusCounts.available} />
            <Stat label="Unavailable" value={statusCounts.unavailable} />
            <Stat label="In progress" value={activeCount} />
            <Stat label="Completed" value={completedCount} />
          </section>

          <QuestControls filters={filters} locale={locale} visibleCount={visibleQuests.length} totalCount={allQuests.length} onFiltersChange={setFilters} onLocaleChange={setLocale} />

          <QuestList title="Quest catalog" quests={visibleQuests} emptyMessage="No quests match the current filters." showProgress />
        </main>
      }
    />
  );
}

function QuestControls({
  filters,
  locale,
  visibleCount,
  totalCount,
  onFiltersChange,
  onLocaleChange,
}: {
  filters: QuestFilters;
  locale: string;
  visibleCount: number;
  totalCount: number;
  onFiltersChange: (filters: QuestFilters) => void;
  onLocaleChange: (locale: string) => void;
}) {
  return (
    <section className="filters-panel" aria-label="Quest filters">
      <div className="filter-row">
        <label>
          <span>Name</span>
          <input value={filters.name} onChange={(event) => onFiltersChange({ ...filters, name: event.target.value })} placeholder="Quest name or ID" />
        </label>
        <label>
          <span>Status</span>
          <select value={filters.status} onChange={(event) => onFiltersChange({ ...filters, status: event.target.value as QuestStatusFilter })}>
            <option value="all">All statuses</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
            <option value="inprogress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
        <label>
          <span>Rewards</span>
          <select value={filters.reward} onChange={(event) => onFiltersChange({ ...filters, reward: event.target.value as RewardFilter })}>
            <option value="all">Any reward state</option>
            <option value="any">Has rewards</option>
            <option value="money">Money</option>
            <option value="item">Items</option>
          </select>
        </label>
        <label>
          <span>Locale</span>
          <select value={locale} onChange={(event) => onLocaleChange(event.target.value)}>
            {localeOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="filter-row compact-row">
        <label>
          <span>Min level</span>
          <input inputMode="numeric" value={filters.minLevel} onChange={(event) => onFiltersChange({ ...filters, minLevel: event.target.value })} />
        </label>
        <label>
          <span>Max level</span>
          <input inputMode="numeric" value={filters.maxLevel} onChange={(event) => onFiltersChange({ ...filters, maxLevel: event.target.value })} />
        </label>
        <div className="pagination-controls" aria-label="Quest totals">
          <span>Showing {visibleCount} of {totalCount} quests</span>
        </div>
      </div>
    </section>
  );
}

function PageShell({ sidebar, main }: { sidebar?: React.ReactNode; main: React.ReactNode }) {
  return (
    <div className="app-shell">
      {sidebar}
      <div className="content-panel">{main}</div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}


