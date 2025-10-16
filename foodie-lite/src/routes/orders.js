import express from 'express';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import Notification from '../models/Notification.js';
import jwt from 'jsonwebtoken';
const router = express.Router();

function authRequired(req, res, next){ const token = req.cookies?.token; if(!token) return res.status(401).json({ error:'Not authenticated' }); try{ const payload = jwt.verify(token, process.env.JWT_SECRET); req.userId = payload.id; req.role = payload.role; next(); }catch(e){ return res.status(401).json({ error:'Invalid token' }); } }

// Checkout: body { restaurantId, items:[{menuItem, qty}], address }
router.post('/checkout', authRequired, async (req,res)=>{
  const { restaurantId, items, address } = req.body;
  if(!restaurantId || !Array.isArray(items) || !items.length) return res.status(400).json({ error:'Empty cart' });
  const ids = items.map(i=>i.menuItem);
  const dbItems = await MenuItem.find({ _id: { $in: ids } });
  let subtotal = 0;
  const orderItems = items.map(i=>{
    const mi = dbItems.find(d=> d._id.equals(i.menuItem));
    const line = (mi?.price||0) * (i.qty||1);
    subtotal += line;
    return { menuItem: mi._id, name: mi.name, price: mi.price, qty: i.qty };
  });
  const deliveryFee = 30;
  const total = subtotal + deliveryFee;
  const order = await Order.create({
    customer: req.userId,
    restaurant: restaurantId,
    items: orderItems, subtotal, deliveryFee, total,
    status: 'pending', paid:false, address: address||''
  });
  res.json(order);
});

router.get('/me', authRequired, async (req,res)=>{
  const list = await Order.find({ customer: req.userId }).sort({ createdAt:-1 });
  res.json(list);
});

router.post('/:id/status', authRequired, async (req,res)=>{
  const { status } = req.body;
  const allowed = ['confirmed','preparing','out_for_delivery','delivered','cancelled'];
  if(!allowed.includes(status)) return res.status(400).json({ error:'Bad status' });
  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new:true });
  if(order){
    await Notification.create({ user: order.customer, type:'order_status', message:`Order ${order._id} is now ${status}` });
  }
  res.json(order);
});

export default router;
