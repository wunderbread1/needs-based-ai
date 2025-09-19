class GameObject{
    constructor(name, x, y, width = 25, height = 25, color = "brown"){
        this.name = name;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.visible = null;
        this.delFlag = false;
        this.selected = false;
        this.solid = false;
    }
    setSelected(selected){
        this.selected = selected;
        this.onSelected();
        this.onDeselect();
    }
    onSelected(){
      if(this.selected === true){

      }
    }
    onDeselect(){
      if(this.selected === false){
        
      }
    }
    setColor(color){
        this.color = color;
    }
    destroy(){
        console.log("destroying " + this);
         if (this.destroyCallback) {
            this.destroyCallback(this);
        }
        this.delFlag = true;
    }
    draw(ctx){

    }
    update(dt){

    }
    get flaggedForDelete(){
        return this.delFlag;
    }
    get center(){
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }
}