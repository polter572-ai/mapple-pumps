# PumpCRM - Localhost Setup Guide

Aapne is project ko Google AI Studio se safely export kar liya hai! Is document me simple steps hain jisse aap is project ko apne computer me local running (localhost:3000) pe set up kar sakte hain.

---

## 🛠️ Requirements (Aapke PC me kya hona chahiye)

1. **Node.js (v18.x ya v20.x+)**:
   - Agar aapke computer me Node.js nahi hai, toh [nodejs.org](https://nodejs.org/) par jayein aur **LTS Version** download karke install karein.
2. **Code Editor**:
   - Hum recommend karte hain **VS Code (Visual Studio Code)** ko use karna.

---

## 🚀 Steps to Run on Localhost (Aasan Tarika)

### **Step 1: ZIP File ko Extract karein**
- Jo ZIP file aapne AI Studio se download ki hai, use apne computer pe kisi folder me **Extract/Unzip** kar lein.

### **Step 2: Terminal / CMD Open karein**
- Us extracted folder ko VS Code me open karein.
- Ya fir normal terminal / Command Prompt (CMD) open karke us folder ke andar navigate karein:
  ```bash
  cd /path/to/your/extracted/folder
  ```

### **Step 3: Dependencies Install karein**
- Terminal me niche diya gaya command run karein. Ye saare required packages (React, Express, Tailwind, etc.) download karega:
  ```bash
  npm install
  ```

### **Step 4: Environment Variables Set Up karein**
- Project ke root (main) folder me `.env.example` naam ki file hogi.
- Us file ka naam badal kar `.env` kar dein (renaming) ya ek nayi `.env` file banayein aur usme apni Gemini API key dalein:
  ```env
  GEMINI_API_KEY="Yahan_Apni_Gemini_API_Key_Likhein"
  APP_URL="http://localhost:3000"
  ```
  *(Note: Agar aapko Gemini API nahi chalana toh is key ko blank chhod sakte hain, baaki core CRM options fir bhi kaam karenge!)*

### **Step 5: App ko Start karein (Development Mode)**
- Ab niche diya gaya command terminal me run karein:
  ```bash
  npm run dev
  ```
- Command run hone ke baad aapka console message dikhayega:
  `Server running on http://localhost:3000`

### **Step 6: Browser me Open karein**
- Apna browser (Chrome/Edge/Firefox) kholein aur paste karein:
  **[http://localhost:3000](http://localhost:3000)**
- 🎉 **Aapka full-stack CRM local machine pe live hai!**

---

## 🔄 Building for Production (Deploy karne ke liye)
Agar aapko isko kisi live server pe host karna hai, toh aap ye build command run kar sakte hain:
```bash
# Build static assets & compiled server file
npm run build

# Start the compiled production app
npm run start
```

---

## 💡 Troubleshooting (Agar koi dikkat aaye)

- **Port 3000 already in use?**
  - Agar aapka local computer pehle se kisi dusre project ko port 3000 par chala raha hai, toh use stop karein ya `server.ts` me `PORT` ki value change karke `4000` ya `5000` kar sakte hain.
- **Node Modules folder error?**
  - Agar code compile nahi ho raha, toh `node_modules` aur `package-lock.json` files ko delete karke dobara `npm install` karein.
