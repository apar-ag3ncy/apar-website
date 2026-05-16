'use client';

interface ServiceCardProps {
  icon: string;
  title: string;
  description: string;
  features: string[];
}

export default function ServiceCard({ icon, title, description, features }: ServiceCardProps) {
  return (
    <div className="group relative p-8 rounded-2xl bg-white/[0.02] border border-white/5 transition-all duration-300 hover:bg-white/[0.05] hover:border-white/10 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20">
      <div className="text-3xl mb-5">{icon}</div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-sm text-white/50 leading-relaxed mb-5">{description}</p>
      <ul className="space-y-2">
        {features.map((feature) => (
          <li key={feature} className="flex items-center gap-2 text-sm text-white/40">
            <span className="w-1 h-1 rounded-full bg-white/40 flex-shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}
