import * as THREE from "three";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/meshopt_decoder.module.js";
// SCENE
const scene = new THREE.Scene();
// REAL HUMAN CHARACTER LOADER
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
let maleCharacter;
let femaleCharacter;
let playerCharacter;
let playerMixer;
let idleAction;
let walkAction;
let runAction;
let currentCharacterAction = null;
let spineBone = null;
let headBone = null;
let leftShoulderBone = null;
let rightShoulderBone = null;
let leftArmBone = null;
let rightArmBone = null;
const animationClock = new THREE.Clock();

function playCharacterAction(nextAction) {
  if (!nextAction || currentCharacterAction === nextAction) return;

  if (currentCharacterAction) {
    currentCharacterAction.fadeOut(0.25);
  }

  nextAction.reset();
  nextAction.fadeIn(0.25);
  nextAction.play();

  currentCharacterAction = nextAction;
}
// LOAD MALE CHARACTER
// PLAYER CHARACTER SYSTEM
const accountData = JSON.parse(
  localStorage.getItem("supermarketAccount") || "null"
);

if (accountData) {
console.log("SAVED PLAYER GENDER:", accountData.gender);
  const modelFile = accountData.gender === "female"
    ? "./assets/Business_Female_01.glb"
    : "./assets/Business_Male_02.glb";

  loader.load(modelFile, function(gltf) {
    console.log("Animations:", gltf.animations.map(a => a.name));
    console.log("Player model:", playerCharacter);
    playerCharacter = gltf.scene;
const mixer = new THREE.AnimationMixer(playerCharacter);
    const bounds = new THREE.Box3().setFromObject(playerCharacter);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    bounds.getSize(size);
    bounds.getCenter(center);

    const scale = 1.7 / size.y;
    playerCharacter.scale.setScalar(scale);

    playerCharacter.position.set(
      -center.x * scale,
      -bounds.min.y * scale,
      4 - center.z * scale
    );
playerCharacter.userData.baseY = playerCharacter.position.y;
    scene.add(playerCharacter);
    // CHARACTER REALISTIC SHADOWS

playerCharacter.traverse(function(obj) {

  if (obj.isMesh) {
    obj.castShadow = true;
    obj.receiveShadow = true;
  }

  if (obj.isBone) {

    if (obj.name === "Bip01_Spine") {
      spineBone = obj;
    }

    if (obj.name === "Bip01_Head") {
      headBone = obj;
    }

    if (obj.name === "Bip01_L_Clavicle") {
      leftShoulderBone = obj;
    }

    if (obj.name === "Bip01_R_Clavicle") {
      rightShoulderBone = obj;
    }
if (obj.name === "Bip01_L_UpperArm") {
  leftArmBone = obj;
}

if (obj.name === "Bip01_R_UpperArm") {
  rightArmBone = obj;
}
  }

});
    // CHARACTER ANIMATION SYSTEM

playerMixer = new THREE.AnimationMixer(playerCharacter);

const genderPrefix =
  accountData.gender === "female" ? "f" : "m";

function loadCharacterAnimation(file, callback) {
  loader.load(
    "./assets/" + genderPrefix + "_" + file + "_neutral_01.glb",
    function(gltf) {
      if (gltf.animations.length > 0) {
        callback(playerMixer.clipAction(gltf.animations[0]));
      }
    },
    undefined,
    function(error) {
      console.error("Animation loading error:", file, error);
    }
  );
}

loadCharacterAnimation("idle", function(action) {
  idleAction = action;
  idleAction.play();
});
loadCharacterAnimation("walk", function(action) {
  walkAction = action;
  console.log("WALK DURATION:", action.getClip().duration);

  walkAction.timeScale =
    accountData.gender === "female" ? 0.9 : 0.75;

  walkAction.setEffectiveWeight(1);
  walkAction.setLoop(THREE.LoopRepeat);
});
loadCharacterAnimation("run", function(action) {
  runAction = action;
});
    playerCharacter.traverse(function(obj) {
  if (obj.isBone) {
    console.log("PLAYER BONE:", obj.name);
    if (obj.name === "Bip01_Spine") {
  console.log("SPINE BONE FOUND");
}
  }
});
camera.position.set(
  playerCharacter.position.x,
  2.8,
  playerCharacter.position.z + 5
);

camera.lookAt(
  playerCharacter.position.x,
  1.2,
  playerCharacter.position.z
);
    if (accountData.gender === "female") {
      femaleCharacter = playerCharacter;
    } else {
      maleCharacter = playerCharacter;
    }
  }, undefined, function(error) {
    console.error("Character loading error:", error);
  });
}
scene.background = new THREE.Color(0x9eb9ce);
scene.fog = new THREE.Fog(0x9eb9ce, 35, 75);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  75, innerWidth / innerHeight, 0.1, 100
);
camera.position.set(0, 2.8, 5);
camera.lookAt(0, 1.2, 0);
// HIGH QUALITY GAME RENDERER

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance",
  alpha: false
});

renderer.setSize(innerWidth, innerHeight);

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 1.75)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

renderer.setClearColor(0x9eb9ce);

document.body.appendChild(renderer.domElement);
// REALISTIC GAME LIGHTING

const ambientLight = new THREE.HemisphereLight(
  0xffffff,
  0x424b5a,
  1.8
);
scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(
  0xffffff,
  3
);

sunlight.position.set(-8, 14, 8);
sunlight.castShadow = true;

sunlight.shadow.mapSize.set(1024, 1024);
sunlight.shadow.radius = 5;
sunlight.shadow.bias = -0.0002;
sunlight.shadow.camera.left = -20;
sunlight.shadow.camera.right = 20;
sunlight.shadow.camera.top = 20;
sunlight.shadow.camera.bottom = -20;
sunlight.shadow.bias = -0.0002;

scene.add(sunlight);
// REALISTIC GAME MATERIALS

const mat = (color, roughness=0.65, metalness=0) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness
  });

const floorMat = mat(0xc8cdd3, 0.3);
const wallMat = mat(0xf2f2f2, 0.8);
const metal = mat(0x303b49, 0.3, 0.8);
const wood = mat(0x9b6338, 0.45);
const white = mat(0xffffff, 0.35);

const glass = new THREE.MeshPhysicalMaterial({
  color: 0x83d6ef,
  transparent: true,
  opacity: 0.3,
  roughness: 0.08,
  metalness: 0.1,
  transmission: 0.2
});
// BOX
function box(x,y,z,w,h,d,material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d), material
  );
  mesh.position.set(x,y,z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// FLOOR TILE TEXTURE
const tileCanvas = document.createElement("canvas");
tileCanvas.width = 512;
tileCanvas.height = 512;
const ctx = tileCanvas.getContext("2d");

ctx.fillStyle = "#c9cdd1";
ctx.fillRect(0,0,512,512);

for(let x=0;x<512;x+=64){
  for(let y=0;y<512;y+=64){
    ctx.strokeStyle="#aeb4ba";
    ctx.lineWidth=3;
    ctx.strokeRect(x,y,64,64);
  }
}
const tileTexture = new THREE.CanvasTexture(tileCanvas);
tileTexture.wrapS = THREE.RepeatWrapping;
tileTexture.wrapT = THREE.RepeatWrapping;
tileTexture.repeat.set(3,3);
tileTexture.colorSpace = THREE.SRGBColorSpace;
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(24,24),
  new THREE.MeshStandardMaterial({
    map:tileTexture,
roughness:0.28,
metalness:0.08
  })
);
floor.rotation.x=-Math.PI/2;
floor.position.y=0;
floor.receiveShadow=true;
scene.add(floor);

 // VILLAGE OUTDOOR GROUND
const villageGroundMat = new THREE.MeshStandardMaterial({
  color: 0x789b45,
  roughness: 1
});

const villageGround = new THREE.Mesh(
  new THREE.PlaneGeometry(160, 160),
  villageGroundMat
);

villageGround.rotation.x = -Math.PI / 2;
villageGround.position.set(0, -0.03, 92);
villageGround.receiveShadow = true;
scene.add(villageGround);

 // VILLAGE DIRT ROAD
const villageRoadMat = new THREE.MeshStandardMaterial({
  color: 0x9b8058,
  roughness: 1
});

const villageRoad = new THREE.Mesh(
  new THREE.PlaneGeometry(7, 140),
  villageRoadMat
);

villageRoad.rotation.x = -Math.PI / 2;
villageRoad.position.set(0, 0.005, 82);
villageRoad.receiveShadow = true;
scene.add(villageRoad);

// REAL 3D OAK TREE
loader.load("./assets/oak-tree.glb", function(gltf) {
  const oakTree = gltf.scene;

  oakTree.scale.setScalar(0.35);

  const bounds = new THREE.Box3().setFromObject(oakTree);
  oakTree.position.y = -bounds.min.y;

  oakTree.position.x = -9;
  oakTree.position.z = 72;

  oakTree.traverse(function(obj) {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  scene.add(oakTree);
});

// REAL 3D BIRCH TREE
loader.load("./assets/birch-tree.glb", function(gltf) {
  const birchTree = gltf.scene;

  birchTree.scale.setScalar(0.35);

  const bounds = new THREE.Box3().setFromObject(birchTree);
  birchTree.position.y = -bounds.min.y;

  birchTree.position.x = 9;
  birchTree.position.z = 72;

  birchTree.traverse(function(obj) {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  scene.add(birchTree);
});

// REAL DIRT ROAD TEXTURE
const roadCanvas = document.createElement("canvas");
roadCanvas.width = 512;
roadCanvas.height = 512;

const roadCtx = roadCanvas.getContext("2d");
roadCtx.fillStyle = "#aa9069";
roadCtx.fillRect(0, 0, 512, 512);

for (let i = 0; i < 1800; i++) {
  const x = Math.random() * 512;
  const y = Math.random() * 512;
  const r = Math.random() * 2 + 0.5;

  roadCtx.fillStyle =
    Math.random() > 0.5 ? "#8e795b" : "#c0a77e";

  roadCtx.beginPath();
  roadCtx.arc(x, y, r, 0, Math.PI * 2);
  roadCtx.fill();
}

const roadTexture = new THREE.CanvasTexture(roadCanvas);
roadTexture.wrapS = THREE.RepeatWrapping;
roadTexture.wrapT = THREE.RepeatWrapping;
roadTexture.repeat.set(1, 12);
roadTexture.colorSpace = THREE.SRGBColorSpace;

villageRoadMat.map = roadTexture;
villageRoadMat.color.set(0xffffff);
villageRoadMat.needsUpdate = true;
// VILLAGE ROAD EDGES
const roadEdgeMat = new THREE.MeshStandardMaterial({
  color: 0x66513a,
  roughness: 1
});

box(-3.55, 0.02, 82, 0.12, 0.025, 140, roadEdgeMat);
box(3.55, 0.02, 82, 0.12, 0.025, 140, roadEdgeMat);
 // RAJASTHANI VILLAGE HOUSES

const villageHouseWallMat = new THREE.MeshStandardMaterial({
  color: 0xc69b70,
  roughness: 1
});
const villageHouseRoofMat = new THREE.MeshStandardMaterial({
  color: 0x87583b,
  roughness: 1,
  emissive: 0x2b1b10,
  emissiveIntensity: 0.35,
  side: THREE.DoubleSide
});

// ===== COMPLETE VILLAGE HOUSES =====

// WALL MATERIAL
villageHouseWallMat.side = THREE.DoubleSide;

// WALLS
const premiumWallMat = new THREE.MeshStandardMaterial({
  color: 0xf0eee8,
  roughness: 0.85,
  metalness: 0.02
});

box(0,2,-12,24,4,0.35,premiumWallMat);
box(-12,2,0,0.35,4,24,premiumWallMat);
box(12,2,0,0.35,4,24,premiumWallMat);
// FRONT WALL WITH ENTRANCE
box(-7,2,12,10,4,0.35,wallMat);
box(7,2,12,10,4,0.35,wallMat);
box(0,3.9,12,4,0.3,0.35,wallMat);
// AUTOMATIC GLASS DOORS

const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0x8fdcff,
  transparent: true,
  opacity: 0.4,
  roughness: 0.1,
  metalness: 0.2
});

const slidingDoorLeft = box(
  -1, 1.85, 11.72,
  2, 3.7, 0.12,
  glassMat
);

const slidingDoorRight = box(
  1, 1.85, 11.72,
  2, 3.7, 0.12,
  glassMat
);
// CEILING
const ceilingMat = new THREE.MeshStandardMaterial({
  color: 0xf5f5f5,
  roughness: 0.75,
  metalness: 0.05
});

box(0,4.25,0,24,0.3,24,ceilingMat);
// CEILING LIGHTS
for(let x=-8;x<=8;x+=8){
  for(let z=-8;z<=8;z+=8){
    box(x,4.05,z,2.5,0.08,0.65,white);
    const light = new THREE.PointLight(0xffffff, 45, 16);
light.castShadow = false;
    light.position.set(x,3.8,z);
    scene.add(light);
  }
}

// ===== REALISTIC PRODUCTS SYSTEM =====

const colors = [
  0xe73c30, 0x27a65b, 0xf4c542,
  0x308bd0, 0xe98b31, 0x8e55b5
];

function makeLabel(title, color, type) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");

  g.fillStyle = color;
  g.fillRect(0,0,256,256);

  g.fillStyle = "#ffffff";
  g.fillRect(12,12,232,232);

  g.fillStyle = color;
  g.fillRect(20,20,216,216);

  g.fillStyle = "#ffffff";
  g.font = "bold 30px Arial";
  g.textAlign = "center";
  g.fillText(title,128,65);

  g.fillStyle = "#ffffff";
  g.font = "bold 25px Arial";
  g.fillText(type,128,145);

  g.font = "bold 17px Arial";
  g.fillText("PREMIUM QUALITY",128,210);

  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// BOTTLE
function bottle(x,y,z,color) {
  const group = new THREE.Group();

  const points = [
    new THREE.Vector2(0,0),
    new THREE.Vector2(0.10,0),
    new THREE.Vector2(0.14,0.05),
    new THREE.Vector2(0.15,0.15),
    new THREE.Vector2(0.15,0.42),
    new THREE.Vector2(0.13,0.49),
    new THREE.Vector2(0.085,0.55),
    new THREE.Vector2(0.065,0.58),
    new THREE.Vector2(0.065,0.66),
    new THREE.Vector2(0,0.66)
  ];

  const body = new THREE.Mesh(
    new THREE.LatheGeometry(points,32),
    new THREE.MeshPhysicalMaterial({
      color:color,
      roughness:0.2,
      clearcoat:0.8
    })
  );

  body.castShadow=true;
  group.add(body);

  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.151,0.151,0.20,32,1,true
    ),
    new THREE.MeshStandardMaterial({
      map:makeLabel("FRESH","#246fc0","DRINK"),
      side:THREE.DoubleSide
    })
  );

  label.position.y=0.29;
  group.add(label);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07,0.07,0.07,24),
    mat(0xe53935,0.3)
  );

  cap.position.y=0.70;
  group.add(cap);

  group.position.set(x,y-0.33,z);
  scene.add(group);
}

// COLD DRINK CAN
function can(x,y,z,color) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13,0.13,0.43,32),
    new THREE.MeshStandardMaterial({
      map:makeLabel("COOL","#d82c36","DRINK"),
      metalness:0.35,
      roughness:0.28
    })
  );

  body.castShadow=true;
  group.add(body);

  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13,0.13,0.025,32),
    mat(0xbfc6cd,0.2,0.8)
  );

  top.position.y=0.225;
  group.add(top);

  group.position.set(x,y,z);
  scene.add(group);
}

// BISCUIT PACKET
function packet(x,y,z,color) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.29,0.43,0.20),
    new THREE.MeshStandardMaterial({
      map:makeLabel("SNACK","#e18b21","CRUNCHY"),
      roughness:0.35
    })
  );

  body.castShadow=true;
  group.add(body);

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(0.30,0.035,0.205),
    mat(0xe5e5e5)
  );

  top.position.y=0.225;
  group.add(top);

  group.position.set(x,y,z);
  scene.add(group);
}

// OPEN METAL SHELF
const shelfObstacles = [];
// OPEN METAL SHELF - FRONT TOWARDS MAIN GATE

function shelf(x,z) {

  // Metal pillars
  for(const px of [-1.55,1.55]){
    box(x+px,1.1,z,0.09,2.2,0.09,metal);
  }

  // Back panel
  box(x,1.1,z-0.50,3.15,2.2,0.08,
      mat(0x66717c));

  // Wooden shelves
  for(const y of [0.38,0.98,1.58,2.12]){
    box(x,y,z+0.02,3.2,0.09,1.0,wood);
    box(x,y,z+0.54,3.2,0.07,0.06,metal);
  }

  // Products - Front Side
  for(let level=0;level<3;level++){
    for(let i=0;i<6;i++){

      const px=x-1.25+i*0.49;
      const py=0.72+level*0.60;
      const pz=z+0.30;

      const color=colors[(i+level*2)%colors.length];

      if((i+level)%3===0){
        bottle(px,py,pz,color);
      }
      else if((i+level)%3===1){
        can(px,py,pz,color);
      }
      else{
        packet(px,py,pz,color);
      }
    }
  }

  shelfObstacles.push({
    x,z,w:3.45,d:1.5
  });
}
// AISLES
for(const z of [-6,-1]){
  shelf(-7,z);
  shelf(-2,z);
  shelf(3,z);
  shelf(8,z);
}

// CHECKOUT COUNTER
box(6,0.6,7,4,1.2,1.5,wood);
box(6,1.25,7,0.8,0.12,0.8,metal);
box(6,1.35,6.8,0.45,0.12,0.3,mat(0x111111));

// CASH REGISTER
box(6,1.5,7,0.5,0.25,0.4,metal);

// FRIDGE
box(-9,1.4,7,2,2.8,1.5,metal);
box(-9,1.4,6.2,1.8,2.5,0.08,glass);

for(let i=0;i<4;i++){
  bottle(-9.55+i*0.36,0.55,6.0,colors[i]);
}

// DOOR FRAME
box(-2,2,12,0.15,4,0.2,metal);
box(2,2,12,0.15,4,0.2,metal);

// COLLISION
const obstacles=[
  ...shelfObstacles,
  {x:6,z:7,w:4.2,d:1.8},
  {x:-9,z:7,w:2.2,d:1.8}
];

function blocked(x,z){

  // OUTSIDE VILLAGE BOUNDARY
if(z > 12){

  // VILLAGE BOUNDARY
  if(x < -78 || x > 78) return true;
  if(z > 170) return true;

  // HOUSE 1 COLLISION
  if(
    Math.abs(x - (-10)) < 3.85 &&
    Math.abs(z - 45) < 3.85
  ) return true;

  // HOUSE 2 COLLISION
  if(
    Math.abs(x - 10) < 3.85 &&
    Math.abs(z - 58) < 3.85
  ) return true;

  return false;
}
  // SUPERMARKET WALLS
  if(x < -11.35 || x > 11.35) return true;
  if(z < -11.35) return true;
  if(z > 11.35 && Math.abs(x)>2) return true;

  // SHELF AND FURNITURE COLLISION
  for(const o of obstacles){
    if(
      Math.abs(x-o.x)<o.w/2+0.35 &&
      Math.abs(z-o.z)<o.d/2+0.35
    ) return true;
  }

  return false;
}

// PLAYER CONTROLS

const keys = {};
let running = false;
let yaw = 0;
let pitch = 0;
let speed = 1.0;

// MOBILE JOYSTICK
const joystick = document.getElementById("joystick");
const knob = document.getElementById("joystickKnob");

let joyX = 0;
let joyY = 0;

joystick.addEventListener("pointerdown", e => {
  e.preventDefault();
  joystick.setPointerCapture(e.pointerId);
  moveJoystick(e);
});

joystick.addEventListener("pointermove", e => {
  if (joystick.hasPointerCapture(e.pointerId)) {
    moveJoystick(e);
  }
});

function moveJoystick(e) {
  const rect = joystick.getBoundingClientRect();
  let x = e.clientX - (rect.left + rect.width / 2);
  let y = e.clientY - (rect.top + rect.height / 2);

  const max = 38;
  const distance = Math.hypot(x, y);

  if (distance > max) {
    x = x / distance * max;
    y = y / distance * max;
  }

  joyX = x / max;
  joyY = y / max;

  knob.style.transform = `translate(${x}px, ${y}px)`;

  keys.w = joyY < -0.2;
  keys.s = joyY > 0.2;
  keys.a = joyX < -0.2;
  keys.d = joyX > 0.2;
}

function resetJoystick() {
  joyX = 0;
  joyY = 0;

  keys.w = false;
  keys.s = false;
  keys.a = false;
  keys.d = false;

  knob.style.transform = "translate(0px, 0px)";
}

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);
joystick.addEventListener("lostpointercapture", resetJoystick);

const runButton=document.getElementById("run");

runButton.addEventListener("pointerdown",()=>{
  running=true;
});
runButton.addEventListener("pointerup",()=>{
  running=false;
});
runButton.addEventListener("pointercancel",()=>{
  running=false;
});

// CAMERA LOOK
const look=document.getElementById("lookArea");
let looking=false;
let lastX=0,lastY=0;

look.addEventListener("pointerdown",e=>{
  looking=true;
  lastX=e.clientX;
  lastY=e.clientY;
  look.setPointerCapture(e.pointerId);
});

look.addEventListener("pointermove",e=>{
  if(!looking)return;

  const dx=e.clientX-lastX;
  const dy=e.clientY-lastY;

  yaw-=dx*0.004;
  pitch-=dy*0.004;

  pitch=THREE.MathUtils.clamp(pitch,-1.1,1.1);

  lastX=e.clientX;
  lastY=e.clientY;
});

look.addEventListener("pointerup",()=>looking=false);
look.addEventListener("pointercancel",()=>looking=false);
// ===== AI CUSTOMER SYSTEM =====

const customers = [];

function createCustomer(x, z, isFemale = false) {
  const customer = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.3, 1, 12),
    new THREE.MeshStandardMaterial({
      color: isFemale ? 0xd85b9b : 0x2878d0
    })
  );
  body.position.y = 1;
  customer.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9a078 })
  );
  head.position.y = 1.75;
  customer.add(head);

  customer.position.set(x, 0, z);
  scene.add(customer);

  customers.push({
    object: customer,
    target: new THREE.Vector3(0, 0, 0)
  });
}
// CUSTOMER MOVEMENT
function updateCustomers() {
  customers.forEach(customer => {
    const p = customer.object.position;
    const target = customer.target;

    const direction = new THREE.Vector3(
      target.x - p.x,
      0,
      target.z - p.z
    );

    if (direction.length() > 0.15) {
      direction.normalize();
      p.addScaledVector(direction, 0.025);
      customer.object.rotation.y =
        Math.atan2(direction.x, direction.z);
    }
  });
}

customers.forEach((customer, i) => {
  customer.target.set(i === 0 ? 3 : -3, 0, -2);
});
// GAME LOOP
// WELCOME MESSAGE SYSTEM

const welcomeMessage = document.getElementById("message");

let wasInsideStore = false;
let welcomeTimer = null;

welcomeMessage.style.display = "none";
function animate(){
  updateCustomers();
  requestAnimationFrame(animate);
const delta = Math.min(animationClock.getDelta(), 0.05);
  camera.rotation.order="YXZ";
  camera.rotation.y=yaw;
  camera.rotation.x=pitch;
let move = speed * (running ? 1.8 : 1) * delta;
  let forward=0;
  let side=0;

  if(keys.w)forward+=move;
  if(keys.s)forward-=move;
  if(keys.a)side-=move;
  if(keys.d)side+=move;

  const dx=side*Math.cos(yaw)-forward*Math.sin(yaw);
  const dz=-forward*Math.cos(yaw)-side*Math.sin(yaw);
  // CHARACTER TURNING
if (playerCharacter && (forward !== 0 || side !== 0)) {
  playerCharacter.rotation.y = Math.atan2(dx, dz);
}
  if (playerCharacter) {
  const nextX = playerCharacter.position.x + dx;
  const nextZ = playerCharacter.position.z + dz;

  if (!blocked(nextX, playerCharacter.position.z)) {
    playerCharacter.position.x = nextX;
    camera.position.x += dx;
  }

  if (!blocked(playerCharacter.position.x, nextZ)) {
    playerCharacter.position.z = nextZ;
    camera.position.z += dz;
  }
} else {
  if (!blocked(camera.position.x + dx, camera.position.z)) {
    camera.position.x += dx;
  }

  if (!blocked(camera.position.x, camera.position.z + dz)) {
    camera.position.z += dz;
  }
}
// FREE FIRE STYLE CAMERA

if (playerCharacter) {
  const distance = 3;

  camera.position.set(
    playerCharacter.position.x +
      Math.sin(yaw) * distance * Math.cos(pitch),

    playerCharacter.position.y + 2.1 +
      Math.sin(pitch) * distance,

    playerCharacter.position.z +
      Math.cos(yaw) * distance * Math.cos(pitch)
  );

  camera.lookAt(
    playerCharacter.position.x,
    playerCharacter.position.y + 1.2,
    playerCharacter.position.z
  );
}

// REALISTIC WALK / RUN SPEED SYNC

if (runAction) {
  runAction.timeScale = 1.8;
}
// CHARACTER WALK / RUN ANIMATION

const isMoving =
  keys.w || keys.s || keys.a || keys.d;
// NATURAL BODY MOVEMENT
if (playerCharacter) {
const bounce = isMoving
  ? Math.abs(Math.sin(performance.now() * (running ? 0.018 : 0.012))) * (running ? 0.055 : 0.035)
  : 0;
  playerCharacter.position.y =
    playerCharacter.userData.baseY + bounce;
}
if (isMoving && running) {
  playCharacterAction(runAction);
} 
else if (isMoving) {
  playCharacterAction(walkAction);
} 
else {
  playCharacterAction(idleAction);
}
// NATURAL BODY MOVEMENT
if (isMoving && accountData.gender !== "female") {
  const t = performance.now() * 0.001;

  if (spineBone) {
    spineBone.rotation.z = Math.sin(t * 5) * 0.008;
  }

  if (headBone) {
    headBone.rotation.z = Math.sin(t * 2.5) * 0.003;
  }

  if (leftShoulderBone) {
    leftShoulderBone.rotation.z = Math.sin(t * 5) * 0.008;
  }

  if (rightShoulderBone) {
    rightShoulderBone.rotation.z = -Math.sin(t * 5) * 0.008;
  }
  if (leftArmBone) {
  leftArmBone.rotation.x = Math.sin(t * 5) * 0.015;
}

if (rightArmBone) {
  rightArmBone.rotation.x = -Math.sin(t * 5) * 0.015;
}
}
if (playerMixer) {
  playerMixer.update(delta);
}
// CHECK STORE ENTRY

if (playerCharacter) {
  const x = playerCharacter.position.x;
  const z = playerCharacter.position.z;

  const insideStore =
    x > -11.35 && x < 11.35 &&
    z > -11.35 && z < 11.35;

  if (insideStore && !wasInsideStore) {
    welcomeMessage.style.display = "block";

    clearTimeout(welcomeTimer);

    welcomeTimer = setTimeout(() => {
      welcomeMessage.style.display = "none";
    }, 3000);
  }

  wasInsideStore = insideStore;
}
// AUTOMATIC DOOR OPEN / CLOSE

if (playerCharacter) {
  const x = playerCharacter.position.x;
  const z = playerCharacter.position.z;

  const nearDoor =
    Math.abs(x) < 3.5 &&
    z > 8.5 &&
    z < 15;

  const targetLeft = nearDoor ? -2 : -1;
  const targetRight = nearDoor ? 2 : 1;

  slidingDoorLeft.position.x +=
    (targetLeft - slidingDoorLeft.position.x) * 0.12;

  slidingDoorRight.position.x +=
    (targetRight - slidingDoorRight.position.x) * 0.12;
}
  renderer.render(scene,camera);
}

animate();

// RESIZE
window.addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
// PERMANENT LOCAL ACCOUNT SYSTEM

let chosenPlayerGender = "";

const accountScreen = document.getElementById("accountScreen");

const savedAccount = localStorage.getItem("supermarketAccount");

if (savedAccount) {
  accountScreen.style.display = "none";
} else {
  accountScreen.style.display = "flex";
}

window.selectGender = function(gender) {
  chosenPlayerGender = gender;
  alert(gender === "male" ? "Boy selected!" : "Girl selected!");
};
window.createAccount = async function() {
  const name = document.getElementById("playerName").value.trim();
  const id = document.getElementById("playerID").value.trim();

  if (!name || !id || !chosenPlayerGender) {
    alert("Name, Game ID aur Character select karo!");
    return;
  }

  const account = {
    name: name,
    id: id,
    gender: chosenPlayerGender
  };

  localStorage.setItem(
    "supermarketAccount",
    JSON.stringify(account)
  );
  // LANDSCAPE FULLSCREEN
  try {
    await document.documentElement.requestFullscreen();
    await screen.orientation.lock("landscape");
  } catch (error) {
    console.log("Landscape not supported");
  }
  location.reload();
};
