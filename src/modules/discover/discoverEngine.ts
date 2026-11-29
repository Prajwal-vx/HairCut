import { STYLE_CATALOG } from "./discoverCatalog";
import type {
  CatalogHairstyle,
  DiscoverAnswers,
  FaceShape,
  StyleRecommendation,
  StylingTime,
} from "./discoverTypes";

interface ScoredStyle {
  style: CatalogHairstyle;
  score: number;
  faceShapeMatch: boolean;
}

function scoreStyle(
  style: CatalogHairstyle,
  answers: DiscoverAnswers
): Pick<ScoredStyle, "score" | "faceShapeMatch"> {
  const faceShapeMatch = style.bestFaceShapes.includes(answers.faceShape);
  let score = 50;

  // Texture match
  if (style.bestTextures.includes(answers.hairTexture)) score += 15;

  // Length match
  if (style.bestLengths.includes(answers.hairLength)) score += 12;

  // Face outline is the strongest fit signal. A poor outline match should
  // never outrank a style that suits the selected silhouette.
  score += faceShapeMatch ? 22 : -8;

  // Priority match
  if (style.bestPriorities.includes(answers.stylePriority)) score += 10;

  // Maintenance tolerance
  const toleranceMap: Record<StylingTime, number> = {
    under5: 1,
    "5to10": 2,
    "10to20": 3,
    "20plus": 3,
  };
  const tolerance = toleranceMap[answers.stylingTime];
  if (style.maintenanceScore <= tolerance) score += 8;
  if (style.maintenanceScore > tolerance) score -= 12;

  // Change slider alignment
  const changeDelta = Math.abs(style.changeLevel - answers.changeSlider);
  score += Math.max(0, 12 - changeDelta / 5);

  return {
    faceShapeMatch,
    score: Math.min(99, Math.max(55, Math.round(score))),
  };
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getWhyItWorks(
  style: CatalogHairstyle,
  faceShape: FaceShape,
  faceShapeMatch: boolean
): string[] {
  const base = Array.isArray(style.whyItWorks)
    ? style.whyItWorks
    : style.whyItWorks.default ?? [];
  const outline = capitalize(faceShape);
  const framing = faceShapeMatch
    ? `Chosen as a match for your ${outline} face outline`
    : `Your stylist will adapt the framing for your ${outline} face outline`;

  return [framing, ...base];
}

function rank(a: ScoredStyle, b: ScoredStyle): number {
  if (a.faceShapeMatch !== b.faceShapeMatch) return a.faceShapeMatch ? -1 : 1;
  if (a.score !== b.score) return b.score - a.score;
  if (a.style.changeLevel !== b.style.changeLevel) {
    return a.style.changeLevel - b.style.changeLevel;
  }
  return a.style.name.localeCompare(b.style.name);
}

function pickAvailable(
  pool: ScoredStyle[],
  excluded: Set<string>
): ScoredStyle | undefined {
  return pool.find((entry) => !excluded.has(entry.style.id));
}

export function computeRecommendations(answers: DiscoverAnswers): StyleRecommendation[] {
  const scored: ScoredStyle[] = STYLE_CATALOG.map((style) => ({
    style,
    ...scoreStyle(style, answers),
  })).sort(rank);

  const safePool = scored
    .filter((s) => s.style.changeLevel <= 30)
    .sort(rank);

  const balancedPool = scored
    .filter((s) => s.style.changeLevel > 30 && s.style.changeLevel <= 65)
    .sort(rank);

  const boldThreshold = answers.changeSlider > 60 ? 55 : 65;
  const boldPool = scored
    .filter((s) => s.style.changeLevel > boldThreshold)
    .sort(rank);

  const safeEntry = pickAvailable(safePool, new Set()) ?? scored[0];
  const selectedIds = new Set<string>(safeEntry ? [safeEntry.style.id] : []);

  const balancedEntry =
    pickAvailable(balancedPool, selectedIds) ?? pickAvailable(scored, selectedIds);
  if (balancedEntry) selectedIds.add(balancedEntry.style.id);

  const boldEntry =
    pickAvailable(boldPool, selectedIds) ?? pickAvailable(scored, selectedIds);

  const make = (
    tier: "safe" | "balanced" | "bold",
    label: string,
    entry: ScoredStyle | undefined
  ): StyleRecommendation => {
    const s = entry ?? scored[0];
    return {
      tier,
      label,
      name: s.style.name,
      fitScore: s.score,
      faceShapeMatch: s.faceShapeMatch,
      whyItWorks: getWhyItWorks(s.style, answers.faceShape, s.faceShapeMatch),
      maintenanceLevel: s.style.maintenanceLevel,
      image: s.style.image,
    };
  };

  return [
    make("safe", "Safe Option", safeEntry),
    make("balanced", "Balanced Option", balancedEntry),
    make("bold", "Bold Option", boldEntry),
  ];
}

export function getSliderLabel(value: number): string {
  if (value <= 10) return "Almost the same";
  if (value <= 35) return "Small refresh";
  if (value <= 60) return "Noticeable change";
  if (value <= 80) return "Major change";
  return "Completely new look";
}

export function generateBarberBriefText(
  rec: StyleRecommendation,
  answers: DiscoverAnswers
): string {
  return [
    "BARBER BRIEF — UPTOWN HAIR",
    `Requested style: ${rec.name}`,
    `Current length: ${answers.hairLength.replace("-", " ")}`,
    `Hair texture: ${answers.hairTexture}`,
    `Face shape: ${answers.faceShape}`,
    `Silhouette: ${
      rec.faceShapeMatch
        ? "Keep the shape suited to the selected face outline"
        : "Confirm the face outline and adapt the framing before cutting"
    }`,
    `Sides: Shape to suit the selected style; confirm length before cutting`,
    `Top: Keep the length and texture appropriate for ${rec.name}`,
    `Finish: ${
      answers.stylePriority === "natural"
        ? "Natural"
        : answers.stylePriority === "professional"
        ? "Polished"
        : answers.stylePriority === "fashion"
        ? "Fashion-led"
        : "Low-stress"
    }`,
    `Maintenance: ${rec.maintenanceLevel}`,
    "Please confirm the plan together before cutting. This is a preference brief, not a technical prescription.",
  ].join("\n");
}
