# Krishi Sahayak 🌾

A voice-first assistant for farmers. Talk to it in Hindi or English to get farming advice and to check or update your stock, and manage your produce from a simple dashboard in 13 Indian languages.

## Why

Many farmers are more comfortable speaking than typing, and most farm apps are in English. Krishi Sahayak puts a speaking assistant at the centre: a farmer can say *"tomato ki quantity 30 kg kar do"* and the stock is updated, or ask *"gehun ke liye konsa fertilizer best hai?"* and hear the answer read back in Hindi.

## Features

### AI voice assistant

- **Speak or type.** Speech is turned into text in the browser with the Web Speech API, and answers are read aloud with speech synthesis. You can stop, or replay any answer.
- **Hindi and English.** Hindi answers come back fully in Devanagari, with product names and units translated (टमाटर, गेहूं, किलो and so on). Hinglish input is understood. If the app is set to another language, the assistant answers in English.
- **Farming advice.** Short, spoken-style answers about fertilisers, seeds, pesticides, soil, irrigation, weather and crop diseases.
- **Stock by voice.** Two tools work on your real product list in MongoDB:
  - `getStock` lists your products and quantities.
  - `updateStock` sets the quantity of an existing product.
  The assistant cannot create new products; those are added from the dashboard.
- **Step-by-step reasoning.** Each request runs through a loop in which Gemini replies in JSON with **START → THINK → TOOL → OUTPUT** steps. The API runs the tool Gemini asks for, sends the result back as an observation, and stops at the final answer, with a limit of 20 steps.
- **Sample questions** on the assistant page to get started, and a floating assistant button on every page for farmers.

### Farmer dashboard

- Overview with your product count and latest products.
- Add, edit, search and delete products. Each product has a name, category, price, unit, quantity in stock, harvest date and available-until date.
- 20 ready-made farming categories with icons, such as Cereals & Grains, Pulses & Legumes, Vegetables, Fruits, Spices, Oilseeds, Dairy, Flowers, Medicinal plants and Honey.

### Admin

- Dashboard with user and product totals and recent products.
- List and delete users.

### Across the app

- **13 languages** for the interface: English, Hindi, Bengali, Telugu, Marathi, Tamil, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese and Urdu. A language picker opens on first visit, and the choice is saved to your account.
- **Location detection at sign-up.** The browser's location is turned into an address through OpenStreetMap's Nominatim service, called from the API.
- **Accounts.** Sign up as a farmer and log in with your email or phone number and password. JWT tokens protect farmer and admin routes.

## Tech stack

| Area | Tools |
| --- | --- |
| Client | React 18, Vite 6, Redux Toolkit, React Router 7, Tailwind CSS 3, i18next, React Toastify, React Icons |
| API | Node.js, Express 5, Mongoose 8 |
| Database | MongoDB |
| Auth | JWT bearer tokens, bcrypt password hashing |
| AI | Google Gemini 2.0 Flash, called through the `openai` SDK pointed at Gemini's OpenAI-compatible endpoint |
| Voice | Web Speech API (speech recognition and synthesis) in the browser |
| Maps | OpenStreetMap Nominatim reverse geocoding |
| Hosting | Vercel config for both the client and the API |

## How the assistant works

```mermaid
sequenceDiagram
    participant F as Farmer (browser)
    participant A as Express API
    participant G as Gemini 2.0 Flash
    participant DB as MongoDB
    F->>F: Speech to text (Web Speech API)
    F->>A: POST /api/assistant { text, language }
    loop until OUTPUT or 20 steps
        A->>G: Conversation so far
        G-->>A: JSON step: START / THINK / TOOL / OUTPUT
        alt TOOL step
            A->>DB: getStock or updateStock
            DB-->>A: Result
            A->>G: OBSERVATION with the result
        end
    end
    A-->>F: Final answer
    F->>F: Read aloud (speech synthesis)
```

### API overview

| Base route | What it covers |
| --- | --- |
| `/api/auth` | Register, log in with email or phone and password, current user |
| `/api/users` | Farmer list and profiles, own profile, preferred language, admin user list and delete |
| `/api/products` | Public listing and details, farmer create, update and delete, "my products" |
| `/api/assistant` | `POST /` asks the assistant, `GET /stock` returns your stock (both need a login) |
| `/api/upload` | Product, profile and farm image uploads to Cloudinary |
| `/api/location` | Reverse geocoding |

## Project structure

```
KrishiSahayak/
├── api/
│   ├── controllers/      # auth, users, products, aiAssistantController (Gemini loop and stock tools)
│   ├── db/               # MongoDB connection
│   ├── models/           # User, FarmerProfile, Product
│   ├── routes/
│   ├── utils/            # JWT middleware, Cloudinary upload
│   └── index.js
└── client/
    └── src/
        ├── components/   # Navbar, category selector, language picker, location detector, assistant button, ...
        ├── hooks/        # useVoiceRecorder (speech to text), useLanguageSync
        ├── i18n/         # i18next setup and 13 translation files
        ├── pages/        # Home, About, Login, Register, farmer/ and admin/ pages
        ├── redux/        # Store and slices
        └── utils/        # Axios setup, text-to-speech service, farming categories
```

## Run it locally

You need Node.js 18 or newer, MongoDB (local or Atlas) and a [Google Gemini API key](https://aistudio.google.com/apikey). Voice input works best in Chrome or Edge.

**1. Get the code**

```bash
git clone https://github.com/AdityaJollyy/KrishiSahayak.git
cd KrishiSahayak
```

**2. Start the API**

```bash
cd api
npm install
cp .env.example .env      # then fill in the values
npm run dev               # http://localhost:5000
```

**3. Start the client** (in a second terminal)

```bash
cd client
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

Sign up, open **AI Assistant** from the navbar, and either tap the microphone or type a question.

### Environment variables

**API (`api/.env`)**

| Name | What it is |
| --- | --- |
| `PORT` | API port, `5000` by default |
| `NODE_ENV` | `development` or `production` |
| `GEMINI_API_KEY` | Google Gemini API key, needed for the assistant |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign login tokens |
| `JWT_EXPIRE` | How long a login token lasts, for example `90d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name, only needed for the `/api/upload` routes |
| `CLOUDINARY_API_KEY` | Cloudinary API key, only needed for the `/api/upload` routes |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret, only needed for the `/api/upload` routes |

The Cloudinary variables are not in `api/.env.example` yet.

**Client (`client/.env`)**

| Name | What it is |
| --- | --- |
| `VITE_API_URL` | URL of the API, `http://localhost:5000` in development |

### Scripts

| Where | Command | What it does |
| --- | --- | --- |
| `api` | `npm run dev` | API with nodemon |
| `api` | `npm start` | API with node |
| `client` | `npm run dev` | Vite dev server |
| `client` | `npm run build` | Production build |
| `client` | `npm run preview` | Preview the production build |
| `client` | `npm run lint` | Run ESLint |

## What's next

- The profile page is a placeholder for now; the code notes a simpler profile with user and farm details and location detection as the next step.
- The assistant can only change quantities of existing products. Adding products by voice is not built yet.

## Contact

**Aditya Jolly**
Email: [adityajolly16@gmail.com](mailto:adityajolly16@gmail.com)
GitHub: [AdityaJollyy](https://github.com/AdityaJollyy)
