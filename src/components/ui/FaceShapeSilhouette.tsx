type SilhouetteShape = "oval" | "square" | "round" | "heart" | "diamond";

const OUTLINES: Record<SilhouetteShape, string> = {
  oval: "M32 6 C20 6 14 20 14 38 C14 56 22 70 32 74 C42 70 50 56 50 38 C50 20 44 6 32 6 Z",
  square:
    "M16 10 C16 8 18 7 21 7 H43 C46 7 48 8 48 10 V44 L45 62 C43 69 38 73 32 73 C26 73 21 69 19 62 L16 44 Z",
  round: "M32 7 C20 7 11 19 11 37 C11 55 20 70 32 74 C44 70 53 55 53 37 C53 19 44 7 32 7 Z",
  heart:
    "M12 14 C12 8 18 6 24 8 C29 10 32 13 32 13 C32 13 35 10 40 8 C46 6 52 8 52 14 C52 25 48 34 43 43 C39 51 35 66 32 74 C29 66 25 51 21 43 C16 34 12 25 12 14 Z",
  diamond: "M32 7 L46 18 L52 37 L41 55 L32 74 L23 55 L12 37 L18 18 Z",
};

/**
 * Simple face-outline guides for the diagnostic. These are decorative: the
 * radio label and written clue carry the accessible name and description.
 */
export default function FaceShapeSilhouette({
  shape,
  className = "h-10 w-8",
}: {
  shape: SilhouetteShape;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 80"
      className={className}
      fill="currentColor"
      fillOpacity="0.1"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={OUTLINES[shape]} />
    </svg>
  );
}
