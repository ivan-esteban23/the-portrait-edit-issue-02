import type { Prompt } from "@/content/schema";
/* Visual qualities are indexed from published prompt language, never inferred from an image. */
export const visualFacets: {
  key: string;
  title: string;
  options: {
    id: string;
    title: string;
    test: (p: Pick<Prompt, "prompt">) => boolean;
  }[];
}[] = [
  {
    key: "light",
    title: "Lighting",
    options: [
      {
        id: "soft",
        title: "Soft / diffused",
        test: (p) =>
          /\bsoft\b.{0,65}\blight|\bdiffus(?:e|ed)\b.{0,35}\blight/i.test(
            p.prompt,
          ),
      },
      {
        id: "daylight",
        title: "Daylight / sun",
        test: (p) =>
          /natural (?:day)?light|daylight|sunlight|sunlit|window light|golden.hour|overcast|sunset|sunrise/i.test(
            p.prompt,
          ),
      },
      {
        id: "contrast",
        title: "Directional / dramatic",
        test: (p) =>
          /low.key|chiaroscuro|hard light|directional light|dramatic light|high.contrast light|rim light/i.test(
            p.prompt,
          ),
      },
      {
        id: "night",
        title: "Night / neon",
        test: (p) =>
          /neon|streetlight|nighttime|at night|night.light/i.test(p.prompt),
      },
    ],
  },
  {
    key: "frame",
    title: "Framing",
    options: [
      {
        id: "close",
        title: "Close portrait",
        test: (p) =>
          /close.up|head.and.shoulders|headshot|tight(?:ly)? crop|tightly framed/i.test(
            p.prompt,
          ),
      },
      {
        id: "upper",
        title: "Upper body",
        test: (p) =>
          /waist.up|chest.up|bust.up|torso.up|torso up|mid.torso|upper.body|shoulders.up/i.test(
            p.prompt,
          ),
      },
      {
        id: "three-quarter",
        title: "Three-quarter length",
        test: (p) =>
          /three.quarter.length|three.quarter.body|(?:crop|fram)\w*[^.]{0,35}(?:mid.thigh|knees|knee.up)/i.test(
            p.prompt,
          ),
      },
      {
        id: "full",
        title: "Full length",
        test: (p) => /full.body|full.length|head.to.toe/i.test(p.prompt),
      },
    ],
  },
  {
    key: "setting",
    title: "Background",
    options: [
      {
        id: "studio",
        title: "Plain backdrop",
        test: (p) =>
          /seamless|(?:plain|simple|neutral|solid)[^.]{0,35}(?:backdrop|background)|(?:gray|grey|white|black)[^.]{0,15}backdrop/i.test(
            p.prompt,
          ),
      },
      {
        id: "street",
        title: "City / street",
        test: (p) =>
          /city street|urban|sidewalk|storefront|street.style|cityscape|on a street/i.test(
            p.prompt,
          ),
      },
      {
        id: "nature",
        title: "Nature / landscape",
        test: (p) =>
          /forest|woodland|beach|garden|meadow|mountain|snowy|snow.covered|field of|grassy|lakeside|ocean/i.test(
            p.prompt,
          ),
      },
      {
        id: "interior",
        title: "Interior",
        test: (p) =>
          /\binterior\b|bedroom|living room|hotel room|café|\bcafe\b|library|indoors/i.test(
            p.prompt,
          ),
      },
    ],
  },
  {
    key: "palette",
    title: "Color palette",
    options: [
      {
        id: "neutral",
        title: "Neutral",
        test: (p) =>
          /neutral|monochrom|gr[ae]y|black|white|beige|charcoal/i.test(
            paletteLanguage(p),
          ),
      },
      {
        id: "warm",
        title: "Warm tones",
        test: (p) =>
          /warm|amber|gold|brown|terracotta|orange|rust|honey/i.test(
            paletteLanguage(p),
          ),
      },
      {
        id: "cool",
        title: "Cool tones",
        test: (p) =>
          /cool|blue|navy|teal|icy|lavender|silver/i.test(paletteLanguage(p)),
      },
      {
        id: "accent",
        title: "Color accents",
        test: (p) =>
          /pink|red|green|purple|yellow|vivid|saturat|vibrant/i.test(
            paletteLanguage(p),
          ),
      },
    ],
  },
];
function paletteLanguage(p: Pick<Prompt, "prompt">) {
  return (
    p.prompt.match(/(?:palette|tones|colo[u]?rs|monochrom)[^.!?]*/gi) || []
  ).join(" ");
}
export function visualMatches(
  p: Pick<Prompt, "prompt">,
  params: URLSearchParams,
  except = "",
) {
  return visualFacets.every((f) => {
    const option = f.options.find((o) => o.id === params.get(f.key));
    return f.key === except || !option || option.test(p);
  });
}
