class Entity extends GameObject{
    constructor(name, x, y, width = 25, height = 25){
        super(name, x, y, width, height)
        this.canMove = true;
        this.area = 100; //TODO: The area an entity is allowed to search for an Advertisement
        this.speed = 100; //The speed an entity moves
        this.targetDestination = null;
        this.target = null; //The targetted object
        this.actionQueue = []; //Actions for an entity to perfom
        this.inventory = [];
        this.home = null; //Tie home to a hidden need like hashome(?)
        this.currentAction = null;
        this.personality = null;
        this.needs = {
        }
    }
    //Does the entity have a target?
    get hasTarget() {
      return this.target !== null;
    }
    createNeed(needName, maxAmount, decayRate){
      let dec = decayRate;
      if(this.personality){
        dec *= this.personality.getDecayModifier(needName);
      }
      const newNeed = new Need(needName, maxAmount, dec);
      this.needs[needName] = newNeed;
    }
    generatePersonality(fromTemplate){
      if(!fromTemplate){
        this.personality = PersonalityFactory.random();
      }
      else{
        this.personality = fromTemplate;
      }

    }
    update(dt){
      if(this.needs != null)
        Object.values(this.needs).forEach(need => need.update(dt));
      
      if(!this.currentAction && this.actionQueue.length === 0){
        this.decideNextAction();
      }
      
      if (!this.currentAction && this.actionQueue.length > 0) {
        this.currentAction = this.actionQueue.shift();
      }

      if (this.currentAction) {
        this.currentAction.update(this, dt);

        if (this.currentAction.finished) {
          this.currentAction = null;
        }
      }

    }
    setTargetDestination(x, y){
      this.targetDestination = {x, y};
      console.log("Destination set: (" + x + ", " + y + ').');
    }
    moveToDestination(dt){
      if(!this.targetDestination) return;
        
       const dx = this.targetDestination.x - (this.x + this.width/2);
       const dy = this.targetDestination.y - (this.y + this.height/2);
        
       const dist = Math.hypot(dx,dy);

       if(dist < 1){
        this.targetDestination = null;
        return;
      }

      const dirX = dx / dist;
      const dirY = dy/dist;

      this.x += dirX * this.speed * dt;
      this.y += dirY * this.speed * dt;
    }
  addToInventory(item){
    this.inventory.push(item);
  }
  removeFromInventory(item){
    this.inventory.splice(item, 1);
  }
  decideNextAction() {
    const needThreshold = 0.8;
    const candidates = [];

    for (const need of Object.values(this.needs)) {
      if (need.normalized < needThreshold){
        for (const obj of gameObjects) {
          if(!(obj instanceof WorldObject)) continue;
          console.log(obj.name);
          for (const ad of Object.values(obj.advertisements)) {
            if(!obj.flaggedForDelete){
              const reward = ad.reward[need.name];
        
              if (reward > 0) {
                const dx = obj.x - this.x;
                const dy = obj.y - this.y;
                const dist = Math.hypot(dx, dy);
                candidates.push({ need, ad, dist });
              }
            }
          }
        }
      }
    }

  if (candidates.length === 0) return;

  // Pick most urgent + nearest
  candidates.sort((a, b) => {
    const aScore = a.need.normalized * 10 + a.dist;
    const bScore = b.need.normalized * 10 + b.dist;
    return aScore - bScore;
  });

  const best = candidates[0];

  this.queueAction(new MoveAction(best.ad.source.x, best.ad.source.y));
  this.queueAction(new InteractAction(best.ad.source));
}

    queueAction(action){
      this.actionQueue.push(action);
    }
    draw(ctx) {
      if (this.visible === false) return;
      ctx.fillStyle = this.color || (this.selected ? "lime" : "gray");
      ctx.fillRect(this.x - camera.x, this.y - camera.y, this.width, this.height);
      //draw selection outline
      if (this.selected) {
        ctx.strokeStyle = "yellow";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - camera.x, this.y - camera.y, this.width, this.height);
      }
    }
}
class Item {
  constructor(name, description, ID = 0){
    this.name = name;
    this.description = description;
    this.id = ID;
    this.reward = null;
  }
  addReward(reward){
    this.reward = reward;
  }
}
class Need {
    constructor(name, maxAmount, decay, startingAmount){
        this.name = name;
        this.visible = false;
        this.maxAmount = maxAmount;
        this.currentAmount = maxAmount;
        //this.currentAmount = startingAmount;
        this.decay = decay;
        this.canDecay = true;
    }
    setCanDecay(value){
      this.canDecay = value;
    }
    setAmount(value){
      this.currentAmount = value;
    }
    increase(amount){
        this.currentAmount += amount;
        if(this.currentAmount > this.maxAmount){
            this.currentAmount = this.maxAmount;
        }
    }
    get normalized(){
        return this.currentAmount / this.maxAmount;
    }
    update(dt){
      if(this.canDecay){
        this.currentAmount -= this.decay * dt;
        if (this.currentAmount < 0) this.currentAmount = 0;
      }
    }
}
const PersonalityFactory = {
  random(){
    return new Personality({hunger: Math.random() *1.5 + 0.5},{hunger: Math.random()*2});
  },
  fromTemplate(name){
     const templates = {
      glutton: new Personality({ hunger: 2 }, { hunger: 1.5 }),
      lazy: new Personality({ entertainment: 0.3 }, { entertainment: 2 }),
    };
    return templates[name] ?? PersonalityFactory.random();
  }
}