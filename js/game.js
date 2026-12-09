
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
    Cargamos las imágenes del personaje.
    */

    preload() {

        this.load.image(
            "arriba-izquierda",
            "assets/poyuelo-arriba-izquierda.png"
        );

        this.load.image(
            "izquierda",
            "assets/poyuelo-izquierda.png"
        );

        this.load.image(
            "abajo-izquierda",
            "assets/poyuelo-abajo-izquierda.png"
        );

        this.load.image(
            "arriba-derecha",
            "assets/poyuelo-arriba-derecha.png"
        );

        this.load.image(
            "derecha",
            "assets/poyuelo-derecha.png"
        );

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

        // POSICIÓN INICIAL DEL poyuelo

        const posicionX = 400;
        const posicionY = 300;

        this.player = this.physics.add.image(
            posicionX,
            posicionY,
            "izquierda"
        );

        this.player.setDisplaySize(48, 48);

        this.player.setCollideWorldBounds(true);

        this.player.body.setAllowGravity(false);

        // VELOCIDAD DEL PERSONAJE

        this.speed = 200;

        // =========================================
        // CONTROLES DE TECLADO
        // =========================================

        this.keys = this.input.keyboard.addKeys({

            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D

        });

        // =========================================
        // CONTROLES TÁCTILES
        // =========================================

        /*
        Guardamos los dedos que están presionando
        botones de la cruceta.

        Esto permite utilizar dos direcciones
        simultáneamente.
        */

        this.activeTouchPointers = new Map();

        this.createTouchControls();

        // =========================================
        // CONTADOR
        // =========================================

        this.score = 0;

        this.counterText = this.add.text(
            20,
            20,
            "naranjas mmm: 0 / 5",
            {
                fontSize: "24px",
                color: "#000000",
                fontFamily: "Arial"
            }
        );

        this.counterText.setScrollFactor(0);

        this.counterText.setDepth(1000);

        // =========================================
        // OBJETOS RECOLECTABLES
        // =========================================

        this.collectibles = this.physics.add.group();

        const positions = [];

        for (let i = 0; i < 5; i++) {

            let x;
            let y;

            let validPosition = false;

            let attempts = 0;

            while (!validPosition && attempts < 500) {

                attempts++;

                x = Phaser.Math.Between(40, 760);

                y = Phaser.Math.Between(40, 560);

                // EVITAR APARICIÓN CERCA DEL poyuelo

                const distanceFromPlayer =
                    Phaser.Math.Distance.Between(
                        x,
                        y,
                        posicionX,
                        posicionY
                    );

                validPosition = distanceFromPlayer > 80;

                // EVITAR OBJETOS DEMASIADO JUNTOS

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

            if (!validPosition) {
                continue;
            }

            positions.push({ x, y });

            const object = this.add.circle(
                x,
                y,
                12,
                0xffcc00
            );

            this.physics.add.existing(object);

            object.body.setAllowGravity(false);

            object.body.setImmovable(true);

            this.collectibles.add(object);

        }

        // =========================================
        // COLISIONES
        // =========================================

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
              CREAR CONTROLES TÁCTILES
    ==============================================
    Conectamos los botones HTML con el poyuelo.
    */

    createTouchControls() {

        // BUSCAR LA CRUCETA EN EL HTML

        this.dpad = document.getElementById("dpad");

        if (!this.dpad) {

            console.warn(
                "No se encontró el contenedor de controles táctiles."
            );

            return;

        }

        // OBTENER TODOS LOS BOTONES DIRECCIONALES

        this.directionButtons =
            this.dpad.querySelectorAll(".direction-button");

        // FUNCIÓN PARA PRESIONAR UN BOTÓN

        this.onTouchStart = (event) => {

            const button = event.target.closest(
                ".direction-button"
            );

            if (!button || !this.dpad.contains(button)) {
                return;
            }

            event.preventDefault();

            const pointerId = event.pointerId;

            // OBTENER DIRECCIÓN DEL BOTÓN

            const x = Number(button.dataset.x);

            const y = Number(button.dataset.y);

            // GUARDAR EL DEDO Y SU DIRECCIÓN

            this.activeTouchPointers.set(
                pointerId,
                { x, y, button }
            );

            // EFECTO VISUAL

            button.classList.add("pressed");

            // CAPTURAR EL DEDO PARA RECIBIR
            // EL EVENTO DE LIBERACIÓN.

            if (button.setPointerCapture) {

                try {

                    button.setPointerCapture(pointerId);

                } catch (error) {

                    // Si no se puede capturar,
                    // los eventos globales siguen activos.

                }

            }

        };

        // FUNCIÓN PARA SOLTAR UN BOTÓN

        this.onTouchEnd = (event) => {

            this.releaseTouchPointer(event.pointerId);

        };

        // REGISTRAR EVENTOS

        this.dpad.addEventListener(
            "pointerdown",
            this.onTouchStart
        );

        this.dpad.addEventListener(
            "pointerup",
            this.onTouchEnd
        );

        this.dpad.addEventListener(
            "pointercancel",
            this.onTouchEnd
        );

        this.dpad.addEventListener(
            "lostpointercapture",
            this.onTouchEnd
        );

        // LIBERAR CONTROLES SI SE CAMBIA DE VENTANA

        this.onWindowBlur = () => {

            this.releaseAllTouchPointers();

        };

        window.addEventListener(
            "blur",
            this.onWindowBlur
        );

        // LIMPIAR EVENTOS CUANDO LA ESCENA TERMINE

        this.events.once("shutdown", () => {

            this.releaseAllTouchPointers();

            this.dpad.removeEventListener(
                "pointerdown",
                this.onTouchStart
            );

            this.dpad.removeEventListener(
                "pointerup",
                this.onTouchEnd
            );

            this.dpad.removeEventListener(
                "pointercancel",
                this.onTouchEnd
            );

            this.dpad.removeEventListener(
                "lostpointercapture",
                this.onTouchEnd
            );

            window.removeEventListener(
                "blur",
                this.onWindowBlur
            );

        });

    }

    /*
    ==============================================
                LIBERAR UN CONTROL
    ==============================================
    */

    releaseTouchPointer(pointerId) {

        const touch = this.activeTouchPointers.get(pointerId);

        if (!touch) {
            return;
        }

        // QUITAR EFECTO VISUAL

        touch.button.classList.remove("pressed");

        // ELIMINAR EL DEDO REGISTRADO

        this.activeTouchPointers.delete(pointerId);

    }

    /*
    ==============================================
              LIBERAR TODOS LOS CONTROLES
    ==============================================
    */

    releaseAllTouchPointers() {

        for (const touch of this.activeTouchPointers.values()) {

            touch.button.classList.remove("pressed");

        }

        this.activeTouchPointers.clear();

    }

    /*
    ==============================================
              OBTENER DIRECCIÓN TÁCTIL
    ==============================================
    Combinamos todas las direcciones presionadas.
    */

    getTouchDirection() {

        let x = 0;

        let y = 0;

        for (const touch of this.activeTouchPointers.values()) {

            x += touch.x;

            y += touch.y;

        }

        // LIMITAR LOS VALORES A -1, 0 O 1

        x = Math.sign(x);

        y = Math.sign(y);

        return { x, y };

    }

    /*
    ==============================================
                    UPDATE
    ==============================================
    Calculamos el movimiento del personaje.
    */

    update() {

        // =========================================
        // DIRECCIÓN DEL TECLADO
        // =========================================

        let keyboardX = 0;

        let keyboardY = 0;

        if (this.keys.left.isDown) {
            keyboardX--;
        }

        if (this.keys.right.isDown) {
            keyboardX++;
        }

        if (this.keys.up.isDown) {
            keyboardY--;
        }

        if (this.keys.down.isDown) {
            keyboardY++;
        }

        // =========================================
        // DIRECCIÓN TÁCTIL
        // =========================================

        const touch = this.getTouchDirection();

        // =========================================
        // COMBINAR AMBOS CONTROLES
        // =========================================

        let velocityX = Math.max(
            -1,
            Math.min(1, keyboardX + touch.x)
        );

        let velocityY = Math.max(
            -1,
            Math.min(1, keyboardY + touch.y)
        );

        // =========================================
        // ORIENTACIÓN DEL PERSONAJE
        // =========================================

        if (velocityX !== 0 || velocityY !== 0) {

            // DIAGONAL ARRIBA IZQUIERDA

            if (velocityX === -1 && velocityY === -1) {

                this.player.setTexture("arriba-izquierda");

            }

            // DIAGONAL ARRIBA DERECHA

            else if (velocityX === 1 && velocityY === -1) {

                this.player.setTexture("arriba-derecha");

            }

            // DIAGONAL ABAJO IZQUIERDA

            else if (velocityX === -1 && velocityY === 1) {

                this.player.setTexture("abajo-izquierda");

            }

            // DIAGONAL ABAJO DERECHA

            else if (velocityX === 1 && velocityY === 1) {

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

            /*
            IMPORTANTE:

            Para arriba y abajo conservamos la
            última textura porque todavía no
            tenemos imágenes rectas de esas vistas.
            */

        }

        // =========================================
        // NORMALIZAR MOVIMIENTO
        // =========================================

        const direction = new Phaser.Math.Vector2(
            velocityX,
            velocityY
        );

        if (direction.length() > 0) {

            direction.normalize();

        }

        // =========================================
        // APLICAR VELOCIDAD
        // =========================================

        this.player.body.setVelocity(
            direction.x * this.speed,
            direction.y * this.speed
        );

    }

    /*
    ==============================================
                RECOLECCIÓN DE OBJETOS
    ==============================================
    */

    collectObject(player, object) {

        // DESACTIVAR COLISIÓN

        object.body.enable = false;

        // OCULTAR OBJETO

        object.setVisible(false);

        // AUMENTAR CONTADOR

        this.score++;

        this.counterText.setText(
            "naranjas mmm: " + this.score + " / 5"
        );

        // COMPROBAR VICTORIA

        if (this.score >= 5) {

            this.releaseAllTouchPointers();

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

    type: Phaser.AUTO,

    width: 800,

    height: 600,

    backgroundColor: "#ffffff",

    physics: {

        default: "arcade",

        arcade: {
            debug: false
        }

    },

    scene: [
        GameScene,
        SuccessScene
    ],

    parent: "game"

};

// INICIAR VIDEOJUEGO

const game = new Phaser.Game(config);
