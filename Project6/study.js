
const subjects = [
  {
    id: "animal",
    name: "علم الحيوان",
    icon: "🐾",
    chapters: [
      "تصنيف الكائنات الحية",
      "الحبليات",
      "الفقاريات",
      "الأسماك",
      "البرمائيات",
      "الزواحف",
      "الطيور",
      "الثدييات"
    ]
  },
  {
    id: "plant",
    name: "علم النبات",
    icon: "🌱",
    chapters: ["بكتيريا", "فيروسات", "طحالب"]
  },
  {
    id: "physics",
    name: "فيزياء",
    icon: "⚡",
    chapters: [
      "الشحنة والمادة",
      "التيار الكهربي وقانون أوم",
      "المكثفات",
      "انعكاس الضوء",
      "انكسار الضوء",
      "الآلات البصرية"
    ]
  },
  {
    id: "psychology",
    name: "علم نفس",
    icon: "🧠",
    chapters: [
      "التعريف بعلم نفس النمو ومفاهيمه",
      "العوامل المؤثرة في النمو",
      "مراحل النمو",
      "من مشكلات الطفولة والمراهقة"
    ]
  },
  {
    id: "history",
    name: "تاريخ التربية",
    icon: "📜",
    chapters: [
      "مدخل إلى علم تاريخ التربية",
      "التربية في المجتمعات البدائية",
      "التربية في مصر القديمة (الفرعونية)",
      "التربية اليونانية القديمة (بلاد الإغريق)"
    ]
  },
  {
    id: "english",
    name: "English",
    icon: "🇬🇧",
    chapters: ["Unit 1", "Unit 2", "Unit 3", "Unit 4"]
  }
];

let currentSubject = null;
let currentChapter = null;

const sections = {
  lectures: "المحاضرات",
  summaries: "الملخصات",
  notes: "الملاحظات",
  tasks: "الواجبات",
  files: "الملفات"
};

let achievements =
  JSON.parse(localStorage.getItem("achievements")) || [];

let weeklyGoal =
  Number(localStorage.getItem("weeklyGoal")) || 5;

function hideAllPages() {
  document.querySelectorAll("main section").forEach(page => {
    page.classList.add("hidden");
  });
}

function goHome() {
  hideAllPages();
  document.getElementById("homePage").classList.remove("hidden");
}

function showSubjects() {
  hideAllPages();
  document.getElementById("subjectsPage").classList.remove("hidden");
}

function renderSubjects() {
  const container = document.getElementById("subjectsContainer");

  container.innerHTML = subjects.map(subject => `
    <div class="subject-card" onclick="openSubject('${subject.id}')">
      <span>${subject.icon}</span>
      <strong>${subject.name}</strong>
      <p>${subject.chapters.length} فصول</p>
    </div>
  `).join("");
}

function openSubject(id) {
  currentSubject = subjects.find(subject => subject.id === id);

  hideAllPages();
  document.getElementById("chaptersPage").classList.remove("hidden");

  document.getElementById("subjectTitle").textContent =
    currentSubject.name;

  document.getElementById("chaptersContainer").innerHTML =
    currentSubject.chapters.map((chapter, index) => `
      <div class="chapter-card" onclick="openChapter(${index})">
        <strong>الفصل ${index + 1}</strong>
        <p>${chapter}</p>
      </div>
    `).join("");
}

function openChapter(index) {
  currentChapter = currentSubject.chapters[index];

  hideAllPages();
  document.getElementById("contentPage").classList.remove("hidden");

  document.getElementById("chapterTitle").textContent =
    currentChapter;

  showSection("lectures");
}

function showSection(type) {
  const title = sections[type];

  document.getElementById("contentArea").innerHTML = `
    <div class="empty">
      <h3>${title}</h3>
      <p>لا توجد ${title} مضافة لهذا الفصل حتى الآن.</p>
    </div>
  `;
}

function goChapters() {
  hideAllPages();
  document.getElementById("chaptersPage").classList.remove("hidden");
}

function openAchievements() {
  hideAllPages();
  document.getElementById("achievementsPage").classList.remove("hidden");

  document.getElementById("weeklyGoal").value = weeklyGoal;

  renderAchievements();
  updateStats();
}

function addAchievement() {
  const input = document.getElementById("achievementInput");
  const value = input.value.trim();

  if (!value) {
    alert("اكتبي الإنجاز الأول!");
    return;
  }

  achievements.push({
    id: Date.now(),
    text: value,
    date: new Date().toLocaleDateString("en-CA")
  });

  localStorage.setItem("achievements", JSON.stringify(achievements));

  input.value = "";

  renderAchievements();
  updateStats();
}

function renderAchievements() {
  const container = document.getElementById("achievementsList");

  if (achievements.length === 0) {
    container.innerHTML = `
      <div class="empty">
        <h3>لسه مفيش إنجازات 💙</h3>
        <p>ابدئي بأول إنجاز ليكي!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = achievements.map(item => `
    <div class="achievement-item">
      <p>
        🏅 ${escapeHTML(item.text)}
        <br>
        <small>${item.date}</small>
      </p>

      <button class="delete-btn" onclick="deleteAchievement(${item.id})">
        حذف
      </button>
    </div>
  `).join("");
}

function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function deleteAchievement(id) {
  if (!confirm("متأكدة إنك عايزة تحذفي الإنجاز؟")) return;

  achievements = achievements.filter(item => item.id !== id);

  localStorage.setItem("achievements", JSON.stringify(achievements));

  renderAchievements();
  updateStats();
}

function saveGoal() {
  const input = document.getElementById("weeklyGoal");
  const value = Number(input.value);

  if (!Number.isInteger(value) || value < 1 || value > 100) {
    alert("اختاري هدفًا من 1 إلى 100 إنجاز.");
    return;
  }

  weeklyGoal = value;
  localStorage.setItem("weeklyGoal", weeklyGoal);

  updateStats();
  alert("تم حفظ هدفك الأسبوعي 💙");
}

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day;

  now.setDate(now.getDate() + diff);
  now.setHours(0, 0, 0, 0);

  return now;
}

function getWeeklyAchievements() {
  const start = getWeekStart();

  return achievements.filter(item => {
    const date = new Date(item.date + "T12:00:00");
    return date >= start;
  }).length;
}

function updateStats() {
  document.getElementById("totalAchievements").textContent =
    achievements.length;

  const uniqueDays = new Set(
    achievements.map(item => item.date)
  );

  document.getElementById("studyDays").textContent =
    uniqueDays.size;

  const weeklyCount = getWeeklyAchievements();

  const percentage = Math.min(
    Math.round((weeklyCount / weeklyGoal) * 100),
    100
  );

  document.getElementById("goalText").textContent =
    `أنجزتي ${weeklyCount} من ${weeklyGoal} هذا الأسبوع`;

  document.getElementById("progressBar").style.width =
    percentage + "%";

  document.getElementById("progressText").textContent =
    percentage + "% من هدفك الأسبوعي";
}

renderSubjects();
