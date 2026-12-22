import { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Building2,
  Check,
  ChevronDown,
  Copy,
  Download,
  FileText,
  Search,
  SlidersHorizontal,
  X,
  Info,
  PackageSearch,
  Clock3,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import order from "./order.json";
import { getOrder, stages, money, type Item } from "./model";
import { Product, ProductGradient } from "./Product";

function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const payer = order.payer;
  return (
    <header>
      <div className="wrap bar">
        <div className="brand">
          <img src="./logo.svg" width="31" alt="" />
          СнабПро
        </div>
        <span className="caption">Кабинет покупателя</span>
        <button
          className="company"
          onClick={() => dialog.current?.showModal()}
          aria-haspopup="dialog"
        >
          <span className="avatar">
            <Building2 size={19} />
          </span>
          <span className="payer-name">
            {payer.name}
            <small>Реквизиты плательщика</small>
          </span>
          <ChevronDown size={16} />
        </button>
        <dialog
          ref={dialog}
          aria-labelledby="payer"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          <div className="modal">
            <button
              className="close"
              aria-label="Закрыть"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
            <h2 id="payer">Реквизиты плательщика</h2>
            <dl>
              {Object.entries({
                Покупатель: payer.name,
                ИНН: payer.inn,
                КПП: payer.kpp,
                Адрес: payer.address,
                "Эл. почта": payer.email,
              }).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <small>{payer.note}</small>
          </div>
        </dialog>
      </div>
    </header>
  );
}
function Title({
  stage,
  change,
}: {
  stage: number;
  change: (n: number) => void;
}) {
  const [notice, setNotice] = useState("");
  const timer = useRef<number>(undefined);
  async function copy() {
    try {
      await navigator.clipboard.writeText(order.number);
      setNotice("Номер скопирован");
    } catch {
      setNotice("Скопируйте номер вручную");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(""), 2200);
  }
  return (
    <div className="top">
      <h1>
        Заявка № {order.number}
        <button
          className="copy"
          aria-label="Скопировать номер заявки"
          onClick={copy}
          title="Скопировать номер заявки"
        >
          {notice.startsWith("Номер") ? (
            <Check size={19} />
          ) : (
            <Copy size={18} />
          )}
        </button>
      </h1>
      <span className={notice ? "toast" : ""} role="status">
        {notice}
      </span>
      <label className="demo">
        <SlidersHorizontal size={16} /> Демо-сценарий <ChevronDown size={15} />
        <select
          aria-label="Демо-сценарий"
          value={stage}
          onChange={(e) => change(Number(e.target.value))}
        >
          {stages.map((s, i) => (
            <option key={i} value={i}>
              {s.label}
              {i === 1 ? " (исходная заявка)" : ""}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
function Summary({
  index,
  model,
}: {
  index: number;
  model: ReturnType<typeof getOrder>;
}) {
  const { stage, count, total, items } = model;
  return (
    <div className="summary" aria-live="polite">
      <section className="progress card">
        <div className="lead">
          <div className="eyebrow">
            <span />
            Статус заявки
          </div>
          <h2>{stage.title}</h2>
          <p>{stage.text}</p>
        </div>
        <ol>
          {stages.map((s, i) => (
            <li
              key={i}
              className={i < index ? "done" : i === index ? "current" : ""}
              aria-current={i === index ? "step" : undefined}
            >
              <span>
                {i < index ? (
                  <Check size={14} strokeWidth={3} />
                ) : i === index ? (
                  <i />
                ) : (
                  i + 1
                )}
              </span>
              {s.label}
            </li>
          ))}
        </ol>
      </section>
      <section className="bill card">
        <div className="billtitle">
          <FileText size={18} />
          {count ? "Счёт № " + order.invoice.number : "Счёт"}
          {count > 0 && (
            <span className="unpaid">
              {order.paymentStatus === "unpaid" ? "Не оплачен" : "Оплачен"}
            </span>
          )}
        </div>
        {count ? (
          <>
            <strong>{money(total)}</strong>
            <p>
              За {count} из {items.length} позиций.{" "}
              {index === 3
                ? "Остальное — отдельно."
                : "Стоимость оставшейся позиции уточняется."}
            </p>
            <a
              href={"./" + order.invoice.filename}
              download={order.invoice.filename}
            >
              <Download size={18} />
              Скачать счёт <span>PDF</span>
            </a>
            <small>
              <Info size={14} /> Учебный счёт, не для оплаты
            </small>
          </>
        ) : (
          <>
            <h2>Готовим расчёт</h2>
            <p>Сумма и PDF появятся, когда поставщики подтвердят цены.</p>
          </>
        )}
      </section>
    </div>
  );
}
function Row({ item }: { item: Item }) {
  const pending = item.status === "pending";
  return (
    <tr>
      <td className="num">{item.id}</td>
      <td className="requested">
        <div>
          <Product id={item.id} />
          <div>
            <span className="mobile">В заявке</span>
            {item.clientName}
          </div>
        </div>
      </td>
      <td className="offer">
        {pending ? (
          <span className="waiting">
            <Clock3 size={15} />
            Ожидает подбора
          </span>
        ) : (
          <>
            <span className="mobile">Предложение поставщика</span>
            {item.supplierName}
            <small>Арт. {item.supplierSku}</small>
          </>
        )}
      </td>
      <td>
        <span className="mobile">Кол-во</span>
        {item.quantity} {item.unit}
      </td>
      <td>
        <span className="mobile">Цена</span>
        {money(item.unitPriceKopecks)}
      </td>
      <td className="subtotal">
        <span className="mobile">Сумма</span>
        {money(item.lineTotalKopecks)}
      </td>
      <td className="eta">
        <span className="mobile">Отгрузка</span>
        {item.shippingEta ? (
          <>
            {
              item.shippingEta
                .replace(" рабочих", " раб.")
                .replace("-", "–")
                .split(" после ")[0]
            }
            <small> после оплаты</small>
          </>
        ) : (
          "Уточняется"
        )}
      </td>
    </tr>
  );
}
function Positions({ model }: { model: ReturnType<typeof getOrder> }) {
  const { items, count, total } = model;
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState("");
  const normalize = (s: string) =>
    s.toLowerCase().replace(/ё/g, "е").replace(/\s/g, "");
  const found = items.filter((item) =>
    normalize(
      [item.clientName, item.supplierName, item.supplierSku].join(" "),
    ).includes(normalize(query)),
  );
  const groups = [
    found,
    found.filter((i) => i.status === "matched"),
    found.filter((i) => i.status === "pending"),
  ];
  const rows = groups[filter];
  return (
    <section className="card positions">
      <div className="tools">
        <h2>Состав заявки</h2>
        <div className="filters">
          {["Все", "Подобраны", "Ожидают подбора"].map((label, i) => (
            <button
              key={i}
              aria-pressed={i === filter}
              onClick={() => setFilter(i)}
            >
              {label} <b>{groups[i].length}</b>
            </button>
          ))}
        </div>
        <div className="search">
          <Search size={17} />
          <input
            aria-label="Поиск по товарам"
            placeholder="Поиск по товарам"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button aria-label="Очистить поиск" onClick={() => setQuery("")}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>
      {rows.length ? (
        <table aria-label="Товарные позиции">
          <thead>
            <tr>
              {[
                "№",
                "В вашей заявке",
                "Предложение поставщика",
                "Кол-во",
                "Цена за ед.",
                "Сумма",
                "Отгрузка",
              ].map((label) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <Row key={item.id} item={item} />
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty">
          <PackageSearch />
          <h3>Нет подходящих позиций</h3>
          <button
            onClick={() => {
              setFilter(0);
              setQuery("");
            }}
          >
            Показать все товары
          </button>
        </div>
      )}
      <div className="total">
        <div>
          Подобрано {count} из {items.length}
          <small>Позиции без цены в итог не входят.</small>
        </div>
        {count > 0 && <strong>По подобранным позициям · {money(total)}</strong>}
      </div>
    </section>
  );
}
function App() {
  const [index, setIndex] = useState(1);
  const model = getOrder(index);
  return (
    <>
      <ProductGradient />
      <Header />
      <main className="wrap">
        <Title stage={index} change={setIndex} />
        <Summary index={index} model={model} />
        <Positions key={index} model={model} />
      </main>
      <footer className="wrap">
        СнабПро · Демонстрационный кабинет покупателя
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
