export default function GlassCard({as: Tag = "div", className="", childern, ...props}){
    const onMove = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", '${e.clientX - r.left}px');
        e.currentTarget.style.setProperty("--my", '${e.clientY - r.top}px');
    };
    return (
        <Tag className={'glass ${className}'}onPointerMove={onMove}{...props}>
            {childern}
        </Tag>
    );
}