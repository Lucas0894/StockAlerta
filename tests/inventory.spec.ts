
import { test, expect } from "@playwright/test";

test("Crear producto, registrar entrada y salida y verificar el stock", async ({ page }) => {
    const productName = `Producto prueba ${Date.now()}`;
    await page.goto("/products");
    await page.getByRole("button", {
        name: "+ Nuevo producto"
    }).click();
    await page.getByLabel("Nombre").fill(productName);
    await page.locator("#productCategory").fill("Alimentos");
    await page.getByLabel("Stock mínimo").fill("10");
    await page.getByRole("button", {
        name: "Guardar producto"
    }).click();
    await expect(page.getByRole("heading", {
        name: "Registrar producto"
    })).not.toBeVisible();
    await page.getByLabel("Buscar producto").fill(productName);
    await expect(page.getByRole("rowheader", {
        name: productName
    })).toBeVisible();
    await page.getByRole("button", {
        name: `Registrar entrada de ${productName}`
    }).click();
    await page.getByLabel("Cantidad").fill("50");
    await page.getByRole("button", {
        name: "Registrar entrada",
        exact: true
    }).click();
    const productRow = page.getByRole("row").filter({
        hasText: productName
    })
    await expect(productRow.getByRole("cell", {
        name: "50",
        exact: true
    })).toBeVisible();
    await page.getByRole("button", {
        name: `Registrar salida de ${productName}`
    }).click();
    await page.getByLabel("cantidad").fill("10");
    await page.getByLabel("Seleccionar lote").selectOption({
        index: 1
    });
    await page.getByRole("button", {
        name: "Registrar salida",
        exact: true
    }).click();
    await expect(page.getByRole("heading", {
        name: "Salida de mercaderia"
    })).not.toBeVisible();
    await expect(productRow.getByRole("cell", {
        name: "40",
        exact: true
    })).toBeVisible();
    await page.reload();
    await expect(productRow.getByRole("cell", {
        name: "40",
        exact: true
    })).toBeVisible();
    await page.route("**/movements/out", async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 2000));

        await route.fulfill({
            status: 500,
            json: {
                error: "Error simulado al registrar la salida"
            }
        });
    });
    await page.getByRole("button", {
        name: `Registrar salida de ${productName}`
    }).click();
    await page.getByLabel("Cantidad").fill("10");
    await page.getByLabel("Seleccionar lote").selectOption({
        index: 1
    });
    await page.getByRole("button", {
        name: "Registrar salida",
        exact: true
    }).click();
    await expect(productRow.getByRole("cell", {
        name: "30",
        exact: true
    })).toBeVisible();
    await expect(page.getByText(
        "Error simulado al registrar la salida"
    )).toBeVisible();
    await expect(productRow.getByRole("cell", {
        name: "40",
        exact: true
    })).toBeVisible();
})

test("Mantener los resultados de la última búsqueda", async ({ page }) => {
    await page.goto("/products");
    const searchInput = page.getByLabel("Buscar producto");
    await page.route("**/products?*", async (route) => {
        const url = new URL(route.request().url());
        const search = url.searchParams.get("search");
        if (search === "Crema") {
            await new Promise((resolve) => setTimeout(resolve, 2000));
        }
        await route.continue();
    });
    const firstRequest = page.waitForRequest((request) => {
        const url = new URL(request.url());
        return url.searchParams.get("search") === "Crema";
    });
    await searchInput.fill("Crema");
    await firstRequest;
    await searchInput.fill("Arroz");
    await expect(page.getByRole("rowheader", {
        name: "Arroz integral"
    })).toBeVisible();
    await page.waitForTimeout(2500);
    await expect(page.getByRole("rowheader", {
        name: "Arroz integral"
    })).toBeVisible();
    await expect(page.getByRole("rowheader", {
        name: "Crema de leche"
    })).not.toBeVisible();

});