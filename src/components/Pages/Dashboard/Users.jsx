import { useEffect, useState } from "react";
import { FaRegUser } from "react-icons/fa6";
import { apiFetch } from "../../../api/client";

// Admins: every account saved in MongoDB's userCollection (saved on each sign-in).
const Users = () => {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiFetch("/user", { signal: controller.signal })
      .then(setUsers)
      .catch((err) => err.name !== "AbortError" && setError(err.message));
    return () => controller.abort();
  }, []);

  const q = query.trim().toLowerCase();
  const visible = (users || []).filter((u) => !q || [u.email, u.name].some((v) => String(v || "").toLowerCase().includes(q)));
  const admins = (users || []).filter((u) => u.role === "admin").length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#00897B] lg:text-3xl">Users</h2>
          {users && (
            <p className="text-sm opacity-70">
              {users.length} account{users.length === 1 ? "" : "s"} · {admins} admin{admins === 1 ? "" : "s"}
            </p>
          )}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or email"
          className="input input-bordered input-sm w-full max-w-xs"
          aria-label="Search users"
        />
      </div>

      {error ? (
        <p className="py-16 text-center text-error">{error}</p>
      ) : !users ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-base-200 motion-reduce:animate-none" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <p className="py-16 text-center opacity-70">{users.length ? "No users match your search." : "No users yet."}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-base-300">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u._id} className="hover">
                  <td>
                    <div className="flex items-center gap-3">
                      {u.photoURL ? (
                        <img src={u.photoURL} alt="" className="h-9 w-9 rounded-full object-cover" />
                      ) : (
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-base-300"><FaRegUser /></span>
                      )}
                      <span className="font-medium">{u.name || "—"}</span>
                    </div>
                  </td>
                  <td className="break-all">{u.email}</td>
                  <td>
                    <span className={`badge border-none ${u.role === "admin" ? "bg-[#00897B] text-white" : "bg-base-300"}`}>{u.role}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Users;
