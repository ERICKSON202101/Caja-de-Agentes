const translations = {
  es: {
    languageLabel: "Idioma", eyebrow: "TU NEGOCIO, MEJOR ORGANIZADO",
    welcomeTitle: "Bienvenido a tu espacio de negocio.",
    welcomeCopy: "Comencemos con algunos datos básicos. Podrás actualizar esta información más adelante.",
    firstStep: "PRIMER PASO", setupTitle: "Configura tu negocio",
    businessNameLabel: "Nombre del negocio", businessNamePlaceholder: "Ej. Mi negocio",
    businessTypeLabel: "Tipo de negocio", chooseType: "Selecciona una categoría",
    typeRetail: "Comercio / Tienda", typeServices: "Servicios profesionales",
    typeFood: "Alimentos y bebidas", typeDigital: "Negocio digital",
    typeBeauty: "Belleza y cuidado personal", typeOther: "Otro",
    saveBusiness: "Guardar configuración",
    localNote: "Por ahora, estos datos se guardan únicamente en este dispositivo.",
    foundationNote: "Esta es la base inicial de EAS Business Kit. Los módulos se habilitarán a medida que se desarrollen y prueben.",
    footerLabel: "Excelencia · Automatización · Soluciones",
    logoutLabel: "Cerrar sesión",
    nameRequired: "Escribe el nombre de tu negocio.",
    typeRequired: "Selecciona el tipo de negocio.",
    saved: "Configuración guardada en este dispositivo.",
    saveFailed: "No se pudo guardar la información en este navegador."
  },
  en: {
    languageLabel: "Language", eyebrow: "YOUR BUSINESS, BETTER ORGANIZED",
    welcomeTitle: "Welcome to your business workspace.",
    welcomeCopy: "Let's start with a few basic details. You can update this information later.",
    firstStep: "FIRST STEP", setupTitle: "Set up your business",
    businessNameLabel: "Business name", businessNamePlaceholder: "e.g. My business",
    businessTypeLabel: "Business type", chooseType: "Choose a category",
    typeRetail: "Retail / Store", typeServices: "Professional services",
    typeFood: "Food and beverage", typeDigital: "Digital business",
    typeBeauty: "Beauty and personal care", typeOther: "Other",
    saveBusiness: "Save setup",
    localNote: "For now, this information is saved only on this device.",
    foundationNote: "This is the initial EAS Business Kit foundation. Modules will become available as they are developed and tested.",
    footerLabel: "Excellence · Automation · Solutions",
    logoutLabel: "Sign out",
    nameRequired: "Enter your business name.",
    typeRequired: "Choose a business type.",
    saved: "Setup saved on this device.",
    saveFailed: "This browser could not save the information."
  }
};

const STORAGE_KEY = "eas-business-kit:business-profile";
const languageSelect = document.querySelector("#language-select");
const businessForm = document.querySelector("#business-form");
const nameInput = document.querySelector("#business-name");
const typeSelect = document.querySelector("#business-type");
const nameError = document.querySelector("#name-error");
const typeError = document.querySelector("#type-error");
const saveStatus = document.querySelector("#save-status");

function currentLanguage() {
  return languageSelect.value === "en" ? "en" : "es";
}

function setFieldError(field, errorElement, message) {
  errorElement.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function clearFieldError(field, errorElement) {
  setFieldError(field, errorElement, "");
}

function applyLanguage(language) {
  const selected = translations[language] ? language : "es";
  document.documentElement.lang = selected;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (translations[selected][key]) element.textContent = translations[selected][key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (translations[selected][key]) element.placeholder = translations[selected][key];
  });
  languageSelect.value = selected;
  languageSelect.setAttribute("aria-label", translations[selected].languageLabel);
  clearFieldError(nameInput, nameError);
  clearFieldError(typeSelect, typeError);
  saveStatus.textContent = "";
}

function loadBusinessProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const profile = JSON.parse(raw);
    if (typeof profile.businessName === "string") nameInput.value = profile.businessName;
    if (typeof profile.businessType === "string") typeSelect.value = profile.businessType;
  } catch {
    saveStatus.textContent = translations[currentLanguage()].saveFailed;
  }
}

languageSelect.addEventListener("change", () => applyLanguage(currentLanguage()));

nameInput.addEventListener("input", () => clearFieldError(nameInput, nameError));
typeSelect.addEventListener("change", () => clearFieldError(typeSelect, typeError));

businessForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const t = translations[currentLanguage()];
  const businessName = nameInput.value.trim();
  const businessType = typeSelect.value;
  clearFieldError(nameInput, nameError);
  clearFieldError(typeSelect, typeError);
  saveStatus.textContent = "";

  if (!businessName) {
    setFieldError(nameInput, nameError, t.nameRequired);
    nameInput.focus();
    return;
  }
  if (!businessType) {
    setFieldError(typeSelect, typeError, t.typeRequired);
    typeSelect.focus();
    return;
  }

  const profile = {
    businessName: businessName.slice(0, 80),
    businessType,
    updatedAt: new Date().toISOString()
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    saveStatus.textContent = t.saved;
  } catch {
    saveStatus.textContent = t.saveFailed;
  }
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());
applyLanguage("es");
loadBusinessProfile();

if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      // The app remains usable online if offline support cannot be enabled.
    });
  });
}
