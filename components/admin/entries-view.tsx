"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Download, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EntryList } from "@/lib/admin/entries";
import type { Column } from "@/lib/admin/permissions";
import { selectEntries, type EntrySort } from "@/lib/admin/select-entries";

const refreshEvery = 15_000;
const subscribeToNothing = () => () => {};

type Props = {
  collectionId: string;
  title: string;
  kind: string;
  /** Only what this person may see. */
  sections: { id: string; title: string }[];
  downloads: string[];
  columns: Column[];
  hasDetails: boolean;
  initial: EntryList;
  /** Shown under the heading. */
  children?: ReactNode;
};
type Field = { label: string; kind?: Column["kind"]; value: string };
type Details =
  | { state: "loading" | "failed" }
  | { state: "ready"; fields: Field[] };

const countLabel = (count: number) => `${count} ${count === 1 ? "entry" : "entries"}`;

export function EntriesView({
  collectionId,
  title,
  kind,
  sections,
  downloads,
  columns,
  hasDetails,
  initial,
  children,
}: Props) {
  const [list, setList] = useState(initial);
  const [status, setStatus] = useState<"live" | "retrying" | "ended">("live");
  const [section, setSection] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<EntrySort>("newest");
  const [opened, setOpened] = useState<{ name: string; details: Details }>();
  const dialog = useRef<HTMLDialogElement>(null);
  // Cloudflare rewrites email addresses in the HTML it passes on, which would not match
  // what React expects, so addresses are added in the browser.
  const inBrowser = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const address = `/admin/data/${collectionId}`;

  useEffect(() => {
    if (status === "ended") return;
    let busy = false;
    let stopped = false;
    async function refresh() {
      if (busy || document.hidden) return;
      busy = true;
      try {
        const response = await fetch(`${address}/entries`, { cache: "no-store" });
        if (stopped) return;
        if (response.status === 401 || response.status === 404) {
          // Access ended, so take the details off the screen.
          dialog.current?.close();
          setOpened(undefined);
          setList({ entries: [], checkedLabel: "" });
          setStatus("ended");
          return;
        }
        if (!response.ok) throw new Error("refresh failed");
        const next = (await response.json()) as EntryList;
        if (stopped) return;
        setList(next);
        setStatus("live");
      } catch {
        if (!stopped) setStatus("retrying");
      } finally {
        busy = false;
      }
    }
    const timer = window.setInterval(refresh, refreshEvery);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [address, status]);

  const titles = useMemo(
    () => new Map(sections.map(({ id, title }) => [id, title])),
    [sections],
  );
  const shown = useMemo(
    () => selectEntries(list.entries, { section, query, sort }),
    [list.entries, section, query, sort],
  );

  async function open(id: string, name: string) {
    const show = (details: Details) => setOpened({ name, details });
    show({ state: "loading" });
    dialog.current?.showModal();
    try {
      const response = await fetch(`${address}/entries/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("details failed");
      show({
        state: "ready",
        fields: ((await response.json()) as { fields: Field[] }).fields,
      });
    } catch {
      show({ state: "failed" });
    }
  }

  if (status === "ended")
    return (
      <section className="admin-ended" aria-labelledby="ended-title" role="alert">
        <h1 id="ended-title">You can no longer see this list</h1>
        <p>Your session ended or your access changed.</p>
        <Button asChild className="club-button">
          <a href="/admin">Back to admin</a>
        </Button>
      </section>
    );

  const filters = [{ id: "all", title: "All" }, ...sections];
  const canDownload = section === "all" ? downloads.length > 0 : downloads.includes(section);
  const cell = (column: Column, value: string) => {
    if (!value) return "";
    if (column.kind === "email")
      return inBrowser ? <a href={`mailto:${value}`}>{value}</a> : "…";
    return value;
  };

  return (
    <>
      <div className="admin-heading">
        <div>
          <h1>{title}</h1>
          <p>
            {kind}, {countLabel(list.entries.length)}.{" "}
            {status === "live"
              ? `Updates by itself, last at ${list.checkedLabel}.`
              : `Not updating right now, last at ${list.checkedLabel}. Trying again.`}
          </p>
        </div>
        {canDownload && (
          <Button asChild className="club-button">
            <a
              href={`${address}/download${section === "all" ? "" : `?domain=${section}`}`}
              download
            >
              <Download aria-hidden="true" /> Download{" "}
              {section === "all" ? "all" : titles.get(section)}
            </a>
          </Button>
        )}
      </div>
      {children}

      <div className="admin-tools">
        <label className="club-alumni-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search entries"
            placeholder="Search this list"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="admin-sort">
          Sort by
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as EntrySort)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name</option>
            {columns.some(({ id }) => id === "rollNumber") && (
              <option value="roll">Roll number</option>
            )}
          </select>
        </label>
        {sections.length > 1 && (
          <div className="admin-filters" role="group" aria-label="Filter by domain">
            {filters.map(({ id, title }) => (
              <button
                key={id}
                type="button"
                aria-pressed={section === id}
                onClick={() => setSection(id)}
              >
                {title}{" "}
                <span>
                  {id === "all"
                    ? list.entries.length
                    : list.entries.filter((entry) => entry.sections.includes(id)).length}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="sr-only" role="status">
        {countLabel(shown.length)} shown
      </p>
      {shown.length ? (
        <div className="admin-table-frame">
          <table className="admin-table">
            <caption className="sr-only">Entries for {title}</caption>
            <thead>
              <tr>
                {columns.map(({ id, label }) => (
                  <th scope="col" key={id}>
                    {label}
                  </th>
                ))}
                {sections.length > 1 && <th scope="col">Domains</th>}
                <th scope="col">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((entry) => (
                <tr key={entry.id}>
                  {columns.map((column, index) =>
                    index ? (
                      <td key={column.id} data-label={column.label} data-column={column.id}>
                        {cell(column, entry.values[column.id])}
                      </td>
                    ) : (
                      <th scope="row" key={column.id}>
                        {hasDetails ? (
                          <button
                            type="button"
                            className="admin-link"
                            onClick={() => open(entry.id, entry.values.name)}
                          >
                            {entry.values.name}
                          </button>
                        ) : (
                          entry.values.name
                        )}
                      </th>
                    ),
                  )}
                  {sections.length > 1 && (
                    <td data-label="Domains">
                      {entry.sections.map((id) => titles.get(id) ?? id).join(", ")}
                    </td>
                  )}
                  <td data-label="Submitted">{entry.submittedLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="admin-empty">
          {list.entries.length
            ? "Nothing matches. Try another search or domain."
            : "No entries yet. New ones appear here by themselves."}
        </p>
      )}

      <dialog
        ref={dialog}
        className="admin-dialog"
        aria-labelledby="entry-title"
        onClose={() => setOpened(undefined)}
      >
        <div className="admin-dialog-heading">
          <h2 id="entry-title">{opened?.name}</h2>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {opened?.details.state === "ready" ? (
          <dl>
            {opened.details.fields.map(({ label, kind, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {kind === "link" && /^https?:\/\//i.test(value) ? (
                    <a href={value} target="_blank" rel="noreferrer">
                      {value}
                    </a>
                  ) : kind === "email" ? (
                    <a href={`mailto:${value}`}>{value}</a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p role="status">
            {opened?.details.state === "failed"
              ? "Could not load this entry. Close it and try again."
              : "Loading…"}
          </p>
        )}
      </dialog>
    </>
  );
}
