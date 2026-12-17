// Получаем элементы интерфейса
const passport = document.getElementById("passport");
const destination = document.getElementById("destination");
const result = document.getElementById("result");

// Массив визовых правил
let visaRules = [];

// Названия и цветовые классы визовых статусов
const visaStatuses = {
    visa_free: {
        text: "Виза не требуется",
        color: "green"
    },
    visa_required: {
        text: "Требуется виза",
        color: "yellow"
    },
    evisa: {
        text: "Требуется электронная виза",
        color: "yellow"
    },
    visa_on_arrival: {
        text: "Виза по прибытии",
        color: "yellow"
    },
    entry_prohibited: {
        text: "Въезд запрещён",
        color: "red"
    },
    unknown: {
        text: "Нет подтверждённых данных для выбранного направления. Рекомендуем уточнить визовые требования на официальном сайте МИД или посольства страны назначения.",
        color: "gray"
    }
};

// Загрузка списка стран и визовых правил из JSON
async function loadCountries() {
    try {
        const response = await fetch("data/visa-data.json");

        if (!response.ok) {
            throw new Error("Ошибка загрузки данных");
        }

        const data = await response.json();

        // Сохраняем визовые правила
        visaRules = data.rules;

        // Заполняем оба списка стран
        data.countries.forEach(country => {
            passport.add(new Option(country.name, country.code));
            destination.add(new Option(country.name, country.code));
        });

    } catch (error) {
        result.textContent = "Не удалось загрузить данные.";
        console.error(error);
    }
}

// Обработка выбора стран
function updateResult() {
    // Сбрасываем предыдущий результат
    result.className = "result";

    // Проверяем, выбраны ли обе страны
    if (!passport.value || !destination.value) {
        result.textContent =
            "Выберите две страны, чтобы увидеть визовый статус.";
        return;
    }

    // Проверяем совпадение стран
    if (passport.value === destination.value) {
        result.textContent = "Выберите две разные страны.";
        return;
    }

    // Ищем визовое правило для выбранной пары
    const rule = visaRules.find(item =>
        item.from === passport.value &&
        item.to === destination.value
    );

    // Определяем статус
    const status = rule && Object.hasOwn(visaStatuses, rule.status)
        ? visaStatuses[rule.status]
        : visaStatuses.unknown;

    // Получаем названия выбранных стран
    const from = passport.options[passport.selectedIndex].text;
    const to = destination.options[destination.selectedIndex].text;

    // Выводим направление
    result.textContent = `${from} → ${to}`;

    // Создаём цветовую метку статуса
    const badge = document.createElement("div");
    badge.className = "status " + status.color;
    badge.textContent = status.text;

    result.appendChild(badge);

    // Отображаем условия получения визы
    showVisaConditions(rule);
}

// Отслеживаем изменение выбранных стран
passport.addEventListener("change", updateResult);
destination.addEventListener("change", updateResult);

// Загружаем страны при открытии страницы
loadCountries();

// Отображение условий получения визы и источника
function showVisaConditions(rule) {
    // Проверяем наличие визового правила
    if (!rule || rule.status === "unknown") {
        return;
    }

    // Заголовки для различных визовых статусов
    const titles = {
        visa_free: "Условия безвизового пребывания",
        visa_required: "Условия получения визы",
        evisa: "Условия получения электронной визы",
        visa_on_arrival: "Условия получения визы по прибытии",
        entry_prohibited: "Причина ограничения въезда"
    };

    // Проверяем поддержку статуса
    if (!Object.hasOwn(titles, rule.status)) {
        return;
    }

    // Не создаём пустой блок
    if (!rule.conditions && !rule.source) {
        return;
    }

    // Создаём информационный блок
    const container = document.createElement("div");
    container.className = "visa-conditions";

    // Устанавливаем заголовок
    const title = document.createElement("h3");
    title.textContent = titles[rule.status];
    container.appendChild(title);

    // Выводим условия при их наличии
    if (rule.conditions) {
        const description = document.createElement("p");
        description.textContent = rule.conditions;
        container.appendChild(description);
    }

    // Добавляем ссылку на официальный источник
    if (rule.source && rule.source.startsWith("https://")) {
        const link = document.createElement("a");

        link.href = rule.source;
        link.textContent = "Официальный источник ↗";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "source-link";

        container.appendChild(link);
    }

    // Добавляем информационный блок на страницу
    result.appendChild(container);
}
