"use client";

interface Props {
  valor: string;
  onChange: (valor: string) => void;
}

export default function Buscador({ valor, onChange }: Props) {
  return (
    <input
      className="input"
      type="text"
      placeholder="Buscar por nombre, género, clasificación o sala..."
      value={valor}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Buscar películas"
    />
  );
}
