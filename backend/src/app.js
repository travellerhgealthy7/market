import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import promClient from 'prom-client';
import authRouter from './routes/auth.routes.js';
import shopRouter from './routes/shop.routes.js';
import productRouter from './routes/product.routes.js';
import orderRouter from './routes/order.routes.js';
import ratingRouter from './routes/rating.routes.js';
import notificationRouter from './routes/notification.routes.js';
import deliveryPartnerRouter from './routes/deliveryPartner.routes.js';
import interactionRouter from './routes/interaction.routes.js';
import recommendationRouter from './routes/recommendation.routes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

promClient.collectDefaultMetrics();

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ShopEase backend' });
});

app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', promClient.register.contentType);
  res.send(await promClient.register.metrics());
});

app.use('/auth', authRouter);
app.use('/shops', shopRouter);
app.use('/products', productRouter);
app.use('/orders', orderRouter);
app.use('/ratings', ratingRouter);
app.use('/notifications', notificationRouter);
app.use('/delivery-partners', deliveryPartnerRouter);
app.use('/interactions', interactionRouter);
app.use('/recommendations', recommendationRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

export default app;
