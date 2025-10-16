import express from 'express';
import MenuItem from '../models/MenuItem.js';
import jwt from 'jsonwebtoken';
const router = express.Router();

function authRequired(req, res, next){ const token = req.cookies?.token; if(!token) return res.status(401).json({ error:'Not authenticated' }); try{ const payload = jwt.verify(token, process.env.JWT_SECRET); req.userId = payload.id; req.role = payload.role; next(); }catch(e){ return res.status(401).json({ error:'Invalid token' }); } }

router.get('/by-restaurant/:rid', async (req,res)=>{
  const items = await MenuItem.find({ restaurant: req.params.rid, available:true });
  res.json(items);
});

router.post('/', authRequired, async (req,res)=>{
  if(req.role !== 'admin') return res.status(403).json({ error:'Admin only' });
  const item = await MenuItem.create(req.body);
  res.json(item);
});

router.patch('/:id', authRequired, async (req,res)=>{ if(req.role !== 'admin') return res.status(403).json({ error:'Admin only' }); const it = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new:true }); res.json(it); });

router.delete('/:id', authRequired, async (req,res)=>{ if(req.role !== 'admin') return res.status(403).json({ error:'Admin only' }); await MenuItem.findByIdAndDelete(req.params.id); res.json({ ok:true }); });

export default router;
