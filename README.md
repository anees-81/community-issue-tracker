# Community Issue Tracker and Voting Platform

## Overview
The Community Issue Tracker and Voting Platform is a web application built using the MERN stack (MongoDB, Express, React, Node.js). This platform allows users to report community issues, vote on them, and engage in discussions through comments. It also incorporates a gamification system to encourage user participation.

## Features
- **User Authentication**: Secure sign-up and login functionality using JWT.
- **Issue Reporting**: Users can report new issues with details such as title, description, category, and priority.
- **Voting System**: Users can upvote or downvote issues to express their opinions.
- **Commenting**: Users can add comments to issues, fostering discussion and collaboration.
- **Real-Time Updates**: The application provides real-time updates for issues, votes, and comments using WebSockets.
- **Gamification**: Users earn points and badges for participation, displayed on a leaderboard.

## Project Structure
```
community-issue-tracker
├── backend
│   ├── src
│   │   ├── app.js
│   │   ├── config
│   │   │   └── db.js
│   │   ├── controllers
│   │   │   ├── authController.js
│   │   │   ├── issueController.js
│   │   │   ├── voteController.js
│   │   │   └── commentController.js
│   │   ├── models
│   │   │   ├── User.js
│   │   │   ├── Issue.js
│   │   │   ├── Vote.js
│   │   │   └── Comment.js
│   │   ├── routes
│   │   │   ├── authRoutes.js
│   │   │   ├── issueRoutes.js
│   │   │   ├── voteRoutes.js
│   │   │   └── commentRoutes.js
│   │   ├── middleware
│   │   │   └── authMiddleware.js
│   │   └── utils
│   │       └── gamification.js
│   ├── package.json
│   └── README.md
├── frontend
│   ├── src
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   ├── components
│   │   │   ├── Auth
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── Issue
│   │   │   │   ├── IssueList.jsx
│   │   │   │   ├── IssueDetail.jsx
│   │   │   │   └── IssueForm.jsx
│   │   │   ├── Vote
│   │   │   │   └── VoteButton.jsx
│   │   │   ├── Comment
│   │   │   │   ├── CommentList.jsx
│   │   │   │   └── CommentForm.jsx
│   │   │   └── Gamification
│   │   │       └── Leaderboard.jsx
│   │   ├── context
│   │   │   └── AuthContext.jsx
│   │   ├── hooks
│   │   │   └── useSocket.js
│   │   ├── services
│   │   │   ├── api.js
│   │   │   └── socket.js
│   │   └── styles
│   │       └── main.css
│   ├── package.json
│   └── README.md
├── README.md
```

## Getting Started
1. **Clone the repository**: 
   ```
   git clone <repository-url>
   ```
2. **Install dependencies**:
   - Navigate to the `backend` directory and run:
     ```
     npm install
     ```
   - Navigate to the `frontend` directory and run:
     ```
     npm install
     ```
3. **Set up the database**: Ensure MongoDB is running and update the database configuration in `backend/src/config/db.js`.
4. **Run the application**:
   - Start the backend server:
     ```
     npm start
     ```
   - Start the frontend application:
     ```
     npm start
     ```

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any suggestions or improvements.

## License
This project is licensed under the MIT License.