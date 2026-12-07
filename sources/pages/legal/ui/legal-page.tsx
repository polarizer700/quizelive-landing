import Link from "next/link";
import type { ReactNode } from "react";

import { operator, site } from "@shared/config";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="legal-page">
      <p className="brand-mark">
        <Link href="/">{site.name}</Link>
      </p>
      <h1>{title}</h1>
      <p className="legal-meta">
        Оператор: {operator.legalName}, ИНН {operator.inn}, почта{" "}
        <a href={`mailto:${operator.email}`}>{operator.email}</a>.
      </p>
      <div className="legal-body">{children}</div>
      <nav className="legal-links" aria-label="Информация и документы">
        <Link href={operator.gamesUrl}>Игры</Link>
        <Link href={operator.pricingUrl}>Тарифы</Link>
        <Link href={operator.contactsUrl}>Контакты и реквизиты</Link>
        <Link href={operator.refundsUrl}>Оплата и возврат</Link>
        <Link href={operator.termsUrl}>Оферта</Link>
        <Link href={operator.privacyUrl}>Политика</Link>
        <Link href={operator.cookiesUrl}>Cookie</Link>
        <span className="age-mark">{operator.ageMark}</span>
      </nav>
    </main>
  );
}
