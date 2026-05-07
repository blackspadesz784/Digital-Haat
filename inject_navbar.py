import os

navbar_html = """<nav class="navbar">
    <a href="index.html" class="nav-brand">🛒 Digital Haat</a>

    <div class="nav-links">
        <a href="index.html#home"><i class="fas fa-home"></i> Home</a>
        <a href="index.html#products"><i class="fas fa-store"></i> Shops</a>
        <a href="index.html#about"><i class="fas fa-info-circle"></i> About</a>
    </div>

    <!-- Search -->
    <div class="nav-search">
        <i class="fas fa-search search-icon"></i>
        <input type="text" id="searchBar" placeholder="Search products...">
        <div id="searchList" class="search-list"></div>
    </div>

    <div class="nav-right">
        <button class="wishlist-btn" onclick="location.href='wishlist.html'">
            <i class="fas fa-bookmark"></i> Saved <span class="wishlist-count">0</span>
        </button>
        <button class="btn btn-secondary" onclick="location.href='cart.html'" style="position:relative;padding:.5rem 1rem;">
            <i class="fas fa-shopping-cart"></i>
            <span class="cart-count" style="display:none">0</span>
        </button>
        <!-- Login/User Area -->
        <div id="nav-auth"></div>
    </div>
</nav>"""

js_code = f"""
// Ensure this runs and explicitly calls updateNav if available
document.addEventListener("DOMContentLoaded", function() {{
    const navbars = document.querySelectorAll('nav');
    if (navbars.length > 0) {{
        navbars.forEach(nav => {{
            if (nav.id !== 'no-replace') {{
                nav.outerHTML = `{navbar_html}`;
            }}
        }});
    }} else {{
        // If no nav exists, prepend to body
        const div = document.createElement('div');
        div.innerHTML = `{navbar_html}`;
        document.body.insertBefore(div.firstChild, document.body.firstChild);
    }}
    
    // Call updateNav to populate user info since this replaced the DOM
    if (typeof updateNav === 'function') {{
        updateNav();
    }}
}});
"""

with open('navbar.js', 'w', encoding='utf-8') as f:
    f.write(js_code)

html_files = [f for f in os.listdir('.') if f.endswith('.html')]
for f in html_files:
    content = open(f, encoding='utf-8').read()
    if 'navbar.js' not in content:
        content = content.replace('</body>', '<script src="navbar.js"></script>\n</body>')
        with open(f, 'w', encoding='utf-8') as file:
            file.write(content)
