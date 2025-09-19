class Structure extends WorldObject{
    constructor(name, x, y, width = 50, height = 50, color = "violet"){
        super(name, x, y, width, height, color);
        this.residents = [];
        this.maxResidents = 4;
    }
    addResident(entity){
        if(this.residents.length < this.maxResidents)
            this.residents.push(entity);
    }
    removeResident(entity) {
        const index = this.residents.indexOf(entity);
        if (index !== -1) {
            this.residents.splice(index, 1);
        }
    }
    draw(ctx) {
        if (this.visible === false) return;

        ctx.fillStyle = this.color || (this.selected ? "lime" : "gray");
        ctx.fillRect(this.x - camera.x, this.y - camera.y, this.width, this.height);

        if (this.selected) {
            ctx.strokeStyle = "yellow";
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - camera.x, this.y - camera.y, this.width, this.height);
        }

        // Optional: Draw resident count
        ctx.fillStyle = "white";
        ctx.font = "12px Arial";
        ctx.fillText(this.residents.length.toString(), this.x - camera.x + 4, this.y - camera.y + 14);
    }
}
class HousingStructure extends Structure {
    constructor(name, x, y) {
        super(name, x, y, 50, 50, "lightblue");
        this.type = "Housing";
    }

    interact(entity) {
        super.interact(entity);
        // Optional: trigger RestAction or refresh needs
        entity.needs.hunger.increase(5); // temporary placeholder
    }
}

class JobStructure extends Structure {
    constructor(name, x, y) {
        super(name, x, y, 50, 50, "orange");
        this.type = "Job";
    }

    interact(entity) {
        super.interact(entity);
        console.log(`${entity.name} starts job duties at ${this.name}`);
        // TODO: assign job tasks
    }
}

class UpgradeStructure extends Structure {
    constructor(name, x, y) {
        super(name, x, y, 50, 50, "green");
        this.type = "Upgrade";
    }

    interact(entity) {
        super.interact(entity);
        entity.speed += 10; // Simple upgrade
        console.log(`${entity.name} upgraded! Speed: ${entity.speed}`);
    }
}