/* Перед публикацией вставьте URL веб-приложения Google Apps Script в SCRIPT_URL. */
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxO257E7xRol7fMEShog-6BxF4MpGXK4BI7YKZoXQ9D0iEZzbTocBvDwK5XvrOy4z6RHg/exec";

const form = document.querySelector("#rsvp-form");
const successPanel = document.querySelector("#success-panel");
const errorMessage = document.querySelector("#form-error");
const submitButton = form.querySelector("button[type='submit']");

function showError(message) { errorMessage.textContent = message; }
function isConfigured() {
  return SCRIPT_URL.startsWith("https://script.google.com/macros/s/") && SCRIPT_URL.endsWith("/exec");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("");
  if (!form.reportValidity()) return;

  if (!isConfigured()) {
    showError("Анкета пока не подключена. Перед публикацией настройте Google Sheets по инструкции.");
    return;
  }

  const data = new FormData(form);
  const payload = {
    guestName: String(data.get("guestName") || "").trim(),
    attendance: String(data.get("attendance") || "").trim(),
    music: String(data.get("music") || "").trim(),
    website: String(data.get("website") || "").trim(),
    source: "wedding-invitation",
    submittedAt: new Date().toISOString()
  };

  if (payload.guestName.length < 2) {
    showError("Пожалуйста, укажите ваше ФИО.");
    document.querySelector("#guest-name").focus();
    return;
  }
  if (!payload.attendance) {
    showError("Пожалуйста, отметьте, сможете ли вы присутствовать.");
    return;
  }

  submitButton.disabled = true;
  submitButton.querySelector("span:first-child").textContent = "Отправляем…";

  try {
    // text/plain — простой cross-origin запрос без CORS preflight.
    // no-cors не даёт прочитать ответ Google; перед рассылкой обязательно проверьте запись в таблице.
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    form.hidden = true;
    successPanel.hidden = false;
    successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (error) {
    console.error("Не удалось отправить ответ:", error);
    showError("Не получилось отправить ответ. Проверьте подключение к интернету и попробуйте ещё раз.");
    submitButton.disabled = false;
    submitButton.querySelector("span:first-child").textContent = "Отправить ответ";
  }
});
