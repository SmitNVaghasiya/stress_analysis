# 🚀 Quick Startup Guide

## ⚡ Get Your Stress Analysis System Running in 5 Minutes

### Step 1: Start the Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```
✅ Backend running on http://localhost:8020

### Step 2: Start the Frontend
```bash
cd frontend  
npm install
npm run dev
```
✅ Frontend running on http://localhost:8080

### Step 3: Configure Environment Variables
```bash
cd backend
cp env.example .env
# Edit .env and add your:
# - GROQ_API_KEY (for LLM features)
# - MONGODB_URL (MongoDB Atlas connection string)
# - MONGODB_DATABASE (your database name)
# - MONGODB_COLLECTION (your collection name)
# - JWT_SECRET (for admin authentication)
```

### Step 4: Create Admin Account
```bash
cd backend
python scripts/create_admin.py --email admin@yourcompany.com
```
You will be prompted to enter a secure password that meets complexity requirements.

### Step 5: Test the System
1. Open http://localhost:8080 in your browser
2. Fill out the 87-question stress assessment
3. Submit and watch AI analyze your responses
4. View personalized counseling recommendations
5. Download your results as CSV or PDF
6. Refresh the page to see auto-saved progress!

### Step 6: Test Admin Features
1. Navigate to http://localhost:8080/admin/login
2. Login with your admin credentials
3. View dashboard statistics and recent responses
4. Click "View Details" on any response to see full analysis
5. Test PDF/CSV export functionality
6. Use "Forgot Password?" if you need to reset your password

## 🔧 What's Happening

- **Frontend** (port 8080): Beautiful questionnaire interface with auto-save
- **Backend** (port 8020): AI processing engine (ML + LLM) with MongoDB
- **Database**: MongoDB Atlas for scalable data storage
- **AI Analysis**: Combines ML prediction with LLM counseling advice
- **Admin Dashboard**: Comprehensive response management interface
- **Performance**: Connection pooling and database indexing for speed

## 🚨 Troubleshooting

**Frontend shows "Backend Connection Failed"?**
- Make sure backend is running on port 8020
- Check if you see "Application started successfully" in backend console
- Verify MongoDB connection in .env file

**CORS errors?**
- Backend is already configured for port 8080
- Ensure both servers are running simultaneously

**Export not working?**
- Check if `exports/` folder exists in backend directory
- Verify session ID is valid

**Auto-save not working?**
- Check browser localStorage permissions
- Progress saves automatically every 2 seconds

**Admin login failed?**
- Admin accounts must be created using the secure CLI script
- Run `python backend/scripts/create_admin.py --email admin@yourcompany.com`
- Check backend console for any error messages
- Verify JWT_SECRET is properly configured in .env

**View Details not working?**
- Ensure the session ID exists in the database
- Check backend logs for endpoint errors

## 📈 Performance Features

**Scalability**: 
- Handles hundreds to thousands of responses
- Built-in load testing scripts for capacity planning
- MongoDB connection pooling for concurrent users

**Reliability**:
- Auto-save prevents data loss on refresh/close
- Database indexes for fast lookups
- Health check endpoint for monitoring
- Admin dashboard for response management

## 🧪 Load Testing (Optional)

Before production deployment:
```bash
cd backend
npm install axios
node load-test.js
```

Test scenarios:
- `npm run test:light` (50 requests)
- `npm run test:medium` (200 requests)
- `npm run test:heavy` (500 requests)

## 🚀 Ready for Production!

Your AI-powered stress analysis system is now running with:
- Auto-save functionality
- MongoDB database
- Secure admin dashboard
- Optimized performance
- Load testing capabilities

---