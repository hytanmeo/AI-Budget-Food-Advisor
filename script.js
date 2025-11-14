// ========== LANGUAGE STATE & TEXTS ==========
let currentLang = "en";

const TEXTS = {
    en: {
        title: "AI Budget Food Advisor",
        subtitle: "Smart food recommendations based on your budget",
        infoBanner: "ℹ️ App suggests <strong>FOOD TYPES</strong> based on budget + <strong>matches with real restaurants in Ho Chi Minh City</strong>",
        budgetLabel: "💰 Your Budget:",
        areaLabel: "📍 Area:",
        weatherLabel: "🌤 How does the weather feel?",
        tempOptions: {
            neutral: "Normal / I don't care",
            hot: "Hot & sweaty 🥵",
            warm: "Warm but okay 😌",
            cool: "Cool / a bit chilly 🧥",
            rainy: "Rainy / wet 🌧️"
        },
        moodLabel: "😊 Your Mood Today:",
        moods: {
            happy: "😊 Happy",
            sad: "😢 Sad",
            hungry: "🤤 Hungry",
            stressed: "😤 Stressed"
        },
        notesLabel: "✍️ Additional notes (optional):",
        notesPlaceholder: "E.g., vegetarian, in a hurry...",
        buttonText: "🔍 Find Food Now!",
        placeholderTitle: "Your AI-powered food recommendations will appear here!",
        placeholderSub: "Fill in the details on the left and click \"Find Food Now\"."
    },
    vi: {
        title: "AI Budget Food Advisor",
        subtitle: "Gợi ý món ăn thông minh theo ví tiền của bạn",
        infoBanner: "ℹ️ Ứng dụng gợi ý <strong>LOẠI MÓN ĂN</strong> theo ngân sách + <strong>ghép với quán ăn thật tại TP.HCM</strong>",
        budgetLabel: "💰 Ngân sách của bạn:",
        areaLabel: "📍 Khu vực (quận):",
        weatherLabel: "🌤 Thời tiết hôm nay cảm giác thế nào?",
        tempOptions: {
            neutral: "Bình thường / Không quan tâm",
            hot: "Nóng bức 🥵",
            warm: "Ấm áp 😌",
            cool: "Mát / Hơi lạnh 🧥",
            rainy: "Mưa / Ẩm ướt 🌧️"
        },
        moodLabel: "😊 Tâm trạng hôm nay:",
        moods: {
            happy: "😊 Vui",
            sad: "😢 Buồn",
            hungry: "🤤 Đói quá",
            stressed: "😤 Căng thẳng"
        },
        notesLabel: "✍️ Ghi chú thêm (không bắt buộc):",
        notesPlaceholder: "VD: ăn chay, đang vội, đi nhóm 3 người...",
        buttonText: "🔍 Tìm món ăn ngay!",
        placeholderTitle: "Gợi ý món ăn bằng AI sẽ xuất hiện ở đây!",
        placeholderSub: "Điền thông tin bên trái rồi bấm \"Tìm món ăn ngay!\"."
    }
};

// ========== DOM ELEMENTS ==========
const budgetSlider       = document.getElementById("budget");
const budgetDisplay      = document.getElementById("budget-display");
const locationSelect     = document.getElementById("location");
const tempFeelSelect     = document.getElementById("temp-feel");
const moodButtons        = document.querySelectorAll(".mood-btn");
const userPrompt         = document.getElementById("user-prompt");
const findBtn            = document.getElementById("find-btn");
const voiceBtn           = document.getElementById("voice-btn");
const loadingDiv         = document.getElementById("loading");
const resultsContentDiv  = document.getElementById("results-content");
const resultsPlaceholder = document.getElementById("results-placeholder");
const langButtons        = document.querySelectorAll(".lang-btn");

// For static texts
const headerTitle    = document.querySelector("header h1");
const headerSubtitle = document.querySelector("header p");
const infoBannerEl   = document.querySelector(".info-banner");
const budgetLabelEl  = document.querySelector("label[for='budget']");
const areaLabelEl    = document.querySelector("label[for='location']");
const tempLabelEl    = document.querySelector("label[for='temp-feel']");
const notesLabelEl   = document.querySelector("label[for='user-prompt']");
const placeholderTitleEl = resultsPlaceholder.querySelector("h2");
const placeholderSubEl   = resultsPlaceholder.querySelector("p");

// ========== APPLY LANGUAGE ==========
function applyLanguage() {
    const t = TEXTS[currentLang];

    headerTitle.textContent    = t.title;
    headerSubtitle.textContent = t.subtitle;
    infoBannerEl.innerHTML     = t.infoBanner;

    budgetLabelEl.textContent  = t.budgetLabel;
    areaLabelEl.textContent    = t.areaLabel;
    tempLabelEl.textContent    = t.weatherLabel;
    notesLabelEl.textContent   = t.notesLabel;

    // Weather select options
    tempFeelSelect.options[0].text = t.tempOptions.neutral;
    tempFeelSelect.options[1].text = t.tempOptions.hot;
    tempFeelSelect.options[2].text = t.tempOptions.warm;
    tempFeelSelect.options[3].text = t.tempOptions.cool;
    tempFeelSelect.options[4].text = t.tempOptions.rainy;

    // Mood buttons
    moodButtons.forEach(btn => {
        const mood = btn.dataset.mood;
        btn.textContent = t.moods[mood];
    });

    // Notes placeholder & button text
    if (!voiceBtn.classList.contains("listening")) {
        userPrompt.placeholder = t.notesPlaceholder;
    }
    findBtn.textContent = t.buttonText;

    // Placeholder panel
    placeholderTitleEl.textContent = t.placeholderTitle;
    placeholderSubEl.textContent   = t.placeholderSub;
}

// ========== LANGUAGE TOGGLE EVENTS ==========
langButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        const lang = btn.dataset.lang;
        if (lang === currentLang) return;

        currentLang = lang;
        langButtons.forEach(b => b.classList.toggle("active", b === btn));
        applyLanguage();
    });
});

// ========== HELPERS ==========
function normalizeVN(str) {
    return str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")  
        .replace(/đ/g, "d")
        .replace(/[^a-z0-9\s]/g, "")      
        .trim();
}

function getDishKey(rawName) {
    const n = normalizeVN(rawName);

    if (n.includes("pho")) return "pho";
    if (n.includes("bun bo")) return "bun bo";
    if (n.includes("bun rieu")) return "bun rieu";
    if (n.includes("bun dau")) return "bun dau";
    if (n.includes("banh mi")) return "banh mi";
    if (n.includes("com tam")) return "com tam";
    if (n.includes("com ga")) return "com ga";
    if (n.includes("goi cuon") || n.includes("spring roll")) return "goi cuon";
    if (n.includes("che")) return "che";
    if (n.includes("lau") || n.includes("hotpot")) return "lau";
    if (n.includes("sushi")) return "sushi";
    if (n.includes("pizza")) return "pizza";
    if (n.includes("chay") || n.includes("vegetarian") || n.includes("vegan")) return "chay";

    // fallback
    return n;
}

// ========== LOCAL DATABASE – HCMC RESTAURANTS ==========
const RESTAURANTS = [
    // === PHỞ ===
    { name: "Phở Hòa Pasteur", district: "District 3", address: "260C Pasteur, District 3", avgPrice: 90000, dishType: "pho" },
    { name: "Phở Lệ", district: "District 5", address: "413-415 Nguyen Trai, District 5", avgPrice: 95000, dishType: "pho" },
    { name: "Phở Phú Vương", district: "District 1", address: "120 Nguyen Thai Binh, District 1", avgPrice: 65000, dishType: "pho" },

    // === BÚN BÒ ===
    { name: "Bún Bò Đông Ba", district: "Binh Thanh", address: "140 Nguyen Gia Tri, Binh Thanh", avgPrice: 45000, dishType: "bun bo" },
    { name: "Bún Bò Gánh", district: "District 3", address: "110 Ly Chinh Thang, District 3", avgPrice: 65000, dishType: "bun bo" },
    { name: "Bún Bò HUẾ", district: "District 1", address: "175 Co Giang, District 1", avgPrice: 45000, dishType: "bun bo" },

    // === CƠM TẤM ===
    { name: "Cơm Tấm Ba Ghiền", district: "Phu Nhuan", address: "84 Dang Van Ngu, Phu Nhuan", avgPrice: 85000, dishType: "com tam" },
    { name: "Cơm Tấm Hiền", district: "District 8", address: "935 Ta Quang Buu, District 8", avgPrice: 50000, dishType: "com tam" },
    { name: "Cơm Tấm A Hái", district: "District 6", address: "45 Hau Giang, District 6", avgPrice: 38000, dishType: "com tam" },

    // === BÁNH MÌ ===
    { name: "Bánh Mì Huynh Hoa", district: "District 1", address: "26 Le Thi Rieng, District 1", avgPrice: 65000, dishType: "banh mi" },
    { name: "Bánh Mì Hoàng Lam", district: "Phu Nhuan", address: "168 Nguyen Thuong Hien, Phu Nhuan", avgPrice: 55000, dishType: "banh mi" },
    { name: "Bánh Mì Chim Chạy", district: "District 10", address: "420 Nguyen Tri Phuong, District 10", avgPrice: 35000, dishType: "banh mi" },

    // === CƠM GÀ ===
    { name: "Cơm Gà Hải Nam", district: "District 6", address: "140 Hau Giang, District 6", avgPrice: 60000, dishType: "com ga" },
    { name: "Cơm Gà Xối Mỡ Lan Anh", district: "Go Vap", address: "952 Quang Trung, Go Vap", avgPrice: 30000, dishType: "com ga" },
    { name: "Cơm Gà Thạch Lam", district: "District 4", address: "89/19 Đoàn Văn Bơ, District 4", avgPrice: 55000, dishType: "com ga" },

    // === BÚN ĐẬU ===
    { name: "Bún Đậu Mẹt", district: "District 7", address: "554 Le Van Luong, District 7", avgPrice: 65000, dishType: "bun dau" },
    { name: "Bún Đậu A Chảnh", district: "District 10", address: "175 Thanh Thai, District 10", avgPrice: 57000, dishType: "bun dau" },
    { name: "Bún Đậu Cô Khàn", district: "District 1", address: "102/26 Cong Quynh, District 1", avgPrice: 55000, dishType: "bun dau" },

    // === LẨU / NÓNG ===
    { name: "Lẩu Gà Ớt Hiểm 109", district: "Binh Thanh", address: "23/2 Le Van Duyet, Binh Thanh", avgPrice: 179000, dishType: "lau" },
    { name: "Lẩu Chay Hằng Thiện", district: "Thu Duc", address: "25B Duong so 12, Thu Duc", avgPrice: 49000, dishType: "lau" },
    { name: "Lẩu Bò Nhà Gỗ Sài Gòn", district: "Binh Tan", address: "288 Ten Lua, Binh Tan", avgPrice: 140000, dishType: "lau" },

    // === CHÈ / TRÁNG MIỆNG ===
    { name: "Chè Thái Y Phương", district: "District 5", address: "382 Nguyen Tri Phuong, District 5", avgPrice: 30000, dishType: "che" },
    { name: "Chè Hiển Khánh", district: "District 3", address: "718 Nguyen Dinh Chieu, District 3", avgPrice: 15000, dishType: "che" },
    { name: "Quán Chè 3 Màu Ngon", district: "Tan Phu", address: "19 Nguyen Nhu Lam, Tan Phu", avgPrice: 30000, dishType: "che" },

    // === SUSHI ===
    { name: "Ikai Sushi", district: "District 6", address: "27 Hau Giang, District 6", avgPrice: 880000, dishType: "sushi" },
    { name: "Tokyo Deli", district: "District 11", address: "184 Le Dai Hanh, District 11", avgPrice: 60000, dishType: "sushi" },
    { name: "Sushi Hokkaido", district: "District 7", address: "Crescent Mall, District 7", avgPrice: 150000, dishType: "sushi" },

    // === PIZZA / ĐỒ TÂY ===
    { name: "Pizza 4P's", district: "District 1", address: "8/15 Le Thanh Ton, District 1", avgPrice: 200000, dishType: "pizza" },
    { name: "The Pizza Company", district: "Binh Thanh", address: "10D Hoang Hoa Tham, Binh Thanh", avgPrice: 180000, dishType: "pizza" },
    { name: "Domino’s Pizza", district: "Tan Binh", address: "88-90 Bau Cat, Tan Binh", avgPrice: 170000, dishType: "pizza" },

    // === GỎI CUỐN ===
    { name: "Gỏi Cuốn Oanh", district: "District 4", address: "198t Xom Chieu, District 4", avgPrice: 30000, dishType: "goi cuon" },
    { name: "Gỏi Cuốn Cô Liễu", district: "District 8", address: "2119 Pham The Hien, District 8", avgPrice: 25000, dishType: "goi cuon" },
    { name: "Gỏi Cuốn Lê Văn Sỹ", district: "District 3", address: "359 Le Van Sy, District 3", avgPrice: 35000, dishType: "goi cuon" },

    // === ĐỒ CHAY ===
    { name: "Cơm Tấm Chay An Nhiên", district: "District 3", address: "932F Truong Sa, District 3", avgPrice: 35000, dishType: "chay" },
    { name: "Cơm Chay Tịnh Tâm", district: "District 11", address: "391 Han Hai Nguyen, District 11", avgPrice: 25000, dishType: "chay" },
    { name: "Lẩu Chay Nhà Nát", district: "District 8", address: "394 Pham Hung, District 8", avgPrice: 150000, dishType: "chay" },
    { name: "Ẩm Thực Chay Tuệ", district: "District 1", address: "76 Mai Thi Luu, District 1", avgPrice: 100000, dishType: "chay" },
    { name: "Buffet Chay D'GEMMA", district: "District 10", address: "Vincom Plaza 3/2, District 10", avgPrice: 139000, dishType: "chay" },
    { name: "Quán Chay Số 12", district: "District 6", address: "12 Binh Tien, District 6", avgPrice: 30000, dishType: "chay" }
];

// ========== MATCH RESTAURANTS ==========
function matchRestaurants(dishNameFromAI, budget, district, isVegetarian = false) {
    const key = getDishKey(dishNameFromAI);

    const minPrice = Math.max(15000, Math.round(budget * 0.5));
    const maxPrice = budget + 10000;

    let filtered = RESTAURANTS.filter(r => {
        const rKey = getDishKey(r.dishType);

        if (isVegetarian && rKey !== "chay") return false;

        return (
            (rKey === key || rKey.includes(key) || key.includes(rKey)) &&
            r.avgPrice >= minPrice &&
            r.avgPrice <= maxPrice &&
            r.district === district
        );
    });

    if (filtered.length === 0) {
        filtered = RESTAURANTS.filter(r => {
            const rKey = getDishKey(r.dishType);

            if (isVegetarian && rKey !== "chay") return false;

            return (
                (rKey === key || rKey.includes(key) || key.includes(rKey)) &&
                r.avgPrice >= minPrice &&
                r.avgPrice <= maxPrice
            );
        });
    }

    return filtered.sort(
        (a, b) => Math.abs(a.avgPrice - budget) - Math.abs(b.avgPrice - budget)
    );
}

// ========== EVENT LISTENERS SETUP ==========
function setupEventListeners() {
    budgetSlider.addEventListener("input", () => {
        budgetDisplay.textContent = parseInt(budgetSlider.value).toLocaleString("vi-VN") + "đ";
    });

    moodButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            moodButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
        });
    });

    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.continuous = false;
        recognition.interimResults = false;

        voiceBtn.addEventListener("click", () => {
            voiceBtn.classList.add("listening");
            userPrompt.placeholder = "🎤 Listening...";
            recognition.start();
        });

        recognition.onresult = (event) => { userPrompt.value = event.results[0][0].transcript; };
        recognition.onerror = () => { userPrompt.placeholder = "Voice input failed ❌"; };
        recognition.onend = () => {
            voiceBtn.classList.remove("listening");
            userPrompt.placeholder = TEXTS[currentLang].notesPlaceholder;
        };
    } else {
        voiceBtn.style.display = "none";
    }

    findBtn.addEventListener("click", handleFindFoodClick);
}

// ========== MAIN: FIND FOOD ==========
async function handleFindFoodClick() {
    const budget    = parseInt(budgetSlider.value);
    const district  = locationSelect.value;
    const tempFeel  = tempFeelSelect.value;
    const mood      = document.querySelector(".mood-btn.active")?.dataset.mood || "normal";
    const notes     = userPrompt.value || "None";

    const isVegetarian = /chay|vegetarian|vegan/i.test(notes);

    let tier = "low";
    if (budget <= 40000) tier = "low";
    else if (budget <= 80000) tier = "medium";
    else if (budget <= 150000) tier = "high";
    else tier = "luxury";

    resultsPlaceholder.classList.add("hidden");
    resultsContentDiv.innerHTML = "";
    loadingDiv.classList.remove("hidden");

    const languageLabel = currentLang === "vi" ? "Vietnamese" : "English";

    try {
const apiRes = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
        budget,
        district,
        tempFeel,
        mood,
        notes,
        tier,
        languageLabel,
        currentLang
    })
});

let data;
try {
    data = await apiRes.json();
} catch (e) {
    const text = await apiRes.text();
    throw new Error(text || "Server returned non-JSON response");
}

if (!apiRes.ok) {
    throw new Error(data.error || "Server error");
}


        renderResults(data, budget, district, isVegetarian);

    } catch (err) {
        console.error(err);
        resultsContentDiv.innerHTML =
            `<div class="error">❌ AI Error: ${err.message}</div>`;
    } finally {
        loadingDiv.classList.add("hidden");
    }
}

// ========== RENDER RESULTS ==========
function renderResults(data, budget, district, isVegetarian) {
    let html = `<div class="ai-summary"><h3>💡 ${data.summary}</h3></div>`;

    (data.recommendations || []).forEach(rec => {
        const matched = matchRestaurants(rec.dishName, budget, district, isVegetarian);
        const hasInDistrict = matched.some(m => m.district === district);

        let headingText;
        if (matched.length === 0) {
            headingText = currentLang === "vi"
                ? "Hiện chưa có quán nào trong database cho món này."
                : "No restaurants in the database for this dish yet.";
        } else if (hasInDistrict) {
            headingText = currentLang === "vi"
                ? `Quán phù hợp trong ${district}:`
                : `Matching restaurants in ${district}:`;
        } else {
            headingText = currentLang === "vi"
                ? `Không tìm được quán đúng ${district}, dưới đây là vài lựa chọn ở quận khác:`
                : `No exact match in ${district}. Here are some options in other districts:`;
        }

        html += `
            <div class="dish-card">
                <div class="dish-icon">${getEmoji(rec.dishName)}</div>
                <h3>${rec.dishName}</h3>
                <p class="price">${rec.priceRange}</p>

                <div class="reason-box">
                    <h4>✨ Why this dish:</h4>
                    <p>${rec.reason}</p>
                </div>

                <div class="tips-box">
                    <h4>💡 Tips:</h4>
                    <p>${rec.tips}</p>
                </div>

                <div class="restaurant-box">
                    <h4>${headingText}</h4>
                    ${
                        matched.length > 0
                        ? matched.map(m => {
                            const mapQuery = encodeURIComponent(`${m.name} ${m.address}`);
                            return `
                            <a href="https://www.google.com/maps/search/?api=1&query=${mapQuery}"
                               target="_blank" rel="noopener noreferrer" class="res-item-link">
                                <div class="res-item">
                                    <b>${m.name}</b> — ${m.district}<br>
                                    <span class="address">📍 ${m.address}</span><br>
                                    <span>Avg price: ${m.avgPrice.toLocaleString("vi-VN")}đ</span>
                                </div>
                            </a>`;
                        }).join("")
                        : ""
                    }
                </div>
            </div>`;
    });

    resultsContentDiv.innerHTML = html;
}

// ========== EMOJI HELPER ==========
function getEmoji(name) {
    const n = name.toLowerCase();

    if (
        n.includes("chay") ||
        n.includes("vegetarian") ||
        n.includes("vegan") ||
        n.includes("plant")
    ) return "🌱";

    if (n.includes("com") || n.includes("rice")) return "🍚";
    if (n.includes("mi") || n.includes("noodle")) return "🍜";
    if (n.includes("banh mi") || n.includes("bread")) return "🥖";
    if (n.includes("pho")) return "🍜";
    if (n.includes("bun")) return "🍜";
    if (n.includes("lau") || n.includes("hotpot")) return "🍲";
    if (n.includes("ga") || n.includes("chicken")) return "🍗";
    if (n.includes("sushi")) return "🍣";
    if (n.includes("pizza")) return "🍕";

    return "🍽️";
}

// ========== INITIALIZE APP ==========
document.addEventListener("DOMContentLoaded", () => {
    applyLanguage();
    setupEventListeners();
});
