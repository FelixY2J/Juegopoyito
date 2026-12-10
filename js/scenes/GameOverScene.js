
class GameOverScene extends Phaser.Scene {

    constructor() {
        super("GameOverScene");
    }

    create() {

        document.body.classList.remove("playing");

        this.add.rectangle(
            400, 300, 800, 600, 0xf8dddd
        );

        this.add.text(400, 145, "¡SE ACABÓ EL TIEMPO!", {
            fontSize: "43px",
            fontStyle: "bold",
            color: "#bd3030"
        }).setOrigin(0.5);

        this.add.text(400, 235, "¡No te rindas! Puedes intentarlo otra vez.", {
            fontSize: "23px",
            color: "#263449"
        }).setOrigin(0.5);

        const score = this.registry.get("finalScore") || 0;
        const total = this.registry.get("finalTotal") || 5;

        this.add.text(
            400, 320,
            "Puntos conseguidos: " + score + " / " + total,
            {
                fontSize: "27px",
                color: "#263449"
            }
        ).setOrigin(0.5);

        this.createButton(
            400, 420,
            "INTENTAR DE NUEVO",
            () => this.scene.start("DifficultyScene")
        );

        this.createButton(
            400, 500,
            "MENÚ PRINCIPAL",
            () => this.scene.start("MenuScene")
        );
    }

    createButton(x, y, label, callback) {

        const button = this.add.text(x, y, label, {
            fontSize: "22px",
            fontStyle: "bold",
            color: "#ffffff",
            backgroundColor: "#b83a3a",
            padding: { x: 22, y: 13 }
        }).setOrigin(0.5);

        button.setInteractive({ useHandCursor: true });

        button.on("pointerover", () => {
            button.setScale(1.06);
        });

        button.on("pointerout", () => {
            button.setScale(1);
        });

        button.on("pointerdown", callback);
    }
}
