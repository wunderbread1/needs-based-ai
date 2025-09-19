class Action{
    constructor(name){
        this.name = name;
        this.started = false;
        this.finished = false;
    }
    onStart(entity){

    }
    update(entity, dt) {
    
        if (this.finished) return;
    
        if (!this.started) {
            this.onStart(entity);
            this.started = true;
        }

        this.onUpdate(entity, dt);

        if (this.checkComplete(entity)) {
            this.finished = true;
            this.onFinish(entity);
        }
  }
    checkComplete(entity) { return true; }
    onFinished(entity){

    }
}
class MoveAction extends Action {
  constructor(x, y) {
    super("move");
    this.targetDestination = { x, y };
  }

  onStart(entity) {
    entity.setTargetDestination(this.targetDestination.x, this.targetDestination.y);
  }

  onUpdate(entity, dt) {
    entity.moveToDestination(dt);
  }

  checkComplete(entity) {
    return entity.targetDestination === null;
  }

  onFinish(entity) {
    console.log("Move complete.");
  }
}
class WanderAction extends Action {
  constructor(){
    super("wander");
  }

  onStart(entity){
    let canvas = document.getElementById("gameCanvas");
    let x = Math.random() * canvas.width;
    let y = Math.random() * canvas.height;

    entity.setTargetDestination(x,y);
  }
  onUpdate(entity, dt){
    entity.moveToDestination(dt);
  }
  checkComplete(entity) {
    return entity.targetDestination === null;
  }
  onFinish(entity){

  }
}
class InteractAction extends Action {
  constructor(worldObject){
    super("interact")
    this.worldObject = worldObject;
  }
  onStart(entity){
    if(!this.worldObject) return;
    
    if (this.worldObject) {
    this.worldObject.interact(entity);
    console.log(`Entity finished interaction.`);
    }
  }
  onUpdate(entity){
    
  }
  checkComplete(entity){
    return true;
  }
  onFinish(entity){
    
  }
}
class AddToInventoryAction extends Action{
  constructor(worldObject){
    super("addToInventory");
    this.worldObject = worldObject;
  }
  onStart(entity){
    entity.addToInventory(this.worldObject.item);
    this.worldObject.Destroy();
  }
  onFinished(entity){
    return true;
  }
}
class FindHomeAction extends Action{
  constructor(structure){
    super("FindHomeAction");
    
  }
}