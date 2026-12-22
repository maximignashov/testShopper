import order from "./order.json";

export type Item = (typeof order.items)[number];
export const stages = [
  {
    label: "Принята",
    title: "Заявка принята",
    text: "Проверяем список товаров. Затем подберём предложения поставщиков. От вас пока ничего не требуется.",
  },
  {
    label: "Подбор товаров",
    title: "Подбираем товары",
    text: "Уточняем цену и срок отгрузки для тройника DN160/110. Пока от вас ничего не требуется.",
  },
  {
    label: "Согласование",
    title: "Проверьте предложение",
    text: "Проверьте цены и сроки. Сообщите менеджеру, можно ли отгрузить 9 позиций, не дожидаясь последней.",
  },
  {
    label: "Согласована",
    title: "Согласовано 9 позиций",
    text: "После оплаты поставщик начнёт отгрузку. Последнюю позицию согласуем отдельно. Учебный счёт оплачивать не нужно.",
  },
];
export function getOrder(stage: number) {
  const items =
    stage === 0
      ? order.items.map((item) => ({
          ...item,
          status: "pending",
          supplierName: null,
          supplierSku: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
          shippingEta: null,
        }))
      : order.items;
  const matched = items.filter((item) => item.status === "matched");
  const total = matched.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceKopecks!,
    0,
  );
  return { items, total, count: matched.length, stage: stages[stage] };
}
const formatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: order.currency,
  minimumFractionDigits: 0,
});
export const money = (kopecks: number | null) =>
  kopecks === null ? "—" : formatter.format(kopecks / 100);
