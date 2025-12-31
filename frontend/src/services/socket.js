import { io } from 'socket.io-client';

const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');

const joinRoom = (room) => {
    socket.emit('joinRoom', room);
};

const leaveRoom = (room) => {
    socket.emit('leaveRoom', room);
};

const onNewIssue = (callback) => {
    socket.on('newIssue', callback);
};

const onVoteUpdate = (callback) => {
    socket.on('voteUpdate', callback);
};

const onCommentUpdate = (callback) => {
    socket.on('commentUpdate', callback);
};

const disconnect = () => {
    socket.disconnect();
};

export { joinRoom, leaveRoom, onNewIssue, onVoteUpdate, onCommentUpdate, disconnect };