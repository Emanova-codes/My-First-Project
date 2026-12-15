const books = [
  { id: 1, 
  title: "رسائل من القرآن",
  author: "أدهم شرقاوي", 
  category: "تنمية ذاتية", 
  price: 180, 
  color: "#456b58", 
  symbol: "✦", 
  digital: false },
  
  { id: 2, 
  title: "رحلة إلى مركز الأرض", 
  author: "جول فيرن", 
  category: "روايات", 
  price: 145, 
  color: "#b77d55", 
  symbol: "⌁", 
  digital: true, 
  readUrl: "https://www.gutenberg.org/ebooks/18857" },
  
  { id: 3, 
  title: "عالم جديد شجاع", 
  author: "ألدوس هكسلي", 
  category: "روايات", 
  price: 210, 
  color: "#6c718c", 
  symbol: "❋", 
  digital: false },
  
  { id: 4, 
  title: "موجز تاريخ العالم", 
  author: "هـ. ج. ويلز", 
  category: "تاريخ", 
  price: 195, 
  color: "#a77b4d", 
  symbol: "⌂", 
  digital: true, 
  readUrl: "https://www.gutenberg.org/ebooks/35461" },
  
  { id: 5, 
  title: "حول العالم في 80 يومًا", 
  author: "جول فيرن", 
  category: "روايات", 
  price: 160, 
  color: "#3e6d79", 
  symbol: "◎", 
  digital: true, 
  readUrl: "https://www.gutenberg.org/ebooks/103" },
  
  { id: 6, 
  title: "العادات الذرية", 
  author: "جيمس كلير", 
  category: "تنمية ذاتية", 
  price: 230, 
  color: "#8a6659", 
  symbol: "✧", 
  digital: false },
  
  { id: 7, 
  title: "تاريخ موجز للزمن", 
  author: "ستيفن هوكينج", 
  category: "علوم", 
  price: 220, 
  color: "#424f70", 
  symbol: "☾", 
  digital: false },
  
  { id: 8, 
  title: "أصل الأنواع", 
  author: "تشارلز داروين", 
  category: "علوم",
  price: 175, 
  color: "#62765b",
  symbol: "❧", 
  digital: true, 
  readUrl: "https://www.gutenberg.org/ebooks/1228" }
];

const cart = [];
const byId = (id) => document.getElementById(id);

function makeCard(book, isLibrary = false) {
  const card = document.createElement("article");
  
  card.className = "book-card";
  
  const cover = document.createElement("div");
  
  cover.className = "book-cover";
  
  cover.style.background = `linear-gradient(145deg, ${book.color}, #263d35)`;
  
  cover.innerHTML = `<div><span class="cover-symbol">${book.symbol}</span><div class="cover-title"></div></div>`;
  
  cover.querySelector(".cover-title").textContent = book.title;
  
  const category = document.createElement("div");
  
  category.className = "book-category";
  
  category.textContent = book.category;
  
  const title = document.createElement("h3");
  
  title.textContent = book.title;
  
  const author = document.createElement("div");
  
  author.className = "book-author";
  
  author.textContent = `تأليف: ${book.author}`;
  
  const bottom = document.createElement("div");
  
  bottom.className = "book-bottom";
  
  if (isLibrary) {
    const free = document.createElement("span");
    
    free.className = "price";
    
    free.textContent = "قراءة مجانية";
    
    const read = document.createElement("button");
    
    read.className = "card-btn";
    
    read.textContent = "اقرأ الكتاب ↗";
    
    read.addEventListener("click", () => window.open(book.readUrl, "_blank", "noopener"));
    
    bottom.append(free, read);
    } else {
    const price = document.createElement("span");
    
    price.className = "price";
    
    price.textContent = `${book.price} جنيه`;
    
    const add = document.createElement("button");
    
    add.className = "card-btn";
    
    add.textContent = "أضف للسلة +";
    
    add.addEventListener("click", () => addToCart(book.id));
    
    bottom.append(price, add);
  }
  
  card.append(cover, category, title, author, bottom);
  return card;
}

function renderBooks() {
  const storeQuery = byId("store-search").value.trim().toLowerCase();
  
  const storeCategory = byId("store-category").value;
  
  const storeBooks = books.filter(b => (b.title + " " + b.author).toLowerCase().includes(storeQuery) && (storeCategory === "الكل" || b.category === storeCategory));
  
  byId("store-books").replaceChildren();
  
  if (!storeBooks.length) byId("store-books").innerHTML = '<p class="empty-state">لم نعثر على كتب مطابقة لبحثك.</p>';
  
  else storeBooks.forEach(book => byId("store-books").appendChild(makeCard(book)));

  const libraryQuery = byId("library-search").value.trim().toLowerCase();
  
  const libraryCategory = byId("library-category").value;
  
  const digitalBooks = books.filter(b => b.digital && (b.title + " " + b.author).toLowerCase().includes(libraryQuery) && (libraryCategory === "الكل" || b.category === libraryCategory));
  
  byId("library-books").replaceChildren();
  
  if (!digitalBooks.length) byId("library-books").innerHTML = '<p class="empty-state">لا توجد كتب رقمية مطابقة حاليًا.</p>';
  
  else digitalBooks.forEach(book => byId("library-books").appendChild(makeCard(book, true)));
}

function addToCart(id) {
  const book = books.find(b => b.id === id);
  
  const existing = cart.find(item => item.id === id);
  
  if (existing) existing.quantity += 1;
  
  else cart.push({ ...book, quantity: 1 });
  
  renderCart();
  
  showToast("تمت إضافة الكتاب إلى السلة");
}

function renderCart() {
  byId("cart-count").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  byId("cart-items").replaceChildren();
  
  if (!cart.length) {
    byId("cart-items").innerHTML = '<p class="empty-cart">سلتك فارغة حاليًا. أضف كتابًا من المتجر لتراه هنا.</p>';
  } else {
    cart.forEach(item => {
      const row = document.createElement("div");
      
      row.className = "cart-row";
      
      const info = document.createElement("div");
      
      const name = document.createElement("strong");
      
      name.textContent = item.title;
      
      const details = document.createElement("small");
      
      details.textContent = `${item.quantity} × ${item.price} جنيه`;
      
      info.append(name, details);
      
      const remove = document.createElement("button");
      
      remove.className = "remove-btn";
      
      remove.textContent = "حذف";
      
      remove.addEventListener("click", () => {
        const index = cart.findIndex(entry => entry.id === item.id);
        
        if (index !== -1) cart.splice(index, 1);
        
        renderCart();
      });
      
      row.append(info, remove);
      
      byId("cart-items").appendChild(row);
    });
  }
  
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  byId("cart-total").textContent = `${total} جنيه`;
}

let toastTimer;
function showToast(message) {
  const toast = byId("toast");
  
  toast.textContent = message;
  
  toast.classList.add("show");
  
  clearTimeout(toastTimer);
  
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

["store-search", "store-category", "library-search", "library-category"].forEach(id => {
  byId(id).addEventListener("input", renderBooks);
  
  byId(id).addEventListener("change", renderBooks);
});

byId("checkout-btn").addEventListener("click", () => {
  if (!cart.length) showToast("أضيفي كتابًا إلى السلة أولًا");
  
  else showToast("هذه نسخة تجريبية ولا يوجد دفع حقيقي");
});

byId("year").textContent = new Date().getFullYear();
renderBooks();
renderCart();
