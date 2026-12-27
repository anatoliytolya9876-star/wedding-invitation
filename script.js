/* Свадебная анкета Романа и Анны. URL веб-приложения уже подключён. */
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxO257E7xRol7fMEShog-6BxF4MpGXK4BI7YKZoXQ9D0iEZzbTocBvDwK5XvrOy4z6RHg/exec";

const form = document.querySelector("#rsvp-form");
const successPanel = document.querySelector("#success-panel");
const errorMessage = document.querySelector("#form-error");
const submitButton = form.querySelector("button[type='submit']");
const buttonLabel = submitButton.querySelector(".button-label");
const allowedAttendance = new Set(["Буду", "Не смогу"]);

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add("is-visible");
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.classList.remove("is-visible");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearError();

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
  if (!allowedAttendance.has(payload.attendance)) {
    showError("Пожалуйста, выберите вариант присутствия.");
    return;
  }

  submitButton.disabled = true;
  buttonLabel.textContent = "Отправляем…";
  form.setAttribute("aria-busy", "true");

  try {
    // Google Apps Script принимает простой POST text/plain без CORS preflight.
    // В режиме no-cors браузер скрывает тело ответа; запись подтверждается в Google Sheets.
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
    console.error("Не удалось отправить свадебную анкету:", error);
    showError("Не получилось отправить ответ. Проверьте интернет и попробуйте ещё раз.");
    submitButton.disabled = false;
    buttonLabel.textContent = "Отправить ответ";
    form.removeAttribute("aria-busy");
  }
});
