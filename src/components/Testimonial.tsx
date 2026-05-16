'use client';

interface TestimonialProps {
  quote: string;
  author: string;
  title: string;
  image?: string;
}

export default function Testimonial({ quote, author, title, image }: TestimonialProps) {
  return (
    <div className="relative p-8 md:p-10 rounded-2xl bg-white/[0.02] border border-white/5">
      <div className="absolute top-6 left-8 text-5xl text-white/10 font-serif leading-none select-none">
        &ldquo;
      </div>

      <blockquote className="relative z-10 text-lg md:text-xl text-white/80 leading-relaxed mb-8 pt-6">
        {quote}
      </blockquote>

      <div className="flex items-center gap-4">
        {image && (
          <img
            src={image}
            alt={author}
            className="w-12 h-12 rounded-full object-cover"
          />
        )}
        <div>
          <div className="text-sm font-semibold text-white">{author}</div>
          <div className="text-xs text-white/40">{title}</div>
        </div>
      </div>
    </div>
  );
}
