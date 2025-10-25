import { ThemeOption } from './types';
import * as Backgrounds from './backgrounds';

export const themes: ThemeOption[] = [
    {
        id: 'pulsar-globe',
        name: 'Pulsar Globe',
        component: Backgrounds.PrimaryGlobe,
        cssVariables: {
            'theme-bg-dark': '229 83% 4%',
            'theme-card': '228 71% 7%',
            'theme-accent': '180 100% 50%',
            'theme-accent-light': '182 100% 77%',
            'theme-accent-dark': '198 100% 50%',
            'theme-secondary': '293 85% 61%',
            'theme-secondary-light': '294 92% 83%',
            'theme-text-primary': '215 25% 94%',
            'theme-text-secondary': '215 16% 70%',
        }
    },
    {
        id: 'stardust',
        name: 'Stardust Field',
        component: Backgrounds.StardustField,
        cssVariables: {
            'theme-bg-dark': '229 83% 4%',
            'theme-card': '228 71% 7%',
            'theme-accent': '180 100% 50%',
            'theme-accent-light': '182 100% 77%',
            'theme-accent-dark': '198 100% 50%',
            'theme-secondary': '293 85% 61%',
            'theme-secondary-light': '294 92% 83%',
            'theme-text-primary': '215 25% 94%',
            'theme-text-secondary': '215 16% 70%',
        }
    },
    {
        id: 'digital-matrix',
        name: 'Digital Matrix',
        component: Backgrounds.DigitalMatrix,
        cssVariables: {
            'theme-bg-dark': '136 60% 3%',
            'theme-card': '136 60% 6%',
            'theme-accent': '136 82% 45%',
            'theme-accent-light': '136 82% 65%',
            'theme-accent-dark': '136 82% 35%',
            'theme-secondary': '210 100% 60%',
            'theme-secondary-light': '210 100% 80%',
            'theme-text-primary': '136 100% 95%',
            'theme-text-secondary': '136 20% 70%',
        }
    },
    {
        id: 'circuit-core',
        name: 'Circuit Core',
        component: Backgrounds.CircuitCore,
        cssVariables: {
            'theme-bg-dark': '218 41% 11%',
            'theme-card': '218 41% 15%',
            'theme-accent': '30 100% 50%',
            'theme-accent-light': '35 100% 70%',
            'theme-accent-dark': '25 100% 40%',
            'theme-secondary': '190 100% 50%',
            'theme-secondary-light': '190 100% 70%',
            'theme-text-primary': '210 100% 95%',
            'theme-text-secondary': '210 20% 75%',
        }
    },
    {
        id: 'warp-drive',
        name: 'Warp Drive',
        component: Backgrounds.WarpDrive,
        cssVariables: {
            'theme-bg-dark': '265 60% 5%',
            'theme-card': '265 60% 9%',
            'theme-accent': '315 100% 65%',
            'theme-accent-light': '315 100% 80%',
            'theme-accent-dark': '315 100% 50%',
            'theme-secondary': '275 85% 61%',
            'theme-secondary-light': '275 92% 83%',
            'theme-text-primary': '270 50% 95%',
            'theme-text-secondary': '270 20% 70%',
        }
    },
    {
        id: 'holographic-grid',
        name: 'Holographic Grid',
        component: Backgrounds.HolographicGrid,
        cssVariables: {
            'theme-bg-dark': '222 47% 11%',
            'theme-card': '222 47% 15%',
            'theme-accent': '217 91% 60%',
            'theme-accent-light': '217 91% 75%',
            'theme-accent-dark': '217 91% 50%',
            'theme-secondary': '262 89% 62%',
            'theme-secondary-light': '262 89% 75%',
            'theme-text-primary': '220 50% 95%',
            'theme-text-secondary': '220 20% 70%',
        }
    },
     {
        id: 'glitchscape',
        name: 'Glitchscape',
        component: Backgrounds.Glitchscape,
        cssVariables: {
            'theme-bg-dark': '240 10% 4%',
            'theme-card': '240 10% 8%',
            'theme-accent': '328 98% 54%',
            'theme-accent-light': '328 98% 70%',
            'theme-accent-dark': '328 98% 45%',
            'theme-secondary': '180 98% 50%',
            'theme-secondary-light': '180 98% 70%',
            'theme-text-primary': '0 0% 95%',
            'theme-text-secondary': '0 0% 70%',
        }
    },
];