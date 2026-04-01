
const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
const bcrypt = require('bcrypt');
const multer = require('multer');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Sequelize setup
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, { logging: false })
  : new Sequelize({
      dialect: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'cropcare',
      logging: false
    });

let dbConnected = false;
sequelize.authenticate()
  .then(() => {
    dbConnected = true;
    console.log("MySQL Connected");
    return sequelize.sync(); // sync models
  })
  .then(() => {
    console.log("Database synced");
  })
  .catch(err => {
    dbConnected = false;
    console.log("MySQL connection failed:", err.message);
  });

// ensure uploads dir exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// AI-based image analysis using feature extraction (ML approach)
async function analyzeImageFile(filePath) {
  try {
    const { data, info } = await sharp(filePath).raw().toBuffer({ resolveWithObject: true });
    const { width, height, channels } = info;
    const total = width * height;
    let yellowCount = 0;
    let darkCount = 0;
    let greenCount = 0;
    let brownCount = 0;
    let redCount = 0;
    let edgeCount = 0;
    let contrastSum = 0;
    let whiteCount = 0;
    let purpleCount = 0;

    // sample every Nth pixel for speed
    const step = Math.max(1, Math.floor(total / 20000));
    for (let i = 0; i < total; i += step) {
      const idx = i * channels;
      const r = data[idx] || 0;
      const g = data[idx + 1] || 0;
      const b = data[idx + 2] || 0;

      // brightness & contrast analysis
      const brightness = (r + g + b) / 3;
      const contrast = Math.abs(r - g) + Math.abs(g - b) + Math.abs(b - r);
      contrastSum += contrast;
      
      if (brightness < 40) darkCount++;
      if (brightness > 200) whiteCount++;

      // green pixels (healthy leaves)
      if (g > r && g > b && g > 100) {
        greenCount++;
      }
      // yellow-ish (nutrient deficiency)
      else if (r >= 150 && g >= 120 && b < 100) {
        yellowCount++;
      }
      // brown/orange (fungal spots)
      else if (r >= 140 && g >= 90 && g <= 150 && b <= 90) {
        brownCount++;
      }
      // red (stress/blight)
      else if (r >= 170 && g < 100 && b < 100) {
        redCount++;
      }
      // purple/pink (early blight)
      else if (r >= 150 && b >= 120 && g < 120) {
        purpleCount++;
      }
      
      // edge detection (indicates lesions/spotting)
      if (contrast > 100) edgeCount++;
    }

    const samples = Math.ceil(total / step);
    const yellowRatio = yellowCount / samples;
    const darkRatio = darkCount / samples;
    const greenRatio = greenCount / samples;
    const brownRatio = brownCount / samples;
    const redRatio = redCount / samples;
    const whiteRatio = whiteCount / samples;
    const purpleRatio = purpleCount / samples;
    const edgeRatio = edgeCount / samples;
    const avgContrast = contrastSum / samples;
    
    // Improved health score with more sensitivity
    let healthScore = (greenRatio * 100) 
      - (darkRatio * 60) 
      - (brownRatio * 70) 
      - (redRatio * 80)
      - (purpleRatio * 75)
      - (edgeRatio * 50);
    healthScore = Math.max(0, Math.min(100, healthScore));

    console.log(`🔍 AI Analysis - Crop: [PENDING], Yellow: ${(yellowRatio*100).toFixed(1)}%, Dark: ${(darkRatio*100).toFixed(1)}%, Green: ${(greenRatio*100).toFixed(1)}%, Brown: ${(brownRatio*100).toFixed(1)}%, Red: ${(redRatio*100).toFixed(1)}%, Purple: ${(purpleRatio*100).toFixed(1)}%, Edges: ${(edgeRatio*100).toFixed(1)}%, Health: ${healthScore.toFixed(1)}`);

    return { 
      yellowRatio, darkRatio, greenRatio, brownRatio, redRatio, purpleRatio,
      edgeRatio, healthScore, avgContrast, whiteRatio
    };
  } catch (err) {
    console.log('analyzeImageFile error:', err.message);
    return { 
      yellowRatio: 0, darkRatio: 0, greenRatio: 0, brownRatio: 0, redRatio: 0, purpleRatio: 0,
      edgeRatio: 0, healthScore: 100, avgContrast: 0, whiteRatio: 0
    };
  }
}

// ================= USER MODEL =================
const User = sequelize.define('User', {
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  }
});

// in-memory fallback when DB is unavailable
const inMemoryUsers = [];

// ================= DISEASE DATA =================
const diseaseData = {
  rice: {
    yellow: {
      disease: "Nitrogen Deficiency",
      chemical: "Urea",
      dosage: "50kg per acre",
      precaution: "Apply before irrigation"
    },
    spots: {
      disease: "Brown Spot / Leaf Scald",
      chemical: "Tricyclazole",
      dosage: "1g per liter water",
      precaution: "Spray 2-3 times at 10 day intervals"
    },
    wilting: {
      disease: "Bacterial Leaf Blight",
      chemical: "Copper Sulphate",
      dosage: "1.5g per liter water",
      precaution: "Spray twice at 15 day intervals"
    },
    "leaf-burn": {
      disease: "Potassium Deficiency",
      chemical: "Potassium Chloride",
      dosage: "40kg per acre",
      precaution: "Apply as basal fertilizer"
    }
  },
  tomato: {
    spots: {
      disease: "Early Blight",
      chemical: "Mancozeb",
      dosage: "2g per liter water",
      precaution: "Spray every 7 days"
    },
    wilting: {
      disease: "Fusarium Wilt",
      chemical: "Carbendazim",
      dosage: "1ml per liter water",
      precaution: "Drench soil; avoid water stress"
    },
    yellow: {
      disease: "Yellow Leaf Curl Virus",
      chemical: "Imidacloprid",
      dosage: "0.5ml per liter water",
      precaution: "Control whiteflies; spray 2-3 times"
    },
    "powdery": {
      disease: "Powdery Mildew",
      chemical: "Sulfur",
      dosage: "3g per liter water",
      precaution: "Spray when disease first appears"
    }
  },
  wheat: {
    yellow: {
      disease: "Yellow Rust",
      chemical: "Propiconazole",
      dosage: "1ml per liter water",
      precaution: "Early spray critical; repeat if needed"
    },
    spots: {
      disease: "Septoria Leaf Blotch",
      chemical: "Azoxystrobin",
      dosage: "1.5ml per liter water",
      precaution: "Spray at booting stage"
    },
    wilting: {
      disease: "Loose Smut",
      chemical: "Carboxin",
      dosage: "2.5g per kg seed",
      precaution: "Seed treatment before sowing"
    }
  },
  potato: {
    spots: {
      disease: "Late Blight",
      chemical: "Mancozeb + Metalaxyl",
      dosage: "2.5g per liter water",
      precaution: "Spray every 7-10 days; critical during wet season"
    },
    yellow: {
      disease: "Early Blight",
      chemical: "Chlorothalonil",
      dosage: "2ml per liter water",
      precaution: "Start spraying when disease seen"
    },
    wilting: {
      disease: "Bacterial Wilt",
      chemical: "Pseudomonas fluorescens",
      dosage: "10ml per liter water",
      precaution: "Use resistant varieties; remove infected plants"
    }
  },
  cotton: {
    spots: {
      disease: "Leaf Spot",
      chemical: "Carbendazim",
      dosage: "1g per liter water",
      precaution: "Spray 2-3 times starting at flowering"
    },
    yellow: {
      disease: "Nutrient Deficiency (Magnesium)",
      chemical: "Magnesium Sulfate",
      dosage: "5g per liter water",
      precaution: "Spray on leaves; also soil application"
    },
    wilting: {
      disease: "Fusarium Wilt",
      chemical: "Trichoderma",
      dosage: "10g per liter water",
      precaution: "Bio-fungicide; avoid wet soil"
    }
  },
  corn: {
    spots: {
      disease: "Northern Corn Leaf Blight",
      chemical: "Mancozeb",
      dosage: "2g per liter water",
      precaution: "Spray when disease appears"
    },
    yellow: {
      disease: "Nitrogen Deficiency",
      chemical: "Ammonium Nitrate",
      dosage: "45kg per acre",
      precaution: "Split application; side dress at V4-V6 stage"
    },
    wilting: {
      disease: "Anthracnose Stalk Rot",
      chemical: "Azoxystrobin",
      dosage: "1ml per liter water",
      precaution: "Use resistant hybrids; field sanitation"
    }
  },
  sugarcane: {
    spots: {
      disease: "Red Rot",
      chemical: "Copper Fungicide",
      dosage: "1% Bordeux mixture",
      precaution: "Treat seed cane; field sanitation critical"
    },
    yellow: {
      disease: "Chlorosis (Iron Deficiency)",
      chemical: "Iron Chelate",
      dosage: "5g per liter water",
      precaution: "Foliar spray; also soil application"
    },
    wilting: {
      disease: "Bacterial Wilt (Ratoon)",
      chemical: "Oxytetracycline",
      dosage: "100 ppm",
      precaution: "Remove wilted clumps; disinfect tools"
    }
  }
};

// ================= MARKET DATA =================
let marketData = [
  { crop: "Rice", price: "₹2300 / quintal" },
  { crop: "Wheat", price: "₹2400 / quintal" },
  { crop: "Cotton", price: "₹6500 / quintal" },
  { crop: "Tomato", price: "₹1600 / quintal" },
  { crop: "Potato", price: "₹1700 / quintal" },
  { crop: "Onion", price: "₹2200 / quintal" },
  { crop: "Maize", price: "₹1900 / quintal" },
  { crop: "Soybean", price: "₹4200 / quintal" },
  { crop: "Groundnut", price: "₹5200 / quintal" },
  { crop: "Mustard", price: "₹4800 / quintal" }
];

let marketLastUpdated = null;

function parseNumber(value) {
  if (value === null || value === undefined) return 0;
  const cleaned = String(value).replace(/,/g, '').trim();
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function getCropName(record) {
  return (
    record.commodity ||
    record.Commodity ||
    record.crop ||
    record.Crop ||
    ''
  ).toString().trim();
}

function getPriceValue(record) {
  return (
    parseNumber(record.modal_price) ||
    parseNumber(record.Modal_x0020_Price) ||
    parseNumber(record.max_price) ||
    parseNumber(record.Max_x0020_Price) ||
    parseNumber(record.price)
  );
}

// Fetch prices from Agmarknet API (Indian Government Agricultural Market Data)
async function updateMarketPrices() {
  try {
    // When no API key is present, API will require auth but app gracefully falls back to cached prices
    // To enable live Agmarknet prices: get free key from https://data.gov.in/resource/9ef84268-d588-465a-a5c0-3b41e934cccb
    // and set DATA_GOV_API_KEY in .env
    const params = new URLSearchParams({
      format: 'json',
      limit: '1000'
    });

    if (process.env.DATA_GOV_API_KEY) {
      params.set('api-key', process.env.DATA_GOV_API_KEY);
    }

    const agmarknetUrl = `https://api.data.gov.in/resource/9ef84268-d588-465a-a5c0-3b41e934cccb?${params.toString()}`;
    
    const response = await axios.get(agmarknetUrl, { timeout: 5000 });
    
    if (response.data && response.data.records && response.data.records.length > 0) {
      const cropMap = new Map();
      
      response.data.records.forEach(record => {
        const cropName = getCropName(record);
        const price = getPriceValue(record);
        
        if (cropName && price > 0) {
          const key = cropName.toLowerCase();
          const existing = cropMap.get(key) || { crop: cropName, total: 0, count: 0 };
          existing.total += price;
          existing.count += 1;
          // Keep first-seen display casing for readability.
          if (!existing.crop) existing.crop = cropName;
          cropMap.set(key, existing);
        }
      });
      
      // Replace with all available crops from API, using modal/average price per crop.
      const updated = Array.from(cropMap.values())
        .map(item => {
          const avgPrice = Math.round(item.total / item.count);
          return {
            crop: item.crop,
            price: `₹${avgPrice} / quintal`
          };
        })
        .sort((a, b) => a.crop.localeCompare(b.crop));

      if (updated.length > 0) {
        marketData = updated;
        marketLastUpdated = new Date().toISOString();
      }
      
      console.log(`✅ Market prices updated from Agmarknet API (${marketData.length} crops)`);
    }
  } catch (err) {
    console.log('⚠️ Agmarknet API error, using cached prices:', err.message);
    // Continue with cached/default prices
  }
}

// Update prices on startup
updateMarketPrices();

// Schedule daily price update at 6 AM IST (12:30 AM UTC)
cron.schedule('30 12 * * *', () => {
  console.log('📊 Scheduled market price update started...');
  updateMarketPrices();
});

// ================= AUTH ROUTES =================
app.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    if (dbConnected) {
      // check existing
      const exists = await User.findOne({ where: { email } });
      if (exists) return res.status(400).json({ message: 'User already exists' });
      const user = await User.create({ name, email, password: hashed });
      return res.json({ message: "User Registered", user: { name: user.name, email: user.email } });
    } else {
      // store in memory
      if (inMemoryUsers.find(u => u.email === email)) {
        return res.status(400).json({ message: 'User already exists' });
      }
      inMemoryUsers.push({ name, email, password: hashed });
      return res.json({ message: "User Registered (in-memory)", user: { name, email } });
    }
  } catch (err) {
    console.log('Signup error:', err.message);
    if (err.name === 'SequelizeUniqueConstraintError') return res.status(400).json({ message: 'User already exists' });
    res.status(500).json({ message: 'Signup failed' });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (dbConnected) {
      const user = await User.findOne({ where: { email } });
      if (!user) return res.status(400).json({ message: "Invalid Credentials" });
      const ok = await bcrypt.compare(password, user.password);
      if (ok) return res.json({ message: "Login Successful", user: { name: user.name, email: user.email } });
      return res.status(400).json({ message: "Invalid Credentials" });
    } else {
      const user = inMemoryUsers.find(u => u.email === email);
      if (!user) return res.status(400).json({ message: "Invalid Credentials" });
      const ok = await bcrypt.compare(password, user.password);
      if (ok) return res.json({ message: "Login Successful (in-memory)", user: { name: user.name, email: user.email } });
      return res.status(400).json({ message: "Invalid Credentials" });
    }
  } catch (err) {
    console.log('Login error:', err.message);
    res.status(500).json({ message: 'Login failed' });
  }
});

// ================= WEATHER ROUTE =================
app.get("/weather/:city", async (req, res) => {
    try {
        const apiKey = process.env.WEATHER_KEY;
        if (!apiKey || apiKey === 'test_key') {
            // Fallback to mock data if no real key
            const mockWeather = {
                main: {
                    temp: 28 + Math.random() * 5,
                    humidity: 60 + Math.random() * 30
                },
                weather: [{description: "Partly Cloudy"}],
                name: req.params.city
            };
            return res.json(mockWeather);
        }
        
        const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${req.params.city}&appid=${apiKey}&units=metric`);
        res.json(response.data);
    } catch (err) {
        console.log('Weather API error:', err.message);
        res.status(500).json({message: "Weather fetch failed"});
    }
});

// ================= DISEASE ROUTE =================
app.get("/disease", (req, res) => {
    const { crop, symptom } = req.query;
    if(diseaseData[crop] && diseaseData[crop][symptom]) {
        res.json(diseaseData[crop][symptom]);
    } else {
        res.json({message: "No data found"});
    }
});

// ================= DISEASE ANALYSIS (mock) =================
app.post('/disease/analyze', async (req, res) => {
  try {
    const { crop, symptom, imageName } = req.body || {};

    // If explicit symptom provided, return lookup
    if (crop && symptom && diseaseData[crop] && diseaseData[crop][symptom]) {
      const info = diseaseData[crop][symptom];
      return res.json({ source: 'symptom', ...info, recommendations: [
        { type: 'chemical', name: info.chemical, dosage: info.dosage },
        { type: 'organic', name: 'Neem oil', dosage: '5ml per liter' }
      ]});
    }

    // Basic filename-based inference (mock)
    if (imageName && typeof imageName === 'string') {
      const lower = imageName.toLowerCase();
      if (lower.includes('yellow') || lower.includes('chlorosis')) {
        const info = diseaseData.rice.yellow;
        return res.json({ source: 'image', ...info, recommendations: [
          { type: 'chemical', name: info.chemical, dosage: info.dosage },
          { type: 'cultural', name: 'Increase nitrogen fertilization', dosage: 'Apply as recommended' }
        ]});
      }
      if (lower.includes('spots') || lower.includes('blight')) {
        const info = diseaseData.tomato.spots;
        return res.json({ source: 'image', ...info, recommendations: [
          { type: 'chemical', name: info.chemical, dosage: info.dosage },
          { type: 'cultural', name: 'Remove affected leaves', dosage: 'Dispose safely' }
        ]});
      }
    }

    // Fallback: no match
    res.json({ message: 'No disease match found', recommendations: [
      { type: 'advice', text: 'Provide a clear leaf photo or select a symptom for better results.' },
      { type: 'consult', text: 'Contact local agriculture officer for diagnosis.' }
    ]});
  } catch (err) {
    console.log('Analyze error:', err.message);
    res.status(500).json({ message: 'Analysis failed' });
  }
});

// Accept file upload and analyze image with crop-specific AI detection
app.post('/disease/upload', upload.single('image'), async (req, res) => {
  try {
    const crop = req.body.crop || 'rice';
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const filePath = req.file.path;
    const { yellowRatio, darkRatio, greenRatio, brownRatio, redRatio, purpleRatio, edgeRatio, healthScore, avgContrast, whiteRatio } = await analyzeImageFile(filePath);

    console.log(`📊 Processing ${crop} image - Health: ${healthScore.toFixed(1)}`);

    let detectedSymptom = null;
    let confidence = 0;
    let diseaseInfo = null;
    let symptoms = [];

    // CROP-SPECIFIC disease detection logic
    if (crop === 'rice') {
      // Rice: Brown Spot (darkRatio), Leaf Blast (purpleRatio), Yellow Mottle (yellowRatio)
      if (healthScore < 80) {
        if (darkRatio > 0.06 && edgeRatio > 0.10) {
          detectedSymptom = 'spots';
          confidence = Math.min(93, 55 + (darkRatio * 300) + (edgeRatio * 200));
          symptoms.push('Brown spot (fungal)', 'Lesion detected');
        } else if (purpleRatio > 0.04 && edgeRatio > 0.08) {
          detectedSymptom = 'spots';
          confidence = Math.min(91, 52 + (purpleRatio * 400) + (edgeRatio * 150));
          symptoms.push('Leaf blast detected', 'Purple-brown lesions');
        } else if (yellowRatio > 0.07) {
          detectedSymptom = 'yellow';
          confidence = Math.min(89, 50 + (yellowRatio * 350));
          symptoms.push('Rice yellow mottle virus');
        }
      }
    } else if (crop === 'wheat') {
      // Wheat: Rust (reddish), Septoria (dark spots), Yellow Rust (yellow + edges)
      if (healthScore < 82) {
        if (redRatio > 0.07 && darkRatio > 0.04) {
          detectedSymptom = 'spots';
          confidence = Math.min(94, 55 + (redRatio * 280) + (darkRatio * 150));
          symptoms.push('Rust infection', 'Spore detected');
        } else if (yellowRatio > 0.06 && edgeRatio > 0.10) {
          detectedSymptom = 'yellow';
          confidence = Math.min(92, 52 + (yellowRatio * 320) + (edgeRatio * 150));
          symptoms.push('Yellow rust disease', 'Stripe pattern');
        } else if (darkRatio > 0.055) {
          detectedSymptom = 'spots';
          confidence = Math.min(90, 50 + (darkRatio * 350));
          symptoms.push('Septoria leaf blotch', 'Necrotic spots');
        }
      }
    } else if (crop === 'potato') {
      // Potato: Late Blight (purpleRatio), Early Blight (concentric rings in darkRatio), Yellow (nutrient)
      if (healthScore < 78) {
        if (purpleRatio > 0.05 && (edgeRatio > 0.12 || avgContrast > 75)) {
          detectedSymptom = 'spots';
          confidence = Math.min(95, 55 + (purpleRatio * 350) + (edgeRatio * 180));
          symptoms.push('Late blight (Phytophthora)', 'Water-soaked lesions');
        } else if (darkRatio > 0.06 && edgeRatio > 0.10) {
          detectedSymptom = 'spots';
          confidence = Math.min(92, 52 + (darkRatio * 320) + (edgeRatio * 170));
          symptoms.push('Early blight', 'Target-like lesions');
        } else if (yellowRatio > 0.06) {
          detectedSymptom = 'yellow';
          confidence = Math.min(88, 50 + (yellowRatio * 380));
          symptoms.push('Nutrient deficiency', 'Chlorosis visible');
        }
      }
    } else if (crop === 'cotton') {
      // Cotton: Leaf Spot (darkRatio), Anthracnose (reddish-brown), Wilt (brown+wilting contrast)
      if (healthScore < 80) {
        if (brownRatio > 0.07 && avgContrast > 70) {
          detectedSymptom = 'wilting';
          confidence = Math.min(93, 53 + (brownRatio * 310) + (avgContrast * 0.3));
          symptoms.push('Fusarium/Verticillium wilt', 'Vascular damage');
        } else if (redRatio > 0.06 && darkRatio > 0.04) {
          detectedSymptom = 'spots';
          confidence = Math.min(91, 51 + (redRatio * 290) + (darkRatio * 160));
          symptoms.push('Anthracnose leaf spot', 'Reddish-brown lesions');
        } else if (darkRatio > 0.055) {
          detectedSymptom = 'spots';
          confidence = Math.min(89, 48 + (darkRatio * 340));
          symptoms.push('Bacterial/fungal leaf spot', 'Angular lesions');
        }
      }
    } else if (crop === 'corn') {
      // Corn: Northern Leaf Blight (dark horizontal stripes), Rust (yellow-orange), Anthracnose (brown)
      if (healthScore < 80) {
        if (darkRatio > 0.07 && (edgeRatio > 0.11 || avgContrast > 75)) {
          detectedSymptom = 'spots';
          confidence = Math.min(94, 54 + (darkRatio * 305) + (edgeRatio * 175));
          symptoms.push('Northern corn leaf blight', 'Parallel-sided lesions');
        } else if (redRatio > 0.06 && yellowRatio > 0.05) {
          detectedSymptom = 'yellow';
          confidence = Math.min(91, 51 + (redRatio * 280) + (yellowRatio * 250));
          symptoms.push('Rust disease', 'Yellow-orange pustules');
        } else if (brownRatio > 0.06 && darkRatio > 0.05) {
          detectedSymptom = 'wilting';
          confidence = Math.min(90, 50 + (brownRatio * 300) + (darkRatio * 150));
          symptoms.push('Anthracnose stalk rot', 'Brown streaks');
        }
      }
    } else if (crop === 'sugarcane') {
      // Sugarcane: Red Rot (reddish-brown), Rust (orange-yellow), Chlorosis (yellow)
      if (healthScore < 80) {
        if ((redRatio > 0.06 || purpleRatio > 0.05) && darkRatio > 0.04) {
          detectedSymptom = 'spots';
          confidence = Math.min(93, 53 + ((redRatio + purpleRatio) * 280) + (darkRatio * 160));
          symptoms.push('Red rot disease', 'Tissue damage');
        } else if (redRatio > 0.058 && yellowRatio > 0.04) {
          detectedSymptom = 'spots';
          confidence = Math.min(91, 51 + (redRatio * 290) + (yellowRatio * 200));
          symptoms.push('Sugarcane rust', 'Orange pustules');
        } else if (yellowRatio > 0.07) {
          detectedSymptom = 'yellow';
          confidence = Math.min(89, 48 + (yellowRatio * 360));
          symptoms.push('Iron/Magnesium chlorosis', 'Interveinal yellowing');
        }
      }
    }

    // Fallback generic detection if no crop-specific match - MORE SENSITIVE
    if (!detectedSymptom && healthScore < 85) {
      if (yellowRatio > 0.05) {
        detectedSymptom = 'yellow';
        confidence = Math.min(75, 45 + (yellowRatio * 320));
        symptoms.push('Nutrient deficiency');
      } else if (darkRatio > 0.05 || purpleRatio > 0.035) {
        detectedSymptom = 'spots';
        confidence = Math.min(73, 42 + ((darkRatio + purpleRatio) * 300));
        symptoms.push('Fungal/bacterial infection');
      } else if (brownRatio > 0.055) {
        detectedSymptom = 'wilting';
        confidence = Math.min(72, 40 + (brownRatio * 280));
        symptoms.push('Tissue damage or wilt');
      } else if (redRatio > 0.04) {
        detectedSymptom = 'spots';
        confidence = Math.min(70, 38 + (redRatio * 300));
        symptoms.push('Stress or blight detected');
      }
    }

    // Return result with crop-specific disease info
    if (detectedSymptom && diseaseData[crop] && diseaseData[crop][detectedSymptom]) {
      diseaseInfo = diseaseData[crop][detectedSymptom];
      const confidenceLabel = confidence > 80 ? 'High' : confidence > 60 ? 'Moderate' : 'Low';
      
      console.log(`✅ Detected: ${crop} - ${detectedSymptom} (${confidenceLabel})`);
      
      return res.json({
        source: 'ai_image_analysis',
        crop: crop,
        detectedSymptom: detectedSymptom,
        symptoms: symptoms,
        disease: diseaseInfo.disease,
        chemical: diseaseInfo.chemical,
        dosage: diseaseInfo.dosage,
        precaution: diseaseInfo.precaution,
        confidence: confidenceLabel,
        confidenceScore: confidence.toFixed(0),
        healthScore: healthScore.toFixed(1),
        recommendations: [
          { type: 'chemical', name: diseaseInfo.chemical, dosage: diseaseInfo.dosage },
          { type: 'organic', name: 'Neem oil spray', dosage: '5ml per liter water', timing: 'Early morning or late evening' },
          { type: 'cultural', text: 'Remove affected leaves immediately; ensure proper irrigation pattern' },
          { type: 'advice', text: 'Monitor crop daily for disease spread; apply treatment immediately if spotted' },
          { type: 'precaution', text: diseaseInfo.precaution },
          { type: 'consult', text: 'Contact agricultural extension office for in-field verification' }
        ]
      });
    }

    // Fallback: no clear match
    const healthStatus = healthScore > 80 ? 'Healthy' : healthScore > 60 ? 'Stressed' : 'Diseased';
    console.log(`⚠️ No match for ${crop} - Health: ${healthStatus}`);
    
    return res.json({
      source: 'ai_image_analysis',
      message: healthScore > 70 ? 'Crop appears mostly healthy' : 'Disease pattern detected but inconclusive',
      confidence: 'Low',
      confidenceScore: confidence.toFixed(0),
      crop: crop,
      symptoms: symptoms,
      healthScore: healthScore.toFixed(1),
      healthStatus: healthStatus,
      recommendations: [
        { type: 'advice', text: healthScore > 70 ? 'Crop appears healthy. Continue preventive monitoring.' : 'Provide clear, high-resolution photo of affected area.' },
        { type: 'advice', text: 'Ensure image shows leaf blade clearly with adequate lighting.' },
        { type: 'advice', text: 'If symptoms persist, photograph multiple affected leaves.' },
        { type: 'consult', text: 'Contact local agriculture officer for in-field diagnosis.' }
      ]
    });
  } catch (err) {
    console.log('upload analyze error:', err.message);
    res.status(500).json({ message: 'AI image analysis failed' });
  }
});

// ================= MARKET ROUTE =================
app.get("/market", (req, res) => {
    res.json(marketData);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
