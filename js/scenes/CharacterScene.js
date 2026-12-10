
class CharacterScene extends Phaser.Scene {

    constructor() {
        super("CharacterScene");
    }

    preload() {

        this.load.image(
            "poyo-preview",
            "assets/personajes/poyo/izquierda.png"
        );

        this.load.image(
            "pinwino-preview",
            "assets/personajes/pinwino/derecha.png"
        );

    }

    create() {

        document.body.classList.remove("playing");

        this.add.rectangle(
            400, 300, 800, 600, 0xf3f5f8
        );

        this.add.text(400, 65, "ELIGE TU PERSONAJE", {
            fontSize: "36px",
            fontStyle: "bold",
            color: "#263449"
        }).setOrigin(0.5);

        // Tarjeta de Poyo
        this.add.rectangle(
            245, 285, 250, 300, 0xffffff
        ).setStrokeStyle(4, 0x4b9b65);

        if (this.textures.exists("poyo-preview")) {

            this.add.image(245, 245, "poyo-preview")
                .setDisplaySize(115, 115);

        }

        this.add.text(245, 345, "POYO", {
            fontSize: "30px",
            fontStyle: "bold",
            color: "#263449"
        }).setOrigin(0.5);

        this.add.text(245, 385, "Disponible", {
            fontSize: "18px",
            color: "#34804c"
        }).setOrigin(0.5);

        this.createButton(
            245, 460, "ELEGIR",
            () => {
                this.registry.set("selectedCharacter", "poyo");
                this.scene.start("DifficultyScene");
            }
        );

        // Tarjeta de Pinwino
        this.add.rectangle(
            555, 285, 250, 300, 0xffffff
        ).setStrokeStyle(4, 0x9ba6b5);

        if (this.textures.exists("pinwino-preview")) {

            this.add.image(555, 245, "pinwino-preview")
                .setDisplaySize(115, 115);

        }

        this.add.text(555, 345, "PINWINO", {
            fontSize: "30px",
            fontStyle: "bold",
            color: "#263449"
        }).setOrigin(0.5);

        this.add.text(555, 385, "Próximamente", {
            fontSize: "18px",
            color: "#8a6470"
        }).setOrigin(0.5);

        this.createButton(
            555, 460, "BLOQUEADO",
            () => {}
        );

        this.add.text(400, 555, "Volver al menú", {
            fontSize: "20px",
            color: "#263449"
        }).setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on("pointerdown", () => {
                this.scene.start("MenuScene");
            });
    }

    createButton(x, y, label, callback) {

        const button = this.add.text(x, y, label, {
            fontSize: "19px",
            fontStyle: "bold",
            color: "#ffffff",
            backgroundColor: "#34465f",
            padding: { x: 18, y: 12 }
        }).setOrigin(0.5);

        button.setInteractive({ useHandCursor: true });
        button.on("pointerdown", callback);
    }
}
