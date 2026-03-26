
import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

// Set API base URL
axios.defaults.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Language translations
const translations = {
  english: {
    appTitle: 'CropCare: Disease Detection & Market Insights',
    logout: 'Logout',
    signup: 'Sign Up',
    login: 'Login',
    email: 'Email',
    password: 'Password',
    name: 'Name',
    signupBtn: 'Sign Up',
    loginBtn: 'Login',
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
  },
  hindi: {
    appTitle: 'CropCare: रोग पहचान एवं बाजार जानकारी',
    logout: 'लॉगआउट',
    signup: 'साइन अप',
    login: 'लॉगिन',
    email: 'ईमेल',
    password: 'पासवर्ड',
    name: 'नाम',
    signupBtn: 'साइन अप करें',
    loginBtn: 'लॉगिन करें',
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
  },
  telugu: {
    appTitle: 'CropCare: వ్యాధి గుర్తింపు & మార్కెట్ సూచనలు',
    logout: 'లాగ్ అవుట్',
    signup: 'సైన్ అప్',
    login: 'లాగిన్',
    email: 'ఇమెయిల్',
    password: 'పాస్‌వర్డ్',
    name: 'పేరు',
    signupBtn: 'సైన్ అప్ చేయండి',
    loginBtn: 'లాగిన్ చేయండి',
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
  },
  kannada: {
    appTitle: 'CropCare: ರೋಗ ಪತ್ತೆ ಮತ್ತು ಮಾರ್ಕೆಟ್ ಸೂಚನೆಗಳು',
    logout: 'ಬದ್ದೆ ಹೋಗಿ',
    signup: 'ಸೈನ್ ಅಪ್',
    login: 'ಲಾಗಿನ್',
    email: 'ಇಮೇಲ್',
    password: 'ಗುಪ್ತಪದ',
    name: 'ಹೆಸರು',
    signupBtn: 'ಸೈನ್ ಅಪ್ ಮಾಡಿ',
    loginBtn: 'ಲಾಗಿನ್ ಮಾಡಿ',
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
  },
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
  const [crop, setCrop] = useState("rice");
  const [symptom, setSymptom] = useState("yellow");
  const [disease, setDisease] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  // Market states
  const [market, setMarket] = useState([]);

  // Get translated text
  const t = (key) => translations[language][key] || key;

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

  const getDisease = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/disease?crop=${crop}&symptom=${symptom}`);
      setDisease(res.data);
    } catch (err) {
      alert('Failed to fetch disease info');
    } finally {
      setLoading(false);
    }
  };

  const analyzeDisease = async () => {
    setLoading(true);
    try {
      if (imageFile) {
        const form = new FormData();
        form.append('image', imageFile);
        form.append('crop', crop);
        const res = await axios.post('/disease/upload', form, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setDisease(res.data);
      } else {
        const payload = { crop, symptom, imageName: '' };
        const res = await axios.post('/disease/analyze', payload);
        setDisease(res.data);
      }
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
              <p>Already have account? <span onClick={() => setIsSignup(false)}>Login</span></p>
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
              <p>Don't have account? <span onClick={() => setIsSignup(true)}>Sign Up</span></p>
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
              <p>Temp: {weather.main.temp}°C</p>
              <p>Humidity: {weather.main.humidity}%</p>
              <p>{weather.weather[0].description}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'disease' && (
        <div className="tab-content">
          <h2>{t('disease')}</h2>
          <select value={crop} onChange={(e) => setCrop(e.target.value)}>
            <option value="rice">Rice</option>
            <option value="wheat">Wheat</option>
            <option value="potato">Potato</option>
            <option value="cotton">Cotton</option>
            <option value="corn">Corn</option>
            <option value="sugarcane">Sugarcane</option>
          </select>
          <select value={symptom} onChange={(e) => setSymptom(e.target.value)}>
            <option value="yellow">Yellow</option>
            <option value="spots">Spots</option>
            <option value="wilting">Wilting</option>
            <option value="leaf-burn">Leaf Burn</option>
            <option value="powdery">Powdery</option>
          </select>
          
          <div className="disease-actions">
            <button onClick={getDisease} disabled={loading}>{loading ? 'Loading...' : t('analyzeSymptom')}</button>
            
            <div className="image-upload">
              <input type="file" onChange={(e) => setImageFile(e.target.files[0])} accept="image/*" />
              <button onClick={analyzeDisease} disabled={loading}>{loading ? 'Loading...' : t('analyzeImage')}</button>
            </div>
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
          <button onClick={getMarket} disabled={loading}>{loading ? 'Loading...' : 'Get Market Prices'}</button>
          <div className="market-grid">
            {market.map((item, idx) => (
              <div key={idx} className="market-card">
                <h4>{item.crop}</h4>
                <p>{item.price}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
