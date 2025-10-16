import express from 'express';
import Order from '../models/Order.js';
import Notification from '../models/Notification.js';
import jwt from 'jsonwebtoken';
const router = express.Router();

function authRequired(req, res, next){ const token = req.cookies?.token; if(!token) return res.status(401).json({ error:'Not authenticated' }); try{ const payload = jwt.verify(token, process.env.JWT_SECRET); req.userId = payload.id; req.role = payload.role; next(); }catch(e){ return res.status(401).json({ error:'Invalid token' }); } }

router.post('/pay/:orderId', authRequired, async (req,res)=>{
  const order = await Order.findOne({ _id: req.params.orderId, customer: req.userId });
  if(!order) return res.status(404).json({ error:'Order not found' });
  order.paid = true; order.status = 'confirmed';
  await order.save();
  await Notification.create({ user: order.customer, type:'order_status', message:`Payment received for order ${order._id}` });
  res.json({ ok:true, order });
});

export default router;
