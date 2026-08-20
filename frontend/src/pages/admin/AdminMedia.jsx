import { useEffect, useState } from "react";
import { uploadApi } from "../../lib/api";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminMedia() {
  const [media, setMedia] = useState([]);
  const [type, setType] = useState("all");

  const load = async () => {
    try {
      const res = await uploadApi.media(type);
      setMedia(res.data || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => { load(); }, [type]);

  const handleDelete = async (url) => {
    if (!confirm("Xóa file này?")) return;
    try {
      await uploadApi.delete(url);
      toast.success("Đã xóa");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Media Library</h1>
        <select value={type} onChange={(e) => setType(e.target.value)} className="input-lux w-auto">
          <option value="all">All</option>
          <option value="images">Images</option>
          <option value="videos">Videos</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {media.map((m) => (
          <div key={m.url} className="group relative overflow-hidden rounded-lg border border-noir-100 dark:border-noir-800">
            {m.type === "video" ? (
              <video src={m.url} className="aspect-square w-full object-cover" muted />
            ) : (
              <img src={m.url} alt="" className="aspect-square w-full object-cover" />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <button onClick={() => handleDelete(m.url)} className="rounded-full bg-red-500 p-2 text-white">
                <Trash2 size={14} />
              </button>
            </div>
            <p className="truncate bg-noir-950 px-2 py-1 text-[10px] text-white">{m.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}