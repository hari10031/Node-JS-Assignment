import 'dotenv/config';
import express from 'express';
import schoolRoutes from './routes/schoolRoutes.js';
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
const app = express();
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'School Management API is running.' });
});

// School routes
app.use('/', schoolRoutes);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`School Management API running on port ${PORT}`);
});

export default app;
