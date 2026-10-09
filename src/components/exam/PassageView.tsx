import type { ImageRef } from "@/lib/exam-types";
import type { PassageLayout } from "@/data/passages";
import { assetUrl } from "@/lib/audio";

// Base passage font is 15px at the image's natural width and scales with it.
const BASE_PX = 15;

export function PassageView({ image, layout }: { image?: ImageRef; layout?: PassageLayout }) {
  if (layout?.kind === "article") {
    return (
      <div className="article rounded-md border border-line-strong bg-white p-5 sm:p-7">
        <div
          className={`paper ${layout.columns === 2 ? "two-col" : ""}`}
          dangerouslySetInnerHTML={{ __html: layout.html }}
        />
      </div>
    );
  }

  if (!image) return null;

  // On phones the frame keeps a readable minimum width and scrolls sideways instead.
  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-1">
      <div
        className="passage-frame mx-auto w-full"
        style={{ maxWidth: Math.round(image.width * 1.15), minWidth: 600 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size test artwork, overlay depends on natural size */}
        <img
          src={assetUrl(image.src)}
          width={image.width}
          height={image.height}
          alt="Teks bacaan"
          className="block h-auto w-full select-none"
          draggable={false}
        />
        {layout?.kind === "overlay" &&
          layout.regions.map((r, i) => (
            <div
              key={i}
              className="passage-region paper"
              style={{
                left: `${(r.x / image.width) * 100}%`,
                top: `${(r.y / image.height) * 100}%`,
                width: `${(r.w / image.width) * 100}%`,
                height: `${(r.h / image.height) * 100}%`,
                fontSize: `${((BASE_PX * (r.scale ?? 1)) / image.width) * 100}cqw`,
              }}
              dangerouslySetInnerHTML={{ __html: r.html }}
            />
          ))}
      </div>
    </div>
  );
}
