
class GameScene extends Phaser.Scene {

    constructor() {
        super("GameScene");
    }

    preload() {

        // Por ahora solamente tenemos las imágenes de Poyo.
        const base = "assets/personajes/poyo/";

        this.load.image("arriba-izquierda", base + "arriba-izquierda.png");
        this.load.image("izquierda", base + "izquierda.png");
        this.load.image("abajo-izquierda", base + "abajo-izquierda.png");
        this.load.image("arriba-derecha", base + "arriba-derecha.png");
        this.load.image("derecha", base + "derecha.png");
        this.load.image("abajo-derecha", base + "abajo-derecha.png");
    }

    create() {

        document.body.classList.add("playing");

        // =====================================
        // CONFIGURACIÓN DE PARTIDA
        // =====================================

        this.score = 0;
        this.totalObjects = 5;
        this.speed = 200;
        this.gameFinished = false;

        const difficulty =
            this.registry.get("selectedDifficulty") || {
                name: "PAPITA",
                seconds: 15
            };

        this.timeRemaining = difficulty.seconds;

        const character =
            this.registry.get("selectedCharacter") || "poyo";

        // Actualmente Pinwino está bloqueado.
        if (character !== "poyo") {
            this.registry.set("selectedCharacter", "poyo");
        }

        // =====================================
        // FONDO
        // =====================================

        this.add.rectangle(
            400, 300, 800, 600, 0xffffff
        );

        // =====================================
        // JUGADOR
        // =====================================

        this.player = this.physics.add.image(
            400, 300, "izquierda"
        );

        this.player.setDisplaySize(48, 48);
        this.player.setCollideWorldBounds(true);
        this.player.body.setAllowGravity(false);

        // =====================================
        // CONTROLES DE TECLADO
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
                padding: { x: 8, y: 5 }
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
                padding: { x: 8, y: 5 }
            }
        ).setOrigin(1, 0).setDepth(100);

        this.timerAccumulator = 0;

        // =====================================
        // DIFICULTAD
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
        // CREAR LOS CINCO PUNTOS
        // =====================================

        this.collectibles = this.physics.add.group();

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
    // CREAR OBJETOS ALEATORIOS
    // =========================================

    createCollectibles() {

        const positions = [];

        for (let i = 0; i < this.totalObjects; i++) {

            let x;
            let y;
            let valid = false;
            let attempts = 0;

            while (!valid && attempts < 1000) {

                attempts++;

                x = Phaser.Math.Between(35, 765);
                y = Phaser.Math.Between(75, 565);

                // No aparecer cerca del jugador.
                valid =
                    Phaser.Math.Distance.Between(
                        x, y, 400, 300
                    ) > 80;

                // Separar los puntos entre sí.
                for (const position of positions) {

                    const distance =
                        Phaser.Math.Distance.Between(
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
                console.warn("No se pudo colocar un punto.");
                continue;
            }

            positions.push({ x, y });

            // Círculo naranja como punto recolectable.
            const object = this.add.circle(
                x, y, 13, 0xff8500
            );

            this.physics.add.existing(object);

            object.body.setAllowGravity(false);
            object.body.setImmovable(true);

            this.collectibles.add(object);
        }

        // El objetivo será el número realmente generado.
        this.totalObjects = this.collectibles.countActive(true);

        this.counterText.setText(
            "Puntos: 0 / " + this.totalObjects
        );
    }

    // =========================================
    // CONFIGURAR CONTROLES TÁCTILES
    // =========================================

    createTouchControls() {

        this.dpad = document.getElementById("dpad");

        if (!this.dpad) {
            return;
        }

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
                    // El control seguirá funcionando sin captura.
                }
            }
        };

        this.onTouchEnd = (event) => {
            this.releaseTouchPointer(event.pointerId);
        };

        this.dpad.addEventListener(
            "pointerdown", this.onTouchStart
        );

        this.dpad.addEventListener(
            "pointerup", this.onTouchEnd
        );

        this.dpad.addEventListener(
            "pointercancel", this.onTouchEnd
        );

        this.dpad.addEventListener(
            "lostpointercapture", this.onTouchEnd
        );

        this.onWindowBlur = () => {
            this.releaseAllTouchPointers();
        };

        window.addEventListener("blur", this.onWindowBlur);

        // Evitar que queden botones presionados al salir.
        this.events.once("shutdown", () => {

            this.releaseAllTouchPointers();

            this.dpad.removeEventListener(
                "pointerdown", this.onTouchStart
            );

            this.dpad.removeEventListener(
                "pointerup", this.onTouchEnd
            );

            this.dpad.removeEventListener(
                "pointercancel", this.onTouchEnd
            );

            this.dpad.removeEventListener(
                "lostpointercapture", this.onTouchEnd
            );

            window.removeEventListener(
                "blur", this.onWindowBlur
            );

            document.body.classList.remove("playing");
        });
    }

    // =========================================
    // LIBERAR UN BOTÓN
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
    // LIBERAR TODOS LOS BOTONES
    // =========================================

    releaseAllTouchPointers() {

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

        let velocityX = Math.sign(keyboardX + touch.x);
        let velocityY = Math.sign(keyboardY + touch.y);

        // -------------------------------------
        // ORIENTACIÓN DE POYO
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

            // Para arriba y abajo conservamos
            // la última imagen disponible.
        }

        // -------------------------------------
        // NORMALIZAR MOVIMIENTO DIAGONAL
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
    // RECOLECTAR UN PUNTO
    // =========================================

    collectObject(player, object) {

        if (this.gameFinished || !object.active) {
            return;
        }

        object.destroy();

        this.score++;

        this.counterText.setText(
            "Puntos: " + this.score + " / " + this.totalObjects
        );

        // ¿Ya consiguió todos?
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

        this.player.body.setVelocity(0, 0);

        this.releaseAllTouchPointers();

        document.body.classList.remove("playing");

        this.registry.set("finalScore", this.score);
        this.registry.set("finalTotal", this.totalObjects);
        this.registry.set("finalTime", this.timeRemaining);

        if (won) {
            this.scene.start("SuccessScene");
        } else {
            this.scene.start("GameOverScene");
        }
    }
}
