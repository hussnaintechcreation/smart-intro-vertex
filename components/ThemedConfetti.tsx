import React, { useEffect, useMemo, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import type { ISourceOptions } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";
import { useTheme } from '../hooks/useTheme';

const ThemedConfetti: React.FC = () => {
    const [init, setInit] = useState(false);
    const { activeTheme } = useTheme();

    useEffect(() => {
        initParticlesEngine(async (engine) => {
            await loadSlim(engine);
        }).then(() => {
            setInit(true);
        });
    }, []);

    const options = useMemo((): ISourceOptions => {
        const accent = `hsl(${activeTheme.cssVariables['theme-accent']})`;
        const secondary = `hsl(${activeTheme.cssVariables['theme-secondary']})`;
        const accentLight = `hsl(${activeTheme.cssVariables['theme-accent-light']})`;

        return {
            fullScreen: {
                enable: true,
                zIndex: 100
            },
            emitters: {
                position: {
                    x: 50,
                    y: 50
                },
                rate: {
                    quantity: 50,
                    delay: 0.1
                },
                life: {
                    duration: 0.3,
                    count: 1
                }
            },
            particles: {
                number: {
                    value: 0
                },
                color: {
                    value: [accent, secondary, accentLight, "#ffffff"]
                },
                shape: {
                    type: ["circle", "square", "triangle"]
                },
                opacity: {
                    value: { min: 0.5, max: 1 },
                    animation: {
                        enable: true,
                        speed: 1,
                        startValue: "max",
                        destroy: "min"
                    }
                },
                size: {
                    value: { min: 2, max: 7 }
                },
                // FIX: The 'spread' property is not valid in the 'move' object for this version of tsparticles.
                // The 'direction: "none"' configuration already provides a 360-degree spread.
                move: {
                    enable: true,
                    gravity: {
                        enable: true,
                        acceleration: 20
                    },
                    speed: {
                        min: 20,
                        max: 40
                    },
                    decay: 0.05,
                    direction: "none",
                    outModes: {
                        default: "destroy",
                        top: "none"
                    }
                }
            }
        };
    }, [activeTheme]);

    if (init) {
        return <Particles id="tsparticles" options={options} />;
    }

    return null;
};

export default ThemedConfetti;