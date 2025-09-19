class WorldObject extends GameObject{
    constructor(name, x, y, width = 25, height = 25, color = "brown"){
        super(name, x, y, width, height);
        this.item = null;
        this.destroyOnUse = true;
        
        this.interactions = {

        }
        //The entity should not interract with the advertisement, the interaction should advertise what it does.
        this.advertisements = {
            //Eat: new Advertisement(this, "Eat", {"hunger": 40})
        }
    }
    interact(entity){
        for (const ad of Object.values(this.advertisements)) {
            for (const [needName, reward] of Object.entries(ad.reward)) {
                const need = entity.needs[needName];
                if (need) {
                    ad.onInteracted(entity);
                    //Add destroy here
                    if(this.destroyOnUse){
                        this.destroy();
                    }  
                }     
            }
        }
    }
    createInteraction(name, reward){
        
    }
    addItem(item){
        this.item = item;
    }
    setDestroyOnUse(value){
        this.destroyOnUse = value;
    }
    createAdvertisement(actionName, reward){
        const ad = new Advertisement(this, actionName, reward);
        this.advertisements[actionName] = ad;
    }
    createCustomAdvertisement(actionName, advertisement){
        const ad = advertisement;
        this.advertisements[actionName] = ad;
    }
    setColor(color){
        this.color = color;
    }
    draw(ctx) {
        if (this.visible === false) return;

        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - camera.x, this.y - camera.y, this.width, this.height);
        
        if (this.selected) {
            ctx.strokeStyle = "yellow";
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - camera.x, this.y - camera.y, this.width, this.height);
      }
    }
}
class Interaction{
    constructor(source, interactionName, reward){
        this.source = source;
        this.interactionName = interactionName;
        this.reward = reward;
        this.advertisements = {

        }
    }
    createCustomAdvertisement(actionName, advertisement){
        const ad = advertisement;
        ad.source = this;
        this.advertisements[actionName] = ad;
    }
}
class Advertisement{
    constructor(source, actionName, reward){
        this.source = source;
        this.actionName = actionName;
        //Need -> RewardAmount
        this.reward = reward;
    }
    onInteracted(entity){

    }
}
class RestoreNeedAdvertisement extends Advertisement{
    constructor(source, actionName, reward){
        super(source, actionName, reward);
    }
    onInteracted(entity){
        const needName = Object.keys(this.reward)[0];
        entity.needs[needName].increase(this.reward[needName]);
    }
}