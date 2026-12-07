import type { Metadata } from "next";

import { GamesCatalog } from "@pages/games";
import { SiteFooter } from "@widgets/site-footer";
import { SiteHeader } from "@widgets/site-header";

export const metadata: Metadata = {
  title: "Каталог игр — QuizeLive",
  description:
    "Готовые викторины для большого экрана. Ведущий покупает игру, участники играют бесплатно.",
};

export default function GamesPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <GamesCatalog />
      </main>
      <SiteFooter />
    </>
  );
}
