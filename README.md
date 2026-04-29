PhonePe Clone – Backend (MERN)
A basic digital payment backend system inspired by platforms like PhonePe, built using the MERN stack (MongoDB, Express, Node.js).
This backend handles user authentication, wallet management, and peer-to-peer transactions.
🚀 Features
👤 User Management
User registration & login
Secure authentication using JWT
Password hashing using bcrypt
💰 Wallet System
Create wallet for each user
Check wallet balance
Add money to wallet (mock implementation)
🔄 Transactions
Send money to another user
Receive money
Transaction history tracking
🔐 Security
Encrypted passwords (bcrypt)
Token-based authentication (JWT)
Protected routes
🛠️ Tech Stack
Backend:
Node.js
Express.js
Database:
MongoDB (Mongoose)
Authentication:
JSON Web Token (JWT)
Bcrypt.js
📁 Project Structure
project-root/
│
├── controllers/      # Business logic
├── models/           # MongoDB schemas
├── routes/           # API routes
├── middleware/       # Auth middleware
├── config/           # DB connection
├── utils/            # Helper functions
└── server.js         # Entry point
⚙️ Installation & Setup
1️⃣ Clone the repository
git clone https://github.com/salonydhiman292-pixel/phonePE-basic-backend
cd phonepe-backend
2️⃣ Install dependencies
npm install
3️⃣ Setup environment variables
Create a .env file:
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
▶️ Run the Server
npm run dev
Server will run on:
http://localhost:5000
