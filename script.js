function safeGetStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

const state = {
    selectedDestination: null,
    searchResults: [],
    activities: [],
    expenses: [],
    savedTrips: safeGetStorage("savedTrips", []),
    budget: 50000
};

function saveData() {
    localStorage.setItem("savedTrips", JSON.stringify(state.savedTrips));
}

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const searchResults = document.getElementById("searchResults");
const destinationName = document.getElementById("destinationName");
const destinationLatitude = document.getElementById("destinationLatitude");
const destinationLongitude = document.getElementById("destinationLongitude");
const destinationTimezone = document.getElementById("destinationTimezone");
const destinationTime = document.getElementById("destinationTime");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const windSpeed = document.getElementById("windSpeed");
const humidity = document.getElementById("humidity");
const rainProb = document.getElementById("rainProb");
const sunTimes = document.getElementById("sunTimes");
const forecast = document.getElementById("forecast");
const currencyAmount = document.getElementById("currencyAmount");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const convertBtn = document.getElementById("convertBtn");
const conversionResult = document.getElementById("conversionResult");
const totalBudget = document.getElementById("totalBudget");
const budgetSummary = document.getElementById("budgetSummary");
const expenseForm = document.getElementById("expenseForm");
const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");
const expenseList = document.getElementById("expenseList");
const activityForm = document.getElementById("activityForm");
const activityId = document.getElementById("activityId");
const activityName = document.getElementById("activityName");
const activityLocation = document.getElementById("activityLocation");
const activityDate = document.getElementById("activityDate");
const activityStartTime = document.getElementById("activityStartTime");
const activityEndTime = document.getElementById("activityEndTime");
const activityCost = document.getElementById("activityCost");
const activityCategory = document.getElementById("activityCategory");
const activitySubmitBtn = document.getElementById("activitySubmitBtn");
const activityMessage = document.getElementById("activityMessage");
const activityList = document.getElementById("activityList");
const categoryFilter = document.getElementById("categoryFilter");
const activitySort = document.getElementById("activitySort");
const savedTripsBtn = document.getElementById("savedTripsBtn");
const saveTripBtn = document.getElementById("saveTripBtn");
const savedTripsList = document.getElementById("savedTripsList");
const compareBtn = document.getElementById("compareBtn");
const compareCityOne = document.getElementById("compareCityOne");
const compareCityTwo = document.getElementById("compareCityTwo");
const compareDestinationsBtn = document.getElementById("compareDestinationsBtn");
const comparisonResults = document.getElementById("comparisonResults");

const sectionToPage = {
    dashboard: "page1",
    searchSection: "page1",
    weatherSection: "page1",
    currencySection: "page2",
    budgetSection: "page2",
    itinerarySection: "page2",
    savedSection: "page3",
    compareSection: "page3"
};

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.toggle("active", page.id === pageId);
    });
}

function setActiveNav(sectionId) {
    document.querySelectorAll("aside li").forEach(li => li.classList.remove("active-nav"));
    const activeLink = document.querySelector(`aside a[href="#${sectionId}"]`);
    if (activeLink && activeLink.parentElement) {
        activeLink.parentElement.classList.add("active-nav");
    }
}

function smoothScroll(sectionId) {
    const pageId = sectionToPage[sectionId];
    if (pageId) showPage(pageId);
    setActiveNav(sectionId);
    const section = document.getElementById(sectionId);
    if (!section) return;
    if (sectionId === "dashboard") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
    }
    setTimeout(() => {
        const position = section.getBoundingClientRect().top + window.scrollY - 85;
        window.scrollTo({ top: position, behavior: "smooth" });
        setTimeout(() => {
            section.classList.remove("highlight-section");
            void section.offsetWidth;
            section.classList.add("highlight-section");
            setTimeout(() => section.classList.remove("highlight-section"), 1000);
        }, 450);
    }, 50);
}

document.querySelectorAll("aside a").forEach(link => {
    link.addEventListener("click", event => {
        const href = link.getAttribute("href");
        if (!href || !href.startsWith("#")) return;
        event.preventDefault();
        smoothScroll(href.slice(1));
    });
});

function getWeatherCondition(code) {
    if (code === 0) return "Clear sky";
    if (code === 1 || code === 2) return "Partly cloudy";
    if (code === 3) return "Cloudy";
    if (code === 45 || code === 48) return "Foggy";
    if (code >= 51 && code <= 67) return "Rainy";
    if (code >= 71 && code <= 77) return "Snowy";
    if (code >= 80 && code <= 82) return "Rain showers";
    if (code >= 85 && code <= 86) return "Snow showers";
    if (code >= 95) return "Thunderstorm";
    return "Unknown";
}

function formatTimeOnly(isoDateTime) {
    if (!isoDateTime || !isoDateTime.includes("T")) return "-";
    return isoDateTime.split("T")[1].slice(0, 5);
}

async function searchCity() {
    const city = cityInput.value.trim();
    if (city.length < 2) {
        smoothScroll("searchSection");
        searchResults.textContent = "Please enter at least 2 characters.";
        return;
    }
    smoothScroll("searchSection");
    searchResults.textContent = "Searching destinations...";
    try {
        const response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`
        );
        if (!response.ok) throw new Error("Search failed");
        const data = await response.json();
        searchResults.innerHTML = "";
        if (!data.results || data.results.length === 0) {
            searchResults.textContent = "No destinations found.";
            return;
        }
        state.searchResults = data.results.map(place => ({
            id: String(place.id),
            name: place.name,
            admin1: place.admin1 || "",
            country: place.country || "",
            latitude: place.latitude,
            longitude: place.longitude,
            timezone: place.timezone || "UTC"
        }));
        state.searchResults.forEach(place => {
            const card = document.createElement("div");
            card.className = "result-card";
            const name = document.createElement("h3");
            name.textContent = place.name;
            const details = document.createElement("p");
            details.textContent = [place.admin1, place.country].filter(Boolean).join(", ");
            const select = document.createElement("button");
            select.textContent = "Select";
            select.dataset.action = "select-city";
            select.dataset.id = place.id;
            card.append(name, details, select);
            searchResults.appendChild(card);
        });
    } catch (error) {
        searchResults.innerHTML = "";
        const msg = document.createElement("span");
        msg.textContent = "Unable to search destinations. ";
        const retry = document.createElement("button");
        retry.textContent = "Retry";
        retry.className = "retry-btn";
        retry.dataset.action = "retry-search";
        searchResults.append(msg, retry);
        console.error(error);
    }
}

searchResults.addEventListener("click", event => {
    const btn = event.target.closest("button");
    if (!btn) return;
    if (btn.dataset.action === "retry-search") {
        searchCity();
        return;
    }
    if (btn.dataset.action === "select-city") {
        const chosen = state.searchResults.find(item => item.id === btn.dataset.id);
        if (!chosen) return;
        state.selectedDestination = { ...chosen };
        showDestination();
        getWeather();
        smoothScroll("weatherSection");
    }
});

searchBtn.addEventListener("click", searchCity);
cityInput.addEventListener("keydown", event => {
    if (event.key === "Enter") searchCity();
});

function showDestination() {
    if (!state.selectedDestination) return;
    const d = state.selectedDestination;
    destinationName.textContent = `${d.name}${d.country ? ", " + d.country : ""}`;
    destinationLatitude.textContent = `Latitude: ${d.latitude}`;
    destinationLongitude.textContent = `Longitude: ${d.longitude}`;
    destinationTimezone.textContent = `Timezone: ${d.timezone}`;
    updateLocalTime();
}

function updateLocalTime() {
    if (!state.selectedDestination) return;
    try {
        destinationTime.textContent = "Local time: " + new Date().toLocaleTimeString("en-US", {
            timeZone: state.selectedDestination.timezone,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });
    } catch {
        destinationTime.textContent = "Local time: Unavailable";
    }
}

setInterval(updateLocalTime, 1000);

async function getWeather() {
    if (!state.selectedDestination) return;
    temperature.textContent = "Loading...";
    condition.textContent = "Loading...";
    windSpeed.textContent = "Loading...";
    humidity.textContent = "Loading...";
    rainProb.textContent = "Loading...";
    sunTimes.textContent = "Loading...";
    forecast.textContent = "Loading 7-day forecast...";
    try {
        const { latitude, longitude } = state.selectedDestination;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("Weather request failed");
        const data = await response.json();
        temperature.textContent = `${data.current.temperature_2m}°C`;
        condition.textContent = getWeatherCondition(data.current.weather_code);
        windSpeed.textContent = `${data.current.wind_speed_10m} km/h`;
        humidity.textContent = `${data.current.relative_humidity_2m}%`;
        rainProb.textContent = `${data.daily.precipitation_probability_max[0] ?? 0}%`;
        sunTimes.textContent = `${formatTimeOnly(data.daily.sunrise[0])} / ${formatTimeOnly(data.daily.sunset[0])}`;
        forecast.innerHTML = "";
        data.daily.time.forEach((day, index) => {
            const card = document.createElement("div");
            card.className = "card";
            const date = document.createElement("h3");
            date.textContent = day;
            const weather = document.createElement("p");
            weather.textContent = getWeatherCondition(data.daily.weather_code[index]);
            const max = document.createElement("p");
            max.textContent = `Max: ${data.daily.temperature_2m_max[index]}°C`;
            const min = document.createElement("p");
            min.textContent = `Min: ${data.daily.temperature_2m_min[index]}°C`;
            const rain = document.createElement("p");
            rain.textContent = `Rain: ${data.daily.precipitation_probability_max[index] ?? 0}%`;
            card.append(date, weather, max, min, rain);
            forecast.appendChild(card);
        });
    } catch (error) {
        condition.textContent = "Weather unavailable";
        forecast.innerHTML = "";
        const msg = document.createElement("span");
        msg.textContent = "Unable to load forecast. ";
        const retry = document.createElement("button");
        retry.textContent = "Retry";
        retry.className = "retry-btn";
        retry.dataset.action = "retry-weather";
        forecast.append(msg, retry);
        console.error(error);
    }
}

forecast.addEventListener("click", event => {
    const btn = event.target.closest("button");
    if (btn && btn.dataset.action === "retry-weather") {
        getWeather();
    }
});

saveTripBtn.addEventListener("click", () => {
    if (!state.selectedDestination) {
        alert("Please select a destination first.");
        return;
    }

    const existingIndex = state.savedTrips.findIndex(
        trip => trip.name === state.selectedDestination.name && trip.country === state.selectedDestination.country
    );

    const tripData = {
        ...state.selectedDestination,
        tripId: existingIndex !== -1 ? state.savedTrips[existingIndex].tripId : Date.now().toString(),
        budget: state.budget,
        expenses: JSON.parse(JSON.stringify(state.expenses)),
        activities: JSON.parse(JSON.stringify(state.activities))
    };

    if (existingIndex !== -1) {
        state.savedTrips[existingIndex] = tripData;
        alert("Saved trip updated with latest budget and itinerary!");
    } else {
        state.savedTrips.push(tripData);
        alert("Destination saved successfully with budget and itinerary!");
    }

    saveData();
    displaySavedTrips();
});

function displaySavedTrips() {
    savedTripsList.innerHTML = "";
    if (state.savedTrips.length === 0) {
        savedTripsList.textContent = "No saved trips yet.";
        return;
    }
    state.savedTrips.forEach(trip => {
        const card = document.createElement("div");
        card.className = "saved-trip";
        const name = document.createElement("h3");
        name.textContent = `${trip.name}, ${trip.country}`;
        const actions = document.createElement("div");
        actions.className = "item-actions";
        const open = document.createElement("button");
        open.textContent = "Open";
        open.dataset.action = "open-trip";
        open.dataset.id = trip.tripId;
        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.className = "delete-btn";
        remove.dataset.action = "delete-trip";
        remove.dataset.id = trip.tripId;
        actions.append(open, remove);
        card.append(name, actions);
        savedTripsList.appendChild(card);
    });
}

savedTripsList.addEventListener("click", event => {
    const btn = event.target.closest("button");
    if (!btn) return;
    const id = btn.dataset.id;

    if (btn.dataset.action === "open-trip") {
        const trip = state.savedTrips.find(t => t.tripId === id);
        if (trip) {
            state.selectedDestination = {
                id: trip.id,
                name: trip.name,
                admin1: trip.admin1 || "",
                country: trip.country || "",
                latitude: trip.latitude,
                longitude: trip.longitude,
                timezone: trip.timezone || "UTC"
            };
            state.budget = Number(trip.budget) || 50000;
            state.expenses = JSON.parse(JSON.stringify(trip.expenses || []));
            state.activities = JSON.parse(JSON.stringify(trip.activities || []));
            totalBudget.value = state.budget;

            saveData();
            showDestination();
            getWeather();
            displayExpenses();
            displayActivities();
            displayBudget();
            smoothScroll("weatherSection");
        }
    }

    if (btn.dataset.action === "delete-trip") {
        state.savedTrips = state.savedTrips.filter(t => t.tripId !== id);
        saveData();
        displaySavedTrips();
    }
});

savedTripsBtn.addEventListener("click", () => smoothScroll("savedSection"));

async function convertCurrency() {
    const amount = Number(currencyAmount.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;
    if (!Number.isFinite(amount) || amount <= 0) {
        conversionResult.textContent = "Enter a valid amount greater than 0.";
        return;
    }
    if (from === to) {
        conversionResult.textContent = "Please choose two different currencies.";
        return;
    }
    conversionResult.textContent = "Calculating exchange rate...";
    convertBtn.disabled = true;
    try {
        const response = await fetch(
            `https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`
        );
        if (!response.ok) throw new Error("Conversion failed");
        const data = await response.json();
        const rate = data.rates[to];
        const converted = amount * rate;
        conversionResult.textContent = `${amount} ${from} = ${converted.toFixed(2)} ${to} (Rate: ${rate} | Updated: ${data.date})`;
    } catch (error) {
        conversionResult.textContent = "Currency conversion failed. Please try again.";
        console.error(error);
    } finally {
        convertBtn.disabled = false;
    }
}

convertBtn.addEventListener("click", convertCurrency);

totalBudget.value = state.budget;

totalBudget.addEventListener("input", () => {
    state.budget = Number(totalBudget.value) || 0;
    displayBudget();
});

expenseForm.addEventListener("submit", event => {
    event.preventDefault();
    const name = expenseName.value.trim();
    const amount = Number(expenseAmount.value);
    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid expense details.");
        return;
    }
    state.expenses.push({ id: Date.now().toString(), name, amount });
    displayExpenses();
    expenseForm.reset();
});

function displayExpenses() {
    expenseList.innerHTML = "";
    if (state.expenses.length === 0) {
        expenseList.textContent = "No extra expenses added.";
    }
    state.expenses.forEach(expense => {
        const item = document.createElement("div");
        item.className = "expense-item";
        const details = document.createElement("span");
        details.textContent = `${expense.name} - ₹${expense.amount}`;
        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.className = "delete-btn";
        remove.dataset.action = "delete-expense";
        remove.dataset.id = expense.id;
        item.append(details, remove);
        expenseList.appendChild(item);
    });
    displayBudget();
}

expenseList.addEventListener("click", event => {
    const btn = event.target.closest("button");
    if (!btn || btn.dataset.action !== "delete-expense") return;
    state.expenses = state.expenses.filter(item => item.id !== btn.dataset.id);
    displayExpenses();
});

function displayBudget() {
    const expenseTotal = state.expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const activityTotal = state.activities.reduce((sum, a) => sum + Number(a.cost || 0), 0);
    const totalSpent = expenseTotal + activityTotal;
    const remaining = state.budget - totalSpent;
    budgetSummary.textContent = `Total: ₹${state.budget} | Spent: ₹${totalSpent} (Expenses: ₹${expenseTotal}, Itinerary: ₹${activityTotal}) | Remaining: ₹${remaining}`;
}

activityForm.addEventListener("submit", event => {
    event.preventDefault();
    const id = activityId.value;
    const name = activityName.value.trim();
    const location = activityLocation.value.trim();
    const date = activityDate.value;
    const startTime = activityStartTime.value;
    const endTime = activityEndTime.value;
    const cost = Number(activityCost.value) || 0;
    const category = activityCategory.value;
    if (!name || !location || !date || !startTime || !endTime) {
        activityMessage.textContent = "Please fill in all required activity fields.";
        return;
    }
    if (endTime <= startTime) {
        activityMessage.textContent = "End time must be after start time.";
        return;
    }
    if (cost < 0) {
        activityMessage.textContent = "Estimated cost cannot be negative.";
        return;
    }
    const conflict = state.activities.some(act => {
        if (act.date !== date || act.id === id) return false;
        return startTime < act.endTime && endTime > act.startTime;
    });
    if (conflict) {
        activityMessage.textContent = "This activity overlaps with another activity on the same date.";
        return;
    }
    const entry = {
        id: id || Date.now().toString(),
        name,
        location,
        date,
        startTime,
        endTime,
        cost,
        category
    };
    if (id) {
        const idx = state.activities.findIndex(act => act.id === id);
        if (idx !== -1) state.activities[idx] = entry;
    } else {
        state.activities.push(entry);
    }
    displayActivities();
    displayBudget();
    activityForm.reset();
    activityId.value = "";
    activitySubmitBtn.textContent = "Add Activity";
    activityMessage.textContent = "";
});

function displayActivities() {
    activityList.innerHTML = "";
    let filtered = [...state.activities];
    if (categoryFilter.value !== "All") {
        filtered = filtered.filter(act => act.category === categoryFilter.value);
    }
    if (activitySort.value === "date") {
        filtered.sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
    } else if (activitySort.value === "name") {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (filtered.length === 0) {
        activityList.textContent = "No activities found.";
        return;
    }
    filtered.forEach(act => {
        const card = document.createElement("div");
        card.className = "activity-item";
        const details = document.createElement("div");
        details.textContent = `${act.name} (${act.location}) | ${act.date} | ${act.startTime} - ${act.endTime} | ${act.category} | ₹${act.cost}`;
        const actions = document.createElement("div");
        actions.className = "item-actions";
        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.className = "edit-btn";
        edit.dataset.action = "edit-activity";
        edit.dataset.id = act.id;
        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.className = "delete-btn";
        remove.dataset.action = "delete-activity";
        remove.dataset.id = act.id;
        actions.append(edit, remove);
        card.append(details, actions);
        activityList.appendChild(card);
    });
}

activityList.addEventListener("click", event => {
    const btn = event.target.closest("button");
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.action === "edit-activity") {
        const act = state.activities.find(item => item.id === id);
        if (!act) return;
        activityId.value = act.id;
        activityName.value = act.name;
        activityLocation.value = act.location;
        activityDate.value = act.date;
        activityStartTime.value = act.startTime;
        activityEndTime.value = act.endTime;
        activityCost.value = act.cost;
        activityCategory.value = act.category;
        activitySubmitBtn.textContent = "Update Activity";
        smoothScroll("itinerarySection");
    }
    if (btn.dataset.action === "delete-activity") {
        state.activities = state.activities.filter(item => item.id !== id);
        displayActivities();
        displayBudget();
    }
});

categoryFilter.addEventListener("change", displayActivities);
activitySort.addEventListener("change", displayActivities);

async function compareDestinations() {
    const cityOne = compareCityOne.value.trim();
    const cityTwo = compareCityTwo.value.trim();
    if (!cityOne || !cityTwo) {
        comparisonResults.textContent = "Enter both city names.";
        return;
    }
    comparisonResults.textContent = "Comparing destinations...";
    try {
        async function getCityWeather(city) {
            const geoRes = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
            );
            const geoData = await geoRes.json();
            if (!geoData.results || geoData.results.length === 0) {
                throw new Error("City not found: " + city);
            }
            const place = geoData.results[0];
            const weatherRes = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code,wind_speed_10m&daily=precipitation_probability_max&timezone=auto&forecast_days=1`
            );
            const weatherData = await weatherRes.json();
            return {
                name: place.name,
                country: place.country || "",
                timezone: place.timezone || "UTC",
                temperature: weatherData.current.temperature_2m,
                condition: getWeatherCondition(weatherData.current.weather_code),
                wind: weatherData.current.wind_speed_10m,
                rain: weatherData.daily.precipitation_probability_max[0] ?? 0
            };
        }
        const results = await Promise.all([getCityWeather(cityOne), getCityWeather(cityTwo)]);
        comparisonResults.innerHTML = "";
        results.forEach(city => {
            const card = document.createElement("div");
            card.className = "comparison-item";
            const name = document.createElement("h3");
            name.textContent = `${city.name}, ${city.country}`;
            const temp = document.createElement("p");
            temp.textContent = `Temperature: ${city.temperature}°C`;
            const weather = document.createElement("p");
            weather.textContent = `Weather: ${city.condition}`;
            const wind = document.createElement("p");
            wind.textContent = `Wind speed: ${city.wind} km/h`;
            const rain = document.createElement("p");
            rain.textContent = `Rain probability: ${city.rain}%`;
            const tz = document.createElement("p");
            tz.textContent = `Timezone: ${city.timezone}`;
            card.append(name, temp, weather, wind, rain, tz);
            comparisonResults.appendChild(card);
        });
    } catch (error) {
        comparisonResults.textContent = error.message;
        console.error(error);
    }
}

compareDestinationsBtn.addEventListener("click", compareDestinations);
compareBtn.addEventListener("click", () => smoothScroll("compareSection"));

function init() {
    localStorage.removeItem("selectedDestination");
    localStorage.removeItem("activities");
    localStorage.removeItem("expenses");
    localStorage.removeItem("budget");
    cityInput.value = "";
    searchResults.innerHTML = "<p>Search for a destination to get started.</p>";
    totalBudget.value = state.budget;
    displaySavedTrips();
    displayExpenses();
    displayActivities();
    displayBudget();
}

init();