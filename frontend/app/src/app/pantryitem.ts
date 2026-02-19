export class Pantryitem {
    id: number;
    name: string;
    image: string;
    nt_fact: string;
    

    constructor(id: number, name: string, image: string, nt_fact: string) {
        this.id = id;
        this.name = name;
        this.image = image;
        this.nt_fact = nt_fact;
    }
}
