"use client";

import { Suspense, use, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  Image as ImageIcon,
  Lock,
  Music,
  Search,
  X,
} from "lucide-react";
import { loadDataIndex, tableCsv, type DataField, type DataRow, type DataTable } from "@/lib/data-index";

const PER_PAGE = [25, 50, 100, 200];
const fmt = (n: number) => n.toLocaleString("id-ID");

function Loading() {
  return (
    <div className="flex min-h-[40dvh] items-center justify-center text-sm text-muted">
      <span className="pulse-dot mr-2 inline-block h-2 w-2 rounded-full bg-accent" />
      Memuat data…
    </div>
  );
}

export default function DataIndexView() {
  return (
    <Suspense fallback={<Loading />}>
      <DataIndexContent />
    </Suspense>
  );
}

function DataIndexContent() {
  const data = use(loadDataIndex());
  if (!data) {
    return <p className="mt-8 rounded-xl border border-line bg-surface p-5 text-sm text-muted">Data tidak dapat dimuat. Muat ulang halaman ini.</p>;
  }
  return <Explorer tables={data.tables} summary={data.summary} excluded={data.excluded} />;
}

function Explorer({
  tables,
  summary,
  excluded,
}: {
  tables: DataTable[];
  summary: NonNullable<Awaited<ReturnType<typeof loadDataIndex>>>["summary"];
  excluded: { name: string; label: string; rows: number }[];
}) {
  const [name, setName] = useState(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    return tables.some((t) => t.name === hash) ? hash : tables[0].name;
  });
  const [findTable, setFindTable] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(50);
  const [open, setOpen] = useState<number | null>(null);

  const table = tables.find((t) => t.name === name) ?? tables[0];
  const rows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("id-ID");
    if (!q) return table.rows;
    return table.rows.filter(
      (r) => String(r.n) === q || r.v.some((v) => v.toLocaleLowerCase("id-ID").includes(q)) ||
        Object.values(r.x ?? {}).some((x) => x.stored?.toLocaleLowerCase("id-ID").includes(q)),
    );
  }, [table, query]);
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const current = Math.min(page, pages - 1);
  const shown = rows.slice(current * perPage, (current + 1) * perPage);

  const pick = (t: string) => {
    setName(t);
    setQuery("");
    setPage(0);
    window.history.replaceState(null, "", `#${t}`);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([tableCsv(table)], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${table.name}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const listed = tables.filter((t) =>
    `${t.name} ${t.label}`.toLocaleLowerCase("id-ID").includes(findTable.trim().toLocaleLowerCase("id-ID")),
  );

  return (
    <>
      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Tabel", fmt(summary.tables)],
          ["Record", fmt(summary.records)],
          ["Isian teks", fmt(summary.texts)],
          ["Audio", fmt(summary.audio)],
          ["Gambar", fmt(summary.images)],
          ["Berkas bisa dibuka", `${fmt(summary.files_shipped)} / ${fmt(summary.audio + summary.images)}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line bg-surface px-4 py-3">
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="mt-0.5 text-xl font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex gap-3 rounded-xl border border-line bg-surface-2 p-4 text-sm">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
        <p className="text-muted">
          <b className="text-ink">{excluded.length} tabel tidak ditampilkan</b> karena berisi data pribadi peserta:{" "}
          {excluded.map((e, i) => (
            <span key={e.name}>
              {i > 0 && "; "}
              <span className="font-mono text-ink">{e.name}</span> ({fmt(e.rows)} record), {e.label.charAt(0).toLowerCase() + e.label.slice(1)}
            </span>
          ))}
          .
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <label className="relative block">
            <span className="sr-only">Cari tabel</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={findTable}
              onChange={(e) => setFindTable(e.target.value)}
              placeholder="Cari tabel"
              className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-accent"
            />
          </label>
          <nav className="mt-3 max-h-72 space-y-1 overflow-y-auto lg:max-h-[calc(100dvh-8rem)]" aria-label="Daftar tabel">
            {listed.map((t) => {
              const active = t.name === table.name;
              return (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => pick(t.name)}
                  aria-current={active ? "true" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition ${
                    active ? "border-brand/30 bg-brand-soft" : "border-transparent hover:bg-surface"
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm ${active ? "font-semibold text-brand" : "font-medium"}`}>{t.label}</span>
                    <span className="block truncate font-mono text-[11px] text-muted">{t.name}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] tabular-nums text-muted">
                    {fmt(t.rows.length)}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
            <h2 className="text-xl font-semibold">{table.label}</h2>
            <span className="mt-1 rounded-md bg-surface-2 px-2 py-0.5 font-mono text-xs text-muted">{table.name}</span>
          </div>
          <p className="mt-1 text-sm text-muted">{table.desc}</p>

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="relative min-w-[220px] flex-1">
              <span className="sr-only">Cari di tabel ini</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="Cari isi record…"
                className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-accent"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-muted">
              Per halaman
              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(0);
                }}
                className="rounded-lg border border-line bg-surface px-2 py-2 text-sm text-ink"
              >
                {PER_PAGE.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={download}
              disabled={!table.rows.length}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium hover:border-line-strong disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> Unduh CSV
            </button>
          </div>

          <p className="mt-3 text-xs text-muted">
            {rows.length
              ? `Menampilkan ${fmt(current * perPage + 1)}–${fmt(current * perPage + shown.length)} dari ${fmt(rows.length)} record` +
                (query ? ` (tersaring dari ${fmt(table.rows.length)})` : "") +
                " · klik baris untuk melihat semua kolom"
              : table.rows.length
                ? "Tidak ada record yang cocok."
                : "Tabel ini kosong."}
          </p>

          {shown.length > 0 && (
            <div className="mt-2 max-h-[65vh] overflow-auto rounded-xl border border-line">
              <table className="w-full min-w-max border-collapse text-xs">
                <thead>
                  <tr>
                    <th className="sticky left-0 top-0 z-20 border-b border-line bg-surface-2 px-3 py-2 text-left font-semibold text-muted">#</th>
                    {table.fields.map((f) => (
                      <th key={f.name} className="sticky top-0 z-10 border-b border-line bg-surface-2 px-3 py-2 text-left align-bottom">
                        <span className="block font-mono font-semibold">{f.name}</span>
                        <span className="block font-normal text-muted">
                          {f.derived ? <span className="font-medium text-brand">rekonstruksi</span> : f.label || f.type}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r, i) => (
                    <tr
                      key={r.n}
                      onClick={() => setOpen(current * perPage + i)}
                      className="cursor-pointer border-b border-line last:border-0 hover:bg-brand-soft/60"
                    >
                      <td className="sticky left-0 z-[1] bg-surface-2 px-3 py-2 font-mono tabular-nums text-muted">
                        {r.n}
                        {r.deleted && <span className="ml-1 text-bad" title="Ditandai dihapus di sumber">•</span>}
                      </td>
                      {table.fields.map((f, j) => (
                        <td key={f.name} className={`max-w-[22rem] truncate px-3 py-2 ${f.derived ? "bg-brand-soft/40" : ""}`} title={r.v[j]}>
                          <Cell field={f} value={r.v[j]} row={r} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pages > 1 && (
            <div className="mt-3 flex items-center justify-between gap-3 text-sm">
              <button
                type="button"
                onClick={() => setPage(current - 1)}
                disabled={current === 0}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 hover:border-line-strong disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Sebelumnya
              </button>
              <span className="text-muted tabular-nums">
                Halaman {current + 1} dari {pages}
              </span>
              <button
                type="button"
                onClick={() => setPage(current + 1)}
                disabled={current >= pages - 1}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 hover:border-line-strong disabled:opacity-40"
              >
                Berikutnya <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      </div>

      {open !== null && rows[open] && (
        <RecordDialog
          table={table}
          row={rows[open]}
          position={`${open + 1} / ${rows.length}`}
          onPrev={open > 0 ? () => setOpen(open - 1) : undefined}
          onNext={open < rows.length - 1 ? () => setOpen(open + 1) : undefined}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

function Cell({ field, value, row }: { field: DataField; value: string; row: DataRow }) {
  const x = row.x?.[field.name];
  if (x?.file) {
    const Icon = x.file === "audio" ? Music : ImageIcon;
    return (
      <span className={`inline-flex items-center gap-1 ${x.src ? "text-brand" : "text-muted"}`}>
        <Icon className="h-3.5 w-3.5" /> {x.file === "audio" ? "Audio" : "Gambar"}
      </span>
    );
  }
  return <>{value.replace(/\s+/g, " ")}</>;
}

function RecordDialog({
  table,
  row,
  position,
  onPrev,
  onNext,
  onClose,
}: {
  table: DataTable;
  row: DataRow;
  position: string;
  onPrev?: () => void;
  onNext?: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  useEffect(() => {
    ref.current?.querySelector("[data-scroll]")?.scrollTo({ top: 0 });
  }, [row]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-bg p-0 text-ink backdrop:bg-black/40 sm:m-auto sm:h-[88dvh] sm:w-[min(94vw,980px)] sm:rounded-xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
          <Database className="h-5 w-5 shrink-0 text-brand" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">
              {table.label} · Record {row.n}
            </p>
            <p className="font-mono text-xs text-muted">
              {table.name} · {position}
              {row.deleted && <span className="ml-2 font-sans text-bad">ditandai dihapus di sumber</span>}
            </p>
          </div>
          <button type="button" onClick={onPrev} disabled={!onPrev} className="rounded-md p-2 text-muted hover:bg-surface-2 disabled:opacity-30" aria-label="Record sebelumnya">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={onNext} disabled={!onNext} className="rounded-md p-2 text-muted hover:bg-surface-2 disabled:opacity-30" aria-label="Record berikutnya">
            <ChevronRight className="h-5 w-5" />
          </button>
          <button type="button" onClick={onClose} className="rounded-md p-2 text-muted hover:bg-surface-2" aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div data-scroll className="flex-1 overflow-y-auto px-4 py-2 sm:px-6">
          <dl className="divide-y divide-line">
            {table.fields.map((f, j) => (
              <div key={f.name} className="grid gap-1 py-3 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-4">
                <dt>
                  <span className="block font-mono text-sm font-semibold">{f.name}</span>
                  <span className="block text-xs text-muted">
                    {f.label && `${f.label} · `}
                    {f.type}
                    {f.size ? ` (${f.size})` : ""}
                  </span>
                  {f.derived && (
                    <span className="mt-1 inline-block rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand">rekonstruksi</span>
                  )}
                </dt>
                <dd className="min-w-0 text-sm">
                  <Value value={row.v[j]} extra={row.x?.[f.name]} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </dialog>
  );
}

function Value({ value, extra }: { value: string; extra?: NonNullable<DataRow["x"]>[string] }) {
  if (extra?.file) {
    const size = extra.bytes ? ` · ${fmt(Math.round(extra.bytes / 1024))} KB` : "";
    if (!extra.src) {
      return <p className="text-muted">{extra.file === "audio" ? "Audio" : "Gambar"} tersimpan di sumber{size}; berkasnya tidak disertakan di simulasi.</p>;
    }
    return extra.file === "audio" ? (
      <audio controls preload="none" src={extra.src} className="h-9 w-full max-w-md" />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element -- source pictures shown at natural size
      <img src={extra.src} alt="" className="max-h-80 rounded-lg border border-line bg-white" />
    );
  }
  return (
    <>
      {value ? (
        <p className={`whitespace-pre-wrap break-words ${value.length > 60 ? "rounded-lg bg-surface p-3 leading-relaxed" : ""}`}>{value}</p>
      ) : (
        <p className="text-muted">—</p>
      )}
      {extra?.stored !== undefined && (
        <p className="mt-1 text-xs text-muted">
          Tersimpan terenkode: <span className="font-mono">{extra.stored}</span>
        </p>
      )}
    </>
  );
}
