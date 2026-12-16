const photos = [
    {
        id: 1,
        name: "سحر الطبيعة",
        category: "nature",
        image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=700"
    },
    {
        id: 2,
        name: "جمال الجبال",
        category: "travel",
        image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700"
    },
    {
        id: 3,
        name: "أضواء المدينة",
        category: "city",
        image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=700"
    },
    {
        id: 4,
        name: "ألوان الزهور",
        category: "art",
        image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700"
    },
    {
        id: 5,
        name: "هدوء البحر",
        category: "nature",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700"
    },
    {
        id: 6,
        name: "رحلة إلى الجبال",
        category: "travel",
        image: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=700"
    },
    {
        id: 7,
        name: "شوارع جميلة",
        category: "city",
        image: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=700"
    },
    {
        id: 8,
        name: "فن التصوير",
        category: "art",
        image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700"
    },
    {
        id: 9,
        name: "غروب الشمس",
        category: "nature",
        image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=700"
    }
];

const galleryGrid = document.getElementById("galleryGrid");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");

let currentFilter = "all";
let favorites = [];

function displayPhotos(items) {
    galleryGrid.innerHTML = "";

    if (items.length === 0) {
        galleryGrid.innerHTML = "<p>لا توجد صور مطابقة لبحثك.</p>";
        return;
    }

    items.forEach(photo => {
        const isFavorite = favorites.includes(photo.id);

        const card = document.createElement("div");
        card.className = "photo-card";

        card.innerHTML = `
            <img src="${photo.image}" alt="${photo.name}">
            <div class="photo-info">
                <h3>${photo.name}</h3>
                <button class="favorite-btn ${isFavorite ? "active" : ""}" data-id="${photo.id}">
                    ${isFavorite ? "♥" : "♡"}
                </button>
            </div>
        `;

        galleryGrid.appendChild(card);
    });
}

function filterPhotos() {
    const searchValue = searchInput.value.trim().toLowerCase();

    const filteredPhotos = photos.filter(photo => {
        const matchesCategory =
            currentFilter === "all" || photo.category === currentFilter;

        const matchesSearch =
            photo.name.toLowerCase().includes(searchValue);

        return matchesCategory && matchesSearch;
    });

    displayPhotos(filteredPhotos);
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        filterPhotos();
    });
});

searchInput.addEventListener("input", filterPhotos);

galleryGrid.addEventListener("click", event => {
    const favoriteButton = event.target.closest(".favorite-btn");

    if (!favoriteButton) return;

    const photoId = Number(favoriteButton.dataset.id);

    if (favorites.includes(photoId)) {
        favorites = favorites.filter(id => id !== photoId);
    } else {
        favorites.push(photoId);
    }

    filterPhotos();
});

document.getElementById("contactForm").addEventListener("submit", event => {
    event.preventDefault();

    document.getElementById("formMessage").textContent =
        "تم استلام رسالتك بنجاح!";

    event.target.reset();
});

displayPhotos(photos);
