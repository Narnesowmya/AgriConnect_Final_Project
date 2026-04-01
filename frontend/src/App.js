
import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

// Set API base URL
axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Language translations
const translations = {
  english: {
    cropCare: 'CropCare',
    appTitle: 'CropCare: Disease Detection & Market Insights',
    logout: 'Logout',
    signup: 'Sign Up',
    login: 'Login',
    email: 'Email',
    password: 'Password',
    name: 'Name',
    signupBtn: 'Sign Up',
    loginBtn: 'Login',
    dontHaveAccount: "Don't have an account?",
    haveAccount: 'Already have an account?',
    filterCrop: 'Filter by Crop',
    allCrops: 'All Crops',
    weather: 'Weather',
    disease: 'Disease Detection',
    market: 'Market Prices',
    city: 'Enter City Name',
    getWeather: 'Get Weather',
    crop: 'Select Crop',
    symptom: 'Select Symptom',
    uploadImage: 'Upload Image',
    analyzeSymptom: 'Analyze Symptom',
    analyzeImage: 'Analyze Image',
    diseaseInfo: 'Disease Information',
    recommendations: 'Recommended Actions',
    chemical: 'Chemical Treatment',
    dosage: 'Dosage',
    precaution: 'Precaution',
    healthStatus: 'Health Status',
    confidence: 'Confidence',
    tempLabel: 'Temp',
    humidityLabel: 'Humidity',
    refreshPrices: 'Refresh Prices',
    loadMarketDataMsg: 'Click "Refresh Prices" to load market data',
    noLivePriceMsg: 'No live market price found for selected crop today.',
    priceNotAvailable: 'Price not available yet',
    partlyCloudy: 'Partly Cloudy',
  },
  hindi: {
    cropCare: 'फसल देख-भाल',
    appTitle: 'फसल देख-भाल: रोग पहचान एवं बाजार जानकारी',
    logout: 'लॉगआउट',
    signup: 'साइन अप',
    login: 'लॉगिन',
    email: 'ईमेल',
    password: 'पासवर्ड',
    name: 'नाम',
    signupBtn: 'साइन अप करें',
    loginBtn: 'लॉगिन करें',
    dontHaveAccount: 'खाता नहीं है?',
    haveAccount: 'पहले से खाता है?',
    filterCrop: 'फसल द्वारा फिल्टर करें',
    allCrops: 'सभी फसलें',
    weather: 'मौसम',
    disease: 'रोग पहचान',
    market: 'बाजार भाव',
    city: 'शहर का नाम दर्ज करें',
    getWeather: 'मौसम प्राप्त करें',
    crop: 'फसल चुनें',
    symptom: 'लक्षण चुनें',
    uploadImage: 'छवि अपलोड करें',
    analyzeSymptom: 'लक्षण का विश्लेषण करें',
    analyzeImage: 'छवि का विश्लेषण करें',
    diseaseInfo: 'रोग की जानकारी',
    recommendations: 'अनुशंसित कार्रवाइयां',
    chemical: 'रासायनिक उपचार',
    dosage: 'खुराक',
    precaution: 'सावधानी',
    healthStatus: 'स्वास्थ्य स्थिति',
    confidence: 'आत्मविश्वास',
    tempLabel: 'तापमान',
    humidityLabel: 'आर्द्रता',
    refreshPrices: 'कीमतें रीफ्रेश करें',
    loadMarketDataMsg: 'मार्केट डेटा लोड करने के लिए "कीमतें रीफ्रेश करें" दबाएं',
    noLivePriceMsg: 'चयनित फसल के लिए आज लाइव बाजार मूल्य उपलब्ध नहीं है।',
    priceNotAvailable: 'कीमत अभी उपलब्ध नहीं है',
    partlyCloudy: 'आंशिक बादल',
  },
  telugu: {
    cropCare: 'పంట సంరక్షణ',
    appTitle: 'పంట సంరక్షణ: వ్యాధి గుర్తింపు & మార్కెట్ సూచనలు',
    logout: 'లాగ్ అవుట్',
    signup: 'సైన్ అప్',
    login: 'లాగిన్',
    email: 'ఇమెయిల్',
    password: 'పాస్‌వర్డ్',
    name: 'పేరు',
    signupBtn: 'సైన్ అప్ చేయండి',
    loginBtn: 'లాగిన్ చేయండి',
    dontHaveAccount: 'ఖాతా లేదా?',
    haveAccount: 'ఇప్పటికే ఖాతా ఉందా?',
    filterCrop: 'పంటద్వారా ఫిల్టర్ చేయండి',
    allCrops: 'అన్ని పంటలు',
    weather: 'వాతావరణం',
    disease: 'వ్యాధి గుర్తింపు',
    market: 'మార్కెట్ ధరలు',
    city: 'నగర పేరు నమోదు చేయండి',
    getWeather: 'వాతావరణం పొందండి',
    crop: 'పంట ఎంచుకోండి',
    symptom: 'లక్షణం ఎంచుకోండి',
    uploadImage: 'చిత్రం అప్‌లోడ్ చేయండి',
    analyzeSymptom: 'లక్షణాన్ని విశ్లేషించండి',
    analyzeImage: 'చిత్రాన్ని విశ్లేషించండి',
    diseaseInfo: 'వ్యాధి సమాచారం',
    recommendations: 'సిఫారసు చేసిన చర్యలు',
    chemical: 'రసాయన చికిత్స',
    dosage: 'మోతాదు',
    precaution: 'జాగ్రత్త',
    healthStatus: 'ఆరోగ్య స్థితి',
    confidence: 'విశ్వాసం',
    tempLabel: 'ఉష్ణోగ్రత',
    humidityLabel: 'ఆర్ద్రత',
    refreshPrices: 'ధరలను రిఫ్రెష్ చేయండి',
    loadMarketDataMsg: 'మార్కెట్ డేటా కోసం "ధరలను రిఫ్రెష్ చేయండి" నొక్కండి',
    noLivePriceMsg: 'ఎంచుకున్న పంటకు ఈ రోజు లైవ్ మార్కెట్ ధర లేదు.',
    priceNotAvailable: 'ధర ఇంకా అందుబాటులో లేదు',
    partlyCloudy: 'మబ్బులు కొంతవరకు',
  },
  kannada: {
    cropCare: 'ಬೆಳೆ ಸಂರಕ್ಷಣೆ',
    appTitle: 'ಬೆಳೆ ಸಂರಕ್ಷಣೆ: ರೋಗ ಪತ್ತೆ ಮತ್ತು ಮಾರ್ಕೆಟ್ ಸೂಚನೆಗಳು',
    logout: 'ಬದ್ದೆ ಹೋಗಿ',
    signup: 'ಸೈನ್ ಅಪ್',
    login: 'ಲಾಗಿನ್',
    email: 'ಇಮೇಲ್',
    password: 'ಗುಪ್ತಪದ',
    name: 'ಹೆಸರು',
    signupBtn: 'ಸೈನ್ ಅಪ್ ಮಾಡಿ',
    loginBtn: 'ಲಾಗಿನ್ ಮಾಡಿ',
    dontHaveAccount: 'ಖಾತೆ ಇಲ್ಲದೇ?',
    haveAccount: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆ?',
    filterCrop: 'ಬೆಳೆಯ ಮೂಲಕ ಸೋಸಿ',
    allCrops: 'ಎಲ್ಲಾ ಬೆಳೆಗಳು',
    weather: 'ಹವಾಮಾನ',
    disease: 'ರೋಗ ಪತ್ತೆ',
    market: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
    city: 'ನಗರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ',
    getWeather: 'ಹವಾಮಾನ ಪಡೆಯಿರಿ',
    crop: 'ಬೆಳೆ ಆರಿಸಿ',
    symptom: 'ರೋಗಲಕ್ಷಣ ಆರಿಸಿ',
    uploadImage: 'ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    analyzeSymptom: 'ರೋಗಲಕ್ಷಣ ವಿಶ್ಲೇಷಣೆ',
    analyzeImage: 'ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ',
    diseaseInfo: 'ರೋಗ ಮಾಹಿತಿ',
    recommendations: 'ಸೂಚಿಸಿದ ಕ್ರಮಗಳು',
    chemical: 'ರಾಸಾಯನಿಕ ಚಿಕಿತ್ಸೆ',
    dosage: 'ಮಾತ್ರೆ',
    precaution: 'ಎಚ್ಚರಿಕೆ',
    healthStatus: 'ಆರೋಗ್ಯ ಸ್ಥಿತಿ',
    confidence: 'ಆತ್ಮವಿಶ್ವಾಸ',
    tempLabel: 'ತಾಪಮಾನ',
    humidityLabel: 'ಆದ್ರತೆ',
    refreshPrices: 'ದರಗಳನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ',
    loadMarketDataMsg: 'ಮಾರುಕಟ್ಟೆ ಡೇಟಾ ಲೋಡ್ ಮಾಡಲು "ದರಗಳನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ" ಒತ್ತಿರಿ',
    noLivePriceMsg: 'ಆಯ್ದ ಬೆಳೆಗೆ ಇಂದು ಲೈವ್ ಮಾರುಕಟ್ಟೆ ದರ ಲಭ್ಯವಿಲ್ಲ.',
    priceNotAvailable: 'ದರ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ',
    partlyCloudy: 'ಭಾಗಶಃ ಮೋಡಾವೃತ',
  },
};

const cropNameTranslations = {
  english: {
    Arecanut: 'Arecanut', 'Bengal Gram': 'Bengal Gram', 'Black Gram': 'Black Gram', Cabbage: 'Cabbage', 
    Capsicum: 'Capsicum', Carrot: 'Carrot', 'Castor Seed': 'Castor Seed', Cauliflower: 'Cauliflower', 
    'Chilli Red': 'Red Chilli', Coconut: 'Coconut', Coriander: 'Coriander', Cumin: 'Cumin', 
    Garlic: 'Garlic', Ginger: 'Ginger', Gram: 'Gram', 'Green Gram': 'Green Gram', Groundnut: 'Groundnut', 
    Guar: 'Guar', Jowar: 'Jowar', Maize: 'Maize', Masoor: 'Masoor', Methi: 'Methi', Mustard: 'Mustard', 
    Onion: 'Onion', Paddy: 'Paddy', Peas: 'Peas', Potato: 'Potato', Ragi: 'Ragi', Rice: 'Rice', 
    Sesamum: 'Sesamum', Soybean: 'Soybean', Sugarcane: 'Sugarcane', Sunflower: 'Sunflower', Tomato: 'Tomato', 
    Turmeric: 'Turmeric', Wheat: 'Wheat', Cotton: 'Cotton', Bajra: 'Bajra'
  },
  hindi: {
    Rice: 'चावल', Wheat: 'गेहूं', Cotton: 'कपास', Tomato: 'टमाटर', Potato: 'आलू', Onion: 'प्याज',
    Maize: 'मक्का', Soybean: 'सोयाबीन', Groundnut: 'मूंगफली', Mustard: 'सरसों', Paddy: 'धान',
    Sugarcane: 'गन्ना', Banana: 'केला', Barley: 'जौ', Bajra: 'बाजरा', Jowar: 'ज्वार', Turmeric: 'हल्दी',
    Arecanut: 'सुपारी', 'Bengal Gram': 'बंगाल चना', 'Black Gram': 'उड़द', Cabbage: 'पत्तागोभी',
    Capsicum: 'शिमला मिर्च', Carrot: 'गाजर', 'Castor Seed': 'अरंडी', Cauliflower: 'फूलगोभी',
    'Chilli Red': 'लाल मिर्च', Coconut: 'नारियल', Coriander: 'धनिया', Cumin: 'जीरा',
    Garlic: 'लहसुन', Ginger: 'अदरक', Gram: 'चना', 'Green Gram': 'मूंग', Guar: 'गुआर',
    Masoor: 'मसूर', Methi: 'मेथी', Peas: 'मटर', Ragi: 'रागी', Sesamum: 'तिल', Sunflower: 'सूरजमुखी'
  },
  telugu: {
    Rice: 'బియ్యం', Wheat: 'గోధుమ', Cotton: 'పత్తి', Tomato: 'టమోటా', Potato: 'బంగాళాదుంప', Onion: 'ఉల్లిపాయ',
    Maize: 'మొక్కజొన్న', Soybean: 'సోయాబీన్', Groundnut: 'వేరుశెనగ', Mustard: 'ఆవాలు', Paddy: 'వరి',
    Sugarcane: 'చెరకు', Banana: 'అరటి', Barley: 'బార్లీ', Bajra: 'సజ్జలు', Jowar: 'జొన్న', Turmeric: 'పసుపు',
    Arecanut: 'పాకు', 'Bengal Gram': 'చెడ్డలు', 'Black Gram': 'ఉడిద', Cabbage: 'గుమ్మడిపండు',
    Capsicum: 'మిర్చిపండు', Carrot: 'గాజరు', 'Castor Seed': 'అవిసె', Cauliflower: 'కూలిఫ్లవర్',
    'Chilli Red': 'ఎర్ర మిర్చి', Coconut: 'కోకోనట్', Coriander: 'కొత్తిమీర', Cumin: 'జీరకం',
    Garlic: 'ఈతలి', Ginger: 'అల్లం', Gram: 'చన్నలు', 'Green Gram': 'మినుములు', Guar: 'గుళ్ల',
    Masoor: 'మసర్', Methi: 'మేతీ', Peas: 'బటాని', Ragi: 'రాగి', Sesamum: 'నువ్వుల', Sunflower: 'సూర్యకాంతి'
  },
  kannada: {
    Rice: 'ಅಕ್ಕಿ', Wheat: 'ಗೋಧಿ', Cotton: 'ಹತ್ತಿ', Tomato: 'ಟೊಮೇಟೊ', Potato: 'ಆಲೂಗಡ್ಡೆ', Onion: 'ಈರುಳ್ಳಿ',
    Maize: 'ಮೆಕ್ಕೆಜೋಳ', Soybean: 'ಸೋಯಾಬೀನ್', Groundnut: 'ಕಡಲೆಕಾಯಿ', Mustard: 'ಸಾಸಿವೆ', Paddy: 'ನೆಲ್ಲಿ',
    Sugarcane: 'ಕಬ್ಬು', Banana: 'ಬಾಳೆ', Barley: 'ಬಾರ್ಲಿ', Bajra: 'ಸಜ್ಜೆ', Jowar: 'ಜೋಳ', Turmeric: 'ಅರಿಶಿನ',
    Arecanut: 'ಸುಪಾರಿ', 'Bengal Gram': 'ಹುರುಳಿ', 'Black Gram': 'ಉದ್ದಿನೆ', Cabbage: 'ಕೋಬಿ',
    Capsicum: 'ಶಿಮ್ಲೆ ಮೆಣಸುಂಕೆ', Carrot: 'ಕ್ಯಾರೆಟ್', 'Castor Seed': 'ಆಮೆನೆಣ್ಣೆ', Cauliflower: 'ಹೂಕೋಸು',
    'Chilli Red': 'ಕೆಂಪು ಮೆಣಸುಂಕೆ', Coconut: 'ತೆಂಗಿನಕಾಯಿ', Coriander: 'ಧನ್ಯ', Cumin: 'ಜೀರಕ',
    Garlic: 'ಬೆಳ್ಳುಳ್ಳಿ', Ginger: 'ಶುಂಠಿ', Gram: 'ಚೇನೆ', 'Green Gram': 'ಪಸೆವಣ್ಣೆ', Guar: 'ಗುಳ್ಳೂ',
    Masoor: 'ಮಸೂರ್', Methi: 'ಮೆತ್ತಿ', Peas: 'ಬಟಾಣಿ', Ragi: 'ರಾಗಿ', Sesamum: 'ತಿಲು', Sunflower: 'ಸೂರ್ಯಕಾಂತಿ'
  }
};

const weatherDescriptionTranslations = {
  english: {},
  hindi: { 'partly cloudy': 'आंशिक बादल' },
  telugu: { 'partly cloudy': 'మబ్బులు కొంతవరకు' },
  kannada: { 'partly cloudy': 'ಭಾಗಶಃ ಮೋಡಾವೃತ' }
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('weather');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('english');

  // Auth states
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // Weather states
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);

  // Disease states
  const [disease, setDisease] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  // Market states
  const [market, setMarket] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState('');

  // Get translated text
  const t = (key) => translations[language][key] || key;
  const translateCropName = (cropName) => cropNameTranslations[language]?.[cropName] || cropName;
  const translateWeatherDescription = (description) => {
    if (!description) return '';
    const key = description.toLowerCase();
    return weatherDescriptionTranslations[language]?.[key] || description;
  };

  const handleAuthChange = (e) => {
    setAuthForm({ ...authForm, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAuthError('');
    try {
      const res = await axios.post('/signup', authForm);
      setAuthError('');
      if (res.data && res.data.user) {
        // auto-login after signup
        setUser(res.data.user);
        setIsLoggedIn(true);
      } else {
        alert('Signup successful! Now login.');
        setIsSignup(false);
      }
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Signup failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAuthError('');
    try {
      const res = await axios.post('/login', {
        email: authForm.email,
        password: authForm.password
      });
      if (res.data && res.data.user) {
        setUser(res.data.user);
      } else {
        setUser({ email: authForm.email, name: authForm.name || authForm.email });
      }
      setIsLoggedIn(true);
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setActiveTab('weather');
  };

  const getWeather = async () => {
    if (!city) {
      alert('Please enter a city name');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get(`/weather/${city}`);
      setWeather(res.data);
    } catch (err) {
      alert('Failed to fetch weather. Try another city.');
    } finally {
      setLoading(false);
    }
  };

  const analyzeDisease = async () => {
    if (!imageFile) {
      alert('Please select an image to analyze');
      return;
    }
    setLoading(true);
    try {
      const form = new FormData();
      form.append('image', imageFile);
      const res = await axios.post('/disease/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setDisease(res.data);
    } catch (err) {
      alert('Failed to analyze disease');
    } finally {
      setLoading(false);
    }
  };

  const getMarket = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/market");
      setMarket(res.data);
    } catch (err) {
      alert('Failed to fetch market data');
    } finally {
      setLoading(false);
    }
  };

  const defaultCropOptions = [
    'Arecanut', 'Bajra', 'Banana', 'Barley', 'Bengal Gram', 'Black Gram', 'Cabbage', 'Capsicum',
    'Carrot', 'Castor Seed', 'Cauliflower', 'Chilli Red', 'Coconut', 'Cotton', 'Coriander', 'Cumin',
    'Garlic', 'Ginger', 'Gram', 'Green Gram', 'Groundnut', 'Guar', 'Jowar', 'Maize', 'Masoor', 'Methi',
    'Mustard', 'Onion', 'Paddy', 'Peas', 'Potato', 'Ragi', 'Rice', 'Sesamum', 'Soybean', 'Sugarcane',
    'Sunflower', 'Tomato', 'Turmeric', 'Wheat'
  ];
  const cropOptions = Array.from(new Set([...defaultCropOptions, ...market.map((item) => item.crop)])).sort((a, b) => a.localeCompare(b));
  const selectedCropData = market.find((item) => item.crop === selectedCrop);

  // Auth Pages
  if (!isLoggedIn) {
    return (
      <div className="auth-container">
        <div className="language-selector-top">
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="lang-select">
            <option value="english">English</option>
            <option value="hindi">हिंदी</option>
            <option value="telugu">తెలుగు</option>
            <option value="kannada">ಕನ್ನಡ</option>
          </select>
        </div>
        <div className="auth-card">
          <div className="logo">🌾 {t('appTitle')}</div>
          {isSignup ? (
            <div className="auth-form">
              <h2>{t('signup')}</h2>
              {authError && <div className="error-msg">{authError}</div>}
              <form onSubmit={handleSignup}>
                <input
                  type="text"
                  name="name"
                  placeholder={t('name')}
                  value={authForm.name}
                  onChange={handleAuthChange}
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder={t('email')}
                  value={authForm.email}
                  onChange={handleAuthChange}
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder={t('password')}
                  value={authForm.password}
                  onChange={handleAuthChange}
                  required
                />
                <button type="submit" disabled={loading}>{loading ? 'Loading...' : t('signupBtn')}</button>
              </form>
              <p>{t('haveAccount')} <span onClick={() => setIsSignup(false)}>{t('login')}</span></p>
            </div>
          ) : (
            <div className="auth-form">
              <h2>{t('login')}</h2>
              {authError && <div className="error-msg">{authError}</div>}
              <form onSubmit={handleLogin}>
                <input
                  type="email"
                  name="email"
                  placeholder={t('email')}
                  value={authForm.email}
                  onChange={handleAuthChange}
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder={t('password')}
                  value={authForm.password}
                  onChange={handleAuthChange}
                  required
                />
                <button type="submit" disabled={loading}>{loading ? 'Loading...' : t('loginBtn')}</button>
              </form>
              <p>{t('dontHaveAccount')} <span onClick={() => setIsSignup(true)}>{t('signup')}</span></p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main App (After Login)
  return (
    <div className="app-container">
      <header className="header">
        <h1>🌾 {t('appTitle')}</h1>
        <div className="header-right">
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="lang-select">
            <option value="english">English</option>
            <option value="hindi">हिंदी</option>
            <option value="telugu">తెలుగు</option>
            <option value="kannada">ಕನ್ನಡ</option>
          </select>
          <span>{user?.name || user?.email}</span>
          <button onClick={handleLogout}>{t('logout')}</button>
        </div>
      </header>

      <div className="tabs">
        <button className={activeTab === 'weather' ? 'tab active' : 'tab'} onClick={() => setActiveTab('weather')}>
          ☁️ {t('weather')}
        </button>
        <button className={activeTab === 'disease' ? 'tab active' : 'tab'} onClick={() => setActiveTab('disease')}>
          🍃 {t('disease')}
        </button>
        <button className={activeTab === 'market' ? 'tab active' : 'tab'} onClick={() => setActiveTab('market')}>
          💰 {t('market')}
        </button>
      </div>

      {activeTab === 'weather' && (
        <div className="tab-content">
          <h2>{t('weather')}</h2>
          <input
            type="text"
            placeholder={t('city')}
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button onClick={getWeather} disabled={loading}>{loading ? 'Loading...' : t('getWeather')}</button>
          {weather && (
            <div className="weather-card">
              <h3>{weather.name}</h3>
              <p>{t('tempLabel')}: {Number(weather.main.temp).toFixed(1)}°C</p>
              <p>{t('humidityLabel')}: {Number(weather.main.humidity).toFixed(1)}%</p>
              <p>{translateWeatherDescription(weather.weather?.[0]?.description)}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'disease' && (
        <div className="tab-content">
          <h2>{t('disease')}</h2>
          
          <div className="image-upload">
            <p style={{marginBottom: '15px', color: '#666'}}>{t('uploadImage')}</p>
            <input type="file" onChange={(e) => setImageFile(e.target.files[0])} accept="image/*" />
            <button onClick={analyzeDisease} disabled={loading}>{loading ? 'Loading...' : t('analyzeImage')}</button>
          </div>

          {disease && (
            <div className="disease-card">
              <h3>🦠 {t('diseaseInfo')}</h3>
              <div className="disease-grid">
                <div className="disease-item">
                  <span className="label">{t('disease')}</span>
                  <span className="value">{disease.disease || 'N/A'}</span>
                </div>
                <div className="disease-item">
                  <span className="label">{t('chemical')}</span>
                  <span className="value">{disease.chemical || 'N/A'}</span>
                </div>
                <div className="disease-item">
                  <span className="label">{t('dosage')}</span>
                  <span className="value">{disease.dosage || 'N/A'}</span>
                </div>
                <div className="disease-item">
                  <span className="label">{t('precaution')}</span>
                  <span className="value">{disease.precaution || 'Apply safely'}</span>
                </div>
                {disease.confidence && (
                  <div className="disease-item">
                    <span className="label">{t('confidence')}</span>
                    <span className="value">{disease.confidence}</span>
                  </div>
                )}
              </div>
              
              <div className="recommendations">
                <h4>{t('recommendations')}</h4>
                {disease.recommendations?.map((rec, idx) => (
                  <div key={idx} className="rec-item">
                    {rec.type === 'chemical' && <span>🧪</span>}
                    {rec.type === 'organic' && <span>🌿</span>}
                    {rec.type === 'cultural' && <span>👨‍🌾</span>}
                    {rec.type === 'advice' && <span>💡</span>}
                    {rec.type === 'precaution' && <span>⚠️</span>}
                    {rec.type === 'consult' && <span>📞</span>}
                    <span>{rec.name || rec.text}</span>
                    {rec.dosage && <span className="dosage">{rec.dosage}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'market' && (
        <div className="tab-content">
          <h2>{t('market')}</h2>
          
          <div style={{marginBottom: '15px'}}>
            <button onClick={getMarket} disabled={loading}>{loading ? 'Loading...' : t('refreshPrices')}</button>
          </div>

          <div style={{marginBottom: '15px'}}>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              style={{padding: '8px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ddd', minWidth: '260px'}}
            >
              <option value="">{t('allCrops')}</option>
              {cropOptions.map((crop) => (
                <option key={crop} value={crop}>{translateCropName(crop)}</option>
              ))}
            </select>
          </div>

          {selectedCrop && (
            <div style={{border: '1px solid #e5e5e5', borderRadius: '8px', padding: '12px'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', gap: '12px'}}>
                <span>{translateCropName(selectedCrop)}</span>
                <span style={{fontWeight: 'bold', color: '#27ae60'}}>{selectedCropData ? selectedCropData.price : t('priceNotAvailable')}</span>
              </div>
            </div>
          )}

          {market.length === 0 && (
            <p style={{textAlign: 'center', color: '#666'}}>{t('loadMarketDataMsg')}</p>
          )}

          {selectedCrop && !selectedCropData && market.length > 0 && (
            <p style={{textAlign: 'center', color: '#666', marginTop: '12px'}}>{t('noLivePriceMsg')}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
