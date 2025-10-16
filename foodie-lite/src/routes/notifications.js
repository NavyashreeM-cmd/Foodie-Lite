import express from 'express';
import Notification from '../models/Notification.js';
import jwt from 'jsonwebtoken';
const router = express.Router();

function authRequired(req, res, next){ const token = req.cookies?.token; if(!token) return res.status(401).json({ error:'Not authenticated' }); try{ const payload = jwt.verify(token, process.env.JWT_SECRET); req.userId = payload.id; req.role = payload.role; next(); }catch(e){ return res.status(401).json({ error:'Invalid token' }); } }

router.get('/', authRequired, async (req,res)=>{
  const items = await Notification.find({ user: req.userId }).sort({ createdAt:-1 }).limit(50);
  res.json(items);
});

router.post('/read-all', authRequired, async (req,res)=>{
  await Notification.updateMany({ user: req.userId, read:false }, { $set: { read:true } });
  res.json({ ok:true });
});

export default router;
