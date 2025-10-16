import express from 'express';
import Review from '../models/Review.js';
import Restaurant from '../models/Restaurant.js';
import jwt from 'jsonwebtoken';
const router = express.Router();

function authRequired(req, res, next){ const token = req.cookies?.token; if(!token) return res.status(401).json({ error:'Not authenticated' }); try{ const payload = jwt.verify(token, process.env.JWT_SECRET); req.userId = payload.id; req.role = payload.role; next(); }catch(e){ return res.status(401).json({ error:'Invalid token' }); } }

router.get('/by-restaurant/:rid', async (req,res)=>{
  const list = await Review.find({ restaurant: req.params.rid }).sort({ createdAt:-1 }).limit(50);
  res.json(list);
});

router.post('/', authRequired, async (req,res)=>{
  const { restaurant, rating, comment } = req.body;
  if(!restaurant || !rating) return res.status(400).json({ error:'Missing fields' });
  const r = await Review.create({ restaurant, rating, comment: comment||'', user: req.userId });
  const stats = await Review.aggregate([
    { $match: { restaurant: r.restaurant } },
    { $group: { _id: '$restaurant', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  const s = stats[0] || { avg:0, count:0 };
  await Restaurant.findByIdAndUpdate(restaurant, { ratingAvg: s.avg, ratingCount: s.count });
  res.json(r);
});

export default router;
