'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { Media } from '@/components/Media';
import type { FeatureCardsBlock } from '@/payload-types';

type Props = {
    className?: string;
} & FeatureCardsBlock;

export const FeatureCardsClient: React.FC<Props> = ({
    eyebrow,
    title,
    description,
    features,
    className,
}) => {
    const gridColsClass =
        features && features.length === 3
            ? 'grid-cols-1 md:grid-cols-3'
            : 'grid-cols-1 md:grid-cols-2';

    return (
        <section className={className || 'not-prose py-8 md:py-10'}>
            <div className="mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="max-w-6xl mx-auto"
                >
                    {/* Header Section */}
                    {(eyebrow || title || description) && (
                        <div className="text-center mb-8">
                            {eyebrow && (
                                <span className="block text-xs font-mono uppercase mb-2 tracking-widest text-muted">
                                    {eyebrow}
                                </span>
                            )}
                            {title && (
                                <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground mb-3">
                                    {title}
                                </h3>
                            )}
                            {description && (
                                <p className="text-base text-muted max-w-2xl mx-auto">
                                    {description}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Features Grid */}
                    <div className={`grid ${gridColsClass} gap-6`}>
                        {features?.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.5, delay: 0.1 * index }}
                                className="neu-raised flex flex-col overflow-hidden rounded-2xl"
                            >
                                {feature.image && (
                                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-2xl">
                                        <Media
                                            resource={feature.image}
                                            fill
                                            imgClassName="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>
                                )}
                                <div className="flex flex-col gap-2 p-5">
                                    {feature.title && (
                                        <h4 className="text-base font-semibold text-foreground">
                                            {feature.title}
                                        </h4>
                                    )}
                                    {feature.description && (
                                        <p className="text-sm leading-relaxed text-muted">
                                            {feature.description}
                                        </p>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </section>
    );
};
