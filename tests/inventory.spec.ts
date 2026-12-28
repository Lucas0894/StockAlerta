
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
        name: "Salida de mercadería"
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
    let releaseFirstResponse!: () => void;
    const firstResponse = new Promise<void>((resolve) => {
        releaseFirstResponse = resolve;
    });
    await page.route("**/products?*", async (route) => {
        const url = new URL(route.request().url());
        const search = url.searchParams.get("search");

        if (search !== "Crema" && search !== "Arroz") {
            await route.continue();
            return;
        }
        if (search === "Crema") {
            await firstResponse;
        }
        const product = {
            id: search === "Crema" ? 1 : 2,
            name: search === "Crema"
                ? "Crema de leche"
                : "Arroz integral",
            category: "Alimentos",
            minStock: 10,
            totalStock: 20,
            availableStock: 20,
            lowStock: false,
            hasExpired: false,
            hasExpiringSoon: false,
            batches: []
        };
        await route.fulfill({
            status: 200,
            json: {
                totalProducts: 1,
                totalPages: 1,
                currentPage: 1,
                products: [product],
                summary: {
                    total: 1,
                    lowStock: 0,
                    expiringSoon: 0,
                    expired: 0
                }
            }
        });
    });
    const firstRequest = page.waitForRequest((request) => {
        const url = new URL(request.url());
        return url.searchParams.get("search") === "Crema";
    });
    await searchInput.fill("Crema");
    const request = await firstRequest;
    const cancelled = page.waitForEvent("requestfailed", {
        predicate: (failedRequest) => failedRequest === request
    });
    await searchInput.fill("Arroz");
    await expect(page.getByRole("rowheader", {
        name: "Arroz integral"
    })).toBeVisible();
    releaseFirstResponse();
    await cancelled;
    await expect(page.getByRole("rowheader", {
        name: "Arroz integral"
    })).toBeVisible();
    await expect(page.getByRole("rowheader", {
        name: "Crema de leche"
    })).not.toBeVisible();
});