import React from "react";
import { Image } from "@/components/ui/image";

export default function KingdomBrand() {
  return (
    <h1 className="kingdom-brand">
      <Image
        src="https://base44.app/api/apps/6ac40db708d83e8619ab9efd/files/mp/public/6ac40db708d83e8619ab9efd/cc0d210fc_social-kingdom-wordmark.jpg"
        alt="Social Kingdom"
        className="kingdom-brand-art"
        fittingType="fit"
        originWidth={1024}
        originHeight={288}
        loading="eager"
        quality={100}
      />
    </h1>
  );
}