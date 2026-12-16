"use client";

import Image from "next/image";
import { useState } from "react";
import { HoloStage } from "@/components/stage/HoloStage";

type GalleryImage = {
  id: string;
  url: string;
  caption: string | null;
};

type Props = {
  title: string;
  mainImage: string;
  images: GalleryImage[];
};

export function ShirtGallery({ title, mainImage, images }: Props) {
  const allImages: GalleryImage[] = [
    { id: "main", url: mainImage, caption: null },
    ...images,
  ];
  const [selectedId, setSelectedId] = useState("main");
  const selected = allImages.find((image) => image.id === selectedId) ?? allImages[0];
  const activeAlt = selected.caption ? `${title} — ${selected.caption}` : title;

  return (
    <section aria-label={`Galeria de imagens: ${title}`}>
      <HoloStage src={selected.url} alt={activeAlt} />
      {allImages.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-2" role="group" aria-label="Escolha uma imagem da galeria">
          {allImages.map((image, index) => {
            const isSelected = image.id === selected.id;
            const alt = image.caption || `${title} — imagem ${index + 1}`;
            return (
              <button key={image.id} type="button" onClick={() => setSelectedId(image.id)} aria-pressed={isSelected}
                aria-label={`Exibir ${alt}`} className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border bg-surface p-1 transition focus-visible:outline-2 focus-visible:outline-accent ${
                  isSelected ? "border-accent ring-2 ring-accent/40" : "border-white/15 hover:border-accent/70"
                }`}>
                <Image src={image.url} alt="" fill sizes="80px" className="object-contain p-1" />
              </button>
            );
          })}
        </div>
      )}
      {selected.caption && <p className="mt-2 text-sm text-muted">{selected.caption}</p>}
    </section>
  );
}
