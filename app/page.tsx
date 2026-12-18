"use client";
import { useState } from "react";
import vagas from "@/data/vagas.json";
import dynamic from "next/dynamic";
const Mapa = dynamic(() => import("./Mapa"), { ssr: false });

const abas = ["junior", "trainee", "pleno", "senior"] as const;
const nomes = { junior: "Júnior", trainee: "Trainee", pleno: "Pleno", senior: "Sênior" };
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function Home() {
  const [aba, setAba] = useState<(typeof abas)[number]>("junior");
  const [uf, setUf] = useState<string | null>(null);

  const lista = vagas.filter((v) =>
    aba === "trainee" ? v.programa_trainee : v.nivel === aba
  );

  // quantas vagas por estado (remotas ficam fora do mapa)
  const contagem: Record<string, number> = {};
  lista.filter(v => v.modelo !== "remoto").forEach(v => { contagem[v.uf] = (contagem[v.uf] ?? 0) + 1; });

  // dados do estado clicado
  const doEstado = lista.filter(v => v.uf === uf && v.modelo !== "remoto");
  const comSalario = doEstado.filter(v => v.salario_informado && v.salario_min);
  const medias = comSalario.map(v => (v.salario_min! + (v.salario_max ?? v.salario_min!)) / 2).sort((a, b) => a - b);
  const mediana = medias.length ? medias[Math.floor(medias.length / 2)] : 0;
  const freq: Record<string, number> = {};
  doEstado.forEach(v => v.habilidades.forEach(h => { freq[h] = (freq[h] ?? 0) + 1; }));
  const topHab = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5);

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

      <Mapa contagem={contagem} onSelect={setUf} />

      {uf && (
        <div className="border rounded p-4 mb-6 bg-gray-50 text-gray-800">
          <div className="flex justify-between">
            <h2 className="text-xl font-bold">{uf}</h2>
            <button onClick={() => setUf(null)}>✕</button>
          </div>
          <p>{doEstado.length} vagas presenciais ou híbridas</p>
          <p>{doEstado.length ? Math.round((comSalario.length / doEstado.length) * 100) : 0}% informam salário</p>
          <p>Salário mediano: {medias.length >= 5 ? brl(mediana) : "amostra pequena (menos de 5 vagas com salário)"}</p>
          <p>Habilidades mais pedidas: {topHab.map(([h, n]) => `${h} (${n})`).join(", ") || "—"}</p>
        </div>
      )}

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