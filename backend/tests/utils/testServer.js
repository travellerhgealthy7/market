import request from 'supertest';
import app from '../../src/app.js';

const testServer = () => request(app);

export default testServer;
