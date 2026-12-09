
/*
==================================================
                ESCENA PRINCIPAL
==================================================
*/

class GameScene extends Phaser.Scene {

    constructor() {

        super("GameScene");

    }


    /*
    ==============================================
                    PRELOAD
    ==============================================

    Cargamos las seis imágenes del personaje.
    */

    preload() {

        // ARRIBA IZQUIERDA
        this.load.image(
            "arriba-izquierda",
            "assets/poyuelo-arriba-izquierda.png"
        );

        // IZQUIERDA
        this.load.image(
            "izquierda",
            "assets/poyuelo-izquierda.png"
        );

        // ABAJO IZQUIERDA
        this.load.image(
            "abajo-izquierda",
            "assets/poyuelo-abajo-izquierda.png"
        );

        // ARRIBA DERECHA
        this.load.image(
            "arriba-derecha",
            "assets/poyuelo-arriba-derecha.png"
        );

        // DERECHA
        this.load.image(
            "derecha",
            "assets/poyuelo-derecha.png"
        );

        // ABAJO DERECHA
        this.load.image(
            "abajo-derecha",
            "assets/poyuelo-abajo-derecha.png"
        );

    }


    /*
    ==============================================
                    CREATE
    ==============================================

    Creamos al poyuelo, controles, objetos
    y contador.
    */

    create() {


        // ----------------------------------------
        // CONFIGURACIÓN DEL poyuelo
        // ----------------------------------------

        // Posición inicial del personaje.
        const posicionX = 400;
        const posicionY = 300;

        // Orientación inicial: izquierda.
        this.player = this.physics.add.image(
            posicionX,
            posicionY,
            "izquierda"
        );

        // Tamaño del personaje.
        this.player.setDisplaySize(48, 48);

        // Impedimos salir del escenario.
        this.player.setCollideWorldBounds(true);

        // Desactivamos la gravedad.
        this.player.body.setAllowGravity(false);


        // ----------------------------------------
        // CONFIGURACIÓN DEL TECLADO
        // ----------------------------------------

        this.keys = this.input.keyboard.addKeys({

            up: Phaser.Input.Keyboard.KeyCodes.W,

            down: Phaser.Input.Keyboard.KeyCodes.S,

            left: Phaser.Input.Keyboard.KeyCodes.A,

            right: Phaser.Input.Keyboard.KeyCodes.D

        });


        // Velocidad del poyuelo.
        this.speed = 200;


        // ----------------------------------------
        // CONTADOR DE OBJETOS
        // ----------------------------------------

        // Inicializamos el contador.
        this.score = 0;

        // Creamos el texto del contador.
        this.counterText = this.add.text(

            20,
            20,

            "Naranjas mmm: 0 / 5",

            {

                fontSize: "24px",

                color: "#000000",

                fontFamily: "Arial"

            }

        );

        // Mantenemos el contador fijo en pantalla.
        this.counterText.setScrollFactor(0);


        // ----------------------------------------
        // CREACIÓN DE OBJETOS RECOLECTABLES
        // ----------------------------------------

        // Grupo que almacenará los cinco objetos.
        this.collectibles = this.physics.add.group();

        // Almacenamos las posiciones utilizadas.
        const positions = [];

        // Creamos cinco objetos.
        for (let i = 0; i < 5; i++) {

            let x;
            let y;

            let validPosition = false;


            // Buscamos una posición disponible.
            while (!validPosition) {

                // Generamos coordenadas aleatorias.
                x = Phaser.Math.Between(40, 760);

                y = Phaser.Math.Between(40, 560);


                // Comprobamos la distancia respecto
                // al punto inicial del poyuelo.
                const distanceFromPlayer =
                    Phaser.Math.Distance.Between(
                        x,
                        y,
                        posicionX,
                        posicionY
                    );


                validPosition = distanceFromPlayer > 80;


                // Evitamos que los objetos aparezcan
                // demasiado cerca unos de otros.
                for (const position of positions) {

                    const distance =
                        Phaser.Math.Distance.Between(
                            x,
                            y,
                            position.x,
                            position.y
                        );

                    if (distance < 60) {

                        validPosition = false;

                        break;

                    }

                }

            }


            // Guardamos las coordenadas.
            positions.push({ x, y });


            // Creamos un círculo amarillo.
            const object = this.add.circle(

                x,
                y,

                12,

                0xffcc00

            );


            // Agregamos física al objeto.
            this.physics.add.existing(object);

            // Evitamos que la gravedad lo afecte.
            object.body.setAllowGravity(false);

            // Evitamos que el objeto se mueva.
            object.body.setImmovable(true);

            // Lo incorporamos al grupo.
            this.collectibles.add(object);

        }


        // ----------------------------------------
        // DETECCIÓN DE COLISIONES
        // ----------------------------------------

        // Cuando el poyuelo toca un objeto,
        // ejecutamos collectObject().
        this.physics.add.overlap(

            this.player,

            this.collectibles,

            this.collectObject,

            null,

            this

        );

    }


    /*
    ==============================================
                    UPDATE
    ==============================================

    Detectamos las teclas presionadas y
    aplicamos el movimiento del poyuelo.
    */

    update() {


        // ----------------------------------------
        // VARIABLES DE MOVIMIENTO
        // ----------------------------------------

        let velocityX = 0;

        let velocityY = 0;


        // ----------------------------------------
        // DETECCIÓN HORIZONTAL
        // ----------------------------------------

        if (this.keys.left.isDown) {

            velocityX = -1;

        }

        else if (this.keys.right.isDown) {

            velocityX = 1;

        }


        // ----------------------------------------
        // DETECCIÓN VERTICAL
        // ----------------------------------------

        if (this.keys.up.isDown) {

            velocityY = -1;

        }

        else if (this.keys.down.isDown) {

            velocityY = 1;

        }


        // ----------------------------------------
        // ORIENTACIÓN DEL PERSONAJE
        // ----------------------------------------

        // Solamente cambiamos la imagen cuando
        // existe movimiento.

        if (velocityX !== 0 || velocityY !== 0) {


            // ARRIBA IZQUIERDA
            if (
                velocityX === -1 &&
                velocityY === -1
            ) {

                this.player.setTexture("arriba-izquierda");

            }


            // ARRIBA DERECHA
            else if (
                velocityX === 1 &&
                velocityY === -1
            ) {

                this.player.setTexture("arriba-derecha");

            }


            // ABAJO IZQUIERDA
            else if (
                velocityX === -1 &&
                velocityY === 1
            ) {

                this.player.setTexture("abajo-izquierda");

            }


            // ABAJO DERECHA
            else if (
                velocityX === 1 &&
                velocityY === 1
            ) {

                this.player.setTexture("abajo-derecha");

            }


            // IZQUIERDA
            else if (velocityX === -1) {

                this.player.setTexture("izquierda");

            }


            // DERECHA
            else if (velocityX === 1) {

                this.player.setTexture("derecha");

            }

        }


        // ----------------------------------------
        // NORMALIZACIÓN DEL MOVIMIENTO
        // ----------------------------------------

        // Creamos un vector con la dirección.
        const direction = new Phaser.Math.Vector2(

            velocityX,

            velocityY

        );


        // Evitamos que el movimiento diagonal
        // sea más rápido que el movimiento recto.
        if (direction.length() > 0) {

            direction.normalize();

        }


        // ----------------------------------------
        // APLICAR VELOCIDAD
        // ----------------------------------------

        this.player.body.setVelocity(

            direction.x * this.speed,

            direction.y * this.speed

        );

    }


    /*
    ==============================================
                RECOLECCIÓN DE OBJETOS
    ==============================================

    Se ejecuta cuando el poyuelo toca
    uno de los objetos amarillos.
    */

    collectObject(player, object) {


        // Desactivamos el cuerpo físico.
        object.body.enable = false;

        // Ocultamos el objeto.
        object.setVisible(false);


        // Aumentamos el contador.
        this.score++;


        // Actualizamos el texto.
        this.counterText.setText(

            "naranjas amamam: " + this.score + " / 5"

        );


        // ----------------------------------------
        // COMPROBAR CONDICIÓN DE VICTORIA
        // ----------------------------------------

        if (this.score >= 5) {

            // Cambiamos a la pantalla de éxito.
            this.scene.start("SuccessScene");

        }

    }

}


/*
==================================================
                CONFIGURACIÓN PHASER
==================================================
*/

const config = {

    // Selección automática del renderizador.
    type: Phaser.AUTO,

    // Dimensiones del escenario.
    width: 800,

    height: 600,

    // Fondo blanco.
    backgroundColor: "#ffffff",

    // Configuración de físicas.
    physics: {

        default: "arcade",

        arcade: {

            debug: false

        }

    },

    // Escenas disponibles.
    scene: [

        GameScene,

        SuccessScene

    ],

    // Contenedor del videojuego.
    parent: "game"

};


// Iniciamos Phaser.
const game = new Phaser.Game(config);
