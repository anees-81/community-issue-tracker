# Community Issue Tracker and Voting Platform

## Overview
The Community Issue Tracker and Voting Platform is a web application built using the MERN stack (MongoDB, Express, React, Node.js). It allows users to report issues, vote on them, comment, and engage in a gamified experience.

## Features
- **User Authentication**: Users can register and log in to the platform.
- **Issue Reporting**: Users can report new issues with details such as title, description, category, and priority.
- **Voting System**: Users can upvote or downvote issues to express their opinions.
- **Commenting**: Users can add comments to issues, fostering discussion and feedback.
- **Real-Time Updates**: The application provides real-time updates for issues, votes, and comments using WebSockets.
- **Gamification**: Users earn points and badges based on their participation, displayed on a leaderboard.

## Getting Started

### Prerequisites
- Node.js and npm installed
- MongoDB instance running

### Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd community-issue-tracker
   ```

2. Navigate to the backend directory and install dependencies:
   ```
   cd backend
   npm install
   ```

3. Set up the environment variables for the backend (e.g., database connection string).

4. Start the backend server:
   ```
   npm start
   ```

5. Navigate to the frontend directory and install dependencies:
   ```
   cd ../frontend
   npm install
   ```

6. Start the frontend application:
   ```
   npm start
   ```

### Usage
- Access the application in your web browser at `http://localhost:3000`.
- Register a new account or log in to start reporting issues, voting, and commenting.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for details.