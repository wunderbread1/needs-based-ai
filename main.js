const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const WORLD_WIDTH = 1000;
const WORLD_HEIGHT = 1000;

let randomFoodFrequency = 1000;
let timer = 0;
let lastTime = 0;
let gameWorldTime = 0;
let gameDay = 0;
let isNight = false;

const gameObjects = [];
const worldRemoveQueue = [];
const selectedEntities = [];

const camera = {
  x:0,
  y:0,
  speed:300, //pixels per second
}
const keys = {};

document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

function updateCamera(dt) {
  if (keys["ArrowUp"] || keys["w"]) camera.y -= camera.speed * dt;
  if (keys["ArrowDown"] || keys["s"]) camera.y += camera.speed * dt;
  if (keys["ArrowLeft"] || keys["a"]) camera.x -= camera.speed * dt;
  if (keys["ArrowRight"] || keys["d"]) camera.x += camera.speed * dt;

  // Optional clamp
  camera.x = Math.max(0, Math.min(camera.x, WORLD_WIDTH - canvas.width));
  camera.y = Math.max(0, Math.min(camera.y, WORLD_HEIGHT - canvas.height));
}


const unit = new Entity("unit", 100, 100);
//unit.setTargetDestination(300, 300);
unit.createNeed("hunger", 100, 1);
unit.generatePersonality();
unit.createNeed("thirst", 100, 1);
unit.createNeed("home", 100, 0, 1);
unit.needs["home"].setAmount(0);
unit.queueAction(new WanderAction());
unit.setColor("gray");
gameObjects.push(unit);

const waterHole = new WorldObject("water", 50, 50);
waterHole.createCustomAdvertisement("Drink", new RestoreNeedAdvertisement(waterHole, "Drink", {"thirst": 5}));
waterHole.setDestroyOnUse(false);
waterHole.setColor("cyan");
gameObjects.push(waterHole);

const hut = new Structure("hut", 700, 100, 50, 50, "violet");
hut.setColor("violet");
gameObjects.push(hut);

function gameLoop(timestamp) {
  const deltaTime = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  timer++;
  if(timer >= randomFoodFrequency){
    let wo = new WorldObject("food", Math.random() * WORLD_WIDTH, Math.random() * WORLD_HEIGHT);
    wo.createCustomAdvertisement("Eat", new RestoreNeedAdvertisement(wo, "Eat", {"hunger": 40}));
    gameObjects.push(wo);
    timer = 0;
  }
  updateCamera(deltaTime);
  update(deltaTime);
  render();
  for (const doomed of worldRemoveQueue) {
    const i = gameObjects.indexOf(doomed);
    if (i !== -1) gameObjects.splice(i, 1);
  }
  worldRemoveQueue.length = 0;
  //console.log(gameObjects);
  updateSidebarUI();
  requestAnimationFrame(gameLoop);
  if(contextmenu.visible){
    updateContextMenu();
  }
}

function update(dt) {
  for (const go of gameObjects) {
    go.update(dt);
    if(go.flaggedForDelete || go.delFlag){
      worldRemoveQueue.push(go);
    }
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  for (const go of gameObjects){
    go.draw(ctx);
  }
}

requestAnimationFrame(gameLoop);
canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  selectedEntities.length = 0;
  contextmenu.visible = false;

  gameObjects.forEach(entity => {
    if (!(entity instanceof Entity)) return;
    const inside = mx >= entity.x && mx <= entity.x + entity.width &&
                   my >= entity.y && my <= entity.y + entity.height;
    entity.setSelected(inside);
    if(entity.selected) selectedEntities.push(entity);
    console.log(selectedEntities);
  });
});
canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    
    contextmenu.x = mx;
    contextmenu.y = my;
    contextmenu.visible = true;

    if(selectedEntities.length >= 1){
      selectedEntities.forEach(entity => {
        entity.queueAction(new MoveAction(mx, my));
      });
    }
  });

function updateSidebarUI() {
  const container = document.getElementById("entityList");
  container.innerHTML = ""; // Clear previous UI

  gameObjects.forEach((entity, index) => {
    if (!(entity instanceof Entity)) return;
    const div = document.createElement("div");
    div.className = "entity";

    const title = document.createElement("strong");
    title.innerText = `Entity #${index}`;
    div.appendChild(title);

    for (const [needName, need] of Object.entries(entity.needs)) {
      const needLine = document.createElement("div");
      needLine.className = "need";
      needLine.innerText = `${needName}: ${need.currentAmount.toFixed(1)}/${need.maxAmount}`;
      div.appendChild(needLine);
    }

    container.appendChild(div);
  });
}
let contextmenu = {
  visible: false,
  x: 0,
  y:0,
  options:["Cancel"]
};
function updateContextMenu(){
  if(!contextmenu.visible) return;

  let {x, y, options} = contextmenu;
  let width = 120;
  let itemHeight = 25;

  ctx.fillStyle = "#333";
  ctx.fillRect(x, y, width, options.length * itemHeight);

  ctx.strokeStyle = "#fff";
  ctx.strokeRect(x, y, width, options.length * itemHeight);

  ctx.fillStyle = "#fff";
  ctx.font = "14px sans-serif";

  options.forEach((opt, i) => {
    ctx.fillText(opt, x + 10, y + (i + 1) * itemHeight - 8);
  });
}