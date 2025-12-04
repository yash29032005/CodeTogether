# 🚀 CodeTogether

A real-time collaborative coding platform where users can **create/join rooms**, **code together**, **chat**, and **use AI to generate or modify files**. Users can also **save files**, making CodeTogether perfect for interviews, teamwork, or debugging sessions.

---

## 📌 Features

### 🧑‍🤝‍🧑 Real-Time Collaboration

- Create or join coding rooms
- Live code synchronization
- Multiple users editing the same file together

### 💬 Built-In Chat

- Real-time messaging within each room
- System notifications for join/leave events

### 🤖 AI Assistance

- Generate files using AI
- Get suggestions, explanations, or bug fixes
- AI-powered chat inside the coding room

### 📁 File Management

- Create new files in any language
- Collaborative editing
- Save or download files

### 🔐 Authentication

- Secure login & registration
- Included test credentials
- JWT-based authentication

### 🎨 Modern UI

- Code editor with syntax highlighting
- Clean and responsive interface

---

## 🛠️ Tech Stack

- React.js
- Node.js
- Express.js
- MongoDB
- Socket.IO
- TailwindCSS
- Monaco Editor
- OpenAI API

---

## 🚀 Getting Started

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/codetogether.git
cd codetogether
```

### 2️⃣ Install Dependencies

#### Frontend

```bash
cd client
npm install
```

#### Backend

```bash
cd server
npm install
```

---

## ⚙️ Environment Variables

Create `.env` inside **server/**:

```
JWT_SECRET=
PORT=
SQL_HOST=
SQL_USER=
SQL_PASS=
SQL_DATABASE=
VITE_API_URL=
VITE_WEB_URL=
REACT_APP_RAZORPAY_KEY_ID=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

---

## ▶️ Run the Project

### Start Backend

```bash
cd server
npm run dev
```

### Start Frontend

```bash
cd client
npm start
```

---

## 🔑 Test Credentials

For testing, use these login accounts:

| User   | Email           | Password  |
| ------ | --------------- | --------- |
| User 1 | user1@gmail.com | user@1234 |
| User 2 | user2@gmail.com | user@1234 |

> **Note:** These are test accounts only.  
> Do **not** use them in production.

---

## 🧪 Usage Guide

### ✔️ Create or Join a Room

- Enter a room ID or create a new one
- Share ID with collaborators

### ✔️ Start Coding

- Select language (if supported)
- Write code collaboratively with real-time sync

### ✔️ Use AI

- Generate a file using prompts
- Ask for explanations or improvements

### ✔️ Chat

- Live chat with all room members

### ✔️ Save Files

- Save file to your system
- Backend persistence if enabled

---

## 📘 License

This project is licensed under the **Apache License 2.0**.  
See the [LICENSE](./LICENSE) file for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create a new branch
3. Commit your changes
4. Submit a pull request
