import React from "react";
import { Outlet } from "react-router-dom";
import LevelUpHeader from "@/components/levelup/LevelUpHeader";
import "@/components/games/level-up.css";

export default function LevelUpShell() {
  return <div className="sk-level-up min-h-screen pb-28"><LevelUpHeader /><Outlet /></div>;
}