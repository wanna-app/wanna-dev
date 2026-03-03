# Wanna

A social networking app where people connect over shared activities — not selfies.

**"Wanna grab dinner at that place I've been meaning to try?"**

Users post activity cards (concerts, hikes, restaurants, etc.) and others swipe on the ones they want to join. When a match is made, you can chat and make plans. Built for young professionals, city newcomers, and anyone looking for 1:1 connections over real experiences.

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React Native (Expo) |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT |
| Navigation | React Navigation v6 |

---

## Project Structure

```
wanna/
├── backend/
│   ├── middleware/auth.js
│   ├── models/             # User, Activity, Like, Match, Message
│   ├── routes/             # auth, users, activities, matches
│   ├── server.js
│   ├── seed.js             # Sample data
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/     # ActivityCard, Button, Input
    │   ├── context/        # AuthContext
    │   ├── navigation/     # AppNavigator (stack + tabs)
    │   ├── screens/        # All screens
    │   ├── services/       # Axios API client
    │   └── theme/          # Colors
    ├── App.js
    └── package.json
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`) or a MongoDB Atlas URI
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your iPhone (or iOS Simulator)

---

### 1. Backend

```bash
cd wanna/backend
npm install

# Copy env file and configure
cp .env.example .env
# Edit .env if needed (default: localhost MongoDB, port 5000)

# Seed sample users + activities
npm run seed

# Start the server
npm run dev
```

Server runs at **http://localhost:5000**

**Demo account:** `alex@example.com` / `password123`

---

### 2. Frontend

```bash
cd wanna/frontend
npm install

# Start Expo dev server
npm start
```

- Press **`i`** to open in iOS Simulator
- Or scan the QR code with **Expo Go** on your phone

> **Physical device?** Update `src/services/api.js` and change `localhost` to your Mac's local IP address (e.g. `192.168.1.10`).

---

## App Flow

### Discovery (Swipe Screen)
- Cards appear one at a time with the activity title, category, date, and location
- The "Wanna…?" prompt is displayed prominently on each card
- **Swipe right** or tap ❤️ → express interest ("Wanna go!")
- **Swipe left** or tap ✕ → pass
- Tap the creator's row at the bottom of any card to view their full profile

### Matching
- When you swipe right, the **activity creator gets notified** in their Matches tab
- The creator sees your profile and can **Accept** or **Decline**
- If accepted → it's a match! Both users can now **chat**

### Create Activity
- Post what you want to do: pick a category, write a title, add a date and location
- Your activity goes live in other users' feeds immediately

### Profile
- View your own profile, bio, interests, and posted activities
- Edit everything at any time
- Delete activities you no longer want to show

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/users/me` | Current user |
| GET | `/api/users/:id` | Public profile |
| PUT | `/api/users/profile` | Update profile |
| GET | `/api/activities/feed` | Discovery feed |
| POST | `/api/activities` | Create activity |
| POST | `/api/activities/:id/like` | Swipe right |
| POST | `/api/activities/:id/pass` | Swipe left |
| GET | `/api/activities/my-likes` | Pending likes on your activities |
| POST | `/api/activities/:id/likes/:likeId/accept` | Accept a like → create match |
| POST | `/api/activities/:id/likes/:likeId/decline` | Decline a like |
| GET | `/api/matches` | Your matches |
| GET | `/api/matches/:id/messages` | Chat messages |
| POST | `/api/matches/:id/messages` | Send message |

---

## Design

- **Primary:** `#6C63FF` (blue-purple)
- **Background:** `#F8F7FF` (off-white)
- **Cards:** white, rounded (24px), with a soft shadow
- Category-specific gradient headers on each activity card
- Smooth swipe animations with directional overlays ("WANNA GO" / "PASS")

---

## Next Steps / Ideas

- Push notifications for new likes and matches
- Photo upload (Cloudinary / S3)
- Location-based filtering (show activities near you)
- Activity expiry (auto-expire after the date passes)
- Verified profiles / LinkedIn integration for professional networking
- "Group Wanna" mode for small groups (2-4 people)
