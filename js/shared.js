export const $ = (id) => document.getElementById(id);

const readJson = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const PRODUCTS_KEY = "products";
const RECENTLY_VIEWED_KEY = "recentlyViewed";
const CART_KEY = "cart";

export const getStoredProducts = () => readJson(PRODUCTS_KEY, []);

export const saveStoredProducts = (products) => {
  writeJson(PRODUCTS_KEY, products);
};

export const getRecentlyViewed = () => readJson(RECENTLY_VIEWED_KEY, []);

export const saveRecentlyViewed = (product) => {
  const updated = getRecentlyViewed().filter((item) => item.id !== product.id);

  updated.unshift(product);
  writeJson(RECENTLY_VIEWED_KEY, updated.slice(0, 6));
};

export const getCart = () => readJson(CART_KEY, []);

export const saveCart = (cart) => {
  writeJson(CART_KEY, cart);
};

export const addToCart = (productId, quantity = 1) => {
  const id = Number(productId);
  const amount = Number(quantity);

  if (!id || amount < 1) {
    return getCart();
  }

  const cart = getCart();
  const existingItem = cart.find((item) => item.id === id);

  if (existingItem) {
    existingItem.quantity += amount;
  } else {
    cart.push({ id, quantity: amount });
  }

  saveCart(cart);
  return cart;
};

export const updateCartQuantity = (productId, quantity) => {
  const id = Number(productId);
  const amount = Number(quantity);

  const updatedCart = getCart()
    .map((item) => (item.id === id ? { ...item, quantity: amount } : item))
    .filter((item) => item.quantity > 0);

  saveCart(updatedCart);
  return updatedCart;
};

export const removeFromCart = (productId) => {
  const id = Number(productId);
  const updatedCart = getCart().filter((item) => item.id !== id);

  saveCart(updatedCart);
  return updatedCart;
};

export const clearCart = () => {
  saveCart([]);
};

export const getCartCount = () => {
  return getCart().reduce((total, item) => total + item.quantity, 0);
};

export const getCartProducts = (products = getStoredProducts()) => {
  return getCart()
    .map((cartItem) => {
      const product = products.find((item) => item.id === cartItem.id);

      if (!product) {
        return null;
      }

      const price = Number(product.price || 0);

      return {
        ...product,
        quantity: cartItem.quantity,
        lineTotal: price * cartItem.quantity,
      };
    })
    .filter(Boolean);
};

export const getCartTotal = (products = getStoredProducts()) => {
  return getCartProducts(products).reduce(
    (total, item) => total + item.lineTotal,
    0
  );
};

const usdToSek = 9.38;

export const formatPrice = (price) => {
  const value = Math.round(Number(price || 0) * usdToSek * 100) / 100;

  return `${value.toLocaleString("sv-SE", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })} kr`;
};

export const getCategories = (products) => [
  "allt",
  ...new Set(products.map((product) => product.category).filter(Boolean)),
];

export const getFilteredProducts = (products, category) =>
  category === "allt"
    ? products
    : products.filter((product) => product.category === category);

export const getProductImage = (product) =>
  typeof product.image === "string" ? product.image : "";