import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import order from "../src/order.json" with { type: "json" };

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    order.number,
  );
});
test("Исходные данные, арифметика, документ", async ({ page }) => {
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(10);
  let total = 0;
  for (const [i, item] of order.items.entries()) {
    const row = rows.nth(i);
    await expect(row).toContainText(item.clientName);
    await expect(row).toContainText(item.quantity + " " + item.unit);
    if (item.unitPriceKopecks !== null) {
      expect(item.quantity * item.unitPriceKopecks).toBe(item.lineTotalKopecks);
      total += item.lineTotalKopecks!;
      await expect(row).toContainText(item.supplierName!);
      await expect(row.locator(".subtotal")).toContainText(
        (item.lineTotalKopecks! / 100).toLocaleString("ru-RU") + " ₽",
      );
      await expect(row.locator(".eta")).toContainText(i < 7 ? "2–3" : "5–7");
    }
  }
  expect(total).toBe(13178600);
  await expect(page.locator(".bill")).toContainText("131 786 ₽");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: /Скачать счёт/ }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe(order.invoice.filename);
  expect(
    readFileSync(await file.path()).equals(
      readFileSync("public/invoice-demo.pdf"),
    ),
  ).toBe(true);
});
test("Реквизиты, фильтры, поиск и пустая выдача", async ({ page }) => {
  await page.getByRole("button", { name: order.payer.name }).click();
  for (const field of ["inn", "kpp", "email", "address"] as const)
    await expect(page.getByRole("dialog")).toContainText(order.payer[field]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Ожидают/ }).click();
  const body = page.locator("tbody");
  await expect(body.locator("tr")).toHaveCount(1);
  await expect(body).toContainText("Тройник DN160/110 45°");
  await expect(body).not.toContainText("₽");
  await page
    .getByRole("searchbox")
    .or(page.getByPlaceholder("Поиск по товарам"))
    .fill("demo-008");
  await page.getByText("Показать все товары").click();
  await page.getByPlaceholder("Поиск по товарам").fill("demo-008");
  await expect(body.locator("tr")).toHaveCount(1);
  await expect(body).toContainText("48 700 ₽");
});
test("Этапы заявки и оплата независимы, нет переполнения", async ({ page }) => {
  for (const width of [320, 390, 650, 768, 941, 1024, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    for (const step of [0, 1, 2, 3]) {
      await page.getByRole("combobox").selectOption(String(step));
      await expect(page.locator("li").nth(step)).toHaveAttribute(
        "aria-current",
        "step",
      );
      await expect(page.locator(".bill a")).toHaveCount(step ? 1 : 0);
      if (step) await expect(page.locator(".bill")).toContainText("Не оплачен");
      else await expect(page.locator("main")).not.toContainText("₽");
      expect(
        await page.evaluate(
          () =>
            document.body.scrollWidth <= innerWidth &&
            Array.from(document.querySelectorAll(".card")).every(
              (c) => c.scrollWidth <= c.clientWidth + 1,
            ),
        ),
      ).toBe(true);
    }
  }
});
