<div align="center">

<img src="./public/icons/icon-512.png" alt="Dhairya logo" width="120" />

# धैर्य · Dhairya

**A simple, Marathi-first farming guidance app for small and marginal farmers.**

Personalised crop planning · Weather-linked advice · Works offline · Voice assistance

`AgriTech` · `AI for Bharat` · `Code Relay 5.0 – IIT Bhubaneswar`

</div>

---

> **Prototype notice:** This is a working prototype built with **demo data and mock services**. Crop, weather, scheme and resource data are illustrative and must be verified with official sources before real-world use.

## Table of contents

- [The problem](#the-problem)
- [Our solution](#our-solution)
- [Features](#features)
- [Farmer user journey](#farmer-user-journey)
- [Design pillars](#design-pillars)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [What is mocked in the prototype](#what-is-mocked-in-the-prototype)
- [Failure drill](#failure-drill)
- [Roadmap](#roadmap)
- [Team](#team)
- [License](#license)

## The problem

Small and marginal farmers struggle to make timely, informed decisions because of unpredictable weather, limited access to modern equipment, inadequate agricultural guidance and varying water availability. They rarely get personalised, location-specific advice on crop management, irrigation and weather.

| Statistic (India) | Value |
| --- | --- |
| Workforce engaged in agriculture | 46.1% |
| Agricultural holdings that are small or marginal | ~85% |
| Net sown area that receives irrigation | ~55% |
| Increase in monsoon dry-spell frequency vs. earlier decades | 27% |

Farmers need timely, practical guidance that adapts to changing weather and resource conditions.

## Our solution

**Dhairya** (धैर्य, "patience and resilience") guides a farmer step by step, from choosing a crop to managing it day by day. It combines the farmer's land, water, budget and goals with verified agricultural guidance and local weather data.

What makes it different:

- **Guided experience:** simple, step-by-step navigation for farmers with limited digital literacy.
- **Holistic crop planning:** considers soil, budget, water availability and resources together.
- **Weather-linked guidance:** connects local forecasts to crop-stage-wise farming activities.
- **Practical alternatives:** suggests feasible options based on available resources and financial limits.
- **Maharashtra-first:** district-specific guidance in Marathi, designed around the farmer's actual needs.

## Features

| Feature | What it does |
| --- | --- |
| New Crop Planning | Suggests suitable crops from land, soil, location, season, water availability and budget |
| Weather Monitoring and Forecasting | Location-specific forecasts, rainfall predictions, temperature updates and extreme-weather alerts |
| Weather-Based Farming Guidance | Precautions and recommendations for irrigation, fertiliser and field work based on upcoming weather |
| Crop Management | Crop-stage-wise schedules for irrigation, fertiliser, maintenance and harvest |
| Farming Guidance and Ask a Question | Easy answers to common farming queries, by text or voice |
| Crop Health Support | Common pests and diseases, symptoms and preventive measures |
| Government Schemes | Relevant schemes, subsidies, eligibility and how to apply |
| Resource Assistance | Equipment rentals, machinery, soil-testing labs and affordable alternatives |

## Farmer user journey

1. **Open app:** choose a language (Marathi first) and give consent
2. **Farmer profile:** experience, goals, approximate budget
3. **Farm and land details:** location, land area, soil type, land condition, previous crops
4. **Water and resources:** water source, reliability, irrigation, machinery, input budget
5. **Crop preferences:** season, preferred crop or "suggest for me", special limitations
6. **Dhairya analysis:** combines farm details, verified guidance and local weather
7. **Personalised cultivation plan:** crop comparison, expenses, sowing schedule, irrigation and fertiliser guidance, activity calendar, weather risks, schemes and alternatives
8. **Daily use:** saved plans, today's tasks, weather alerts, crop health help and Ask AI mode

## Design pillars

**Inclusive access**
- Marathi as the primary language, with Hindi and English
- Familiar icons, simple navigation and minimal typing (dropdowns and predefined choices)
- Audio instructions through the browser's speech synthesis
- Simple language and visual instructions for different literacy levels

**Low bandwidth and offline**
- Lightweight interface, no heavy images or animations
- Saved crop plans and schedules available offline (PWA + IndexedDB)
- Cached farming guidance, with sync when connectivity returns
- Last-updated time shown on weather so old forecasts are never mistaken for current ones

**Privacy and consent**
- Collects only necessary details and explains why each is needed
- Asks for consent before saving personal information
- Farmers can view, edit or delete their data
- Profiles are kept private

**Auditability and human oversight**
- Every guidance card shows its source and last-reviewed date
- General guidance is clearly separated from location-specific weather
- Directs farmers to an agricultural expert or local Krishi office when specialised advice is needed

## Tech stack

**Prototype (this repository)**

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, JavaScript, Tailwind CSS |
| Offline | PWA (manifest + service worker), IndexedDB |
| i18n | Marathi, Hindi and English translation files |
| Voice | Web Speech API (speech synthesis and recognition) |
| Weather | Mock service returning Open-Meteo-style JSON |
| Maps | Leaflet + OpenStreetMap (lazy-loaded) |
| Guidance logic | Rule-based scoring and FAQ matching (no AI/ML models) |

**Planned production architecture**

| Layer | Technology |
| --- | --- |
| Backend | Node.js, Express.js, REST APIs |
| ORM and database | Drizzle ORM, Neon PostgreSQL |
| Weather API | Open-Meteo |

Estimated prototype infrastructure cost: ₹0, using free tiers and open data.

## Getting started

**Prerequisites:** Node.js 18 or later and npm.

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/dhairya.git
cd dhairya

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev

# 4. Build for production
npm run build
npm run preview
```

Open the app on a phone-sized screen (360-412 px wide) or use your browser's device toolbar. To install it on Android, open the deployed link in Chrome and choose **Add to Home Screen**.

> Marathi and Hindi voice playback depends on the text-to-speech voices installed on the device.

## Project structure

```
dhairya/
├── public/
│   ├── manifest.json
│   ├── service-worker.js
│   └── icons/
├── src/
│   ├── components/        # Reusable UI (big buttons, cards, audio button)
│   ├── screens/           # Language, Home, Crop Planning wizard, Plans, Weather,
│   │                      # Crop Health, Schemes, Resources, Ask, Settings
│   ├── data/              # Demo data: districts, crops, weather, pests,
│   │                      # schemes, resources, faq, translations
│   ├── services/
│   │   ├── weatherService.js   # Mock now, swap for Open-Meteo later
│   │   ├── recommend.js        # Transparent rule-based crop scoring
│   │   ├── askService.js       # Keyword/FAQ matcher, replaceable by an LLM
│   │   └── storage.js          # IndexedDB + localStorage wrapper
│   └── App.jsx
└── README.md
```

## What is mocked in the prototype

- Weather forecasts and alerts (Open-Meteo-like JSON)
- Crop, pest, scheme and resource data
- Equipment and soil-testing listings
- "Ask a Question" answers (keyword matching over predefined Q&A)
- Sync when connectivity returns
- Authentication and backend storage (data stays on the device)

## Failure drill

| Scenario | Mitigation |
| --- | --- |
| Limited water availability | Plan around the farmer's water source; give irrigation schedules and water-saving options |
| Weather API failure | Show the last available forecast with its timestamp and retry when connectivity returns |
| Outdated or inaccurate guidance | Use verified sources, update crop information regularly and show when guidance was last reviewed |

## Roadmap

- [ ] **Pilot:** launch in selected villages of one Maharashtra district
- [ ] **Feedback:** gather farmer feedback and refine for local needs
- [ ] **Backend:** Express + Drizzle + Neon PostgreSQL, with live Open-Meteo data
- [ ] **Content pipeline:** define how agricultural information is reviewed and updated
- [ ] **Expansion:** more districts, crops and languages across Maharashtra
- [ ] **Capacity:** plan for peak load during sowing seasons

## Team

**Team Innovatrix** · Code Relay 5.0, Web and Design Society, IIT Bhubaneswar

| Name | Role |
| --- | --- |
| Sanskruti Dadaso Gavali | Team Lead |
| Adit Manish Kondlekar | Member |

## License

Released under the [MIT License](./LICENSE). Add a `LICENSE` file to the repository root before publishing.

---

<div align="center">
<sub>Built with patience, for the people who feed us.</sub>
</div>
