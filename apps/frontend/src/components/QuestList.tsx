import { useEffect, useRef, useState } from "react";
import { formatDuration } from "../lib/azerothCore";
import type { DashboardQuest } from "../lib/types";

interface QuestListProps {
  title: string;
  quests: DashboardQuest[];
  emptyMessage: string;
  showProgress?: boolean;
}

const QUEST_RENDER_BATCH = 80;

export function QuestList({ title, quests, emptyMessage, showProgress = false }: QuestListProps) {
  const [visibleCount, setVisibleCount] = useState(QUEST_RENDER_BATCH);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVisibleCount(QUEST_RENDER_BATCH);
  }, [quests]);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || visibleCount >= quests.length) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((current) => Math.min(current + QUEST_RENDER_BATCH, quests.length));
        }
      },
      { rootMargin: "300px 0px" },
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [quests.length, visibleCount]);

  const visibleQuests = quests.slice(0, visibleCount);

  return (
    <section className="quest-section">
      <div className="section-heading">
        <h2>{title}</h2>
        <span>{quests.length}</span>
      </div>

      {quests.length === 0 ? (
        <p className="muted">{emptyMessage}</p>
      ) : (
        <div className="quest-list">
          {visibleQuests.map((quest) => (
            <article className="quest-card" key={quest.id}>
              <div className="quest-card-header">
                <div>
                  <div className="quest-title-line">
                    <h3>{quest.title}</h3>
                    <span className={`status-badge ${quest.status}`}>{quest.statusLabel}</span>
                  </div>
                  <p>
                    #{quest.id}
                    {quest.level ? ` / Level ${quest.level}` : ""}
                  </p>
                </div>
                {quest.timerSeconds > 0 ? <span className="timer">{formatDuration(quest.timerSeconds)}</span> : null}
              </div>

              <p className="quest-description">{quest.description}</p>

              <div className="quest-meta-row">
                {quest.unavailableReason ? <span>{quest.unavailableReason}</span> : null}
                {quest.rewardMoney > 0 ? <span>Money reward: {quest.rewardMoney}</span> : null}
                {quest.rewardItems.length > 0 ? <span>Item rewards: {quest.rewardItems.length}</span> : null}
              </div>

              {showProgress && quest.status === "inprogress" ? <ObjectiveList quest={quest} /> : null}
            </article>
          ))}
          {visibleCount < quests.length ? (
            <div className="quest-list-sentinel" ref={sentinelRef}>
              Loading more quests...
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

function ObjectiveList({ quest }: { quest: DashboardQuest }) {
  if (quest.objectives.length === 0) {
    return <p className="muted compact">No tracked objectives found.</p>;
  }

  return (
    <div className="objectives">
      {quest.objectives.map((objective) => (
        <div className="objective" key={`${quest.id}-${objective.label}`}>
          <div className="objective-copy">
            <span>{objective.label}</span>
            <strong>
              {objective.current}/{objective.required}
            </strong>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div
              className={objective.complete ? "progress-fill complete" : "progress-fill"}
              style={{
                width: `${Math.min(100, (objective.current / objective.required) * 100)}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
