
class GameScene extends Phaser.Scene {

    constructor() {
        super("GameScene");
    }

    // =========================================
    // CARGAR RECURSOS
    // =========================================

    preload() {

        const base = "assets/personajes/poyo/";

        // Sprites de Poyo
        this.load.image("arriba-izquierda", base + "arriba-izquierda.png");
        this.load.image("izquierda", base + "izquierda.png");
        this.load.image("abajo-izquierda", base + "abajo-izquierda.png");

        this.load.image("arriba-derecha", base + "arriba-derecha.png");
        this.load.image("derecha", base + "derecha.png");
        this.load.image("abajo-derecha", base + "abajo-derecha.png");

        // Imagen del objeto recolectable
        this.load.image("punto", "assets/objetos/punto.png");
    }

    // =========================================
    // INICIAR ESCENA
    // =========================================

    create() {

        document.body.classList.add("playing");

        // Configuración de partida
        this.score = 0;
        this.totalObjects = 5;
        this.speed = 200;
        this.gameFinished = false;

        // Obtener dificultad seleccionada
        const difficulty =
            this.registry.get("selectedDifficulty") || {
                name: "PAPITA",
                seconds: 15
            };

        this.timeRemaining = difficulty.seconds;
        this.timerAccumulator = 0;

        // Obtener personaje seleccionado
        const character =
            this.registry.get("selectedCharacter") || "poyo";

        // Pinwino permanece bloqueado
        if (character !== "poyo") {
            this.registry.set("selectedCharacter", "poyo");
        }

        // Comprobar que los recursos necesarios existen
        const requiredTextures = [
            "izquierda",
            "arriba-izquierda",
            "abajo-izquierda",
            "arriba-derecha",
            "derecha",
            "abajo-derecha",
            "punto"
        ];

        const missingTextures = requiredTextures.filter(
            key => !this.textures.exists(key)
        );

        if (missingTextures.length > 0) {
            console.error(
                "No se pudieron cargar estas imágenes:",
                missingTextures
            );

            this.add.text(
                400, 300,
                "Error al cargar imágenes.\nRevisa la consola y las rutas de assets.",
                {
                    fontSize: "22px",
                    color: "#ff0000",
                    align: "center"
                }
            ).setOrigin(0.5);

            document.body.classList.remove("playing");
            this.scene.pause();
            return;
        }

        // =====================================
        // FONDO
        // =====================================

        this.add.rectangle(
            400, 300,
            800, 600,
            0xffffff
        );

        // =====================================
        // JUGADOR
        // =====================================

        this.player = this.physics.add.image(
            400, 300,
            "izquierda"
        );

        this.player.setDisplaySize(70, 70);
        this.player.setCollideWorldBounds(true);
        this.player.body.setAllowGravity(false);

        // =====================================
        // TECLADO
        // =====================================

        this.keys = this.input.keyboard.addKeys({

            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,

            arrowUp: Phaser.Input.Keyboard.KeyCodes.UP,
            arrowDown: Phaser.Input.Keyboard.KeyCodes.DOWN,
            arrowLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
            arrowRight: Phaser.Input.Keyboard.KeyCodes.RIGHT
        });

        // =====================================
        // CONTROLES TÁCTILES
        // =====================================

        this.activeTouchPointers = new Map();

        this.createTouchControls();

        // =====================================
        // CONTADOR
        // =====================================

        this.counterText = this.add.text(
            20, 20,
            "Puntos: 0 / 5",
            {
                fontSize: "24px",
                color: "#263449",
                fontStyle: "bold",
                backgroundColor: "#ffffff",
                padding: {
                    x: 8,
                    y: 5
                }
            }
        ).setDepth(100);

        // =====================================
        // CRONÓMETRO
        // =====================================

        this.timerText = this.add.text(
            780, 20,
            "Tiempo: " + this.timeRemaining,
            {
                fontSize: "24px",
                color: "#c83e45",
                fontStyle: "bold",
                backgroundColor: "#ffffff",
                padding: {
                    x: 8,
                    y: 5
                }
            }
        ).setOrigin(1, 0).setDepth(100);

        // =====================================
        // NOMBRE DE DIFICULTAD
        // =====================================

        this.add.text(
            400, 25,
            difficulty.name,
            {
                fontSize: "17px",
                color: "#687386",
                fontStyle: "bold"
            }
        ).setOrigin(0.5).setDepth(100);

        // =====================================
        // GRUPO DE OBJETOS
        // =====================================

        // Grupo estático para los objetos recolectables.
        this.collectibles = this.physics.add.staticGroup();

        this.createCollectibles();

        // =====================================
        // COLISIONES
        // =====================================

        this.physics.add.overlap(
            this.player,
            this.collectibles,
            this.collectObject,
            null,
            this
        );
    }

    // =========================================
    // CREAR LOS CINCO OBJETOS
    // =========================================

    createCollectibles() {

        const positions = [];

        for (let i = 0; i < 5; i++) {

            let x;
            let y;
            let valid = false;
            let attempts = 0;

            // Buscar una posición válida
            while (!valid && attempts < 1000) {

                attempts++;

                x = Phaser.Math.Between(35, 765);
                y = Phaser.Math.Between(75, 565);

                // Evitar que aparezcan cerca del jugador
                valid = Phaser.Math.Distance.Between(
                    x, y,
                    400, 300
                ) > 80;

                // Evitar que aparezcan demasiado juntos
                for (const position of positions) {

                    const distance = Phaser.Math.Distance.Between(
                        x, y,
                        position.x, position.y
                    );

                    if (distance < 60) {
                        valid = false;
                        break;
                    }
                }
            }

            if (!valid) {
                console.warn(
                    "No se pudo colocar uno de los objetos."
                );
                continue;
            }

            positions.push({ x, y });

            // Crear la imagen directamente dentro del grupo
            const punto = this.collectibles.create(
                x, y,
                "punto"
            );

            // Tamaño de la imagen
            punto.setDisplaySize(40, 40);

            // Actualizar el cuerpo físico después del cambio
            punto.refreshBody();
        }

        // Contabilizar los objetos realmente creados
        this.totalObjects = this.collectibles.countActive(true);

        this.counterText.setText(
            "Puntos: 0 / " + this.totalObjects
        );
    }

    // =========================================
    // CONTROLES TÁCTILES
    // =========================================

    createTouchControls() {

        this.dpad = document.getElementById("dpad");

        if (!this.dpad) {
            console.warn("No se encontró el elemento #dpad.");
            return;
        }

        // Presionar dirección
        this.onTouchStart = (event) => {

            const button = event.target.closest(
                ".direction-button"
            );

            if (!button || !this.dpad.contains(button)) {
                return;
            }

            event.preventDefault();

            this.activeTouchPointers.set(
                event.pointerId,
                {
                    x: Number(button.dataset.x),
                    y: Number(button.dataset.y),
                    button: button
                }
            );

            button.classList.add("pressed");

            if (button.setPointerCapture) {
                try {
                    button.setPointerCapture(event.pointerId);
                } catch (error) {
                    // No interrumpir el control si falla la captura.
                }
            }
        };

        // Soltar dirección
        this.onTouchEnd = (event) => {
            this.releaseTouchPointer(event.pointerId);
        };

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

        // Limpiar controles si se pierde el foco
        this.onWindowBlur = () => {
            this.releaseAllTouchPointers();
        };

        window.addEventListener(
            "blur",
            this.onWindowBlur
        );

        // Limpiar eventos al salir de la escena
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

            document.body.classList.remove("playing");
        });
    }

    // =========================================
    // LIBERAR UN CONTROL TÁCTIL
    // =========================================

    releaseTouchPointer(pointerId) {

        const touch = this.activeTouchPointers.get(pointerId);

        if (!touch) {
            return;
        }

        touch.button.classList.remove("pressed");

        this.activeTouchPointers.delete(pointerId);
    }

    // =========================================
    // LIBERAR TODOS LOS CONTROLES
    // =========================================

    releaseAllTouchPointers() {

        if (!this.activeTouchPointers) {
            return;
        }

        for (const touch of this.activeTouchPointers.values()) {
            touch.button.classList.remove("pressed");
        }

        this.activeTouchPointers.clear();
    }

    // =========================================
    // OBTENER DIRECCIÓN TÁCTIL
    // =========================================

    getTouchDirection() {

        let x = 0;
        let y = 0;

        for (const touch of this.activeTouchPointers.values()) {
            x += touch.x;
            y += touch.y;
        }

        return {
            x: Math.sign(x),
            y: Math.sign(y)
        };
    }

    // =========================================
    // ACTUALIZAR EL JUEGO
    // =========================================

    update(time, delta) {

        if (this.gameFinished) {
            return;
        }

        // -------------------------------------
        // CRONÓMETRO
        // -------------------------------------

        this.timerAccumulator += delta;

        while (this.timerAccumulator >= 1000) {

            this.timerAccumulator -= 1000;
            this.timeRemaining--;

            this.timerText.setText(
                "Tiempo: " + this.timeRemaining
            );

            if (this.timeRemaining <= 5) {
                this.timerText.setColor("#e00000");
            }

            if (this.timeRemaining <= 0) {
                this.finishGame(false);
                return;
            }
        }

        // -------------------------------------
        // TECLADO
        // -------------------------------------

        let keyboardX = 0;
        let keyboardY = 0;

        if (this.keys.left.isDown || this.keys.arrowLeft.isDown) {
            keyboardX--;
        }

        if (this.keys.right.isDown || this.keys.arrowRight.isDown) {
            keyboardX++;
        }

        if (this.keys.up.isDown || this.keys.arrowUp.isDown) {
            keyboardY--;
        }

        if (this.keys.down.isDown || this.keys.arrowDown.isDown) {
            keyboardY++;
        }

        // -------------------------------------
        // CONTROLES TÁCTILES
        // -------------------------------------

        const touch = this.getTouchDirection();

        const velocityX = Math.sign(keyboardX + touch.x);
        const velocityY = Math.sign(keyboardY + touch.y);

        // -------------------------------------
        // ORIENTACIÓN DEL PERSONAJE
        // -------------------------------------

        if (velocityX !== 0 || velocityY !== 0) {

            if (velocityX === -1 && velocityY === -1) {
                this.player.setTexture("arriba-izquierda");
            }

            else if (velocityX === 1 && velocityY === -1) {
                this.player.setTexture("arriba-derecha");
            }

            else if (velocityX === -1 && velocityY === 1) {
                this.player.setTexture("abajo-izquierda");
            }

            else if (velocityX === 1 && velocityY === 1) {
                this.player.setTexture("abajo-derecha");
            }

            else if (velocityX === -1) {
                this.player.setTexture("izquierda");
            }

            else if (velocityX === 1) {
                this.player.setTexture("derecha");
            }

            // Para arriba y abajo se conserva
            // la última orientación disponible.
        }

        // -------------------------------------
        // MOVIMIENTO NORMALIZADO
        // -------------------------------------

        const direction = new Phaser.Math.Vector2(
            velocityX,
            velocityY
        );

        if (direction.length() > 0) {
            direction.normalize();
        }

        this.player.body.setVelocity(
            direction.x * this.speed,
            direction.y * this.speed
        );
    }

    // =========================================
    // RECOLECTAR OBJETO
    // =========================================

    collectObject(player, object) {

        if (this.gameFinished || !object.active) {
            return;
        }

        // Eliminar el objeto recolectado
        object.destroy();

        this.score++;

        // Actualizar contador
        this.counterText.setText(
            "Puntos: " + this.score + " / " + this.totalObjects
        );

        // Comprobar victoria
        if (this.score >= this.totalObjects) {
            this.finishGame(true);
        }
    }

    // =========================================
    // FINALIZAR PARTIDA
    // =========================================

    finishGame(won) {

        if (this.gameFinished) {
            return;
        }

        this.gameFinished = true;

        // Detener al jugador
        if (this.player && this.player.body) {
            this.player.body.setVelocity(0, 0);
        }

        this.releaseAllTouchPointers();

        document.body.classList.remove("playing");

        // Guardar resultados
        this.registry.set("finalScore", this.score);
        this.registry.set("finalTotal", this.totalObjects);
        this.registry.set("finalTime", this.timeRemaining);

        // Cambiar de pantalla
        if (won) {
            this.scene.start("SuccessScene");
        } else {
            this.scene.start("GameOverScene");
        }
    }
}
