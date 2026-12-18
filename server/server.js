import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { connectDB, getDatabaseStatus } from './config/db.js';
import { seedAgriInfoIfEmpty } from './data/agriInfoSeed.js';
import { UPLOADS_ROOT } from './middleware/uploadMiddleware.js';
import agriInfoRoutes from './routes/agriInfoRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import expertQueryRoutes from './routes/expertQueryRoutes.js';
import farmerRoutes from './routes/farmerRoutes.js';
import landRoutes from './routes/landRoutes.js';
import leaseRequestRoutes from './routes/leaseRequestRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import productRoutes from './routes/productRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

// Serve uploaded product images statically
app.use('/uploads', express.static(UPLOADS_ROOT));

// Root check route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AgriTech API Server is running',
  });
});

// Health check route (reports real Mongoose database state)
app.get('/api/health', (req, res) => {
  const database = getDatabaseStatus();

  res.status(200).json({
    success: true,
    message: 'AgriTech backend is running',
    port: Number(PORT),
    database,
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/farmer', farmerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/agri-info', agriInfoRoutes);
app.use('/api/lands', landRoutes);
app.use('/api/lease-requests', leaseRequestRoutes);
app.use('/api/expert-queries', expertQueryRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Malformed JSON or unhandled server errors
app.use((err, req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body.',
    });
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
});

async function startServer() {
  await connectDB();
  await seedAgriInfoIfEmpty();

  app.listen(PORT, (err) => {
    if (err) {
      console.error(`Failed to start server on port ${PORT}: ${err.message}`);
      if (err.code === 'EADDRINUSE') {
        console.error(
          `Port ${PORT} is already in use. On macOS, AirPlay Receiver often uses port 5000.`
        );
        console.error(
          'Either disable AirPlay Receiver in System Settings or change PORT in server/.env (e.g., PORT=5001).'
        );
      }
      process.exit(1);
    }

    console.log(`AgriTech backend listening on http://localhost:${PORT}`);
  });
}

startServer();
