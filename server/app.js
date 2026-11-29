import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import api from './routes/api.js';
const app=express();
// Render terminates HTTPS at its reverse proxy. Trust its single proxy hop so
// authentication rate limits use each visitor's address.
if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.use(helmet({contentSecurityPolicy:{directives:{
  styleSrc:["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  fontSrc:["'self'", 'https://fonts.gstatic.com', 'data:'],
}}}));
app.use(express.json({limit:'100kb'}));app.get('/api/health',(_req,res)=>res.json({status:'ok'}));app.use('/api',api);app.use('/api',(_req,res)=>res.status(404).json({message:'Endpoint not found.'}));const dist=fileURLToPath(new URL('../client/dist',import.meta.url));app.use(express.static(dist));app.get('*',(_req,res)=>res.sendFile(path.join(dist,'index.html')));app.use((err,_req,res,_next)=>{const status=err.code===11000?409:err.name==='ValidationError'?400:err.status||500;res.status(status).json({message:err.code===11000?'This email is already registered.':status===500?'Something went wrong. Please try again.':err.message});});export default app;
