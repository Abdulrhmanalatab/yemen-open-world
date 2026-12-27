const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const root = __dirname;
const encoded = fs.readFileSync(path.join(root, 'bundle.b64'), 'utf8').trim();
const files = JSON.parse(zlib.gunzipSync(Buffer.from(encoded, 'base64')).toString('utf8'));
for (const [name, content] of Object.entries(files)) {
  const target = path.join(root, name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, 'utf8');
}
const mainPath = path.join(root, 'src/main.js');
let main = fs.readFileSync(mainPath, 'utf8');
const oldPlayer = `// Player character.
const player = new THREE.Group();
player.position.set(3, 0, 42); scene.add(player);
const playerBody = new THREE.Mesh(new THREE.CapsuleGeometry(.43, .85, 4, 8), material('#344d49'));
playerBody.position.y = 1.4; playerBody.castShadow = true; player.add(playerBody);
const playerHead = new THREE.Mesh(new THREE.SphereGeometry(.34, 12, 10), M.skin);
playerHead.position.y = 2.25; player.add(playerHead);
const playerHeadwear = new THREE.Mesh(new THREE.CylinderGeometry(.38, .4, .16, 12), M.white);
playerHeadwear.position.y = 2.02; player.add(playerHeadwear);
const legs = [];
for (const x of [-.2, .2]) {
  const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.15, .62, 3, 6), M.dark);
  leg.position.set(x, .45, 0); player.add(leg); legs.push(leg);
}

// Two villagers, one near the path and one patrolling the market.
function makeNPC(x, z, clothes) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.37, .8, 4, 8), material(clothes));
  body.position.y = 1.28; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), M.skin);
  head.position.y = 2.08; g.add(head);
  world.add(g); return g;
}
const villager = makeNPC(9, 13, '#8a6a43');
const shopkeeper = makeNPC(50, 8, '#53634b');
const farmerNPC = makeNPC(-18, 20, '#6b7350');`;
const newPlayer = `// Detailed Yemeni human characters with articulated limbs, layered clothing and facial features.
function makeHumanoid(clothes = '#344d49', skinTone = '#986747', headStyle = 0, bodyScale = 1) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: skinTone, roughness: .82 });
  const cloth = new THREE.MeshStandardMaterial({ color: clothes, roughness: .92 });
  const trim = new THREE.MeshStandardMaterial({ color: headStyle % 2 ? '#b58b4e' : '#d8c49b', roughness: .9 });
  const darkCloth = new THREE.MeshStandardMaterial({ color: '#282b2a', roughness: .95 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: '#eee8dc', roughness: .45 });
  const iris = new THREE.MeshStandardMaterial({ color: '#34251d', roughness: .35 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#3b3028', roughness: .95 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.34 * bodyScale, .66 * bodyScale, 6, 10), cloth);
  torso.position.y = 1.28 * bodyScale; torso.castShadow = true; g.add(torso);
  const tunic = new THREE.Mesh(new THREE.CylinderGeometry(.39 * bodyScale, .46 * bodyScale, 1.15 * bodyScale, 12), cloth);
  tunic.position.y = 1.05 * bodyScale; tunic.castShadow = true; g.add(tunic);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.16 * bodyScale, .035 * bodyScale, 6, 14), trim);
  collar.rotation.x = Math.PI / 2; collar.position.y = 1.73 * bodyScale; g.add(collar);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(.39 * bodyScale, .39 * bodyScale, .09 * bodyScale, 12), trim);
  belt.position.y = .83 * bodyScale; g.add(belt);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.275 * bodyScale, 20, 16), skin);
  head.scale.set(1, 1.12, .94); head.position.y = 2.03 * bodyScale; head.castShadow = true; g.add(head);
  // Ears, nose, eyes, brows and mouth make faces readable at normal gameplay distance.
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(.075 * bodyScale, 10, 8), skin);
    ear.position.set(side * .265 * bodyScale, 2.02 * bodyScale, 0); g.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.043 * bodyScale, 10, 8), eyeWhite);
    eye.position.set(side * .105 * bodyScale, 2.075 * bodyScale, .235 * bodyScale); g.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(.021 * bodyScale, 8, 6), iris);
    pupil.position.set(side * .105 * bodyScale, 2.075 * bodyScale, .272 * bodyScale); g.add(pupil);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(.105 * bodyScale, .025 * bodyScale, .035 * bodyScale), darkCloth);
    brow.position.set(side * .105 * bodyScale, 2.145 * bodyScale, .23 * bodyScale); brow.rotation.z = side * -.08; g.add(brow);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.055 * bodyScale, 10, 8), skin);
  nose.scale.set(.72, 1.35, .9); nose.position.set(0, 2.005 * bodyScale, .27 * bodyScale); g.add(nose);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(.095 * bodyScale, .018 * bodyScale, .018 * bodyScale), darkCloth);
  mouth.position.set(0, 1.925 * bodyScale, .245 * bodyScale); g.add(mouth);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.28 * bodyScale, 14, 10), darkCloth);
  hair.scale.set(1, .48, .98); hair.position.set(0, 2.22 * bodyScale, -.015 * bodyScale); g.add(hair);
  const wrap = new THREE.Mesh(new THREE.SphereGeometry(.31 * bodyScale, 16, 10), trim);
  wrap.scale.set(1.12, .38, 1.08); wrap.position.y = 2.25 * bodyScale; g.add(wrap);
  // Folded cloth strips across the head wrap.
  for (let i = -1; i <= 1; i++) {
    const fold = new THREE.Mesh(new THREE.BoxGeometry(.045 * bodyScale, .018 * bodyScale, .42 * bodyScale), darkCloth);
    fold.position.set(i * .105 * bodyScale, 2.34 * bodyScale, .015 * bodyScale); fold.rotation.x = -.12; g.add(fold);
  }
  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(.16 * bodyScale, 12, 10), cloth);
    shoulder.position.set(side * .39 * bodyScale, 1.55 * bodyScale, 0); g.add(shoulder);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.105 * bodyScale, .48 * bodyScale, 5, 8), cloth);
    arm.position.set(side * .43 * bodyScale, 1.23 * bodyScale, 0); arm.rotation.z = side * -.09; arm.castShadow = true; g.add(arm); arms.push(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.09 * bodyScale, 10, 8), skin);
    hand.position.set(side * .43 * bodyScale, .91 * bodyScale, .015 * bodyScale); g.add(hand);
    const leg = new THREE.Group(); leg.position.set(side * .19 * bodyScale, .62 * bodyScale, 0); g.add(leg);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(.13 * bodyScale, .42 * bodyScale, 5, 8), darkCloth);
    thigh.position.y = -.19 * bodyScale; leg.add(thigh);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(.24 * bodyScale, .12 * bodyScale, .34 * bodyScale), shoeMat);
    shoe.position.set(0, -.49 * bodyScale, .075 * bodyScale); leg.add(shoe);
    legs.push(leg);
  }
  // Traditional Yemeni jambiya sheath on the front of the belt.
  const sheath = new THREE.Mesh(new THREE.BoxGeometry(.13 * bodyScale, .27 * bodyScale, .075 * bodyScale), darkCloth);
  sheath.position.set(0, .72 * bodyScale, .42 * bodyScale); sheath.rotation.z = -.12; g.add(sheath);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.035 * bodyScale, .045 * bodyScale, .12 * bodyScale, 8), trim);
  handle.position.set(0, .9 * bodyScale, .43 * bodyScale); g.add(handle);
  g.userData.rig = { torso, head, arms, legs, baseScale: bodyScale, phase: Math.random() * Math.PI * 2 };
  return g;
}
function animateHumanoid(person, dt, moving = false, speed = 1) {
  const rig = person.userData.rig; if (!rig) return;
  rig.phase += dt * (moving ? 8 * speed : 1.5);
  const swing = moving ? Math.sin(rig.phase) * .48 : Math.sin(rig.phase) * .025;
  rig.legs[0].rotation.x = swing; rig.legs[1].rotation.x = -swing;
  rig.arms[0].rotation.x = -swing * .72; rig.arms[1].rotation.x = swing * .72;
  rig.torso.position.y = 1.28 * rig.baseScale + (moving ? Math.abs(Math.sin(rig.phase * 2)) * .025 : Math.sin(rig.phase) * .012) * rig.baseScale;
  rig.head.rotation.y = Math.sin(rig.phase * .35) * .07;
  rig.head.rotation.x = moving ? -.025 : Math.sin(rig.phase * .55) * .018;
  rig.torso.rotation.z = moving ? Math.sin(rig.phase) * .025 : Math.sin(rig.phase) * .008;
  rig.arms[0].rotation.z = -.06 + Math.sin(rig.phase * .42) * (moving ? .035 : .075);
  rig.arms[1].rotation.z = .06 + Math.cos(rig.phase * .38) * (moving ? .035 : .075);
}
// Player and townspeople use different faces, clothing palettes and body proportions.
const player = makeHumanoid('#354b48', '#9b6c4d', 0, 1.02);
player.position.set(3, 0, 42); scene.add(player);
const legs = player.userData.rig.legs;
const townspeople = [];
function makeNPC(x, z, clothes, skinTone = '#986747', style = 0, scale = 1) {
  const g = makeHumanoid(clothes, skinTone, style, scale);
  g.position.set(x, 0, z); world.add(g); return g;
}
const villager = makeNPC(9, 13, '#80603e', '#966344', 1, 1.0);
const shopkeeper = makeNPC(50, 8, '#52674e', '#b27d59', 2, 1.02);
const farmerNPC = makeNPC(-18, 20, '#6c7650', '#80553d', 0, 1.04);
const teaSellerNPC = makeNPC(47, 20, '#8a6345', '#a87552', 2, .98);
const craftsmanNPC = makeNPC(31, 12, '#53634b', '#80553d', 1, 1.03);
const guardNPC = makeNPC(-12, 34, '#4b5550', '#986747', 0, 1.06);
for (const person of [
  makeNPC(43, 13, '#a17a50', '#a36f4e', 1, .98),
  makeNPC(56, 16, '#354f5a', '#8a5d42', 2, 1.01),
  makeNPC(36, 7, '#78624b', '#b27d59', 0, .96),
  makeNPC(14, 29, '#52634a', '#986747', 1, 1.03),
  makeNPC(-5, 14, '#9a754f', '#744a36', 2, .99),
  makeNPC(-28, 25, '#6b5145', '#a87552', 0, 1.02),
  makeNPC(25, -7, '#475b59', '#9c684b', 1, .97),
  makeNPC(61, 4, '#96704b', '#8a5d42', 2, 1.0),
  makeNPC(-34, 18, '#5b654a', '#a36f4e', 0, .98),
  makeNPC(8, -12, '#455b62', '#986747', 1, 1.02)
]) townspeople.push(person);
townspeople.push(teaSellerNPC, craftsmanNPC, guardNPC);
for (let residentIndex = 0; residentIndex < townspeople.length; residentIndex++) {
  const person = townspeople[residentIndex];
  person.userData.roam = {
    home: person.position.clone(),
    routeSeed: residentIndex + 1,
    routeIndex: -1,
    route: null,
    target: null,
    wait: 1 + (residentIndex % 5) * .55,
    moving: false,
    phaseOffset: residentIndex * 1.7,
    role: residentIndex % 4 === 0 ? 'market' : residentIndex % 4 === 1 ? 'worker' : residentIndex % 4 === 2 ? 'neighbor' : 'guard'
  };
}
// Lightweight resident interaction: keyboard and touch-friendly dialogue prompt.
const residentTalk = document.createElement('section');
residentTalk.id = 'resident-talk-ui';
residentTalk.style.cssText = 'position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:80;display:none;width:min(420px,calc(100vw - 28px));padding:13px 15px;border:1px solid rgba(235,205,150,.55);border-radius:14px;background:rgba(25,27,24,.92);color:#fff4dc;font:14px/1.6 system-ui,sans-serif;box-shadow:0 8px 30px #0008;backdrop-filter:blur(8px);text-align:center;';
residentTalk.innerHTML = '<div id="resident-talk-name" style="font-weight:800;color:#e9c58a;margin-bottom:3px">أحد سكان القرية</div><div id="resident-talk-line">اقترب للتحدث</div><button id="resident-talk-button" type="button" style="margin-top:9px;border:0;border-radius:9px;padding:8px 18px;background:#c79b59;color:#21180e;font-weight:800">تحدث · G</button>';
document.body.appendChild(residentTalk);
const openShopButton = document.createElement('button');
openShopButton.id = 'open-village-shop';
openShopButton.type = 'button';
openShopButton.textContent = '🛒 تصفح المتجر';
openShopButton.style.cssText = 'display:none;margin:8px auto 0;border:1px solid #d9b879;border-radius:9px;padding:8px 16px;background:#455744;color:#fff4dc;font-weight:800;cursor:pointer;touch-action:manipulation;';
residentTalk.appendChild(openShopButton);
const villageShop = document.createElement('section');
villageShop.id = 'village-shop';
villageShop.style.cssText = 'display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:120;width:min(390px,calc(100vw - 28px));max-height: min(76vh,620px);overflow:auto;padding:16px;border:1px solid rgba(224,190,130,.65);border-radius:16px;background:rgba(27,30,26,.97);color:#fff1d5;font:14px/1.55 system-ui,sans-serif;box-shadow:0 14px 50px #000b;';
villageShop.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><strong style="font-size:17px;color:#e9c58a">متجر القرية</strong><button id="close-village-shop" type="button" style="border:0;border-radius:8px;padding:6px 10px;background:#51463a;color:#fff">إغلاق ✕</button></div><div style="margin:8px 0 12px;color:#e7d8bd">رصيدك: <b id="shop-balance" style="color:#f3d28e">★ 0</b></div><div id="shop-items" style="display:grid;gap:9px"></div><div style="margin-top:12px;padding-top:10px;border-top:1px solid #ffffff25"><strong style="color:#e9c58a">حقيبتك</strong><div id="shop-inventory" style="margin-top:5px;color:#e4ddce"></div></div><div id="shop-message" role="status" style="min-height:22px;margin-top:8px;color:#f3d28e"></div>';
document.body.appendChild(villageShop);
// Equipable oil lantern: visible on the character and emits a warm local light.
const lanternButton = document.createElement('button');
lanternButton.id = 'lantern-toggle-button';
lanternButton.type = 'button';
lanternButton.textContent = '🏮 تشغيل الفانوس';
lanternButton.style.cssText = 'display:none;position:fixed;right:14px;bottom:calc(104px + env(safe-area-inset-bottom));z-index:84;border:1px solid #d9b879;border-radius:11px;padding:10px 13px;background:#3d3930;color:#fff4dc;font-weight:800;box-shadow:0 5px 18px #0007;cursor:pointer;touch-action:manipulation;';
document.body.appendChild(lanternButton);
const lanternShell = new THREE.Mesh(new THREE.SphereGeometry(.12,10,8), new THREE.MeshStandardMaterial({color:'#9b6b35', emissive:'#ff9b35', emissiveIntensity:1.3, roughness:.5}));
lanternShell.position.set(.42,1.05,.28);
player.add(lanternShell);
const lanternLight = new THREE.PointLight(0xffb45c, 0, 8, 2);
lanternLight.position.set(.42,1.1,.3);
player.add(lanternLight);
let lanternOn = false;
function refreshLanternControl() {
  const owned = villageInventory.lantern > 0;
  lanternButton.style.display = owned ? 'block' : 'none';
  lanternButton.textContent = lanternOn ? '🏮 إطفاء الفانوس' : '🏮 تشغيل الفانوس';
  lanternShell.visible = owned && lanternOn;
  lanternLight.intensity = owned && lanternOn ? 2.1 : 0;
}
function toggleVillageLantern() {
  if (villageInventory.lantern < 1) return;
  lanternOn = !lanternOn;
  refreshLanternControl();
}
lanternButton.addEventListener('click', toggleVillageLantern);
refreshLanternControl();
// Small farm plot beside the village farmer; the farming kit now has a real use.
const farmPlot = new THREE.Group();
farmPlot.position.set(farmerNPC.position.x - 2.8, 0, farmerNPC.position.z + 2.2);
world.add(farmPlot);
const farmSoil = new THREE.Mesh(new THREE.BoxGeometry(3.2, .12, 2.2), new THREE.MeshStandardMaterial({ color:'#765238', roughness:1 }));
farmSoil.position.y = .08; farmPlot.add(farmSoil);
const farmRows = [];
function createFarmCrops() {
  while (farmRows.length) {
    const old = farmRows.pop();
    farmPlot.remove(old);
    old.traverse(node => { if (node.geometry) node.geometry.dispose(); });
  }
  for (let i = 0; i < 3; i++) {
    const crop = new THREE.Group();
    crop.position.set(-.9 + i * .9, .16, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.035,.055,.58,6), new THREE.MeshStandardMaterial({color:'#568044'}));
    stem.position.y = .3; crop.add(stem);
    for (let j = 0; j < 3; j++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(.13,7,5), new THREE.MeshStandardMaterial({color:'#71964b'}));
      leaf.scale.set(1.5,.45,.55); leaf.position.set((j-1)*.11,.34+j*.07,(j%2?-.1:.1)); crop.add(leaf);
    }
    farmPlot.add(crop); farmRows.push(crop);
  }
}
createFarmCrops();
let farmReady = true;
let farmRegrowTimer = 0;
const farmActionButton = document.createElement('button');
farmActionButton.id = 'farm-action-button';
farmActionButton.type = 'button';
farmActionButton.textContent = '🌱 حصاد المحصول';
farmActionButton.style.cssText = 'display:none;position:fixed;left:50%;bottom:calc(112px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:85;border:1px solid #d9b879;border-radius:12px;padding:11px 18px;background:#526b42;color:#fff8e8;font-weight:800;box-shadow:0 5px 18px #0007;cursor:pointer;touch-action:manipulation;';
document.body.appendChild(farmActionButton);
function harvestVillageCrop() {
  const message = document.getElementById('shop-message');
  if (!farmReady) { if (message) message.textContent = 'المحصول ينمو من جديد، عد بعد قليل.'; return; }
  if (villageInventory.farmingKit < 1) {
    if (message) message.textContent = 'تحتاج إلى شراء عدة زراعية من متجر القرية أولاً.';
    villageShop.style.display = 'block'; refreshVillageShop(); return;
  }
  villageInventory.farmingKit--;
  villageReward += 15;
  villageReputation += 5;
  farmReady = false;
  farmRegrowTimer = 35;
  farmRows.forEach(crop => { crop.visible = false; });
  saveVillageQuest(); refreshVillageQuestPanel();
  if (message) message.textContent = 'أحسنت! حصدت المحصول وحصلت على 15 نقطة و5 سمعة.';
  refreshVillageShop();
}
farmActionButton.addEventListener('click', harvestVillageCrop);
function updateFarmInteraction(dt) {
  const distance = Math.hypot(player.position.x - farmPlot.position.x, player.position.z - farmPlot.position.z);
  farmActionButton.style.display = distance < 4.5 ? 'block' : 'none';
  if (!farmReady) {
    farmRegrowTimer -= dt;
    if (farmRegrowTimer <= 0) {
      farmReady = true;
      farmRows.forEach(crop => { crop.visible = true; });
    }
  }
}
const villageShopItems = [
  { id:'waterskin', name:'قِربة ماء', description:'قِربة تقليدية لحمل الماء أثناء التجوال.', price:20, icon:'💧' },
  { id:'farmingKit', name:'عدة زراعية', description:'أدوات بسيطة تساعد أهل المزارع.', price:35, icon:'🌾' },
  { id:'lantern', name:'فانوس زيتي', description:'فانوس تراثي للرحلات بعد الغروب.', price:50, icon:'🏮' }
];
function refreshVillageShop() {
  const balance = document.getElementById('shop-balance');
  const inventory = document.getElementById('shop-inventory');
  const items = document.getElementById('shop-items');
  if (!balance || !inventory || !items) return;
  balance.textContent = '★ ' + villageReward;
  inventory.textContent = villageShopItems.map(item => item.name + ': ' + villageInventory[item.id]).join(' · ');
  items.innerHTML = villageShopItems.map(item => '<article style="padding:10px;border:1px solid #ffffff25;border-radius:11px;background:#ffffff08"><div style="display:flex;justify-content:space-between;gap:8px"><strong>'+item.icon+' '+item.name+'</strong><b style="color:#f3d28e">'+item.price+' ★</b></div><div style="font-size:12px;color:#d8cfbf;margin:4px 0 8px">'+item.description+'</div><button type="button" data-buy-item="'+item.id+'" style="width:100%;border:0;border-radius:8px;padding:8px;background:#c79b59;color:#21180e;font-weight:800;cursor:pointer;touch-action:manipulation">شراء</button></article>').join('');
}
function buyVillageItem(itemId) {
  const item = villageShopItems.find(entry => entry.id === itemId);
  const message = document.getElementById('shop-message');
  if (!item || !message) return;
  if (villageReward < item.price) {
    message.textContent = 'رصيدك غير كافٍ لشراء ' + item.name + '.';
    return;
  }
  villageReward -= item.price;
  villageInventory[item.id] = (villageInventory[item.id] || 0) + 1;
  saveVillageQuest();
  refreshVillageQuestPanel();
  refreshVillageShop();
  refreshLanternControl();
  message.textContent = 'تم شراء ' + item.name + ' وإضافته إلى حقيبتك.';
}
openShopButton.addEventListener('click', () => {
  refreshVillageShop();
  villageShop.style.display = 'block';
});
document.getElementById('close-village-shop').addEventListener('click', () => { villageShop.style.display = 'none'; });
document.getElementById('shop-items').addEventListener('click', event => {
  const button = event.target.closest('[data-buy-item]');
  if (button) buyVillageItem(button.getAttribute('data-buy-item'));
});
let nearbyResident = null;
let residentConversation = false;
const residentLines = {
  tea: ['مرحباً بك! لدينا شاي يمني ساخن، خذ قسطاً من الراحة.','الشاي العدني على أصوله، تفضل بالجلوس.'],
  craft: ['أعمل على صناعة الأدوات يدوياً؛ لكل قطعة حكاية.','هذه الحرفة ورثناها عن آبائنا، ونحافظ عليها.'],
  guard: ['أهلاً بك. حافظ على سلامتك وأخبرني إن رأيت أمراً مريباً.','الطريق إلى المرتفعات يحتاج إلى انتباه.'],
  farmer: ['الأرض تعطي من يعتني بها؛ هذا موسم الزراعة.','نزرع ونحصد، والحمد لله على خير هذه الأرض.'],
  shop: ['مرحباً، ابحث عن حاجتك وسأساعدك.','أهلاً بك في السوق، ماذا تحتاج؟'],
  villager: ['حيّاك الله في قريتنا، نورت المكان.','مرحباً بالضيف، هل هذه زيارتك الأولى؟'],
  resident: ['مرحباً بك في قريتنا اليمنية.','حيّاك الله، أتمنى لك يوماً طيباً.']
};
function getResidentKind(person) {
  if (person === teaSellerNPC) return 'tea';
  if (person === craftsmanNPC) return 'craft';
  if (person === guardNPC) return 'guard';
  if (person === farmerNPC) return 'farmer';
  if (person === shopkeeper) return 'shop';
  if (person === villager) return 'villager';
  return 'resident';
}
// Persistent village quest progress and a compact objective tracker.
const VILLAGE_QUEST_KEY = 'yemen-open-world-village-quest-v1';
let villageQuestState = 0;
let villageReward = 0;
let villageReputation = 0;
let villageInventory = { waterskin: 0, farmingKit: 0, lantern: 0 };
try {
  const savedQuest = JSON.parse(localStorage.getItem(VILLAGE_QUEST_KEY) || '{}');
  villageQuestState = Math.max(0, Math.min(4, Number(savedQuest.state) || 0));
  villageReward = Math.max(0, Number(savedQuest.reward) || 0);
  villageReputation = Math.max(0, Number(savedQuest.reputation) || 0);
  if (savedQuest.inventory && typeof savedQuest.inventory === 'object') {
    villageInventory.waterskin = Math.max(0, Number(savedQuest.inventory.waterskin) || 0);
    villageInventory.farmingKit = Math.max(0, Number(savedQuest.inventory.farmingKit) || 0);
    villageInventory.lantern = Math.max(0, Number(savedQuest.inventory.lantern) || 0);
  }
} catch (_) { villageQuestState = 0; villageReward = 0; villageReputation = 0; }
function saveVillageQuest() {
  try { localStorage.setItem(VILLAGE_QUEST_KEY, JSON.stringify({ state: villageQuestState, reward: villageReward, reputation: villageReputation, inventory: villageInventory })); } catch (_) {}
}
function getVillageRank() {
  if (villageReputation >= 100) return 'وجه من وجهاء القرية';
  if (villageReputation >= 50) return 'مساعد موثوق';
  if (villageReputation >= 20) return 'معروف بين الأهالي';
  return 'زائر القرية';
}
const questPanel = document.createElement('aside');
questPanel.id = 'village-quest-panel';
questPanel.style.cssText = 'position:fixed;top:calc(14px + env(safe-area-inset-top));right:14px;z-index:70;width:min(270px,calc(100vw - 28px));padding:12px 14px;border:1px solid rgba(224,190,130,.5);border-radius:13px;background:rgba(24,27,24,.86);color:#fff1d5;font:13px/1.55 system-ui,sans-serif;box-shadow:0 6px 24px #0006;backdrop-filter:blur(8px);pointer-events:none;';
questPanel.innerHTML = '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><strong style="color:#e9c58a">سجل مهام القرية</strong><span id="village-quest-reward" style="color:#f3d28e;font-weight:800">★ '+villageReward+'</span></div><div id="village-quest-title" style="font-weight:700;margin-top:5px">سلسلة مهام القرية</div><div id="village-quest-objective" style="color:#e4ddce;margin-top:2px">تحدث مع أهل القرية لاكتشاف المهام.</div><div style="height:5px;background:#ffffff25;border-radius:8px;margin-top:9px;overflow:hidden"><div id="village-quest-progress" style="height:100%;width:'+(villageQuestState*25)+'%;background:#d7aa63;border-radius:8px"></div></div><div style="display:flex;justify-content:space-between;gap:8px;margin-top:8px;padding-top:7px;border-top:1px solid #ffffff20;font-size:12px"><span style="color:#d9c6a4">السمعة: <b id="village-reputation">'+villageReputation+'</b></span><span id="village-rank" style="color:#e9c58a">'+getVillageRank()+'</span></div>';
document.body.appendChild(questPanel);
function refreshVillageQuestPanel() {
  const title = document.getElementById('village-quest-title');
  const objective = document.getElementById('village-quest-objective');
  const progress = document.getElementById('village-quest-progress');
  const reward = document.getElementById('village-quest-reward');
  const reputation = document.getElementById('village-reputation');
  const rank = document.getElementById('village-rank');
  if (!title || !objective || !progress || !reward) return;
  const questSteps = [
    ['رسالة إلى الحرفي', 'ابدأ المهمة بالتحدث مع بائع الشاي.'],
    ['رسالة إلى الحرفي · قيد التنفيذ', 'الهدف: اعثر على الحرفي وأخبره بوصول أدوات السوق.'],
    ['حراسة السوق', 'تحدث مع حارس القرية ليكلفك بتفقد السوق.'],
    ['حراسة السوق · قيد التنفيذ', 'الهدف: اذهب إلى صاحب المتجر وأبلغه أن الطريق آمن.'],
    ['حراسة السوق · مكتملة', 'أكملت المهمتين وأصبحت من مساعدي القرية.']
  ];
  title.textContent = questSteps[villageQuestState][0];
  objective.textContent = questSteps[villageQuestState][1];
  progress.style.width = (villageQuestState * 25) + '%';
  reward.textContent = '★ ' + villageReward;
  if (reputation) reputation.textContent = villageReputation;
  if (rank) rank.textContent = getVillageRank();
}
refreshVillageQuestPanel();
function talkToNearestResident() {
  if (!nearbyResident) return;
  const kind = getResidentKind(nearbyResident);
  const lines = residentLines[kind] || residentLines.resident;
  let line = lines[Math.floor(Math.random() * lines.length)];
  if (kind === 'tea' && villageQuestState === 0) {
    villageQuestState = 1;
    saveVillageQuest(); refreshVillageQuestPanel();
    line = 'لدي رسالة مهمة للحرفي. اذهب إليه في ورشته وأخبره أن أدوات السوق وصلت.';
  } else if (kind === 'craft' && villageQuestState === 1) {
    villageQuestState = 2;
    villageReward += 50;
    villageReputation += 25;
    saveVillageQuest(); refreshVillageQuestPanel();
    line = 'وصلتني الرسالة، أحسنت! حصلت على 50 نقطة شرف. تحدث مع حارس القرية لمساعدته في تفقد السوق.';
  } else if (kind === 'guard' && villageQuestState === 2) {
    villageQuestState = 3;
    saveVillageQuest(); refreshVillageQuestPanel();
    line = 'أحسنت في إيصال الرسالة. تفقد السوق وأبلغ صاحب المتجر أن الطريق آمن.';
  } else if (kind === 'shop' && villageQuestState === 3) {
    villageQuestState = 4;
    villageReward += 75;
    villageReputation += 35;
    saveVillageQuest(); refreshVillageQuestPanel();
    line = 'وصلني خبر الحارس، شكراً لمساعدتك! حصلت على 75 نقطة شرف إضافية.';
  } else if (kind === 'tea' && villageQuestState === 1) {
    line = 'هل أوصلت رسالتي إلى الحرفي؟ ستجده في ورشته داخل القرية.';
  } else if (kind === 'craft' && villageQuestState === 2) {
    line = 'شكراً مرة أخرى على إيصال الرسالة. تحدث مع حارس القرية لبدء المهمة التالية.';
  } else if (kind === 'guard' && villageQuestState === 3) {
    line = 'تفقد السوق وأبلغ صاحب المتجر أن الطريق آمن.';
  } else if (kind === 'shop' && villageQuestState === 4) {
    line = 'شكراً على مساعدتك. أنت صديق موثوق لأهل القرية.';
  }
  openShopButton.style.display = kind === 'shop' ? 'block' : 'none';
  document.getElementById('resident-talk-name').textContent = ({tea:'بائع الشاي',craft:'الحرفي',guard:'حارس القرية',farmer:'المزارع',shop:'صاحب المتجر',villager:'أحد أهل القرية',resident:'أحد سكان القرية'})[kind];
  document.getElementById('resident-talk-line').textContent = line;
  residentConversation = true;
  document.getElementById('resident-talk-button').textContent = 'إنهاء الحديث · G';
}
document.getElementById('resident-talk-button').addEventListener('click', () => {
  if (residentConversation) {
    residentConversation = false;
    openShopButton.style.display = 'none';
    document.getElementById('resident-talk-button').textContent = 'تحدث · G';
    document.getElementById('resident-talk-line').textContent = 'يمكنك التحدث مجدداً ما دمت قريباً.';
  } else talkToNearestResident();
});
window.addEventListener('keydown', event => {
  if (event.code === 'KeyF' && !event.repeat && Math.hypot(player.position.x - farmPlot.position.x, player.position.z - farmPlot.position.z) < 4.5) harvestVillageCrop();
  if (event.code === 'KeyL' && !event.repeat) toggleVillageLantern();
  if (event.code === 'KeyG' && !event.repeat) {
    if (residentConversation) {
      residentConversation = false;
      document.getElementById('resident-talk-button').textContent = 'تحدث · G';
      document.getElementById('resident-talk-line').textContent = 'اقترب للتحدث';
    } else talkToNearestResident();
  }
});
function updateResidentInteraction() {
  let nearest = null, nearestDistance = 4.2;
  for (const person of [villager, shopkeeper, farmerNPC, ...townspeople]) {
    const distance = Math.hypot(player.position.x - person.position.x, player.position.z - person.position.z);
    if (distance < nearestDistance) { nearest = person; nearestDistance = distance; }
  }
  nearbyResident = nearest;
  if (!nearest) {
    residentTalk.style.display = 'none';
    residentConversation = false;
    return;
  }
  residentTalk.style.display = 'block';
  if (!residentConversation) {
    document.getElementById('resident-talk-name').textContent = 'سكان القرية';
    document.getElementById('resident-talk-line').textContent = 'اضغط G أو الزر للتحدث مع ' + ({tea:'بائع الشاي',craft:'الحرفي',guard:'الحارس',farmer:'المزارع',shop:'صاحب المتجر',villager:'أحد السكان'})[getResidentKind(nearest)];
  }
}
function updateTownsperson(person, dt) {
  const roam = person.userData.roam;
  const step = Math.max(0, Math.min(dt || 0, .08));
  const px = player.position.x - person.position.x;
  const pz = player.position.z - person.position.z;
  const playerDistance = Math.hypot(px, pz);
  if (playerDistance < 5.5) {
    roam.moving = false;
    person.rotation.y = Math.atan2(px, pz);
    animateHumanoid(person, step, false, .72);
    const rig = person.userData.rig;
    if (rig) {
      const gesture = Math.sin(performance.now() * .002 + roam.phaseOffset);
      rig.arms[0].rotation.z = -.2 + gesture * .12;
      rig.arms[1].rotation.z = .2 - gesture * .12;
      rig.head.rotation.y = Math.sin(performance.now() * .0013 + roam.phaseOffset) * .12;
    }
    return;
  }
  if (!roam.route || !roam.route.length) {
    const radius = 2.2 + (roam.routeSeed % 4) * .55;
    roam.route = [0, 1, 2, 3].map(n => {
      const angle = (n / 4) * Math.PI * 2 + roam.routeSeed * .73;
      return { x: roam.home.x + Math.sin(angle) * radius, z: roam.home.z + Math.cos(angle) * radius };
    });
  }
  if (roam.wait > 0) {
    roam.wait -= step;
    roam.moving = false;
    animateHumanoid(person, step, false, .72);
    return;
  }
  if (!roam.target) {
    roam.routeIndex = (roam.routeIndex + 1) % roam.route.length;
    roam.target = roam.route[roam.routeIndex];
    roam.moving = true;
  }
  const dx = roam.target.x - person.position.x;
  const dz = roam.target.z - person.position.z;
  const distance = Math.hypot(dx, dz);
  if (distance < .42) {
    roam.target = null;
    roam.wait = 1.8 + ((roam.routeSeed + roam.routeIndex) % 4) * .85;
    roam.moving = false;
  } else {
    const speed = .42 + (roam.routeSeed % 3) * .07;
    const move = Math.min(distance, speed * step);
    person.position.x += dx / distance * move;
    person.position.z += dz / distance * move;
    person.rotation.y = Math.atan2(dx, dz);
    roam.moving = true;
  }
  animateHumanoid(person, step, roam.moving, .72);
}
`;
if (!main.includes(oldPlayer)) throw new Error('Player/NPC source anchor not found; refusing unsafe patch');
main = main.replace(oldPlayer, newPlayer);
main = main.replace(
  "    updateNPCs(dt); updateTraffic(dt); updatePolice(dt);",
  `    animateHumanoid(player, dt, !inCar && (Math.abs(joy.x) + Math.abs(joy.y) > .08 || keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD || keys.ArrowUp || keys.ArrowDown || keys.ArrowLeft || keys.ArrowRight), running || keys.ShiftLeft ? 1.35 : 1);
    for (const person of townspeople) updateTownsperson(person, dt);
    updateResidentInteraction();
    updateFarmInteraction(dt);
    updateHydration(dt);
    updateNPCs(dt); updateTraffic(dt); updatePolice(dt);`
);
main = main.replace(
  "    villager.children[0].position.y = 1.28 + Math.abs(Math.sin(villagerWalkClock)) * .045;",
  "    animateHumanoid(villager, dt, true, 1.05);"
);
main = main.replace(
  "    farmerNPC.children[0].position.y = 1.28 + Math.abs(Math.sin(farmerWalkClock)) * .035;",
  "    animateHumanoid(farmerNPC, dt, true, .85);"
);
main += String.raw`// Hydration system: the shop's waterskin is a usable survival item.
const HYDRATION_KEY = 'yemen-open-world-hydration-v1';
let playerHydration = 100;
try { const savedHydration = Number(localStorage.getItem(HYDRATION_KEY)); if (Number.isFinite(savedHydration) && savedHydration >= 0 && savedHydration <= 100) playerHydration = savedHydration; } catch (_) {}
const hydrationPanel = document.createElement('aside');
hydrationPanel.id = 'player-hydration-panel';
hydrationPanel.style.cssText = 'position:fixed;left:14px;top:calc(14px + env(safe-area-inset-top));z-index:72;width:min(174px,43vw);padding:9px 11px;border:1px solid rgba(224,190,130,.45);border-radius:12px;background:rgba(24,27,24,.86);color:#fff1d5;font:12px/1.5 system-ui,sans-serif;box-shadow:0 6px 20px #0005;backdrop-filter:blur(8px);pointer-events:none;';
hydrationPanel.innerHTML = '<div style="display:flex;justify-content:space-between;gap:6px"><strong style="color:#e9c58a">💧 الترطيب</strong><b id="hydration-value">100%</b></div><div style="height:6px;background:#ffffff25;border-radius:8px;margin-top:6px;overflow:hidden"><div id="hydration-fill" style="height:100%;width:100%;background:#64b8c4;border-radius:8px;transition:width .2s"></div></div><div id="hydration-hint" style="margin-top:4px;color:#d9cbb2">حافظ على شرب الماء</div>';
document.body.appendChild(hydrationPanel);
const drinkWaterButton = document.createElement('button');
drinkWaterButton.id = 'drink-water-button';
drinkWaterButton.type = 'button';
drinkWaterButton.textContent = '💧 اشرب من القِربة';
drinkWaterButton.style.cssText = 'display:none;position:fixed;right:14px;bottom:calc(158px + env(safe-area-inset-bottom));z-index:86;border:1px solid #9bd5dc;border-radius:11px;padding:10px 13px;background:#31545a;color:#f0ffff;font-weight:800;box-shadow:0 5px 18px #0007;cursor:pointer;touch-action:manipulation;';
document.body.appendChild(drinkWaterButton);
function refreshHydrationUI() {
  const value = document.getElementById('hydration-value');
  const fill = document.getElementById('hydration-fill');
  const hint = document.getElementById('hydration-hint');
  if (value) value.textContent = Math.ceil(playerHydration) + '%';
  if (fill) { fill.style.width = playerHydration + '%'; fill.style.background = playerHydration < 25 ? '#d47b59' : playerHydration < 55 ? '#d6ad61' : '#64b8c4'; }
  if (hint) hint.textContent = playerHydration < 15 ? 'أنت بحاجة إلى الماء!' : playerHydration < 40 ? 'مستوى الماء منخفض' : 'حافظ على شرب الماء';
  drinkWaterButton.style.display = villageInventory.waterskin > 0 ? 'block' : 'none';
  drinkWaterButton.textContent = '💧 اشرب من القِربة (' + villageInventory.waterskin + ')';
}
function drinkFromWaterskin() {
  if (villageInventory.waterskin < 1) return;
  if (playerHydration >= 100) {
    const hint = document.getElementById('hydration-hint');
    if (hint) hint.textContent = 'لست بحاجة إلى الماء الآن.';
    return;
  }
  villageInventory.waterskin--;
  playerHydration = Math.min(100, playerHydration + 45);
  try { localStorage.setItem(HYDRATION_KEY, String(playerHydration)); } catch (_) {}
  saveVillageQuest();
  refreshVillageShop();
  refreshHydrationUI();
}
drinkWaterButton.addEventListener('click', drinkFromWaterskin);
function updateHydration(dt) {
  playerHydration = Math.max(0, playerHydration - dt * .012);
  try { localStorage.setItem(HYDRATION_KEY, String(playerHydration)); } catch (_) {}
  refreshHydrationUI();
  updateDayNight(dt);
  updateYemenWeather(dt);
}
refreshHydrationUI();
`;

main += String.raw`
// Dynamic Yemeni day/night cycle. The cycle persists between visits.
const DAY_CYCLE_KEY = 'yemen-open-world-day-phase-v1';
let dayPhase = .34;
try {
  const storedPhase = Number(localStorage.getItem(DAY_CYCLE_KEY));
  if (Number.isFinite(storedPhase) && storedPhase >= 0 && storedPhase < 1) dayPhase = storedPhase;
} catch (_) {}
const dayNightLights = [];
scene.traverse(object => {
  if (object.isDirectionalLight || object.isHemisphereLight || object.isAmbientLight) {
    dayNightLights.push({ light: object, intensity: object.intensity, color: object.color ? object.color.clone() : null, groundColor: object.groundColor ? object.groundColor.clone() : null });
  }
});
const daySky = new THREE.Color('#80b7d5');
const nightSky = new THREE.Color('#101b32');
const dawnSky = new THREE.Color('#d98c65');
const dayFog = new THREE.Color('#a9c6cf');
const nightFog = new THREE.Color('#182438');
const dayNightClock = document.createElement('aside');
dayNightClock.id = 'day-night-clock';
dayNightClock.style.cssText = 'position:fixed;left:14px;top:calc(91px + env(safe-area-inset-top));z-index:71;padding:7px 10px;border:1px solid rgba(224,190,130,.35);border-radius:10px;background:rgba(24,27,24,.78);color:#fff1d5;font:12px/1.4 system-ui,sans-serif;box-shadow:0 4px 14px #0005;pointer-events:none;backdrop-filter:blur(6px);';
dayNightClock.textContent = '☀️ النهار';
document.body.appendChild(dayNightClock);
const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(3.2, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffdf9a }));
sunOrb.name = 'yemen-world-sun';
scene.add(sunOrb);
const moonOrb = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xe1e8f5 }));
moonOrb.name = 'yemen-world-moon';
scene.add(moonOrb);
const dayNightColor = new THREE.Color();
let dayNightElapsed = 0;
function updateDayNight(dt) {
  dayNightElapsed += Math.max(0, Math.min(dt || 0, .1));
  dayPhase = (dayPhase + Math.max(0, dt || 0) / 720) % 1;
  const hour = dayPhase * 24;
  const sunHeight = Math.sin((hour - 6) / 12 * Math.PI);
  const daylight = THREE.MathUtils.clamp((sunHeight + .12) / .72, 0, 1);
  const twilight = Math.max(0, 1 - Math.abs(hour - 6) / 2.2, 1 - Math.abs(hour - 18) / 2.2);
  const warm = THREE.MathUtils.clamp(twilight, 0, 1);
  dayNightColor.copy(nightSky).lerp(daySky, daylight).lerp(dawnSky, warm * .58);
  if (scene.background && scene.background.isColor) scene.background.copy(dayNightColor);
  else scene.background = dayNightColor.clone();
  if (scene.fog && scene.fog.color) {
    scene.fog.color.copy(nightFog).lerp(dayFog, daylight).lerp(dawnSky, warm * .16);
  }
  for (const entry of dayNightLights) {
    const light = entry.light;
    if (light.isDirectionalLight) {
      light.intensity = entry.intensity * (.16 + daylight * .95);
      light.color.copy(new THREE.Color('#8297c7').lerp(new THREE.Color('#fff0d2'), daylight).lerp(new THREE.Color('#ed9a68'), warm * .45));
      light.position.set(player.position.x - 35, 35 + daylight * 25, player.position.z - 24);
    } else if (light.isHemisphereLight) {
      light.intensity = entry.intensity * (.28 + daylight * .9);
      light.color.copy(new THREE.Color('#536b9a').lerp(new THREE.Color('#c5e2f0'), daylight));
      if (light.groundColor) light.groundColor.copy(new THREE.Color('#172034').lerp(new THREE.Color('#76634d'), daylight));
    } else if (light.isAmbientLight) {
      light.intensity = entry.intensity * (.22 + daylight * .82);
      light.color.copy(new THREE.Color('#65749d').lerp(new THREE.Color('#fff0dc'), daylight));
    }
  }
  const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
  const orbit = 95;
  sunOrb.position.set(player.position.x + Math.cos(angle) * orbit, Math.max(-15, Math.sin(angle) * 72), player.position.z - 48);
  moonOrb.position.set(player.position.x + Math.cos(angle + Math.PI) * orbit, Math.max(-12, Math.sin(angle + Math.PI) * 65), player.position.z - 48);
  sunOrb.visible = daylight > .08;
  moonOrb.visible = daylight < .72;
  if (typeof lanternLight !== 'undefined' && lanternLight) {
    lanternLight.intensity = lanternOn && villageInventory.lantern > 0 ? 2.1 + (1 - daylight) * 2.7 : 0;
    lanternLight.distance = 8 + (1 - daylight) * 5;
  }
  if (typeof lanternShell !== 'undefined' && lanternShell) lanternShell.visible = villageInventory.lantern > 0 && lanternOn;
  const hourLabel = Math.floor(hour).toString().padStart(2, '0') + ':' + Math.floor((hour % 1) * 60).toString().padStart(2, '0');
  const period = hour >= 5.5 && hour < 7 ? '🌅 الشروق' : hour >= 7 && hour < 17.5 ? '☀️ النهار' : hour >= 17.5 && hour < 19 ? '🌇 الغروب' : '🌙 الليل';
  dayNightClock.textContent = period + ' · ' + hourLabel;
  if (dayNightElapsed > 8) {
    dayNightElapsed = 0;
    try { localStorage.setItem(DAY_CYCLE_KEY, String(dayPhase)); } catch (_) {}
  }
}
// First day/night update runs from the animation loop after all scene lights initialize.
`;
main += String.raw`
// Lightweight procedural weather for a Yemeni village: clear, clouds, wind, dust and rain.
const WEATHER_KEY = 'yemen-open-world-weather-v1';
const yemenWeatherTypes = [
  { id:'clear', label:'سماء صافية', icon:'☀️', duration:288 },
  { id:'cloudy', label:'غائم جزئياً', icon:'☁️', duration:232 },
  { id:'wind', label:'رياح نشطة', icon:'🍃', duration:192 },
  { id:'dust', label:'غبار خفيف', icon:'🌫️', duration:152 },
  { id:'rain', label:'أمطار موسمية', icon:'🌧️', duration:168 }
];
let yemenWeatherIndex = 0, yemenWeatherRemaining = 55, yemenWeatherElapsed = 0;
try {
  const savedWeather = JSON.parse(localStorage.getItem(WEATHER_KEY) || 'null');
  if (savedWeather && Number.isInteger(savedWeather.index) && savedWeather.index >= 0 && savedWeather.index < yemenWeatherTypes.length) {
    yemenWeatherIndex = savedWeather.index;
    yemenWeatherRemaining = Math.max(5, Math.min(360, Number(savedWeather.remaining) || 220));
  }
} catch (_) {}
const yemenWeatherPanel = document.createElement('aside');
yemenWeatherPanel.id = 'village-weather-panel';
yemenWeatherPanel.style.cssText = 'position:fixed;left:14px;top:calc(139px + env(safe-area-inset-top));z-index:70;padding:7px 10px;border:1px solid rgba(224,190,130,.32);border-radius:10px;background:rgba(24,27,24,.76);color:#fff1d5;font:12px/1.4 system-ui,sans-serif;box-shadow:0 4px 14px #0005;pointer-events:none;backdrop-filter:blur(6px);';
document.body.appendChild(yemenWeatherPanel);
const cloudMaterial = new THREE.MeshStandardMaterial({ color:0xe7e8e5, transparent:true, opacity:.72, roughness:1, depthWrite:false });
const yemenWeatherClouds = [];
for (let i = 0; i < 7; i++) {
  const cloud = new THREE.Group();
  for (let j = 0; j < 4; j++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(4.5 + (j % 2) * 1.6, 8, 6), cloudMaterial);
    puff.position.set((j - 1.5) * 5.4, (j % 2) * 1.2, Math.sin(j * 2) * 2);
    puff.scale.y = .42;
    cloud.add(puff);
  }
  cloud.position.set((i - 3) * 34, 37 + (i % 3) * 3, -55 - (i % 2) * 35);
  scene.add(cloud);
  yemenWeatherClouds.push(cloud);
}
const yemenWeatherParticleCount = 190;
const yemenWeatherPositions = new Float32Array(yemenWeatherParticleCount * 3);
const yemenWeatherVelocities = new Float32Array(yemenWeatherParticleCount * 3);
for (let i = 0; i < yemenWeatherParticleCount; i++) {
  yemenWeatherPositions[i*3] = (Math.random() - .5) * 90;
  yemenWeatherPositions[i*3+1] = Math.random() * 42;
  yemenWeatherPositions[i*3+2] = (Math.random() - .5) * 90;
  yemenWeatherVelocities[i*3] = (Math.random() - .5) * .7;
  yemenWeatherVelocities[i*3+1] = -1.5 - Math.random() * 2.2;
  yemenWeatherVelocities[i*3+2] = (Math.random() - .5) * .7;
}
const yemenWeatherGeometry = new THREE.BufferGeometry();
yemenWeatherGeometry.setAttribute('position', new THREE.BufferAttribute(yemenWeatherPositions, 3));
const yemenWeatherMaterial = new THREE.PointsMaterial({ color:0xdde8ed, size:.13, transparent:true, opacity:.0, sizeAttenuation:true, depthWrite:false });
const yemenWeatherParticles = new THREE.Points(yemenWeatherGeometry, yemenWeatherMaterial);
yemenWeatherParticles.frustumCulled = false;
scene.add(yemenWeatherParticles);
function setWeather(nextIndex) {
  yemenWeatherIndex = (nextIndex + yemenWeatherTypes.length) % yemenWeatherTypes.length;
  const type = yemenWeatherTypes[yemenWeatherIndex];
  yemenWeatherRemaining = type.duration;
  yemenWeatherClouds.forEach((cloud, i) => { cloud.visible = yemenWeatherIndex === 1 || yemenWeatherIndex === 2 || yemenWeatherIndex === 3 || yemenWeatherIndex === 4; cloud.position.x = player.position.x + (i - 3) * 34; });
  yemenWeatherMaterial.color.set(yemenWeatherIndex === 4 ? '#c8dce8' : '#b99b72');
  yemenWeatherMaterial.size = yemenWeatherIndex === 4 ? .16 : .22;
  yemenWeatherMaterial.opacity = yemenWeatherIndex === 4 ? .78 : yemenWeatherIndex === 3 ? .3 : yemenWeatherIndex === 2 ? .16 : 0;
  cloudMaterial.opacity = yemenWeatherIndex === 4 ? .88 : yemenWeatherIndex === 3 ? .52 : yemenWeatherIndex === 2 ? .68 : .58;
  yemenWeatherPanel.textContent = type.icon + ' الطقس: ' + type.label;
}
function updateYemenWeather(dt) {
  const step = Math.max(0, Math.min(dt || 0, .1));
  yemenWeatherRemaining -= step;
  yemenWeatherElapsed += step;
  if (yemenWeatherRemaining <= 0) setWeather(yemenWeatherIndex + 1);
  const windy = yemenWeatherIndex === 2 || yemenWeatherIndex === 3 || yemenWeatherIndex === 4;
  const rainy = yemenWeatherIndex === 4;
  const dusty = yemenWeatherIndex === 3;
  const cloudy = yemenWeatherIndex !== 0;
  for (let i = 0; i < yemenWeatherClouds.length; i++) {
    const cloud = yemenWeatherClouds[i];
    cloud.visible = cloudy;
    cloud.position.x += step * (windy ? 1.9 : .42);
    if (cloud.position.x > player.position.x + 125) cloud.position.x = player.position.x - 125;
    cloud.position.z = player.position.z - 65 - (i % 3) * 28 + Math.sin(yemenWeatherElapsed * .12 + i) * 2;
  }
  yemenWeatherMaterial.opacity = rainy ? .8 : dusty ? .27 : 0;
  const pos = yemenWeatherGeometry.attributes.position.array;
  for (let i = 0; i < yemenWeatherParticleCount; i++) {
    const k = i * 3;
    if (rainy || dusty || yemenWeatherIndex === 2) {
      pos[k] += yemenWeatherVelocities[k] * step + (windy ? step * (yemenWeatherIndex === 2 ? 5.2 : 2.8) : 0);
      pos[k+1] += (rainy ? -19 : dusty ? -.7 : Math.sin(yemenWeatherElapsed * 2 + i) * .08) * step;
      pos[k+2] += yemenWeatherVelocities[k+2] * step + (windy ? step * 1.8 : 0);
      if (pos[k+1] < .2 || pos[k] < -48 || pos[k] > 48 || pos[k+2] < -48 || pos[k+2] > 48) {
        pos[k] = (Math.random() - .5) * 90;
        pos[k+1] = rainy ? 34 + Math.random() * 10 : Math.random() * (yemenWeatherIndex === 2 ? 24 : 15);
        pos[k+2] = (Math.random() - .5) * 90;
      }
    }
    pos[k] += player.position.x - (yemenWeatherParticles.position.x || 0);
    pos[k+2] += player.position.z - (yemenWeatherParticles.position.z || 0);
  }
  yemenWeatherParticles.position.set(player.position.x, 0, player.position.z);
  yemenWeatherGeometry.attributes.position.needsUpdate = true;
  yemenWeatherParticles.visible = rainy || dusty || yemenWeatherIndex === 2;
  if (scene.fog && scene.fog.isFog) {
    const baseFar = 180;
    scene.fog.far = baseFar * (dusty ? .48 : rainy ? .76 : 1);
  }
  if (yemenWeatherElapsed > 5) {
    yemenWeatherElapsed = 0;
    try { localStorage.setItem(WEATHER_KEY, JSON.stringify({ index:yemenWeatherIndex, remaining:yemenWeatherRemaining })); } catch (_) {}
  }
}
setWeather(yemenWeatherIndex);
`;
fs.writeFileSync(mainPath, main, 'utf8');
main += String.raw`

// A small walk-in Yemeni majlis beside the village market.
const MAJLIS_SAVE_KEY = 'yemen-open-world-majlis-v1';
let insideYemeniMajlis = false;
let majlisTeaServed = false;
try { majlisTeaServed = localStorage.getItem(MAJLIS_SAVE_KEY) === 'tea-served'; } catch (_) {}
const majlisOutside = new THREE.Group();
majlisOutside.position.set(70, 0, 8);
scene.add(majlisOutside);
const majlisWallMat = new THREE.MeshStandardMaterial({ color:'#b88e62', roughness:1 });
const majlisTrimMat = new THREE.MeshStandardMaterial({ color:'#76523a', roughness:1 });
const majlisDoorMat = new THREE.MeshStandardMaterial({ color:'#493326', roughness:.9 });
const majlisOuter = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 8), majlisWallMat);
majlisOuter.position.set(0,2.6,0); majlisOutside.add(majlisOuter);
const majlisDoorCut = new THREE.Mesh(new THREE.BoxGeometry(2.1,3.3,.24), majlisDoorMat);
majlisDoorCut.position.set(0,1.65,4.08); majlisOutside.add(majlisDoorCut);
const majlisLintel = new THREE.Mesh(new THREE.BoxGeometry(3.1,.45,.55), majlisTrimMat);
majlisLintel.position.set(0,3.45,4.05); majlisOutside.add(majlisLintel);
const majlisSign = new THREE.Mesh(new THREE.BoxGeometry(4.1,.72,.18), majlisTrimMat);
majlisSign.position.set(0,4.35,4.12); majlisOutside.add(majlisSign);
const majlisSignLight = new THREE.MeshBasicMaterial({ color:'#f3d7a3' });
const majlisSignText = document.createElement('div');
majlisSignText.textContent = 'المجلس اليمني';
majlisSignText.style.cssText = 'position:fixed;display:none;z-index:65;padding:5px 10px;border-radius:8px;background:#30251c;color:#f3d7a3;font:700 12px system-ui;pointer-events:none;';
document.body.appendChild(majlisSignText);
const majlisInterior = new THREE.Group();
majlisInterior.position.set(100,0,8);
scene.add(majlisInterior);
const roomFloor = new THREE.Mesh(new THREE.BoxGeometry(12,.22,10),new THREE.MeshStandardMaterial({color:'#9a7652',roughness:1}));
roomFloor.position.y=.02; majlisInterior.add(roomFloor);
const carpet = new THREE.Mesh(new THREE.BoxGeometry(8,.035,6),new THREE.MeshStandardMaterial({color:'#8d342d',roughness:1}));
carpet.position.set(0,.15,0); majlisInterior.add(carpet);
function majlisBox(w,h,d,x,y,z,mat,parent=majlisInterior) {
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
 mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
majlisBox(12,4.4,.35,0,2.2,-5,majlisWallMat);
majlisBox(.35,4.4,10,-6,2.2,0,majlisWallMat);
majlisBox(.35,4.4,10,6,2.2,0,majlisWallMat);
majlisBox(3.9,.45,.35,-4,2.2,5,majlisWallMat);
majlisBox(3.9,.45,.35,4,2.2,5,majlisWallMat);
majlisBox(4.2, .35, .35,0,4.15,5,majlisWallMat);
majlisBox(12,.25,10,0,4.45,0,majlisTrimMat);
const cushionMat=new THREE.MeshStandardMaterial({color:'#b64b37',roughness:1});
const cushionGold=new THREE.MeshStandardMaterial({color:'#d0a65f',roughness:1});
for(let i=-2;i<=2;i++){
  majlisBox(1.75,.42,.78,i*2.15,.42,-3.85,cushionMat);
  majlisBox(1.75,1.15,.28,i*2.15,.93,-4.35,cushionMat);
  majlisBox(.12,.12,.8,i*2.15,.68,-3.85,cushionGold);
}
majlisBox(2.25,.48,1.25,0,.48,.1,majlisTrimMat);
majlisBox(1.85,.08,1.05,0,.76,.1,cushionGold);
const teaTray=new THREE.Mesh(new THREE.CylinderGeometry(.72,.78,.09,20),new THREE.MeshStandardMaterial({color:'#b88b48',metalness:.45,roughness:.5}));
teaTray.position.set(0,.86,.1); majlisInterior.add(teaTray);
for(let i=0;i<3;i++){
 const cup=new THREE.Mesh(new THREE.CylinderGeometry(.12,.095,.2,12),new THREE.MeshStandardMaterial({color:'#eee0c4',roughness:.4}));
 cup.position.set(-.38+i*.38,.99,.1); majlisInterior.add(cup);
}
const dallah=new THREE.Group();
const pot=new THREE.Mesh(new THREE.SphereGeometry(.27,14,10),new THREE.MeshStandardMaterial({color:'#c58a35',metalness:.55,roughness:.35}));
pot.scale.set(1,.82,1); dallah.add(pot);
const spout=new THREE.Mesh(new THREE.ConeGeometry(.09,.45,10),pot.material);spout.rotation.z=-Math.PI/2.4;spout.position.set(.34,.08,0);dallah.add(spout);
const handle=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,7,14,Math.PI*1.5),pot.material);handle.position.set(-.25,.05,0);dallah.add(handle);
dallah.position.set(.55,1.03,-.12);majlisInterior.add(dallah);
const majlisLamp=new THREE.PointLight(0xffc77a,1.15,17,2);
majlisLamp.position.set(0,3.5,0);majlisInterior.add(majlisLamp);
const guestMat=new THREE.MeshStandardMaterial({color:'#53654c',roughness:1});
const guestSkin=new THREE.MeshStandardMaterial({color:'#986747',roughness:1});
const guest=new THREE.Group();
const guestBody=new THREE.Mesh(new THREE.CapsuleGeometry(.35,.6,5,8),guestMat);guestBody.position.set(0,.93,-3.05);guest.add(guestBody);
const guestHead=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),guestSkin);guestHead.position.set(0,1.75,-3.05);guest.add(guestHead);
const guestLeg1=new THREE.Mesh(new THREE.BoxGeometry(.32,.25,.8),guestMat);guestLeg1.position.set(-.2,.3,-2.55);guest.add(guestLeg1);
const guestLeg2=guestLeg1.clone();guestLeg2.position.x=.2;guest.add(guestLeg2);
majlisInterior.add(guest);
majlisInterior.visible=false;
const majlisEnterButton=document.createElement('button');
majlisEnterButton.type='button';majlisEnterButton.textContent='🏠 ادخل المجلس';
majlisEnterButton.style.cssText='display:none;position:fixed;left:50%;bottom:calc(170px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:89;padding:11px 18px;border:1px solid #e0c28c;border-radius:12px;background:#493326;color:#fff1d5;font:700 14px system-ui;box-shadow:0 5px 18px #0008;touch-action:manipulation;';
document.body.appendChild(majlisEnterButton);
const majlisExitButton=document.createElement('button');
majlisExitButton.type='button';majlisExitButton.textContent='🚪 الخروج من المجلس';
majlisExitButton.style.cssText='display:none;position:fixed;left:50%;bottom:calc(170px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:89;padding:11px 18px;border:1px solid #e0c28c;border-radius:12px;background:#493326;color:#fff1d5;font:700 14px system-ui;box-shadow:0 5px 18px #0008;touch-action:manipulation;';
document.body.appendChild(majlisExitButton);
const majlisTeaButton=document.createElement('button');
majlisTeaButton.type='button';majlisTeaButton.textContent='☕ تناول الشاي اليمني';
majlisTeaButton.style.cssText='display:none;position:fixed;left:50%;bottom:calc(112px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:89;padding:10px 16px;border:1px solid #e0c28c;border-radius:12px;background:#78502e;color:#fff1d5;font:700 14px system-ui;touch-action:manipulation;';
document.body.appendChild(majlisTeaButton);
const majlisNotice=document.createElement('div');
majlisNotice.style.cssText='display:none;position:fixed;left:50%;top:calc(18px + env(safe-area-inset-top));transform:translateX(-50%);z-index:130;max-width:calc(100vw - 30px);padding:10px 14px;border:1px solid #d8b77b;border-radius:10px;background:#30251ceF;color:#fff0d4;font:13px/1.5 system-ui;text-align:center;pointer-events:none;';
document.body.appendChild(majlisNotice);
let majlisNoticeTimer=0;
function showMajlisNotice(message){
 majlisNotice.textContent=message;majlisNotice.style.display='block';majlisNoticeTimer=3.5;
}
function enterYemeniMajlis(){
 if(insideYemeniMajlis)return;
 insideYemeniMajlis=true;majlisInterior.visible=true;
 player.position.set(100,0,2.4);player.rotation.y=0;
 majlisEnterButton.style.display='none';majlisExitButton.style.display='block';
 showMajlisNotice('مرحباً بك في المجلس اليمني. تفضل بالجلوس وشرب الشاي.');
}
function exitYemeniMajlis(){
 if(!insideYemeniMajlis)return;
 insideYemeniMajlis=false;majlisInterior.visible=false;
 player.position.set(70,0,13.5);player.rotation.y=Math.PI;
 majlisExitButton.style.display='none';majlisTeaButton.style.display='none';
 showMajlisNotice('حياك الله، نورت المجلس.');
}
function serveMajlisTea(){
 if(!insideYemeniMajlis)return;
 if(majlisTeaServed){showMajlisNotice('بالعافية عليك! لقد تناولت الشاي بالفعل في هذه الزيارة.');return;}
 majlisTeaServed=true;
 try{localStorage.setItem(MAJLIS_SAVE_KEY,'tea-served');}catch(_){}
 playerHydration=Math.min(100,playerHydration+12);
 try{localStorage.setItem(HYDRATION_KEY,String(playerHydration));}catch(_){}
 if(typeof refreshHydrationUI==='function')refreshHydrationUI();
 majlisTeaButton.textContent='☕ تم تقديم الشاي';
 showMajlisNotice('تفضل الشاي اليمني! زادت راحتك وترطيبك قليلاً.');
}
majlisEnterButton.addEventListener('click',enterYemeniMajlis);
majlisExitButton.addEventListener('click',exitYemeniMajlis);
majlisTeaButton.addEventListener('click',serveMajlisTea);
window.addEventListener('keydown',event=>{
 if(event.repeat)return;
 if(event.code==='KeyE'){
   if(insideYemeniMajlis)exitYemeniMajlis();
   else if(Math.hypot(player.position.x-70,player.position.z-12)<5.2)enterYemeniMajlis();
 }
 if(event.code==='KeyT'&&insideYemeniMajlis)serveMajlisTea();
});
function updateYemeniMajlis(dt){
 const step=Math.max(0,Math.min(dt||0,.1));
 const distance=Math.hypot(player.position.x-70,player.position.z-12);
 majlisEnterButton.style.display=!insideYemeniMajlis&&distance<5.2?'block':'none';
 majlisExitButton.style.display=insideYemeniMajlis?'block':'none';
 const teaDistance=Math.hypot(player.position.x-100,player.position.z-0.1);
 majlisTeaButton.style.display=insideYemeniMajlis&&teaDistance<3.2?'block':'none';
 if(majlisNoticeTimer>0){majlisNoticeTimer-=step;if(majlisNoticeTimer<=0)majlisNotice.style.display='none';}
}
`;
const htmlPath = path.join(root, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
html = html.replace('الإصدار 2.0</small>', 'إصدار العالم المفتوح · تحسين الشخصيات</small>');
html = html.replace('النسخة التجريبية — المرحلة الأولى', 'Yemen Open World · عالم مفتوح');
html = html.replace('DEMO 2.0 · قصة رئيسية ومهام متتابعة وعالم يمني', 'YEMEN OPEN WORLD · عالم يمني حي وشخصيات متحركة');
const bootScript = String.raw`<script>
(function(){
  try {
    var dpr=window.devicePixelRatio||1;
    Object.defineProperty(window,'devicePixelRatio',{configurable:true,get:function(){return Math.min(dpr,1.25);}});
  } catch(e) {}
  function showError(message){
    if(document.getElementById('yemen-boot-error')) return;
    var panel=document.createElement('div');
    panel.id='yemen-boot-error';
    panel.style.cssText='position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;padding:24px;background:#10251d;color:#fff1d5;font:16px/1.8 system-ui;text-align:center;direction:rtl';
    var card=document.createElement('div');
    card.style.cssText='max-width:420px;padding:24px;border:1px solid #b88e62;border-radius:18px;background:#1d3329;box-shadow:0 10px 35px #0008';
    var title=document.createElement('strong');title.textContent='تعذر تشغيل عالم اليمن';
    var detail=document.createElement('p');detail.textContent=message;
    var retry=document.createElement('button');retry.textContent='إعادة المحاولة';retry.style.cssText='padding:11px 20px;border:0;border-radius:10px;background:#c79b59;color:#21180e;font-weight:800';
    retry.onclick=function(){location.reload();};
    card.append(title,detail,retry);panel.appendChild(card);document.body.appendChild(panel);
  }
  window.addEventListener('error',function(e){
    var detail='خطأ JavaScript: '+(e.message||'غير معروف');
    if(e.filename) detail+=' | الملف: '+e.filename.split('/').pop();
    if(e.lineno) detail+=' | السطر: '+e.lineno;
    if(e.target && (e.target.src||e.target.href)) detail='تعذر تحميل مورد: '+(e.target.src||e.target.href);
    if(document.body) showError(detail+' — أرسل صورة لهذه الرسالة حتى نحدد سبب التعطل.');
  },true);
  window.addEventListener('unhandledrejection',function(e){
    var reason=e.reason;
    var detail=reason && (reason.stack||reason.message) ? (reason.stack||reason.message) : String(reason||'سبب غير معروف');
    if(document.body) showError('فشل JavaScript غير معالج: '+detail.slice(0,420)+' — أرسل صورة لهذه الرسالة.');
  });
  function findLoader(){
    var nodes=document.querySelectorAll('body *');
    for(var i=0;i<nodes.length;i++){
      var el=nodes[i];
      if(el.children.length<4 && (el.textContent||'').indexOf('جاري تجهيز عالم اليمن')!==-1) return el;
    }
    return null;
  }
  var started=Date.now();
  var poll=setInterval(function(){
    var canvas=document.querySelector('canvas');
    var loader=findLoader();
    if(canvas && Date.now()-started>9000){
      if(loader){
        var node=loader;
        for(var j=0;j<4 && node.parentElement;j++){
          if(getComputedStyle(node).position==='fixed') break;
          node=node.parentElement;
        }
        node.style.display='none';
      }
      clearInterval(poll);
    }
    if(Date.now()-started>35000){
      clearInterval(poll);
      if(!canvas) showError('لم يتم إنشاء مشهد اللعبة. قد تكون ذاكرة الهاتف أو دعم الرسوم ثلاثية الأبعاد غير كافٍ. أغلق التطبيقات والتبويبات الأخرى ثم أعد المحاولة.');
    }
  },1000);
})();
</script>`;
html=html.replace('</head>',bootScript+'\\n</head>');
fs.writeFileSync(htmlPath, html, 'utf8');
console.log('Restored source and applied human-character upgrade.');
