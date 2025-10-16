import express from 'express';
import Order from '../models/Order.js';
import jwt from 'jsonwebtoken';
const router = express.Router();

function authRequired(req, res, next){ const token = req.cookies?.token; if(!token) return res.status(401).json({ error:'Not authenticated' }); try{ const payload = jwt.verify(token, process.env.JWT_SECRET); req.userId = payload.id; req.role = payload.role; next(); }catch(e){ return res.status(401).json({ error:'Invalid token' }); } }

router.get('/orders', authRequired, async (req,res)=>{
  if(req.role !== 'admin') return res.status(403).json({ error:'Admin only' });
  const list = await Order.find().sort({ createdAt:-1 });
  res.json(list);
});

export default router;
