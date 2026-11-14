import { Link } from "react-router-dom";
import { starterPath } from "@/content/starterPath";
import type { Prompt } from "@/content/schema";
import { IconText } from "./ui/IconText";
export function StarterStudyTrail({
  prompt,
  step,
}: {
  prompt: Prompt;
  step: string | null;
}) {
  if (!/^[1-4]$/.test(step || "")) return null;
  const index = Number(step) - 1;
  if (starterPath[index].number !== prompt.studyNumber) return null;
  return (
    <aside className="starter-study-trail" aria-label="Guided path">
      <div>
        <p className="eyebrow">Start here / Step {index + 1} of 4</p>
        <p>You are exploring {starterPath[index].chapter.toLowerCase()}.</p>
      </div>
      <Link to={`/start/${index + 1}`}>
        <IconText>← Back to the guided step</IconText>
      </Link>
      <Link to={index < 3 ? `/start/${index + 2}` : "/start/complete"}>
        <IconText>
          {index < 3
            ? `Continue: ${starterPath[index + 1].chapter} →`
            : "Finish the path →"}
        </IconText>
      </Link>
    </aside>
  );
}
