import {
  addToCart,
  getCartCount,
  saveStoredProducts,
} from "./shared.js";
import { render, ui } from "./render.js";

const state = {
  products: [],
  selectedCategory: "allt",
};

const PRODUCTS_API = "https://fakestoreapi.samuelsson.sh/products";
const cartCount = document.getElementById("cart-count");

const renderCartCount = () => {
  if (!cartCount) {
    return;
  }

  cartCount.textContent = String(getCartCount());
};

async function loadItems() {
  if (ui.productList) {
    ui.productList.innerHTML =
      '<p class="rounded-2xl border-4 border-black bg-white p-4 font-bold shadow-[4px_4px_0_0_#000]">Laddar produkter...</p>';
  }

  try {
    const response = await fetch(PRODUCTS_API);

    if (!response.ok) {
      throw new Error("Could not load products");
    }

    const result = await response.json();

    state.products = Array.isArray(result)
      ? result
      : Array.isArray(result.data)
        ? result.data
        : [];

    saveStoredProducts(state.products);
    render(state);
  } catch (error) {
    console.error("Error loading items:", error);

    if (ui.productList) {
      ui.productList.innerHTML =
        '<p class="rounded-2xl border-4 border-black bg-white p-4 font-bold shadow-[4px_4px_0_0_#000]">Could not load products.</p>';
    }
  }
}

function setupPageEvents() {
  ui.categoryList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");

    if (!button) {
      return;
    }

    state.selectedCategory = button.dataset.category;
    render(state);
  });

  ui.productList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");

    if (!button) {
      return;
    }

    const productId = Number(button.dataset.add);
    const product = state.products.find((item) => item.id === productId);

    if (!product) {
      return;
    }

    addToCart(productId, 1);
    renderCartCount();
  });
}

setupPageEvents();
renderCartCount();
loadItems();