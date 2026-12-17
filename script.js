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
        text: "Нет подтверждённых данных для выбранного направления",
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
    // Статусы, при которых требуется оформление визы
    const requiredStatuses = [
        "visa_required",
        "evisa",
        "visa_on_arrival"
    ];

    // Проверяем наличие правила и необходимость визы
    if (!rule || !requiredStatuses.includes(rule.status)) {
        return;
    }

    // Создаём блок условий
    const container = document.createElement("div");
    container.className = "visa-conditions";

    // Заголовок блока
    const title = document.createElement("h3");
    title.textContent = "Условия получения визы";
    container.appendChild(title);

    // Получаем условия из JSON
    const description = document.createElement("p");
    description.textContent = rule.conditions;
    container.appendChild(description);

    // Создаём ссылку на официальный источник
    if (rule.source && rule.source.startsWith("https://")) {
        const link = document.createElement("a");

        link.href = rule.source;
        link.textContent = "Официальный источник ↗";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "source-link";

        container.appendChild(link);
    }

    // Добавляем блок в результат
    result.appendChild(container);
}
