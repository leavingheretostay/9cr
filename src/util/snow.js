// Snow that settles on the navigation bar.
// Canvas overlay, never intercepts input.

const COL = 2;
const FILL_SECONDS = 8;

export function startSnow(bar) {
    const still = matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    const canvas = document.createElement('canvas');

    canvas.setAttribute('aria-hidden', 'true');

    canvas.style.cssText =
        'position:fixed;inset:0;width:100%;height:100%;' +
        'pointer-events:none;z-index:16';

    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    const rand = (a, b) => a + Math.random() * (b - a);

    let MAX = 28;
    let W = 0;
    let H = 0;

    let depth = new Float32Array(0);
    let cap = [];
    let flakes = [];
    let box;
    let radius = 0;

    let raf = 0;
    let last = performance.now();
    let tilt = 0;
    let pointer = null;

    const seed = [
        rand(0, 6),
        rand(0, 6),
        rand(0, 6)
    ];

    const flake = (top) => ({
        x: rand(0, W),
        y: top ? -5 : rand(0, H),
        r: rand(0.5, 1.5),
        v: rand(18, 46),
        p: rand(0, 6.3),
        a: rand(0.3, 0.8)
    });

    const edge = (x) => {
        const d = Math.min(x, box.width - x);

        return d >= radius
            ? 0
            : radius - Math.sqrt(
                Math.max(
                    0,
                    radius * radius - (radius - d) ** 2
                )
            );
    };

    function measure() {
        box = bar.getBoundingClientRect();

        radius = Math.min(
            parseFloat(
                getComputedStyle(bar).borderTopLeftRadius
            ) || 0,
            box.height / 2,
            box.width / 2
        );

        MAX = Math.max(
            10,
            Math.min(
                30,
                box.width * 0.09,
                box.top - 1
            )
        );

        const n = Math.max(
            2,
            Math.ceil(box.width / COL) + 1
        );

        if (n === depth.length) return;

        const old = depth;

        depth = Float32Array.from(
            { length: n },
            (_, i) =>
                old.length
                    ? old[
                        Math.round(
                            (i / (n - 1)) *
                            (old.length - 1)
                        )
                    ]
                    : 0
        );

        cap = Array.from({ length: n }, (_, i) => {
            const x = Math.min(i * COL, box.width);

            const t = Math.max(
                0,
                Math.min(
                    1,
                    (
                        Math.min(x, box.width - x) -
                        radius * 0.2
                    ) / (radius * 0.8 || 1)
                )
            );

            const lumpy =
                0.8 +
                0.11 * Math.sin(x / 43 + seed[0]) +
                0.06 * Math.sin(x / 21 + seed[1]) +
                0.2 * Math.exp(
                    -(
                        (
                            Math.min(x, box.width - x) -
                            radius
                        ) / 22
                    ) ** 2
                );

            return MAX * lumpy * Math.sqrt(t * (2 - t));
        });
    }

    function add(x, amount) {
        const c = Math.round(x / COL);

        for (let i = c - 5; i <= c + 5; i++) {
            if (i >= 0 && i < depth.length) {
                depth[i] = Math.min(
                    cap[i],
                    depth[i] +
                    amount *
                    Math.exp(-((i - c) ** 2) / 8)
                );
            }
        }
    }

    function sweep(e) {
        const p = e.touches ? e.touches[0] : e;

        const x = p.clientX - box.left;
        const y = p.clientY - box.top;

        const moved = pointer
            ? Math.abs(p.clientX - pointer)
            : 0;

        pointer = p.clientX;

        if (
            still ||
            x < 0 ||
            x > box.width ||
            y < -MAX - 14 ||
            y > 14
        ) return;

        for (let i = 0; i < depth.length; i++) {
            const d = Math.abs(i * COL - x);

            if (d > 22 || depth[i] < 1.5) continue;

            const lost =
                (depth[i] - 1) *
                Math.min(1, 1.6 * (1 - d / 22));

            depth[i] -= lost;

            if (
                moved > 0 &&
                Math.random() < lost / 40
            ) {
                flakes.push({
                    x: box.left + i * COL,
                    y: box.top - depth[i],
                    r: rand(1.8, 4),
                    a: 0.95,
                    vx: rand(-70, 70),
                    vy: rand(-190, -40),
                    spray: true
                });
            }
        }
    }

    function drawCap() {
        const n = depth.length;

        const px = (i) =>
            box.left + Math.min(i * COL, box.width);

        const base = (i) =>
            box.top +
            Math.min(
                9,
                edge(Math.min(i * COL, box.width))
            ) +
            1.5;

        const top = (i) =>
            base(i) -
            2 -
            (
                depth[Math.max(0, i - 3)] +
                depth[i] +
                depth[Math.min(n - 1, i + 3)]
            ) / 3;

        ctx.beginPath();
        ctx.moveTo(px(0), base(0));

        for (let i = 1; i < n - 1; i++) {
            ctx.quadraticCurveTo(
                px(i),
                top(i),
                (px(i) + px(i + 1)) / 2,
                (top(i) + top(i + 1)) / 2
            );
        }

        ctx.lineTo(px(n - 1), base(n - 1));

        for (let i = n - 2; i >= 0; i--) {
            ctx.lineTo(
                px(i),
                base(i) +
                0.6 * Math.sin(i * 0.071 + seed[1])
            );
        }

        ctx.fillStyle = '#e6e6e6';
        ctx.fill();
    }

    function frame(now) {
        const dt = Math.min(
            (now - last) / 1000,
            0.05
        );

        last = now;

        measure();

        ctx.clearRect(0, 0, W, H);

        if (still) {
            depth.set(cap);
        } else {
            // Slow background accumulation.

            for (let k = 0; k < 3; k++) {
                add(
                    rand(0, box.width),
                    (MAX * box.width * dt) /
                    (FILL_SECONDS * 30)
                );
            }

            // Smooth the accumulated snow.

            for (let i = 0; i < depth.length - 1; i++) {
                const diff = depth[i] - depth[i + 1];

                const slide =
                    Math.abs(diff) > 1.2
                        ? diff * 0.2
                        : 0;

                depth[i] = Math.min(
                    cap[i],
                    depth[i] - slide
                );

                depth[i + 1] = Math.min(
                    cap[i + 1],
                    depth[i + 1] + slide
                );
            }

            flakes = flakes.filter((f) => {
                const before = f.y;

                // Snow particles displaced by touch.

                if (f.spray) {
                    f.vy += 520 * dt;
                    f.x += f.vx * dt;
                    f.y += f.vy * dt;
                    f.a -= dt * 0.8;

                    if (f.a <= 0) return false;

                    ctx.fillStyle =
                        `rgba(230,230,230,${f.a})`;

                    ctx.beginPath();
                    ctx.arc(f.x, f.y, f.r, 0, 7);
                    ctx.fill();

                    return true;
                }

                // Falling snow.

                f.p += dt;
                f.y += f.v * dt;

                f.x +=
                    (
                        Math.sin(f.p) * 9 +
                        tilt * 40
                    ) * dt;

                const x = f.x - box.left;

                // Accumulate on navigation bar.

                if (x >= 0 && x <= box.width) {
                    const surface =
                        box.top +
                        edge(x) -
                        depth[Math.round(x / COL)];

                    if (
                        before <= surface &&
                        f.y >= surface
                    ) {
                        add(x, f.r * 0.9);
                        return false;
                    }
                }

                if (f.y > H + 5) return false;

                f.x = (f.x + W) % W;

                ctx.fillStyle =
                    `rgba(255,255,255,${f.a})`;

                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, 7);
                ctx.fill();

                return true;
            });

            // Maintain snowfall density.

            const wanted = Math.min(
                90,
                Math.round((W * H) / 14000)
            );

            for (
                let k = flakes.filter(
                    (f) => !f.spray
                ).length;
                k < wanted;
                k++
            ) {
                flakes.push(flake(true));
            }
        }

        drawCap();

        raf = requestAnimationFrame(frame);
    }

    function resize() {
        const dpr = Math.min(
            devicePixelRatio || 1,
            2
        );

        W = document.documentElement.clientWidth;
        H = innerHeight;

        canvas.width = W * dpr;
        canvas.height = H * dpr;

        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        measure();
    }

    // Device tilt interaction.

    const orient = (e) => {
        tilt = Math.max(
            -1,
            Math.min(1, (e.gamma || 0) / 35)
        );
    };

    const release = () => {
        pointer = null;
    };

    const events = [
        ['resize', resize],
        ['pointermove', sweep],
        ['touchmove', sweep],
        ['touchend', release],
        ['deviceorientation', orient]
    ];

    events.forEach(([type, fn]) =>
        addEventListener(type, fn, {
            passive: true
        })
    );

    const observer = new ResizeObserver(resize);

    observer.observe(bar);

    resize();

    flakes = still
        ? []
        : Array.from(
            {
                length: Math.min(
                    90,
                    Math.round((W * H) / 14000)
                )
            },
            () => flake()
        );

    raf = requestAnimationFrame(frame);

    // Cleanup when the component unmounts.

    return () => {
        cancelAnimationFrame(raf);

        observer.disconnect();

        events.forEach(([type, fn]) =>
            removeEventListener(type, fn)
        );

        canvas.remove();
    };
}