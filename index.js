require('dotenv').config();
const express = require('express');
const axios = require('axios');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.PORT || 3000;
const OWM_KEY = process.env.OPENWEATHER_API_KEY;

if (!OWM_KEY) {
  console.warn('WARNING: OPENWEATHER_API_KEY is not set. Create a .env file with OPENWEATHER_API_KEY=your_key');
}

// Simple endpoint: /api/weather?city=Kuwait
app.get('/api/weather', async (req, res) => {
  try {
    const city = req.query.city || 'Kuwait';
    // Use OpenWeatherMap current weather endpoint
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${OWM_KEY}`;
    const resp = await axios.get(url);
    const data = resp.data;
    const out = {
      city: data.name,
      country: data.sys?.country,
      temp: data.main?.temp,
      feels_like: data.main?.feels_like,
      humidity: data.main?.humidity,
      weather: data.weather?.[0]?.main,
      description: data.weather?.[0]?.description
    };
    res.json(out);
  } catch (err) {
    console.error(err?.toString?.() || err);
    res.status(500).json({ error: 'Failed to fetch weather. Check your API key and city name.' });
  }
});

// Serve frontend (index.html in /public)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
