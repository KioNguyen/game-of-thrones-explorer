import { Character } from "../types";


export default function CharacterCard({ c, onClick }: { c: Character; onClick: () => void }) {
    return (
        <div className="card" onClick={onClick} role="button" tabIndex={0}>
            <img src={c.imageUrl} alt={c.name} />
            <div className="meta">
                <h3>{c.name}</h3>
                <p className="muted">{c.title || "—"}</p>
                <p><strong>{c.family || "Unknown"}</strong></p>
            </div>
        </div>
    );
}