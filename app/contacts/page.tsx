import type { Metadata } from "next";

import { LegalPage } from "@pages/legal";
import { operator } from "@shared/config";

export const metadata: Metadata = {
  title: "Контакты и реквизиты — QuizeLive",
  description: "Контакты поддержки и реквизиты оператора сервиса QuizeLive.",
};

export default function ContactsPage() {
  return (
    <LegalPage title="Контакты и реквизиты">
      <h2>Связаться с нами</h2>
      <p>
        По вопросам работы сервиса, оплаты, доступа к играм и возвратов напишите на{" "}
        <a href={`mailto:${operator.email}`}>{operator.email}</a>.
      </p>
      <ul>
        <li>поддержка работает по будням с 10:00 до 19:00 по московскому времени;</li>
        <li>обычный срок ответа — один рабочий день;</li>
        <li>
          в обращении об оплате укажите адрес электронной почты аккаунта, дату, сумму и номер
          заказа.
        </li>
      </ul>

      <h2>Реквизиты оператора</h2>
      <dl className="requisites">
        <div>
          <dt>Исполнитель</dt>
          <dd>{operator.legalName}</dd>
        </div>
        <div>
          <dt>Статус</dt>
          <dd>Самозанятый, налог на профессиональный доход</dd>
        </div>
        <div>
          <dt>ИНН</dt>
          <dd>{operator.inn}</dd>
        </div>
        <div>
          <dt>Электронная почта</dt>
          <dd>
            <a href={`mailto:${operator.email}`}>{operator.email}</a>
          </dd>
        </div>
      </dl>

      <h2>Что предоставляет QuizeLive</h2>
      <p>
        QuizeLive предоставляет ведущему доступ к онлайн-студии для создания и запуска викторин, а
        также к готовым играм по выбранному тарифу. Участники отвечают с телефонов без регистрации и
        оплаты. Стоимость платных услуг опубликована на странице{" "}
        <a href={operator.pricingUrl}>«Тарифы и стоимость»</a>.
      </p>
    </LegalPage>
  );
}
