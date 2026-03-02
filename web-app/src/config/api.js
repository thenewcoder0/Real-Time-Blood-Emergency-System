import axios from 'axios';
import { io } from 'socket.io-client';

// The address of your Node.js server
const BASE_URL = 'http://localhost:5000';

export const api = axios.create({
  baseURL: BASE_URL,
});

// Initialize Socket connection for real-time alerts
export const socket = io(BASE_URL);