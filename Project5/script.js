const flowers = [
  {
    name: "الورد الجوري",
    image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=700",
    colors: ["أحمر", "وردي", "أبيض", "أصفر"],
    meaning: "يرمز للحب والجمال."
  },
  {
    name: "التوليب",
    image: "https://images.unsplash.com/photo-1520763185298-1b434c919102?w=700",
    colors: ["أحمر", "أبيض", "وردي", "أصفر", "بنفسجي"],
    meaning: "يرمز للأناقة والبدايات الجديدة."
  },
  {
    name: "عباد الشمس",
    image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=700",
    colors: ["أصفر", "برتقالي"],
    meaning: "يرمز للتفاؤل والبهجة."
  },
  {
    name: "الأوركيد",
    image: "https://upload.wikimedia.org/wikipedia/commons/a/ab/White_Orchid.jpg",
    colors: ["أبيض", "وردي", "بنفسجي", "أصفر"],
    meaning: "يرمز للجمال والرقي."
  },
  {
    name: "الأقحوان",
    image: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=700",
    colors: ["أبيض", "أصفر", "وردي", "بنفسجي"],
    meaning: "يرمز للبهجة والصفاء."
  },
  {
    name: "الليلي",
    image: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?w=700",
    colors: ["أبيض", "وردي", "برتقالي", "أصفر"],
    meaning: "يرمز للنقاء والجمال."
  }
];

const container = document.getElementById("flowersContainer");
const search = document.getElementById("search");
const colorFilter = document.getElementById("colorFilter");

function displayFlowers() {
  const word = search.value.trim();
  const selectedColor = colorFilter.value;

  const filtered = flowers.filter(flower =>
    flower.name.includes(word) &&
    (selectedColor === "all" ||
    flower.colors.includes(selectedColor))
  );

  container.innerHTML = filtered.length
    ? filtered.map(flower => `
      <div class="flower-card">
        <img src="${flower.image}" alt="${flower.name}">
        <div class="flower-info">
          <h2>${flower.name}</h2>
          <p>${flower.meaning}</p>
          <h4>الألوان المتاحة:</h4>
          <div class="colors">
            ${flower.colors.map(color =>
              `<span class="color-tag">${color}</span>`
            ).join("")}
          </div>
        </div>
      </div>
    `).join("")
    : "<p>مفيش نتائج مطابقة 🌸";
}

search.addEventListener("input", displayFlowers);
colorFilter.addEventListener("change", displayFlowers);

displayFlowers();
