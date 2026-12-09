
/*
==================================================
                ESCENA DE VICTORIA
==================================================
*/

class SuccessScene extends Phaser.Scene {

    constructor() {

        super("SuccessScene");

    }


    create() {


        // ----------------------------------------
        // MENSAJE PRINCIPAL
        // ----------------------------------------

        this.add.text(

            400,
            240,

            "un aplauso caraj0",

            {

                fontSize: "48px",

                color: "#008000",

                fontFamily: "Arial",

                fontStyle: "bold"

            }

        ).setOrigin(0.5);


        // ----------------------------------------
        // MENSAJE SECUNDARIO
        // ----------------------------------------

        this.add.text(

            400,
            310,

            "mmmm naranjas.",

            {

                fontSize: "24px",

                color: "#000000",

                fontFamily: "Arial"

            }

        ).setOrigin(0.5);


        // ----------------------------------------
        // INSTRUCCIONES
        // ----------------------------------------

        this.add.text(

            400,
            390,

            "Presiona ENTER para volver a jugar",

            {

                fontSize: "18px",

                color: "#555555",

                fontFamily: "Arial"

            }

        ).setOrigin(0.5);


        // ----------------------------------------
        // REINICIAR EL VIDEOJUEGO
        // ----------------------------------------

        this.input.keyboard.once(

            "keydown-ENTER",

            () => {

                // Iniciamos nuevamente el juego.
                this.scene.start("GameScene");

            }

        );

    }

}
