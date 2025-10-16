import express from 'express';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
const router = express.Router();

function authRequired(req, res, next){
  const token = req.cookies?.token;
  if(!token) return res.status(401).json({ error:'Not authenticated' });
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.id;
    req.role = payload.role;
    next();
  }catch(e){ return res.status(401).json({ error:'Invalid token' }); }
}

router.get('/me', authRequired, async (req,res)=>{
  const me = await User.findById(req.userId).select('-passwordHash');
  res.json(me);
});

router.patch('/me', authRequired, async (req,res)=>{
  const { name, address } = req.body;
  const updated = await User.findByIdAndUpdate(req.userId, { name, address }, { new:true }).select('-passwordHash');
  res.json(updated);
});

export default router;
