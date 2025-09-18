import { useEffect, useMemo, useState } from "react";
import { api } from "./api/client";
import { Character } from "./types";
import CharacterGrid from "./components/CharacterGrid";
import CharacterDetails from "./components/CharacterDetail";
import { useDebounce } from "./hooks/useDebounce";

export default function App() {
  const { value: query, setValue: setQuery } = useDebounce({ initialValue: "", delay: 500 });
  const [searchTerm, setSearchTerm] = useState("");
  const [chars, setChars] = useState<Character[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [selected, setSelected] = useState<Character | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.listCharacters(query, page, pageSize);
      setChars(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [query, page]);
  const canPrev = page > 1;
  const canNext = useMemo(() => chars.length === pageSize, [chars.length]);

  return (
    <div className="container">
      <h1>Game of Thrones Explorer</h1>
      <div className="toolbar">
        <input
          placeholder="Search by name…"
          value={searchTerm}
          onChange={(e) => {
            setPage(1);
            setQuery(e.target.value);
            setSearchTerm(e.target.value);
          }}
        />
        <div className="pager">
          <button
            disabled={!canPrev || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <span>Page {page}</span>
          <button disabled={!canNext || loading} onClick={() => !loading && setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <CharacterGrid items={chars} onSelect={setSelected} />
      )}

      {selected && (
        <CharacterDetails id={selected.id} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
