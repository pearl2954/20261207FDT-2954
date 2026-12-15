/* Frostdragon Tyrant Operations Portal — responsive directory and local admin tools. */
(() => {
  'use strict';
  const host = document.querySelector('[data-deployment-app]');
  if (!host) return;
  const STORAGE_KEY = 'fdt2954.roster.localDraft.v6';
  const LOG_KEY = 'fdt2954.roster.localLog.v5';
  const alliances = ['AoA', 'BDE', 'LIL', 'IRS'];
  const allianceColors = { AoA:'#48bdeb', BDE:'#54c99a', LIL:'#e8b85d', IRS:'#b49af2', UNASSIGNED:'#9aaebb' };
  let data = null, activeTeam = 'ALL', activeAlliance = 'ALL', query = '', selectedPlayerKey = '';
  const $ = selector => host.querySelector(selector);
  const el = (tag, cls, value) => { const node = document.createElement(tag); if (cls) node.className = cls; if (value !== undefined) node.textContent = value; return node; };
  const allPlayers = () => data.teams.flatMap(team => team.players.map((player,index) => ({...player, teamId:team.id, index})));
  const total = () => data.teams.reduce((sum,team)=>sum+team.players.length,0);
  const normalize = value => String(value ?? '').trim().toLocaleLowerCase();
  const playerNameCollator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
  const sortPlayers = players => [...players].sort((a,b) => playerNameCollator.compare(a.name, b.name));
  const safeDate = value => { const date = new Date(value); return Number.isNaN(date.getTime()) ? 'NOT SET' : date.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).toUpperCase(); };
  const keyOf = (teamId, name, alliance='') => `${teamId}::${name}::${alliance}`;
  const currentPlayers = () => allPlayers().filter(p => (activeTeam==='ALL'||p.teamId===activeTeam) && (activeAlliance==='ALL'||p.alliance===activeAlliance) && (!query || `${p.name} ${p.alliance} ${p.teamId}`.toLocaleLowerCase().includes(query))).sort((a,b) => { const teamOrder=data.teams.findIndex(t=>t.id===a.teamId)-data.teams.findIndex(t=>t.id===b.teamId); return teamOrder || playerNameCollator.compare(a.name,b.name); });
  const allianceClass = name => alliances.includes(name) ? `alliance-${name}` : 'alliance-unknown';
  function saveLocal() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {} }
  function addLog(message) { try { const logs=JSON.parse(localStorage.getItem(LOG_KEY)||'[]'); logs.unshift({at:new Date().toISOString(),message}); localStorage.setItem(LOG_KEY,JSON.stringify(logs.slice(0,30))); } catch {} }
  function updateRevision(message) {
    const parts=String(data.revision||'4.0.0').split('.').map(Number); while(parts.length<3)parts.push(0); parts[2]=(parts[2]||0)+1;
    data.revision=parts.join('.'); data.lastUpdated=new Date().toISOString();
    data.changeLog=data.changeLog||[]; data.changeLog.unshift({date:data.lastUpdated.slice(0,10),version:data.revision,change:message});
    addLog(`v${data.revision} — ${message}`); saveLocal();
  }
  function renderStats() {
    const stats=$('[data-stats]'); stats.replaceChildren();
    const rows=[[String(total()),'PERSONNEL'],[String(data.teams.length).padStart(2,'0'),'DEPLOYMENT TEAMS'],[String(new Set(allPlayers().map(p=>p.alliance).filter(Boolean)).size).padStart(2,'0'),'ALLIANCES']];
    rows.forEach(([value,label])=>{const box=el('div','deployment-stat');box.append(el('strong','',value),el('span','',label));stats.append(box);});
    $('[data-roster-status]').textContent=`${data.status||'PROVISIONAL'} ROSTER`;
    $('[data-revision]').textContent=data.revision||'1.0.0';
    $('[data-updated]').textContent=safeDate(data.lastUpdated);
    $('[data-battle-date]').textContent=data.battleDate||'';
    $('[data-directory-count]').textContent=`${total()} PERSONNEL`;
  }
  function renderOverview() {
    const wrap=$('[data-team-overview]'); wrap.replaceChildren();
    data.teams.forEach((team,index)=>{
      const card=el('article',`team-overview-card team-overview-${index+1}`);
      const head=el('div','team-overview-top'); head.append(el('span','team-overview-index',`0${index+1}`),el('span','team-overview-state',team.role||'DEPLOYMENT UNIT'));
      const title=el('h4','',team.callsign); const count=el('strong','team-overview-count',String(team.players.length));
      const label=el('span','team-overview-label','PERSONNEL ASSIGNED');
      const link=el('button','team-overview-link','VIEW PERSONNEL →'); link.type='button'; link.addEventListener('click',()=>{activeTeam=team.id;query='';$('[data-search]').value='';setPressed('.deployment-tab','team',team.id);render();document.getElementById('deployment-personnel').scrollIntoView({behavior:'smooth',block:'start'});});
      card.append(head,title,count,label); if(team.message)card.append(el('p','team-overview-message',team.message)); card.append(link); wrap.append(card);
    });
    const summary=$('[data-alliance-overview]'); summary.replaceChildren();
    const counts=Object.fromEntries(alliances.map(a=>[a,0])); allPlayers().forEach(p=>{if(counts[p.alliance]!==undefined)counts[p.alliance]++;});
    alliances.forEach(name=>{
      const card=el('button','alliance-overview-card'); card.type='button'; card.style.setProperty('--alliance-color',allianceColors[name]);
      const top=el('span','alliance-overview-top');top.append(el('b','',name),el('strong','',String(counts[name])));
      const track=el('span','alliance-track');const fill=el('i','');fill.style.width=`${total()?counts[name]/total()*100:0}%`;track.append(fill);
      card.append(top,track,el('small','',`${total()?Math.round(counts[name]/total()*100):0}% OF TOTAL FORCE`));
      card.addEventListener('click',()=>{activeAlliance=name;activeTeam='ALL';setPressed('.alliance-filter','alliance',name);setPressed('.deployment-tab','team','ALL');render();document.getElementById('deployment-personnel').scrollIntoView({behavior:'smooth',block:'start'});}); summary.append(card);
    });
  }
  function renderAssignment(matches) {
    const panel=$('[data-my-assignment]'); panel.replaceChildren();
    if (!query || !matches.length) { panel.hidden=true; return; }
    panel.hidden=false;
    if(matches.length===1){
      const p=matches[0];const team=data.teams.find(t=>t.id===p.teamId);
      panel.append(el('span','assignment-kicker','YOUR DEPLOYMENT'),el('strong','assignment-name',p.name),el('span','assignment-team',`${p.teamId} // ${team.callsign}`),el('span',`alliance-badge ${allianceClass(p.alliance)}`,p.alliance||'UNASSIGNED'));
    } else {
      panel.append(el('span','assignment-kicker',`${matches.length} MATCHING PERSONNEL`),el('span','assignment-hint','Refine your search to identify one player.'));
    }
  }
  function renderTeams(matches) {
    const grid=$('[data-team-grid]'); grid.replaceChildren();
    const visibleTeams=data.teams.filter(t=>activeTeam==='ALL'||t.id===activeTeam);
    visibleTeams.forEach((team,index)=>{
      const filtered=matches.filter(p=>p.teamId===team.id);
      const details=el('details','deployment-team'); details.open=Boolean(query)||activeTeam===team.id||activeTeam==='ALL'&&index===0;
      const summary=el('summary','deployment-team-summary');
      const info=el('span','deployment-team-summary-info');info.append(el('b','',team.callsign),el('small','',`${team.id} // ${team.role||'PERSONNEL UNIT'}`));
      summary.append(info,el('span','deployment-count',`${filtered.length} / ${team.players.length}`),el('span','team-chevron','⌄')); details.append(summary); if(team.message)details.append(el('p','deployment-team-message',team.message));
      if(!filtered.length){details.append(el('p','deployment-empty','No personnel match this search.'));}
      else {
        const list=el('ol','deployment-list');
        sortPlayers(filtered).forEach((p,displayIndex)=>{
          const item=el('li','deployment-player'); item.tabIndex=0; item.setAttribute('role','button'); item.setAttribute('aria-label',`${p.name}, ${p.teamId}, ${p.alliance||'unassigned'}. Open personnel details.`);
          item.append(el('span','deployment-number',String(displayIndex+1).padStart(2,'0')));
          item.append(el('span','deployment-name',p.name));
          const badges=el('span','deployment-badges');
          if(p.role)badges.append(el('span','lead-badge',p.role));
          badges.append(el('span',`alliance-badge ${allianceClass(p.alliance)}`,p.alliance||'UNASSIGNED'));
          item.append(badges);
          const open=()=>showPlayer(p);item.addEventListener('click',open);item.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});list.append(item);
        }); details.append(list);
      }
      grid.append(details);
    });
  }
  function showPlayer(p) {
    const old=host.querySelector('.player-detail-pop');if(old)old.remove();
    const card=el('div','player-detail-pop');card.setAttribute('role','dialog');card.setAttribute('aria-label','Personnel details');
    const team=data.teams.find(t=>t.id===p.teamId);
    const top=el('div','player-detail-top');top.append(el('span','section-kicker','PERSONNEL RECORD'));const close=el('button','player-detail-close','×');close.type='button';close.setAttribute('aria-label','Close personnel details');close.addEventListener('click',()=>card.remove());top.append(close);
    card.append(top,el('h4','',p.name),el('p','',`${p.teamId} // ${team.callsign}`),el('span',`alliance-badge ${allianceClass(p.alliance)}`,p.alliance||'UNASSIGNED'));
    if(p.role)card.append(el('p','player-detail-role',`DESIGNATION: ${p.role}`));
    card.append(el('small','player-detail-note','Assignment record only · Attendance and battle position not specified.'));
    $('[data-team-grid]').prepend(card);card.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  function setPressed(selector,key,value){host.querySelectorAll(selector).forEach(button=>button.setAttribute('aria-pressed',String(button.dataset[key]===value)));}
  function render() {
    if(!data)return;
    const matches=currentPlayers();renderStats();renderAssignment(matches);renderTeams(matches);
    $('[data-result-label]').textContent=`Showing ${matches.length} of ${total()} roster entries`;
  }
  function buildFilters(){
    const tabs=$('[data-team-tabs]');tabs.replaceChildren();
    [['ALL','ALL TEAMS'],...data.teams.map(t=>[t.id,t.id])].forEach(([id,label])=>{const b=el('button','deployment-tab',label);b.type='button';b.dataset.team=id;b.setAttribute('aria-pressed',String(id==='ALL'));b.addEventListener('click',()=>{activeTeam=id;setPressed('.deployment-tab','team',id);render();});tabs.append(b);});
    const filters=$('[data-alliance-filters]');filters.replaceChildren();
    [['ALL','ALLIANCES'],...alliances.map(a=>[a,a])].forEach(([id,label])=>{const b=el('button','alliance-filter',label);b.type='button';b.dataset.alliance=id;b.setAttribute('aria-pressed',String(id==='ALL'));b.addEventListener('click',()=>{activeAlliance=id;setPressed('.alliance-filter','alliance',id);render();});filters.append(b);});
  }
  function copyRoster(){
    const teams=data.teams.filter(t=>activeTeam==='ALL'||t.id===activeTeam);
    const lines=[`${data.event.toUpperCase()} // STATE ${data.state} // ${data.battleDate}`,`REVISION ${data.revision||'1.0.0'} // ${data.status||'PROVISIONAL'}`];
    teams.forEach(team=>{const players=sortPlayers(team.players.filter(p=>(activeAlliance==='ALL'||p.alliance===activeAlliance)&&(!query||`${p.name} ${p.alliance}`.toLowerCase().includes(query))));lines.push('',`${team.id} — ${team.callsign} (${players.length})`);players.forEach((p,i)=>lines.push(`${String(i+1).padStart(2,'0')}. ${p.name} — ${p.alliance||'UNASSIGNED'}`));});
    const button=$('[data-copy]');const done=()=>{button.textContent='COPIED TO CLIPBOARD';setTimeout(()=>button.textContent='COPY DISCORD LIST',1800);};
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(lines.join('\n')).then(done).catch(()=>fallbackCopy(lines.join('\n'),button));else fallbackCopy(lines.join('\n'),button);
  }
  function fallbackCopy(text,button){const area=el('textarea');area.value=text;document.body.append(area);area.select();try{document.execCommand('copy');button.textContent='COPIED TO CLIPBOARD';}catch{button.textContent='COPY NOT AVAILABLE';}area.remove();setTimeout(()=>button.textContent='COPY DISCORD LIST',1800);}
  function renderAdminSelect(){const select=$('[data-admin-player]');const current=select.value;select.replaceChildren(new Option('Add a new player / choose existing',''));data.teams.forEach(team=>sortPlayers(team.players).forEach(p=>select.add(new Option(`${p.name} — ${team.id} — ${p.alliance}`,keyOf(team.id,p.name,p.alliance)))));if([...select.options].some(o=>o.value===current))select.value=current;}
  function loadAdminPlayer(){const value=$('[data-admin-player]').value;if(!value)return;const [teamId,name,alliance]=value.split('::');const p=data.teams.find(t=>t.id===teamId)?.players.find(x=>x.name===name&&x.alliance===alliance);if(!p)return;$('[data-admin-team]').value=teamId;$('[data-admin-name]').value=p.name;$('[data-admin-alliance]').value=p.alliance||'';$('[data-admin-role]').value=p.role||'';}
  function renderLog(){const list=$('[data-admin-log]');list.replaceChildren();let logs=[];try{logs=JSON.parse(localStorage.getItem(LOG_KEY)||'[]');}catch{}if(!logs.length){list.append(el('li','','No local changes yet.'));return;}logs.forEach(item=>list.append(el('li','',`${safeDate(item.at)} · ${item.message}`)));}
  function exportJSON(){const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='deployment-data.json';document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);}
  function savePlayer(){const teamId=$('[data-admin-team]').value,name=$('[data-admin-name]').value.trim(),alliance=$('[data-admin-alliance]').value,role=$('[data-admin-role]').value.trim();if(!name){alert('Enter the exact in-game player name.');return;}const existingKey=$('[data-admin-player]').value;let action='Added';
    if(existingKey){const [oldTeam,oldName,oldAlliance]=existingKey.split('::');const oldTeamObj=data.teams.find(t=>t.id===oldTeam);const idx=oldTeamObj.players.findIndex(p=>p.name===oldName&&p.alliance===oldAlliance);if(idx>=0){const [old]=oldTeamObj.players.splice(idx,1);const duplicate=data.teams.some(t=>t.players.some(p=>normalize(p.name)===normalize(name)&&normalize(p.alliance)===normalize(alliance))); if(duplicate){oldTeamObj.players.splice(idx,0,old);alert('A player with this name already exists.');return;}data.teams.find(t=>t.id===teamId).players.push({name,alliance,role});action='Updated';}}
    else {if(allPlayers().some(p=>normalize(p.name)===normalize(name)&&normalize(p.alliance)===normalize(alliance))){alert('This player and alliance already exist in the roster. Select the existing record to edit or move it.');return;}data.teams.find(t=>t.id===teamId).players.push({name,alliance,role});}
    updateRevision(`${action} ${name} (${teamId}, ${alliance||'Unassigned'}).`);renderAdminSelect();$('[data-admin-player]').value='';renderLog();renderOverview();render();
  }
  function deletePlayer(){const value=$('[data-admin-player]').value;if(!value){alert('Select an existing player first.');return;}const [teamId,name,alliance]=value.split('::');if(!confirm(`Delete ${name} (${alliance}) from ${teamId}?`))return;const team=data.teams.find(t=>t.id===teamId);team.players=team.players.filter(p=>!(p.name===name&&p.alliance===alliance));updateRevision(`Removed ${name} from ${teamId}.`);renderAdminSelect();clearAdminForm();renderLog();renderOverview();render();}
  function clearAdminForm(){$('[data-admin-player]').value='';$('[data-admin-name]').value='';$('[data-admin-alliance]').value='AoA';$('[data-admin-role]').value='';}
  function validateImported(candidate){if(!candidate||!Array.isArray(candidate.teams)||candidate.teams.length<1)throw new Error('JSON must contain at least one deployment team.');const seen=new Set();candidate.teams.forEach(team=>{if(!Array.isArray(team.players))throw new Error(`${team.id} has no players array.`);team.players.forEach(p=>{if(!p.name||typeof p.name!=='string')throw new Error('Every player needs a name.');const key=`${normalize(p.name)}::${normalize(p.alliance)}`;if(seen.has(key))throw new Error(`Duplicate player and alliance entry: ${p.name} (${p.alliance}).`);seen.add(key);if(!alliances.includes(p.alliance)&&p.alliance!=='')throw new Error(`Unsupported alliance for ${p.name}.`);});});return candidate;}
  async function init(){
    try{const response=await fetch('./deployment-data.json',{cache:'no-store'});if(!response.ok)throw new Error('Roster data could not be loaded.');data=await response.json();
      try{const draft=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(draft)data=validateImported(draft);}catch{}
      data=validateImported(data);buildFilters();renderAdminSelect();renderOverview();render();renderLog();
      $('[data-search]').addEventListener('input',event=>{query=normalize(event.target.value);render();});
      $('[data-copy]').addEventListener('click',copyRoster);$('[data-print]').addEventListener('click',()=>window.print());
      $('[data-reset-filters]').addEventListener('click',()=>{activeTeam='ALL';activeAlliance='ALL';query='';$('[data-search]').value='';setPressed('.deployment-tab','team','ALL');setPressed('.alliance-filter','alliance','ALL');render();});
      $('[data-admin-toggle]').addEventListener('click',()=>{const panel=$('[data-admin-panel]'),open=panel.hidden;panel.hidden=!open;$('[data-admin-toggle]').setAttribute('aria-expanded',String(open));$('[data-admin-toggle]').textContent=open?'CLOSE ADMIN TOOLS':'OPEN ADMIN TOOLS';if(open)renderLog();});
      $('[data-admin-player]').addEventListener('change',loadAdminPlayer);$('[data-admin-save]').addEventListener('click',savePlayer);$('[data-admin-delete]').addEventListener('click',deletePlayer);$('[data-admin-clear]').addEventListener('click',clearAdminForm);$('[data-export-json]').addEventListener('click',exportJSON);
      $('[data-import-json]').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{const candidate=validateImported(JSON.parse(await file.text()));data=candidate;updateRevision('Imported roster JSON.');buildFilters();renderAdminSelect();renderOverview();render();renderLog();alert('Roster imported into this browser draft. Export JSON to publish it.');}catch(error){alert(`Import failed: ${error.message}`);}event.target.value='';});
      $('[data-clear-local]').addEventListener('click',()=>{if(!confirm('Discard the local draft and reload the published GitHub roster?'))return;localStorage.removeItem(STORAGE_KEY);localStorage.removeItem(LOG_KEY);location.reload();});
    }catch(error){$('[data-team-grid]').append(el('p','deployment-empty',error.message));}
  }
  init();
})();
