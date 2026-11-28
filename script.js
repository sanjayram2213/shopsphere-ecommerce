const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    category: "Electronics",
  },
  {
    id: 2,
    name: "Smart Watch",
    price: 1999,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    category: "Electronics",
  },
  {
    id: 3,
    name: "Running Shoes",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    category: "Fashion",
  },
  {
    id: 4,
    name: "Backpack",
    price: 899,
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    category: "Fashion",
  },
  {
    id: 5,
    name: "Bluetooth Speaker",
    price: 999,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
    category: "Electronics",
  },
  {
    id: 6,
    name: "Sunglasses",
    price: 599,
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
    category: "Fashion",
  },
  {
    id: 7,
    name: "Power Bank",
    price: 1199,
    image:
      "https://images.unsplash.com/photo-1613070541337-b40942ee6527?auto=format&fit=crop&fm=jpg&q=80&w=800",
    category: "Electronics",
  },
  {
    id: 8,
    name: "Gaming Mouse",
    price: 799,
    image:
      "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=80",
    category: "Electronics",
  },
  {
    id: 9,
    name: "Laptop Stand",
    price: 999,
    image:
      "https://i5.walmartimages.com/asr/b9b2ea19-b5ca-454f-8682-7afb3a0d1c4e.b0a9f5e7c03b34f7857ccad62d79d206.jpeg"
,
    category: "Electronics",
  },
  {
    id: 10,
    name: "Casual Hoodie",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
    category: "Fashion",
  },
  {
    id: 11,
    name: "Leather Wallet",
    price: 699,
    image:
      "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
    category: "Fashion",
  },
  {
    id: 12,
    name: "Travel Bag",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    category: "Fashion",
  },
];

const descriptions = {
  1: "Enjoy clear sound and comfortable listening.",
  2: "Track your activity and stay connected.",
  3: "Comfortable shoes for everyday movement.",
  4: "Carry your essentials wherever you go.",
  5: "Enjoy your favourite music anywhere.",
  6: "A stylish accessory for everyday use.",
  7: "Keep your devices powered while travelling.",
  8: "A responsive mouse for everyday computing.",
  9: "Improve your desk setup and laptop comfort.",
  10: "A comfortable hoodie for casual outfits.",
  11: "Keep your everyday essentials organised.",
  12: "A practical bag for trips and travel.",
};

const STORAGE_KEYS = {
  cart: "shopsphere-cart",
  wishlist: "shopsphere-wishlist",
};

function loadSavedData(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn(`Could not read ${key} from localStorage.`, error);
    return [];
  }
}

function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.warn(`Could not save ${key} to localStorage.`, error);
  }
}

// Rebuild saved items from the trusted product catalogue.
// This also removes invalid IDs, altered prices and invalid quantities.
function normaliseCart(savedCart) {
  const result = [];
  savedCart.forEach((saved) => {
    const product = products.find((item) => item.id === Number(saved?.id));
    const quantity = Number(saved?.quantity);
    if (
      !product ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    )
      return;
    const existing = result.find((item) => item.id === product.id);
    if (existing)
      existing.quantity = Math.min(99, existing.quantity + quantity);
    else result.push({ ...product, quantity });
  });
  return result;
}

function normaliseWishlist(savedWishlist) {
  const ids = new Set();
  return savedWishlist
    .map((saved) => products.find((item) => item.id === Number(saved?.id)))
    .filter((product) => {
      if (!product || ids.has(product.id)) return false;
      ids.add(product.id);
      return true;
    });
}

let cart = normaliseCart(loadSavedData(STORAGE_KEYS.cart));
let wishlist = normaliseWishlist(loadSavedData(STORAGE_KEYS.wishlist));

const $ = (id) => document.getElementById(id);
const productList = $("product-list");
const cartItems = $("cart-items");
const totalElement = $("total");
const cartCount = $("cart-count");
const wishlistCount = $("wishlist-count");
const wishlistItems = $("wishlist-items");
const imagePreview = $("image-preview");

const money = (amount) => `₹${amount.toLocaleString("en-IN")}`;

function makeButton(label, action, id, className = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;
  button.dataset.id = String(id);
  if (className) button.className = className;
  return button;
}

function openImagePreview(src, name) {
  $("preview-image").src = src;
  $("preview-image").alt = name;
  $("preview-title").textContent = name;
  imagePreview.hidden = false;
  $("close-preview").focus();
}

function closeImagePreview() {
  imagePreview.hidden = true;
  $("preview-image").src = "";
}

$("close-preview").addEventListener("click", closeImagePreview);
imagePreview.addEventListener("click", (event) => {
  if (event.target === imagePreview) closeImagePreview();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeImagePreview();
});

function showView(view) {
  $("shop-view").hidden = view !== "shop";
  $("wishlist").hidden = view !== "wishlist";
  $("cart").hidden = view !== "cart";
  $("checkout").hidden = view !== "checkout";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("nav a[data-view]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showView(link.dataset.view);
  });
});

function displayProducts(items = products) {
  productList.replaceChildren();

  if (!items.length) {
    const empty = document.createElement("p");
    empty.textContent = "No products found. Try another search.";
    productList.appendChild(empty);
    return;
  }

  items.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";
    image.style.cursor = "zoom-in";
    image.addEventListener("click", () =>
      openImagePreview(product.image, product.name)
    );

    const name = document.createElement("h3");
    name.textContent = product.name;

    const rating = document.createElement("div");
    rating.className = "product-rating";
    const stars = document.createElement("span");
    stars.textContent = "★★★★☆";
    const ratingNote = document.createElement("small");
    ratingNote.textContent = "Demo rating";
    rating.append(stars, ratingNote);

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent =
      descriptions[product.id] || "Explore this product at ShopSphere.";

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = money(product.price);

    card.append(
      image,
      name,
      rating,
      description,
      price,
      makeButton("Add to Cart", "add-cart", product.id),
      makeButton("♥ Wishlist", "add-wishlist", product.id)
    );
    productList.appendChild(card);
  });
}

productList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === "add-cart") addToCart(id);
  if (button.dataset.action === "add-wishlist") addToWishlist(id);
});

function addToWishlist(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  if (wishlist.some((item) => item.id === id)) {
    alert("This product is already in your wishlist.");
    return;
  }
  wishlist.push(product);
  saveData(STORAGE_KEYS.wishlist, wishlist);
  displayWishlist();
  alert("Added to Wishlist!");
}

function displayWishlist() {
  wishlistCount.textContent = wishlist.length;
  wishlistItems.replaceChildren();

  if (!wishlist.length) {
    wishlistItems.textContent = "Your wishlist is empty.";
    return;
  }

  wishlist.forEach((item) => {
    const row = document.createElement("div");
    const text = document.createElement("p");
    text.textContent = `${item.name} - ${money(item.price)} `;
    row.append(text, makeButton("Remove", "remove-wishlist", item.id));
    wishlistItems.appendChild(row);
  });
}

wishlistItems.addEventListener("click", (event) => {
  const button = event.target.closest('button[data-action="remove-wishlist"]');
  if (button) removeFromWishlist(Number(button.dataset.id));
});

function removeFromWishlist(id) {
  wishlist = wishlist.filter((item) => item.id !== id);
  saveData(STORAGE_KEYS.wishlist, wishlist);
  displayWishlist();
}

function filterProducts() {
  const searchText = $("search-input").value.toLowerCase().trim();
  const selectedCategory = $("category-filter").value;
  const filtered = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchText);
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
  displayProducts(filtered);
}

$("search-input").addEventListener("input", filterProducts);
$("category-filter").addEventListener("change", filterProducts);

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    if (existing.quantity >= 99) {
      alert("Maximum quantity is 99.");
      return;
    }
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  updateCart();
}

function changeQuantity(id, amount) {
  const item = cart.find((product) => product.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter((product) => product.id !== id);
  if (item.quantity > 99) item.quantity = 99;
  updateCart();
}

function updateCart() {
  cartItems.replaceChildren();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = itemCount;

  if (!cart.length) {
    cartItems.textContent = "Your cart is empty.";
  } else {
    cart.forEach((item) => {
      const row = document.createElement("div");
      const details = document.createElement("p");
      details.textContent = `${item.name} - ${money(item.price)} | Quantity: ${ item.quantity } `;
      row.append(
        details,
        makeButton("−", "decrease-quantity", item.id),
        makeButton("+", "increase-quantity", item.id)
      );
      cartItems.appendChild(row);
    });
  }

  totalElement.textContent = `Total: ${money(total)}`;
  saveData(STORAGE_KEYS.cart, cart);
}

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === "increase-quantity") changeQuantity(id, 1);
  if (button.dataset.action === "decrease-quantity") changeQuantity(id, -1);
});

function showCheckout() {
  if (!cart.length) {
    alert("Your shopping cart is empty!");
    return;
  }

  const summary = $("checkout-summary");
  summary.replaceChildren();
  let total = 0;

  cart.forEach((item) => {
    const lineTotal = item.price * item.quantity;
    total += lineTotal;
    const row = document.createElement("p");
    row.textContent = `${item.name} × ${item.quantity} = ${money(lineTotal)}`;
    summary.appendChild(row);
  });

  $("checkout-total").textContent = `Total: ${money(total)}`;
  $("order-message").textContent = "";
  $("place-order-button").hidden = false;
  $("back-to-cart-button").hidden = false;
  showView("checkout");
}

function hideCheckout() {
  showView("cart");
}

function placeDemoOrder() {
  if (!cart.length) {
    alert("Your shopping cart is empty!");
    return;
  }

  const orderNumber = "SS" + Date.now().toString().slice(-6);
  $(
    "order-message"
  ).textContent = `Order placed successfully! Demo Order ID: ${orderNumber}. This is not a real payment or shipment.`;

  // Keep the confirmation visible. Do not navigate away from checkout.
  cart = [];
  updateCart();
  $("place-order-button").hidden = true;
  $("back-to-cart-button").hidden = true;
}

// Initial page setup
displayProducts();
updateCart();
displayWishlist();