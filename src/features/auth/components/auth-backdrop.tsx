'use client';

/**
 * Auth page backdrop featuring:
 * 1. Improper organic fluid shapes with linear mix of theme color & dark tones
 * 2. SVG gooey metaball filter melting shapes together into viscous liquid flow
 * 3. Transparent frosted blur glass layer diffusing the fluid into radiant ambient waves
 * 4. Foreground monoline service van illustration with animated road dashes & radar ping
 */
export function AuthBackdrop() {
    const ink = 'color-mix(in srgb, var(--primary) 75%, transparent)';
    const inkSoft = 'color-mix(in srgb, var(--primary) 40%, transparent)';

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
            {/* SVG Filters & Linear Theme-to-Dark Gradients */}
            <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
                <defs>
                    {/* SVG Viscous Liquid / Gooey Surface Tension Filter */}
                    <filter id="fluid-gooey-filter">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="24" result="blur" />
                        <feColorMatrix
                            in="blur"
                            mode="matrix"
                            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -11"
                            result="goo"
                        />
                        <feBlend in="SourceGraphic" in2="goo" />
                    </filter>

                    {/* Gradient 1: Primary Light -> Primary -> Dark Mix */}
                    <linearGradient id="fluid-theme-dark-1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--primary-light)" />
                        <stop offset="35%" stopColor="var(--primary)" />
                        <stop
                            offset="70%"
                            stopColor="color-mix(in srgb, var(--primary) 50%, #000000)"
                        />
                        <stop
                            offset="100%"
                            stopColor="color-mix(in srgb, var(--sidebar-dark) 25%, #010608)"
                        />
                    </linearGradient>

                    {/* Gradient 2: Primary Hover -> Sidebar Dark -> Deep Black Mix */}
                    <linearGradient id="fluid-theme-dark-2" x1="100%" y1="100%" x2="0%" y2="0%">
                        <stop
                            offset="0%"
                            stopColor="color-mix(in srgb, var(--primary-light) 85%, #ffffff 15%)"
                        />
                        <stop offset="30%" stopColor="var(--primary-hover)" />
                        <stop
                            offset="65%"
                            stopColor="color-mix(in srgb, var(--sidebar-dark) 70%, #000000)"
                        />
                        <stop
                            offset="100%"
                            stopColor="color-mix(in srgb, var(--sidebar-dark) 20%, #000000)"
                        />
                    </linearGradient>

                    {/* Gradient 3: Theme Teal -> Deep Obsidian Shadow */}
                    <linearGradient id="fluid-theme-dark-3" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="var(--primary)" />
                        <stop
                            offset="45%"
                            stopColor="color-mix(in srgb, var(--primary) 55%, #000000)"
                        />
                        <stop
                            offset="100%"
                            stopColor="color-mix(in srgb, var(--sidebar-dark) 15%, #020709)"
                        />
                    </linearGradient>

                    {/* Gradient 4: Theme Sheen -> Dark Brand Shadow */}
                    <linearGradient id="fluid-theme-dark-4" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop
                            offset="0%"
                            stopColor="color-mix(in srgb, var(--primary-light) 90%, #ffffff 10%)"
                        />
                        <stop
                            offset="40%"
                            stopColor="color-mix(in srgb, var(--primary) 65%, #000000)"
                        />
                        <stop
                            offset="100%"
                            stopColor="color-mix(in srgb, var(--sidebar-dark) 30%, #000000)"
                        />
                    </linearGradient>

                    {/* Gradient 5: Primary Accent -> Deep Dark Core */}
                    <linearGradient id="fluid-theme-dark-5" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--primary)" />
                        <stop
                            offset="40%"
                            stopColor="color-mix(in srgb, var(--sidebar-dark) 75%, #000000)"
                        />
                        <stop
                            offset="100%"
                            stopColor="color-mix(in srgb, var(--sidebar-dark) 10%, #000000)"
                        />
                    </linearGradient>

                    {/* Droplet Gradients */}
                    <linearGradient id="fluid-drop-1" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="var(--primary-light)" />
                        <stop
                            offset="100%"
                            stopColor="color-mix(in srgb, var(--primary) 20%, #000000)"
                        />
                    </linearGradient>

                    <linearGradient id="fluid-drop-2" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="var(--primary)" />
                        <stop
                            offset="100%"
                            stopColor="color-mix(in srgb, var(--sidebar-dark) 25%, #000000)"
                        />
                    </linearGradient>

                    <linearGradient id="fluid-drop-3" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop
                            offset="0%"
                            stopColor="color-mix(in srgb, var(--primary-light) 80%, #ffffff)"
                        />
                        <stop
                            offset="100%"
                            stopColor="color-mix(in srgb, var(--primary) 15%, #000000)"
                        />
                    </linearGradient>
                </defs>
            </svg>

            {/* Embedded Fluid Wave & Asymmetric Morphing Keyframes */}
            <style>{`
                /* Fluid Wave Stream 1: Theme-to-dark river flowing diagonally */
                @keyframes fluid-river-1 {
                    0% {
                        transform: translate(0px, 0px) scale(1, 0.9) rotate(0deg) skewX(0deg);
                    }
                    33% {
                        transform: translate(140px, -70px) scale(1.25, 0.75) rotate(18deg) skewX(-12deg);
                    }
                    66% {
                        transform: translate(-90px, 100px) scale(0.85, 1.28) rotate(-15deg) skewX(16deg);
                    }
                    100% {
                        transform: translate(0px, 0px) scale(1, 0.9) rotate(0deg) skewX(0deg);
                    }
                }

                /* Fluid Wave Stream 2: Deep theme-dark river surging from bottom-right */
                @keyframes fluid-river-2 {
                    0% {
                        transform: translate(0px, 0px) scale(0.92, 1.1) rotate(0deg) skewY(0deg);
                    }
                    33% {
                        transform: translate(-150px, 80px) scale(1.3, 0.8) rotate(-22deg) skewY(14deg);
                    }
                    66% {
                        transform: translate(100px, -110px) scale(0.8, 1.25) rotate(20deg) skewY(-16deg);
                    }
                    100% {
                        transform: translate(0px, 0px) scale(0.92, 1.1) rotate(0deg) skewY(0deg);
                    }
                }

                /* Irregular Splatter 1: Multi-lobed liquid amoeba stretching & shearing */
                @keyframes fluid-splatter-1 {
                    0% {
                        transform: translate(0px, 0px) scale(1, 1) rotate(0deg) skewX(0deg);
                    }
                    25% {
                        transform: translate(130px, -90px) scale(1.38, 0.68) rotate(70deg) skewX(-18deg);
                    }
                    50% {
                        transform: translate(40px, 110px) scale(0.72, 1.35) rotate(160deg) skewX(20deg);
                    }
                    75% {
                        transform: translate(-110px, -40px) scale(1.22, 0.82) rotate(260deg) skewX(-10deg);
                    }
                    100% {
                        transform: translate(0px, 0px) scale(1, 1) rotate(360deg) skewX(0deg);
                    }
                }

                /* Irregular Splatter 2: Elongated fluid tendril winding across corners */
                @keyframes fluid-splatter-2 {
                    0% {
                        transform: translate(0px, 0px) scale(0.88, 1.2) rotate(0deg) skewY(0deg);
                    }
                    33% {
                        transform: translate(-140px, -110px) scale(1.3, 0.72) rotate(110deg) skewY(-16deg);
                    }
                    66% {
                        transform: translate(120px, 90px) scale(0.75, 1.38) rotate(240deg) skewY(18deg);
                    }
                    100% {
                        transform: translate(0px, 0px) scale(0.88, 1.2) rotate(360deg) skewY(0deg);
                    }
                }

                /* Irregular Splatter 3: Theme-dark liquid wave surge */
                @keyframes fluid-splatter-3 {
                    0% {
                        transform: translate(0px, 0px) scale(1.1, 0.85) rotate(0deg);
                    }
                    50% {
                        transform: translate(110px, -140px) scale(0.8, 1.32) rotate(140deg) skewX(15deg);
                    }
                    100% {
                        transform: translate(0px, 0px) scale(1.1, 0.85) rotate(360deg);
                    }
                }

                /* Fluid Drip 1: Viscous liquid droplet elongating as it floats */
                @keyframes fluid-drip-1 {
                    0% {
                        transform: translate(0px, 0px) scale(0.8, 1.4) rotate(-10deg);
                        opacity: 0;
                    }
                    20% {
                        opacity: 0.85;
                    }
                    80% {
                        opacity: 0.85;
                    }
                    100% {
                        transform: translate(60px, -580px) scale(1.3, 0.7) rotate(25deg);
                        opacity: 0;
                    }
                }

                /* Fluid Drip 2: Serpentine liquid bead */
                @keyframes fluid-drip-2 {
                    0% {
                        transform: translate(0px, 0px) scale(1.3, 0.75) rotate(15deg);
                        opacity: 0;
                    }
                    20% {
                        opacity: 0.8;
                    }
                    80% {
                        opacity: 0.8;
                    }
                    100% {
                        transform: translate(-70px, -640px) scale(0.75, 1.35) rotate(-35deg);
                        opacity: 0;
                    }
                }

                /* Road dash flow */
                @keyframes lava-dash-flow {
                    from { stroke-dashoffset: 0; }
                    to { stroke-dashoffset: -36; }
                }

                /* Sonar radar pulse */
                @keyframes radar-sonar {
                    0% { r: 5px; opacity: 0.85; }
                    100% { r: 22px; opacity: 0; }
                }
            `}</style>

            {/* Ambient radial base tint tracking the primary brand color */}
            <div className="absolute inset-0 bg-radial-[at_50%_0%] from-[color-mix(in_srgb,var(--primary)_18%,transparent)] via-[#151718] to-[#151718]" />

            {/* =========================================================================
                IMPROPER FLUID SHAPES (Theme Color with Dark Mix & Gooey Viscosity)
               ========================================================================= */}
            <div
                className="absolute inset-0 overflow-hidden"
                style={{ filter: 'url(#fluid-gooey-filter)' }}
            >
                {/* FLUID SHAPE 1: Large Wave River (Theme Linear with Dark Mix) */}
                <div
                    className="absolute -top-32 -left-32 w-[740px] h-[700px] opacity-90"
                    style={{
                        animation: 'fluid-river-1 12s infinite ease-in-out',
                        willChange: 'transform',
                    }}
                >
                    <svg viewBox="0 0 800 750" className="w-full h-full fill-none overflow-visible">
                        <path
                            d="M 280 40 
                               C 440 20, 580 90, 680 180 
                               C 780 270, 720 420, 760 540 
                               C 800 660, 640 730, 500 700 
                               C 360 670, 310 570, 210 610 
                               C 110 650, 40 540, 30 420 
                               C 20 300, 120 220, 150 140 
                               C 180 60, 210 50, 280 40 Z"
                            fill="url(#fluid-theme-dark-1)"
                        />
                    </svg>
                </div>

                {/* FLUID SHAPE 2: Deep Sidebar Dark to Theme Hover Molten River (Bottom-Right) */}
                <div
                    className="absolute -bottom-36 -right-32 w-[780px] h-[740px] opacity-85"
                    style={{
                        animation: 'fluid-river-1 15s infinite ease-in-out',
                        willChange: 'transform',
                    }}
                >
                    <svg viewBox="0 0 800 750" className="w-full h-full fill-none overflow-visible">
                        <path
                            d="M 520 80 
                               C 660 120, 750 250, 770 380 
                               C 790 510, 690 620, 600 700 
                               C 510 780, 340 730, 240 680 
                               C 140 630, 80 500, 110 390 
                               C 140 280, 270 310, 340 210 
                               C 410 110, 440 60, 520 80 Z"
                            fill="url(#fluid-theme-dark-2)"
                        />
                    </svg>
                </div>

                {/* FLUID SHAPE 3: Theme Teal to Deep Obsidian Wave (Bottom-Left to Center) */}
                <div
                    className="absolute bottom-1/6 -left-28 w-[640px] h-[600px] opacity-80"
                    style={{
                        animation: 'fluid-splatter-1 11s infinite ease-in-out',
                        willChange: 'transform',
                    }}
                >
                    <svg viewBox="0 0 700 650" className="w-full h-full fill-none overflow-visible">
                        <path
                            d="M 350 50 
                               C 490 30, 620 130, 630 260 
                               C 640 390, 530 450, 550 560 
                               C 570 670, 390 640, 280 610 
                               C 170 580, 70 490, 60 380 
                               C 50 270, 160 210, 210 140 
                               C 260 70, 280 60, 350 50 Z"
                            fill="url(#fluid-theme-dark-3)"
                        />
                    </svg>
                </div>

                {/* FLUID SHAPE 4: Theme Sheen to Dark Shadow Tendril (Top-Right) */}
                <div
                    className="absolute -top-20 right-1/8 w-[650px] h-[620px] opacity-85"
                    style={{
                        animation: 'fluid-splatter-2 13s infinite ease-in-out',
                        willChange: 'transform',
                    }}
                >
                    <svg viewBox="0 0 700 650" className="w-full h-full fill-none overflow-visible">
                        <path
                            d="M 220 70 
                               C 380 40, 510 110, 580 200 
                               C 650 290, 640 430, 590 530 
                               C 540 630, 410 610, 310 580 
                               C 210 550, 90 480, 80 370 
                               C 70 260, 180 220, 160 140 
                               C 140 60, 180 80, 220 70 Z"
                            fill="url(#fluid-theme-dark-4)"
                        />
                    </svg>
                </div>

                {/* FLUID SHAPE 5: Deep Dark Core with Primary Highlight (Center-drift) */}
                <div
                    className="absolute top-1/3 left-1/3 w-[520px] h-[500px] opacity-75"
                    style={{
                        animation: 'fluid-splatter-2 14s infinite ease-in-out',
                        willChange: 'transform',
                    }}
                >
                    <svg viewBox="0 0 600 550" className="w-full h-full fill-none overflow-visible">
                        <path
                            d="M 300 40 
                               C 420 20, 510 90, 530 200 
                               C 550 310, 460 370, 470 470 
                               C 480 570, 330 540, 240 500 
                               C 150 460, 70 380, 80 280 
                               C 90 180, 190 150, 220 90 
                               C 250 30, 260 50, 300 40 Z"
                            fill="url(#fluid-theme-dark-5)"
                        />
                    </svg>
                </div>

                {/* VISCOUS FLUID DRIP 1: Ascending liquid teardrop (Theme Light to Dark) */}
                <div
                    className="absolute bottom-[10%] left-[20%] w-36 h-48 opacity-85"
                    style={{
                        animation: 'fluid-drip-1 9s infinite ease-in-out',
                        willChange: 'transform, opacity',
                    }}
                >
                    <svg viewBox="0 0 140 190" className="w-full h-full fill-none">
                        <path
                            d="M 70 10 
                               C 110 50, 135 110, 120 150 
                               C 105 185, 35 185, 20 150 
                               C 5 110, 30 50, 70 10 Z"
                            fill="url(#fluid-drop-1)"
                        />
                    </svg>
                </div>

                {/* VISCOUS FLUID DRIP 2: Ascending theme-dark droplet */}
                <div
                    className="absolute bottom-[8%] right-[25%] w-40 h-52 opacity-80"
                    style={{
                        animation: 'fluid-drip-2 11s infinite ease-in-out 3s',
                        willChange: 'transform, opacity',
                    }}
                >
                    <svg viewBox="0 0 150 200" className="w-full h-full fill-none">
                        <path
                            d="M 75 15 
                               C 120 60, 140 120, 125 160 
                               C 110 195, 40 195, 25 160 
                               C 10 120, 30 60, 75 15 Z"
                            fill="url(#fluid-drop-2)"
                        />
                    </svg>
                </div>

                {/* VISCOUS FLUID DRIP 3: Ascending theme bead */}
                <div
                    className="absolute bottom-[12%] left-[46%] w-32 h-44 opacity-80"
                    style={{
                        animation: 'fluid-drip-1 10s infinite ease-in-out 5s',
                        willChange: 'transform, opacity',
                    }}
                >
                    <svg viewBox="0 0 130 180" className="w-full h-full fill-none">
                        <path
                            d="M 65 10 
                               C 105 50, 125 105, 110 140 
                               C 95 175, 35 175, 20 140 
                               C 5 105, 25 50, 65 10 Z"
                            fill="url(#fluid-drop-3)"
                        />
                    </svg>
                </div>
            </div>

            {/* =========================================================================
                FROSTED BLUR GLASS LAYER (Transparent)
                Softens the theme-dark fluid rivers into glowing ambient liquid currents
               ========================================================================= */}
            <div className="absolute inset-0 backdrop-blur-[76px] bg-[#151718]/35 transition-colors duration-500" />

            {/* =========================================================================
                ILLUSTRATION LAYER (Sharp foreground line drawings on top of blur)
               ========================================================================= */}
            <div className="absolute inset-0 hidden lg:block">
                {/* Service van en route to a job — bottom-left corner */}
                <svg
                    className="absolute bottom-10 left-10 w-72"
                    viewBox="0 0 480 190"
                    fill="none"
                    stroke={ink}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    {/* Van body */}
                    <g>
                        <path d="M40 128V84c0-6 5-11 11-11h96c4 0 8 2 10 5l22 30h26c6 0 11 5 11 11v9" />
                        <path d="M40 128h14" />
                        <path d="M92 128h70" />
                        <path d="M200 128h16" />
                        {/* windscreen + door line */}
                        <path d="M147 73v35h30" />
                        <path d="M108 73v55" />
                        {/* wheels */}
                        <circle cx="73" cy="128" r="14" />
                        <circle cx="181" cy="128" r="14" />
                        {/* roof rack ladder */}
                        <path d="M60 66h80" strokeDasharray="12 8" />
                    </g>

                    {/* Continuously moving dashed route to the destination pin */}
                    <path
                        d="M230 142c60 10 120 10 158 -28"
                        strokeDasharray="4 14"
                        strokeWidth="4"
                        stroke={inkSoft}
                        style={{
                            animation: 'lava-dash-flow 2.2s infinite linear',
                        }}
                    />

                    {/* Destination pin */}
                    <path d="M404 96c0 14 -11 24 -16 30 -5 -6 -16 -16 -16 -30a16 16 0 1 1 32 0z" />
                    <circle cx="388" cy="95" r="5" fill={ink} />

                    {/* Animated radar sonar pulse around the pin */}
                    <circle
                        cx="388"
                        cy="95"
                        r="5"
                        fill="none"
                        stroke={ink}
                        strokeWidth="1.5"
                        style={{
                            animation: 'radar-sonar 2.2s infinite ease-out',
                        }}
                    />

                    {/* Ground tick under the pin */}
                    <path d="M376 138h24" stroke={inkSoft} />
                </svg>

                {/* Small pin cluster — top-right corner */}
                <svg
                    className="absolute right-14 top-12 w-40"
                    viewBox="0 0 260 140"
                    fill="none"
                    stroke={inkSoft}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M74 34c0 12 -9 20 -13 25 -4 -5 -13 -13 -13 -25a13 13 0 1 1 26 0z" />
                    <circle cx="61" cy="33" r="4" fill={inkSoft} />
                    <path d="M186 64c0 12 -9 20 -13 25 -4 -5 -13 -13 -13 -25a13 13 0 1 1 26 0z" />
                    <circle cx="173" cy="63" r="4" fill={inkSoft} />
                    {/* Animated hop route */}
                    <path
                        d="M78 66c26 22 56 26 82 14"
                        strokeDasharray="3 10"
                        style={{
                            animation: 'lava-dash-flow 2s infinite linear',
                        }}
                    />
                </svg>
            </div>
        </div>
    );
}
