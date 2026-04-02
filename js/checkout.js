import {
  clearCart,
  formatPrice,
  getCart,
  getCartProducts,
  getCartTotal,
  getProductImage,
  getStoredProducts,
  removeFromCart,
  updateCartQuantity,
} from "./shared.js";

const checkoutProduct = document.getElementById("checkout-product");
const checkoutForm = document.getElementById("checkout-form");
const formMessage = document.getElementById("form-message");
const submitButton = checkoutForm?.querySelector('button[type="submit"]');

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const streetInput = document.getElementById("street");
const postalCodeInput = document.getElementById("postal-code");
const cityInput = document.getElementById("city");

const defaultInputClasses = [
  "border-black",
  "bg-yellow-100",
  "bg-blue-100",
];

const invalidInputClasses = ["border-red-600", "bg-pink-100"];

const setInputValid = (input) => {
  if (!input) {
    return;
  }

  input.classList.remove(...invalidInputClasses);
  input.classList.add("border-black");
};

const setInputInvalid = (input) => {
  if (!input) {
    return;
  }

  input.classList.remove("border-black");
  input.classList.add(...invalidInputClasses);
};

const fieldErrors = {
  name: document.getElementById("name-error"),
  email: document.getElementById("email-error"),
  phone: document.getElementById("phone-error"),
  street: document.getElementById("street-error"),
  postalCode: document.getElementById("postal-code-error"),
  city: document.getElementById("city-error"),
};

const renderCheckoutMessage = (message) => {
  if (!checkoutProduct) {
    return;
  }

  checkoutProduct.replaceChildren();

  const text = document.createElement("p");
  text.className =
    "rounded-2xl border-4 border-black bg-yellow-100 p-4 font-bold shadow-[4px_4px_0_0_#000]";
  text.textContent = message;

  checkoutProduct.appendChild(text);
};

const renderFormMessage = (message, success = false) => {
  if (!formMessage) {
    return;
  }

  formMessage.textContent = message;
  formMessage.className = [
    "mt-4 rounded-2xl border-4 border-black p-4 font-bold shadow-[4px_4px_0_0_#000]",
    success ? "bg-green-200 text-black" : "bg-pink-100 text-black",
  ].join(" ");
};

const clearFieldError = (fieldName) => {
  const errorElement = fieldErrors[fieldName];

  if (errorElement) {
    errorElement.textContent = "";
  }

  const inputs = {
    name: nameInput,
    email: emailInput,
    phone: phoneInput,
    street: streetInput,
    postalCode: postalCodeInput,
    city: cityInput,
  };

  setInputValid(inputs[fieldName]);
};

const setFieldError = (fieldName, message) => {
  const errorElement = fieldErrors[fieldName];

  if (errorElement) {
    errorElement.textContent = message;
  }

  const inputs = {
    name: nameInput,
    email: emailInput,
    phone: phoneInput,
    street: streetInput,
    postalCode: postalCodeInput,
    city: cityInput,
  };

  setInputInvalid(inputs[fieldName]);
};

const clearAllFieldErrors = () => {
  Object.keys(fieldErrors).forEach(clearFieldError);
};

const validateForm = () => {
  clearAllFieldErrors();

  const name = nameInput?.value.trim() ?? "";
  const email = emailInput?.value.trim() ?? "";
  const phone = phoneInput?.value.trim() ?? "";
  const street = streetInput?.value.trim() ?? "";
  const postalCode = postalCodeInput?.value.trim() ?? "";
  const city = cityInput?.value.trim() ?? "";

  let isValid = true;

  if (name.length < 2 || name.length > 50) {
    setFieldError("name", "Namnet måste vara mellan 2 och 50 tecken.");
    isValid = false;
  }

  if (!email) {
    setFieldError("email", "E-postadress måste fyllas i.");
    isValid = false;
  } else if (email.length > 50) {
    setFieldError("email", "E-postadressen får vara max 50 tecken.");
    isValid = false;
  } else if (!email.includes("@")) {
    setFieldError("email", 'E-postadressen måste innehålla "@".');
    isValid = false;
  }

  const phonePattern = /^[0-9\-()]+$/;

  if (!phone) {
    setFieldError("phone", "Telefonnummer måste fyllas i.");
    isValid = false;
  } else if (phone.length > 20) {
    setFieldError("phone", "Telefonnumret får vara max 20 tecken.");
    isValid = false;
  } else if (!phonePattern.test(phone)) {
    setFieldError(
      "phone",
      "Telefonnumret får bara innehålla siffror, bindestreck och parenteser."
    );
    isValid = false;
  }

  if (street.length < 2 || street.length > 50) {
    setFieldError(
      "street",
      "Gatuadressen måste vara mellan 2 och 50 tecken."
    );
    isValid = false;
  }

  if (!/^\d{5}$/.test(postalCode)) {
    setFieldError("postalCode", "Postnumret måste vara exakt 5 siffror.");
    isValid = false;
  }

  if (city.length < 2 || city.length > 20) {
    setFieldError("city", "Ort måste vara mellan 2 och 20 tecken.");
    isValid = false;
  }

  if (!isValid) {
    renderFormMessage("Rätta felen i formuläret.");
    return false;
  }

  return true;
};

const createActionButton = (label, action, productId, className) => {
  const button = document.createElement("button");

  button.type = "button";
  button.dataset.action = action;
  button.dataset.id = String(productId);
  button.className = className;
  button.textContent = label;

  return button;
};

const createCartCard = (product) => {
  const article = document.createElement("article");
  article.className =
    "rounded-3xl border-4 border-black bg-blue-100 p-5 shadow-[6px_6px_0_0_#000]";

  const row = document.createElement("div");
  row.className = "flex flex-col gap-4 sm:flex-row";

  const imageUrl = getProductImage(product);

  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = product.title ?? "Produktbild";
    img.className = "h-32 w-full object-contain sm:w-32";
    row.appendChild(img);
  }

  const content = document.createElement("div");
  content.className = "flex-1";

  const category = document.createElement("p");
  category.className = "text-xs font-black uppercase text-red-600";
  category.textContent = product.category ?? "okänd";

  const title = document.createElement("h3");
  title.className = "mt-1 text-lg font-black";
  title.textContent = product.title ?? "Okänd produkt";

  const price = document.createElement("p");
  price.className = "mt-2 text-sm font-bold text-gray-700";
  price.textContent = `Pris/st: ${formatPrice(product.price)}`;

  const controls = document.createElement("div");
  controls.className = "mt-4 flex flex-wrap items-center gap-3";

  const decreaseButton = createActionButton(
    "-",
    "decrease",
    product.id,
    "inline-flex h-10 w-10 items-center justify-center rounded-2xl border-4 border-black bg-white font-black shadow-[4px_4px_0_0_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
  );

  const quantity = document.createElement("span");
  quantity.className = "min-w-10 text-center text-lg font-black";
  quantity.textContent = String(product.quantity);

  const increaseButton = createActionButton(
    "+",
    "increase",
    product.id,
    "inline-flex h-10 w-10 items-center justify-center rounded-2xl border-4 border-black bg-white font-black shadow-[4px_4px_0_0_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
  );

  const removeButton = createActionButton(
    "Ta bort",
    "remove",
    product.id,
    "inline-flex items-center rounded-2xl border-4 border-black bg-pink-200 px-4 py-2 text-sm font-black text-black shadow-[4px_4px_0_0_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
  );

  const lineTotal = document.createElement("p");
  lineTotal.className = "text-lg font-black text-blue-700 sm:ml-auto";
  lineTotal.textContent = formatPrice(product.lineTotal);

  controls.appendChild(decreaseButton);
  controls.appendChild(quantity);
  controls.appendChild(increaseButton);
  controls.appendChild(removeButton);
  controls.appendChild(lineTotal);

  content.appendChild(category);
  content.appendChild(title);
  content.appendChild(price);
  content.appendChild(controls);

  row.appendChild(content);
  article.appendChild(row);

  return article;
};

const renderCart = () => {
  if (!checkoutProduct) {
    return;
  }

  checkoutProduct.replaceChildren();

  const products = getStoredProducts();

  if (!products.length) {
    submitButton?.setAttribute("disabled", "true");
    renderCheckoutMessage(
      "Kunde inte hitta produkter i localStorage. Gå tillbaka till startsidan först."
    );
    return;
  }

  const items = getCartProducts(products);

  if (!items.length) {
    submitButton?.setAttribute("disabled", "true");
    renderCheckoutMessage("Din kundvagn är tom.");
    return;
  }

  submitButton?.removeAttribute("disabled");

  const list = document.createElement("div");
  list.className = "space-y-4";

  items.forEach((product) => {
    list.appendChild(createCartCard(product));
  });

  const total = document.createElement("div");
  total.className =
    "mt-6 rounded-2xl border-4 border-black bg-yellow-100 p-4 text-xl font-black shadow-[4px_4px_0_0_#000]";
  total.textContent = `Totalt: ${formatPrice(getCartTotal(products))}`;

  checkoutProduct.appendChild(list);
  checkoutProduct.appendChild(total);
};

checkoutProduct?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");

  if (!button) {
    return;
  }

  const productId = Number(button.dataset.id);
  const action = button.dataset.action;
  const cartItem = getCart().find((item) => item.id === productId);

  if (action === "remove") {
    removeFromCart(productId);
  } else if (action === "increase" && cartItem) {
    updateCartQuantity(productId, cartItem.quantity + 1);
  } else if (action === "decrease" && cartItem) {
    updateCartQuantity(productId, cartItem.quantity - 1);
  }

  renderCart();
});

[
  ["name", nameInput],
  ["email", emailInput],
  ["phone", phoneInput],
  ["street", streetInput],
  ["postalCode", postalCodeInput],
  ["city", cityInput],
].forEach(([fieldName, input]) => {
  input?.addEventListener("input", () => {
    clearFieldError(fieldName);
  });
});

if (checkoutForm) {
  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!getCartProducts().length) {
      renderFormMessage("Din kundvagn är tom.");
      return;
    }

    if (!validateForm()) {
      return;
    }

    const total = formatPrice(getCartTotal());

    clearCart();
    checkoutForm.reset();
    clearAllFieldErrors();
    renderCart();
    renderFormMessage(`Köp genomfört. Totalt belopp: ${total}.`, true);
  });
}

document.title = "Checkout - Grupp 10";
renderFormMessage("Fyll i dina uppgifter för att slutföra köpet.");
renderCart();