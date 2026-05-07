let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

document.addEventListener("DOMContentLoaded", () => {
    updateWishlistCount();

    // Inject Quantity Controls in all .product-card that don't have it
    const cards = document.querySelectorAll('.product-card');
    cards.forEach((card, index) => {
        const productId = card.dataset.id || `static-${index}`;
        card.dataset.id = productId;
        
        const priceRow = card.querySelector('.price-row');
        if (!priceRow) return;
        
        const priceSpan = priceRow.querySelector('.product-price');
        if (!priceSpan) return;
        
        const priceText = priceSpan.textContent.replace(/[^\d.]/g, '');
        const basePrice = parseFloat(priceText);
        
        priceSpan.id = `price-${productId}`;
        
        if (card.querySelector('.qty-control')) return;
        
        const qtyControl = document.createElement('div');
        qtyControl.className = 'qty-control';
        qtyControl.style.marginBottom = '1rem';
        qtyControl.innerHTML = `
            <button class="qty-btn" onclick="updateStaticQty('${productId}', -1, ${basePrice})">−</button>
            <span class="qty-display" id="qty-${productId}">1</span>
            <button class="qty-btn" onclick="updateStaticQty('${productId}', 1, ${basePrice})">+</button>
        `;
        
        const cardActions = card.querySelector('.card-actions');
        if (cardActions) {
            cardActions.parentNode.insertBefore(qtyControl, cardActions);
        }
    });

    // Inject Login Warning Popup
    if (!document.getElementById("loginWarningPopup")) {
        const loginWarning = document.createElement('div');
        loginWarning.id = 'loginWarningPopup';
        loginWarning.className = 'popup-overlay';
        loginWarning.style.display = 'none';
        loginWarning.innerHTML = `
            <div class="popup-box">
                <h2>⚠️ Login Required</h2>
                <p>Please login first to continue purchase.</p>
                <div style="display:flex;gap:1rem;justify-content:center;margin-top:1rem;">
                    <button id="closeLoginWarning" class="btn btn-secondary">Cancel</button>
                    <button class="btn btn-primary" onclick="location.href='auth.html'">Login</button>
                </div>
            </div>
        `;
        document.body.appendChild(loginWarning);
    }
    
    // Inject Order Popup if not exists
    if (!document.getElementById("orderPopup")) {
        const orderPopup = document.createElement('div');
        orderPopup.id = 'orderPopup';
        orderPopup.className = 'popup-overlay';
        orderPopup.style.display = 'none';
        orderPopup.innerHTML = `
            <div class="popup-box">
                <h2>✅ Order Accepted</h2>
                <p>Your order has been placed successfully.</p>
                <button id="closePopup" class="btn btn-primary" style="margin-top:.5rem;">OK</button>
            </div>
        `;
        document.body.appendChild(orderPopup);
    }

    // SAVE BUTTON CLICK
    document.addEventListener("click", (e) => {
        const btn = e.target.closest(".save-btn");
        if (!btn) return;

        const product = btn.closest(".pin-container");
        if (!product) return;

        const name = product.dataset.name;
        const image = product.dataset.image;
        const link = product.dataset.link;

        if (!name || !image || !link) {
            // alert("Missing product data");
            return;
        }

        const exists = wishlist.find(item => item.name === name && item.link === link);

        if (!exists) {
            wishlist.push({ name, image, link });
            btn.innerHTML = '<i class="fas fa-check"></i> Saved';
            btn.disabled = true;
        }

        localStorage.setItem("wishlist", JSON.stringify(wishlist));
        updateWishlistCount();
    });

    renderWishlist();
});

window.staticQtyMap = {};
window.updateStaticQty = function(productId, delta, basePrice) {
    window.staticQtyMap[productId] = Math.max(1, (window.staticQtyMap[productId] || 1) + delta);
    const qEl = document.getElementById(`qty-${productId}`);
    const pEl = document.getElementById(`price-${productId}`);
    if (qEl) qEl.textContent = window.staticQtyMap[productId];
    if (pEl) pEl.textContent = `₹${basePrice * window.staticQtyMap[productId]}`;
}

// UPDATE COUNT
function updateWishlistCount() {
    document.querySelectorAll(".wishlist-count").forEach(el => {
        el.innerText = wishlist.length;
    });
}

// RENDER WISHLIST
function renderWishlist() {
    const container = document.getElementById("wishlistContainer");
    const emptyMsg = document.getElementById("emptyMsg");

    if (!container) return;

    container.innerHTML = "";

    if (wishlist.length === 0) {
        if (emptyMsg) emptyMsg.style.display = "block";
        return;
    }

    if (emptyMsg) emptyMsg.style.display = "none";

    wishlist.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "wishlist-card pin-container";
        card.dataset.name = item.name;
        card.dataset.link = item.link;

        card.innerHTML = `
            <img src="${item.image}" style="cursor:pointer" alt="${item.name}">
            <h4>${item.name}</h4>
            <div class="card-actions" style="margin-top: 1rem;">
                <button class="btn btn-cart buy-btn" style="width: 100%;"><i class="fas fa-shopping-cart"></i> Buy</button>
                <button class="remove-btn" style="width: 100%; margin-top: 0.5rem; background: #ff4757; color: white; border: none; padding: 0.5rem; border-radius: 4px; cursor: pointer;">Remove</button>
            </div>
        `;

        // 👉 CLICK IMAGE → OPEN VENDOR PAGE
        card.querySelector("img").addEventListener("click", () => {
            window.location.href = item.link;
        });

        card.querySelector(".remove-btn").addEventListener("click", () => {
            wishlist.splice(index, 1);
            localStorage.setItem("wishlist", JSON.stringify(wishlist));
            renderWishlist();
            updateWishlistCount();
        });

        container.appendChild(card);
    });
}

// BUY BUTTON POPUP & LOGIN VALIDATION
document.addEventListener("click", function(e){
    const buyBtn = e.target.closest(".buy-btn");
    if(buyBtn){
        const user = Store.getUser();
        if (!user) {
            document.getElementById("loginWarningPopup").style.display = "flex";
            return;
        }
        document.getElementById("orderPopup").style.display = "flex";
    }

    if(e.target.id === "closePopup" || e.target.closest("#closePopup")){
        document.getElementById("orderPopup").style.display = "none";
    }
    
    if(e.target.id === "closeLoginWarning" || e.target.closest("#closeLoginWarning")){
        document.getElementById("loginWarningPopup").style.display = "none";
    }
});