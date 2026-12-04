'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.12,
            delayChildren: 0.1,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: 'spring',
            stiffness: 120,
            damping: 18,
        },
    },
};

export default function NotFound() {
    const router = useRouter();

    return (
        <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-violet-50/70 via-white to-purple-50/50 px-6 text-slate-900 selection:bg-violet-500/20 selection:text-violet-900">
            {/* Subtle Violet Grid Pattern */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#7c3aed0f_1px,transparent_1px),linear-gradient(to_bottom,#7c3aed0f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
            />

            {/* Ambient Floating Glow Orbs */}
            <motion.div
                aria-hidden="true"
                animate={{
                    scale: [1, 1.15, 1],
                    opacity: [0.35, 0.55, 0.35],
                }}
                transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
                className="pointer-events-none absolute -top-24 h-96 w-96 rounded-full bg-violet-300/40 blur-[128px]"
            />
            
            <motion.div
                aria-hidden="true"
                animate={{
                    scale: [1.1, 0.95, 1.1],
                    opacity: [0.25, 0.45, 0.25],
                }}
                transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
                className="pointer-events-none absolute -bottom-24 h-96 w-96 rounded-full bg-purple-300/35 blur-[128px]"
            />

            {/* Main Content */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="relative z-10 flex max-w-lg flex-col items-center text-center"
            >
                {/* Status Pill */}
                <motion.div
                    variants={itemVariants}
                    className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-violet-700 shadow-sm shadow-violet-500/5 backdrop-blur-md"
                >
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-600" />
                    </span>
                    ERROR 404
                </motion.div>

                {/* Levitating 404 Display */}
                <motion.div variants={itemVariants} className="relative mb-4">
                    <motion.h1
                        animate={{ y: [-6, 6, -6] }}
                        transition={{
                            duration: 5,
                            repeat: Infinity,
                            ease: 'easeInOut',
                        }}
                        className="select-none bg-gradient-to-br from-violet-950 via-violet-600 to-purple-500 bg-clip-text text-8xl font-extrabold tracking-tighter text-transparent drop-shadow-[0_10px_25px_rgba(124,58,237,0.15)] sm:text-9xl"
                    >
                        404
                    </motion.h1>
                </motion.div>

                {/* Heading & Description */}
                <motion.h2
                    variants={itemVariants}
                    className="mb-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
                >
                    Page not found
                </motion.h2>

                <motion.p
                    variants={itemVariants}
                    className="mb-8 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base"
                >
                    The page you&apos;re looking for doesn&apos;t exist, was moved, or the link might be broken.
                </motion.p>

                {/* Action Buttons */}
                <motion.div
                    variants={itemVariants}
                    className="flex flex-col items-center gap-3 sm:flex-row"
                >
                    <Link href="/" className="group focus:outline-none">
                        <motion.div
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-all hover:from-violet-700 hover:to-purple-700 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M9.293 2.293a1 1 0 0 1 1.414 0l7 7A1 1 0 0 1 17 11h-1v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6H3a1 1 0 0 1-.707-1.707l7-7Z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            Back to Home
                        </motion.div>
                    </Link>

                    <motion.button
                        type="button"
                        onClick={() => router.back()}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-violet-200 bg-white/80 px-6 py-3 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-sm transition-colors hover:border-violet-300 hover:bg-violet-50/80 hover:text-violet-900"
                    >
                        Go Back
                    </motion.button>
                </motion.div>
            </motion.div>
        </main>
    );
}