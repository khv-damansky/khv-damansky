const SUPABASE_URL = "https://eettebukreoteyggswix.supabase.co";
const SUPABASE_KEY = "sb_publishable_exv9yRao97FKgw0Zx7-5Ww_-TSYgaZj";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("review-form");
  const reviewsList = document.getElementById("reviews-list");
  const submitBtn = document.getElementById("submit-btn");

  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
  };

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

  // Загрузка отзывов напрямую через fetch
  async function loadReviews() {
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/reviews?select=*&order=created_at.desc`, { headers });

      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }

      const data = await response.json();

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
    } catch (error) {
      reviewsList.innerHTML = "<p>Не удалось загрузить отзывы.</p>";
      console.error("Ошибка загрузки:", error);
    }
  }

  // Отправка нового отзыва напрямую через fetch
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("review-name");
    const textInput = document.getElementById("review-text");

    submitBtn.disabled = true;
    submitBtn.textContent = "Отправка...";

    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/reviews`, {
        method: "POST",
        headers: {
          ...headers,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          name: nameInput.value.trim(),
          text: textInput.value.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }

      form.reset();
      loadReviews();
    } catch (error) {
      alert("Ошибка при отправке отзыва. Попробуйте позже.");
      console.error("Ошибка отправки:", error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Отправить отзыв";
    }
  });

  loadReviews();
});
