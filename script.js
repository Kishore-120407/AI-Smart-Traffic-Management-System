// JS logic same as before, fully functional ghost-mode
const lanes=[{},{},{},{}]; let currentGreenLane=null, emergencyActive=false, emergencyLane=null, emergencyTime=12, autoLoopTimer=null; let mode='auto'; const logEl=document.getElementById('log');
for(let i=0;i<4;i++){ lanes[i].countEl=document.getElementById('count'+i); lanes[i].signalEl=document.getElementById('signal'+i); lanes[i].barElem=document.getElementById('bar'+i); lanes[i].tileEl=document.getElementById('camTile'+i); lanes[i].count=0; lanes[i].green=false; lanes[i].emergency=false; lanes[i].greenEnd=0; lanes[i].vehicles=[];}
const distCtx=document.getElementById('distChart').getContext('2d'); const distChart=new Chart(distCtx,{type:'doughnut',data:{labels:['N','E','S','W'],datasets:[{data:[0,0,0,0],backgroundColor:['#C084FC','#60A5FA','#34D399','#FBBF24']}]}});

document.getElementById('modeSelect').addEventListener('change',e=>{mode=e.target.value; document.querySelector('.text-emerald-300').innerText='AI: Running • Mode: '+(mode==='auto'?'Automatic':'Manual'); mode==='auto'?startAutoLoop():stopAutoLoop();});
document.getElementById('simAmb').addEventListener('click',()=>{ triggerEmergency(Math.floor(Math.random()*4),'ambulance');});
document.getElementById('clearAmb').addEventListener('click',()=>clearEmergency());

function manualGreen(laneId,seconds){mode='manual'; document.getElementById('modeSelect').value='manual'; stopAutoLoop(); setGreen(laneId,seconds,true); log('Authority GREEN CAM'+(laneId+1)+' '+seconds+'s');}
function setGreen(laneId,seconds,manualOverride=false){lanes.forEach(l=>l.green=false); currentGreenLane=laneId; lanes[laneId].green=true; lanes[laneId].greenEnd=Date.now()+seconds*1000; updateSignals();}
function updateSignals(){for(let i=0;i<4;i++){const dot=lanes[i].signalEl; dot.className='signal-dot'; lanes[i].tileEl.style.borderColor='transparent'; lanes[i].tileEl.style.boxShadow=''; if(lanes[i].emergency){dot.style.background='#10b981';dot.classList.add('glow-green');lanes[i].tileEl.style.borderColor='#10b981'; lanes[i].tileEl.style.boxShadow='0 0 20px rgba(16,185,129,0.45)';} else if(lanes[i].green){dot.style.background='#10b981';dot.classList.add('glow-green');lanes[i].tileEl.style.borderColor='#10b981'; lanes[i].tileEl.style.boxShadow='0 0 20px rgba(16,185,129,0.35)';} else{dot.style.background='#ef4444';dot.classList.add('glow-red');}}}

function pickMajorityLane(){for(let i=0;i<4;i++) if(lanes[i].emergency) return i; let max=-1,idx=0; for(let i=0;i<4;i++){if(lanes[i].count>max){max=lanes[i].count; idx=i;}} return idx;}
function computeGreenTime(count){return Math.min(30,Math.ceil(6+count*0.5));}
function startAutoLoop(){if(autoLoopTimer) return; autoLoopTimer=setInterval(()=>{if(mode!=='auto'){stopAutoLoop();return;} const emergencyLane=lanes.findIndex(l=>l.emergency); if(emergencyLane!==-1){ setGreen(emergencyLane,emergencyTime); return;} if(currentGreenLane!==null && lanes[currentGreenLane].green){ const remaining=lanes[currentGreenLane].greenEnd-Date.now(); if(remaining>0) return;} const next=pickMajorityLane(); const seconds=computeGreenTime(lanes[next].count); setGreen(next,seconds); log('Auto GREEN CAM'+(next+1)+' '+seconds+'s');},900);}
function stopAutoLoop(){if(autoLoopTimer){clearInterval(autoLoopTimer); autoLoopTimer=null;}}

function triggerEmergency(laneId,vehicleType='ambulance'){lanes.forEach(l=>l.emergency=false);lanes[laneId].emergency=true;emergencyActive=true;emergencyLane=laneId;setGreen(laneId,emergencyTime);log('EMERGENCY CAM'+(laneId+1)+' '+vehicleType); setTimeout(()=>{lanes[laneId].emergency=false;emergencyActive=false;emergencyLane=null;log('Emergency cleared CAM'+(laneId+1));},emergencyTime*1000);}
function clearEmergency(){lanes.forEach(l=>l.emergency=false);emergencyActive=false;emergencyLane=null;log('Emergency cleared by operator');}

function simulateDetections(){for(let i=0;i<4;i++){const arrivals=Math.floor(Math.random()*3);for(let a=0;a<arrivals;a++){lanes[i].vehicles.push({id:'v'+Math.random().toString(36).slice(2,7),type:'car'});} if(lanes[i].green){const depart=Math.min(lanes[i].vehicles.length,2);lanes[i].vehicles.splice(0,depart);} lanes[i].count=lanes[i].vehicles.length;} updateAllUI();}
function updateAllUI(){for(let i=0;i<4;i++){lanes[i].countEl.innerText=lanes[i].count; lanes[i].barElem.style.width=lanes[i].green?Math.min(100,((computeGreenTime(lanes[i].count)-(lanes[i].greenEnd-Date.now())/1000)/computeGreenTime(lanes[i].count))*100)+'%':'0%';} distChart.data.datasets[0].data=lanes.map(l=>l.count||0); distChart.update(); updateSignals();}
function log(msg){ const t=new Date().toLocaleTimeString(); logEl.innerText=`[${t}] ${msg}`;}
setInterval(()=>{simulateDetections(); if(currentGreenLane!==null && Date.now()>lanes[currentGreenLane].greenEnd){ lanes[currentGreenLane].green=false; currentGreenLane=null; updateSignals();} if(mode==='auto' && !autoLoopTimer) startAutoLoop();},1000);

startAutoLoop(); updateAllUI();
