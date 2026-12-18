"use client";
import { useState } from "react";
import vagas from "@/data/vagas.json";
import dynamic from "next/dynamic"; // NOVO
const Mapa = dynamic(() => import("./Mapa"), { ssr: false }); // NOVO

const abas = ["junior", "trainee", "pleno", "senior"] as const;
const nomes = { junior: "Júnior", trainee: "Trainee", pleno: "Pleno", senior: "Sênior" };
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function Home() {
  const [aba, setAba] = useState<(typeof abas)[number]>("junior");
  const lista = vagas.filter((v) =>
    aba === "trainee" ? v.programa_trainee : v.nivel === aba
  );
  const contagem: Record<string, number> = {};
  lista.filter(v => v.modelo !== "remoto").forEach(v => { contagem[v.uf] = (contagem[v.uf] ?? 0) + 1; });

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold">Radar de Vagas Brasil</h1>
      <p className="text-sm text-gray-500 mb-4">Amostra coletada manualmente em 17/12/2026</p>
      <div className="flex gap-2 mb-6">
        {abas.map((a) => (
          <button key={a} onClick={() => setAba(a)}
            className={`px-4 py-2 rounded ${aba === a ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-800"}`}>
            {nomes[a]}
          </button>
        ))}
      </div>
      <Mapa contagem={contagem} /> {/* NOVO */}
      <p className="mb-2">{lista.length} vagas</p>
      <ul className="space-y-3">
        {lista.map((v) => (
          <li key={v.id} className="border rounded p-4">
            <a href={v.url_original} target="_blank" className="font-semibold text-blue-600">{v.titulo}</a>
            <p>{v.empresa} · {v.modelo === "remoto" ? "Remoto" : `${v.cidade}/${v.uf}`}</p>
            <p>{v.salario_informado && v.salario_min ? `${brl(v.salario_min)} a ${brl(v.salario_max ?? v.salario_min)}` : "Salário não informado"}</p>
            <p className="text-sm text-gray-600">{v.habilidades.join(", ")}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}