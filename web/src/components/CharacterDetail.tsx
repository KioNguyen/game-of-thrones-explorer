import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Character } from "../types";


export default function CharacterDetails({ id, onClose }: { id: number; onClose: () => void }) {
    const [data, setData] = useState<Character | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);


    useEffect(() => {
        (async () => {
            setLoading(true); setError(null);
            try {
                const character = await api.getCharacter(id);
                setData(character);
            } catch (e: any) { setError(e.message); }
            finally { setLoading(false); }
        })();
    }, [id]);


    return (
        <div className="modal">
            <div className="dialog">
                <button className="close" onClick={onClose}>×</button>
                {loading && <p>Loading…</p>}
                {error && <p className="error">{error}</p>}
                {data && (
                    <div className="details">
                        <img src={data.imageUrl} alt={data.name} />
                        <div>
                            <h2>{data.name}</h2>
                            <p><b>Title:</b> {data.title || "—"}</p>
                            <p><b>Family:</b> {data.family || "—"}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}