// Raphael Lins — interações leves inspiradas em sites 3D modernos.
// Sem bibliotecas: canvas 2D + CSS transforms. Tudo degrada com elegância:
// - prefers-reduced-motion (ex.: animações desligadas no Windows): efeitos
//   continuam visíveis, porém mais lentos/suaves e sem reação ao mouse no hero;
// - telas touch (hover: none): tilt/parallax de mouse desligados;
// - sem JavaScript: o site continua completo e legível.
//
// Correção 3 — por que as animações morriam ao trocar de página:
// 1. O evento de navegação aprimorada do Blazor NÃO é um evento do DOM:
//    document.addEventListener("enhancedload") nunca dispara. O certo é
//    Blazor.addEventListener("enhancedload", ...). Sem isso, os listeners
//    ficavam presos aos nós da primeira página.
// 2. Projetos e Contato são InteractiveServer: depois da carga, o circuito
//    interativo substitui os nós pré-renderizados, levando junto listeners
//    e classes colocados pelo JS. Por isso nem limpar o cache resolvia lá.
// 3. Só a setinha da linha de serviço era clicável e o cartão se movia sob
//    o cursor, então o clique "errava" o link.
//
// A correção usa delegação de eventos no document (tilt/magnético funcionam
// em qualquer nó novo, sem reinicializar), MutationObserver + enhancedload
// para revarrer a página (reveal, partículas, barra de progresso) e congela
// o transform enquanto o botão do mouse está pressionado, para o clique
// nunca perder o alvo.
(function () {
    "use strict";

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    var TILT_SELECTOR =
        ".project-card, .benefit, .service-row, .grid-4 > div," +
        " .skill-block, .channel-card, .detail-visual";
    var REVEAL_SELECTOR =
        ".section-head, .service-row, .benefit, .project-card, .detail-block," +
        " .skill-block, .channel-card, .grid-4 > div, .stack-strip, .cta-band .wrap," +
        " .timeline-item";

    /* ---------- Barra de progresso de leitura ---------- */
    var progressBar = null;
    var progressTicking = false;
    function updateProgress() {
        progressTicking = false;
        if (!progressBar || !progressBar.isConnected) return;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? window.scrollY / max : 0;
        progressBar.style.transform = "scaleX(" + Math.min(1, Math.max(0, ratio)) + ")";
    }
    function initProgressBar() {
        // A navegação aprimorada pode remover a barra do body; a varredura
        // (MutationObserver/enhancedload) chama isto de novo e ela volta.
        if (progressBar && progressBar.isConnected) return;
        progressBar = document.querySelector(".scroll-progress");
        if (!progressBar) {
            progressBar = document.createElement("div");
            progressBar.className = "scroll-progress";
            progressBar.setAttribute("aria-hidden", "true");
            document.body.appendChild(progressBar);
        }
        updateProgress();
    }
    window.addEventListener("scroll", function () {
        if (!progressTicking) { progressTicking = true; requestAnimationFrame(updateProgress); }
    }, { passive: true });

    /* ---------- Reveal on scroll (scrollytelling leve) ---------- */
    var revealSeen = new WeakSet();
    var revealObserver = null;
    function initReveal() {
        var pending = [];
        document.querySelectorAll(REVEAL_SELECTOR).forEach(function (el) {
            if (revealSeen.has(el)) return;
            revealSeen.add(el);
            pending.push(el);
        });
        if (!pending.length) return;

        if (reducedMotion.matches || !("IntersectionObserver" in window)) {
            pending.forEach(function (el) { el.classList.add("is-visible"); });
            return;
        }

        if (!revealObserver) {
            revealObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        revealObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
        }

        pending.forEach(function (el, i) {
            el.classList.add("reveal");
            el.style.transitionDelay = Math.min(i % 4, 3) * 70 + "ms";
            revealObserver.observe(el);
            // Rede de segurança: se algo trocar o nó ou o observer não
            // disparar, o conteúdo nunca fica escondido por mais de 1,2s
            // depois de entrar na área visível aproximada.
            setTimeout(function () {
                if (el.isConnected &&
                    el.getBoundingClientRect().top < window.innerHeight * 1.5) {
                    el.classList.add("is-visible");
                }
            }, 4000);
        });
    }

    /* ---------- Tilt 3D + botão magnético, por delegação ----------
       Um único conjunto de listeners no document: funciona na carga
       inicial, depois da navegação aprimorada e depois que o circuito
       InteractiveServer troca os nós — sem duplicar e sem reinicializar. */
    var tiltX = reducedMotion.matches ? 11 : 15;
    var tiltY = reducedMotion.matches ? 13 : 17;
    var enterTransition = reducedMotion.matches
        ? "border-color 0.25s ease, box-shadow 0.25s ease"
        : "transform 0.09s ease-out, border-color 0.25s ease, box-shadow 0.25s ease";
    var leaveTransition = reducedMotion.matches
        ? "transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease"
        : "transform 0.5s ease, border-color 0.25s ease, box-shadow 0.25s ease";
    var magneticPull = reducedMotion.matches ? 0.5 : 1;

    var currentCard = null;
    var currentButton = null;
    var pointerDown = false;
    var moveFrame = null;
    var lastMove = null;

    function resetCard(card) {
        if (!card) return;
        card.style.transition = leaveTransition;
        card.style.transform = "";
    }
    function resetButton(btn) {
        if (btn) btn.style.transform = "";
    }

    function applyMove(event) {
        var target = event.target;
        if (!target || !target.closest) return;

        var card = target.closest(TILT_SELECTOR);
        if (card !== currentCard) {
            resetCard(currentCard);
            currentCard = card;
            if (card) {
                card.classList.add("tilt");
                // O reveal deixa um transition-delay inline que atrasaria o
                // tilt; durante o hover vale a transição curta.
                card.style.transitionDelay = "0ms";
                card.style.transition = enterTransition;
            }
        }
        if (card) {
            var wide = card.classList.contains("service-row");
            var factor = wide ? 0.4 : 1;
            var lift = wide ? -2 : -6;
            var scale = wide ? 1.005 : 1.02;
            var rect = card.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                var x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
                var y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
                card.style.setProperty("--mx", (x * 100) + "%");
                card.style.setProperty("--my", (y * 100) + "%");
                card.style.transform =
                    "perspective(700px) rotateX(" + ((0.5 - y) * tiltX * factor).toFixed(2) + "deg)" +
                    " rotateY(" + ((x - 0.5) * tiltY * factor).toFixed(2) + "deg)" +
                    " translateY(" + lift + "px) scale(" + scale + ")";
            }
        }

        var btn = target.closest(".btn-primary");
        if (btn !== currentButton) {
            resetButton(currentButton);
            currentButton = btn;
            if (btn) btn.classList.add("magnetic");
        }
        if (btn) {
            var brect = btn.getBoundingClientRect();
            var dx = event.clientX - (brect.left + brect.width / 2);
            var dy = event.clientY - (brect.top + brect.height / 2);
            btn.style.transform =
                "translate(" + (dx * 0.12 * magneticPull).toFixed(1) + "px," +
                (dy * 0.18 * magneticPull).toFixed(1) + "px)";
        }
    }

    if (finePointer.matches) {
        document.addEventListener("pointermove", function (event) {
            // Com o botão pressionado o transform congela: o elemento não
            // foge debaixo do cursor entre o apertar e o soltar, e o
            // clique acerta o link/botão.
            if (pointerDown) return;
            lastMove = event;
            if (moveFrame) return;
            moveFrame = requestAnimationFrame(function () {
                moveFrame = null;
                if (lastMove && !pointerDown) applyMove(lastMove);
            });
        }, { passive: true });

        document.addEventListener("pointerdown", function () { pointerDown = true; }, { passive: true });
        document.addEventListener("pointerup", function () { pointerDown = false; }, { passive: true });
        document.addEventListener("pointercancel", function () { pointerDown = false; }, { passive: true });

        document.addEventListener("pointerout", function (event) {
            // pointerleave não borbulha; pointerout + relatedTarget diz se
            // o cursor realmente saiu do cartão/botão atual.
            var next = event.relatedTarget;
            if (currentCard && (!next || !currentCard.contains(next))) {
                resetCard(currentCard);
                currentCard = null;
            }
            if (currentButton && (!next || !currentButton.contains(next))) {
                resetButton(currentButton);
                currentButton = null;
            }
        }, { passive: true });
    }

    /* ---------- Hero: rede de partículas em canvas + parallax sutil ---------- */
    var heroStates = new WeakMap();
    function initHero() {
        document.querySelectorAll(".hero").forEach(function (hero) {
            var state = heroStates.get(hero);
            // Se a navegação/circuito removeu o canvas mas manteve o hero,
            // recria; se o hero é um nó novo, inicializa do zero.
            if (state && state.canvas.isConnected) return;
            if (state) state.dispose();
            heroStates.set(hero, createHero(hero));
        });
    }

    function createHero(hero) {
        var calm = reducedMotion.matches;
        var speed = calm ? 0.12 : 0.35;

        var canvas = document.createElement("canvas");
        canvas.className = "hero-canvas";
        canvas.setAttribute("aria-hidden", "true");
        hero.prepend(canvas);
        var ctx = canvas.getContext("2d");

        var width = 0, height = 0, points = [], raf = null, running = false, disposed = false;
        var mouse = { x: -9999, y: -9999 };
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        var observer = null;

        function resize() {
            if (disposed || !canvas.isConnected) { dispose(); return; }
            width = hero.clientWidth;
            height = hero.clientHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var count = Math.min(64, Math.max(22, Math.floor(width * height / 26000)));
            points = [];
            for (var i = 0; i < count; i++) {
                points.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * speed,
                    vy: (Math.random() - 0.5) * speed,
                    r: Math.random() * 2.2 + 1.1,
                    orange: Math.random() < 0.22
                });
            }
        }

        function step() {
            if (!running || disposed) return;
            if (!canvas.isConnected) { dispose(); return; }
            if (!ctx) return;
            ctx.clearRect(0, 0, width, height);
            var i, j, p, q, dx, dy, dist;
            for (i = 0; i < points.length; i++) {
                p = points[i];
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;
                dx = p.x - mouse.x; dy = p.y - mouse.y;
                dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 130 && dist > 0.01) {
                    p.x += (dx / dist) * 0.7;
                    p.y += (dy / dist) * 0.7;
                }
            }
            for (i = 0; i < points.length; i++) {
                for (j = i + 1; j < points.length; j++) {
                    p = points[i]; q = points[j];
                    dx = p.x - q.x; dy = p.y - q.y;
                    dist = dx * dx + dy * dy;
                    if (dist < 150 * 150) {
                        ctx.strokeStyle = "rgba(56,189,248," + (0.28 * (1 - dist / 22500)).toFixed(3) + ")";
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
            }
            for (i = 0; i < points.length; i++) {
                p = points[i];
                ctx.fillStyle = p.orange ? "rgba(249,115,22,0.85)" : "rgba(56,189,248,0.75)";
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
            raf = requestAnimationFrame(step);
        }

        function setRunning(on) {
            if (disposed) return;
            if (on && !running) { running = true; raf = requestAnimationFrame(step); }
            if (!on && running) { running = false; if (raf) cancelAnimationFrame(raf); }
        }

        function onVisibility() {
            if (document.hidden) setRunning(false);
            else if (canvas.isConnected) setRunning(true);
        }
        function onPointerMove(event) {
            var rect = hero.getBoundingClientRect();
            mouse.x = event.clientX - rect.left;
            mouse.y = event.clientY - rect.top;
            hero.style.setProperty("--px", (mouse.x / rect.width - 0.5).toFixed(3));
            hero.style.setProperty("--py", (mouse.y / rect.height - 0.5).toFixed(3));
        }
        function onPointerLeave() {
            mouse.x = -9999; mouse.y = -9999;
            hero.style.setProperty("--px", "0");
            hero.style.setProperty("--py", "0");
        }

        function dispose() {
            if (disposed) return;
            disposed = true;
            setRunning(false);
            window.removeEventListener("resize", resize);
            document.removeEventListener("visibilitychange", onVisibility);
            hero.removeEventListener("pointermove", onPointerMove);
            hero.removeEventListener("pointerleave", onPointerLeave);
            if (observer) observer.disconnect();
        }

        resize();
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", onVisibility);

        if ("IntersectionObserver" in window) {
            observer = new IntersectionObserver(function (entries) {
                setRunning(entries[0].isIntersecting && !document.hidden);
            });
            observer.observe(hero);
        } else {
            setRunning(true);
        }

        if (finePointer.matches && !calm) {
            hero.addEventListener("pointermove", onPointerMove);
            hero.addEventListener("pointerleave", onPointerLeave);
        }

        return { canvas: canvas, dispose: dispose };
    }

    /* ---------- Varredura: carga inicial + navegação + troca de nós ---------- */
    function scan() {
        initProgressBar();
        initHero();
        initReveal();
        // Tilt/magnético não precisam de varredura: são delegados.
        // Só garantimos a classe visual nos cartões já presentes.
        if (finePointer.matches) {
            document.querySelectorAll(TILT_SELECTOR).forEach(function (card) {
                card.classList.add("tilt");
            });
        }
    }

    var scanScheduled = false;
    function scheduleScan() {
        if (scanScheduled) return;
        scanScheduled = true;
        // Espera o Blazor terminar de trocar os nós antes de varrer.
        setTimeout(function () {
            scanScheduled = false;
            scan();
        }, 60);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", scan);
    } else {
        scan();
    }

    // O jeito certo de ouvir a navegação aprimorada do Blazor.
    function hookBlazor() {
        if (window.Blazor && typeof window.Blazor.addEventListener === "function") {
            window.Blazor.addEventListener("enhancedload", scheduleScan);
            return true;
        }
        return false;
    }
    if (!hookBlazor()) {
        var tries = 0;
        var timer = setInterval(function () {
            if (hookBlazor() || ++tries > 40) clearInterval(timer);
        }, 250);
    }
    // Inofensivo se alguma versão disparar no DOM; a varredura é idempotente.
    document.addEventListener("enhancedload", scheduleScan);

    // Cobre o que o enhancedload não cobre: o circuito InteractiveServer
    // (Projetos/Contato) substituindo nós, filtros re-renderizando cartões
    // e o formulário do Contato atualizando o DOM.
    if ("MutationObserver" in window && document.body) {
        new MutationObserver(scheduleScan).observe(document.body, {
            childList: true,
            subtree: true
        });
    }
})();
