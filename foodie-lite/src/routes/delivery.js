import express from 'express';
import Order from '../models/Order.js';
import jwt from 'jsonwebtoken';
const router = express.Router();

function authRequired(req, res, next){ const token = req.cookies?.token; if(!token) return res.status(401).json({ error:'Not authenticated' }); try{ const payload = jwt.verify(token, process.env.JWT_SECRET); req.userId = payload.id; req.role = payload.role; next(); }catch(e){ return res.status(401).json({ error:'Invalid token' }); } }

router.get('/available', authRequired, async (req,res)=>{
  const list = await Order.find({ status: { $in:['confirmed','preparing'] }, deliveryBy: { $exists: false } }).sort({ createdAt:1 });
  res.json(list);
});

router.post('/claim/:id', authRequired, async (req,res)=>{
  const order = await Order.findById(req.params.id);
  if(!order) return res.status(404).json({ error:'Not found' });
  if(order.deliveryBy) return res.status(400).json({ error:'Already claimed' });
  order.deliveryBy = req.userId;
  order.status = 'out_for_delivery';
  await order.save();
  res.json(order);
});

router.post('/delivered/:id', authRequired, async (req,res)=>{
  const order = await Order.findOne({ _id: req.params.id, deliveryBy: req.userId });
  if(!order) return res.status(404).json({ error:'Not found' });
  order.status = 'delivered';
  await order.save();
  res.json(order);
});

export default router;
