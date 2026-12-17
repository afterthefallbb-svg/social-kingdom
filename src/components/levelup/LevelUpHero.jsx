import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function LevelUpHero() {
  return (
    <section className="lu-hero" aria-label="Level Up gaming community">
      <div className="lu-hero-frame"><div className="lu-hero-stage">
        <div className="lu-hero-content">
          <div><p className="lu-eyebrow">Gaming hub · Teams · Games</p><h1 className="lu-hero-title">Find your team.<br />Own your game.</h1></div>
          <div className="lu-hero-lower">
            <p className="lu-hero-body">Build a roster, run its page, and find your people. Drop into a game hub to talk clips, metas and the platforms you actually play on.</p>
            <div className="flex flex-col items-start gap-3">
              <Link className="lu-button lu-button-primary" to="/teams/create">+ Create a team</Link>
              <Link className="lu-hero-cta" to="/teams">Find a team <ArrowRight size={21} strokeWidth={1.5} /></Link>
            </div>
          </div>
        </div>
        <figure className="lu-hero-media"><Image className="h-full w-full" src="https://media.base44.com/images/public/6b21e158141bab4241aa525a/3994699d4dd4482738e7c13046bf242a_generated_image.png" alt="The original Level Up esports arena, lit in cobalt and magenta" /></figure>
      </div></div>
    </section>
  );
}