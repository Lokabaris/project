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
}

// Отслеживаем изменение выбранных стран
passport.addEventListener("change", updateResult);
destination.addEventListener("change", updateResult);

// Загружаем страны при открытии страницы
loadCountries();
