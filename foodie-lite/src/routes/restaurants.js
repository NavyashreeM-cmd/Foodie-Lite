import express from 'express';
import Restaurant from '../models/Restaurant.js';
import jwt from 'jsonwebtoken';
const router = express.Router();

function authRequired(req, res, next){ /* same as users.js */ const token = req.cookies?.token; if(!token) return res.status(401).json({ error:'Not authenticated' }); try{ const payload = jwt.verify(token, process.env.JWT_SECRET); req.userId = payload.id; req.role = payload.role; next(); }catch(e){ return res.status(401).json({ error:'Invalid token' }); } }

router.get('/', async (req,res)=>{
  const list = await Restaurant.find().sort({ createdAt:-1 });
  res.json(list);
});
router.get('/:id', async (req,res)=>{
  const r = await Restaurant.findById(req.params.id);
  if(!r) return res.status(404).json({ error:'Not found' });
  res.json(r);
});
router.post('/', authRequired, async (req,res)=>{
  if(req.role !== 'admin') return res.status(403).json({ error:'Admin only' });
  const r = await Restaurant.create(req.body);
  res.json(r);
});
router.patch('/:id', authRequired, async (req,res)=>{
  if(req.role !== 'admin') return res.status(403).json({ error:'Admin only' });
  const r = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new:true });
  res.json(r);
});
router.delete('/:id', authRequired, async (req,res)=>{
  if(req.role !== 'admin') return res.status(403).json({ error:'Admin only' });
  await Restaurant.findByIdAndDelete(req.params.id);
  res.json({ ok:true });
});

export default router;
