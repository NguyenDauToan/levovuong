import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  // Thêm các check kết nối DB/Redis/... nếu cần
  res.json({ status: 'ok', uptime: process.uptime(), now: new Date().toISOString() });
});

export default router;