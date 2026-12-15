import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LEGAL_DOCS } from '../legal/content';
import { LegalFooter } from '../components/LegalFooter';

/** Página pública para Termos de Uso, Política de Privacidade e Política de Cookies. */
export const LegalPage = ({ slug: fixedSlug }: { slug?: string }) => {
  const params = useParams();
  const doc = LEGAL_DOCS[fixedSlug || params.slug || ''];
  if (!doc) return <Navigate to="/" />;

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 transition-colors">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>
        <h1 className="mt-8 text-3xl font-black text-zinc-900 dark:text-white">{doc.title}</h1>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">{doc.intro}</p>
        <div className="mt-10 space-y-8">
          {doc.sections.map((section) => (
            <section key={section.title} className="space-y-3">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">{section.title}</h2>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{p}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
      <LegalFooter />
    </div>
  );
};
