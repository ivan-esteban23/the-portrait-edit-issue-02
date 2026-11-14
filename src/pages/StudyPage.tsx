import { StarterStudyTrail } from "@/components/StarterStudyTrail";
import { FocusedPrompt } from "@/components/FocusedPrompt";
import { ShareStudyDialog } from "@/components/ShareStudyDialog";
import { IconText } from "@/components/ui/IconText";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { assetUrl, currentIssue, prompts, readerPath } from "@/content";
import { Study } from "@/components/Study";
import { useEffect, useMemo, useState } from "react";
import { NotFoundPage } from "./NotFoundPage";
import { usePageMeta, truncateMetaDescription } from "@/hooks/usePageMeta";
import { modalOpen } from "@/lib/utils";
import { readArchiveContext } from "@/lib/archiveNavigation";

export function StudyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const archiveContext = useMemo(
    () => readArchiveContext(location.state?.archiveContext),
    [location.state],
  );
  const studyState = useMemo(
    () => (archiveContext ? { archiveContext } : undefined),
    [archiveContext],
  );
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);
  const prompt = prompts.find((p) => p.id === id);
  const promptIndex = prompts.findIndex((p) => p.id === id);
  const previousPrompt = promptIndex > 0 ? prompts[promptIndex - 1] : undefined;
  const nextPrompt = promptIndex >= 0 ? prompts[promptIndex + 1] : undefined;
  useEffect(() => {
    if (!prompt) return;
    const handleStudyNavigation = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      // An open image inspector or dialog owns the arrow keys.
      if (modalOpen()) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest("input, textarea, select, [contenteditable='true']"))
      )
        return;
      if (new URLSearchParams(location.search).get("reading") === "1") return;
      if (event.key === "ArrowLeft" && previousPrompt) {
        event.preventDefault();
        navigate(`/prompts/${previousPrompt.id}`, { state: studyState });
      } else if (event.key === "ArrowRight" && nextPrompt) {
        event.preventDefault();
        navigate(`/prompts/${nextPrompt.id}`, { state: studyState });
      }
    };
    window.addEventListener("keydown", handleStudyNavigation);
    return () => window.removeEventListener("keydown", handleStudyNavigation);
  }, [
    navigate,
    nextPrompt,
    previousPrompt,
    prompt,
    studyState,
    location.search,
  ]);
  usePageMeta({
    title: prompt
      ? `Study #${prompt.studyNumber}: ${prompt.title} | The Portrait Edit`
      : "Page not found | The Portrait Edit",
    description: prompt ? truncateMetaDescription(prompt.prompt) : undefined,
    image: assetUrl(
      prompt ? `social/studies/${prompt.id}.jpg` : currentIssue.cover,
    ),
    path: prompt ? `/prompts/${prompt.id}` : undefined,
  });
  const [shareOpen, setShareOpen] = useState(false);
  const params = new URLSearchParams(location.search);
  const from = prompts.find((p) => p.id === params.get("from") && p.id !== id);
  const section = params.get("section");
  useEffect(() => {
    if (section !== "connections" || !prompt) return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(`connections-${prompt.id}`);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [id, section, prompt]);
  if (!prompt) return <NotFoundPage />;
  if (params.get("reading") === "1")
    return <FocusedPrompt key={prompt.id} prompt={prompt} />;
  const readingParams = new URLSearchParams(location.search);
  readingParams.set("reading", "1");
  return (
    <section className="standalone-study">
      <div className="study-links">
        <Link
          to={`${location.pathname}?${readingParams}`}
          state={location.state}
        >
          <IconText>Focused reading ↗</IconText>
        </Link>
        <button onClick={() => setShareOpen(true)}>
          <IconText>Preview sharing card ↗</IconText>
        </button>
        {shareOpen && (
          <ShareStudyDialog
            prompt={prompt}
            onClose={() => setShareOpen(false)}
          />
        )}
        <Link
          to={{ pathname: "/prompts", search: archiveContext?.search ?? "" }}
          state={archiveContext ? { archiveReturn: archiveContext } : undefined}
        >
          <IconText>← Prompt archive</IconText>
        </Link>
        <Link to={readerPath(prompt.issueSlug, prompt.page)}>
          <IconText>Read in the issue ↗</IconText>
        </Link>
      </div>
      <StarterStudyTrail prompt={prompt} step={params.get("tour")} />
      {from && (
        <aside className="connection-arrival" aria-label="Visual thread">
          <div>
            <p className="eyebrow">Following a visual thread</p>
            <p>
              From <strong>{from.title}</strong>
            </p>
          </div>
          <Link
            to={`/prompts/${from.id}?section=connections`}
            state={studyState}
          >
            ← Back to the starting study
          </Link>
        </aside>
      )}
      <Study
        key={prompt.id}
        prompt={prompt}
        navigation={
          <nav className="study-quick-nav" aria-label="Study shortcuts">
            {previousPrompt ? (
              <Link
                to={`/prompts/${previousPrompt.id}`}
                state={studyState}
                aria-label={`Previous: ${previousPrompt.title}`}
              >
                <IconText>← Previous</IconText>
              </Link>
            ) : (
              <span />
            )}
            <span className="study-position">
              Study {promptIndex + 1} of {prompts.length}
            </span>
            {nextPrompt ? (
              <Link
                to={`/prompts/${nextPrompt.id}`}
                state={studyState}
                aria-label={`Next: ${nextPrompt.title}`}
              >
                <IconText>Next →</IconText>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        }
      >
        <aside className="parameters">
          <h2>Study record</h2>
          <dl>
            <div>
              <dt>Model</dt>
              <dd>{prompt.model ?? "Not recorded"}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{prompt.date ?? "Not recorded"}</dd>
            </div>
            <div>
              <dt>Parameters</dt>
              <dd>
                {Object.keys(prompt.parameters).length
                  ? Object.entries(prompt.parameters)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(" · ")
                  : "Not recorded"}
              </dd>
            </div>
            <div>
              <dt>Style tags</dt>
              <dd>{prompt.tags.join(" · ")}</dd>
            </div>
          </dl>
          <p>
            Review flags describe the published record; they do not establish
            rights or publication clearance.
          </p>
        </aside>
      </Study>
      <nav className="study-sequence-nav" aria-label="Study navigation">
        {previousPrompt ? (
          <Link
            to={`/prompts/${previousPrompt.id}`}
            state={studyState}
            rel="prev"
          >
            <span>
              <IconText>← Previous study</IconText>
            </span>
            <strong>
              #{String(previousPrompt.studyNumber).padStart(3, "0")} ·{" "}
              {previousPrompt.title}
            </strong>
            <kbd>
              <IconText>←</IconText>
            </kbd>
          </Link>
        ) : (
          <span />
        )}
        {nextPrompt ? (
          <Link to={`/prompts/${nextPrompt.id}`} state={studyState} rel="next">
            <span>
              <IconText>Next study →</IconText>
            </span>
            <strong>
              #{String(nextPrompt.studyNumber).padStart(3, "0")} ·{" "}
              {nextPrompt.title}
            </strong>
            <kbd>
              <IconText>→</IconText>
            </kbd>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </section>
  );
}
