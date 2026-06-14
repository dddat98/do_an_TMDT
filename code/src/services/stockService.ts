import axios from "axios";
import productService from "./productService";

const API = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

function getAuthHeaders() {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("fm_auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function reduceStock(
  productIds: number[],
  quantities: number[]
): Promise<boolean> {
  if (productIds.length !== quantities.length) {
    console.error("productIds and quantities length mismatch");
    return false;
  }

  try {
    for (let i = 0; i < productIds.length; i++) {
      await API.post(
        `/products/${productIds[i]}/adjust-stock`,
        { delta: -quantities[i] },
        { headers: getAuthHeaders() },
      );
    }
    return true;
  } catch {
    // Fallback: localStorage implementation
    return reduceStockLocal(productIds, quantities);
  }
}

async function restoreStock(
  productIds: number[],
  quantities: number[]
): Promise<void> {
  if (productIds.length !== quantities.length) {
    console.error("productIds and quantities length mismatch");
    return;
  }

  try {
    for (let i = 0; i < productIds.length; i++) {
      await API.post(
        `/products/${productIds[i]}/adjust-stock`,
        { delta: quantities[i] },
        { headers: getAuthHeaders() },
      );
    }
  } catch {
    // Fallback: localStorage implementation
    restoreStockLocal(productIds, quantities);
  }
}

async function getProductStock(productId: number): Promise<number> {
  const product = await productService.getProductById(productId);
  return product?.stock ?? 0;
}

function reduceStockLocal(productIds: number[], quantities: number[]): boolean {
  // Atomic transaction: validate all first, then reduce all
  if (!isBrowser()) return false;

  try {
    const products = JSON.parse(
      localStorage.getItem("fm_products") || "[]"
    ) as any[];

    // Step 1: Validate all products have sufficient stock
    for (let i = 0; i < productIds.length; i++) {
      const productId = productIds[i];
      const quantity = quantities[i];
      const product = products.find((p) => p.id === productId);

      if (!product) {
        console.warn(`Product ${productId} not found`);
        return false;
      }

      if (product.stock < quantity) {
        console.warn(
          `Product ${productId} has insufficient stock: ${product.stock} < ${quantity}`
        );
        return false;
      }
    }

    // Step 2: All validations passed, reduce stock for all
    for (let i = 0; i < productIds.length; i++) {
      const productId = productIds[i];
      const quantity = quantities[i];
      const product = products.find((p) => p.id === productId);

      if (product) {
        product.stock = Math.max(0, product.stock - quantity);
      }
    }

    // Step 3: Save updated products
    localStorage.setItem("fm_products", JSON.stringify(products));
    return true;
  } catch (err) {
    console.error("Error reducing stock locally:", err);
    return false;
  }
}

function restoreStockLocal(productIds: number[], quantities: number[]): void {
  if (!isBrowser()) return;

  try {
    const products = JSON.parse(
      localStorage.getItem("fm_products") || "[]"
    ) as any[];

    for (let i = 0; i < productIds.length; i++) {
      const productId = productIds[i];
      const quantity = quantities[i];
      const product = products.find((p) => p.id === productId);

      if (product) {
        product.stock = product.stock + quantity;
      }
    }

    localStorage.setItem("fm_products", JSON.stringify(products));
  } catch (err) {
    console.error("Error restoring stock locally:", err);
  }
}

function isBrowser() {
  return typeof window !== "undefined";
}

export default {
  reduceStock,
  restoreStock,
  getProductStock,
};

export { reduceStock, restoreStock, getProductStock };
