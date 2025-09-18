import CharacterCard from "./CharacterCard";
import { Character } from "../types";


export default function CharacterGrid({ items, onSelect }: { items: Character[]; onSelect: (c: Character) => void }) {
    if (!items.length) return <p>No characters found.</p>;
    return (
        <div className="grid">
            {items.map((c) => (
                <CharacterCard key={c.id} c={c} onClick={() => onSelect(c)} />
            ))}
        </div>
    );
}