"use strict";

// اختصار الوصول للعناصر
const $ = id => document.getElementById(id);

// التخزين المحلي
const store = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem("mawa_" + key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    localStorage.setItem("mawa_" + key, JSON.stringify(value));
  }
};

// حماية النصوص عند عرضها
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// رسائل التنبيه
function toast(message) {
  const box = $("toast");
  if (!box) return;

  box.textContent = message;
  box.classList.add("show");

  clearTimeout(window.mawaToastTimer);
  window.mawaToastTimer = setTimeout(() => {
    box.classList.remove("show");
  }, 2500);
}

// التنقل بين الصفحات
function showPage(pageId) {
  const pages = document.querySelectorAll(".page");

  pages.forEach(page => {
    page.classList.toggle("active", page.id === pageId);
  });

  document.querySelectorAll(".main-nav button").forEach(button => {
    button.classList.toggle(
      "active",
      button.getAttribute("onclick")?.includes(`'${pageId}'`)
    );
  });

  $("sidebar")?.classList.remove("open");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// القائمة الجانبية
$("menuBtn")?.addEventListener("click", () => {
  $("sidebar")?.classList.toggle("open");
});

// الوضع الليلي
function applyTheme() {
  const dark = store.get("darkMode", false);

  document.body.classList.toggle("dark", dark);

  if ($("themeToggle")) {
    $("themeToggle").textContent = dark ? "☀️" : "🌙";
  }
}

$("themeToggle")?.addEventListener("click", () => {
  const dark = !store.get("darkMode", false);
  store.set("darkMode", dark);
  applyTheme();
});

applyTheme();

// تاريخ اليوم
function renderDate() {
  const dateElement = $("todayDate");
  if (!dateElement) return;

  dateElement.textContent = new Date().toLocaleDateString("ar-EG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

renderDate();



// ==============================
// الصفحة الرئيسية
// ==============================

const dailyMessages = [
  "ابدئي يومك بذكر الله، ففي ذكره طمأنينة للقلوب.",
  "اجعلي القرآن رفيق يومك، ونورًا لقلبك.",
  "كل خطوة تقربين بها إلى الله هي خير.",
  "لا تنسي أن تستغفري الله في يومك.",
  "اللهم اجعل يومنا مليئًا بالخير والبركة."
];

function renderDailyMessage() {
  const message = $("dailyMessage");
  if (!message) return;

  const index = new Date().getDate() % dailyMessages.length;
  message.textContent = dailyMessages[index];
}

renderDailyMessage();

// ==============================
// الآية اليومية
// ==============================

const dailyVerses = [
  {
    text: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    source: "سورة الرعد - الآية 28"
  },
  {
    text: "وَهُوَ مَعَكُمْ أَيْنَ مَا كُنْتُمْ",
    source: "سورة الحديد - الآية 4"
  },
  {
    text: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    source: "سورة الشرح - الآية 5"
  }
];

function renderDailyVerse() {
  const index = new Date().getDate() % dailyVerses.length;
  const verse = dailyVerses[index];

  if ($("dailyVerse")) {
    $("dailyVerse").textContent = verse.text;
  }

  if ($("dailyVerseSource")) {
    $("dailyVerseSource").textContent = verse.source;
  }
}

renderDailyVerse();

// ==============================
// المفضلة
// ==============================

function getFavorites() {
  return store.get("favorites", []);
}

function addFavorite(item) {
  const favorites = getFavorites();

  const exists = favorites.some(favorite =>
    favorite.type === item.type &&
    favorite.id === item.id
  );

  if (exists) {
    toast("موجود بالفعل في المفضلة");
    return;
  }

  favorites.push(item);
  store.set("favorites", favorites);

  renderFavorites();
  toast("تمت الإضافة إلى المفضلة");
}

function removeFavorite(type, id) {
  const favorites = getFavorites().filter(item =>
    !(item.type === type && item.id === id)
  );

  store.set("favorites", favorites);
  renderFavorites();
  toast("تم الحذف من المفضلة");
}

// زر المفضلة متاح لجميع أقسام الموقع
function favoriteButton(item) {
  const active = getFavorites().some(saved =>
    saved.type === item.type && saved.id === item.id
  );
  const encoded = encodeURIComponent(JSON.stringify(item));

  return `
    <button
      class="favorite-toggle"
      type="button"
      onclick="toggleFavoriteEncoded('${encoded}')"
      aria-label="${active ? "إزالة من المفضلة" : "إضافة للمفضلة"}"
    >
      ${active ? "★" : "☆"}
    </button>
  `;
}

function toggleFavoriteEncoded(encoded) {
  try {
    const item = JSON.parse(decodeURIComponent(encoded));
    const exists = getFavorites().some(saved =>
      saved.type === item.type && saved.id === item.id
    );

    if (exists) {
      removeFavorite(item.type, item.id);
    } else {
      addFavorite(item);
    }

    document.querySelectorAll(".favorite-toggle").forEach(button => {
      if (button.getAttribute("onclick")?.includes(encoded)) {
        const active = getFavorites().some(saved =>
          saved.type === item.type && saved.id === item.id
        );
        button.textContent = active ? "★" : "☆";
        button.setAttribute(
          "aria-label",
          active ? "إزالة من المفضلة" : "إضافة للمفضلة"
        );
      }
    });
  } catch (error) {
    console.error("Favorites error:", error);
    toast("تعذر تحديث المفضلة");
  }
}

function openFavorite(encodedId) {
  const id = decodeURIComponent(encodedId);
  const item = getFavorites().find(saved => saved.id === id);
  if (!item) {
    toast("العنصر غير موجود");
    return;
  }

  if (item.type === "surah") {
    openSurah(item.number, 1);
  } else if (item.type === "ayah") {
    openSurah(item.number, item.ayahNumber);
  } else if (item.type === "hadith") {
    openHadith(item.number);
  } else if (item.type === "adhkar") {
    showPage("adhkar");
    if ($("adhkarSearch")) $("adhkarSearch").value = item.text || "";
    renderAdhkar();
  } else if (item.type === "book") {
    if (item.url) window.open(item.url, "_blank", "noopener,noreferrer");
    else toast("رابط الكتاب غير متاح");
  }
}

function renderFavorites() {
  const container = $("favoritesContent");
  if (!container) return;

  const favorites = getFavorites();

  if (!favorites.length) {
    container.innerHTML = `
      <div class="panel">
        <p>لم تضيفي أي عناصر إلى المفضلة بعد.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = favorites.map((item, index) => `
    <article class="panel">
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.type)}</p>

      <button class="btn secondary"
        data-remove-favorite="${index}">
        إزالة من المفضلة
      </button>
    </article>
  `).join("");

  container.querySelectorAll("[data-remove-favorite]")
    .forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.removeFavorite);
        const item = favorites[index];

        removeFavorite(item.type, item.id);
      });
    });
}

// تحديث المفضلة عند فتح صفحتها
document.querySelectorAll(".main-nav button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.getAttribute("onclick")?.includes("'favorites'")) {
      renderFavorites();
    }
  });
});

renderFavorites();






// ======================================
// القرآن الكريم
// ======================================

let allSurahs = [];
let currentSurah = null;

// عناصر الصفحة
const quranAudio = $("quranAudio");

// تحميل قائمة السور
async function loadSurahs() {
  const list = $("surahList");

  if (!list) return;

  list.innerHTML = "<p>جاري تحميل سور القرآن الكريم...</p>";

  try {
    const response = await fetch(
      "https://api.alquran.cloud/v1/surah"
    );

    const result = await response.json();

    if (result.code !== 200) {
      throw new Error("تعذر تحميل السور");
    }

    allSurahs = result.data;
renderSurahs(allSurahs);
renderTafsirSurahs();

  } catch (error) {
    console.error(error);
    list.innerHTML =
      "<p>تعذر تحميل السور. تأكدي من اتصال الإنترنت.</p>";
  }
}

// عرض السور
function renderSurahs(surahs) {
  const list = $("surahList");

  if (!list) return;

  if (!surahs.length) {
    list.innerHTML = "<p>لم يتم العثور على سورة.</p>";
    return;
  }

  list.innerHTML = surahs.map(surah => `
    <button
      class="surah-card"
      onclick="openSurah(${surah.number})"
    >
      <span class="surah-number">${surah.number}</span>

      <span class="surah-name">${surah.name}</span>

      <span class="surah-details">
        ${surah.numberOfAyahs} آية
      </span>
    </button>
  `).join("");
}

// البحث عن سورة
$("surahSearch")?.addEventListener("input", event => {
  const search = event.target.value.trim();

  const filtered = allSurahs.filter(surah =>
    surah.name.includes(search) ||
    surah.englishName.toLowerCase().includes(search.toLowerCase()) ||
    String(surah.number) === search
  );

  renderSurahs(filtered);
});

// فتح السورة في صفحة مستقلة
async function openSurah(number, startAyah = 1) {
  try {
    $("ayahContainer").innerHTML =
      "<p>جاري تحميل آيات السورة...</p>";

    showPage("surahReading");

    const response = await fetch(
      `https://api.alquran.cloud/v1/surah/${number}`
    );

    const result = await response.json();

    if (result.code !== 200) {
      throw new Error("تعذر تحميل السورة");
    }

    const surah = result.data;
    currentSurah = surah;
    currentAyahIndex = startAyah;

    $("quranContent").textContent = surah.name;

    $("surahInfo").textContent =
      `${surah.revelationType === "Meccan" ? "مكية" : "مدنية"} - ${surah.numberOfAyahs} آية`;

$("ayahContainer").innerHTML = `
  <div class="surah-favorite-area">
    ${favoriteButton({
      id: `surah-${surah.number}`,
      type: "surah",
      category: "القرآن الكريم",
      title: surah.name,
      subtitle: `${surah.numberOfAyahs} آية`,
      number: surah.number
    })}
  </div>

  <div class="mushaf-text">
    ${surah.ayahs.map(ayah => `
      <span
        class="mushaf-ayah"
        id="ayah-${ayah.numberInSurah}"
      >
        ${ayah.text}

        ${favoriteButton({
          id: `ayah-${surah.number}-${ayah.numberInSurah}`,
          type: "ayah",
          category: "آيات قرآنية",
          title: `${surah.name} - الآية ${ayah.numberInSurah}`,
          subtitle: ayah.text,
          number: surah.number,
          ayahNumber: ayah.numberInSurah
        })}

        <button
          class="ayah-number"
          onclick="playAyah(${ayah.number}, ${ayah.numberInSurah})"
          title="استماع للآية ${ayah.numberInSurah}"
        >
          ۝${ayah.numberInSurah}
        </button>
      </span>
    `).join(" ")}
  </div>
`;
    store.set("quranLastRead", {
      surahNumber: surah.number,
      surahName: surah.name,
      ayahNumber: startAyah
    });

    renderLastRead();
   goToAyah(startAyah);
   
   
   
    setTimeout(() => {
      const ayah = document.getElementById(
        `ayah-${startAyah}`
      );

      if (ayah) {
        ayah.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }
    }, 250);

  } catch (error) {
    console.error(error);

    $("ayahContainer").innerHTML =
      "<p>حدث خطأ أثناء تحميل السورة. حاولي مرة أخرى.</p>";
  }
}

// الرجوع إلى قائمة السور
$("backToSurahs")?.addEventListener("click", () => {
  showPage("quran");
});

// تسجيل آخر قراءة
function renderLastRead() {
  const saved = store.get("quranLastRead");
  const container = $("quranLastRead");

  if (!container) return;

  if (!saved) {
    container.textContent =
      "لم يتم تسجيل قراءة بعد.";
    return;
  }

  container.innerHTML = `
    <p>
      آخر قراءة: ${saved.surahName}
      - الآية ${saved.ayahNumber}
    </p>

    <button class="btn" id="continueReading">
      متابعة القراءة
    </button>
  `;

  $("continueReading").addEventListener("click", () => {
    openSurah(
      saved.surahNumber,
      saved.ayahNumber
    );
  });
}

 // ======================================
 // مشغل القرآن الكريم
 // ======================================

let fullSurahPlaying = false;

// حفظ القارئ المختار
const savedReader = store.get("quranReader", "ar.alafasy");

if ($("quranReader")) {
  $("quranReader").value = savedReader;
}

$("quranReader")?.addEventListener("change", event => {
  store.set("quranReader", event.target.value);
});

// تشغيل آية واحدة أو آية ضمن تشغيل السورة
async function playAyah(
  ayahNumber,
  surahAyahNumber = 1,
  fromPlaylist = false
) {
  if (!quranAudio || !currentSurah) return;

  if (!fromPlaylist) {
    fullSurahPlaying = false;
    repeatActive = false;
    currentAyahIndex = surahAyahNumber;
    goToAyah(surahAyahNumber);
  }

  const reader = $("quranReader")?.value || "ar.alafasy";
  const status = $("audioStatus");
  const progressText = $("audioProgressText");

  try {
    if (status) status.textContent = "جاري تحميل التلاوة...";

    const response = await fetch(
      `https://api.alquran.cloud/v1/ayah/${ayahNumber}/${encodeURIComponent(reader)}`
    );

    if (!response.ok) throw new Error("تعذر الوصول إلى مصدر التلاوة");

    const result = await response.json();
    if (result.code !== 200 || !result.data?.audio) {
      throw new Error("رابط التلاوة غير متاح");
    }

    quranAudio.pause();
    quranAudio.src = result.data.audio;
    quranAudio.load();
    await quranAudio.play();

    if (status) {
      status.textContent =
        `جاري تشغيل ${currentSurah.name} - الآية ${surahAyahNumber}`;
    }

    if (progressText) {
      progressText.textContent =
        `الآية ${surahAyahNumber} من ${currentSurah.numberOfAyahs}`;
    }

    updateAyahNavigation();
  } catch (error) {
    console.error("Quran audio error:", error);
    if (status) {
      status.textContent =
        "تعذر تشغيل التلاوة. تأكدي من اتصال الإنترنت ثم حاولي مرة أخرى.";
    }
  }
}

// تشغيل السورة كاملة
$("playFullSurah")?.addEventListener("click", () => {
  if (!currentSurah) {
    $("audioStatus").textContent =
      "افتحي سورة أولًا.";
    return;
  }

  fullSurahPlaying = true;

  const ayah = currentSurah.ayahs[currentAyahIndex - 1];

  if (ayah) {
    playAyah(
      ayah.number,
      currentAyahIndex,
      true
    );
  }
});


// ======================================
// نظام تكرار الآيات
// ======================================

let repeatActive = false;
let repeatStartAyah = 1;
let repeatEndAyah = 1;
let repeatCount = 3;
let repeatRound = 1;

// بدء التكرار
$("startRepeat")?.addEventListener("click", () => {
  if (!currentSurah) {
    $("repeatStatus").textContent =
      "افتحي سورة أولًا.";
    return;
  }

  const start = Number($("repeatStart").value);
  const end = Number($("repeatEnd").value);
  const count = Number($("repeatCount").value);

  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 1 ||
    end < start ||
    end > currentSurah.numberOfAyahs
  ) {
    $("repeatStatus").textContent =
      "راجعي أرقام الآيات، واختاري مدى صحيحًا.";
    return;
  }

  repeatStartAyah = start;
  repeatEndAyah = end;
  repeatCount = count;
  repeatRound = 1;

  repeatActive = true;
  fullSurahPlaying = false;

  currentAyahIndex = repeatStartAyah;

  goToAyah(currentAyahIndex);

  $("repeatStatus").textContent =
    `التكرار رقم 1 من ${repeatCount === 0 ? "∞" : repeatCount}`;

  const ayah =
    currentSurah.ayahs[currentAyahIndex - 1];

  playAyah(ayah.number, currentAyahIndex, true);
});

// إيقاف التكرار
function stopAyahRepeat() {
  repeatActive = false;

  $("repeatStatus").textContent =
    "تم إيقاف التكرار.";

  if (quranAudio) {
    quranAudio.pause();
  }
}

$("stopRepeat")?.addEventListener("click", stopAyahRepeat);

// الانتقال بعد انتهاء كل آية
quranAudio?.addEventListener("ended", () => {

  // وضع التكرار
  if (repeatActive && currentSurah) {

    if (currentAyahIndex < repeatEndAyah) {
      currentAyahIndex++;
    } else {
      repeatRound++;

      if (repeatCount !== 0 && repeatRound > repeatCount) {
        repeatActive = false;

        $("repeatStatus").textContent =
          "اكتمل التكرار بنجاح.";

        $("audioStatus").textContent =
          "انتهى التكرار.";

        return;
      }

      currentAyahIndex = repeatStartAyah;
    }

    goToAyah(currentAyahIndex);

    $("repeatStatus").textContent =
      `التكرار رقم ${repeatRound} من ${repeatCount === 0 ? "∞" : repeatCount}`;

    const ayah =
      currentSurah.ayahs[currentAyahIndex - 1];

    playAyah(ayah.number, currentAyahIndex, true);

    return;
  }

  // وضع تشغيل السورة كاملة
  if (!fullSurahPlaying || !currentSurah) {
    $("audioStatus").textContent = "انتهت الآية.";
    return;
  }

  if (currentAyahIndex < currentSurah.numberOfAyahs) {
    currentAyahIndex++;

    const nextAyah =
      currentSurah.ayahs[currentAyahIndex - 1];

    goToAyah(currentAyahIndex);

    playAyah(nextAyah.number, currentAyahIndex, true);

  } else {
    fullSurahPlaying = false;

    $("audioStatus").textContent =
      "اكتملت تلاوة السورة.";

    $("audioProgressText").textContent =
      "انتهت السورة كاملة.";
  }
});


// إيقاف مؤقت
$("pauseQuran")?.addEventListener("click", () => {
  if (!quranAudio) return;

  if (!quranAudio.paused) {
    quranAudio.pause();

    $("audioStatus").textContent =
      "التلاوة متوقفة مؤقتًا.";
  }
});

// إيقاف التلاوة
$("stopQuranAudio")?.addEventListener("click", () => {
  if (!quranAudio) return;

  fullSurahPlaying = false;
repeatActive = false;

  quranAudio.pause();
  quranAudio.currentTime = 0;

  $("audioStatus").textContent =
    "تم إيقاف التلاوة.";

  $("audioProgressText").textContent =
    "لم تبدأ التلاوة بعد.";
});


// تحديث تقدم السورة بالكامل
quranAudio?.addEventListener("timeupdate", () => {
  if (!quranAudio.duration || !currentSurah) return;

  const currentAyah = currentSurah.ayahs[currentAyahIndex - 1];

  const progress =
    ((currentAyahIndex - 1 +
      quranAudio.currentTime / quranAudio.duration) /
      currentSurah.numberOfAyahs) * 100;

  $("audioProgress").value = progress;

  $("audioProgressText").textContent =
    `الآية ${currentAyahIndex} من ${currentSurah.numberOfAyahs} - ${Math.floor(progress)}%`;
});

// عند حدوث خطأ في الصوت
quranAudio?.addEventListener("error", () => {
  $("audioStatus").textContent =
    "تعذر تحميل الملف الصوتي.";
});


// تشغيل قائمة السور وعرض آخر قراءة
loadSurahs();
renderLastRead();





// ======================================
// التنقل بين الآيات
// ======================================

let currentAyahIndex = 1;

function updateAyahNavigation() {
  if (!currentSurah) return;

  const total = currentSurah.numberOfAyahs;

  $("currentAyahInfo").textContent =
    `الآية ${currentAyahIndex} من ${total}`;

  $("prevAyah").disabled = currentAyahIndex <= 1;
  $("nextAyah").disabled = currentAyahIndex >= total;
}

function goToAyah(index) {
  if (!currentSurah) return;

  const total = currentSurah.numberOfAyahs;

  if (index < 1 || index > total) return;

  currentAyahIndex = index;

  const ayah = document.getElementById(
    `ayah-${index}`
  );

  document.querySelectorAll(".ayah-card").forEach(card => {
    card.classList.remove("active-ayah");
  });

  if (ayah) {
    ayah.classList.add("active-ayah");

    ayah.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  store.set("quranLastRead", {
    surahNumber: currentSurah.number,
    surahName: currentSurah.name,
    ayahNumber: index
  });

  $("quranLastRead") && renderLastRead();

  updateAyahNavigation();
}

$("prevAyah")?.addEventListener("click", () => {
  goToAyah(currentAyahIndex - 1);
});

$("nextAyah")?.addEventListener("click", () => {
  goToAyah(currentAyahIndex + 1);
});

// حفظ موضع التلاوة
function saveQuranPosition() {
  if (!currentSurah) return;

  store.set("quranLastRead", {
    surahNumber: currentSurah.number,
    surahName: currentSurah.name,
    ayahNumber: currentAyahIndex
  });
}

// استكمال التلاوة
$("resumeQuran")?.addEventListener("click", () => {
  const saved = store.get("quranLastRead");

  if (!saved) {
    $("audioStatus").textContent =
      "لا يوجد موضع قراءة محفوظ.";
    return;
  }

  if (currentSurah?.number === saved.surahNumber) {
    currentAyahIndex = saved.ayahNumber;

    goToAyah(currentAyahIndex);

    fullSurahPlaying = true;

    const ayah =
      currentSurah.ayahs[currentAyahIndex - 1];

    playAyah(ayah.number, currentAyahIndex, true);

  } else {
    openSurah(saved.surahNumber, saved.ayahNumber);

    setTimeout(() => {
      if (!currentSurah) return;

      const ayah =
        currentSurah.ayahs[currentAyahIndex - 1];

      if (ayah) {
        fullSurahPlaying = true;

        playAyah(
          ayah.number,
          currentAyahIndex,
          true
        );
      }
    }, 1000);
  }
});


// ======================================
// تفسير القرآن الكريم
// ======================================

let tafsirEditions = [];

// تحميل السور في قائمة التفسير
function renderTafsirSurahs() {
  const select = $("tafsirSurah");

  if (!select || !allSurahs.length) return;

  const previousValue = select.value;

  select.innerHTML = `
    <option value="">اختاري السورة</option>
    ${allSurahs.map(surah => `
      <option value="${surah.number}">
        ${escapeHTML(surah.name)}
      </option>
    `).join("")}
  `;

  if (previousValue) {
    select.value = previousValue;
  }
}

// تحميل مصادر التفسير العربية المتاحة
async function loadTafsirEditions() {
  const select = $("tafsirEdition");

  if (!select) return;

  select.innerHTML = `
    <option value="">جاري تحميل كتب التفسير...</option>
  `;

  try {
    const response = await fetch(
      "https://api.alquran.cloud/v1/edition/type/tafsir"
    );

    if (!response.ok) {
      throw new Error("فشل الاتصال بمصدر التفسير");
    }

    const result = await response.json();

    if (result.code !== 200 || !Array.isArray(result.data)) {
      throw new Error("قائمة التفاسير غير متاحة");
    }

    tafsirEditions = result.data.filter(edition =>
      edition.language === "ar" &&
      edition.format === "text"
    );

    if (!tafsirEditions.length) {
      throw new Error("لا توجد تفاسير عربية متاحة");
    }

    select.innerHTML = `
      <option value="">اختاري كتاب التفسير</option>
      ${tafsirEditions.map(edition => `
        <option value="${escapeHTML(edition.identifier)}">
          ${escapeHTML(edition.name || edition.englishName)}
        </option>
      `).join("")}
    `;

    const savedEdition = store.get("tafsirEdition", "");

    if (
      savedEdition &&
      tafsirEditions.some(item => item.identifier === savedEdition)
    ) {
      select.value = savedEdition;
    }

  } catch (error) {
    console.error("Tafsir editions error:", error);

    select.innerHTML = `
      <option value="">تعذر تحميل كتب التفسير</option>
    `;

    $("tafsirStatus").textContent =
      "تعذر تحميل المصادر. تأكدي من اتصال الإنترنت.";
  }
}

// تغيير طريقة العرض
$("tafsirMode")?.addEventListener("change", () => {
  const mode = $("tafsirMode").value;

  $("tafsirAyahGroup").hidden = mode === "surah";
});

// تحديث الحد الأقصى لرقم الآية
$("tafsirSurah")?.addEventListener("change", () => {
  const surahNumber = Number($("tafsirSurah").value);

  const surah = allSurahs.find(item =>
    item.number === surahNumber
  );

  const input = $("tafsirAyah");

  if (!surah || !input) return;

  input.max = surah.numberOfAyahs;
  input.value = 1;
});

// إنشاء بطاقة آية وتفسيرها
function createTafsirCard(ayah, tafsir, index) {
  const card = document.createElement("article");

  card.className = "tafsir-ayah-card";

  const number = document.createElement("p");
  number.className = "tafsir-ayah-number";
  number.textContent = `الآية ${index}`;

  const quranText = document.createElement("p");
  quranText.className = "tafsir-ayah-text";
  quranText.textContent = ayah;

  const divider = document.createElement("div");
  divider.className = "tafsir-divider";

  const title = document.createElement("p");
  title.className = "tafsir-explanation-title";
  title.textContent = "التفسير";

  const explanation = document.createElement("p");
  explanation.className = "tafsir-explanation";
  explanation.textContent = tafsir;

  card.append(
    number,
    quranText,
    divider,
    title,
    explanation
  );

  return card;
}

// عرض تفسير آية واحدة
async function loadSingleAyahTafsir(
  surahNumber,
  ayahNumber,
  edition
) {
  const reference = `${surahNumber}:${ayahNumber}`;

  const [quranResponse, tafsirResponse] = await Promise.all([
    fetch(
      `https://api.alquran.cloud/v1/ayah/${reference}`
    ),

    fetch(
      `https://api.alquran.cloud/v1/ayah/${reference}/${encodeURIComponent(edition)}`
    )
  ]);

  if (!quranResponse.ok || !tafsirResponse.ok) {
    throw new Error("تعذر تحميل الآية أو تفسيرها");
  }

  const quranResult = await quranResponse.json();
  const tafsirResult = await tafsirResponse.json();

  if (
    quranResult.code !== 200 ||
    tafsirResult.code !== 200
  ) {
    throw new Error("البيانات غير متاحة");
  }

  return {
    quran: quranResult.data.text,
    tafsir: tafsirResult.data.text
  };
}

// عرض تفسير السورة كاملة
async function loadFullSurahTafsir(
  surahNumber,
  edition
) {
  const [quranResponse, tafsirResponse] = await Promise.all([
    fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}`
    ),

    fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/${encodeURIComponent(edition)}`
    )
  ]);

  if (!quranResponse.ok || !tafsirResponse.ok) {
    throw new Error("تعذر تحميل السورة أو تفسيرها");
  }

  const quranResult = await quranResponse.json();
  const tafsirResult = await tafsirResponse.json();

  if (
    quranResult.code !== 200 ||
    tafsirResult.code !== 200
  ) {
    throw new Error("بيانات السورة غير متاحة");
  }

  return {
    quran: quranResult.data,
    tafsir: tafsirResult.data
  };
}

// عرض التفسير
async function showSelectedTafsir() {
  const surahNumber = Number($("tafsirSurah").value);
  const ayahNumber = Number($("tafsirAyah").value);
  const edition = $("tafsirEdition").value;
  const mode = $("tafsirMode").value;

  const results = $("tafsirResults");
  const content = $("tafsirResultContent");
  const status = $("tafsirStatus");

  const surah = allSurahs.find(item =>
    item.number === surahNumber
  );

  if (!surah) {
    toast("اختاري السورة أولًا");
    return;
  }

  if (!edition) {
    toast("اختاري كتاب التفسير");
    return;
  }

  if (!tafsirEditions.some(item =>
    item.identifier === edition
  )) {
    toast("مصدر التفسير المختار غير متاح");
    return;
  }

  if (mode === "ayah") {
    if (
      !Number.isInteger(ayahNumber) ||
      ayahNumber < 1 ||
      ayahNumber > surah.numberOfAyahs
    ) {
      toast("رقم الآية غير صحيح");
      return;
    }
  }

  const selectedEdition = tafsirEditions.find(item =>
    item.identifier === edition
  );

  store.set("tafsirEdition", edition);

  results.hidden = false;
  content.innerHTML = "";

  $("tafsirResultTitle").textContent =
    `تفسير سورة ${surah.name}`;

  $("tafsirResultSource").textContent =
    `المصدر: ${selectedEdition.name || selectedEdition.englishName}`;

  status.textContent = "جاري تحميل التفسير...";

  try {
    if (mode === "ayah") {
      const data = await loadSingleAyahTafsir(
        surahNumber,
        ayahNumber,
        edition
      );

      content.appendChild(
        createTafsirCard(
          data.quran,
          data.tafsir,
          ayahNumber
        )
      );

      $("tafsirResultTitle").textContent =
        `سورة ${surah.name} - الآية ${ayahNumber}`;

      status.textContent = "تم تحميل التفسير بنجاح.";

    } else {
      const data = await loadFullSurahTafsir(
        surahNumber,
        edition
      );

      const quranAyahs = data.quran.ayahs;
      const tafsirAyahs = data.tafsir.ayahs;

      if (
        !quranAyahs ||
        !tafsirAyahs ||
        quranAyahs.length !== tafsirAyahs.length
      ) {
        throw new Error("عدد الآيات غير متطابق بين المصدرين");
      }

      const fragment = document.createDocumentFragment();

      quranAyahs.forEach((ayah, index) => {
        const tafsirAyah = tafsirAyahs[index];

        fragment.appendChild(
          createTafsirCard(
            ayah.text,
            tafsirAyah.text,
            ayah.numberInSurah
          )
        );
      });

      content.appendChild(fragment);

      status.textContent =
        `تم تحميل تفسير سورة ${surah.name} كاملة.`;
    }

    results.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  } catch (error) {
    console.error("Tafsir error:", error);

    content.innerHTML = "";

    status.textContent =
      "تعذر تحميل التفسير. حاولي مرة أخرى بعد التأكد من الإنترنت.";

    toast("حدث خطأ أثناء تحميل التفسير");
  }
}

// زر عرض التفسير
$("showTafsir")?.addEventListener(
  "click",
  showSelectedTafsir
);

// تشغيل قسم التفسير
renderTafsirSurahs();
loadTafsirEditions();



// ======================================
// الأذكار والأدعية
// ======================================

let allAdhkar = [];
let adhkarCategories = [];
let adhkarActiveCategory = "الكل";

let adhkarProgress = store.get("adhkarProgress", {});

const ADHKAR_API =
  "https://raw.githubusercontent.com/HazemMeqdad/azkar-api/main/azkar.json";

// استخراج النص من الأشكال المختلفة للبيانات
function getAdhkarText(item) {
  return (
    item.zekr ||
    item.text ||
    item.arabic ||
    item.content ||
    item.ARABIC_TEXT ||
    ""
  );
}

// تحويل البيانات إلى قائمة موحدة
function normalizeAdhkarData(payload) {
  const result = [];

  function walk(value, inheritedCategory = "أذكار متنوعة") {
    if (Array.isArray(value)) {
      value.forEach(item => walk(item, inheritedCategory));
      return;
    }

    if (!value || typeof value !== "object") return;

    const text = getAdhkarText(value);

    if (typeof text === "string" && text.trim()) {
      const category =
        value.category ||
        value.title ||
        inheritedCategory;

      const countValue =
        value.count ??
        value.repeat ??
        value.repetition ??
        1;

      const parsedCount = parseInt(countValue, 10);

      result.push({
        category: String(category),
        text: text.trim(),
        count: Number.isFinite(parsedCount) && parsedCount > 0
          ? parsedCount
          : 1,
        description:
          value.description ||
          value.bless ||
          value.fadl ||
          "",
        reference:
          value.reference ||
          value.source ||
          value.hadith ||
          ""
      });

      return;
    }

    for (const [key, child] of Object.entries(value)) {
      const nextCategory =
        key === "content" || key === "data"
          ? inheritedCategory
          : key;

      walk(child, nextCategory);
    }
  }

  walk(payload);

  return result;
}

// تحميل الأذكار
async function loadAdhkar() {
  const status = $("adhkarStatus");

  if (!status) return;

  status.textContent = "جاري تحميل الأذكار...";

  try {
    const response = await fetch(ADHKAR_API);

    if (!response.ok) {
      throw new Error("تعذر الوصول إلى مصدر الأذكار");
    }

    const data = await response.json();

    allAdhkar = normalizeAdhkarData(data);

    if (!allAdhkar.length) {
      throw new Error("لم يتم العثور على أذكار");
    }

    adhkarCategories = [
      "الكل",
      ...new Set(allAdhkar.map(item => item.category))
    ];

    renderAdhkarCategories();
    renderAdhkar();

    status.textContent =
      `تم تحميل ${allAdhkar.length} ذكرًا من المصدر.`;

  } catch (error) {
    console.error("Adhkar error:", error);

    status.textContent =
      "تعذر تحميل الأذكار. تأكدي من اتصال الإنترنت وحاولي مجددًا.";
  }
}

// إنشاء قائمة الأقسام
function renderAdhkarCategories() {
  const select = $("adhkarCategory");

  if (!select) return;

  select.innerHTML = "";

  adhkarCategories.forEach(category => {
    const option = document.createElement("option");

    option.value = category;
    option.textContent = category;

    select.appendChild(option);
  });

  select.value = adhkarActiveCategory;
}

// حفظ تقدم العدادات
function saveAdhkarProgress() {
  store.set("adhkarProgress", adhkarProgress);
}

// مفتاح مميز لكل ذكر
function getAdhkarKey(item, index) {
  return `${item.category}_${index}`;
}

// تحديث شريط التقدم
function updateAdhkarProgress(items) {
  const panel = $("adhkarProgressPanel");

  if (!panel) return;

  panel.hidden = false;

  let total = 0;
  let completed = 0;

  items.forEach(item => {
    const index = allAdhkar.indexOf(item);
    const key = getAdhkarKey(item, index);

    const current = Number(adhkarProgress[key] || 0);

    total += item.count;
    completed += Math.min(current, item.count);
  });

  const percentage = total
    ? (completed / total) * 100
    : 0;

  $("adhkarProgressBar").style.width =
    `${percentage}%`;

  $("adhkarProgressText").textContent =
    `${completed} من ${total}`;
}

// إنشاء بطاقة ذكر
function createAdhkarCard(item, index) {
  const key = getAdhkarKey(item, index);

  const current = Math.min(
    Number(adhkarProgress[key] || 0),
    item.count
  );

  const card = document.createElement("article");
  card.className = "adhkar-card";

  const title = document.createElement("h3");
  title.textContent = item.category;

  const text = document.createElement("p");
  text.className = "adhkar-text";
  text.textContent = item.text;

  card.append(title, text);
  
  card.insertAdjacentHTML(
  "beforeend",
  favoriteButton({
    id: `adhkar-${index}`,
    type: "adhkar",
    category: "الأذكار",
    title: item.category,
    subtitle: item.text,
    text: item.text
  })
);

  if (item.description) {
    const description = document.createElement("p");
    description.className = "adhkar-description";
    description.textContent = item.description;
    card.appendChild(description);
  }

  if (item.reference) {
    const reference = document.createElement("p");
    reference.className = "adhkar-reference";
    reference.textContent = `المصدر: ${item.reference}`;
    card.appendChild(reference);
  }

  const counter = document.createElement("div");
  counter.className = "adhkar-counter";

  const countInfo = document.createElement("span");
  countInfo.textContent =
    `${current} / ${item.count}`;

  const countButton = document.createElement("button");
  countButton.className = "adhkar-count-button";
  countButton.textContent =
    current >= item.count ? "اكتمل الذكر" : "تسبيح";

  countButton.disabled = current >= item.count;

  countButton.addEventListener("click", () => {
    const updated = Math.min(
      Number(adhkarProgress[key] || 0) + 1,
      item.count
    );

    adhkarProgress[key] = updated;

    saveAdhkarProgress();
    renderAdhkar();
  });

  const resetButton = document.createElement("button");
  resetButton.className = "adhkar-reset-button";
  resetButton.textContent = "إعادة العد";

  resetButton.addEventListener("click", () => {
    adhkarProgress[key] = 0;

    saveAdhkarProgress();
    renderAdhkar();
  });

  counter.append(countInfo, countButton, resetButton);
  card.appendChild(counter);

  if (current >= item.count) {
    const finished = document.createElement("p");
    finished.className = "adhkar-finished";
    finished.textContent = "تم إكمال العدد المطلوب ✓";

    card.appendChild(finished);
  }

  return card;
}

// عرض الأذكار
function renderAdhkar() {
  const list = $("adhkarList");

  if (!list) return;

  list.innerHTML = "";

  const search = $("adhkarSearch")?.value
    .trim()
    .toLowerCase() || "";

  const filtered = allAdhkar
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      const categoryMatch =
        adhkarActiveCategory === "الكل" ||
        item.category === adhkarActiveCategory;

      const searchMatch =
        !search ||
        item.text.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search);

      return categoryMatch && searchMatch;
    });

  if (!filtered.length) {
    list.textContent = "لا توجد أذكار مطابقة للبحث.";
    $("adhkarProgressPanel").hidden = true;
    return;
  }

  const fragment = document.createDocumentFragment();

  filtered.forEach(({ item, index }) => {
    fragment.appendChild(
      createAdhkarCard(item, index)
    );
  });

  list.appendChild(fragment);

  updateAdhkarProgress(
    filtered.map(entry => entry.item)
  );
}

// تغيير القسم
$("adhkarCategory")?.addEventListener("change", () => {
  adhkarActiveCategory = $("adhkarCategory").value;
  renderAdhkar();
});

// البحث
$("adhkarSearch")?.addEventListener("input", renderAdhkar);

// بدء تحميل الأذكار
loadAdhkar();





// ======================================
// الحديث الشريف - الأربعون النووية
// ======================================

let allHadiths = [];

const HADITH_API =
  "https://raw.githubusercontent.com/osamayy/40-hadith-nawawi-db/main/40-hadith-nawawi.json";

// عناوين الأحاديث
const hadithTitles = [
  "الأعمال بالنيات",
  "الإسلام والإيمان والإحسان",
  "أركان الإسلام",
  "خلق الإنسان وتقدير الأقدار",
  "رد البدع",
  "الحلال بيّن والحرام بيّن",
  "الدين النصيحة",
  "حرمة دم المسلم وماله",
  "افعلوا ما استطعتم",
  "طيب المطعم والكسب",
  "دع ما يريبك",
  "من حسن إسلام المرء",
  "حب الخير للغير",
  "حرمة الدماء",
  "قل خيرًا أو اصمت",
  "لا تغضب",
  "الإحسان في كل شيء",
  "اتق الله حيثما كنت",
  "احفظ الله يحفظك",
  "الحياء",
  "قل آمنت بالله ثم استقم",
  "الطريق إلى الجنة",
  "الطهور شطر الإيمان",
  "تحريم الظلم",
  "أبواب الصدقة",
  "كل سلامى عليه صدقة",
  "البر وحسن الخلق",
  "عليكم بسنتي",
  "أعمال تدخل الجنة",
  "حدود الله",
  "الزهد في الدنيا",
  "لا ضرر ولا ضرار",
  "البينة على المدعي",
  "تغيير المنكر",
  "لا تحاسدوا",
  "تفريج الكربات والستر",
  "الحسنات والسيئات",
  "التقرب إلى الله بالفرائض والنوافل",
  "رفع الإثم عن الخطأ والنسيان",
  "كن في الدنيا كأنك غريب",
  "اتباع الهوى للشرع",
  "سعة مغفرة الله"
];

// تحميل الأحاديث
async function loadHadiths() {
  const list = $("hadithList");

  if (!list) return;

  list.innerHTML = "<p>جاري تحميل الأحاديث...</p>";

  try {
    const response = await fetch(HADITH_API);

    if (!response.ok) {
      throw new Error("تعذر تحميل مصدر الأحاديث");
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length !== 42) {
      throw new Error("عدد الأحاديث غير مكتمل");
    }

    allHadiths = data.map((item, index) => ({
      number: index + 1,
      title: hadithTitles[index],
      text: item.hadith || "",
      explanation: item.description || ""
    }));

    if (allHadiths.some(item => !item.text.trim())) {
      throw new Error("يوجد حديث بدون نص");
    }

    renderHadiths();

  } catch (error) {
    console.error("Hadith error:", error);

    list.innerHTML = `
      <div class="panel">
        <p>تعذر تحميل الأحاديث.</p>
        <p>تأكدي من اتصال الإنترنت وحاولي مرة أخرى.</p>
        <button class="primary-btn" onclick="loadHadiths()">
          إعادة المحاولة
        </button>
      </div>
    `;
  }
}

// عرض قائمة الأحاديث
function renderHadiths() {
  const list = $("hadithList");

  if (!list) return;

  const search = $("hadithSearch")?.value
    .trim()
    .toLowerCase() || "";

  const filtered = allHadiths.filter(hadith =>
    hadith.title.toLowerCase().includes(search) ||
    hadith.text.toLowerCase().includes(search) ||
    hadith.explanation.toLowerCase().includes(search) ||
    String(hadith.number).includes(search)
  );

  if (!filtered.length) {
    list.innerHTML = "<p>لم يتم العثور على حديث مطابق.</p>";
    return;
  }

  list.innerHTML = filtered.map(hadith => `
    <article class="hadith-card-wrapper">
      <button
        class="hadith-card"
        onclick="openHadith(${hadith.number})"
      >
        <span class="hadith-card-number">
          الحديث ${hadith.number}
        </span>

        <h3>${escapeHTML(hadith.title)}</h3>

        <span class="hadith-card-link">
          قراءة الحديث والتفاصيل ←
        </span>
      </button>

      ${favoriteButton({
        id: `hadith-${hadith.number}`,
        type: "hadith",
        category: "الأحاديث النبوية",
        title: hadith.title,
        subtitle: `الحديث رقم ${hadith.number}`,
        number: hadith.number
      })}
    </article>
  `).join("");
}

// فتح حديث مستقل
function openHadith(number) {
  const hadith = allHadiths.find(item =>
    item.number === Number(number)
  );

  if (!hadith) {
    toast("الحديث غير موجود");
    return;
  }

  const container = $("hadithDetailsContent");

  if (!container) return;

  const cleanText = hadith.text.replace(
    /^الحديث\s+(?:الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر|الحادي عشر|الثاني عشر|الثالث عشر|الرابع عشر|الخامس عشر|السادس عشر|السابع عشر|الثامن عشر|التاسع عشر|العشرون|الحادي والعشرون|الثاني والعشرون|الثالث والعشرون|الرابع والعشرون|الخامس والعشرون|السادس والعشرون|السابع والعشرون|الثامن والعشرون|التاسع والعشرون|الثلاثون|الحادي والثلاثون|الثاني والثلاثون|الثالث والثلاثون|الرابع والثلاثون|الخامس والثلاثون|السادس والثلاثون|السابع والثلاثون|الثامن والثلاثون|التاسع والثلاثون|الأربعون|الحادي والأربعون|الثاني والأربعون)\s*/u,
    ""
  ).trim();

  container.innerHTML = `
    <article class="hadith-detail">

      <div class="hadith-detail-number">
        الحديث رقم ${hadith.number} من 42
      </div>

      <h2 class="hadith-detail-title">
        ${escapeHTML(hadith.title)}
      </h2>

      <div class="hadith-divider"></div>

      <h3>نص الحديث الشريف</h3>

      <p class="hadith-full-text">
        ${escapeHTML(cleanText)}
      </p>

      <div class="hadith-divider"></div>

      <h3>شرح الحديث وفوائده</h3>

      <p class="hadith-explanation">
        ${escapeHTML(hadith.explanation)}
      </p>

      <div class="hadith-divider"></div>

      <p class="hadith-reference">
        المصدر: قاعدة بيانات الأربعين النووية.
        ويُعرض التخريج الوارد في نص الحديث.
      </p>

      <div class="hadith-navigation">

        <button
          class="secondary-btn"
          onclick="openHadith(${hadith.number - 1})"
          ${hadith.number === 1 ? "disabled" : ""}
        >
          الحديث السابق
        </button>

        <button
          class="secondary-btn"
          onclick="openHadith(${hadith.number + 1})"
          ${hadith.number === 42 ? "disabled" : ""}
        >
          الحديث التالي
        </button>

      </div>

    </article>
  `;

  showPage("hadithDetails");
}

// البحث في الأحاديث
$("hadithSearch")?.addEventListener(
  "input",
  renderHadiths
);

// تحميل الأحاديث عند بدء الموقع
loadHadiths();






// ======================================
// مكتبة السيرة النبوية
// ======================================

const seerahBooks = [
  {
    id: 1,
    title: "الرحيق المختوم",
    author: "صفي الرحمن المباركفوري",
    description: "بحث في السيرة النبوية",
    volumes: [
      {
        title: "فتح ملف PDF",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_010/ar-alraheq-almakhtum.pdf"
      }
    ]
  },

  {
    id: 2,
    title: "الفصول في سيرة الرسول ﷺ",
    author: "الإمام ابن كثير",
    description: "كتاب في سيرة الرسول ﷺ",
    volumes: [
      {
        title: "فتح ملف PDF",
        url: "https://www.islamland.com/uploads/books/fusul_khatir.pdf"
      }
    ]
  },

  
    {
  id: 3,
  title: "السيرة النبوية والآثار المحمدية",
  author: "أحمد زيني دحلان",
  description: "كتاب في السيرة النبوية",
  volumes: [
    {
      title: "فتح الكتاب PDF",
      url: "https://mc.dlib.nyu.edu/files/books/columbia_aco001913/columbia_aco001913_lo.pdf"
    
      }
    ]
  },

  {
    id: 4,
    title: "السيرة النبوية",
    author: "الإمام ابن هشام",
    description: "تحقيق مصطفى السقا وآخرين",
    volumes: [
      {
        title: "المجلد الأول",
        url: "https://mc.dlib.nyu.edu/files/books/aub_aco002989/aub_aco002989_lo.pdf"
      },
      {
        title: "المجلد الثاني",
        url: "https://mc.dlib.nyu.edu/files/books/aub_aco002990/aub_aco002990_lo.pdf"
      },
      {
        title: "المجلد الثالث",
        url: "https://mc.dlib.nyu.edu/files/books/aub_aco002991/aub_aco002991_lo.pdf"
      },
      {
        title: "المجلد الرابع",
        url: "https://mc.dlib.nyu.edu/files/books/aub_aco002992/aub_aco002992_lo.pdf"
      }
    ]
  },

{
  id: 5,
 author: "عبد المجيد الشرنوبي",
  description: "مختصر الشمائل المحمدية للإمام الترمذي",
  volumes: [
    {
      title: "فتح الكتاب PDF",
      url: "https://dlib.nyu.edu/files/books/columbia_aco001123/columbia_aco001123_lo.pdf"
    }
  ]
},
    ];
  


// ======================================
// عرض المكتبة
// ======================================

function renderSeerah() {
  const container = $("seerahContent");

  if (!container) return;

  container.innerHTML = `
    <div class="seerah-library-intro">
      <h3>مكتبة السيرة النبوية</h3>
      <p>رحلة بين كتب التراث للتعرف على سيرة رسول الله ﷺ</p>
    </div>

    <div class="seerah-books-grid">

      ${seerahBooks.map(book => `
        <article class="seerah-book-card">

          <div class="seerah-book-icon">📖</div>

          <h3>${escapeHTML(book.title)}</h3>

          <p>${escapeHTML(book.author)}</p>

          <small>
            ${escapeHTML(book.description)}
          </small>
          
          ${favoriteButton({
  id: `seerah-book-${book.id}`,
  type: "book",
  category: "كتب السيرة النبوية",
  title: book.title,
  subtitle: book.author,
  url: book.volumes[0].url
})}

          <div class="seerah-book-volumes">
            ${book.volumes.map((volume, index) => `
              <button
                class="primary-btn"
                onclick="openSeerahBook(${book.id}, ${index})">
                ${escapeHTML(volume.title)}
              </button>
            `).join("")}
          </div>

        </article>
      `).join("")}

    </div>

    <p class="seerah-reader-note">
      روابط الكتب تقود إلى ملفات PDF أو صفحات المكتبات الرقمية الأصلية.
    </p>
  `;
}

// ======================================
// فتح الكتاب
// ======================================

function openSeerahBook(bookId, volumeIndex) {
  const book = seerahBooks.find(item => item.id === bookId);

  if (!book || !book.volumes[volumeIndex]) {
    toast("الكتاب غير موجود");
    return;
  }

  window.open(
    book.volumes[volumeIndex].url,
    "_blank",
    "noopener,noreferrer"
  );
}

// ======================================
// تشغيل المكتبة
// ======================================

renderSeerah();




"use strict";

// مكتبة تعلم دينك
const learningCategories = [
  {
    id: "aqeedah",
    title: "العقيدة والتوحيد",
    icon: "☪",
    description: "كتب في العقيدة وأسماء الله الحسنى",
    books: [
      {
        title: "كتاب التوحيد",
        author: "الإمام محمد بن عبد الوهاب",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single/ar-altawhid.pdf",
        type: "pdf"
      },
      {
        title: "مقدمة في أسماء الله وصفاته",
        author: "ماجد بن سليمان الرسي",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_010/ar_mokademah_lfahm_3akedat_elasmaa_wa_elsefat.pdf",
        type: "pdf"
      }
    ]
  },

  {
    id: "fiqh",
    title: "الفقه والعبادات",
    icon: "☘",
    description: "كتب الطهارة والصلاة وأحكام العبادات",
    books: [
      {
        title: "الفقه الميسر في ضوء الكتاب والسنة",
        author: "وزارة الشؤون الإسلامية",
        url: "https://archive.org/download/FP93430/93430.pdf",
        type: "pdf"
      },
      {
        title: "أحكام الطهارة والصلاة",
        author: "محمد سالم محيسن",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single5/ar_a7kam_al_tahara.pdf",
        type: "pdf"
      }
    ]
  },

  {
    id: "akhlaq",
    title: "الأخلاق والآداب الإسلامية",
    icon: "♡",
    description: "كتب تهذب النفس وتعلم حسن الخلق",
    books: [
      {
        title: "أخلاق الإسلام",
        author: "أحمد العمران",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single7/ar_akhlaq_AlIslam.pdf",
        type: "pdf"
      }
    ]
  },

  {
    id: "tafsir",
    title: "التفسير وعلوم القرآن",
    icon: "۞",
    description: "كتب التفسير وعلوم القرآن الكريم",
    books: [
      {
        title: "تفسير القرآن - تفسير السمعاني",
        author: "أبو المظفر السمعاني",
        url: "https://archive.org/download/WAQ34829/06_34834.pdf",
        type: "pdf"
      },
      {
        title: "كتاب تفسير القرآن",
        author: "ابن المنذر",
        url: "https://www.archive.org/download/waq57436/57436.pdf",
        type: "pdf"
      }
    ]
  },

  {
    id: "stories",
    title: "قصص الأنبياء",
    icon: "✦",
    description: "قصص الأنبياء والدروس المستفادة منها",
    books: [
      {
        title: "قصص الأنبياء",
        author: "الإمام ابن كثير",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_01/ar_Prophets_Stories.pdf",
        type: "pdf"
      },
      {
        title: "قصص الأنبياء - القصص الحق",
        author: "عبد القادر شيبة الحمد",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_01/ar_qisas_al_anbiya_alqisas_alhaq.pdf",
        type: "pdf"
      }
    ]
  },

  {
    id: "hadith",
    title: "الحديث الشريف",
    icon: "❧",
    description: "كتب الحديث وشروحه",
    books: [
      {
        title: "شرح الأربعين النووية",
        author: "محمد بن إبراهيم آل الشيخ",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_010/ar-sharh-al-arbaeen-annawawiyah-ibn-ibraheem-pppp.pdf",
        type: "pdf"
      },
      {
        title: "شرح الأربعين النووية",
        author: "عبد المحسن بن محمد القاسم",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_02/ar-sharah-alarbaein-alnawawia.pdf",
        type: "pdf"
      }
    ]
  }
];

// عرض أقسام تعلم دينك
function renderLearning() {
  const container = $("learningContent");
  if (!container) return;

  container.innerHTML = learningCategories.map(category => `
    <div class="learning-card" onclick="openLearningCategory('${category.id}')">
      <div class="learning-icon">${category.icon}</div>
      <h3>${escapeHTML(category.title)}</h3>
      <p>${escapeHTML(category.description)}</p>
      <span>عرض الكتب ←</span>
    </div>
  `).join("");
}

// فتح الكتب داخل القسم
function openLearningCategory(categoryId) {
  const category = learningCategories.find(item => item.id === categoryId);
  if (!category) return;

  const container = $("learningContent");
  if (!container) return;

  container.innerHTML = `
    <div class="learning-section-heading">
      <button class="back-btn" onclick="renderLearning()">← رجوع للأقسام</button>
      <div class="page-heading">
        <span>${category.icon}</span>
        <h2>${escapeHTML(category.title)}</h2>
        <p>${escapeHTML(category.description)}</p>
      </div>
    </div>

    <div class="learning-books-grid">
      ${category.books.map((book, index) => `
        <div class="learning-book-card">
          <div class="learning-book-icon">📖</div>
          <h3>${escapeHTML(book.title)}</h3>
          <p>${escapeHTML(book.author)}</p>
          
          ${favoriteButton({
  id: `learning-book-${category.id}-${index}`,
  type: "book",
  category: category.title,
  title: book.title,
  subtitle: book.author,
  url: book.url
})}
          
          <button onclick="openLearningBook('${category.id}', ${index})">
            <span>فتح ملف PDF</span>
            <span>↗</span>
          </button>
        </div>
      `).join("")}
    </div>
  `;
}

// فتح ملف PDF خارج الموقع
function openLearningBook(categoryId, bookIndex) {
  const category = learningCategories.find(item => item.id === categoryId);

  if (!category || !category.books[bookIndex]) {
    toast("الكتاب غير موجود");
    return;
  }

  const book = category.books[bookIndex];

  window.open(book.url, "_blank", "noopener,noreferrer");
}

// تشغيل القسم
renderLearning();



"use strict";

// المكتبة الإسلامية
const libraryCategories = [
  {
    id: "library_tazkiya",
    title: "التزكية وتربية النفس",
    icon: "♡",
    description: "كتب تعين على إصلاح النفس وتطهير القلب",
    books: [
      {
        title: "عشر قواعد في تزكية النفس",
        author: "عبد الرزاق بن عبد المحسن البدر",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_09/ar_qowaed_fi_tazkiyatin_alnafs.pdf"
      },
      {
        title: "تزكية النفس",
        author: "عبد المحسن بن محمد القاسم",
        url: "https://d1.islamhouse.com/data/ar/ih_khotab/single/ar-tazkiat-alnafs.pdf"
      }
    ]
  },

  {
    id: "library_hearts",
    title: "الرقائق وأعمال القلوب",
    icon: "❀",
    description: "كتب عن الإخلاص والصبر والتوكل وحسن الظن بالله",
    books: [
      {
        title: "التربية الإسلامية - أعمال القلوب",
        author: "مؤسسة الوقف",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_02/ar-zad-altarbiyah-part2.pdf"
      },
      {
        title: "إحسان الظن بالله تعالى",
        author: "عبد المحسن بن محمد القاسم",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_010/ar_Hosn_Alzan_Bellah.pdf"
      },
      {
        title: "أسماء الله الحسنى",
        author: "كتاب في أسماء الله وصفاته",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single/ar-alasmaa.pdf"
      }
    ]
  },

  {
    id: "library_companions",
    title: "قصص الصحابة",
    icon: "✦",
    description: "مواقف وعبر من حياة الصحابة رضي الله عنهم",
    books: [
      {
        title: "دليل الداعية - مواقف من قصص الصحابة",
        author: "مادة دعوية تعليمية",
        url: "https://d1.islamhouse.com/data/ar/ih_books/chain-02/dalel_alda3eah/ar-04-dalel-alda3eah.pdf"
      },
      {
        title: "قصص ومشاهد",
        author: "مادة قصصية تربوية",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_010/ar_qass_wa_masha7ed.pdf"
      }
    ]
  },

  {
    id: "library_seerah",
    title: "فقه السيرة النبوية",
    icon: "☪",
    description: "نتعلم من حياة النبي ﷺ ومواقفه",
    books: [
      {
        title: "مقرر السيرة النبوية - الفصل الدراسي الأول",
        author: "مؤسسة الوقف",
        url: "https://d1.islamhouse.com/data/ar/ih_books/chain_01/ar_elmanaheg_elta3elemeah_elwaqf/ar_01_elsera_elnabawiah.pdf"
      },
      {
        title: "مقرر السيرة النبوية - الفصل الدراسي الثاني",
        author: "مؤسسة الوقف",
        url: "https://d1.islamhouse.com/data/ar/ih_books/chain_01/ar_elmanaheg_elta3elemeah_elwaqf/ar_02_elsera_elnabawiah.pdf"
      }
    ]
  },

  {
    id: "library_duaa",
    title: "الدعاء والذكر",
    icon: "۞",
    description: "كتب الأدعية والأذكار النبوية",
    books: [
      {
        title: "الدعاء",
        author: "كتاب في آداب الدعاء وأحكامه",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_010/ar-doaa.pdf"
      },
      {
        title: "الأذكار النبوية في الحياة اليومية",
        author: "كتاب في الأذكار",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_09/ar-alazkar-alyaomeah.pdf"
      },
      {
        title: "من عجائب الدعاء - الجزء الأول",
        author: "كتاب في الدعاء",
        url: "https://d1.islamhouse.com/data/ar/ih_books/parts/ar_men_3agaeb_do3aa/ar_01_men_3agaeb_do3aa.pdf"
      }
    ]
  },

  {
    id: "library_general",
    title: "كتب إسلامية متنوعة",
    icon: "▤",
    description: "مراجع نافعة في موضوعات إسلامية مختلفة",
    books: [
      {
        title: "القراءة العلمية",
        author: "كتاب في طلب العلم",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_010/ar_Qera2a_3lmeya.pdf"
      },
      {
        title: "التربية الإسلامية - المستوى الثاني",
        author: "مؤسسة الوقف",
        url: "https://d1.islamhouse.com/data/ar/ih_books/single_02/ar-zad-altarbiyah-part2.pdf"
      }
    ]
  }
];

// عرض تصنيفات المكتبة
function renderLibrary() {
  const container = $("libraryContent");
  if (!container) return;

  container.innerHTML = libraryCategories.map(category => `
    <div class="learning-card"
         onclick="openLibraryCategory('${category.id}')">
      <div class="learning-icon">${category.icon}</div>
      <h3>${escapeHTML(category.title)}</h3>
      <p>${escapeHTML(category.description)}</p>
      <span>عرض الكتب ←</span>
    </div>
  `).join("");
}

// عرض كتب التصنيف
function openLibraryCategory(categoryId) {
  const category = libraryCategories.find(
    item => item.id === categoryId
  );

  if (!category) return;

  const container = $("libraryContent");
  if (!container) return;

  container.innerHTML = `
    <div class="learning-section-heading">
      <button class="back-btn" onclick="renderLibrary()">
        ← رجوع للمكتبة
      </button>

      <div class="page-heading">
        <span>${category.icon}</span>
        <h2>${escapeHTML(category.title)}</h2>
        <p>${escapeHTML(category.description)}</p>
      </div>
    </div>

    <div class="learning-books-grid">
      ${category.books.map((book, index) => `
        <div class="learning-book-card">
          <div class="learning-book-icon">📚</div>

          <h3>${escapeHTML(book.title)}</h3>

          <p>${escapeHTML(book.author)}</p>
              
              ${favoriteButton({
  id: `library-book-${category.id}-${index}`,
  type: "book",
  category: category.title,
  title: book.title,
  subtitle: book.author,
  url: book.url
})}
              
          <button onclick="openLibraryBook('${category.id}', ${index})">
            فتح ملف PDF ↗
          </button>
        </div>
      `).join("")}
    </div>
  `;
}

// فتح الكتاب خارج الموقع
function openLibraryBook(categoryId, bookIndex) {
  const category = libraryCategories.find(
    item => item.id === categoryId
  );

  if (!category || !category.books[bookIndex]) {
    toast("الكتاب غير موجود");
    return;
  }

  const book = category.books[bookIndex];

  window.open(
    book.url,
    "_blank",
    "noopener,noreferrer"
  );
}

// تشغيل المكتبة
renderLibrary();



/* =================================
   وردي وإنجازاتي
================================= */

(function () {
  const tasks = [
    { id: "quran", title: "قراءة الورد اليومي من القرآن الكريم", icon: "📖" },
    { id: "morning", title: "أذكار الصباح", icon: "🌅" },
    { id: "evening", title: "أذكار المساء", icon: "🌙" },
    { id: "prayer", title: "المحافظة على الصلوات الخمس", icon: "🕌" },
    { id: "istighfar", title: "ورد الاستغفار", icon: "🤍" },
    { id: "salawat", title: "الصلاة على النبي ﷺ", icon: "♡" },
    { id: "dua", title: "الدعاء والتضرع إلى الله", icon: "🤲" },
    { id: "learning", title: "تعلم شيء جديد من ديني", icon: "✦" }
  ];

  const storageKey = "mawa_wird_records_v1";

  const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  function loadRecords() {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || {};
    } catch {
      return {};
    }
  }

  function saveRecords(records) {
    localStorage.setItem(storageKey, JSON.stringify(records));
  }

  let records = loadRecords();
  let today = getToday();

  function getTodayRecord() {
    if (!records[today]) {
      records[today] = {
        completed: [],
        updatedAt: today
      };
    }

    return records[today];
  }

  function updateProgress() {
    const completed = getTodayRecord().completed;
    const count = completed.length;
    const percentage = Math.round((count / tasks.length) * 100);

    const progress = document.getElementById("wirdProgress");

    if (!progress) return;

    progress.innerHTML = `
      <div class="wird-progress-info">
        <span>إنجازك اليوم</span>
        <strong>${percentage}%</strong>
      </div>

      <div class="wird-progress-track">
        <div class="wird-progress-fill"
             style="width: ${percentage}%"></div>
      </div>

      <p class="wird-progress-text">
        أنجزتِ ${count} من ${tasks.length} مهام اليوم
      </p>

      ${
        percentage === 100
          ? '<p class="wird-complete-message">ما شاء الله! أتممتِ وردك اليومي كله 🤍</p>'
          : ""
      }
    `;
  }

  function renderTasks() {
    const container = document.getElementById("wirdTasks");
    if (!container) return;

    const completed = getTodayRecord().completed;

    container.innerHTML = tasks.map(task => {
      const isDone = completed.includes(task.id);

      return `
        <label class="wird-task ${isDone ? "completed" : ""}">
          <input
            type="checkbox"
            data-wird-task="${task.id}"
            ${isDone ? "checked" : ""}
          >

          <span class="wird-task-icon">${task.icon}</span>

          <span class="wird-task-title">
            ${task.title}
          </span>

          <span class="wird-task-check">
            ${isDone ? "✓" : ""}
          </span>
        </label>
      `;
    }).join("");

    container.querySelectorAll("[data-wird-task]").forEach(input => {
      input.addEventListener("change", function () {
        toggleTask(this.dataset.wirdTask, this.checked);
      });
    });

    updateProgress();
  }

  function toggleTask(taskId, isChecked) {
    const record = getTodayRecord();

    if (isChecked && !record.completed.includes(taskId)) {
      record.completed.push(taskId);
    }

    if (!isChecked) {
      record.completed = record.completed.filter(id => id !== taskId);
    }

    record.updatedAt = today;

    saveRecords(records);
    renderTasks();
    renderAchievements();
  }

  function renderAchievements() {
    const container = document.getElementById("wirdAchievements");
    if (!container) return;

    const days = Object.keys(records)
      .filter(date => records[date].completed.length > 0 && date !== today)
      .sort((a, b) => b.localeCompare(a))
      .slice(0, 30);

    if (days.length === 0) {
      container.innerHTML = `
        <div class="wird-empty">
          <span>🌱</span>
          <p>إنجازاتك السابقة ستظهر هنا مع بداية رحلتك.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = days.map(date => {
      const count = records[date].completed.length;
      const percentage = Math.round((count / tasks.length) * 100);

      return `
        <div class="wird-achievement">
          <div>
            <strong>${date}</strong>
            <p>أنجزتِ ${count} من ${tasks.length} مهام</p>
          </div>

          <span>${percentage}%</span>
        </div>
      `;
    }).join("");
  }

  function resetToday() {
    const confirmed = confirm("هل تريدين إعادة ضبط ورد اليوم؟");

    if (!confirmed) return;

    records[today] = {
      completed: [],
      updatedAt: today
    };

    saveRecords(records);
    renderTasks();
    renderAchievements();

    if (typeof toast === "function") {
      toast("تمت إعادة ضبط ورد اليوم");
    }
  }

  function initWird() {
    today = getToday();

    const resetButton = document.getElementById("resetWird");

    if (resetButton) {
      resetButton.addEventListener("click", resetToday);
    }

    renderTasks();
    renderAchievements();
  }

  initWird();
})();




/* =================================
   يومياتي
================================= */

(function () {
  const journalContainer = document.getElementById("journalContent");
  if (!journalContainer) return;

  const journalStorageKey = "mawa_journal_entries_v1";

  let journalEntries = [];
  let editingJournalId = null;
  let journalSearchText = "";

  function journalEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function loadJournalEntries() {
    try {
      const saved = JSON.parse(localStorage.getItem(journalStorageKey));
      journalEntries = Array.isArray(saved) ? saved : [];
    } catch {
      journalEntries = [];
    }
  }

  function saveJournalEntries() {
    localStorage.setItem(
      journalStorageKey,
      JSON.stringify(journalEntries)
    );
  }

  function getJournalDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function formatJournalDate(dateString) {
    const date = new Date(`${dateString}T12:00:00`);

    return new Intl.DateTimeFormat("ar-EG", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(date);
  }

  function createJournalId() {
    return Date.now().toString(36) +
      Math.random().toString(36).slice(2, 8);
  }

  function renderJournal() {
    const filteredEntries = journalEntries
      .filter(entry => {
        const search = journalSearchText.trim().toLowerCase();

        if (!search) return true;

        return (
          entry.title.toLowerCase().includes(search) ||
          entry.content.toLowerCase().includes(search) ||
          entry.date.includes(search)
        );
      })
      .sort((a, b) => b.createdAt - a.createdAt);

    journalContainer.innerHTML = `
      <div class="journal-editor">
        <h3>اكتبي يومياتك</h3>
        <p class="journal-hint">
          اكتبي ما يدور في خاطرك، واجعلي هذه المساحة لكِ.
        </p>

        <form id="journalForm">
          <label for="journalTitle">عنوان اليومية</label>
          <input
            id="journalTitle"
            class="field"
            type="text"
            maxlength="80"
            placeholder="مثلاً: يوم جميل..."
            required
          >

          <label for="journalDate">التاريخ</label>
          <input
            id="journalDate"
            class="field"
            type="date"
            value="${getJournalDate()}"
            required
          >

          <label for="journalMood">كيف كان يومك؟</label>
          <select id="journalMood" class="field">
            <option value="🌷 هادئ">🌷 هادئ</option>
            <option value="🤍 سعيد">🤍 سعيد</option>
            <option value="🌿 مطمئن">🌿 مطمئن</option>
            <option value="☁️ متعب">☁️ متعب</option>
            <option value="🌧️ حزين">🌧️ حزين</option>
            <option value="✨ ممتن">✨ ممتن</option>
            <option value="🌸 عادي">🌸 عادي</option>
          </select>

          <label for="journalText">مساحة الكتابة</label>
          <textarea
            id="journalText"
            class="field journal-textarea"
            rows="7"
            maxlength="10000"
            placeholder="اكتبي تفاصيل يومك هنا..."
            required
          ></textarea>

          <div class="journal-form-actions">
            <button type="submit" class="primary-btn" id="journalSaveButton">
              حفظ اليومية
            </button>

            <button
              type="button"
              class="secondary-btn"
              id="journalCancelButton"
              hidden
            >
              إلغاء التعديل
            </button>
          </div>
        </form>
      </div>

      <div class="journal-list-section">
        <div class="journal-list-heading">
          <h3>ذكرياتي وكتاباتي</h3>
          <span>${journalEntries.length} يومية</span>
        </div>

        <input
          id="journalSearch"
          class="field"
          type="search"
          placeholder="ابحثي في يومياتك..."
          value="${journalEscape(journalSearchText)}"
        >

        <div id="journalEntriesList">
          ${
            filteredEntries.length
              ? filteredEntries.map(entry => `
                  <article class="journal-entry">
                    <div class="journal-entry-top">
                      <span class="journal-mood">
                        ${journalEscape(entry.mood)}
                      </span>

                      <span class="journal-entry-date">
                        ${journalEscape(formatJournalDate(entry.date))}
                      </span>
                    </div>

                    <h4>${journalEscape(entry.title)}</h4>

                    <p class="journal-entry-content">
                      ${journalEscape(entry.content)}
                    </p>

                    <div class="journal-entry-actions">
                      <button
                        type="button"
                        class="secondary-btn"
                        data-journal-action="edit"
                        data-journal-id="${journalEscape(entry.id)}"
                      >
                        تعديل
                      </button>

                      <button
                        type="button"
                        class="journal-delete-btn"
                        data-journal-action="delete"
                        data-journal-id="${journalEscape(entry.id)}"
                      >
                        حذف
                      </button>
                    </div>
                  </article>
                `).join("")
              : `
                <div class="journal-empty">
                  <span>✎</span>
                  <p>
                    ${
                      journalSearchText
                        ? "لا توجد يوميات تطابق بحثك."
                        : "لم تكتبي أي يوميات بعد. ابدئي بكتابة أول ذكرى."
                    }
                  </p>
                </div>
              `
          }
        </div>
      </div>
    `;

    attachJournalEvents();
  }

  function attachJournalEvents() {
    const form = document.getElementById("journalForm");
    const searchInput = document.getElementById("journalSearch");
    const cancelButton = document.getElementById("journalCancelButton");

    form.addEventListener("submit", saveJournalEntry);

    searchInput.addEventListener("input", function () {
      journalSearchText = this.value;
      const position = this.selectionStart;
      renderJournal();

      const newSearch = document.getElementById("journalSearch");
      newSearch.focus();
      newSearch.setSelectionRange(position, position);
    });

    cancelButton.addEventListener("click", cancelJournalEdit);

    journalContainer
      .querySelectorAll("[data-journal-action]")
      .forEach(button => {
        button.addEventListener("click", function () {
          const action = this.dataset.journalAction;
          const id = this.dataset.journalId;

          if (action === "edit") {
            editJournalEntry(id);
          }

          if (action === "delete") {
            deleteJournalEntry(id);
          }
        });
      });
  }

  function saveJournalEntry(event) {
    event.preventDefault();

    const title = document.getElementById("journalTitle").value.trim();
    const date = document.getElementById("journalDate").value;
    const mood = document.getElementById("journalMood").value;
    const content = document.getElementById("journalText").value.trim();

    if (!title || !date || !content) {
      if (typeof toast === "function") {
        toast("من فضلك املئي البيانات المطلوبة");
      }
      return;
    }

    if (editingJournalId) {
      const entry = journalEntries.find(
        item => item.id === editingJournalId
      );

      if (entry) {
        entry.title = title;
        entry.date = date;
        entry.mood = mood;
        entry.content = content;
        entry.updatedAt = Date.now();
      }

      editingJournalId = null;

      if (typeof toast === "function") {
        toast("تم تعديل اليومية بنجاح");
      }
    } else {
      journalEntries.push({
        id: createJournalId(),
        title,
        date,
        mood,
        content,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });

      if (typeof toast === "function") {
        toast("تم حفظ يوميتك بنجاح");
      }
    }

    saveJournalEntries();
    journalSearchText = "";
    renderJournal();
  }

  function editJournalEntry(id) {
    const entry = journalEntries.find(item => item.id === id);
    if (!entry) return;

    editingJournalId = id;

    document.getElementById("journalTitle").value = entry.title;
    document.getElementById("journalDate").value = entry.date;
    document.getElementById("journalMood").value = entry.mood;
    document.getElementById("journalText").value = entry.content;

    document.getElementById("journalSaveButton").textContent =
      "حفظ التعديلات";

    document.getElementById("journalCancelButton").hidden = false;

    document.querySelector(".journal-editor").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function cancelJournalEdit() {
    editingJournalId = null;
    renderJournal();
  }

  function deleteJournalEntry(id) {
    const confirmed = confirm("هل تريدين حذف هذه اليومية؟");
    if (!confirmed) return;

    journalEntries = journalEntries.filter(
      entry => entry.id !== id
    );

    if (editingJournalId === id) {
      editingJournalId = null;
    }

    saveJournalEntries();
    renderJournal();

    if (typeof toast === "function") {
      toast("تم حذف اليومية");
    }
  }

  loadJournalEntries();
  renderJournal();
})();



/* =====================================
   مواقيت الصلاة - مأوى الروح
===================================== */

(function () {
  "use strict";

  const countrySelect = document.getElementById("countrySelect");
  const cityInput = document.getElementById("cityInput");
  const cityResults = document.getElementById("cityResults");
  const cityStatus = document.getElementById("citySearchStatus");
  const loadButton = document.getElementById("loadPrayer");
  const resultContainer = document.getElementById("prayerTimes");

  if (
    !countrySelect ||
    !cityInput ||
    !cityResults ||
    !cityStatus ||
    !loadButton ||
    !resultContainer
  ) return;

  const prayers = [
    { key: "Fajr", name: "الفجر", icon: "🌅" },
    { key: "Dhuhr", name: "الظهر", icon: "☀️" },
    { key: "Asr", name: "العصر", icon: "🌤️" },
    { key: "Maghrib", name: "المغرب", icon: "🌇" },
    { key: "Isha", name: "العشاء", icon: "🌙" }
  ];

  let cities = [];
  let selectedCity = null;
  let searchTimer = null;
  let countdownInterval = null;
  let currentPrayerData = null;

  const savedLocation = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("mawa_prayer_location") || "null"
      );
    } catch {
      return null;
    }
  })();

  function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function showMessage(message) {
    resultContainer.innerHTML = `
      <div class="prayer-message">
        ${safeText(message)}
      </div>
    `;
  }

  // تحميل جميع الدول
  
async function loadCountries() {
  countrySelect.disabled = true;
  cityStatus.textContent = "جارٍ تحميل الدول...";

  let countries = [];

  try {
    const response = await fetch(
      "https://restcountries.com/v3.1/all?fields=name,cca2,translations"
    );

    if (!response.ok) throw new Error();

    const data = await response.json();

    countries = data.map(country => ({
      code: country.cca2,
      name: country.translations?.ara?.common || country.name.common,
      apiName: country.name.common
    }));

  } catch {
    try {
      const response = await fetch(
        "https://countriesnow.space/api/v0.1/countries/positions"
      );

      if (!response.ok) throw new Error();

      const data = await response.json();

      countries = (data.data || []).map(country => ({
        code: country.iso2,
        name: country.name,
        apiName: country.name
      }));

    } catch {
      countrySelect.innerHTML =
        '<option value="EG" data-country-name="Egypt">مصر</option>';

      countrySelect.disabled = false;
      countrySelect.value = "EG";

      cityStatus.textContent =
        "تعذر تحميل الدول، يمكنك اختيار مصر مؤقتًا.";

      return;
    }
  }

  countries.sort((a, b) =>
    a.name.localeCompare(b.name, "ar")
  );

  countrySelect.innerHTML = `
    <option value="">اختاري الدولة</option>
    ${countries.map(country => `
      <option
        value="${safeText(country.code)}"
        data-country-name="${safeText(country.apiName)}"
      >
        ${safeText(country.name)}
      </option>
    `).join("")}
  `;

  countrySelect.disabled = false;
  countrySelect.value = savedLocation?.countryCode || "EG";

  if (savedLocation?.cityName) {
    cityInput.value = "";
    await loadCities(true);
  } else {
    cityStatus.textContent =
      "اختاري الدولة لعرض المدن التابعة لها.";
  }
}
// تحميل مدن الدولة
async function loadCities(restore = false) {
  const option = countrySelect.options[countrySelect.selectedIndex];
  const countryName = option?.dataset.countryName;

  cities = [];
  selectedCity = null;
  loadButton.disabled = true;

  cityResults.disabled = true;
  cityResults.innerHTML =
    '<option value="">جارٍ تحميل المدن...</option>';

  resultContainer.innerHTML = "";

  if (!countryName) {
    cityStatus.textContent = "اختاري الدولة أولًا.";
    return;
  }

  cityStatus.textContent = "جارٍ تحميل المدن...";

  try {
    const response = await fetch(
      "https://countriesnow.space/api/v0.1/countries/cities",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          country: countryName
        })
      }
    );

    if (!response.ok) throw new Error();

    const data = await response.json();

    if (data.error || !Array.isArray(data.data)) {
      throw new Error();
    }

    cities = data.data;

    if (!cities.length) throw new Error();

    filterCities();

    cityStatus.textContent =
      `تم تحميل ${cities.length} مدينة. اختاري مدينتك.`;

    if (restore && savedLocation?.cityName) {
      const index = cities.findIndex(city =>
        city.toLowerCase() === savedLocation.cityName.toLowerCase()
      );

      if (index !== -1) {
        cityResults.value = String(index);
        await chooseCity();

        if (selectedCity) {
          await loadPrayerTimes();
        }
      }
    }

  } catch {
    cityResults.innerHTML =
      '<option value="">تعذر تحميل المدن</option>';

    cityStatus.textContent =
      "تعذر تحميل المدن. حاولي مرة أخرى.";
  }
}

// تصفية المدن بالبحث الاختياري
function filterCities() {
  const search = cityInput.value.trim().toLowerCase();

  const filtered = cities
    .map((name, index) => ({ name, index }))
    .filter(city =>
      city.name.toLowerCase().includes(search)
    );

  cityResults.innerHTML = `
    <option value="">اختاري المدينة</option>
    ${filtered.map(city => `
      <option value="${city.index}">
        ${safeText(city.name)}
      </option>
    `).join("")}
  `;

  cityResults.disabled = filtered.length === 0;

  selectedCity = null;
  loadButton.disabled = true;

  if (!filtered.length) {
    cityStatus.textContent = "لا توجد نتائج بهذا الاسم.";
  }
}

// اختيار المدينة وجلب إحداثياتها
async function chooseCity() {
  const index = Number(cityResults.value);
  const cityName = cities[index];

  selectedCity = null;
  loadButton.disabled = true;

  if (cityResults.value === "" || !cityName) return;

  cityStatus.textContent = "جارٍ تحديد موقع المدينة...";

  try {
    const response = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search" +
      `?name=${encodeURIComponent(cityName)}` +
      "&count=10&language=ar&format=json"
    );

    if (!response.ok) throw new Error();

    const data = await response.json();
    const countryCode = countrySelect.value.toUpperCase();

    const match = (data.results || []).find(city =>
      city.country_code?.toUpperCase() === countryCode
    );

    if (!match) throw new Error();

    selectedCity = match;
    loadButton.disabled = false;

    cityStatus.textContent =
      `المدينة المختارة: ${cityName}`;

  } catch {
    cityStatus.textContent =
      "تعذر تحديد موقع المدينة. جربي مدينة أخرى.";
  }
}

  // التاريخ الحالي
  function getDateString() {
    const now = new Date();

    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const year = now.getFullYear();

    return `${day}-${month}-${year}`;
  }

  // تنظيف الوقت
  function cleanTime(value) {
    const match = String(value || "").match(/\d{1,2}:\d{2}/);

    return match ? match[0] : "--:--";
  }

  // جلب المواقيت
  async function loadPrayerTimes() {
    if (!selectedCity) {
      cityStatus.textContent =
        "اختاري المدينة من القائمة أولًا.";
      return;
    }

    loadButton.disabled = true;
    loadButton.textContent = "جارٍ تحميل المواقيت...";

    showMessage("جارٍ تحميل مواقيت الصلاة...");

    try {
      const date = getDateString();

      const url =
        `https://api.aladhan.com/v1/timings/${date}` +
        `?latitude=${selectedCity.latitude}` +
        `&longitude=${selectedCity.longitude}`;

      const response = await fetch(url);
      const result = await response.json();

      if (
        !response.ok ||
        result.code !== 200 ||
        !result.data
      ) {
        throw new Error();
      }

      currentPrayerData = result.data;

      localStorage.setItem(
        "mawa_prayer_location",
        JSON.stringify({
          countryCode: countrySelect.value,
          cityName: selectedCity.name,
          latitude: selectedCity.latitude,
          longitude: selectedCity.longitude
        })
      );

      renderPrayerTimes(result.data);

    } catch {
      currentPrayerData = null;

      showMessage(
        "تعذر تحميل مواقيت الصلاة. حاولي مرة أخرى."
      );

    } finally {
      loadButton.disabled = !selectedCity;
      loadButton.textContent = "عرض المواقيت";
    }
  }

  // عرض المواقيت
  function renderPrayerTimes(data) {
    if (countdownInterval) {
      clearInterval(countdownInterval);
    }

    const timings = data.timings;
    const hijri = data.date.hijri;

    resultContainer.innerHTML = `
      <div class="prayer-date-info">
        <h3>
          مواقيت الصلاة في ${safeText(selectedCity.name)}
        </h3>

        <p>${safeText(data.date.readable || "")}</p>

        <p class="prayer-hijri-date">
          ${safeText(hijri.weekday.ar || "")}
          ${safeText(hijri.day || "")}
          ${safeText(hijri.month.ar || "")}
          ${safeText(hijri.year || "")} هـ
        </p>

        <p>${safeText(data.meta.timezone || "")}</p>
      </div>

      <div class="prayer-times-grid">
        ${prayers.map(prayer => `
          <div class="prayer-time-card">
            <span class="prayer-time-icon">
              ${prayer.icon}
            </span>

            <span class="prayer-time-name">
              ${prayer.name}
            </span>

            <strong>
              ${cleanTime(timings[prayer.key])}
            </strong>
          </div>
        `).join("")}
      </div>

      <div class="next-prayer-box">
        <span>الصلاة القادمة</span>
        <h3 id="nextPrayerName">--</h3>
        <p id="nextPrayerCountdown">
          جارٍ حساب الوقت المتبقي...
        </p>
      </div>

      <p class="prayer-source-note">
        المواقيت محسوبة حسب الموقع الجغرافي،
        وقد تختلف قليلًا عن مواقيت المسجد المحلي.
      </p>
    `;

    updateCountdown();

    countdownInterval = setInterval(
      updateCountdown,
      1000
    );
  }

  // حساب الصلاة القادمة
  function updateCountdown() {
    if (!currentPrayerData) return;

    const nameElement =
      document.getElementById("nextPrayerName");

    const countdownElement =
      document.getElementById("nextPrayerCountdown");

    if (!nameElement || !countdownElement) return;

    const timeZone =
      currentPrayerData.meta.timezone || "UTC";

    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());

    const values = {};

    parts.forEach(part => {
      if (part.type !== "literal") {
        values[part.type] = Number(part.value);
      }
    });

    const nowValue = Date.UTC(
      values.year,
      values.month - 1,
      values.day,
      values.hour,
      values.minute,
      values.second
    );

    let nextPrayer = null;

    for (const prayer of prayers) {
      const time = cleanTime(
        currentPrayerData.timings[prayer.key]
      );

      if (time === "--:--") continue;

      const [hour, minute] =
        time.split(":").map(Number);

      const prayerValue = Date.UTC(
        values.year,
        values.month - 1,
        values.day,
        hour,
        minute
      );

      if (prayerValue > nowValue) {
        nextPrayer = {
          name: prayer.name,
          value: prayerValue
        };

        break;
      }
    }

    if (!nextPrayer) {
      const fajr = cleanTime(
        currentPrayerData.timings.Fajr
      );

      const [hour, minute] =
        fajr.split(":").map(Number);

      const tomorrow = new Date(Date.UTC(
        values.year,
        values.month - 1,
        values.day + 1,
        hour,
        minute
      ));

      nextPrayer = {
        name: "الفجر",
        value: tomorrow.getTime()
      };
    }

    const seconds = Math.max(
      0,
      Math.floor((nextPrayer.value - nowValue) / 1000)
    );

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    nameElement.textContent = nextPrayer.name;

    countdownElement.textContent =
      `متبقي ${hours} ساعة و${minutes} دقيقة و${remainingSeconds} ثانية`;
  }
  
  // أحداث الاختيار والبحث

cityInput.addEventListener("input", filterCities);

countrySelect.addEventListener("change", function () {
  cityInput.value = "";

  cityResults.innerHTML =
    '<option value="">جارٍ تحميل المدن...</option>';

  resultContainer.innerHTML = "";

  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

  currentPrayerData = null;

  loadCities();
});

cityResults.addEventListener("change", chooseCity);

loadButton.addEventListener("click", loadPrayerTimes);

  loadCountries();

})();
