import type { ReactNode } from 'react';
import type { BasicsArticle, BasicsBlock } from '../content/basics';
import { BASICS_HEROES } from './basicsMedia';
import { FIGURES } from './figures';

interface BasicsArticleViewProps {
  article: BasicsArticle;
  /** Phone layout has no side panel, so related lessons ride along at the end of the article. */
  footer?: ReactNode;
}

function Figure({ id }: { id: string }) {
  const Picture = FIGURES[id];
  return Picture ? <Picture /> : null;
}

function renderBlock(block: BasicsBlock, i: number) {
  switch (block.kind) {
    case 'h':
      return (
        <h3 className="basics-h" key={i}>
          {block.text}
        </h3>
      );
    case 'p':
      return (
        <p className="basics-p" key={i}>
          {block.text}
        </p>
      );
    case 'list':
      return (
        <ul className="basics-list" key={i}>
          {block.items.map((item, j) => (
            <li key={j}>{item}</li>
          ))}
        </ul>
      );
    case 'figure':
      return (
        <figure className="basics-figure" key={i}>
          <Figure id={block.id} />
          <figcaption>{block.caption}</figcaption>
        </figure>
      );
    case 'term':
      return (
        <div className="basics-term" key={i}>
          <span className="basics-term-word">{block.term}</span>
          <span className="basics-term-def">{block.def}</span>
          {block.figure && <Figure id={block.figure} />}
        </div>
      );
    default:
      return null;
  }
}

export function BasicsArticleView({ article, footer }: BasicsArticleViewProps) {
  const hero = BASICS_HEROES[article.id];
  return (
    <div className="basics-article-wrap">
      <article className="basics-article" aria-label={article.title}>
        <header className="basics-header">
          <span className="basics-eyebrow">The basics</span>
          <h2 className="basics-title">{article.title}</h2>
          <p className="basics-lede">{article.blurb}</p>
        </header>
        {hero && (
          <figure className="basics-hero">
            <img src={hero.src} alt={hero.alt} loading="lazy" />
            <figcaption>
              {hero.alt}
              {' · '}
              <a href={hero.href} target="_blank" rel="noreferrer">
                {hero.credit}
              </a>
            </figcaption>
          </figure>
        )}
        <div className="basics-body">{article.body.map(renderBlock)}</div>
        {footer && <div className="basics-footer">{footer}</div>}
      </article>
    </div>
  );
}
