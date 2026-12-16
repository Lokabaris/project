// Получаем элементы интерфейса
const passport = document.getElementById("passport");
const destination = document.getElementById("destination");
const result = document.getElementById("result");

// Загрузка списка стран из JSON
async function loadCountries() {
    try {
        const response = await fetch("data/visa-data.json");

        if (!response.ok) {
            throw new Error("Ошибка загрузки данных");
        }

        const data = await response.json();

        // Заполняем оба списка стран
        data.countries.forEach(country => {
            passport.add(new Option(country.name, country.code));
            destination.add(new Option(country.name, country.code));
        });

    } catch (error) {
        result.textContent = "Не удалось загрузить список стран.";
        console.error(error);
    }
}

// Обработка выбора стран
function updateResult() {
    if (!passport.value || !destination.value) {
        result.textContent =
            "Выберите две страны, чтобы увидеть визовый статус.";
        return;
    }

    const from = passport.options[passport.selectedIndex].text;
    const to = destination.options[destination.selectedIndex].text;

    result.textContent = `Выбранное направление: ${from} — ${to}`;
}

// Отслеживаем изменение выбранных стран
passport.addEventListener("change", updateResult);
destination.addEventListener("change", updateResult);

// Загружаем страны при открытии страницы
loadCountries();