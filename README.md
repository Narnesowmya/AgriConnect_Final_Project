# CropCare: Disease Detection & Market Insights 🌾

An intelligent agricultural advisory platform that helps farmers diagnose crop diseases, check weather conditions, and access real-time market prices.

## 🌟 Features

- **User Authentication:** Secure signup/login with bcrypt password hashing
- **Weather Information:** Real-time weather data for any location
- **Crop Disease Detection:** Analyze leaf photos using image processing to detect diseases and suggest treatments
- **Market Prices:** View current crop prices in real-time
- **Database Integration:** MongoDB persistence for user accounts
- **Responsive UI:** Farming-themed color palette (green/earth tones) with tabbed interface

## 🛠️ Technologies Used

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - HTTP server framework
- **MongoDB & Mongoose** - Database and ODM
- **bcrypt** - Password hashing
- **Multer** - File upload handling
- **Sharp** - Image processing for disease analysis
- **Axios** - HTTP client
- **dotenv** - Environment variables
- **CORS** - Cross-origin resource sharing

### Frontend
- **React 18** - UI framework
- **Axios** - API calls
- **CSS3** - Custom styling (farming palette)
- **react-scripts** - Development tooling

## 📋 Prerequisites

- Node.js (v14+) installed
- MongoDB running locally or a MongoDB Atlas connection string
- npm (comes with Node.js)

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies (in new terminal)
cd frontend
npm install
```

### 2. Configure MongoDB

Update `backend/.env`:
```
MONGO_URI=mongodb://127.0.0.1:27017/agriconnect
WEATHER_KEY=your_openweather_api_key
```

Or use MongoDB Atlas:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/agriconnect
WEATHER_KEY=your_openweather_api_key
```

### 3. Start the Servers

**Terminal 1: Backend (Port 5000)**
```bash
cd backend
node server.js
```

**Terminal 2: Frontend (Port 3002)**
```bash
cd frontend
$env:PORT=3002
npm start
```

## 🎯 Usage

1. **Open browser:** http://localhost:3002
2. **Create Account:** Sign up with email and password
3. **Login:** Use your credentials to access the app
4. **Explore Tabs:**
   - **☁️ Weather:** Enter a city name to check weather conditions
   - **🌱 Disease:** 
     - Select crop and symptom → "Analyze (symptom)" for lookup
     - Or upload a leaf photo → "Analyze (image)" for image-based detection
   - **📊 Market:** Check current crop market prices

## 📁 Project Structure

```
AgriConnect_Final_Project/
├── backend/
│   ├── server.js           # Main API server
│   ├── package.json        # Dependencies
│   ├── .env               # Environment variables
│   └── uploads/           # Uploaded leaf images
├── frontend/
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── App.css        # Styling
│   │   └── index.js       # Entry point
│   └── package.json       # Dependencies
└── README.md              # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /signup` - Register new user
- `POST /login` - Login user

### Weather
- `GET /weather/:city` - Get weather for a city

### Disease Detection
- `GET /disease?crop=rice&symptom=yellow` - Get disease info by symptom
- `POST /disease/analyze` - Analyze by symptom (mock)
- `POST /disease/upload` - Upload image and analyze (sharp-based heuristic)

### Market
- `GET /market` - Get current crop prices

## 🖼️ Image Upload & Analysis

The disease detection uses a simple pixel-analysis heuristic:
- **Yellow ratio:** Detects nitrogen deficiency (yellowish leaves)
- **Dark ratio:** Detects fungal spots and blight

For best results, upload clear close-up photos of affected leaves with filenames containing:
- `yellow` for nitrogen deficiency
- `spots` or `blight` for fungal diseases

## 🔐 Database Schema

### User Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed with bcrypt)
}
```

## 🌍 Environment Variables

Create `backend/.env`:
```
MONGO_URI=mongodb://127.0.0.1:27017/agriconnect
WEATHER_KEY=your_openweather_api_key
```

## ⚠️ Disclaimer

This application is for advisory purposes only. Always consult a local agriculture officer or agronomist before applying chemicals to crops.

## 🚧 Future Enhancements

- JWT-based authentication
- Real ML model integration (TensorFlow.js)
- User profile management
- Disease history tracking
- Mobile app
- SMS/Email notifications

## 📝 License

This project is open source and available under the MIT License.

## 👨‍💻 Support

For issues or suggestions, please contact the development team.

---

**Happy Farming! 🌱**
