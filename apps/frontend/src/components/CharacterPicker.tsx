import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { formatClass, formatLogoutTime, formatRace } from "../lib/azerothCore";
import type { Character } from "../lib/types";

const characterPageSize = 25;

interface CharacterPickerProps {
  characters: Character[];
  selectedGuid: number | null;
}

export function CharacterPicker({ characters, selectedGuid }: CharacterPickerProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const filteredCharacters = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    if (!query) {
      return characters;
    }

    return characters.filter((character) => {
      const text = `${character.name} ${character.guid} ${formatRace(character.race)} ${formatClass(character.class)}`;
      return text.toLocaleLowerCase().includes(query);
    });
  }, [characters, search]);
  const pageCount = Math.max(1, Math.ceil(filteredCharacters.length / characterPageSize));
  const normalizedPage = Math.min(page, pageCount - 1);
  const visibleCharacters = filteredCharacters.slice(
    normalizedPage * characterPageSize,
    normalizedPage * characterPageSize + characterPageSize,
  );

  return (
    <aside className="character-panel" aria-label="Characters">
      <div className="panel-heading">
        <p className="eyebrow">Characters</p>
        <h2>Select a character</h2>
      </div>

      <label className="sidebar-search">
        <span>Search</span>
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
          placeholder="Name, GUID, race, class"
        />
      </label>

      <div className="character-list">
        {visibleCharacters.map((character) => {
          const selected = character.guid === selectedGuid;

          return (
            <button
              className={selected ? "character-option selected" : "character-option"}
              key={character.guid}
              onClick={() => navigate(`/characters/${character.guid}`)}
              type="button"
            >
              <span className="character-name">{character.name}</span>
              <span className="character-meta">
                Level {character.level} {formatRace(character.race)} {formatClass(character.class)}
              </span>
              <span className="character-last-seen">Last logout {formatLogoutTime(character.logout_time)}</span>
            </button>
          );
        })}
      </div>

      <div className="sidebar-pagination">
        <button type="button" disabled={normalizedPage === 0} onClick={() => setPage(normalizedPage - 1)}>
          Previous
        </button>
        <span>
          {filteredCharacters.length === 0 ? 0 : normalizedPage + 1}/{pageCount} ({filteredCharacters.length})
        </span>
        <button
          type="button"
          disabled={normalizedPage >= pageCount - 1}
          onClick={() => setPage(normalizedPage + 1)}
        >
          Next
        </button>
      </div>
    </aside>
  );
}
