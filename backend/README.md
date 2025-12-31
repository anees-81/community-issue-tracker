# Community Issue Tracker Backend

This is the backend for the Community Issue Tracker and Voting Platform built using the MERN stack. The backend is responsible for handling user authentication, issue reporting, voting, commenting, and real-time updates.

## Features

- **User Authentication**: Secure sign-up and login functionality using JWT.
- **Issue Reporting**: Users can report issues with details such as title, description, category, priority, and location.
- **Voting System**: Users can upvote or downvote issues to indicate their importance.
- **Commenting**: Users can add comments to issues for discussions and feedback.
- **Gamification**: Users earn points and badges based on their participation in reporting issues, voting, and commenting.

## Technologies Used

- **Node.js**: JavaScript runtime for building the backend.
- **Express**: Web framework for building RESTful APIs.
- **MongoDB**: NoSQL database for storing user data, issues, votes, and comments.
- **Mongoose**: ODM for MongoDB to define schemas and interact with the database.
- **JWT**: For secure user authentication.

## Getting Started

### Prerequisites

- Node.js
- MongoDB

### Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd community-issue-tracker/backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Set up the database connection in `src/config/db.js`.

4. Start the server:
   ```
   npm start
   ```

### API Endpoints

- **Authentication**
  - `POST /api/auth/signup`: Register a new user.
  - `POST /api/auth/login`: Log in an existing user.

- **Issues**
  - `GET /api/issues`: Retrieve all reported issues.
  - `POST /api/issues`: Report a new issue.

- **Voting**
  - `POST /api/votes`: Upvote or downvote an issue.

- **Comments**
  - `GET /api/comments/:issueId`: Retrieve comments for a specific issue.
  - `POST /api/comments`: Add a comment to an issue.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License.