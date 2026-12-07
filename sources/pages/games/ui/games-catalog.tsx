"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { operator, site } from "@shared/config";

type PublicGame = {
  id: string;
  title: string;
  description: string;
  game_type: "quiz" | "pub_quiz" | "jeopardy";
  questions_count: number;
  price_kopecks: number;
};

const gameTypeLabels = {
  quiz: "Викторина",
  pub_quiz: "Квиз",
  jeopardy: "Своя игра",
};

const subscribe = () => () => undefined;
const purchaseSnapshot = () => new URLSearchParams(window.location.search).has("purchase");

export function GamesCatalog() {
  const [games, setGames] = useState<PublicGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const purchaseCompleted = useSyncExternalStore(subscribe, purchaseSnapshot, () => false);

  useEffect(() => {
    let active = true;
    fetch(`${site.apiUrl}/api/v1/games/public?limit=100`)
      .then(async (response) => {
        if (!response.ok) throw new Error("catalog");
        return (await response.json()) as { items: PublicGame[] };
      })
      .then((data) => {
        if (active) setGames(data.items);
      })
      .catch(() => {
        if (active) setError("Не удалось загрузить игры. Обновите страницу или попробуйте позже.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="catalog-page">
      <p className="kicker">Каталог игр</p>
      <h1>Выберите викторину на вечер</h1>
      <p className="lede">
        Покупает только ведущий, друзья играют бесплатно. После входа вы вернётесь к выбранной игре,
        а покупка останется в аккаунте.
      </p>
      {purchaseCompleted ? (
        <p className="catalog-success">Оплата подтверждена. Игра добавлена в ваши покупки.</p>
      ) : null}
      {loading ? <p>Загружаем каталог…</p> : null}
      {error ? <p className="catalog-error">{error}</p> : null}
      {!loading && !error && games.length === 0 ? <p>Скоро здесь появятся готовые игры.</p> : null}
      <div className="catalog-grid">
        {games.map((game) => {
          const free = game.price_kopecks === 0;
          const href = free
            ? `${site.adminUrl}/games/${game.id}`
            : `${site.adminUrl}/checkout?quiz=${encodeURIComponent(game.id)}&source=landing`;
          return (
            <article className="game-card" key={game.id}>
              <div>
                <p className="game-type">{gameTypeLabels[game.game_type]}</p>
                <h2>{game.title}</h2>
                <p>{game.description || "Готовая игра для большого экрана и телефонов игроков."}</p>
              </div>
              <p className="game-meta">{game.questions_count} вопросов</p>
              <div className="game-purchase">
                <p className="price">
                  {free ? "Бесплатно" : `${(game.price_kopecks / 100).toLocaleString("ru-RU")} ₽`}
                </p>
                <a className="button button-signal" href={href}>
                  {free ? "Открыть" : "Купить"}
                </a>
              </div>
            </article>
          );
        })}
      </div>
      <p className="catalog-terms">
        Нажимая «Купить», вы переходите в аккаунт QuizeLive. Условия — на страницах{" "}
        <a href={operator.termsUrl}>оферты</a> и <a href={operator.refundsUrl}>оплаты и возврата</a>
        .
      </p>
    </div>
  );
}
