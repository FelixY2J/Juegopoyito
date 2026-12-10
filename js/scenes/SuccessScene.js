
class SuccessScene extends Phaser.Scene {

    constructor() {
        super("SuccessScene");
    }

    create() {

        document.body.classList.remove("playing");

        this.add.rectangle(
            400, 300, 800, 600, 0xdaf5df
        );

        this.add.text(400, 145, "¡FELICIDADES!", {
            fontSize: "55px",
            fontStyle: "bold",
            color: "#248344"
        }).setOrigin(0.5);

        this.add.text(400, 235, "¡Conseguiste todos los puntos!", {
            fontSize: "27px",
            color: "#263449"
        }).setOrigin(0.5);

        const score = this.registry.get("finalScore") || 0;
        const total = this.registry.get("finalTotal") || 5;
        const time = this.registry.get("finalTime") || 0;

        this.add.text(
            400, 310,
            "Puntos: " + score + " / " + total +
            "\nTiempo restante: " + time + " segundos",
            {
                fontSize: "24px",
                align: "center",
                color: "#263449",
                lineSpacing: 12
            }
        ).setOrigin(0.5);

        this.createButton(
            400, 430,
            "VOLVER A JUGAR",
            () => this.scene.start("DifficultyScene")
        );

        this.createButton(
            400, 505,
            "MENÚ PRINCIPAL",
            () => this.scene.start("MenuScene")
        );
    }

    createButton(x, y, label, callback) {

        const button = this.add.text(x, y, label, {
            fontSize: "22px",
            fontStyle: "bold",
            color: "#ffffff",
            backgroundColor: "#278348",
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
