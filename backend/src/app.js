import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
const app = express();
// Middleware
app.use(cors());
app.use(express.json());
// Routes
app.get('/', (req, res) => {
    res.json({ message: "Welcome to the Photobooth Backend" });
});
// Auth Route placeholders
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});
export default app;
//# sourceMappingURL=app.js.map