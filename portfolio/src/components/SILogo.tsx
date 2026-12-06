// ─────────────────────────────────────────────────────────────────────────────
// SI monogram — Soulful Intelligence Studio.
// Vector (crisp at every size) and theme-aware: lavender/purple in light mode,
// gold in dark mode, matching the rest of the palette. Replaces the old
// raster SKRMBLISS.ai badge.
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
    size?: number;
    isDarkMode?: boolean;
    showWordmark?: boolean;
    className?: string;
}

export default function SILogo({ size, className }: Props) {
    const logoSrc = `${import.meta.env.BASE_URL}si-logo-light.webp`;

    return (
        <img
            src={logoSrc}
            alt="Soulful Intelligence Studio"
            {...(size ? { width: size, height: size } : {})}
            className={className}
            style={{
                borderRadius: '50%',
                objectFit: 'cover',
                width: size ? size : '100%',
                height: size ? size : '100%',
                display: 'block'
            }}
        />
    );
}
