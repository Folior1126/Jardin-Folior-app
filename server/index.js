
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json({limit:'10mb'}));

const DATA_DIR = path.join(__dirname, 'data');
if(!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

app.get('/data/:user', (req,res)=>{
  const file = path.join(DATA_DIR, req.params.user+'.json');
  if(!fs.existsSync(file)) return res.status(404).json({});
  res.json(JSON.parse(fs.readFileSync(file,'utf-8')));
});

app.post('/data/:user', (req,res)=>{
  const file = path.join(DATA_DIR, req.params.user+'.json');
  fs.writeFileSync(file, JSON.stringify(req.body,null,2));
  res.json({ok:true});
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, ()=> console.log('API up on http://localhost:'+PORT));
