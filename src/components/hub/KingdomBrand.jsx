import React from "react";
import { Image } from "@/components/ui/image";

export default function KingdomBrand() {
  return (
    <h1 className="kingdom-brand">
      <Image
        src="https://media.base44.com/images/public/6ac40db708d83e8619ab9efd/cc0d210fc_social-kingdom-wordmark.jpg"
        alt="Social Kingdom"
        className="kingdom-brand-art"
        fittingType="fit"
        originWidth={2017}
        originHeight={528}
        loading="eager"
        fetchPriority="high"
        quality={100}
      />
    </h1>
  );
}