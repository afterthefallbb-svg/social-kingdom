import React from "react";
import { Image } from "@/components/ui/sk-image";
import GooglePlayBadge from "@/components/GooglePlayBadge";

const LOGO_URL =
  "https://base44.app/api/apps/6ac40db708d83e8619ab9efd/files/mp/public/6ac40db708d83e8619ab9efd/6b7cd0149_social-kingdom-complete-crown-raised.png";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Image src={LOGO_URL} alt="Social Kingdom" className="w-10 h-10 rounded-xl" />
          <span className="text-xl font-bold tracking-tight text-foreground">
            <span>S</span>ocial <span className="font-extrabold">K</span>ingdom
          </span>
        </div>
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4">
            <Icon className="w-7 h-7 text-primary-foreground" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
        </div>
        <div className="bg-card rounded-2xl shadow-sm border border-border p-8">
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm text-muted-foreground mt-6">{footer}</p>
        )}
        <div className="mt-6 flex justify-center">
          <GooglePlayBadge />
        </div>
      </div>
    </div>
  );
}