import { Loader2 } from 'lucide-react';

interface Props {
  text?: string;
}

export default function Loader({ text = 'Carregando...' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20">
      <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      <p className="text-gray-400 text-sm">{text}</p>
    </div>
  );
}
