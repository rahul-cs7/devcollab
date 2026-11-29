import {Router} from 'express';
import rateLimit from 'express-rate-limit';
import {auth} from '../middleware/auth.js';
import * as users from '../controllers/authController.js';
import * as projects from '../controllers/projectController.js';
const router=Router();
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const limiter=rateLimit({windowMs:15*60*1000,limit:30});
router.post('/auth/signup',limiter,wrap(users.signup));router.post('/auth/login',limiter,wrap(users.login));router.use(auth);router.get('/auth/me',wrap(users.me));router.patch('/auth/me',wrap(users.update));router.get('/projects',wrap(projects.list));router.post('/projects',wrap(projects.create));router.patch('/projects/:id',wrap(projects.projectAccess),wrap(projects.mutate));router.post('/assistant',rateLimit({windowMs:60000,limit:10}),wrap(projects.assistant));export default router;
