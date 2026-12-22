"use client";

import React, { useState } from "react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatDatePT } from "@/lib/format";

interface CommentRow {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
}

export function BlogCommentsClient({
  postId,
  comments,
}: {
  postId: string;
  comments: CommentRow[];
}) {
  const { notify } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/blog/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post_id: postId,
          author_name: name,
          author_email: email,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) notify(data.error || "Erro ao enviar comentário.", "error");
      else {
        notify(data.message || "Comentário submetido para moderação!");
        setName("");
        setEmail("");
        setContent("");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-12 border-t border-slate-200 pt-10 space-y-6">
      <h3 className="text-xl font-bold text-slate-950">
        Comentários ({comments.length})
      </h3>

      {comments.length > 0 && (
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex justify-between text-xs">
                <strong className="text-slate-900">{c.author_name}</strong>
                <span className="text-slate-400">{formatDatePT(c.created_at)}</span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{c.content}</p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={submitComment} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <h4 className="text-base font-bold text-slate-900">Deixar um Comentário</h4>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="O seu nome *"
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="O seu e-mail (opcional)"
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900"
          />
        </div>
        <textarea
          required
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Escreva o seu comentário ou dúvida técnica *"
          className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900"
        />
        <button
          type="submit"
          disabled={sending}
          className="rounded-xl bg-[#0066FF] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0052CC] disabled:opacity-50"
        >
          {sending ? "A enviar..." : "Publicar Comentário"}
        </button>
      </form>
    </div>
  );
}
