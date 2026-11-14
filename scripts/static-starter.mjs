import { starterPath } from "../src/content/starterPath.ts";
import { escapeHtml as e } from "./static-reader.mjs";
export function staticStarter(route, studies, base) {
  const part = route.split("/")[1],
    index = Number(part) - 1,
    s = starterPath[index],
    p = s ? studies.find((p) => p.studyNumber === s.number) : null;
  const link = (href, title) => `<a href="${base}${href}/">${e(title)}</a>`;
  if (p)
    return `<noscript><main class="noscript-main"><p>Start here / Step ${index + 1} of 4</p><h1>${e(s.title)}</h1><p>${e(s.dek)}</p><figure><img src="${base}${p.referenceImage}" alt="${e(p.title)}" width="480" loading="lazy"><figcaption>Study ${p.studyNumber}: ${e(p.title)}</figcaption></figure><h2>What to notice</h2><p>${e(s.notice)}</p><h2>How the prompt shapes it</h2><blockquote>${e(s.excerpt)}</blockquote><p>${e(s.language)}</p><h2>Take a closer look</h2><p>${e(s.question)}</p><h2>One thing to try</h2><p>${e(s.experiment)}</p>${link("prompts/" + p.id, "Read the complete study")}<nav>${link("start", "Guided path overview")} ${link(index < 3 ? "start/" + (index + 2) : "start/complete", index < 3 ? "Next step" : "Finish the path")}</nav></main></noscript>`;
  return `<noscript><main class="noscript-main"><h1>${part === "complete" ? "Now follow your own eye." : "Start with an image. Learn what to notice."}</h1><p>Four studies. Four creative decisions. A guided introduction to light, framing, color and setting.</p><ol>${starterPath.map((s, i) => `<li>${link("start/" + (i + 1), s.title)}<p>${e(s.dek)}</p></li>`).join("")}</ol>${link("prompts", "Explore the portrait archive")}</main></noscript>`;
}
