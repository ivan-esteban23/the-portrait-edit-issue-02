import { Link, useParams } from "react-router-dom";
import { prompts } from "@/content";
import { starterPath } from "@/content/starterPath";
import { responsiveImageProps } from "@/lib/responsiveImages";
import { assetUrl } from "@/lib/assetUrl";
import { useBookmarks } from "@/hooks/useBookmarks";
import { usePageMeta } from "@/hooks/usePageMeta";
import { IconText } from "@/components/ui/IconText";
import { NotFoundPage } from "./NotFoundPage";
const questions = [
  "Where is the light coming from?",
  "What belongs inside the frame?",
  "Which color leads the image?",
  "What does the setting add?",
];
export function StartPage() {
  const { step } = useParams(),
    index = /^[1-4]$/.test(step || "") ? Number(step) - 1 : -1,
    piece = starterPath[index],
    p = piece ? prompts.find((p) => p.studyNumber === piece.number) : undefined;
  const { isSaved, toggleSaved } = useBookmarks();
  const title = piece
    ? piece.title
    : step === "complete"
      ? "Now follow your own eye."
      : "Start with an image. Learn what to notice.";
  usePageMeta({
    title: `${title} | The Portrait Edit`,
    description: piece
      ? piece.dek
      : "A guided introduction to four portrait studies: light, framing, color and setting.",
    path: step ? `/start/${step}` : "/start",
    image: assetUrl("social-card.png"),
  });
  if (step && step !== "complete" && !p) return <NotFoundPage />;
  if (!step)
    return (
      <section className="starter-page">
        <header className="page-head starter-intro">
          <p className="eyebrow">A guided introduction / Issue 02</p>
          <h1>
            Start with an image.
            <br />
            Learn what to notice.
          </h1>
          <p className="intro">
            Four studies. Four creative decisions.
            <br />A short path through light, framing, color, and setting.
          </p>
          <div className="starter-intro-actions">
            <Link className="button" to="/start/1">
              <IconText>Begin the guided path ↗</IconText>
            </Link>
            <Link className="text-link" to="/prompts">
              <IconText>Browse at your own pace ↗</IconText>
            </Link>
          </div>
          <p className="starter-source-note">
            The notes below are an editorial reading of the published studies.
            Original prompts remain unchanged.
          </p>
        </header>
        <section
          className="starter-directory"
          aria-labelledby="starter-directory-title"
        >
          <div className="section-heading">
            <h2 id="starter-directory-title">Your first four studies</h2>
            <span>Follow in order, or choose a starting point.</span>
          </div>
          <div className="starter-directory-grid">
            {starterPath.map((s, i) => {
              const study = prompts.find((p) => p.studyNumber === s.number)!;
              return (
                <article key={s.number}>
                  <Link
                    to={`/start/${i + 1}`}
                    className="starter-directory-image"
                    aria-label={`Step ${i + 1}: ${s.title}`}
                  >
                    <img
                      {...responsiveImageProps(
                        study.referenceImage,
                        "selection",
                      )}
                      alt={study.title}
                      loading={i ? "lazy" : "eager"}
                    />
                  </Link>
                  <p className="eyebrow">
                    {String(i + 1).padStart(2, "0")} / {s.chapter}
                  </p>
                  <h3>
                    <Link to={`/start/${i + 1}`}>{s.title}</Link>
                  </h3>
                  <p>{s.dek}</p>
                  <Link className="text-link" to={`/start/${i + 1}`}>
                    <IconText>
                      Study {String(s.number).padStart(3, "0")} ↗
                    </IconText>
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      </section>
    );
  if (step === "complete")
    return (
      <section className="starter-page">
        <header className="page-head starter-intro">
          <p className="eyebrow">The guided path / Where to next?</p>
          <h1>
            Now follow
            <br />
            your own eye.
          </h1>
          <p className="intro">
            You have looked at four ways a portrait takes shape.
            <br />
            Use them as questions when you explore the archive.
          </p>
        </header>
        <section
          className="starter-takeaways"
          aria-labelledby="starter-takeaways-title"
        >
          <h2 id="starter-takeaways-title">Four questions to keep</h2>
          <div>
            {starterPath.map((s, i) => (
              <article key={s.number}>
                <span className="eyebrow">
                  {String(i + 1).padStart(2, "0")} / {s.chapter}
                </span>
                <h3>{questions[i]}</h3>
                <Link className="text-link" to={`/prompts?${s.archive}`}>
                  <IconText>{s.explore} ↗</IconText>
                </Link>
              </article>
            ))}
          </div>
        </section>
        <div className="starter-finish-actions">
          <Link className="button" to="/prompts?sort=number">
            <IconText>Explore all 165 studies ↗</IconText>
          </Link>
          <Link className="text-link" to="/saved">
            <IconText>Revisit your saved studies ↗</IconText>
          </Link>
          <Link className="text-link" to="/start/1">
            <IconText>Walk through the path again ↺</IconText>
          </Link>
        </div>
      </section>
    );
  return (
    <section className="starter-page">
      <div className="starter-topline">
        <Link to="/start">
          <IconText>← The guided path</IconText>
        </Link>
        <span>Step {index + 1} of 4</span>
        <Link to="/prompts">
          <IconText>Explore the archive ↗</IconText>
        </Link>
      </div>
      <nav className="starter-progress" aria-label="Start here steps">
        {starterPath.map((s, i) => (
          <Link
            key={s.number}
            to={`/start/${i + 1}`}
            aria-current={i === index ? "step" : undefined}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            <span>{s.chapter}</span>
          </Link>
        ))}
      </nav>
      <section className="starter-step" aria-labelledby="starter-title">
        <figure>
          <a
            href={assetUrl(p!.referenceImage)}
            target="_blank"
            rel="noopener"
            aria-label={`Open original reference for ${p!.title}`}
          >
            <img
              {...responsiveImageProps(p!.referenceImage, "detail")}
              alt={p!.title}
            />
          </a>
          <figcaption>
            <span className="eyebrow">
              Study {String(p!.studyNumber).padStart(3, "0")} / Page {p!.page}
            </span>
            <span>{p!.title}</span>
          </figcaption>
        </figure>
        <article>
          <p className="eyebrow">
            {String(index + 1).padStart(2, "0")} / {piece.chapter}
          </p>
          <h1 id="starter-title">{piece.title}</h1>
          <p className="starter-dek">{piece.dek}</p>
          <section className="starter-observation">
            <h2>What to notice</h2>
            <p>{piece.notice}</p>
          </section>
          <section className="starter-language">
            <h2>How the prompt shapes it</h2>
            <blockquote>{piece.excerpt}</blockquote>
            <p>{piece.language}</p>
            <p className="starter-source-note">
              Exact excerpt from the original prompt.
            </p>
          </section>
          <aside className="starter-question">
            <h2>Take a closer look</h2>
            <p>{piece.question}</p>
          </aside>
          <details className="starter-original">
            <summary>Read the complete original prompt</summary>
            <p>{p!.prompt}</p>
          </details>
          <div className="starter-study-actions">
            <Link
              className="text-link"
              to={`/prompts/${p!.id}?tour=${index + 1}`}
            >
              <IconText>Open the complete study ↗</IconText>
            </Link>
            <button
              type="button"
              className="text-link"
              onClick={() => toggleSaved(p!.id)}
              aria-pressed={isSaved(p!.id)}
            >
              {isSaved(p!.id) ? "Saved ✓" : "Save this study +"}
            </button>
          </div>
        </article>
      </section>
      <section className="starter-experiment">
        <div>
          <p className="eyebrow">One thing to try</p>
          <h2>Change one decision.</h2>
        </div>
        <p>{piece.experiment}</p>
        <Link className="text-link" to={`/prompts?${piece.archive}`}>
          <IconText>{piece.explore} ↗</IconText>
        </Link>
      </section>
      <nav className="starter-next" aria-label="Guided path navigation">
        <Link className="text-link" to={index ? `/start/${index}` : "/start"}>
          <IconText>
            {index
              ? `← Previous: ${starterPath[index - 1].chapter}`
              : "← Path overview"}
          </IconText>
        </Link>
        <Link
          className="button"
          to={index < 3 ? `/start/${index + 2}` : "/start/complete"}
        >
          <IconText>
            {index < 3
              ? `Next: ${starterPath[index + 1].chapter} →`
              : "Finish the guided path →"}
          </IconText>
        </Link>
      </nav>
    </section>
  );
}
