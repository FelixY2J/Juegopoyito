
class MenuScene extends Phaser.Scene {

    constructor() {
        super("MenuScene");
    }

    preload() {
        this.load.image("fondo-menu", "assets/fondos/menu.png");
    }

    create() {

        document.body.classList.remove("playing");

        // Fondo de respaldo
        this.add.rectangle(
            400, 300, 800, 600, 0xdcecf5
        );

        // Imagen de fondo, si se pudo cargar
        if (this.textures.exists("fondo-menu")) {

            this.add.image(400, 300, "fondo-menu")
                .setDisplaySize(800, 600);

        }

        // Capa para mejorar la lectura
        this.add.rectangle(
            400, 300, 800, 600, 0x10243b, 0.35
        );

        this.add.text(400, 125, "Quisiera yo uno naranja", {
            fontSize: "54px",
            fontStyle: "bold",
            color: "#ffffff",
            stroke: "#263449",
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(400, 195, "mmm", {
            fontSize: "22px",
            color: "#ffffff",
            stroke: "#263449",
            strokeThickness: 3
        }).setOrigin(0.5);

        this.createButton(
            400, 330,
            "INICIAR JUEGO",
            () => this.scene.start("DifficultyScene")
        );

        this.createButton(
            400, 410,
            "ELEGIR PERSONAJE",
            () => this.scene.start("CharacterScene")
        );

        this.add.text(400, 550, "© Juegopoyito", {
            fontSize: "15px",
            color: "#ffffff"
        }).setOrigin(0.5);
    }

    createButton(x, y, label, callback) {

        const button = this.add.text(x, y, label, {
            fontSize: "25px",
            fontStyle: "bold",
            color: "#ffffff",
            backgroundColor: "#263f60",
            padding: {
                x: 25,
                y: 15
            }
        }).setOrigin(0.5);

        button.setInteractive({ useHandCursor: true });

        button.on("pointerover", () => {
            button.setStyle({ backgroundColor: "#416b94" });
        });

        button.on("pointerout", () => {
            button.setStyle({ backgroundColor: "#263f60" });
        });

        button.on("pointerdown", callback);
    }
}
