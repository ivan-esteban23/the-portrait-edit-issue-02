import { Link } from "react-router-dom";
import { prompts } from "@/content";
import { responsiveImageProps } from "@/lib/responsiveImages";
import { IconText } from "./ui/IconText";
export function ArchiveMemoryBar({
  studyId,
  onReset,
}: {
  studyId?: string;
  onReset: () => void;
}) {
  const last = prompts.find((p) => p.id === studyId);
  return (
    <aside className="archive-memory-bar" aria-label="Archive memory">
      <div className="archive-memory-copy">
        {last && (
          <Link
            className="archive-memory-thumbnail"
            to={`/prompts/${last.id}`}
            aria-label={`Reopen ${last.title}`}
          >
            <img
              {...responsiveImageProps(last.referenceImage, "search")}
              alt=""
            />
          </Link>
        )}
        <div>
          <p className="eyebrow">
            {last ? "Continue browsing" : "Your place, remembered"}
          </p>
          <p>
            {last ? (
              <>
                Last opened:{" "}
                <Link to={`/prompts/${last.id}`}>{last.title}</Link>
              </>
            ) : (
              "Your filters and position stay with you in this browser."
            )}
          </p>
        </div>
      </div>
      <button type="button" onClick={onReset}>
        <IconText>Start fresh ↺</IconText>
      </button>
    </aside>
  );
}
