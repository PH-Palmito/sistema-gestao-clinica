"use client";

import { motion } from "motion/react";
import { usePrefereMenosMovimento } from "@/hooks/usePrefereMenosMovimento";

// Um batimento (onda P, complexo QRS e onda T) em 150px de largura.
function batimento(x: number) {
  return [
    `L${x + 30},60`,
    `Q${x + 37},48 ${x + 44},60`,
    `L${x + 56},60 L${x + 60},68 L${x + 66},10 L${x + 72},102 L${x + 78},60`,
    `L${x + 92},60`,
    `Q${x + 102},42 ${x + 112},60`,
    `L${x + 150},60`,
  ].join(" ");
}

const BATIMENTOS = 5;
const CAMINHO = `M0,60 ${Array.from({ length: BATIMENTOS }, (_, i) => batimento(i * 150)).join(" ")}`;

/** Traçado de ECG: desenha uma vez ao carregar e depois um pulso de luz percorre a linha. */
export function EcgLine({ className }: { className?: string }) {
  const reduzir = usePrefereMenosMovimento();

  return (
    <svg
      viewBox={`0 0 ${BATIMENTOS * 150} 120`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden
      fill="none"
    >
      {/* key: com movimento reduzido, remonta a linha já desenhada (sem animação) */}
      <motion.path
        key={reduzir ? "estatica" : "animada"}
        d={CAMINHO}
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={reduzir ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.4, ease: "easeInOut" }}
      />
      {reduzir ? null : (
        <motion.path
          d={CAMINHO}
          stroke="var(--amber)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0.06, pathOffset: 0, opacity: 0 }}
          animate={{ pathOffset: 1, opacity: 1 }}
          transition={{
            pathOffset: { duration: 3.2, ease: "linear", repeat: Infinity, delay: 2.4 },
            opacity: { duration: 0.3, delay: 2.4 },
          }}
        />
      )}
    </svg>
  );
}
