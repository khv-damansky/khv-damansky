const SUPABASE_URL = "https://eettebukreoteyggswix.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_exv9yRao97FKgw0Zx7-5Ww_-TSYgaZj";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("review-form");
  const reviewsList = document.getElementById("reviews-list");
  const submitBtn = document.getElementById("submit-btn");

  // Защита от ввода HTML-тегов
  function escapeHTML(str) {
    return str.replace(
      /[&<>'"]/g,
      (tag) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[tag],
    );
  }

  // Загрузка отзывов из базы Supabase
  async function loadReviews() {
    const { data, error } = await supabaseClient.from("reviews").select("*").order("created_at", { ascending: false });

    if (error) {
      reviewsList.innerHTML = "<p>Не удалось загрузить отзывы.</p>";
      console.error("Ошибка загрузки:", error);
      return;
    }

    if (data.length === 0) {
      reviewsList.innerHTML = "<p>Пока нет отзывов. Будьте первым!</p>";
      return;
    }

    reviewsList.innerHTML = "";
    data.forEach((review) => {
      const date = new Date(review.created_at).toLocaleDateString("ru-RU");
      const card = document.createElement("div");
      card.className = "review-card";
      card.innerHTML = `
        <div class="review-header">
          <span class="review-author">${escapeHTML(review.name)}</span>
          <span>${date}</span>
        </div>
        <p>${escapeHTML(review.text)}</p>
      `;
      reviewsList.appendChild(card);
    });
  }

  // Отправка нового отзыва в базу
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("review-name");
    const textInput = document.getElementById("review-text");

    submitBtn.disabled = true;
    submitBtn.textContent = "Отправка...";

    const { error } = await supabaseClient.from("reviews").insert([
      {
        name: nameInput.value.trim(),
        text: textInput.value.trim(),
      },
    ]);

    submitBtn.disabled = false;
    submitBtn.textContent = "Отправить отзыв";

    if (error) {
      alert("Ошибка при отправке отзыва. Попробуйте позже.");
      console.error("Ошибка отправки:", error);
      return;
    }

    form.reset();
    loadReviews(); // Обновляем список на странице
  });

  // Загружаем отзывы при открытии страницы
  loadReviews();
});
