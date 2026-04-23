# BackendM2

BackendM2 is a Node.js and Express backend for a quiz and gamification platform. It provides authentication, quiz management, attempt submission, leaderboard ranking, badge management, and personal performance tracking using MongoDB.

## Features

- User registration and login with JWT authentication
- Quiz creation and quiz listing
- Protected quiz attempt submission
- Automatic score calculation
- Gamification with points, levels, and badges
- Leaderboard for top users
- Performance summary and attempt history

## Tech Stack

- Node.js
- Express
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- dotenv for environment variables
- cors

## Project Structure

```text
BackendM2/
|-- app.js
|-- server.js
|-- config/
|   `-- db.js
|-- controllers/
|-- middleware/
|-- models/
|-- routes/
|-- services/
`-- utils/
```

## Data Models

### User

- `name`
- `email`
- `password`
- `points`
- `level`
- `badges`

### Quiz

- `title`
- `questions[]`
  - `question`
  - `options[]`
  - `correctAnswer`

### Attempt

- `user`
- `quiz`
- `answers[]`
- `score`
- `correctAnswers`

### Badge

- `name`
- `description`
- `minScore`

## Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
DB_NAME=study-platform
JWT_SECRET=your_jwt_secret
DNS_SERVERS=8.8.8.8,1.1.1.1
```

Notes:

- `MONGO_URI` is required.
- `DB_NAME` defaults to `study-platform` if not provided.
- `JWT_SECRET` defaults to `secretkey`, but you should set your own secure value.
- `DNS_SERVERS` is optional and helps with MongoDB Atlas DNS fallback.

## Installation

```bash
npm install
```

## Run The Server

```bash
npm start
```

The server starts on `http://localhost:5000` unless `PORT` is changed.

## API Endpoints

### Auth

#### Register

- `POST /api/auth/register`

```json
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "password123"
}
```

#### Login

- `POST /api/auth/login`

```json
{
  "email": "alice@example.com",
  "password": "password123"
}
```

Returns a JWT token that should be sent in the `Authorization` header:

```text
Authorization: Bearer <token>
```

### Quizzes

#### Create Quiz

- `POST /api/quizzes`

```json
{
  "title": "JavaScript Basics",
  "questions": [
    {
      "question": "What does JS stand for?",
      "options": ["Java Source", "JavaScript", "Just Style"],
      "correctAnswer": "JavaScript"
    }
  ]
}
```

#### Get All Quizzes

- `GET /api/quizzes`

### Attempts

#### Submit Attempt

- `POST /api/attempts/submit`
- Protected route

```json
{
  "quizId": "QUIZ_ID_HERE",
  "answers": ["JavaScript"]
}
```

Response includes:

- `score`
- `correct`
- `total`
- `pointsEarned`
- `totalPoints`
- `level`
- `badges`

### Leaderboard

#### Get Top Users

- `GET /api/leaderboard`

Returns the top 10 users ordered by points.

### Badges

#### Create Badge

- `POST /api/badges`

```json
{
  "name": "Bronze Learner",
  "description": "Awarded after reaching 50 points",
  "minScore": 50
}
```

#### Get All Badges

- `GET /api/badges`

### Performance

#### Get Performance Summary

- `GET /api/performance`
- Protected route

Returns:

- `totalAttempts`
- `averageScore`

#### Get Attempt History

- `GET /api/performance/history`
- Protected route

## Gamification Logic

- Attempt scores are converted into earned points.
- User level is calculated as `Math.floor(points / 100) + 1`.
- A user unlocks badges when their total points meet or exceed a badge's `minScore`.

## Example Workflow

1. Register a user.
2. Login and copy the JWT token.
3. Create one or more badges.
4. Create a quiz.
5. Submit an attempt with the token.
6. Check leaderboard and performance endpoints.

## Available Script

```bash
npm start
```

## Notes

- MongoDB connection includes a fallback for some `mongodb+srv` DNS resolution issues.
- Attempt submission and performance routes require a valid JWT token.
- There is no automated test suite configured yet in this repository.
