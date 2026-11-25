
import React, { useState, useEffect } from "react";
import {
  CloudSun, Sun, Cloud, CloudRain, Wind, Droplets,
  Thermometer, Gauge, Search, LogOut, Users
} from "lucide-react";
import "./App.css";

// ADMIN LOGIN
const ADMIN_EMAIL = "admin@skycast.com";
const ADMIN_PASSWORD = "Admin@123";

// FAMOUS INDIAN CITY LANDMARKS
const landmarks = {
  // Andhra Pradesh
  vijayawada: "Prakasam Barrage",
  visakhapatnam: "Kailasagiri Beach View",
  vizag: "Kailasagiri Beach View",
  tirupati: "Sri Venkateswara Temple",
  amaravati: "Amaravati Buddha Statue",
  nellore: "Nellapattu Bird Sanctuary",
  kurnool: "Konda Reddy Fort",
  rajahmundry: "Godavari Bridge",
  guntur: "Amaravati Stupa",

  // Telangana
  hyderabad: "Charminar",
  warangal: "Warangal Fort",
  karimnagar: "Elgandal Fort",

  // Tamil Nadu
  chennai: "Marina Beach",
  madurai: "Meenakshi Amman Temple",
  coimbatore: "Marudhamalai Temple",
  ooty: "Ooty Botanical Garden",
  thanjavur: "Brihadeeswara Temple",

  // Karnataka
  bengaluru: "Vidhana Soudha",
  bangalore: "Vidhana Soudha",
  mysuru: "Mysore Palace",
  mysore: "Mysore Palace",
  hampi: "Hampi Stone Chariot",
  mangaluru: "Panambur Beach",

  // Kerala
  kochi: "Chinese Fishing Nets",
  cochin: "Chinese Fishing Nets",
  thiruvananthapuram: "Padmanabhaswamy Temple",
  trivandrum: "Padmanabhaswamy Temple",
  alappuzha: "Alleppey Backwaters",
  munnar: "Munnar Tea Gardens",

  // Maharashtra
  mumbai: "Gateway of India",
  pune: "Shaniwar Wada",
  nashik: "Trimbakeshwar Temple",
  aurangabad: "Ajanta Caves",
  nagpur: "Deekshabhoomi",

  // North India
  delhi: "India Gate",
  "new delhi": "India Gate",
  agra: "Taj Mahal",
  jaipur: "Hawa Mahal",
  udaipur: "Lake Palace",
  jodhpur: "Mehrangarh Fort",
  varanasi: "Dashashwamedh Ghat",
  amritsar: "Golden Temple",
  lucknow: "Bara Imambara",
  shimla: "Christ Church",
  manali: "Hidimba Devi Temple",
  rishikesh: "Lakshman Jhula",
  haridwar: "Har Ki Pauri",
  chandigarh: "Rock Garden",

  // Gujarat and Goa
  ahmedabad: "Sabarmati Riverfront",
  surat: "Dumas Beach",
  vadodara: "Laxmi Vilas Palace",
  rajkot: "Kaba Gandhi No Delo",
  goa: "Basilica of Bom Jesus",
  panaji: "Our Lady of the Immaculate Conception Church",

  // East and Northeast India
  kolkata: "Victoria Memorial",
  darjeeling: "Darjeeling Himalayan Railway",
  bhubaneswar: "Lingaraj Temple",
  puri: "Jagannath Temple",
  guwahati: "Kamakhya Temple",
  shillong: "Umiam Lake",
  gangtok: "Rumtek Monastery",
  patna: "Golghar",
  ranchi: "Hundru Falls",

  // Other destinations
  leh: "Shanti Stupa",
  srinagar: "Dal Lake",
  kozhikode: "Kozhikode Beach",
  thrissur: "Vadakkunnathan Temple"
};

// WEATHER CONDITION
function getWeather(code) {
  if (code === 0) return ["Clear Sky", Sun];
  if (code === 1 || code === 2 || code === 3)
    return ["Cloudy", Cloud];
  if (code === 45 || code === 48)
    return ["Foggy", Cloud];
  if (code >= 51 && code <= 67)
    return ["Rainy", CloudRain];
  if (code >= 71 && code <= 77)
    return ["Snowy", Cloud];
  if (code >= 80 && code <= 82)
    return ["Rainy", CloudRain];
  if (code >= 95)
    return ["Thunderstorm", CloudRain];

  return ["Partly Cloudy", CloudSun];
}

// FIND FAMOUS LANDMARK IMAGE
async function getLandmarkImage(cityName) {
  const key = cityName.toLowerCase().trim();
  const landmark = landmarks[key];

  if (!landmark) {
    return {
      place: `Famous places in ${cityName}`,
      image: ""
    };
  }

  try {
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: `${landmark} ${cityName}`,
      gsrnamespace: "6",
      gsrlimit: "10",
      prop: "imageinfo",
      iiprop: "url",
      iiurlwidth: "1600",
      format: "json",
      origin: "*"
    });

    const response = await fetch(
      `https://commons.wikimedia.org/w/api.php?${params}`
    );

    if (!response.ok) {
      throw new Error("Image service unavailable");
    }

    const data = await response.json();
    const pages = Object.values(data.query?.pages || {});

    const validImage = pages.find(page => {
      const url = page.imageinfo?.[0]?.thumburl ||
                  page.imageinfo?.[0]?.url;

      return url && /\.(jpg|jpeg|png|webp)(\?|$)/i.test(url);
    });

    if (!validImage) {
      throw new Error("Landmark image not found");
    }

    return {
      place: landmark,
      image: validImage.imageinfo[0].thumburl ||
             validImage.imageinfo[0].url
    };

  } catch (error) {
    console.error("Landmark image error:", error);

    return {
      place: landmark,
      image: ""
    };
  }
}

export default function App() {

  // USER LOGIN STATE
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("skycastUser") || "null"
      );
    } catch {
      return null;
    }
  });

  const [users, setUsers] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("skycastUsers") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // WEATHER STATE
  const [cityInput, setCityInput] = useState("Hyderabad");
  const [city, setCity] = useState("Hyderabad");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [place, setPlace] = useState("Charminar");
  const [background, setBackground] = useState("");
  const [loading, setLoading] = useState(false);

  // SAVE REGISTERED USERS
  function saveUsers(list) {
    localStorage.setItem(
      "skycastUsers",
      JSON.stringify(list)
    );
    setUsers(list);
  }

  // LOGIN
  function login(account) {
    sessionStorage.setItem(
      "skycastUser",
      JSON.stringify(account)
    );
    setUser(account);
  }

  // LOGOUT
  function logout() {
    sessionStorage.removeItem("skycastUser");
    setUser(null);
    setError("");
  }

  // SIGNUP AND LOGIN FUNCTION
  function handleAuth(e) {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (role === "admin") {
      if (
        cleanEmail === ADMIN_EMAIL &&
        password === ADMIN_PASSWORD
      ) {
        login({
          name: "Administrator",
          email: cleanEmail,
          role: "admin"
        });
      } else {
        setError("Incorrect admin email or password.");
      }
      return;
    }

    if (mode === "signup") {
      if (!name.trim()) {
        setError("Please enter your name.");
        return;
      }

      if (password.length < 6) {
        setError("Password must contain at least 6 characters.");
        return;
      }

      if (users.some(u => u.email === cleanEmail)) {
        setError("Email already registered.");
        return;
      }

      const newUser = {
        name: name.trim(),
        email: cleanEmail,
        password: password
      };

      const updated = [...users, newUser];

      saveUsers(updated);

      login({
        name: newUser.name,
        email: cleanEmail,
        role: "user"
      });

    } else {
      const found = users.find(
        u =>
          u.email === cleanEmail &&
          u.password === password
      );

      if (!found) {
        setError("Invalid login. Please sign up first.");
        return;
      }

      login({
        name: found.name,
        email: found.email,
        role: "user"
      });
    }
  }

  // SEARCH CITY AND GET LIVE WEATHER
  async function searchWeather(e) {
    if (e) e.preventDefault();

    if (!cityInput.trim()) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // GET CITY LOCATION
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityInput.trim())}&count=1&language=en&format=json`
      );

      if (!geoResponse.ok) {
        throw new Error("City search failed.");
      }

      const geoData = await geoResponse.json();

      if (!geoData.results?.length) {
        throw new Error("City not found. Check the spelling.");
      }

      const location = geoData.results[0];

      // GET WEATHER DATA
      const params = new URLSearchParams({
        latitude: location.latitude,
        longitude: location.longitude,

        current:
          "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,precipitation",

        daily:
          "weather_code,temperature_2m_max,temperature_2m_min",

        timezone: "auto",
        forecast_days: "7"
      });

      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?${params}`
      );

      if (!response.ok) {
        throw new Error("Weather service unavailable.");
      }

      const data = await response.json();

      // UPDATE WEATHER
      setWeather(data.current);
      setForecast(data.daily);
      setCity(location.name);
      setCityInput(location.name);

      // GET LANDMARK IMAGE
      const landmarkData = await getLandmarkImage(
        location.name
      );

      setPlace(landmarkData.place);
      setBackground(landmarkData.image);

    } catch (err) {
      setError(
        err.message || "Unable to get weather information."
      );
    } finally {
      setLoading(false);
    }
  }

  // LOAD DEFAULT HYDERABAD WEATHER
  useEffect(() => {
    if (user?.role === "user") {
      searchWeather();
    }
  }, [user]);

  // ADMIN REMOVE USER
  function removeUser(emailToRemove) {
    const updated = users.filter(
      u => u.email !== emailToRemove
    );
    saveUsers(updated);
  }

  // LOGIN SCREEN
  if (!user) {
    return (
      <div className="login-page">
        <div className="login-box">

          <CloudSun size={48} color="#3287e8" />

          <h1>SkyCast Weather</h1>
          <p>Discover weather around the world</p>

          <div className="tabs">
            <button
              type="button"
              onClick={() => {
                setRole("user");
                setMode("login");
                setError("");
              }}
            >
              User Login
            </button>

            <button
              type="button"
              onClick={() => {
                setRole("admin");
                setError("");
              }}
            >
              Admin Login
            </button>
          </div>

          {role === "user" && (
            <div className="tabs">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
              >
                Sign Up
              </button>
            </div>
          )}

          <form onSubmit={handleAuth}>

            {role === "user" && mode === "signup" && (
              <input
                placeholder="Full Name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            {error && <p className="error">{error}</p>}

            <button className="main-btn" type="submit">
              {role === "admin"
                ? "Admin Login"
                : mode === "signup"
                ? "Create Account"
                : "Login"}
            </button>

          </form>

          {role === "admin" && (
            <p className="admin-info">
              Demo Admin Login<br />
              Email: {ADMIN_EMAIL}<br />
              Password: {ADMIN_PASSWORD}
            </p>
          )}

        </div>
      </div>
    );
  }

  // ADMIN DASHBOARD
  if (user.role === "admin") {
    return (
      <div className="admin-page">

        <header>
          <h2>SkyCast Admin Dashboard</h2>

          <button onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </header>

        <h1>Welcome, Admin</h1>

        <div className="admin-card">
          <Users size={30} />
          <h2>Registered Users: {users.length}</h2>
        </div>

        <h2>User Management</h2>

        {users.length === 0 && (
          <p>No registered users.</p>
        )}

        {users.map(u => (
          <div className="user-row" key={u.email}>
            <span>
              {u.name} — {u.email}
            </span>

            <button
              onClick={() => removeUser(u.email)}
            >
              Remove
            </button>
          </div>
        ))}

      </div>
    );
  }

  // WEATHER DASHBOARD
  const [condition, WeatherIcon] = weather
    ? getWeather(weather.weather_code)
    : ["Loading...", CloudSun];

  return (
    <div className="weather-page">

      <header>
        <h2>
          <CloudSun /> SkyCast
        </h2>

        <span>Welcome, {user.name}</span>

        <button onClick={logout}>
          <LogOut size={16} /> Logout
        </button>
      </header>

      <main>

        <h1>Weather Forecast</h1>

        <p>
          Search your favourite city and explore its weather.
        </p>

        {/* CITY SEARCH */}
        <form
          className="search-bar"
          onSubmit={searchWeather}
        >
          <Search />

          <input
            value={cityInput}
            onChange={e => setCityInput(e.target.value)}
            placeholder="Enter city name"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Loading..." : "Search"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {/* WEATHER AND LANDMARK BACKGROUND */}
        <div
          className="weather-banner"
          style={{
            backgroundImage: background
              ? `linear-gradient(#0007,#0009),url("${background}")`
              : "linear-gradient(135deg,#244c78,#142f52)"
          }}
        >

          <div>
            <p>Current Weather</p>

            <h2>{city}</h2>

            <h3>{place}</h3>

            {weather && (
              <>
                <div className="big-temp">
                  {Math.round(weather.temperature_2m)}°C
                </div>

                <p>{condition}</p>
              </>
            )}
          </div>

          <WeatherIcon size={85} />

        </div>

        {/* WEATHER DETAILS */}
        <h2>Weather Details</h2>

        <div className="details">

          <div className="detail-card">
            <Thermometer />
            <p>Feels Like</p>
            <h2>
              {weather
                ? `${weather.apparent_temperature}°C`
                : "--"}
            </h2>
          </div>

          <div className="detail-card">
            <Droplets />
            <p>Humidity</p>
            <h2>
              {weather
                ? `${weather.relative_humidity_2m}%`
                : "--"}
            </h2>
          </div>

          <div className="detail-card">
            <Wind />
            <p>Wind Speed</p>
            <h2>
              {weather
                ? `${weather.wind_speed_10m} km/h`
                : "--"}
            </h2>
          </div>

          <div className="detail-card">
            <Gauge />
            <p>Pressure</p>
            <h2>
              {weather
                ? `${weather.surface_pressure} hPa`
                : "--"}
            </h2>
          </div>

          <div className="detail-card">
            <CloudRain />
            <p>Precipitation</p>
            <h2>
              {weather
                ? `${weather.precipitation} mm`
                : "--"}
            </h2>
          </div>

        </div>

        {/* 7 DAY FORECAST */}
        <h2>7-Day Forecast</h2>

        <div className="forecast">

          {forecast?.time.map((day, i) => {
            const [dayCondition, DayIcon] =
              getWeather(forecast.weather_code[i]);

            return (
              <div className="forecast-card" key={day}>

                <h4>
                  {i === 0
                    ? "Today"
                    : new Date(day + "T12:00:00")
                        .toLocaleDateString("en", {
                          weekday: "short"
                        })}
                </h4>

                <DayIcon size={30} />

                <h3>
                  {Math.round(
                    forecast.temperature_2m_max[i]
                  )}°
                </h3>

                <p>
                  {Math.round(
                    forecast.temperature_2m_min[i]
                  )}°
                </p>

                <small>{dayCondition}</small>

              </div>
            );
          })}

        </div>

      </main>
    </div>
  );
}
