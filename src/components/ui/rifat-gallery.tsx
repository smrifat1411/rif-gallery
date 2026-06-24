"use client";

/**
 * Scroll-morph hero.
 * The deck animates scatter -> line -> circle on load, then morphs from a
 * full circle into a bottom arc as you scroll. Scroll past the morph to shuffle
 * the arc; move the mouse for a little parallax.
 *
 * Rifat Hossain — https://github.com/smrifat1411
 */

import { useEffect, useRef, useState } from "react";
import { motion, useTransform, useSpring, useMotionValue } from "framer-motion";

export type AnimationPhase = "scatter" | "line" | "circle";

type CardTarget = {
    x: number;
    y: number;
    rotation: number;
    scale: number;
    opacity: number;
};

const CARD_WIDTH = 60;
const CARD_HEIGHT = 85;

function FlipCard({ src, index, target }: { src: string; index: number; target: CardTarget }) {
    return (
        <motion.div
            animate={{
                x: target.x,
                y: target.y,
                rotate: target.rotation,
                scale: target.scale,
                opacity: target.opacity,
            }}
            transition={{ type: "spring", stiffness: 40, damping: 15 }}
            style={{
                position: "absolute",
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                transformStyle: "preserve-3d",
                perspective: "1000px",
            }}
            className="cursor-pointer group"
        >
            <motion.div
                className="relative h-full w-full"
                style={{ transformStyle: "preserve-3d" }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                whileHover={{ rotateY: 180 }}
            >
                {/* front */}
                <div
                    className="absolute inset-0 h-full w-full overflow-hidden rounded-xl shadow-lg bg-gray-200"
                    style={{ backfaceVisibility: "hidden" }}
                >
                    <img
                        src={src}
                        alt={`Project ${index + 1}`}
                        loading="lazy"
                        draggable={false}
                        className="h-full w-full object-cover select-none"
                    />
                    <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-transparent" />
                </div>

                {/* back */}
                <div
                    className="absolute inset-0 h-full w-full flex flex-col items-center justify-center overflow-hidden rounded-xl border border-gray-700 bg-gray-900 p-4 shadow-lg"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                    <div className="text-center">
                        <p className="mb-1 text-[8px] font-bold uppercase tracking-widest text-blue-400">View</p>
                        <p className="text-xs font-medium text-white">Details</p>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}

const MAX_SCROLL = 3000;

// Portrait crop so each photo fits the card without squashing.
const PHOTO_PARAMS = "w=400&h=560&fit=crop&crop=entropy&q=80";
const IMAGE_URLS = [
    "photo-1500530855697-b586d89ba3ee",
    "photo-1518837695005-2083093ee35b",
    "photo-1501785888041-af3ef285b470",
    "photo-1426604966848-d7adac402bff",
    "photo-1470770841072-f978cf4d019e",
    "photo-1447752875215-b2761acb3c5d",
    "photo-1433086966358-54859d0ed716",
    "photo-1418065460487-3e41a6c84dc5",
    "photo-1505765050516-f72dcac9c60e",
    "photo-1416879595882-3373a0480b5b",
    "photo-1476231682828-37e571bc172f",
    "photo-1490604001847-b712b0c2f967",
    "photo-1439853949127-fa647821eba0",
    "photo-1444703686981-a3abbc4d4fe3",
    "photo-1454496522488-7a8e488e8606",
    "photo-1502082553048-f009c37129b9",
    "photo-1458668383970-8ddd3927deed",
    "photo-1485470733090-0aae1788d5af",
    "photo-1472396961693-142e6e269027",
    "photo-1419242902214-272b3f66ee7a",
].map((id) => `https://images.unsplash.com/${id}?${PHOTO_PARAMS}`);

const TOTAL_IMAGES = IMAGE_URLS.length;

const lerp = (start: number, end: number, t: number) => start * (1 - t) + end * t;

export default function RifatGallery() {
    const [phase, setPhase] = useState<AnimationPhase>("scatter");
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    // Random scatter, generated once. Lazy initializer keeps Math.random out of render.
    const [scatterPositions] = useState<CardTarget[]>(() =>
        IMAGE_URLS.map(() => ({
            x: (Math.random() - 0.5) * 1500,
            y: (Math.random() - 0.5) * 1000,
            rotation: (Math.random() - 0.5) * 180,
            scale: 0.6,
            opacity: 0,
        }))
    );

    // Track the container size so the circle/arc stay centered and responsive.
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setContainerSize({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height,
                });
            }
        });
        observer.observe(container);
        setContainerSize({ width: container.offsetWidth, height: container.offsetHeight });

        return () => observer.disconnect();
    }, []);

    // Virtual scroll — we don't actually scroll the page, just track a value.
    const virtualScroll = useMotionValue(0);
    const scrollRef = useRef(0);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const advance = (delta: number) => {
            const next = Math.min(Math.max(scrollRef.current + delta, 0), MAX_SCROLL);
            scrollRef.current = next;
            virtualScroll.set(next);
        };

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            advance(e.deltaY);
        };

        let touchStartY = 0;
        const handleTouchStart = (e: TouchEvent) => {
            touchStartY = e.touches[0].clientY;
        };
        const handleTouchMove = (e: TouchEvent) => {
            const touchY = e.touches[0].clientY;
            advance(touchStartY - touchY);
            touchStartY = touchY;
        };

        container.addEventListener("wheel", handleWheel, { passive: false });
        container.addEventListener("touchstart", handleTouchStart, { passive: false });
        container.addEventListener("touchmove", handleTouchMove, { passive: false });

        return () => {
            container.removeEventListener("wheel", handleWheel);
            container.removeEventListener("touchstart", handleTouchStart);
            container.removeEventListener("touchmove", handleTouchMove);
        };
    }, [virtualScroll]);

    // Morph: 0 (circle) -> 1 (bottom arc) over the first 600px of scroll.
    const morphProgress = useTransform(virtualScroll, [0, 600], [0, 1]);
    const smoothMorph = useSpring(morphProgress, { stiffness: 40, damping: 20 });

    // Shuffle: rotate the arc as scrolling continues past the morph.
    const scrollRotate = useTransform(virtualScroll, [600, 3000], [0, 360]);
    const smoothScrollRotate = useSpring(scrollRotate, { stiffness: 40, damping: 20 });

    // Mouse parallax.
    const mouseX = useMotionValue(0);
    const smoothMouseX = useSpring(mouseX, { stiffness: 30, damping: 20 });

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleMouseMove = (e: MouseEvent) => {
            const rect = container.getBoundingClientRect();
            const normalizedX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            mouseX.set(normalizedX * 100);
        };
        container.addEventListener("mousemove", handleMouseMove);
        return () => container.removeEventListener("mousemove", handleMouseMove);
    }, [mouseX]);

    // Intro: scatter -> line -> circle.
    useEffect(() => {
        const toLine = setTimeout(() => setPhase("line"), 500);
        const toCircle = setTimeout(() => setPhase("circle"), 2500);
        return () => {
            clearTimeout(toLine);
            clearTimeout(toCircle);
        };
    }, []);

    // The morph math runs in render, so mirror the motion values into state.
    const [morphValue, setMorphValue] = useState(0);
    const [rotateValue, setRotateValue] = useState(0);
    const [parallaxValue, setParallaxValue] = useState(0);

    useEffect(() => {
        const unsubMorph = smoothMorph.on("change", setMorphValue);
        const unsubRotate = smoothScrollRotate.on("change", setRotateValue);
        const unsubParallax = smoothMouseX.on("change", setParallaxValue);
        return () => {
            unsubMorph();
            unsubRotate();
            unsubParallax();
        };
    }, [smoothMorph, smoothScrollRotate, smoothMouseX]);

    // Fade the arc copy in once the arc has mostly formed.
    const contentOpacity = useTransform(smoothMorph, [0.8, 1], [0, 1]);
    const contentY = useTransform(smoothMorph, [0.8, 1], [20, 0]);

    return (
        <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#FAFAFA]">
            <div className="flex h-full w-full flex-col items-center justify-center perspective-1000">

                {/* Intro copy — fades out as the circle forms */}
                <div className="pointer-events-none absolute top-1/2 z-0 flex -translate-y-1/2 flex-col items-center justify-center text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                        animate={
                            phase === "circle" && morphValue < 0.5
                                ? { opacity: 1 - morphValue * 2, y: 0, filter: "blur(0px)" }
                                : { opacity: 0, filter: "blur(10px)" }
                        }
                        transition={{ duration: 1 }}
                        className="text-2xl font-medium tracking-tight text-gray-800 md:text-4xl"
                    >
                        Designed to move.
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={
                            phase === "circle" && morphValue < 0.5
                                ? { opacity: 0.5 - morphValue }
                                : { opacity: 0 }
                        }
                        transition={{ duration: 1, delay: 0.2 }}
                        className="mt-4 text-xs font-bold tracking-[0.2em] text-gray-500"
                    >
                        SCROLL TO EXPLORE
                    </motion.p>
                </div>

                {/* Arc copy — fades in once the arc forms */}
                <motion.div
                    style={{ opacity: contentOpacity, y: contentY }}
                    className="pointer-events-none absolute top-[10%] z-10 flex flex-col items-center justify-center px-4 text-center"
                >
                    <h2 className="mb-4 text-3xl font-semibold tracking-tight text-gray-900 md:text-5xl">
                        Selected Work
                    </h2>
                    <p className="max-w-lg text-sm leading-relaxed text-gray-600 md:text-base">
                        A handful of things I&apos;ve shipped — <br className="hidden md:block" />
                        each one a small experiment in motion, layout, and the details in between.
                    </p>
                </motion.div>

                {/* The deck */}
                <div className="relative flex h-full w-full items-center justify-center">
                    {IMAGE_URLS.map((src, index) => {
                        let target: CardTarget = { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 };

                        if (phase === "scatter") {
                            target = scatterPositions[index];
                        } else if (phase === "line") {
                            const spacing = 70; // card width + gap
                            const lineX = index * spacing - (TOTAL_IMAGES * spacing) / 2;
                            target = { x: lineX, y: 0, rotation: 0, scale: 1, opacity: 1 };
                        } else {
                            const isMobile = containerSize.width < 768;
                            const minDimension = Math.min(containerSize.width, containerSize.height);

                            // Circle layout
                            const circleRadius = Math.min(minDimension * 0.35, 350);
                            const circleAngle = (index / TOTAL_IMAGES) * 360;
                            const circleRad = (circleAngle * Math.PI) / 180;
                            const circlePos = {
                                x: Math.cos(circleRad) * circleRadius,
                                y: Math.sin(circleRad) * circleRadius,
                                rotation: circleAngle + 90,
                            };

                            // Bottom arc layout (convex, center highest)
                            const baseRadius = Math.min(containerSize.width, containerSize.height * 1.5);
                            const arcRadius = baseRadius * (isMobile ? 1.4 : 1.1);
                            const arcApexY = containerSize.height * (isMobile ? 0.35 : 0.25);
                            const arcCenterY = arcApexY + arcRadius;

                            const spreadAngle = isMobile ? 100 : 130;
                            const startAngle = -90 - spreadAngle / 2;
                            const step = spreadAngle / (TOTAL_IMAGES - 1);

                            // Shuffle the arc left as you scroll, but keep the last card in view.
                            const scrollProgress = Math.min(Math.max(rotateValue / 360, 0), 1);
                            const boundedRotation = -scrollProgress * (spreadAngle * 0.8);

                            const arcAngle = startAngle + index * step + boundedRotation;
                            const arcRad = (arcAngle * Math.PI) / 180;
                            const arcPos = {
                                x: Math.cos(arcRad) * arcRadius + parallaxValue,
                                y: Math.sin(arcRad) * arcRadius + arcCenterY,
                                rotation: arcAngle + 90,
                                scale: isMobile ? 1.4 : 1.8,
                            };

                            target = {
                                x: lerp(circlePos.x, arcPos.x, morphValue),
                                y: lerp(circlePos.y, arcPos.y, morphValue),
                                rotation: lerp(circlePos.rotation, arcPos.rotation, morphValue),
                                scale: lerp(1, arcPos.scale, morphValue),
                                opacity: 1,
                            };
                        }

                        return <FlipCard key={index} src={src} index={index} target={target} />;
                    })}
                </div>
            </div>
        </div>
    );
}
