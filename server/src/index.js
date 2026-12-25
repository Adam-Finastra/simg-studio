import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
dotenv.config();
const app = express();
const port = process.env.PORT || 4000;
const dataDir = path.resolve('data');
const dataFile = path.join(dataDir, 'projects.json');
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '2mb' }));
async function readProjects(){ try{return JSON.parse(await readFile(dataFile,'utf8'));}catch{return [];} }
app.get('/api/health', (_req,res)=>res.json({ok:true,name:'SIMG Studio API',version:'1.0.0'}));
app.get('/api/projects', async (_req,res)=>res.json(await readProjects()));
app.post('/api/projects/metadata', async (req,res)=>{
  const {name,imageName,audioName,tracks,formatVersion=1}=req.body||{};
  if(!name||!imageName||!audioName)return res.status(400).json({error:'name, imageName and audioName are required'});
  const projects=await readProjects();
  const project={id:randomUUID(),name:String(name).slice(0,70),imageName:String(imageName).slice(0,200),audioName:String(audioName).slice(0,200),trackCount:Array.isArray(tracks)?tracks.length:0,formatVersion,createdAt:new Date().toISOString()};
  projects.unshift(project);await mkdir(dataDir,{recursive:true});await writeFile(dataFile,JSON.stringify(projects,null,2));
  res.status(201).json({saved:true,project});
});
app.listen(port,()=>console.log(`SIMG Studio API listening on http://localhost:${port}`));
