import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import mainVisual from '../assets/main-visual.png';

gsap.registerPlugin(ScrollTrigger);

const metrics = [
    { value: '58%', label: 'Increase in pick up point use', color: 'bg-[#def661]', position: 'top' },
    { value: '27%', label: 'Increase in pick up point use', color: 'bg-[#262626]', textColor: 'text-white', position: 'top' },
    { value: '23%', label: 'Decreased customer phone calls', color: 'bg-[#7dd3fc]', position: 'bottom' },
    { value: '40%', label: 'Decreased customer phone calls', color: 'bg-[#fb923c]', position: 'bottom' },
];

const HeroSection = () => {
    const sectionRef = useRef(null);
    const greenTrackRef = useRef(null);
    const revealheadlineRef = useRef(null);
    const metricsRef = useRef([]);
    const carRef = useRef(null);
    const [transparentCarUrl, setTransparentCarUrl] = React.useState(null);

    // Effect to remove background from main-visual.png
    useEffect(() => {
        const img = new Image();
        img.src = mainVisual;
        img.crossOrigin = "anonymous";
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            // Remove white/near-white background with smooth anti-aliasing
            let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0;
            let hasPixels = false;

            for (let y = 0; y < canvas.height; y++) {
                for (let x = 0; x < canvas.width; x++) {
                    const i = (y * canvas.width + x) * 4;
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];

                    // Pure white/very light gray - remove completely
                    if (r > 240 && g > 240 && b > 240) {
                        data[i + 3] = 0;
                    } else {
                        // Distance from pure white
                        const distFromWhite = Math.sqrt(
                            Math.pow(255 - r, 2) +
                            Math.pow(255 - g, 2) +
                            Math.pow(255 - b, 2)
                        );

                        if (distFromWhite < 40) {
                            data[i + 3] = 0;
                        } else if (distFromWhite < 100) {
                            data[i + 3] = Math.min(data[i + 3], ((distFromWhite - 40) / 60) * 255);
                        }
                    }

                    // For the crop bounding box, only consider solid pixels 
                    // This eliminates faint shadows or semi-transparent artifacts expanding the crop
                    if (data[i + 3] > 120) {
                        minX = Math.min(minX, x);
                        minY = Math.min(minY, y);
                        maxX = Math.max(maxX, x);
                        maxY = Math.max(maxY, y);
                        hasPixels = true;
                    }
                }
            }

            ctx.putImageData(imageData, 0, 0);

            // Auto-crop to remove all transparency padding so the car is perfectly flush
            if (hasPixels) {
                const croppedWidth = maxX - minX + 1;
                const croppedHeight = maxY - minY + 1;
                const croppedCanvas = document.createElement('canvas');
                croppedCanvas.width = croppedWidth;
                croppedCanvas.height = croppedHeight;
                const croppedCtx = croppedCanvas.getContext('2d');
                croppedCtx.drawImage(canvas, minX, minY, croppedWidth, croppedHeight, 0, 0, croppedWidth, croppedHeight);
                setTransparentCarUrl(croppedCanvas.toDataURL());
            } else {
                setTransparentCarUrl(canvas.toDataURL());
            }
        };
    }, []);

    useEffect(() => {
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top top",
                    end: "+=300%",
                    scrub: 1,
                    pin: true,
                    anticipatePin: 1,
                }
            });

            // Set initial state
            gsap.set(carRef.current, { x: "-60vw", rotation: 0 });

            // 1. Main Drive Animation
            tl.to(carRef.current, {
                x: "120vw",
                duration: 10,
                ease: "none"
            }, "drive");

            // Green Track paints as car moves
            tl.to(greenTrackRef.current, {
                clipPath: "inset(0 0% 0 0)",
                duration: 10,
                ease: "none"
            }, "drive");

            // Headline reveals as car moves
            tl.to(revealheadlineRef.current, {
                clipPath: "inset(0 0% 0 0)",
                duration: 10,
                ease: "none"
            }, "drive");

            // 2. Sync Metrics Reveal
            metricsRef.current.forEach((metric, index) => {
                if (!metric) return;
                const triggerTime = 1 + (index * 2.2);
                tl.fromTo(metric,
                    { opacity: 0, scale: 0.8, y: metric.dataset.pos === 'top' ? -30 : 30 },
                    { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "back.out(1.7)" },
                    `drive+=${triggerTime}`
                );
            });
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    const headlineText = "WELCOME ITZFIZZ";

    return (
        <section ref={sectionRef} className="relative h-screen w-full overflow-hidden bg-[#e5e5e5] flex flex-col items-center justify-center">

            {/* Top Metrics Area */}
            <div className="absolute top-[8%] w-full max-w-6xl flex justify-end gap-8 px-10 z-20">
                {metrics.filter(m => m.position === 'top').map((m, i) => (
                    <div
                        key={i}
                        ref={el => metricsRef.current[i] = el}
                        data-pos="top"
                        className={`${m.color} ${m.textColor || 'text-black'} p-10 rounded-2xl shadow-2xl min-w-[300px] opacity-0`}
                    >
                        <h3 className="text-6xl font-black mb-1">{m.value}</h3>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-90">{m.label}</p>
                    </div>
                ))}
            </div>

            {/* Track System */}
            <div className="relative w-full h-[240px] bg-[#1a1a1a] flex items-center overflow-hidden">

                {/* Background Text (On Black) */}
                <div className="absolute inset-0 flex items-center justify-center text-white/5 select-none pointer-events-none">
                    <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[9.5rem] font-black whitespace-nowrap tracking-tighter">
                        {headlineText}
                    </h1>
                </div>

                {/* Green Painted Layer */}
                <div
                    ref={greenTrackRef}
                    className="absolute inset-0 bg-[#4ade80] z-0"
                    style={{ clipPath: "inset(0 100% 0 0)" }}
                />

                {/* Reveal Text Layer (On Green) */}
                <div
                    ref={revealheadlineRef}
                    className="absolute inset-0 flex items-center justify-center text-black select-none pointer-events-none z-10"
                    style={{ clipPath: "inset(0 100% 0 0)" }}
                >
                    <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[9.5rem] font-black whitespace-nowrap tracking-tighter">
                        {headlineText}
                    </h1>
                </div>

                {/* Car Element */}
                <div
                    ref={carRef}
                    className="absolute left-0 z-30 flex items-center justify-center pointer-events-none h-full"
                >
                    {transparentCarUrl && (
                        <img
                            src={transparentCarUrl}
                            alt="Itzfizz Car"
                            className="h-[90%] w-auto object-contain m-0 p-0 block" // 90% size, auto-cropped perfectly flush, facing right
                        />
                    )}
                </div>
            </div>

            {/* Bottom Metrics Area */}
            <div className="absolute bottom-[8%] w-full max-w-6xl flex justify-end gap-8 px-10 z-20">
                {metrics.filter(m => m.position === 'bottom').map((m, i) => (
                    <div
                        key={i + 2}
                        ref={el => metricsRef.current[i + 2] = el}
                        data-pos="bottom"
                        className={`${m.color} ${m.textColor || 'text-black'} p-10 rounded-2xl shadow-2xl min-w-[300px] opacity-0`}
                    >
                        <h3 className="text-6xl font-black mb-1">{m.value}</h3>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-90">{m.label}</p>
                    </div>
                ))}
            </div>

        </section>
    );
};

export default HeroSection;
