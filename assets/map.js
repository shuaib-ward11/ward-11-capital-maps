
const WARDS=[9,10,11,12,13];
const GEOJSON_URL='https://gis.toronto.ca/arcgis/rest/services/cot_geospatial24/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson';
const money=v=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(v||0);
const compact=v=>new Intl.NumberFormat('en-CA',{notation:'compact',style:'currency',currency:'CAD',maximumFractionDigits:1}).format(v||0);
const number=v=>new Intl.NumberFormat('en-CA',{maximumFractionDigits:0}).format(v||0);
function wardNumber(props){
 const vals=[props.AREA_SHORT_CODE,props.AREA_NAME,props.AREA_DESC,props.WARD_NUM,props.WARD,props.NAME];
 for(const v of vals){const m=String(v??'').match(/\b(\d{1,2})\b/);if(m)return Number(m[1]);}
 return null;
}
function palette(v,max){if(!v)return '#f1eee9';const p=v/max;return p>.8?'#7f2704':p>.6?'#d94801':p>.4?'#f16913':p>.2?'#fd8d3c':'#fdd0a2'}
function getRows(config){
 if(config.metric==='historical') return WARD_SUMMARY.map(r=>({...r,value:r['Approved 2019–2024 ($)'],perCapita:r['Approved $ per Resident']}));
 if(config.metric==='future') return WARD_SUMMARY.map(r=>({...r,value:r['Future Planned 2025–2033 ($)'],perCapita:r['Future Planned $ per Resident']}));
 if(config.metric==='percapita') return WARD_SUMMARY.map(r=>({...r,value:r['Approved $ per Resident'],perCapita:r['Approved $ per Resident']}));
 if(config.metric==='community') return COMMUNITY_DATA.map(r=>({...r,value:r['Amount ($)'],perCapita:r['Amount $ per Resident'],'2021 Population':WARD_SUMMARY.find(s=>s['Ward Number']===r['Ward Number'])['2021 Population']}));
 return [];
}
function titleFor(config){return config.title}
function explanatory(config,row){
 if(config.metric==='historical') return `${money(row.value)} approved from 2019 to 2024, equal to ${money(row.perCapita)} per resident.`;
 if(config.metric==='future') return `${money(row.value)} planned for 2025 to 2033. These are approved future cash-flow plans, not completed spending.`;
 if(config.metric==='percapita') return `${money(row.value)} in historical approved capital funding per resident.`;
 return `${money(row.value)} historically assigned to parks, community and recreation facilities, libraries, child care, and cultural or heritage assets.`;
}
async function renderMap(config){
 const map=L.map('map',{scrollWheelZoom:false}).setView([43.69,-79.39],12);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
 const rows=getRows(config); const byWard=Object.fromEntries(rows.map(r=>[r['Ward Number'],r])); const max=Math.max(...rows.map(r=>r.value));
 let geo;
 try{geo=await fetch(GEOJSON_URL).then(r=>{if(!r.ok)throw Error(r.status);return r.json()})}catch(e){document.getElementById('map').innerHTML='<div style="padding:30px">Ward boundary data could not load. Confirm the page is online and the City of Toronto GIS service is available.</div>';return}
 const selected={type:'FeatureCollection',features:geo.features.filter(f=>WARDS.includes(wardNumber(f.properties)))};
 const layer=L.geoJSON(selected,{style:f=>{const w=wardNumber(f.properties),r=byWard[w];return{fillColor:palette(r?.value||0,max),weight:w===11?4:2,opacity:1,color:w===11?'#243746':'#fff',fillOpacity:.78}},onEachFeature:(f,l)=>{
   const w=wardNumber(f.properties),r=byWard[w]; if(!r)return;
   const future=TOP_FUTURE_PROJECTS[String(w)]||[];
   l.bindTooltip(`Ward ${w}: ${r.Ward}`,{sticky:true});
   l.bindPopup(`<div class="popup-title">Ward ${w}: ${r.Ward}</div><div class="popup-value">${config.metric==='percapita'?money(r.value):compact(r.value)}</div><div class="popup-row">Population: ${number(r['2021 Population'])}</div><div class="popup-row">${explanatory(config,r)}</div>${config.metric==='future'&&future.length?'<div class="source">Click the ward to see leading future projects in the side panel.</div>':''}`);
   l.on({click:()=>updatePanel(config,r),mouseover:e=>e.target.setStyle({weight:5}),mouseout:e=>layer.resetStyle(e.target)});
 }}).addTo(map);
 map.fitBounds(layer.getBounds(),{padding:[15,15]});
 const legend=L.control({position:'bottomright'});legend.onAdd=()=>{const d=L.DomUtil.create('div','legend');const grades=[0,.2,.4,.6,.8];d.innerHTML='<strong>'+config.legend+'</strong><br>'+grades.map((g,i)=>`<span><i style="background:${palette((g+.01)*max,max)}"></i>${i===4?'Highest':Math.round(g*100)+'–'+Math.round((g+.2)*100)+'% of max'}</span>`).join('<br>');return d};legend.addTo(map);
 updatePanel(config,byWard[11]);
}
function updatePanel(config,row){
 const el=document.getElementById('details'); if(!el)return;
 const future=TOP_FUTURE_PROJECTS[String(row['Ward Number'])]||[];
 let html=`<h2>Ward ${row['Ward Number']}: ${row.Ward}</h2><div class="kpi">${config.metric==='percapita'?money(row.value):compact(row.value)}</div><div class="subtle">${explanatory(config,row)}</div>`;
 if(config.metric==='historical') html+=`<div class="ward-card"><strong>Population</strong>${number(row['2021 Population'])}</div><div class="ward-card"><strong>Share of five-ward spending</strong>${(row['Spending Share (5 wards)']*100).toFixed(1)}%</div><div class="ward-card"><strong>Share of five-ward population</strong>${(row['Population Share (5 wards)']*100).toFixed(1)}%</div>`;
 if(config.metric==='percapita') html+=`<div class="ward-card"><strong>Historical total</strong>${money(row['Approved 2019–2024 ($)'])}</div><div class="ward-card"><strong>Population</strong>${number(row['2021 Population'])}</div>`;
 if(config.metric==='community') html+=`<div class="note">This definition combines parks, ravines, community and recreation facilities, libraries, child care, and cultural or heritage facilities.</div><div class="ward-card"><strong>Per resident</strong>${money(row.perCapita)}</div>`;
 if(config.metric==='future'){
   html+=`<div class="note">Future figures are planned cash flow, not proof that the money has already been spent or that every project will proceed unchanged.</div><h3>Largest planned projects</h3>`;
   html+=future.map(p=>`<div class="project"><div class="project-name">${p['Sub-Project']||p.Project}</div><div class="project-meta">${p['Asset Type']} · ${money(p['Planned 2025–2033 ($)'])} · ${p['Earliest Planned Year']||''}${p['Latest Planned Year']&&p['Latest Planned Year']!==p['Earliest Planned Year']?'–'+p['Latest Planned Year']:''}</div></div>`).join('');
 }
 el.innerHTML=html;
}
function dashboard(){
 const metric=document.getElementById('metric'); const category=document.getElementById('category');
 const mapNode=document.getElementById('map'); let mapInstance;
 function rowsForSelection(){
   if(metric.value==='category'){
    const horizon=document.getElementById('horizon').value;
    return HEATMAP_DATA.filter(r=>r['Funding Horizon'].startsWith(horizon)&&r.Dimension==='Asset Type'&&r.Category===category.value).map(r=>({...r,value:r['Amount ($)'],perCapita:r['Amount $ per Resident']}));
   }
   return getRows({metric:metric.value});
 }
 async function draw(){
   if(mapInstance){mapInstance.remove();mapNode.innerHTML=''}
   const rows=rowsForSelection(),byWard=Object.fromEntries(rows.map(r=>[r['Ward Number'],r])),max=Math.max(...rows.map(r=>r.value),1);
   mapInstance=L.map('map',{scrollWheelZoom:false}).setView([43.69,-79.39],12);
   L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors'}).addTo(mapInstance);
   const geo=await fetch(GEOJSON_URL).then(r=>r.json()); const selected={type:'FeatureCollection',features:geo.features.filter(f=>WARDS.includes(wardNumber(f.properties)))};
   const layer=L.geoJSON(selected,{style:f=>{const w=wardNumber(f.properties),r=byWard[w];return{fillColor:palette(r?.value||0,max),weight:w===11?4:2,color:w===11?'#243746':'#fff',fillOpacity:.78}},onEachFeature:(f,l)=>{const w=wardNumber(f.properties),r=byWard[w];if(!r)return;l.bindTooltip(`Ward ${w}: ${r.Ward}`,{sticky:true});l.on('click',()=>{document.getElementById('details').innerHTML=`<h2>Ward ${w}: ${r.Ward}</h2><div class="kpi">${compact(r.value)}</div><div class="subtle">${money(r.perCapita)} per resident</div><div class="ward-card"><strong>Selected view</strong>${metric.options[metric.selectedIndex].text}${metric.value==='category'?' · '+category.value:''}</div>`})}}).addTo(mapInstance);mapInstance.fitBounds(layer.getBounds());
 }
 const cats=[...new Set(HEATMAP_DATA.filter(r=>r.Dimension==='Asset Type').map(r=>r.Category))].sort();cats.forEach(c=>category.add(new Option(c,c)));category.value='Parks, Ravines & Natural Areas';
 metric.onchange=()=>{document.getElementById('categoryControls').style.display=metric.value==='category'?'flex':'none';draw()};category.onchange=draw;document.getElementById('horizon').onchange=draw;draw();
}
