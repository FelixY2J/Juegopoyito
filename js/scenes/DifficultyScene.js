
class DifficultyScene extends Phaser.Scene {

    constructor() {
        super("DifficultyScene");
    }

    create() {

        document.body.classList.remove("playing");

        this.add.rectangle(
            400, 300, 800, 600, 0xf3f5f8
        );

        this.add.text(400, 90, "ELIGE LA DIFICULTAD", {
            fontSize: "38px",
            fontStyle: "bold",
            color: "#263449"
        }).setOrigin(0.5);

        this.createDifficultyButton(
            400, 220,
            "PAPITA",
            "15 segundos",
            15,
            0x31965b
        );

        this.createDifficultyButton(
            400, 330,
            "MASOMENOS",
            "10 segundos",
            10,
            0xd99b28
        );

        this.createDifficultyButton(
            400, 440,
            "LOKURAH",
            "5 segundos",
            5,
            0xc83e45
        );

        this.add.text(400, 550, "Volver al menú", {
            fontSize: "20px",
            color: "#263449"
        }).setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on("pointerdown", () => {
                this.scene.start("MenuScene");
            });
    }

    createDifficultyButton(x, y, name, timeText, seconds, color) {

        const button = this.add.text(
            x, y,
            name + "\n" + timeText,
            {
                fontSize: "25px",
                fontStyle: "bold",
                align: "center",
                color: "#ffffff",
                backgroundColor: Phaser.Display.Color.IntegerToColor(color).rgba,
                padding: {
                    x: 35,
                    y: 13
                }
            }
        ).setOrigin(0.5);

        button.setInteractive({ useHandCursor: true });

        button.on("pointerover", () => {
            button.setScale(1.06);
        });

        button.on("pointerout", () => {
            button.setScale(1);
        });

        button.on("pointerdown", () => {

            this.registry.set("selectedDifficulty", {
                name: name,
                seconds: seconds
            });

            // Si no se eligió personaje, Poyo será el predeterminado.
            if (!this.registry.get("selectedCharacter")) {
                this.registry.set("selectedCharacter", "poyo");
            }

            this.scene.start("GameScene");
        });
    }
}
