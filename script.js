let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

document.addEventListener("DOMContentLoaded", () => {

    updateWishlistCount();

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
            alert("Missing product data");
            return;
        }

        const exists = wishlist.find(item => item.name === name && item.link === link);

        if (!exists) {
            wishlist.push({ name, image, link });
            btn.innerText = "Saved";
            btn.disabled = true;
        }

        localStorage.setItem("wishlist", JSON.stringify(wishlist));
        updateWishlistCount();
    });

    renderWishlist();
});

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
        card.className = "wishlist-card";

        card.innerHTML = `
            <img src="${item.image}" style="cursor:pointer">
            <h4>${item.name}</h4>
            <button class="remove-btn">Remove</button>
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

// BUY BUTTON POPUP
document.addEventListener("click", function(e){

    if(e.target.classList.contains("buy-btn")){
        document.getElementById("orderPopup").style.display = "flex";
    }

    if(e.target.id === "closePopup"){
        document.getElementById("orderPopup").style.display = "none";
    }
});